// @vitest-environment jsdom
import { act, fireEvent, render, screen, cleanup, within, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as dakarRouting from './routing/dakar'
import { search as searchNetwork } from './routing/search'
import { mapItinerary, type MapSegment } from './routing/presentation'
import { fixtureNetwork, fixtureQuery } from './test/passengerTransferFixture'
import { getPreferences, resetPreferences, updatePreferences } from './domain/preferences'
import { trafficAlert, trafficPayload, TRAFFIC_TEST_NOW } from './test/trafficFixtures'
import { communityPayload, communityReport, COMMUNITY_TEST_ID, COMMUNITY_TEST_KEY } from './test/communityFixtures'
import { setRemoteMobilityGraph, type RemoteMobilityGraph } from './domain/mobilityKnowledge'

vi.mock('./domain/lazyMobilityGraph', () => ({ ensureMobilityGraphLoaded: vi.fn().mockResolvedValue(undefined) }))

async function settleLazyScheduleBoard() {
  await act(async () => {
    await vi.dynamicImportSettled()
  })
}

vi.mock('./components/TransitMap', () => ({
  TransitMap: ({
    pickingPoint,
    onChoosePoint,
    publishedStops,
    recenterTo,
    highlightedRouteSegments = [],
    highlightedCalls = [],
  }: {
    recenterTo: { lat: number; lng: number } | null
    pickingPoint: 'origin' | 'destination' | null
    onChoosePoint: (point: { lat: number; lng: number }) => void
    publishedStops: readonly { stopId: string; stopName: string }[]
    highlightedRouteSegments?: readonly MapSegment[]
    highlightedCalls?: readonly { place: { id: string } }[]
  }) => (
    <div aria-label="Carte de test">
      <button
        type="button"
        aria-label="Choisir le point actif sur la carte"
        disabled={!pickingPoint}
        onClick={() => onChoosePoint({ lat: 14.7001, lng: -17.4502 })}
      >
        Choisir le point actif
      </button>
      <span data-testid="map-recenter">{recenterTo ? `${recenterTo.lat},${recenterTo.lng}` : ''}</span>
      <span data-testid="mapped-stops">{publishedStops.map((stop) => stop.stopName).join(' | ')}</span>
      <span data-testid="highlighted-lines" data-segments={JSON.stringify(highlightedRouteSegments)}>{highlightedRouteSegments.map((segment) => segment.id.split(':')[0]).join(',')}</span>
      <span data-testid="highlighted-stops">{highlightedCalls.map(c => c.place.id).join(',')}</span>
    </div>
  ),
}))

type ApiResponse = { ok: boolean; status: number; json: () => Promise<unknown> }

const jsonResponse = (payload: unknown, status = 200): ApiResponse => ({ ok: true, status, json: async () => payload })
const errorResponse = (status: number, code: string): ApiResponse => ({ ok: false, status, json: async () => ({ error: code }) })

/** Routes by URL prefix; anything unmatched is a hard 404 NOT_FOUND. */
function stubApi(routes: { match: string; respond: () => ApiResponse }[]) {
  const fetchMock = vi.fn((input: RequestInfo | URL, _options?: RequestInit) => {
    const url = String(input)
    const route = routes.find((entry) => url.startsWith(entry.match))
    return Promise.resolve(route ? route.respond() : errorResponse(404, 'NOT_FOUND'))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/**
 * Choisit un arrêt dans la barre de recherche du Trajet : l'index couvre les
 * mobilités et tous les arrêts déclarés de Dakar.
 */
function chooseStopInField(title: string, query: string, optionName: RegExp) {
  const input = screen.getByLabelText(new RegExp(`^${title} du trajet$`, 'i'))
  fireEvent.focus(input)
  fireEvent.change(input, { target: { value: query } })
  // Le sélecteur du planificateur avancé contient aussi des options : on se
  // limite à la liste déroulante du champ concerné.
  const listbox = screen.getByRole('listbox', { name: new RegExp(`${title} : arrêts et mobilités`, 'i') })
  fireEvent.click(within(listbox).getByRole('option', { name: optionName }))
}

function stubGeolocation(latitude = 14.7051, longitude = -17.4602) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: (success: (position: unknown) => void) =>
        success({ coords: { latitude, longitude, accuracy: 25 } }),
    },
  })
}

const NETWORK_PUBLISHED = {
  available: true,
  publication_status: 'PUBLISHED',
  published_at: '2026-10-08T13:19:34+00:00',
  publisher_id: 'demo.mainteneur',
  snapshot: {
    snapshot_id: 'snap-20261008t131934z-demonstration',
    built_at: '2026-10-08T13:19:34+00:00',
    validity_status: 'CURRENT',
    valid_from: '2026-01-01T00:00:00+00:00',
    valid_until: '2027-12-31T23:59:59+00:00',
    timezone: 'Africa/Dakar',
    record_count: { stops: 8, routes: 3 },
    bounds: { min_lat: 14.66, min_lon: -17.49, max_lat: 14.77, max_lon: -17.4, stops_with_coordinates: 8 },
  },
  dataset: { dataset_id: 'demo-2026-10', dataset_version: 'demo-2026-10', operator: 'Démonstration locale', source_type: 'GTFS', service_status: 'ACTIVE' },
  message: 'Snapshot publié servi en lecture seule ; horaires théoriques, aucun temps réel.',
  data_policy: 'Données GTFS Static publiées depuis un snapshot daté et immuable.',
  blocked_reason: null,
  realtime: false,
}

const NETWORK_EMPTY = {
  available: false,
  publication_status: 'NOT_PUBLISHED',
  snapshot: null,
  dataset: null,
  message: 'Aucun jeu de données n’est publié : la carte reste une carte de fond OpenStreetMap et le calcul d’itinéraire reste indisponible.',
  data_policy: 'Données GTFS Static publiées depuis un snapshot daté et immuable.',
  blocked_reason: 'Aucun snapshot publié : rien n’est servi à l’application.',
  realtime: false,
}

const ROUTES_PAYLOAD = {
  count: 2,
  results: [
    { route_id: 'L1', route_short_name: 'L1', route_long_name: 'Démo — Plateau ↔ Yoff', route_type: '3', trip_count: 2 },
    { route_id: 'L2', route_short_name: 'L2', route_long_name: 'Démo — Médina ↔ Guédiawaye', route_type: '3', trip_count: 2 },
  ],
}

const NEARBY_PAYLOAD = {
  count: 2,
  results: [
    { stop_id: 'D2', stop_name: 'Démo — Plateau Sud', stop_lat: 14.7053, stop_lon: -17.4601, distance_m: 24 },
    { stop_id: 'D6', stop_name: 'Démo — Yoff Aéroport', stop_lat: 14.748, stop_lon: -17.49, distance_m: 4860 },
  ],
}

const STOP_D2_DETAIL = {
  stop: {
    stop_id: 'D2',
    stop_name: 'Démo — Plateau Sud',
    stop_lat: 14.7053,
    stop_lon: -17.4601,
    location_type: '0',
    parent_station: null,
    routes: [
      { route_id: 'L2', route_short_name: 'L2', route_long_name: 'Démo — Médina ↔ Guédiawaye', route_type: '3', trip_count: 2 },
    ],
    scheduled_time_window: {
      first_declared_departure: '07:05:00',
      last_declared_departure: '07:20:00',
      note: 'Heures théoriques déclarées dans stop_times (GTFS Static) ; ce n’est ni une position, ni un temps réel.',
    },
  },
}

const STOP_D6_DETAIL = {
  stop: {
    stop_id: 'D6',
    stop_name: 'Démo — Yoff Aéroport',
    stop_lat: 14.748,
    stop_lon: -17.49,
    location_type: '0',
    parent_station: null,
    routes: [
      { route_id: 'L1', route_short_name: 'L1', route_long_name: 'Démo — Plateau ↔ Yoff', route_type: '3', trip_count: 2 },
    ],
    scheduled_time_window: {
      first_declared_departure: '07:05:00',
      last_declared_departure: '07:20:00',
      note: 'Heures théoriques déclarées dans stop_times (GTFS Static) ; ce n’est ni une position, ni un temps réel.',
    },
  },
}

const JOURNEYS_PAYLOAD = {
  generated_at: '2026-10-08T13:47:47+00:00',
  snapshot_id: 'snap-20261008t131934z-demonstration',
  publication_status: 'PUBLISHED',
  graph: {
    built_at: '2026-10-08T13:45:53+00:00',
    snapshot_id: 'snap-20261008t131934z-demonstration',
    stats: { stops: 8, places: 8, trips: 5, edges: 0 },
    capabilities: { network_walk: true, direct_rides: true, transfers_itinerary: false, realtime: false },
    parameters: { cluster_radius_m: 250, nearby_walk_radius_m: 400 },
  },
  origin: { input: '14.705100, -17.460200', origin: 'coordinates', coordinates: { lat: 14.7051, lon: -17.4602 }, place: null, alternatives: [] },
  destination: { input: 'D6', origin: 'published-stop', coordinates: { lat: 14.748, lon: -17.49 }, place: { place_id: 'stop-D6', label: 'Démo — Yoff Aéroport', kind: 'stop', stop_ids: ['D6'] }, alternatives: [] },
  requested_at: '2026-10-08T13:47:47+00:00',
  local_day: '2026-10-08',
  max_walk_m: 900,
  start_walk_m: 400,
  results: [
    {
      kind: 'direct',
      transfers: 0,
      trip_id: 'L1-B',
      service_id: 'DEMO-WK',
      route: { route_id: 'L1', short_name: 'L1', long_name: 'Démo — Plateau ↔ Yoff (bus)', route_type: '3' },
      board: { stop_id: 'D1', stop_name: 'Démo — Plateau Nord', departure: '06:00:00', walk_m: 0, walk_m_known: true, walk_path: ['D1'] },
      alight: { stop_id: 'D2', stop_name: 'Démo — Plateau Sud', arrival: '06:42:00', walk_m: 31, walk_m_known: true, walk_path: ['D2', 'D1'] },
      departure_seconds: 21600,
      arrival_seconds: 24120,
      duration_min: 42,
      date: '2026-10-08',
      next_departure_at: null,
      departure_status: 'UNKNOWN',
      note: 'Horaire théorique déclaré dans le flux GTFS Static ; ni position ni estimation temps réel.',
    },
  ],
  result_count: 1,
  result_date: '2026-10-08',
  exhausted_today: false,
  next_service_date: null,
  message: null,
  limitations: 'Le moteur ne propose que des courses directes déclarées dans le flux : une seule montée, une seule descente.',
  data_policy: 'Graphe dérivé du snapshot publié.',
  realtime: false,
}

const JOURNEYS_NO_RIDE = {
  ...JOURNEYS_PAYLOAD,
  results: [],
  result_count: 0,
  result_date: null,
  exhausted_today: true,
  next_service_date: '2026-10-12',
  reason: 'NO_DIRECT_SERVICE',
  message:
    'Aucune course directe déclarée ne relie ces deux lieux dans le rayon de marche demandé. La première course directe déclarée est le 2026-10-12. Le calcul multimodal de référence est présenté séparément lorsqu’il est disponible.',
}

const SEARCH_PAYLOAD = {
  count: 1,
  results: [{ stop_id: 'D6', stop_name: 'Démo — Yoff Aéroport', stop_lat: 14.748, stop_lon: -17.49 }],
}

function publishedApi() {
  return stubApi([
    { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
    { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
    { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
    { match: '/api/stops/search', respond: () => jsonResponse(SEARCH_PAYLOAD) },
    { match: '/api/stops/D6', respond: () => jsonResponse(STOP_D6_DETAIL) },
    { match: '/api/journeys', respond: () => jsonResponse(JOURNEYS_PAYLOAD) },
  ])
}

function documentaryCandidateGraph(): RemoteMobilityGraph {
  return {
    generated_at: '2026-12-17T00:00:00Z',
    graph_only: true,
    networks: [{ id: 'network-aftu', code: 'aftu' }, { id: 'network-ter', code: 'ter' }],
    lines: [
      { id: 'line-aftu-55', network_id: 'network-aftu', code: '55', status: 'candidate' },
      { id: 'line-aftu-57', network_id: 'network-aftu', code: '57', status: 'candidate' },
      { id: 'line-ter', network_id: 'network-ter', code: 'TER', status: 'candidate' },
    ],
    directions: [
      { id: 'direction-aftu-doc', line_id: 'line-aftu-55', direction_code: 'outbound_candidate', status: 'candidate', direction_method: 'source_documented' },
      { id: 'direction-aftu-mixed', line_id: 'line-aftu-57', direction_code: 'outbound_candidate', status: 'candidate', direction_method: 'source_documented' },
      { id: 'direction-ter', line_id: 'line-ter', direction_code: 'Dakar → Keur Mbaye Fall', status: 'candidate', direction_method: 'source_documented' },
    ],
    ordered_line_stops: [
      { id: 'call-a', direction_id: 'direction-aftu-doc', stop_id: 'stop-a', stop_sequence: 1, stop: { id: 'stop-a', canonical_name: 'Gare documentaire A', aliases: [] } },
      { id: 'call-b', direction_id: 'direction-aftu-doc', stop_id: 'stop-b', stop_sequence: 2, stop: { id: 'stop-b', canonical_name: 'Gare documentaire B', aliases: [] } },
      { id: 'call-ter', direction_id: 'direction-ter', stop_id: 'stop-ter', stop_sequence: 1, stop: { id: 'stop-ter', canonical_name: 'Gare de Dakar', aliases: ['Dakar'] } },
      { id: 'call-interchange-ter', direction_id: 'direction-ter', stop_id: 'stop-interchange', stop_sequence: 2, stop: { id: 'stop-interchange', canonical_name: 'Keur Mbaye Fall', aliases: [] } },
      { id: 'call-interchange-aftu', direction_id: 'direction-aftu-mixed', stop_id: 'stop-interchange', stop_sequence: 1, stop: { id: 'stop-interchange', canonical_name: 'Keur Mbaye Fall', aliases: [] } },
      { id: 'call-mixed-b', direction_id: 'direction-aftu-mixed', stop_id: 'stop-b', stop_sequence: 2, stop: { id: 'stop-b', canonical_name: 'Gare documentaire B', aliases: [] } },
    ],
    reference_stops: [
      { id: 'stop-a', canonical_name: 'Gare documentaire A', aliases: ['Doc A'] },
      { id: 'stop-b', canonical_name: 'Gare documentaire B', aliases: ['Doc B'] },
      { id: 'stop-ter', canonical_name: 'Gare de Dakar', aliases: ['Dakar'] },
      { id: 'stop-interchange', canonical_name: 'Keur Mbaye Fall', aliases: [] },
    ],
    stop_network_memberships: [
      { stop_id: 'stop-a', canonical_name: 'Gare documentaire A', network_codes: ['aftu'], line_codes: ['55'], direction_codes: ['outbound_candidate'], has_geolocation: false, interchange_status: 'unknown', physical_interchange_verified: false },
      { stop_id: 'stop-b', canonical_name: 'Gare documentaire B', network_codes: ['aftu'], line_codes: ['55', '57'], direction_codes: ['outbound_candidate'], has_geolocation: false, interchange_status: 'unknown', physical_interchange_verified: false },
      { stop_id: 'stop-ter', canonical_name: 'Gare de Dakar', network_codes: ['ter'], line_codes: ['TER'], direction_codes: ['Dakar → Keur Mbaye Fall'], has_geolocation: false, interchange_status: 'unknown', physical_interchange_verified: false },
      { stop_id: 'stop-interchange', canonical_name: 'Keur Mbaye Fall', network_codes: ['ter', 'aftu'], line_codes: ['TER', '57'], direction_codes: ['Dakar → Keur Mbaye Fall', 'outbound_candidate'], has_geolocation: false, interchange_status: 'shared_name_reference_only', physical_interchange_verified: false },
    ],
    service_patterns: [], transfers: [], data_assertions: [], mobility_sources: [],
  }
}
beforeEach(() => {
  window.localStorage.clear()
  // Les réglages vivent dans un magasin partagé : sans remise à zéro, la langue
  // choisie par un test déborderait sur les suivants.
  resetPreferences()
  stubGeolocation()
})

afterEach(() => {
  cleanup()
  setRemoteMobilityGraph(null)
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** L’état de l’API de lecture n’est jamais affiché sur la carte : il vit dans
 *  l’onglet Paramètres, le seul centre d’état des API et d’aide. */
async function openReadApiState() {
  fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
  fireEvent.click(screen.getByText(/^état des données$/i))
  return screen.findByText(/snapshot publié servi|affichage vérifié/i)
}

/** La console d’administration locale est une section technique repliée par
 *  défaut dans Paramètres : on l’ouvre explicitement pour la vérifier. */
async function openLocalConsole() {
  fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
  fireEvent.click(await screen.findByRole('button', { name: /console d’administration locale/i }))
}

describe('Dakar Bus experience safety', () => {
  it('states that no transport network is available while nothing is published', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    await openReadApiState()
    expect(screen.getByText(/aucun réseau de transport n’est actuellement disponible/i)).toBeTruthy()
    expect(screen.getByText(/aucun arrêt, horaire ou tracé n’est simulé/i)).toBeTruthy()
    expect(screen.getByText(/^en attente$/i)).toBeTruthy()
    expect(screen.queryByText(/\bLIVE\b/i)).toBeNull()
    expect(screen.queryByText(/^0 min$/i)).toBeNull()
  })

  it('does not invent a reference route when the selected points are identical', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => errorResponse(404, 'NOT_PUBLISHED') },
    ])
    render(<App />)
    await openReadApiState()
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const pointButtons = screen.getAllByRole('button', { name: /choisir un point sur la carte/i })
    fireEvent.click(pointButtons[0])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[1])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))

    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    expect(await screen.findByText(/pas d’itinéraire vérifié/i)).toBeTruthy()
    const resultGroup = screen.getByRole('region', { name: /résultats de la recherche d’itinéraire/i })
    expect(resultGroup.getAttribute('data-testid')).toBe('route-results')
    const verifiedResults = within(resultGroup).getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(verifiedResults.getAttribute('data-result-kind')).toBe('unavailable')
    const candidateResults = await within(resultGroup).findByRole('region', { name: /parcours bus candidats/i })
    expect(resultGroup.contains(candidateResults)).toBe(true)
    await waitFor(() => expect(candidateResults.getAttribute('data-result-kind')).not.toBe('loading'))
    expect(screen.getAllByText(/aucun jeu de transport publié/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/départ et la destination sont identiques/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/^≈ \d+ min$/)).toBeNull()
  })

  it('uses the local multimodal planner on GitHub Pages when no journey API server exists', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => ({ ok: false, status: 404, json: async () => { throw new Error('Pages 404 HTML') } }) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T08:01' } })
    chooseStopInField('Départ', 'guediawaye', /préfecture de guédiawaye/i)
    chooseStopInField('Destination', 'petersen', /petersen.*BRT/i)
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    expect((await screen.findAllByText(/serveur d’horaires est indisponible/i)).length).toBeGreaterThan(0)
    const verified = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(verified.textContent).toContain('08:06')
    expect(verified.textContent).toContain('08:58')
    expect(verified.textContent).toContain('Préfecture de Guédiawaye')
    expect(verified.textContent).toMatch(/Descendre à Petersen/)
    expect(verified.textContent).toMatch(/ne garantissent pas un passage exact/)
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T21:01' } })
    expect(verified.textContent).toMatch(/aucun passage compatible/i)
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
  })

  it('Yoff → Keur Massar, 18 novembre à 19 h : ne trace aucun trajet sans correspondance vérifiée', async () => {
    const fetch = stubApi([{ match: '/api/journeys', respond: () => errorResponse(404, 'NOT_PUBLISHED') }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T19:00' } })
    chooseStopInField('Départ', 'Yoff', /^Yoff .*Lieux et repères/i)
    chooseStopInField('Destination', 'Keur Massar', /^Keur Massar .*Lieux et repères/i)
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toContain('Accès à pied non vérifié entre Yoff')
    expect(panel.textContent).toContain('Marche finale non vérifiée')
    expect(panel.textContent).toContain('Keur Massar')
    expect(panel.textContent).not.toContain('Carrefour Keur Massar'); expect(panel.textContent).not.toContain('04:50–20:50')
    expect(panel.textContent).toContain('Cela ne signifie pas qu’aucun bus ne circule')
    expect(panel.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    expect(within(panel).queryByText(/vérifier auprès du réseau AFTU/i)).toBeNull()
    expect(within(panel).queryByRole('button', { name: /choisir ce tronçon/i })).toBeNull()
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    const url = new URL(String(fetch.mock.calls.find(([u]) => String(u).startsWith('/api/journeys'))![0]), 'https://example.invalid')
    expect(url.searchParams.get('destination_lat')).toBe('14.790000'); expect(url.searchParams.get('destination_lon')).toBe('-17.310000')
    expect(url.searchParams.get('destination')).toBeNull()
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i))
    expect(within(panel).queryByText(/vérifier auprès du réseau/i)).toBeNull()
    expect(panel.textContent).not.toContain('AFTU 66'); expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
  })

  it('keeps a nearby B1 section off the journey map until the rider explicitly chooses its endpoints', () => {
    stubApi([]); render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T19:00' } })
    chooseStopInField('Départ', 'Guédiawaye', /^Guédiawaye .*Lieux et repères/i)
    chooseStopInField('Destination', 'Petersen', /petersen.*BRT/i)
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toContain('Tronçons calculables entre arrêts'); expect(panel.textContent).toContain('115 m au départ')
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    fireEvent.click(within(panel).getAllByRole('button', { name: /choisir ce tronçon/i })[0])
    expect(panel.textContent).toContain('Votre trajet'); expect(panel.textContent).toContain('19:52')
    expect(panel.textContent).not.toContain('115 m'); expect(screen.getByTestId('highlighted-lines').textContent).toBe('brt-b1')
  })

  it('affiche uniquement la portion de voirie explicitement choisie et la retire au changement de sens ou de profil', () => {
    stubApi([]); render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    chooseStopInField('Départ', 'sortie des Maristes', /^Carrefour des Civilisations · sortie/)
    chooseStopInField('Destination', 'Route des pères Maristes × Front de Terre', /^Route des pères Maristes × Front/)
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toContain('Portion cartographiée · sans horaire')
    expect(panel.textContent).toMatch(/délimitent la voirie, pas des arrêts/)
    expect(panel.textContent).not.toContain('Votre trajet')
    const map = screen.getByTestId('highlighted-lines')
    expect(map.textContent).toBe('')
    fireEvent.click(within(panel).getByRole('button', { name: /voir cette portion/i }))
    expect(JSON.parse(map.getAttribute('data-segments')!)).toMatchObject([{ geographyOnly: true, network: 'aftu_tata' }])
    expect(screen.getByTestId('highlighted-stops').textContent).toBe('landmark:bus-osm-305375476,landmark:bus-osm-5563118329,landmark:bus-osm-3403676386')
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i))
    expect(map.textContent).toBe(''); expect(panel.textContent).not.toContain('Portion cartographiée')
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i))
    expect(map.textContent).toBe('')
    fireEvent.click(within(panel).getByRole('button', { name: /voir cette portion/i }))
    fireEvent.click(screen.getByRole('button', { name: /inverser départ et destination/i }))
    expect(map.textContent).toBe(''); expect(panel.textContent).not.toContain('Portion cartographiée')
  })

  it('trace la marche depuis l’îlot de Scat Urbam puis B1 et retire les deux en mode sans marches', () => {
    stubApi([]); render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T19:00' } })
    chooseStopInField('Départ', 'Scat Urbam', /^Scat Urbam · îlot du passage piéton nord/)
    chooseStopInField('Destination', 'Petersen', /^Petersen – Papa Gueye Fall .*BRT/i)
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toMatch(/Accès à pied.*îlot du passage piéton nord.*61 m/)
    expect(panel.textContent).toContain('Descendre à Petersen · quai de descente B1 vers 19:28')
    const map = screen.getByTestId('highlighted-lines')
    expect(JSON.parse(map.getAttribute('data-segments')!)).toMatchObject([{ network: 'walk' }, { network: 'brt' }])
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i))
    expect(map.textContent).toBe(''); expect(panel.textContent).not.toContain('Votre trajet')
  })

  it('sépare le changement à Bargny en deux recherches, respecte les filtres et ne trace que le tronçon choisi', () => {
    stubApi([]); render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T19:00' } })
    chooseStopInField('Départ', 'gare de Dakar', /^Dakar · TER/)
    chooseStopInField('Destination', 'Keur Massar', /^Keur Massar .*Lieux et repères/i)
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toMatch(/Bargny.*AFTU 74/); expect(panel.textContent).not.toContain('Votre trajet')
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    const count = screen.getByLabelText(/correspondances autorisées/i)
    fireEvent.change(count, { target: { value: '0' } }); expect(panel.textContent).not.toContain('Préparer un changement')
    fireEvent.change(count, { target: { value: '1' } }); expect(panel.textContent).toContain('Préparer un changement')
    expect(document.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i)); expect(panel.textContent).not.toContain('Préparer un changement')
    expect(document.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    fireEvent.click(screen.getByLabelText(/uniquement les parcours sans marches/i))
    fireEvent.click(within(panel).getByRole('button', { name: /calculer ce tronçon seul/i }))
    expect(panel.textContent).toMatch(/Votre trajet.*Descendre à Bargny/); expect(panel.textContent).not.toContain('AFTU 74')
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('ter-dakar-diamniadio')
  })

  it('says the read API is unreachable instead of falling back to fabricated data', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('réseau indisponible'))))
    render(<App />)

    await openReadApiState()
    expect(await screen.findByText(/l’api de lecture locale ne répond pas sur \/api/i)).toBeTruthy()
    expect(screen.queryByText(/arrêts publiés/i)).toBeNull()
    expect(screen.queryByText(/démo — yoff aéroport/i)).toBeNull()
  })

  it('shows alert information without source lists or external links', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))

    // La structure GPS/IA est inchangée, mais aucune alerte de démonstration
    // ne remplace désormais un flux absent.
    expect(screen.getByText(/assistant ia/i)).toBeTruthy()
    expect(screen.queryByText(/l’ia croise les sources officielles/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /voir les canaux officiels/i })).toBeNull()
    expect(document.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    expect(await screen.findByRole('heading', { name: /aucune perturbation récente signalée/i })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /Trafic fluide/i })).toBeNull()
  })
})

describe('isolation de la vue carte', () => {
  it('monte la carte sur Explorer et Trajet, et la masque sur Alertes et Paramètres', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(container.querySelector('.app-shell')?.className).not.toContain('is-map-hidden')

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(container.querySelector('.app-shell')?.className).not.toContain('is-map-hidden')

    for (const tab of [/alertes/i, /paramètres/i]) {
      fireEvent.click(screen.getByRole('tab', { name: tab }))
      // Les onglets sans recherche de trajet ne montent pas la carte.
      expect(screen.queryByLabelText('Carte de test')).toBeNull()
      expect(container.querySelector('.app-shell')?.className).toContain('is-map-hidden')
    }

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(container.querySelector('.app-shell')?.className).not.toContain('is-map-hidden')
  })

  it('n’affiche plus le slogan « La ville en mouvement »', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    expect(screen.queryByText(/la ville en mouvement/i)).toBeNull()
    expect(screen.queryByText(/votre ville, votre rythme/i)).toBeNull()
  })

  it('permet de choisir un point sur la carte sans quitter Trajet', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[0])

    // La carte reste visible dans Trajet pendant le choix du point.
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(screen.getByText(/choisissez un point de départ sur la carte/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))

    // Le point est enregistré dans le formulaire Trajet.
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    expect(screen.getByText('Point choisi sur la carte')).toBeTruthy()
  })

  it('réserve le statut de l’API de lecture à l’onglet Paramètres', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    // Onglet Explorer (carte) et Trajet : aucun panneau d’état d’API de lecture.
    expect(screen.queryByText(/affichage vérifié/i)).toBeNull()
    expect(screen.queryByText(/api de lecture/i)).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    expect(screen.queryByText(/api de lecture/i)).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    expect(await screen.findByText(/affichage vérifié/i)).toBeTruthy()
    expect(screen.getByText(/api de lecture · snapshot publié/i)).toBeTruthy()
  })

  it('sélectionne deux arrêts documentaires dans le vrai formulaire et lance uniquement le moteur candidat', async () => {
    setRemoteMobilityGraph(documentaryCandidateGraph())
    updatePreferences('mobility', { networks: { ...getPreferences().mobility.networks, aftu_tata: true } })
    const fetch = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => errorResponse(404, 'NOT_PUBLISHED') },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const originInput = screen.getByLabelText(/^Départ du trajet$/i)
    fireEvent.focus(originInput)
    fireEvent.change(originInput, { target: { value: 'Gare documentaire A' } })
    const originList = await screen.findByRole('listbox', { name: /Départ : arrêts et mobilités/i })
    fireEvent.click(await within(originList).findByRole('option', { name: /Gare documentaire A.*Arrêts documentaires/i }))

    const destinationInput = screen.getByLabelText(/^Destination du trajet$/i)
    fireEvent.focus(destinationInput)
    fireEvent.change(destinationInput, { target: { value: 'Gare documentaire B' } })
    const destinationList = await screen.findByRole('listbox', { name: /Destination : arrêts et mobilités/i })
    fireEvent.click(await within(destinationList).findByRole('option', { name: /Gare documentaire B.*Arrêts documentaires/i }))

    expect(screen.getAllByText(/Arrêt documentaire.*position\/quai à confirmer/i)).toHaveLength(2)
    expect(screen.getByText(/Réf\. stop-a-1/)).toBeTruthy()
    expect(screen.getByText(/Réf\. stop-b-8/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    const candidatePanel = await screen.findByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(candidatePanel.getAttribute('data-result-kind')).toBe('candidate'))
    expect(candidatePanel.textContent).toContain('AFTU / TATA 55')
    expect(candidatePanel.textContent).toContain('Gare documentaire A')
    expect(candidatePanel.textContent).toContain('Gare documentaire B')
    expect(candidatePanel.textContent).toContain('à vérifier')
    expect(fetch.mock.calls.some(([url]) => String(url).startsWith('/api/journeys'))).toBe(false)
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    fireEvent.click(screen.getByRole('button', { name: /retirer le départ/i }))
    expect(screen.queryByRole('region', { name: /parcours bus candidats/i })).toBeNull()
  })


  it('inverse deux arrêts documentaires en conservant leurs identifiants sans inventer le sens retour', async () => {
    setRemoteMobilityGraph(documentaryCandidateGraph())
    updatePreferences('mobility', { networks: { ...getPreferences().mobility.networks, aftu_tata: true } })
    const fetch = stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    const originInput = screen.getByLabelText(/^Départ du trajet$/i)
    fireEvent.focus(originInput)
    fireEvent.change(originInput, { target: { value: 'Gare documentaire A' } })
    const originList = await screen.findByRole('listbox', { name: /Départ : arrêts et mobilités/i })
    fireEvent.click(await within(originList).findByRole('option', { name: /Gare documentaire A.*Arrêts documentaires/i }))

    const destinationInput = screen.getByLabelText(/^Destination du trajet$/i)
    fireEvent.focus(destinationInput)
    fireEvent.change(destinationInput, { target: { value: 'Gare documentaire B' } })
    const destinationList = await screen.findByRole('listbox', { name: /Destination : arrêts et mobilités/i })
    fireEvent.click(await within(destinationList).findByRole('option', { name: /Gare documentaire B.*Arrêts documentaires/i }))

    fireEvent.click(screen.getByRole('button', { name: /inverser départ et destination/i }))
    const selectedReferences = screen.getAllByText(/Réf\. stop-[ab]-[18]/)
    expect(selectedReferences[0].textContent).toContain('stop-b-8')
    expect(selectedReferences[1].textContent).toContain('stop-a-1')
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    const candidatePanel = await screen.findByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(candidatePanel.getAttribute('data-result-kind')).toBe('unavailable'))
    expect(candidatePanel.textContent).toContain('Aucun chemin topologique candidat')
    expect(fetch.mock.calls.some(([url]) => String(url).startsWith('/api/journeys'))).toBe(false)
  })

  it('relie un point de référence TER à un arrêt documentaire par correspondance de nom exacte et unique', async () => {
    setRemoteMobilityGraph(documentaryCandidateGraph())
    updatePreferences('mobility', { networks: { ...getPreferences().mobility.networks, aftu_tata: true, ter: true } })
    const fetch = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => errorResponse(404, 'NOT_PUBLISHED') },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const originInput = screen.getByLabelText(/^Départ du trajet$/i)
    fireEvent.focus(originInput)
    fireEvent.change(originInput, { target: { value: 'Gare de Dakar' } })
    const originList = await screen.findByRole('listbox', { name: /Départ : arrêts et mobilités/i })
    fireEvent.click(await within(originList).findByRole('option', { name: /^Dakar.*TER/i }))

    const destinationInput = screen.getByLabelText(/^Destination du trajet$/i)
    fireEvent.focus(destinationInput)
    fireEvent.change(destinationInput, { target: { value: 'Gare documentaire B' } })
    const destinationList = await screen.findByRole('listbox', { name: /Destination : arrêts et mobilités/i })
    fireEvent.click(await within(destinationList).findByRole('option', { name: /Gare documentaire B.*Arrêts documentaires/i }))

    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    const candidatePanel = await screen.findByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(candidatePanel.getAttribute('data-result-kind')).toBe('candidate'))
    expect(candidatePanel.textContent).toContain('TER')
    expect(candidatePanel.textContent).toContain('AFTU / TATA 57')
    expect(candidatePanel.textContent).toContain('Gare de Dakar')
    expect(candidatePanel.textContent).toContain('Keur Mbaye Fall')
    expect(candidatePanel.textContent).toContain('Gare documentaire B')
    expect(candidatePanel.textContent).toContain('Correspondance candidate')
    expect(candidatePanel.textContent).toContain('accès et correspondance physique non vérifiés')
    expect(fetch.mock.calls.some(([url]) => String(url).startsWith('/api/journeys'))).toBe(false)
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
  })

  it('permet de choisir un arrêt connu directement depuis l’onglet Itinéraire', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    chooseStopInField('Départ', 'petersen', /petersen.*BRT/i)
    chooseStopInField('Destination', 'guediawaye', /préfecture de guédiawaye/i)

    // Les deux arrêts sont sélectionnés et leur itinéraire reste visible sur la carte.
    const submit = screen.getByRole('button', { name: /rechercher mon itinéraire/i }) as HTMLButtonElement
    expect(submit.disabled).toBe(false)
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
  })
})

describe('structure en quatre piliers', () => {
  it('garde Explorer compact et déplace les détails techniques dans Paramètres', () => {
    vi.useFakeTimers()
    // Service actif : jeudi 8 octobre 2026, 12:00 UTC = 12:00 Dakar.
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    expect(screen.getByRole('region', { name: 'Réseaux de référence' })).toBeTruthy()
    // TER et BRT affichent chacun un créneau théorique calculé depuis leur grille.
    expect(document.querySelectorAll('.network-summary-dot.is-referenced')).toHaveLength(5)
    expect(document.querySelectorAll('.network-summary-dot.is-counting')).toHaveLength(2)
    const terPassage = document.querySelector('.network-item-ter .network-summary-passage')
    expect(terPassage?.querySelector('strong')?.textContent).toMatch(/^\d+ min$/)
    expect(terPassage?.querySelector('small')).toBeNull()
    const brtPassage = document.querySelector('.network-item-brt .network-summary-passage')
    expect(brtPassage?.querySelector('strong')?.textContent).toMatch(/^\d+ min$/)
    expect(brtPassage?.getAttribute('title')).toMatch(/passage estimé/i)
    expect(brtPassage?.getAttribute('aria-label')).toMatch(/passage estimé.*pas du temps réel/i)
    expect(brtPassage?.querySelector('small')).toBeNull()
    // DDD et le réseau unifié AFTU / TATA invitent à choisir un arrêt, sans phase réseau inventée.
    for (const network of ['ddd','aftu_tata']) {
      const passage = document.querySelector(`.network-item-${network} .network-summary-passage`)
      const badge = document.querySelector(`.network-item-${network} .mobility-badge`)
      expect(passage).toBeTruthy()
      expect(badge).toBeTruthy()
      expect(passage!.querySelector('strong')?.textContent).toBe('…')
      expect(passage!.querySelector('small')).toBeNull()
      expect(passage!.compareDocumentPosition(badge!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
    }
    expect(document.querySelectorAll('.network-item-aftu_tata')).toHaveLength(1)
    expect(document.querySelector('.network-summary-estimates')).toBeNull()
    expect(screen.queryByText(/décompte théorique · pas de temps réel/i)).toBeNull()
    expect(screen.queryByText(/vérification en ligne non documentée/i)).toBeNull()
    expect(screen.queryByText(/validité calendaire/i)).toBeNull()
    expect(screen.queryByText(/38 lignes · 400 bus/)).toBeNull()
    // Aucune affirmnation de temps réel : l’écran ne revendique jamais le direct.
    expect(document.querySelector('.is-live')).toBeNull()
    expect(screen.queryByText(/^LIVE$/i)).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    expect(screen.getByRole('region', { name: 'Fréquences et services de référence' })).toBeTruthy()
    expect(screen.getByText(/05:30–21:00 · amplitude réseau/)).toBeTruthy()
    expect(screen.getByText(/38 lignes · 400 bus/)).toBeTruthy()
    expect(screen.getByText(/72 lignes · 2\s?300 bus · 14 GIE/)).toBeTruthy()
    expect(screen.queryByText(/vérification en ligne non documentée/)).toBeNull()
    expect(document.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    vi.useRealTimers()
  })

  it('expose exactement quatre onglets, avec leurs rôles exclusifs', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent)
    expect(tabs).toEqual(['Explorer', 'Trajet', 'Alertes', 'Paramètres'])
    // Les anciens libellés ne doivent plus exister comme onglets.
    expect(screen.queryByRole('tab', { name: /^carte$/i })).toBeNull()
    expect(screen.queryByRole('tab', { name: /^itinéraire$/i })).toBeNull()
    expect(screen.queryByRole('tab', { name: /gouvernance/i })).toBeNull()
  })

  it('shows the map in Explorer and Trajet, and the destination guide only in Explorer', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(screen.getByLabelText('Code couleur des mobilités')).toBeTruthy()
    expect(screen.getByPlaceholderText('On va où ?')).toBeTruthy()
    expect(screen.getByRole('button', { name: /définir la maison sur la carte/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /définir le boulot sur la carte/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /définir une adresse sur la carte/i })).toBeTruthy()

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()
    expect(screen.queryByLabelText('Code couleur des mobilités')).toBeNull()
    expect(screen.getByRole('group', { name: /réseaux à utiliser/i })).toBeTruthy()
    expect(screen.queryByPlaceholderText('On va où ?')).toBeNull()
    expect(screen.queryByRole('search')).toBeNull()

    for (const tab of [/alertes/i, /paramètres/i]) {
      fireEvent.click(screen.getByRole('tab', { name: tab }))
      expect(screen.queryByLabelText('Carte de test')).toBeNull()
      expect(screen.queryByPlaceholderText('On va où ?')).toBeNull()
      expect(screen.queryByRole('search')).toBeNull()
    }
  })

  /** Bug du 10 octobre 2026 : l'ouverture du clavier mobile au toucher du champ
   *  « On va où ? » étirait la page vers le haut et rognait l'en-tête. La
   *  coquille porte une hauteur en pixels qui ne bouge pas pendant le clavier. */
  it('verrouille la hauteur de la coquille pendant l’ouverture du clavier mobile', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    vi.stubGlobal('innerHeight', 800)
    const visual = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, width: 390, offsetLeft: 0 })
    vi.stubGlobal('visualViewport', visual)

    const { container } = render(<App />)
    const shell = container.querySelector<HTMLElement>('.app-shell')
    expect(shell?.style.getPropertyValue('--app-height')).toBe('800px')

    const field = screen.getByPlaceholderText('On va où ?')
    act(() => {
      field.focus()
    })
    act(() => {
      visual.height = 470
      visual.dispatchEvent(new Event('resize'))
    })

    // La mise en page garde sa hauteur : rien ne se décale sous le doigt.
    expect(shell?.classList.contains('is-keyboard-open')).toBe(true)
    expect(shell?.style.getPropertyValue('--app-height')).toBe('800px')

    act(() => {
      field.blur()
      visual.height = 800
    })
    expect(shell?.classList.contains('is-keyboard-open')).toBe(false)
    expect(shell?.style.getPropertyValue('--app-height')).toBe('800px')
  })

  it('keeps Trajet focused on the route form and hides the Explorer search field', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    expect(screen.queryByText(/résultats de recherche/i)).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    expect(screen.getByText('GUIDE DE TRAJET')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /planifier un trajet/i })).toBeNull()
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    expect(screen.queryByRole('search')).toBeNull()
    expect(screen.queryByText(/réseaux pris en charge/i)).toBeNull()
    expect(container.querySelector('.advanced-planner')?.hasAttribute('open')).toBe(false)

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    expect(screen.getByPlaceholderText('On va où ?')).toBeTruthy()
  })

  it('answers a question from the Explorer search and opens results in Trajet', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    const search = screen.getByLabelText(/rechercher un arrêt, une station ou une destination/i)
    fireEvent.change(search, { target: { value: 'liste des stations BRT' } })
    fireEvent.submit(search.closest('form')!)

    expect(await screen.findByText(/assistant mobilité/i)).toBeTruthy()
    // L’assistant distingue les 21 stations annoncées par l’opérateur des 23 points de référence.
    expect(screen.getByText(/21 stations/)).toBeTruthy()
    expect(screen.getByText(/23 points d’infrastructure/)).toBeTruthy()
expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
expect(screen.queryByRole('search')).toBeNull()
  })

  it('range l’aide, les CGU, l’historique et la console technique dans Paramètres', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    expect(screen.queryByText(/mode d’emploi/i)).toBeNull()
    expect(screen.queryByRole('heading', { name: /conditions d’utilisation/i })).toBeNull()
    expect(screen.queryByRole('heading', { name: /mises à jour/i })).toBeNull()
    expect(screen.queryByText(/console d’administration locale/i)).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    expect((await screen.findAllByText(/mode d’emploi/i)).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByText(/^conditions d’utilisation$/i))
    expect(screen.getByRole('heading', { name: /conditions d’utilisation/i })).toBeTruthy()
    expect(screen.getByText(/aucune donnée temps réel \(position de véhicule, retard constaté\)/i)).toBeTruthy()
    expect(screen.getByText(/jamais transmise à un tiers/i)).toBeTruthy()
    fireEvent.click(screen.getByText(/^mises à jour$/i))
    expect(screen.getByRole('heading', { name: /mises à jour/i })).toBeTruthy()
    // La console technique est repliée : le catalogue n’est pas interrogé tant
    // que l’utilisateur ne l’ouvre pas.
    expect(screen.queryByText(/catalogue local vérifié/i)).toBeNull()
    expect(screen.queryByText(/console hors ligne/i)).toBeNull()
  })
})

describe('published snapshot in the app', () => {
  it('shows the published snapshot, its provenance and its theoretical stops', async () => {
    publishedApi()
    render(<App />)

    await openReadApiState()
    expect(screen.getByText(/^snapshot publié servi$/i)).toBeTruthy()
    expect(screen.getByText(/^publié$/i)).toBeTruthy()
    expect(screen.getByText(/démonstration locale · version demo-2026-10/i)).toBeTruthy()
    expect(screen.getByText(/aucune position de véhicule/i)).toBeTruthy()
    expect(screen.queryByText(/aucun réseau de transport n’est actuellement disponible/i)).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    expect(screen.getByPlaceholderText('On va où ?')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    expect(await screen.findByText(/^L1 · Démo — Plateau ↔ Yoff$/)).toBeTruthy()
    expect(screen.getByText(/démo — médina ↔ guédiawaye/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))

    fireEvent.click(screen.getAllByRole('button', { name: /me localiser/i })[0])
    expect(await screen.findByText('Démo — Plateau Sud')).toBeTruthy()
    expect(screen.getByText(/à 24 m/)).toBeTruthy()
    expect(screen.getByTestId('mapped-stops').textContent).toBe('Démo — Plateau Sud | Démo — Yoff Aéroport')
  })

  it('limits published nearby stops to the 15-minute walking range', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
      { match: '/api/stops/D2', respond: () => jsonResponse(STOP_D2_DETAIL) },
    ])
    stubGeolocation()
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^ma position$/i }))

    const nearbyPanel = await screen.findByRole('region', { name: 'Mobilités à proximité' })
    expect(within(nearbyPanel).getByRole('button', { name: /démo — plateau sud/i })).toBeTruthy()
    expect(within(nearbyPanel).queryByText('Démo — Yoff Aéroport')).toBeNull()

    fireEvent.click(within(nearbyPanel).getByRole('button', { name: /démo — plateau sud/i }))
    expect(await screen.findByRole('region', { name: /arrêt démo — plateau sud/i })).toBeTruthy()
  })

  it('opens a stop card with the lines and the theoretical window, then uses it as a destination', async () => {
    publishedApi()
    render(<App />)
    await openReadApiState()
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))

    const search = screen.getByLabelText(/rechercher un arrêt, une station ou une destination/i)
    fireEvent.change(search, { target: { value: 'yoff' } })
    fireEvent.submit(search.closest('form')!)

    expect(await screen.findByText('Démo — Yoff Aéroport')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /démo — yoff aéroport/i }))

    expect(await screen.findByRole('region', { name: /arrêt démo — yoff aéroport/i })).toBeTruthy()
    expect(screen.getByText(/07:05:00 → 07:20:00/)).toBeTruthy()
    expect(screen.getByText(/ni une position, ni un temps réel/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /partir d’ici/i }))
    // Le point de départ reprend l’arrêt publié et ses coordonnées déclarées.
    expect(await screen.findByText(/14\.7480, -17\.4900 · arrêt publié/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /aller ici/i }))
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    expect(await screen.findByText(/horaires théoriques déclarés/i)).toBeTruthy()
    expect(screen.queryByText(/moteur d’itinéraires pas encore en place/i)).toBeNull()
  })

  it('proposes only declared direct rides, with their theoretical times', async () => {
    const fetchMock = publishedApi()
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getByRole('button', { name: /utiliser ma position comme départ/i }))
    expect(await screen.findByText('14.7051, -17.4602')).toBeTruthy()

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    const search = screen.getByLabelText(/rechercher un arrêt, une station ou une destination/i)
    fireEvent.change(search, { target: { value: 'yoff' } })
    fireEvent.submit(search.closest('form')!)
    fireEvent.click(await screen.findByRole('button', { name: /démo — yoff aéroport/i }))
    fireEvent.click(await screen.findByRole('button', { name: /aller ici/i }))

    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    expect(await screen.findByText(/horaires théoriques déclarés/i)).toBeTruthy()
    expect(screen.getAllByText(/1 course directe/i).length).toBeGreaterThan(0)
    expect(screen.getByText('06:00')).toBeTruthy()
    expect(screen.getByText('06:42')).toBeTruthy()
    expect(screen.getByText(/≈ 42 min/)).toBeTruthy()
    expect(screen.getByText('Démo — Plateau Nord')).toBeTruthy()
    expect(screen.getByText('Démo — Plateau Sud')).toBeTruthy()
    expect(screen.getByText(/31 m indicatifs · accès piéton non vérifié/i)).toBeTruthy()
    expect(screen.getByText(/ni position ni estimation temps réel/i)).toBeTruthy()
    expect(screen.queryByText(/position de véhicule/i)).toBeNull()

    // Le départ géolocalisé part en coordonnées, la destination garde l’identité de l’arrêt publié.
    const journeyCall = fetchMock.mock.calls.map((call) => String(call[0])).find((url) => url.startsWith('/api/journeys'))
    expect(journeyCall).toBeDefined()
    const query = new URLSearchParams(journeyCall!.split('?')[1])
    expect(query.get('origin_lat')).toBe('14.705100')
    expect(query.get('origin_lon')).toBe('-17.460200')
    expect(query.get('origin')).toBeNull()
    expect(query.get('destination')).toBe('D6')
    expect(query.get('at')).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(query.get('max_walk_m')).toBe('900')
    expect(query.get('networks')).toBe('ter,brt,ddd,aftu_tata')
  })

  it('applies the selected network filters to published direct journey results', async () => {
    updatePreferences('mobility', {
      networks: { ter: true, brt: false, ddd: false, aftu_tata: false },
    })
    const terRide = {
      ...JOURNEYS_PAYLOAD.results[0],
      trip_id: 'TER-REFERENCE-1',
      route: { ...JOURNEYS_PAYLOAD.results[0].route, route_id: 'TER-1', short_name: 'TER', long_name: 'TER Dakar – Diamniadio' },
    }
    const dddRide = {
      ...JOURNEYS_PAYLOAD.results[0],
      trip_id: 'DDD-REFERENCE-1',
      route: { ...JOURNEYS_PAYLOAD.results[0].route, route_id: 'DDD-1', short_name: 'DDD 1', long_name: 'Dakar Dem Dikk' },
    }
    const fetchMock = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => jsonResponse({ ...JOURNEYS_PAYLOAD, results: [terRide, dddRide], result_count: 2 }) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    chooseStopInField('Départ', 'petersen', /petersen.*BRT/i)
    chooseStopInField('Destination', 'keur mbaye', /^Keur Mbaye Fall · TER/i)
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    const results = await screen.findByRole('region', { name: /courses directes proposées/i })
    expect(results.closest('[data-testid="route-results"]')?.getAttribute('data-published-direct-results')).toBe('1')
    expect(results.textContent).toContain('TER')
    expect(results.textContent).not.toContain('Dakar Dem Dikk')
    const journeyCall = fetchMock.mock.calls.map((call) => String(call[0])).find((url) => url.startsWith('/api/journeys'))
    expect(journeyCall).toBeDefined()
    expect(new URLSearchParams(journeyCall!.split('?')[1]).get('networks')).toBe('ter')
  })

  it('actualise le compte à rebours programmé sans recharger et nettoie son timer', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    const scheduledPayload = {
      ...JOURNEYS_PAYLOAD,
      requested_at: '2026-10-08T12:00:00.000Z',
      results: [{
        ...JOURNEYS_PAYLOAD.results[0],
        board: { ...JOURNEYS_PAYLOAD.results[0].board, departure: '12:05:01' },
        alight: { ...JOURNEYS_PAYLOAD.results[0].alight, arrival: '12:47:01' },
        next_departure_at: '2026-10-08T12:05:01Z',
        departure_status: 'SCHEDULED',
      }],
    }
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => jsonResponse(scheduledPayload) },
    ])
    const view = render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[0])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[1])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(screen.getByText(/Départ programmé · 6 min/)).toBeTruthy()
    expect(view.container.querySelector('.journey-countdown time, .journey-countdown .passage-remaining')).toBeNull()
    act(() => vi.advanceTimersByTime(1000))
    expect(view.container.querySelector('.journey-countdown time, .journey-countdown .passage-remaining')).toBeNull()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(31_000)
    })
    expect(screen.getByText(/Départ programmé · 5 min/)).toBeTruthy()
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('explains the absence of a direct ride without proposing a detour', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
      { match: '/api/journeys', respond: () => jsonResponse(JOURNEYS_NO_RIDE) },
    ])
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getByRole('button', { name: /utiliser ma position comme départ/i }))
    // Le départ est déjà la position GPS : c’est donc le champ Destination
    // (deuxième bouton) que l’on désigne sur la carte.
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[1])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    expect((await screen.findAllByText(/aucune course directe déclarée/i)).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/calcul sur tracés vérifiés est présenté séparément/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/12\/10\/2026/)).toBeTruthy()
    expect(screen.queryByText(/^\d+ min$/)).toBeNull()
  })

  it('says the routing graph is missing instead of guessing an itinerary', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
      { match: '/api/journeys', respond: () => errorResponse(409, 'GRAPH_UNAVAILABLE') },
    ])
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getByRole('button', { name: /utiliser ma position comme départ/i }))
    // Le départ est déjà la position GPS : c’est donc le champ Destination
    // (deuxième bouton) que l’on désigne sur la carte.
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[1])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    expect(await screen.findByText(/horaires du snapshot indisponibles/i)).toBeTruthy()
    expect(screen.getAllByText(/graphe d’itinéraires n’est pas construit/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/npm run graph:build/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/aucun trajet n’est deviné en attendant/i).length).toBeGreaterThan(0)
  })

  it('refuses a point that matches no published stop rather than inventing a place', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
      { match: '/api/journeys', respond: () => errorResponse(404, 'PLACE_NOT_FOUND') },
    ])
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getByRole('button', { name: /utiliser ma position comme départ/i }))
    // Le départ est déjà la position GPS : c’est donc le champ Destination
    // (deuxième bouton) que l’on désigne sur la carte.
    fireEvent.click(screen.getAllByRole('button', { name: /choisir un point sur la carte/i })[1])
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))

    expect(await screen.findByText(/horaires du snapshot indisponibles/i)).toBeTruthy()
    expect(screen.getAllByText(/aucun lieu n’est deviné/i).length).toBeGreaterThan(0)
  })

  it('shows nothing as current when the published period is over', async () => {
    stubApi([
      {
        match: '/api/network',
        respond: () =>
          jsonResponse({
            ...NETWORK_PUBLISHED,
            snapshot: { ...NETWORK_PUBLISHED.snapshot, validity_status: 'STALE' },
          }),
      },
    ])
    render(<App />)

    await openReadApiState()
    expect(screen.getByText(/ne couvre pas aujourd’hui/i)).toBeTruthy()
    expect(screen.getByText(/rien n’est affiché comme actuel/i)).toBeTruthy()
    expect(screen.getByText(/^période dépassée$/i)).toBeTruthy()
    expect(screen.queryByText(/démo — plateau sud/i)).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    expect(screen.getByText(/aucune donnée publiée à explorer/i)).toBeTruthy()
  })

  it('reports a withdrawn publication instead of keeping the snapshot on screen', async () => {
    let published = true
    // Ce scénario sélectionne D6 à Yoff : on simule donc le GPS à cet arrêt.
    stubGeolocation(14.748, -17.49)
    stubApi([
      {
        match: '/api/network',
        respond: () => (published ? jsonResponse(NETWORK_PUBLISHED) : jsonResponse(NETWORK_EMPTY)),
      },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse({
        count: 2,
        results: [
          { ...NEARBY_PAYLOAD.results[0], distance_m: 4860 },
          { ...NEARBY_PAYLOAD.results[1], distance_m: 0 },
        ],
      }) },
      { match: '/api/stops/D6', respond: () => (published ? jsonResponse(STOP_D6_DETAIL) : errorResponse(404, 'NOT_PUBLISHED')) },
    ])
    render(<App />)
    await openReadApiState()

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    fireEvent.click(screen.getAllByRole('button', { name: /me localiser/i })[0])
    fireEvent.click(await screen.findByRole('button', { name: /démo — yoff aéroport/i }))
    expect(await screen.findByRole('region', { name: /arrêt démo — yoff aéroport/i })).toBeTruthy()
    expect(screen.getByTestId('mapped-stops').textContent).toContain('Démo — Yoff Aéroport')

    // The publication is withdrawn server-side: refreshing must drop the view
    // instead of keeping a snapshot that is no longer served.
    published = false
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    fireEvent.click(screen.getByRole('button', { name: /actualiser l’état de publication/i }))

    expect(await screen.findByText(/aucun réseau de transport n’est actuellement disponible/i)).toBeTruthy()
    expect(screen.queryByRole('region', { name: /arrêt démo — yoff aéroport/i })).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    expect(screen.getByTestId('mapped-stops').textContent).toBe('')
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    fireEvent.click(screen.getByText(/^état des données$/i))
    expect(screen.getByText(/aucune donnée publiée à explorer/i)).toBeTruthy()
  })

  it('keeps the map at the top and makes saved destinations useful for routing', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    expect(container.querySelector('.app-shell')?.className).toContain('tab-explore')
    expect(container.querySelector('.map-stage')).toBeTruthy()
    expect(container.querySelector('.destination-shortcuts-row')?.children).toHaveLength(3)
    expect(screen.getByPlaceholderText('On va où ?')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /définir la maison sur la carte/i }))
    expect(container.querySelector('.map-pick-banner')?.textContent).toMatch(/touchez la carte pour définir maison/i)
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))

    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    expect(screen.getByText('Maison')).toBeTruthy()
    expect(JSON.parse(window.localStorage.getItem('dakar-bus:destinations') ?? '{}').home).toMatchObject({
      lat: 14.7001,
      lng: -17.4502,
    })

    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    fireEvent.click(screen.getByRole('button', { name: /rentrer à la maison/i }))
    expect(screen.getByRole('tab', { name: /^trajet$/i }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Maison')).toBeTruthy()
  })
})

const CATALOG_PAYLOAD = {
  datasets: [
    {
      dataset_id: 'ddd-2026-10-abcdef123456',
      integrity: 'OK',
      effective_validity_status: 'CURRENT',
      review_status: 'APPROVED',
      ledger_integrity: 'OK',
      operator: 'Dakar Dem Dikk',
      dataset_version: '2026-10',
      source: 'Éditeur de données publiques',
      source_type: 'OFFICIAL',
      service_status: 'ACTIVE',
      reviewer_id: 'fatou.ndiaye',
      reviewed_at: '2026-10-08T11:30:00+00:00',
      publication_status: 'NOT_PUBLISHED',
    },
  ],
}

const PIPELINE_PAYLOAD = {
  generated_at: '2026-10-08T12:00:00+00:00',
  counts: { staged: 1, approved: 1, published: 0 },
  stages: [
    { id: 'staged', label: 'Staging', count: 1, note: 'Archive copiée' },
    { id: 'pending_review', label: 'En revue', count: 0, note: 'Attente de décision' },
    { id: 'approved', label: 'Approuvé', count: 1, note: 'Attestations complètes' },
    { id: 'rejected', label: 'Refusé', count: 0, note: 'Motif enregistré' },
    { id: 'published', label: 'Publié', count: 0, note: 'Snapshot daté' },
  ],
  data_policy: 'Lecture seule',
  publication_status: 'NOT_PUBLISHED',
}

describe('governance console', () => {
  it('says the local console is offline instead of inventing staged datasets', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('réseau indisponible'))))
    render(<App />)
    await openLocalConsole()

    expect(await screen.findByText(/console hors ligne/i)).toBeTruthy()
    expect(screen.queryByText(/ddd-2026-10-abcdef123456/i)).toBeNull()
    expect(screen.queryByText(/fatou\.ndiaye/i)).toBeNull()
    expect(screen.getByText(/une approbation ne publie rien/i)).toBeTruthy()
  })

  it('shows the catalog read from the API and the publication stage as implemented', async () => {
    stubApi([
      { match: '/api/catalog', respond: () => jsonResponse(CATALOG_PAYLOAD) },
      { match: '/api/pipeline', respond: () => jsonResponse(PIPELINE_PAYLOAD) },
      { match: '/api/session', respond: () => jsonResponse({ authenticated: false }) },
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
    ])
    render(<App />)
    await openLocalConsole()

    expect(await screen.findByText('ddd-2026-10-abcdef123456')).toBeTruthy()
    expect(screen.getByText(/catalogue local vérifié/i)).toBeTruthy()
    // The connected console is mounted with the catalogue and asks for an account.
    expect(await screen.findByText(/aucune session ouverte/i)).toBeTruthy()
    expect(screen.getByText(/npm run actors -- create/)).toBeTruthy()
    expect(screen.getByText('Approuvé')).toBeTruthy()
    expect(screen.getByText('fatou.ndiaye · 2026-10-08 11:30 UTC')).toBeTruthy()
    expect(screen.getByText('NOT_PUBLISHED')).toBeTruthy()
    expect(screen.getAllByText(/snapshot daté et haché/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/non implémentée · rien n’est exposé publiquement/i)).toBeNull()
  })

  it('reports a published snapshot as published instead of hiding it', async () => {
    const publishedCatalog = {
      datasets: [{ ...CATALOG_PAYLOAD.datasets[0], publication_status: 'PUBLISHED', publication_snapshot_id: 'snap-20261008t131934z-demo' }],
    }
    const publishedPipeline = {
      ...PIPELINE_PAYLOAD,
      counts: { ...PIPELINE_PAYLOAD.counts, published: 1 },
      publication_status: 'PUBLISHED',
    }
    stubApi([
      { match: '/api/catalog', respond: () => jsonResponse(publishedCatalog) },
      { match: '/api/pipeline', respond: () => jsonResponse(publishedPipeline) },
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
    ])
    render(<App />)
    await openLocalConsole()

    expect(await screen.findByText('PUBLISHED')).toBeTruthy()
    const publicationStage = Array.from(document.querySelectorAll('.governance-stage')).find((stage) =>
      stage.textContent?.includes('Publication'),
    )
    expect(publicationStage?.querySelector('.governance-stage-count')?.textContent).toBe('1')
  })

  it('refuses a malformed API response instead of rendering a fake catalog', async () => {
    stubApi([
      { match: '/api/catalog', respond: () => jsonResponse({ datasets: [{ nope: true }] }) },
      { match: '/api/pipeline', respond: () => jsonResponse(PIPELINE_PAYLOAD) },
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
    ])
    render(<App />)
    await openLocalConsole()

    expect(await screen.findByText(/console hors ligne/i)).toBeTruthy()
    expect(screen.getByText(/une entrée du catalogue est incomplète/i)).toBeTruthy()
  })
})

describe('décomptes dynamiques de l’Explorer', () => {
  it('fait descendre les décomptes théoriques TER et BRT en minutes', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    expect(document.querySelectorAll('.network-summary-dot.is-counting')).toHaveLength(2)
    fireEvent.click(document.querySelector('.network-item-brt .network-summary-header')!)
    expect(document.querySelector('.network-item-brt .network-summary-detail')?.textContent).toContain('6 min du lundi au samedi')
    expect(document.querySelector('.network-item-brt .network-summary-detail')?.textContent).toContain('10 min de 06:00 à 11:00')
    const readMinutes = (network: string) => {
      const value = document.querySelector(`.network-item-${network} .network-summary-passage strong`)?.textContent ?? ''
      expect(value).toMatch(/^\d+ min$/)
      return Number(value.match(/^(\d+) min$/)?.[1] ?? NaN)
    }
    const terBefore = readMinutes('ter')
    const brtBefore = readMinutes('brt')
    await act(async () => { await vi.advanceTimersByTimeAsync(61_000) })
    expect(readMinutes('ter')).toBeLessThan(terBefore)
    expect(readMinutes('brt')).toBeLessThan(brtBefore)
  })

  it('keeps the AFTU/TATA summary active until its 22:50 display cap', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-07T21:30:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const first = render(<App />)
    const header = first.container.querySelector('.network-item-aftu_tata .network-summary-header')!
    expect(header.getAttribute('data-service-status')).toBe('ACTIVE')
    expect(header.querySelector('.network-summary-passage')?.textContent).not.toBe('Fin de service')
    first.unmount()

    vi.setSystemTime(new Date('2026-11-07T22:50:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const last = render(<App />)
    const closed = last.container.querySelector('.network-item-aftu_tata .network-summary-header')!
    expect(closed.getAttribute('data-service-status')).toBe('FINISHED')
    expect(closed.querySelector('.network-summary-passage')?.textContent).toBe('Fin de service')
    last.unmount()
    vi.useRealTimers()
  })

  it('ouvre les fiches DDD et AFTU / TATA sans inventer un départ pour tout le réseau', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-07T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    for (const network of ['ddd','aftu_tata']) {
      const passage = container.querySelector(`.network-item-${network} .network-summary-passage`)
      expect(passage?.querySelector('strong')?.textContent).toBe('…')
      expect(passage?.querySelector('small')).toBeNull()
    }
    expect(container.querySelector('.network-summary-estimates')).toBeNull()

    // Les affichages TER et BRT conservent leurs informations de fréquence existantes.
    expect(container.querySelector('.network-item-ter .network-summary-passage small')).toBeNull()
    expect(container.querySelector('.network-item-brt .network-summary-passage small')).toBeNull()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000)
    })
    expect(container.querySelector('.network-item-ddd .network-summary-passage time')).toBeNull()
    expect(container.querySelector('.network-item-aftu_tata .network-summary-passage time')).toBeNull()
    vi.useRealTimers()
  })

  it.each([
    ['2026-11-22T03:00:00Z', 'FINISHED', 'Fin de service'],
    ['2026-11-22T06:05:00Z', 'UPCOMING', 'Reprise dans 12 min'],
    ['2026-12-25T06:05:00Z', 'UPCOMING', 'Reprise dans 12 min'],
    ['2027-01-04T06:05:00Z', 'ACTIVE', '—'], // aucun passage TER déclaré à cet instant
  ])('distingue l’amplitude de Dakar du prochain passage déclaré à %s', (at, state, text) => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(at))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)
    const header = container.querySelector('.network-item-ter .network-summary-header')!
    expect(header.getAttribute('data-service-status')).toBe(state)
    expect(header.querySelector('.network-summary-passage strong')?.textContent).toBe(text)
    expect(header.querySelector('time, .is-counting, .station-board-double-apostrophe')).toBeNull()
    for (const id of ['brt', 'ddd', 'aftu_tata']) {
      const bus = container.querySelector(`.network-item-${id} .network-summary-header`)!
      const busStatus = bus.getAttribute('data-service-status')
      // Chaque réseau conserve sa propre amplitude : elle ne doit pas être
      // forcée à suivre le statut TER utilisé par ce scénario.
      expect(['ACTIVE', 'UPCOMING', 'FINISHED']).toContain(busStatus)
      const busLabel = bus.querySelector('.network-summary-passage strong')?.textContent
      expect(bus.querySelector('time, .network-summary-passage.is-counting')).toBeNull()
      if (busStatus === 'FINISHED') {
        expect(busLabel).toBe('Fin de service')
        expect(bus.querySelectorAll('.network-summary-passage').length).toBe(1)
        expect(container.querySelector(`.network-item-${id} .network-summary-detail`)).toBeNull()
      } else {
        expect(busLabel).not.toBe('Fin de service')
      }
    }
  })

  it('affiche uniquement « Fin de service » pour toutes les mobilités, maritime compris', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-22T23:05:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)
    expect(container.querySelector('.network-summary-heading')).toBeNull()
    for (const id of ['ter', 'brt', 'ddd', 'aftu_tata']) {
      const item = container.querySelector(`.network-item-${id}`)!
      const header = item.querySelector('.network-summary-header')!
      expect(header.getAttribute('data-service-status')).toBe('FINISHED')
      expect(header.querySelector('.network-summary-passage')?.textContent).toBe('Fin de service')
      expect(header.querySelector('time, .passage-remaining, .is-counting')).toBeNull()
      fireEvent.click(header)
      expect(item.querySelector('.network-summary-detail')).toBeNull()
    }
    const maritime = container.querySelector('.network-item-maritime')!
    expect(maritime.querySelector('.network-summary-passage')?.textContent).toBe('Fin de service')
    fireEvent.click(maritime.querySelector('.network-summary-header')!)
    expect(maritime.querySelector('.network-summary-detail')).toBeNull()
    vi.useRealTimers()
  })

  it('masque le détail DDD et ne conserve que « Fin de service » après fermeture du réseau', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-19T23:29:00Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)
    const network = container.querySelector<HTMLButtonElement>('.network-item-ddd .network-summary-header')!
    expect(network.getAttribute('data-service-status')).toBe('FINISHED')
    expect(network.querySelector('.network-summary-passage')?.textContent).toBe('Fin de service')
    expect(network.querySelector('time, .passage-remaining, .is-counting')).toBeNull()
    fireEvent.click(network)
    expect(container.querySelector('.network-item-ddd .network-summary-detail')).toBeNull()
    vi.useRealTimers()
  })

  it('affiche les arcs sur les passages dont le service a effectivement commencé', async () => {
    vi.useFakeTimers()
    // Jeudi 8 octobre 2026, 12:00 UTC : TER, BRT, DDD et AFTU/TATA sont en service actif.
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    // Le TER et le BRT disposent ici d'une grille de créneaux théoriques.
    const terPassage = container.querySelector('.network-item-ter .network-summary-passage')
    expect(terPassage?.textContent).toMatch(/\d+ min/)
    expect(terPassage?.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    const brtPassage = container.querySelector('.network-item-brt .network-summary-passage')
    expect(brtPassage?.textContent).toMatch(/\d+ min/)
    expect(brtPassage?.querySelector('.station-board-double-apostrophe')).not.toBeNull()

    // Les tableaux par station / par ligne : chaque créneau qui décompte affiche
    // les deux arcs, y compris en dépliant DDD et AFTU / TATA.
    const expectArcsOnCountdowns = (root: ParentNode) => {
      const countdowns = [...root.querySelectorAll('.station-board-passage strong')]
        .filter((strong) => /\d+ min/.test(strong.textContent ?? ''))
      expect(countdowns.length).toBeGreaterThan(0)
      // Un passage hérité d'une journée précédente peut décompter sans reprise du service.
      expect(countdowns.some((strong) => strong.querySelector('.station-board-double-apostrophe'))).toBe(true)
    }
    for (const network of ['ter', 'ddd', 'aftu_tata'] as const) {
      fireEvent.click(container.querySelector(`.network-item-${network} .network-summary-header`)!)
      await settleLazyScheduleBoard(); expect(container.querySelector('.station-board')).not.toBeNull()
      const board = container.querySelector('.station-board') as HTMLElement
      expect(board).toBeTruthy()
      expectArcsOnCountdowns(board)
      fireEvent.click(container.querySelector(`.network-item-${network} .network-summary-header`)!)
    }
    vi.useRealTimers()
  })

  it('ouvre les tableaux horaires existants depuis chaque barre du bandeau de référence', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    const cases = [
      ['TER', 'ter'],
      ['BRT', 'brt'],
      ['DDD', 'ddd'],
      ['AFTU', 'aftu_tata'],
    ] as const
    const legend = within(screen.getByRole('region', { name: 'Réseaux de référence' }))
    for (const [label, network] of cases) {
      // Scope the accessible-name lookup to the four controls, not the entire
      // timetable just expanded (hundreds of unrelated interactive rows).
      const button = legend.getByRole('button', { name: `Afficher les horaires et arrêts ${label}` })
      fireEvent.click(button)
      if (network === 'ddd' || network === 'aftu_tata') await settleLazyScheduleBoard()
      expect(container.querySelector(`.network-item-${network}`)?.className).toContain('is-selected')
      if (network === 'brt') {
        expect(container.querySelector('.network-item-brt .network-summary-detail')?.textContent).toContain('21 stations')
        expect(container.querySelector('.network-item-brt .network-summary-detail .station-board')).toBeNull()
      } else {
        expect(container.querySelector(`.network-item-${network} .network-summary-detail .station-board`)).not.toBeNull()
      }
      fireEvent.click(button)
      expect(button.getAttribute('aria-pressed')).toBe('false')
    }
    vi.useRealTimers()
  })

  it('place « Mes destinations » au-dessus des réseaux de référence', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    const destinations = container.querySelector('.destination-shortcuts')
    const networks = container.querySelector('.network-summary-section')
    expect(destinations).toBeTruthy()
    expect(networks).toBeTruthy()
    // DOCUMENT_POSITION_FOLLOWING : les réseaux suivent les destinations dans le DOM.
    expect(destinations!.compareDocumentPosition(networks!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('remplace l’indication passive par le bouton Mobilités à proximité', async () => {
    stubGeolocation(14.7003482, -17.4416523)
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    expect(screen.queryByText(/Touchez la carte ou cherchez une destination/i)).toBeNull()
    const launch = screen.getByRole('button', { name: 'Mobilités à proximité' })
    expect(launch.className).toContain('nearby-mobility-launch')

    const destinations = container.querySelector('.destination-shortcuts')
    const networks = container.querySelector('.network-summary-section')
    expect(launch.compareDocumentPosition(destinations!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(destinations!.compareDocumentPosition(networks!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(launch)
    const panel = await screen.findByRole('region', { name: 'Mobilités à proximité' })
    expect(launch.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(panel.compareDocumentPosition(destinations!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(destinations!.compareDocumentPosition(networks!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(panel).getByText('Arrêts TER')).toBeTruthy()
    expect(within(panel).getByText(/Aucun arrêt BRT à 15 min à pied maximum/i)).toBeTruthy()
    expect(within(panel).getByText('Bus DDD')).toBeTruthy()
    expect(within(panel).getAllByText(/^\d+ min à pied$/).length).toBeGreaterThan(0)
    expect(within(panel).getByText('Arrêts AFTU / TATA')).toBeTruthy()
    expect(within(panel).getByText(/pas de position de véhicule/i)).toBeTruthy()

    fireEvent.click(within(panel).getByRole('button', { name: /Colobane.*TER/ }))
    expect(screen.getByTestId('map-recenter').textContent).toBe('14.7003482,-17.4416523')

    fireEvent.click(within(panel).getByRole('button', { name: 'Masquer' }))
    expect(screen.queryByRole('region', { name: 'Mobilités à proximité' })).toBeNull()
    expect(screen.getByText('Mes destinations')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Réseaux de référence' })).toBeTruthy()
    expect(destinations!.compareDocumentPosition(networks!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('affiche les mobilités dès que le GPS est connu, sans nouveau clic sur le bouton', async () => {
    stubGeolocation(14.7003482, -17.4416523)
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    const panel = await screen.findByRole('region', { name: 'Mobilités à proximité' })
    expect(within(panel).getByText(/Aucun arrêt BRT à 15 min à pied maximum/i)).toBeTruthy()
    expect(within(panel).getByText('Bus DDD')).toBeTruthy()
  })

  it('déclenche une micro-interaction et un retour haptique lors de la sélection d’un réseau', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const vibrateMock = vi.fn(() => true)
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrateMock })
    const { container } = render(<App />)
    const terItem = container.querySelector('.network-item-ter') as HTMLElement
    expect(terItem).toBeTruthy()
    expect(terItem.classList.contains('is-selected')).toBe(false)
    const terHeader = terItem.querySelector('.network-summary-header') as HTMLElement
    fireEvent.click(terHeader)
    expect(vibrateMock).toHaveBeenCalledWith(12)
    expect(terItem.classList.contains('is-selected')).toBe(true)
    expect(terItem.querySelector('.network-summary-detail')?.textContent).toMatch(/Dakar ↔ AIBD/i)

    // Toucher le contenu déplié ne replie pas l'accordéon.
    fireEvent.click(terItem.querySelector('.station-board-head')!)
    expect(terItem.classList.contains('is-selected')).toBe(true)

    fireEvent.click(terHeader)
    expect(terItem.classList.contains('is-selected')).toBe(false)
    vi.useRealTimers()
  })

  it('n’émet aucun recentrage de carte à l’ouverture du volet TER, seulement au choix d’une gare', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    updatePreferences('privacy', { gps: 'never' })
    const { container } = render(<App />)
    const recenter = () => screen.getByTestId('map-recenter').textContent

    expect(recenter()).toBe('')
    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)
    expect(recenter()).toBe('')
    fireEvent.click(container.querySelector('.network-item-brt .network-summary-header')!)
    expect(recenter()).toBe('')

    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)
    const outbound = container.querySelector('.station-direction-outbound') as HTMLElement
    fireEvent.click(within(outbound).getByRole('button', { name: /^Colobane/ }))
    expect(recenter()).not.toBe('')
    vi.useRealTimers()
  })

  it('ne montre pas en vert le créneau du lendemain après le dernier passage TER', async () => {
    vi.useFakeTimers()
    // Jeudi 8 octobre 2026, 21:59 UTC : la dernière grille TER est passée.
    vi.setSystemTime(new Date('2026-10-08T21:59:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)

    const board = container.querySelector('.station-board') as HTMLElement
    expect(board).toBeTruthy()
    const firstOutboundRow = board.querySelector('.station-direction-outbound .station-board-row') as HTMLElement
    const passage = firstOutboundRow.querySelector('.station-board-passage')!
    // Le libellé suit l'état de service : plus aucun créneau du lendemain vert.
    expect(passage.querySelector('strong')?.textContent).toBe('Fin de service')
    expect(passage.textContent).not.toMatch(/\d+ h(?: \d{2})?/)
    expect(passage.classList.contains('is-finished')).toBe(true)
    expect(passage.querySelector('time, .passage-arcs')).toBeNull()
    vi.useRealTimers()
  })

  it.each(['ter', 'brt'] as const)('écrit « Fin de service » dans le <strong> du tableau %s quand le service est terminé', async (network) => {
    vi.useFakeTimers()
    // Dimanche 22 novembre 2026, 03:00 à Dakar : TER et BRT sont tous deux fermés.
    vi.setSystemTime(new Date('2026-11-22T03:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    const header = container.querySelector(`.network-item-${network} .network-summary-header`)!
    expect(header.getAttribute('data-service-status')).toBe('FINISHED')
    expect(header.querySelector('.network-summary-passage')?.textContent).toBe('Fin de service')
    fireEvent.click(header)
    // En fin de service, aucun tableau ni détail ne doit s’ouvrir.
    expect(container.querySelector('.station-board')).toBeNull()
    expect(container.querySelector(`.network-item-${network} .network-summary-detail`)).toBeNull()
    vi.useRealTimers()
  })

  it('écrit « Reprise dans N min » pour le TER dans la dernière heure avant l’ouverture', async () => {
    const network = 'ter' as const
    vi.useFakeTimers()
    // 05:30 à Dakar : le TER du dimanche ouvre à 06:17 (reprise dans 47 min).
    vi.setSystemTime(new Date('2026-11-22T05:30:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector(`.network-item-${network} .network-summary-header`)!)
    const board = container.querySelector('.station-board') as HTMLElement
    const declared = [...board.querySelectorAll('.station-board-passage strong')]
      .filter((strong) => strong.textContent !== '—')
    expect(declared.length).toBeGreaterThan(0)
    for (const strong of declared) {
      expect(strong.textContent).toMatch(/^Reprise dans (\d+ min|\d+ h(?: \d{2})?)$/)
      expect(strong.querySelector('.station-board-double-apostrophe')).toBeNull()
    }
    expect(board.querySelector('.station-board-passage small')).toBeNull()
    vi.useRealTimers()
  })

  it('garde les décomptes de station TER et ne fabrique pas de tableau BRT', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)
    await settleLazyScheduleBoard()
    const board = container.querySelector('.station-board') as HTMLElement
    expect(board).not.toBeNull()
    const countdowns = [...board.querySelectorAll('.station-board-passage strong')]
      .filter((strong) => /^\d+ min$/.test(strong.textContent ?? ''))
    expect(countdowns.length).toBeGreaterThan(0)
    for (const strong of countdowns) expect(strong.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)

    fireEvent.click(container.querySelector('.network-item-brt .network-summary-header')!)
    expect(container.querySelector('.network-item-brt .network-summary-detail')?.textContent).toContain('21 stations')
    expect(container.querySelector('.network-item-brt .station-board')).toBeNull()
    vi.useRealTimers()
  })

  it('décline les créneaux TER station par station et sens par sens', async () => {
    vi.useFakeTimers()
    // Jeudi 8 octobre 2026, 12:00 UTC : grille TER de 8 min en service.
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector('.network-item-ter .network-summary-header')!)

    const board = container.querySelector('.station-board') as HTMLElement
    expect(board).toBeTruthy()
    // Deux sections distinctes, chacune avec les 14 gares empilées.
    const outbound = board.querySelector('.station-direction-outbound') as HTMLElement
    const inbound = board.querySelector('.station-direction-inbound') as HTMLElement
    expect(outbound.querySelectorAll('.station-board-row')).toHaveLength(14)
    expect(inbound.querySelectorAll('.station-board-row')).toHaveLength(14)
    expect(within(outbound).getByText('Colobane')).toBeTruthy()
    expect(within(outbound).getByText('Dalifort')).toBeTruthy()

    // La direction est explicite, avec les terminus.
    expect(outbound.querySelector('.station-direction-kicker')!.textContent).toMatch(/Direction Aller/)
    expect(outbound.querySelector('.station-direction-route')!.textContent).toBe('Dakar ➔ AIBD')
    expect(inbound.querySelector('.station-direction-kicker')!.textContent).toMatch(/Direction Retour/)
    expect(inbound.querySelector('.station-direction-route')!.textContent).toBe('AIBD ➔ Dakar')

    // Aller : Dakar en tête, AIBD en dernier ; retour : ordre inversé.
    const outRows = [...outbound.querySelectorAll('.station-board-row')]
    const inRows = [...inbound.querySelectorAll('.station-board-row')]
    expect(outRows[0].textContent).toMatch(/^Dakar/)
    expect(inRows[0].textContent).toMatch(/^Aéroport de Dakar – AIBD/)

    // Une gare intermédiaire : un créneau isolé par sens, au format du résumé.
    const colobaneOut = outRows.find((row) => row.textContent!.includes('Colobane'))!
    const colobaneIn = inRows.find((row) => row.textContent!.includes('Colobane'))!
    expect(colobaneOut.querySelectorAll('.station-board-passage:not(.is-undeclared)')).toHaveLength(1)
    expect(colobaneOut.textContent).toMatch(/5 min/)
    expect(colobaneIn.textContent).toMatch(/4 min/)

    // Au terminus d'arrivée de chaque sens, aucun départ : c'est dit, pas inventé.
    expect(outRows[outRows.length - 1].querySelector('.station-board-passage strong')?.textContent).toBe('—')
    expect(inRows[inRows.length - 1].querySelector('.station-board-passage strong')?.textContent).toBe('—')

    // Toucher une gare ne replie pas le tableau.
    fireEvent.click(within(outbound).getByText('Colobane'))
    expect(container.querySelector('.network-item-ter')!.classList.contains('is-selected')).toBe(true)
    expect(container.querySelectorAll('.station-board-row')).toHaveLength(28)

    const colobaneTimes = () => [colobaneOut, colobaneIn].map((row) => row.querySelector('.station-board-passage > strong')!.textContent)
    // Les créneaux par station descendent au même rythme que les réseaux.
    // (Avancement par pas : chaque tic réarme le suivant après le rendu.)
    for (let step = 0; step < 35; step += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2_000)
      })
    }
    expect(colobaneTimes()).toEqual(['4 min', '3 min'])
    vi.useRealTimers()
  })

  it.each(['ddd', 'aftu_tata'] as const)('affiche uniquement les lignes et les comptes à rebours %s', async (networkId) => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector(`.network-item-${networkId} .network-summary-header`)!)
    await settleLazyScheduleBoard(); expect(container.querySelector('.station-board')).not.toBeNull()

    const board = container.querySelector('.station-board') as HTMLElement
    expect(board).toBeTruthy()
    const rows = (networkId === 'aftu_tata'
      ? [...board.querySelectorAll('.station-board-direction-toggle')]
      : [...board.querySelectorAll('.station-board-row')]) as HTMLElement[]
    expect(rows.length).toBeGreaterThan(1)
    expect(rows.every((row) => row.querySelector('.station-board-stop strong'))).toBe(true)
    expect(board.textContent).not.toMatch(/Estimation|créneau théorique/i)
    if (networkId === 'ddd') {
      expect(rows.every((row) => row.querySelector('.station-board-passage strong'))).toBe(true)
      // 48 catalogue identities, one shared TO1 / TAF_TAF_TO1 sign.
      const codes = new Set(rows.map(r => r.closest('[data-line-code]')!.getAttribute('data-line-code')))
      expect(codes.size).toBe(47); expect(codes.has('TO1')).toBe(true); expect(codes.has('TAF_TAF_TO1')).toBe(false)
      expect(rows.some(r => /^[1-9]\d* min$/.test(r.querySelector('.station-board-passage strong')!.textContent!))).toBe(true)
    } else {
      expect(board.querySelectorAll('.station-board-line-toggle')).toHaveLength(0)
      expect(new Set([...board.querySelectorAll('.station-board-line-group')].map((group) => group.getAttribute('data-line-code'))).size).toBe(73)
      expect(rows.every((row) => /^([1-9]\d* min|Projection non confirmée|—)$/.test(row.querySelector('.station-board-passage strong')!.textContent!.trim()))).toBe(true)
      expect(board.querySelectorAll('[data-line-code="80"] .station-board-passage svg').length).toBeGreaterThan(0) // départ modélisé explicitement estimé
      fireEvent.click(rows[0])
      expect(rows[0].getAttribute('aria-expanded')).toBe('true')
      expect(rows[1].getAttribute('aria-expanded')).toBe('false')
      expect(rows[0].closest('li')!.querySelectorAll('.station-board-itinerary')).toHaveLength(1)
    }
    expect(board.textContent).not.toMatch(/(?:intervalle|fréquence|moyenne du réseau)/i)
    vi.useRealTimers()
  })

  it('n’affiche pas de tableau BRT tant que les deux sens et les arrêts B1 ne sont pas validés', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    fireEvent.click(container.querySelector('.network-item-brt .network-summary-header')!)
    expect(container.querySelector('.network-item-brt .network-summary-detail')?.textContent).toContain('21 stations')
    expect(container.querySelector('.network-item-brt .station-board')).toBeNull()
    vi.useRealTimers()
  })

  it('affiche les tableaux de lignes DDD et AFTU / TATA sans texte parasite', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    for (const network of ['aftu_tata', 'ddd']) {
      fireEvent.click(container.querySelector(`.network-item-${network} .network-summary-header`)!)
      await settleLazyScheduleBoard(); expect(container.querySelector(`.network-item-${network} .network-summary-detail .station-board`)).not.toBeNull()
      const detail = container.querySelector(`.network-item-${network} .network-summary-detail`) as HTMLElement
      const board = detail.querySelector('.station-board') as HTMLElement
      expect(board).toBeTruthy()
      // The line board is the sole DDD/AFTU timetable; never mount a second
      // independent stop-search/countdown board beneath it.
      expect(detail.querySelectorAll('.station-board')).toHaveLength(1)
      expect(detail.querySelector('.passbi-countdown-board')).toBeNull()
      if (network === 'aftu_tata') {
        const directionButtons = [...board.querySelectorAll('.station-board-direction-toggle')]
        expect(directionButtons.length).toBeGreaterThanOrEqual(2 * 73) // distinct source variants may have additional rows
        expect(board.querySelectorAll('.station-board-line-group')).toHaveLength(73)
        fireEvent.click(directionButtons[0])
        const opened = directionButtons[0].closest('li')!
        expect(opened.querySelectorAll('.station-board-itinerary')).toHaveLength(1)
        expect(directionButtons[0].getAttribute('aria-expanded')).toBe('true')
        expect(directionButtons[1].getAttribute('aria-expanded')).toBe('false')
      } else {
        expect(board.querySelectorAll('.station-board-row').length).toBeGreaterThan(1)
        expect(board.querySelectorAll('.station-board-passage strong').length).toBe(board.querySelectorAll('.station-board-row').length)
      }
      expect(board.textContent).not.toMatch(/Estimation|horaires non publiés/i)
    }
    vi.useRealTimers()
  })

  it('bascule élégamment entre le mode clair et le mode sombre adaptatif', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    const { container } = render(<App />)

    const toggle = screen.getByRole('button', { name: /passer au mode sombre/i })
    expect(container.querySelector('.app-shell')?.classList.contains('theme-light')).toBe(true)

    fireEvent.click(toggle)
    expect(container.querySelector('.app-shell')?.classList.contains('theme-dark')).toBe(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(window.localStorage.getItem('dakar-bus:theme')).toBe('dark')

    const backToLight = screen.getByRole('button', { name: /passer au mode clair/i })
    fireEvent.click(backToLight)
    expect(container.querySelector('.app-shell')?.classList.contains('theme-light')).toBe(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})

describe('carte du trajet multimodal', () => {
  it('affiche la carte dans Trajet et met en évidence le corridor calculé', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    expect(screen.getByLabelText('Carte de test')).toBeTruthy()

    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T08:01' } })
    // Only the audited B1 direction is drawable: Préfecture de Guédiawaye → Petersen.
    chooseStopInField('Départ', 'guediawaye', /préfecture de guédiawaye/i)
    chooseStopInField('Destination', 'petersen', /petersen.*BRT/i)

    expect(screen.getByTestId('highlighted-lines').textContent).toContain('brt-b1')
    expect(screen.getByTestId('highlighted-stops').textContent).toContain('brt-prefecture-guediawaye')
  })
})

describe('barre de recherche du Trajet', () => {
  it('couvre toutes les mobilités et tous les arrêts déclarés de Dakar', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const input = screen.getByLabelText(/^départ du trajet$/i)
    fireEvent.focus(input)
    const list = screen.getByRole('listbox', { name: /départ : arrêts et mobilités/i })

    // Chaque mobilité est trouvable par son sigle comme par son autorité.
    for (const [query, expected] of [
      ['aftu', /72 lignes.*non utilisable/],
      ['cetud', /DDD/],
      ['senter', /TER/],
      ['sunubrt', /BRT/],
      ['dakar dem dikk', /DDD/],
      ['tata', /72 lignes.*non utilisable/],
    ] as const) {
      fireEvent.change(input, { target: { value: query } })
      expect(within(list).getAllByRole('option').length).toBeGreaterThan(0)
      expect(within(list).getByRole('option', { name: expected })).toBeTruthy()
    }

    // Les arrêts déclarés aussi : gares TER et stations BRT.
    fireEvent.change(input, { target: { value: 'guediawaye' } })
    expect(within(list).getByRole('option', { name: /Préfecture de Guédiawaye/ })).toBeTruthy()
    fireEvent.change(input, { target: { value: 'thiaroye' } })
    expect(within(list).getByRole('option', { name: /^Thiaroye · TER/ })).toBeTruthy()
    expect(within(list).getByRole('option', { name: /^Cem Thiaroye.*position du quai à confirmer/ })).toBeTruthy()
  })

  it('recherche un arrêt distant du snapshot depuis le champ, sans le confondre avec un appel BRT du même ID', async () => {
    const { lat, lon, id } = dakarRouting.dakarNetwork.places.get('brt-prefecture-guediawaye')!
    const api = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/stops/search?q=Distant', respond: () => jsonResponse({ snapshot_id: NETWORK_PUBLISHED.snapshot.snapshot_id,
        results: [{ stop_id: id, stop_name: 'Distant (test)', stop_lat: lat, stop_lon: lon }] }) },
      { match: '/api/journeys', respond: () => jsonResponse(JOURNEYS_NO_RIDE) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T19:00' } })
    const input = screen.getByLabelText(/^départ du trajet$/i)
    fireEvent.focus(input); fireEvent.change(input, { target: { value: 'Distant' } })
    fireEvent.click(await screen.findByRole('option', { name: /^Distant.*arrêts publiés/i }))
    chooseStopInField('Destination', 'Petersen', /petersen.*BRT/i)
    const panel = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(panel.textContent).toContain('Accès à pied non vérifié'); expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    const query = api.mock.calls.map(([url]) => String(url)).find(url => url.startsWith('/api/journeys'))!
    expect(new URLSearchParams(query.split('?')[1]).get('origin')).toBe(id)
  })

  it('explique au lieu d’inventer quand un réseau n’a aucun arrêt déclaré', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const input = screen.getByLabelText(/^départ du trajet$/i)
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'aftu' } })
    const list = screen.getByRole('listbox', { name: /départ : arrêts et mobilités/i })
    fireEvent.click(within(list).getByRole('option', { name: /72 lignes.*non utilisable/ }))

    // Aucun point n’est créé : le réseau dit pourquoi il n’est pas utilisable.
    expect(screen.getByText(/aucun arrêt n’est inventé/i)).toBeTruthy()
    expect(screen.getByLabelText(/^départ du trajet$/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toHaveProperty('disabled', true)
  })

  it('rend les filtres réseau explicites et empêche de désactiver le dernier réseau', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    const filters = screen.getByRole('group', { name: /réseaux à utiliser/i })
    const ter = within(filters).getByRole('button', { name: /ter actif/i })
    const brt = within(filters).getByRole('button', { name: /brt actif/i })
    expect(ter.getAttribute('aria-pressed')).toBe('true')
    expect(brt.getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(brt)
    expect(within(filters).getByRole('button', { name: /brt désactivé/i }).getAttribute('aria-pressed')).toBe('false')

    for (const network of ['ter', 'ddd', 'aftu_tata'] as const) {
      const button = within(filters).getByRole('button', { name: new RegExp(network === 'aftu_tata' ? 'aftu' : network, 'i') })
      if (button.getAttribute('aria-pressed') === 'true') fireEvent.click(button)
    }
    const remaining = within(filters).getByRole('button', { name: /aftu actif/i })
    expect(remaining).toHaveProperty('disabled', true)
    expect(within(filters).getByRole('button', { name: /brt désactivé/i }).getAttribute('aria-pressed')).toBe('false')
  })

  it('affiche le libellé d’action court et le bouton d’inversion dans le formulaire', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))

    expect(screen.getByText('GUIDE DE TRAJET')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Planifier un trajet' })).toBeNull()
    expect(screen.getByRole('button', { name: /inverser départ et destination/i })).toBeTruthy()
    expect(screen.getByRole('group', { name: /réseaux à utiliser/i })).toBeTruthy()
  })

  it('affiche durée, correspondances et prochain départ avec les deux arcs verts', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_PUBLISHED) },
      { match: '/api/routes', respond: () => jsonResponse(ROUTES_PAYLOAD) },
      { match: '/api/stops/near', respond: () => jsonResponse(NEARBY_PAYLOAD) },
      {
        match: '/api/journeys',
        respond: () =>
          jsonResponse({
            ...JOURNEYS_PAYLOAD,
            requested_at: '2026-10-08T12:00:00.000Z',
            results: [{ ...JOURNEYS_PAYLOAD.results[0], next_departure_at: '2026-10-08T12:06:00Z', departure_status: 'SCHEDULED' }],
          }),
      },
    ])
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-08T12:00:00.000Z'))
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    chooseStopInField('Départ', 'petersen', /petersen.*BRT/i)
    chooseStopInField('Destination', 'guediawaye', /préfecture de guédiawaye/i)
    fireEvent.click(screen.getByRole('button', { name: /rechercher mon itinéraire/i }))
    await act(async () => {
      for (let tick = 0; tick < 8; tick += 1) await Promise.resolve()
    })

    expect(screen.getByText(/≈ 42 min/)).toBeTruthy()
    // Le comparateur affiche le même constat sous son propre libellé : on
    // vérifie qu'il est dit, pas qu'il est dit une seule fois.
    expect(screen.getAllByText(/sans correspondance/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Départ programmé · 6 min/i)).toBeTruthy()
    // Correction post-#354 validée : le compte à rebours voyageur n'affiche
    // plus d'arc. Les demi-arcs restent réservés aux décomptes de service
    // actif des tableaux horaires, jamais à la fiche d'itinéraire.
    expect(document.querySelectorAll('.journey-countdown .station-board-double-apostrophe')).toHaveLength(0)
  })
})

describe('alertes actualisées sans modification de la structure visuelle', () => {
  it('affiche uniquement les incidents actifs vérifiés, jamais les exemples figés', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(trafficPayload([trafficAlert({}, Date.now())], Date.now())) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByText('Incident confirmé à Dakar')).toBeTruthy()
    expect(document.querySelector('.alerts-gps-banner')).not.toBeNull()
    expect(document.querySelector('.alerts-ai-summary')).not.toBeNull()
    expect(document.querySelector('.alerts-switch')).not.toBeNull()
    expect(screen.queryByText('Ralentissement VDN · Sacré-Cœur')).toBeNull()
    expect(screen.queryByText('BRT : cadence 6 min respectée')).toBeNull()
    expect(screen.getByLabelText(/synthèse IA/i).textContent).toContain('1 perturbation(s) confirmée(s)')
  })

  it('affiche clairement le statut à jour si les cinq sources vérifiées ne signalent rien', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(trafficPayload([], Date.now())) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByRole('heading', { name: /Trafic fluide \/ Aucune perturbation en cours/i })).toBeTruthy()
    expect(document.querySelector('.alerts-list')).toBeNull()
    expect(screen.getByText(/actualisation automatique toutes les heures/i)).toBeTruthy()
  })

  it('une source manquante ou la 404 de Pages ne signifie jamais trafic fluide', async () => {
    const partial = () => {
      const payload = trafficPayload([], Date.now())
      const road = payload.sources.find((source) => source.id === 'road')!
      road.status = 'NOT_CONFIGURED'; road.checkedAt = null
      return payload
    }
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(partial()) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByRole('heading', { name: /aucune perturbation récente signalée/i })).toBeTruthy()
    expect(document.querySelector('.alerts-unavailable-card')?.textContent).toContain('Vérification des sources incomplète')
    expect(screen.queryByRole('heading', { name: /Trafic fluide/i })).toBeNull()
  })

  it('revalide le GPS au réveil sans déplacer la carte', async () => {
    vi.useFakeTimers(); vi.setSystemTime(TRAFFIC_TEST_NOW)
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(trafficPayload([], Date.now())) },
    ])
    const locate = vi.spyOn(navigator.geolocation, 'getCurrentPosition')
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(locate).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    const recenter = screen.getByTestId('map-recenter').textContent
    vi.setSystemTime(TRAFFIC_TEST_NOW + 60 * 60_000)
    fireEvent(document, new Event('visibilitychange'))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(locate).toHaveBeenCalledTimes(2)
    expect(locate.mock.calls[1][2]?.maximumAge).toBe(0)
    expect(screen.getByTestId('map-recenter').textContent).toBe(recenter)
  })

  it('continue la collecte sans GPS refusé, sans redemander la localisation au réveil', async () => {
    vi.useFakeTimers(); vi.setSystemTime(TRAFFIC_TEST_NOW)
    const fetcher = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(trafficPayload([], Date.now())) },
    ])
    const locate = vi.spyOn(navigator.geolocation, 'getCurrentPosition').mockImplementation((_success, error) => {
      error?.({ code: 1, message: 'refusée', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 })
    })
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(screen.getByText(/localisation refusée/i)).toBeTruthy()
    vi.setSystemTime(TRAFFIC_TEST_NOW + 2 * 60 * 60_000)
    fireEvent(document, new Event('visibilitychange'))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(locate).toHaveBeenCalledTimes(1)
    expect(fetcher.mock.calls.filter(([url]) => String(url).startsWith('/api/traffic/alerts')).length).toBeGreaterThanOrEqual(2)
  })

  it('purge le vieux cache Direct rue au démarrage et à sa limite exacte, même sans horaire actif', async () => {
    vi.useFakeTimers(); vi.setSystemTime(TRAFFIC_TEST_NOW)
    const report = {
      id: 'legacy', kind: 'INCIDENT', place: 'Signalement ancien', source: 'COMMUNITY',
      networkId: null, comment: null, lat: null, lng: null,
      createdAt: new Date(TRAFFIC_TEST_NOW - 60 * 60_000 + 1000).toISOString(),
      expiresAt: new Date(TRAFFIC_TEST_NOW + 30 * 60_000).toISOString(),
    }
    window.localStorage.setItem('dakar-bus:street-reports', JSON.stringify([
      report, { ...report, id: 'veille', place: 'Accident de la veille', createdAt: new Date(TRAFFIC_TEST_NOW - 24 * 60 * 60_000).toISOString() },
    ]))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(screen.getByText('Signalement ancien')).toBeTruthy()
    expect(screen.queryByText('Accident de la veille')).toBeNull()
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
    expect(screen.queryByText('Signalement ancien')).toBeNull()
    expect(JSON.parse(window.localStorage.getItem('dakar-bus:street-reports')!)).toEqual([])
  })
})

describe('Direct rue', () => {
  function openStreetView() {
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
  }

  it('reste séparé des alertes agrégées et dit ce qu’il est', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    openStreetView()
    expect(screen.getByText(/signalements d’usagers, non vérifiés/i)).toBeTruthy()
    expect(screen.getByText(/aucun signalement actif/i)).toBeTruthy()
    // La vue « Direct rue » affiche le formulaire de signalement mais pas
    // la liste des alertes agrégées « Autour de moi ».
    expect(screen.getByRole('button', { name: /publier le signalement/i })).toBeTruthy()
    expect(document.querySelector('.alerts-list')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /autour de moi/i }))
    // Sans flux vérifié, aucun exemple ni signalement non confirmé n'est
    // affiché comme incident actif dans la vue agrégée.
    expect(document.querySelector('.alerts-list')).toBeNull()
  })

  it('publie un signalement local, le conserve et permet de le retirer', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    openStreetView()

    // La portion de route est obligatoire : rien n’est publié sans elle.
    fireEvent.click(screen.getByRole('button', { name: /publier le signalement/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/portion de route/i)

    fireEvent.change(screen.getByLabelText(/portion de route/i), { target: { value: 'Patte d’Oie → Aéroport' } })
    fireEvent.click(screen.getByRole('button', { name: /^Embouteillage$/ }))
    fireEvent.change(screen.getByLabelText(/réseau concerné/i), { target: { value: 'ddd' } })
    fireEvent.change(screen.getByLabelText(/précision/i), { target: { value: 'File ininterrompue' } })
    fireEvent.click(screen.getByRole('button', { name: /publier le signalement/i }))

    expect(await screen.findByText('Patte d’Oie → Aéroport')).toBeTruthy()
    expect(screen.getByText('File ininterrompue')).toBeTruthy()
    expect(screen.getAllByText(/embouteillage/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText('DDD').length).toBeGreaterThan(0)
    expect(screen.getByText(/à l’instant/)).toBeTruthy()
    expect(screen.getAllByText(/non vérifié/).length).toBeGreaterThan(0)

    // Local à l’appareil : seul le stockage du navigateur est écrit.
    const stored = JSON.parse(window.localStorage.getItem('dakar-bus:street-reports') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ place: 'Patte d’Oie → Aéroport', networkId: 'ddd', source: 'COMMUNITY' })
    expect(screen.getByRole('button', { name: /direct rue/i }).textContent).toContain('1')

    fireEvent.click(screen.getByRole('button', { name: /retirer le signalement/i }))
    expect(screen.getByText(/aucun signalement actif/i)).toBeTruthy()
    expect(JSON.parse(window.localStorage.getItem('dakar-bus:street-reports') ?? '[]')).toHaveLength(0)
  })
})

describe('boutons : une action va jusqu’au bout', () => {
  it('ouvre le mode d’emploi depuis le badge Dakar Bus', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /à propos de dakar bus/i }))
    expect(screen.getByRole('tab', { name: /paramètres/i }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getAllByText(/mode d’emploi/i).length).toBeGreaterThan(0)
  })

  it('lance le calcul jusqu’au bout depuis un raccourci enregistré', async () => {
    const fetchMock = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/journeys', respond: () => jsonResponse(JOURNEYS_NO_RIDE) },
    ])
    render(<App />)

    // Enregistrer « Maison » sur la carte.
    fireEvent.click(screen.getByRole('button', { name: /définir la maison sur la carte/i }))
    fireEvent.click(screen.getByRole('button', { name: /choisir le point actif sur la carte/i }))

    // Le raccourci part de la position connue et calcule sans clic supplémentaire.
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^ma position$/i }))
    fireEvent.click(screen.getByRole('button', { name: /rentrer à la maison/i }))
    expect(screen.getByRole('tab', { name: /^trajet$/i }).getAttribute('aria-selected')).toBe('true')
    expect((await screen.findAllByText(/aucune course directe déclarée/i)).length).toBeGreaterThan(0)
    expect(fetchMock.mock.calls.map((call) => String(call[0])).some((url) => url.startsWith('/api/journeys'))).toBe(true)
  })
})


describe('copilote et comparateur sur les parcours existants', () => {
  it('opens the exact less-walking chat variant, then maps only the manually selected alternative', async () => {
    // Deliberately replace ONLY the OD adapter in this test. The two options
    // are calculated by the real engine on synthetic, never passenger, data.
    const outcome = searchNetwork(fixtureNetwork, fixtureQuery)
    if (!outcome.ok || outcome.options.length !== 2) throw Error('Expected two test variants')
    const [fast, direct] = outcome.options
    vi.spyOn(dakarRouting, 'planDakarJourney').mockImplementation((_a, _b, options) =>
      searchNetwork(fixtureNetwork, { ...fixtureQuery, ...options }))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    const departure = screen.getByLabelText(/date et heure de départ à Dakar/i)
    fireEvent.change(departure, { target: { value: '2026-11-18T08:00' } })
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const question = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(question, { target: { value: 'Trajet de Dakar à Pikine, moins de marche' } })
    fireEvent.submit(question.closest('form')!)
    const open = await screen.findByRole('button', { name: /ouvrir dans trajet/i })
    expect(screen.getByRole('log').textContent).toContain('Direct')
    fireEvent.click(open)
    const geometry = () => JSON.parse(screen.getByTestId('highlighted-lines').dataset.segments!)
    expect(geometry()).toEqual(mapItinerary(direct).segments)
    expect(document.querySelector('.verified-trip.is-selected h4')?.textContent).toContain('19 min')
    expect(screen.getByRole('log').textContent).toContain('19 min')
    fireEvent.click(screen.getByRole('button', { name: 'Afficher ce trajet sur la carte' }))
    expect(geometry()).toEqual(mapItinerary(fast).segments)
    // A stale message must not silently select a different, still feasible trip.
    act(() => { updatePreferences('mobility', { networks: { ...getPreferences().mobility.networks, ddd: false } }) })
    fireEvent.click(open)
    expect(geometry()).toEqual([])
    expect(screen.getByText(/variante précédente n’est plus disponible/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Afficher ce trajet sur la carte' }))
    expect(geometry()).toEqual(mapItinerary(fast).segments)
    // No compatible service at all after closing.
    fireEvent.change(departure, { target: { value: '2026-11-18T21:00' } })
    fireEvent.click(open)
    expect(geometry()).toEqual([])
  })

  it('préremplit Trajet, refuse une correspondance non vérifiée et isole le comparateur historique', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const search = screen.getByLabelText(/rechercher un arrêt, une station ou une destination/i)
    fireEvent.change(search, { target: { value: 'Compare les trajets de Préfecture de Guédiawaye à Rufisque, moins de marche' } })
    fireEvent.submit(search.closest('form')!)
    expect(await screen.findByText(/Trajet · Préfecture de Guédiawaye/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    const result = await screen.findByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    expect(result.textContent).toContain('Pas d’itinéraire vérifié')
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
    expect(screen.queryByRole('region', { name: /itinéraires de référence/i })).toBeNull()
    // The prior comparison still works, but only as an explicitly opened simulation.
    fireEvent.click(screen.getByText(/Simulateur historique · estimations non vérifiées/i))
    const historical = await screen.findByRole('region', { name: /itinéraires de référence/i })
    expect(within(historical).getAllByText(/marge/i).length).toBeGreaterThan(0)
    fireEvent.click(within(historical).getAllByRole('button', { name: /voir les étapes/i })[0])
    expect(within(historical).getByText(/Vérifiez le service auprès des opérateurs/i)).toBeTruthy()
    expect(screen.getByTestId('highlighted-lines').textContent).toBe('')
  })

  it('ouvre Trajet depuis le chat sans changer les autres réponses', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'trajet de Petersen à Rufisque' } })
    fireEvent.submit(input.closest('form')!)
    // La réponse asynchrone doit être visible avant l'action « Ouvrir dans Trajet ».
    await screen.findByText(/Trajet · Petersen/i)
    fireEvent.click(screen.getByRole('button', { name: /ouvrir dans Trajet/i }))
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    // Le comparateur suit les points choisis : rien à activer pour le voir.
    expect(screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })).toBeTruthy()
  })
})

describe('fenêtre du copilote : questions et réponses visibles', () => {
  it('affiche une fiche bus sourcée sans créer un faux trajet TER/BRT', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Assistant IA' }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'Itinéraire AFTU 53' } })
    fireEvent.submit(input.closest('form')!)
    const panel = screen.getByRole('region', { name: /assistant mobilité/i })
    expect(await within(panel).findByText(/AFTU \/ TATA 53 : Keur Massar/)).toBeTruthy()
    expect(within(panel).queryByRole('button', { name: /ouvrir dans trajet/i })).toBeNull()
    expect(within(panel).queryByText(/Sources et date de consultation/i)).toBeNull()
    expect(panel.querySelectorAll('a[href^="http"]')).toHaveLength(0)
    fireEvent.change(input, { target: { value: 'Et ses horaires ?' } })
    fireEvent.submit(input.closest('form')!)
    expect(await within(panel).findByText(/Aucun prochain départ fiable/)).toBeTruthy()
  })

  it('reste dans l’en-tête, ouvre un échange vide et rend le focus avec Échap', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const toggle = screen.getByRole('button', { name: /assistant IA/i })
    expect(toggle.closest('.brand-row')).not.toBeNull()
    fireEvent.click(toggle)
    expect(screen.getByRole('log').textContent).toBe('')
    expect(screen.queryByRole('button', { name: 'Trajet de Petersen à Rufisque' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: /votre question à l’assistant/i }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('region', { name: /assistant mobilité/i })).toBeNull()
    expect(document.activeElement).toBe(toggle)
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    expect(screen.getByRole('button', { name: /assistant IA/i })).toBe(toggle)
    fireEvent.click(toggle)
    expect(screen.getByRole('region', { name: /assistant mobilité/i })).toBeTruthy()
  })

  it('une question affiche la réponse dans le panneau, sans double envoi', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
fireEvent.change(input, { target: { value: 'Trajet de Petersen à Rufisque' } })
    fireEvent.submit(input.closest('form')!)    // Un second envoi avant la réponse ne duplique pas la question.
    fireEvent.submit(input.closest('form')!)
    const panel = screen.getByRole('region', { name: /assistant mobilité/i })
    const log = within(panel).getByRole('log')
    expect(within(log).getAllByText('Trajet de Petersen à Rufisque')).toHaveLength(1)
    expect(within(log).getByText(/L’assistant consulte les données/i)).toBeTruthy()
    expect(await within(log).findByText(/Trajet · Petersen/i)).toBeTruthy()
    expect(within(log).queryByText(/L’assistant consulte les données/i)).toBeNull()
  })

  it('la question « prochain BRT » reçoit une réponse honnête dans le panneau', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'Quel est le prochain BRT vers Guédiawaye ?' } })
    fireEvent.submit(input.closest('form')!)
    const panel = screen.getByRole('region', { name: /assistant mobilité/i })
    const log = within(panel).getByRole('log')
    expect(await within(log).findByText(/fréquences publiées de la ligne B1/i)).toBeTruthy()
    expect(within(log).queryByText(/aucune heure de prochain passage fiable/i)).toBeTruthy()
  })

  it('« Ouvrir dans Trajet » injecte le trajet sans fermer la fenêtre', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'trajet de Petersen à Rufisque' } })
    fireEvent.submit(input.closest('form')!)
    await screen.findByText(/Trajet · Petersen/i)
    fireEvent.click(screen.getByRole('button', { name: /ouvrir dans Trajet/i }))
    // L'onglet Trajet est actif ET la fenêtre reste ouverte (état conservé).
    expect(screen.getByRole('button', { name: /rechercher mon itinéraire/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /assistant IA/i }).getAttribute('aria-expanded')).toBe('true')
    // De retour dans Explorer, la conversation est toujours là.
    fireEvent.click(screen.getByRole('tab', { name: /^explorer$/i }))
    expect(screen.getByRole('region', { name: /assistant mobilité/i })).toBeTruthy()
    expect(screen.getAllByText(/Trajet · Petersen/i).length).toBeGreaterThan(0)
  })

  it('la saisie manuelle envoie une seule fois et fait défiler vers la réponse', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'liste des gares TER' } })
    const form = input.closest('form')!
    fireEvent.submit(form)
    fireEvent.submit(form)
    const panel = screen.getByRole('region', { name: /assistant mobilité/i })
    expect(within(panel).getAllByText('liste des gares TER')).toHaveLength(1)
    expect(await within(panel).findByText(/Les 14 gares et haltes du TER/i)).toBeTruthy()
    expect(within(panel).getByRole('log')).toBeTruthy()
  })

  it('sans reconnaissance vocale, le micro explique le repli écrit au lieu de simuler', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    fireEvent.click(screen.getByRole('button', { name: /poser la question par la voix/i }))
    expect(await screen.findByText(/reconnaissance vocale n’est pas disponible/i)).toBeTruthy()
  })

  it('sans synthèse vocale, le bouton d’écoute explique la limite sans bloquer le chat', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'bonjour' } })
    fireEvent.submit(input.closest('form')!)
    const voices = await screen.findAllByRole('button', { name: /écouter la réponse/i })
    fireEvent.click(voices[0])
    expect(await screen.findByText(/synthèse vocale n’est pas disponible/i)).toBeTruthy()
    expect(screen.getByRole('region', { name: /assistant mobilité/i })).toBeTruthy()
  })

  it('le choix de langue de réponse persiste et la conversation est conservée', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    fireEvent.click(screen.getByText('Langue'))
    fireEvent.click(screen.getByRole('button', { name: 'WO', hidden: false }))
    expect(window.localStorage.getItem('dakar-bus:assistant-language')).toBe('wo')
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'trajet de Petersen à Rufisque' } })
    fireEvent.submit(input.closest('form')!)
    expect(await screen.findByText(/Yoon wi/i)).toBeTruthy()
  })

  it('reste logé dans le bouton compact « IA » et comprend une phrase libre', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const toggle = screen.getByRole('button', { name: 'Assistant IA' })
    expect(toggle.textContent).toBe('IA')
    expect(toggle.closest('.brand-actions')).not.toBeNull()
    fireEvent.click(toggle)
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'Comment faire pour aller à Dakar ? Je suis à Keur Mbaye Fall' } })
    fireEvent.submit(input.closest('form')!)
    const log = within(screen.getByRole('region', { name: /assistant mobilité/i })).getByRole('log')
    expect(await within(log).findByText(/Trajet · Keur Mbaye Fall/)).toBeTruthy()
    expect(within(log).queryByText(/Quel est votre point de départ/)).toBeNull()
  })

  it('un lieu seul reçoit une fiche complète au lieu d’une question toute faite', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Assistant IA' }))
    const input = screen.getByRole('textbox', { name: /votre question à l’assistant/i })
    fireEvent.change(input, { target: { value: 'Parcelles Assainies' } })
    fireEvent.submit(input.closest('form')!)
    const log = within(screen.getByRole('region', { name: /assistant mobilité/i })).getByRole('log')
    expect(await within(log).findByText(/station BRT|Itinéraire repère/)).toBeTruthy()
    expect(within(log).queryByText(/Indiquez « trajet de/)).toBeNull()
  })
})


describe('veille résiliente et Direct rue valorisé, onglets inchangés', () => {
  function enterStreetForm(place = 'Portion de route de test') {
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
    fireEvent.change(screen.getByLabelText(/portion de route/i), { target: { value: place } })
  }

  it('un témoignage proche frais enrichit l’IA et Autour de moi sans être déclaré confirmé ou fluide', async () => {
    const report = communityReport({ id: 'own-local', shared: false }, Date.now())
    localStorage.setItem('dakar-bus:street-reports', JSON.stringify([report]))
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/alerts', respond: () => jsonResponse(trafficPayload([], Date.now())) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByText('Embouteillage · Portion de route de test')).toBeTruthy()
    expect(screen.getByLabelText(/synthèse IA/i).textContent).toContain('Direct rue : 1 signalement(s)')
    expect(screen.getByLabelText(/synthèse IA/i).textContent).toContain('non vérifié')
    expect(screen.queryByRole('heading', { name: /Trafic fluide/i })).toBeNull()
    expect(document.querySelector('.alert-source-tag')).toBeNull()
    expect(document.querySelectorAll('.alerts-switch-button')).toHaveLength(2)
  })

  it('GPS : masque les témoignages éloignés/non localisés dans Autour de moi, les trie dans Direct rue', async () => {
    localStorage.setItem('dakar-bus:street-reports', JSON.stringify([
      communityReport({ id: 'unknown', place: 'Repère sans GPS', lat: null, lng: null, shared: false }, Date.now()),
      communityReport({ id: 'far', place: 'Portion éloignée', lat: 14.81, lng: -17.3, shared: false }, Date.now()),
      communityReport({ id: 'near', place: 'Portion proche', shared: false }, Date.now() - 60_000),
    ]))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByText('Embouteillage · Portion proche')).toBeTruthy()
    expect(screen.queryByText('Embouteillage · Portion éloignée')).toBeNull()
    expect(screen.queryByText('Embouteillage · Repère sans GPS')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
    expect([...document.querySelectorAll('.street-report-place')].map((node) => node.textContent)).toEqual(['Portion proche', 'Portion éloignée', 'Repère sans GPS'])
  })

  it('le pool partagé affiche les pairs sans leur offrir de retrait et sans changer le formulaire', async () => {
    stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/community', respond: () => jsonResponse(communityPayload([communityReport({}, Date.now())], Date.now())) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    expect(await screen.findByText('Embouteillage · Portion de route de test')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
    expect(screen.getByRole('button', { name: /retirer le signalement/i }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('partagé · non vérifié')).toBeTruthy()
    expect(document.querySelectorAll('.street-form')).toHaveLength(1)
    expect(screen.getByLabelText(/synthèse IA/i).textContent).toContain('la véracité')
  })

  it('partage un nouveau signalement sans GPS implicite, conserve son reçu auteur et le retire', async () => {
    let reports: ReturnType<typeof communityReport>[] = []
    const fetcher = vi.fn((input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input)
      if (url.startsWith('/api/traffic/community')) {
        if (options?.method === 'POST') {
          const body = JSON.parse(options.body as string)
          reports = [communityReport({ ...body }, Date.now())]
          return Promise.resolve(jsonResponse({ report: reports[0], deleteKey: COMMUNITY_TEST_KEY }, 201))
        }
        if (options?.method === 'DELETE') { reports = []; return Promise.resolve(jsonResponse({ removed: true })) }
        return Promise.resolve(jsonResponse(communityPayload(reports, Date.now())))
      }
      return Promise.resolve(url.startsWith('/api/network') ? jsonResponse(NETWORK_EMPTY) : errorResponse(404, 'NOT_FOUND'))
    })
    vi.stubGlobal('fetch', fetcher)
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    await screen.findByRole('heading', { name: /aucune perturbation récente signalée/i })
    enterStreetForm()
    fireEvent.click(screen.getByRole('button', { name: /publier le signalement/i }))
    await act(async () => { for (let tick = 0; tick < 15; tick++) await Promise.resolve() })
    const published = fetcher.mock.calls.find(([, options]) => options?.method === 'POST')!
    expect(JSON.parse(published[1]!.body as string)).toMatchObject({ lat: null, lng: null })
    expect(screen.getByText('partagé · non vérifié')).toBeTruthy()
    const button = screen.getByRole('button', { name: /retirer le signalement/i })
    expect(button.hasAttribute('disabled')).toBe(false)
    expect(JSON.parse(localStorage.getItem('dakar-bus:community-ownership')!)[COMMUNITY_TEST_ID].deleteKey).toBe(COMMUNITY_TEST_KEY)
    fireEvent.click(button)
    await act(async () => { for (let tick = 0; tick < 12; tick++) await Promise.resolve() })
    expect(screen.getByText(/aucun signalement actif/i)).toBeTruthy()
  })

  it('une panne de publication garde le témoignage local, sans annoncer un partage réussi', async () => {
    vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL, options?: RequestInit) => {
      if (String(input).startsWith('/api/traffic/community')) return Promise.resolve(options?.method === 'POST'
        ? errorResponse(503, 'UNAVAILABLE') : jsonResponse(communityPayload([], Date.now())))
      return Promise.resolve(errorResponse(404, 'NOT_FOUND'))
    }))
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    await screen.findByRole('heading', { name: /aucune perturbation récente signalée/i })
    enterStreetForm('Signalement de repli')
    fireEvent.click(screen.getByRole('button', { name: /publier le signalement/i }))
    await act(async () => { for (let tick = 0; tick < 12; tick++) await Promise.resolve() })
    expect(screen.getByText('Signalement de repli')).toBeTruthy()
    expect(screen.getByText('local · non vérifié')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('Partage non confirmé')
    expect(JSON.parse(localStorage.getItem('dakar-bus:street-reports')!)).toHaveLength(1)
  })

  it('ne téléverse jamais le cache local antérieur et met en forme un témoignage sans GPS dans Direct rue', async () => {
    localStorage.setItem('dakar-bus:street-reports', JSON.stringify([communityReport({ id: 'legacy-local', shared: false, lat: null, lng: null }, Date.now())]))
    const fetcher = stubApi([
      { match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) },
      { match: '/api/traffic/community', respond: () => jsonResponse(communityPayload([], Date.now())) },
    ])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    fireEvent.click(screen.getByRole('button', { name: /direct rue/i }))
    expect(screen.getByLabelText(/synthèse IA/i).textContent).toContain('Précision de l’usager')
    await act(async () => { for (let tick = 0; tick < 8; tick++) await Promise.resolve() })
    expect(fetcher.mock.calls.every((call) => !(call[1] as RequestInit | undefined)?.method)).toBe(true)
  })

  it('refuse les balises dans le formulaire, sans envoi, et conserve le texte à corriger', () => {
    const fetcher = stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /alertes/i }))
    enterStreetForm('<script>Texte</script>')
    fireEvent.click(screen.getByRole('button', { name: /publier le signalement/i }))
    expect(screen.getByRole('alert').textContent).toContain('texte simple')
    expect((screen.getByLabelText(/portion de route/i) as HTMLInputElement).value).toBe('<script>Texte</script>')
    expect(fetcher.mock.calls.every((call) => !(call[1] as RequestInit | undefined)?.method)).toBe(true)
  })
})

describe('réglages appliqués réellement à l’application', () => {
  /** Ouvre un volet de réglages par son ancrage de section, sans dépendre d'un
   *  libellé qui peut se répéter dans l'aide ou les listes. */
  function openSettingsSection(id: 'mobility' | 'language' | 'accessibility' | 'units' | 'privacy' | 'offline') {
    fireEvent.click(screen.getByRole('tab', { name: /paramètres/i }))
    const details = document.querySelector(`details[data-section='${id}']`) as HTMLDetailsElement
    expect(details, `section ${id} absente de Paramètres`).toBeTruthy()
    fireEvent.click(details.querySelector('summary')!)
    return within(details as unknown as HTMLElement)
  }

  it('l’échelle de texte, le contraste et les animations choisis sont appliqués à la coquille', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const section = openSettingsSection('accessibility')
    fireEvent.click(section.getByRole('button', { name: /Très grand/i }))
    fireEvent.click(section.getByRole('button', { name: /Contraste renforcé/i }))
    fireEvent.click(section.getByRole('switch', { name: /Réduire les animations/i }))
    const shell = document.querySelector('.app-shell') as HTMLElement
    expect(shell.dataset.fontScale).toBe('xl')
    expect(shell.getAttribute('style')).toContain('--app-font-scale: 1.25')
    expect(shell.dataset.contrast).toBe('high')
    expect(shell.dataset.motion).toBe('reduced')
    // Le réglage est écrit pour survivre au rechargement.
    expect(JSON.parse(String(window.localStorage.getItem('dakar-bus:preferences:v1'))).accessibility).toMatchObject({
      fontScale: 'xl',
      contrast: 'high',
      reduceMotion: true,
    })
  })

  it('un réseau retiré du calcul est dit, mémorisé, et le dernier restant est protégé', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const section = openSettingsSection('mobility')
    const unified = section.getByRole('button', { name: /AFTU \/ TATA/ })
    expect(unified.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(unified)
    expect(unified.getAttribute('aria-pressed')).toBe('false')
    expect(section.getByText(/3 réseaux autorisés dans le calcul/)).toBeTruthy()
    expect(JSON.parse(String(window.localStorage.getItem('dakar-bus:preferences:v1'))).mobility.networks.aftu_tata).toBe(false)
    for (const label of [/Dakar Dem Dikk/, /BRT SunuBRT/, /TER/]) fireEvent.click(section.getByRole('button', { name: label }))
    expect(section.getByText(/1 réseau autorisé dans le calcul/)).toBeTruthy()
    const last = section.getByRole('button', { name: /TER/ })
    expect(last.getAttribute('aria-pressed')).toBe('true')
    // Le dernier réseau autorisé ne peut pas être retiré, et la raison est dite.
    expect(await screen.findByText(/Au moins un réseau doit rester autorisé/)).toBeTruthy()
    expect(last.getAttribute('aria-pressed')).toBe('true')
    expect(section.getByText(/1 réseau autorisé dans le calcul/)).toBeTruthy()
    // Un réseau exclu se rétablit par le même bouton.
    fireEvent.click(section.getByRole('button', { name: /Dakar Dem Dikk/ }))
    expect(section.getByText(/2 réseaux autorisés dans le calcul/)).toBeTruthy()
  })

  it('le mode hors ligne télécharge, vérifie et supprime le paquet local', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const section = openSettingsSection('offline')
    // Le paquet est préparé dès la première connexion (réglage par défaut) : la
    // consultation hors ligne n'attend pas un clic de l'usager.
    expect(await section.findByText(/Paquet vérifié, conforme au référentiel de l’application/)).toBeTruthy()
    fireEvent.click(section.getByRole('button', { name: /actualiser le paquet/i }))
    expect(section.getByText(/Paquet vérifié, conforme au référentiel de l’application/)).toBeTruthy()
    expect(section.getByText(/arrêts · .* lignes · .* correspondances/)).toBeTruthy()
    expect(window.localStorage.getItem('dakar-bus:offline-pack:v1')).toContain('"stops"')
    // Les limites du hors ligne sont affichées, pas cachées.
    expect(section.getAllByText(/Fond de carte/i).length).toBeGreaterThan(0)
    expect(section.getAllByText(/nécessite une connexion/).length).toBeGreaterThan(0)
    fireEvent.click(section.getByRole('button', { name: /supprimer de cet appareil/i }))
    expect(section.getByText(/Aucun paquet hors ligne sur cet appareil/)).toBeTruthy()
    expect(window.localStorage.getItem('dakar-bus:offline-pack:v1')).toBeNull()
  })

  it('la langue choisie dans les réglages est bien celle de l’assistant, sans second magasin', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const section = openSettingsSection('language')
    fireEvent.click(section.getByRole('button', { name: /Réponses en wolof/i }))
    expect(JSON.parse(String(window.localStorage.getItem('dakar-bus:preferences:v1'))).language.assistant).toBe('wo')
    expect(window.localStorage.getItem('dakar-bus:assistant-language')).toBe('wo')
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    expect(screen.getByRole('button', { name: 'WO', hidden: false }).getAttribute('aria-pressed')).toBe('true')
  })

  it('la géolocalisation refusée dans les réglages n’est jamais demandée au navigateur', async () => {
    const requested = vi.fn()
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: requested } })
    updatePreferences('privacy', { gps: 'never' })
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const section = openSettingsSection('privacy')
    fireEvent.click(section.getByRole('button', { name: /^Jamais/ }))
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.click(screen.getByRole('button', { name: /utiliser ma position comme départ/i }))
    expect(await screen.findByText(/Géolocalisation désactivée dans vos réglages/i)).toBeTruthy()
    expect(requested).not.toHaveBeenCalled()
  })

  it('le micro coupé dans les réglages refuse la dictée, sans masquer la saisie écrite', async () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    updatePreferences('privacy', { allowMicrophone: false })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /assistant IA/i }))
    fireEvent.click(screen.getByRole('button', { name: /poser la question par la voix/i }))
    expect(await screen.findByText(/Le micro est refusé dans vos réglages/i)).toBeTruthy()
    // Le champ de question reste utilisable : rien n'est bloqué au-delà de la voix.
    expect(screen.getByRole('textbox', { name: /votre question à l’assistant/i })).toBeTruthy()
    updatePreferences('privacy', { allowMicrophone: true })
  })

  it('les unités choisies changent l’affichage des distances du comparateur', () => {
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    fireEvent.change(screen.getByLabelText(/date et heure de départ à Dakar/i), { target: { value: '2026-11-18T08:01' } })
    chooseStopInField('Départ', 'guediawaye', /préfecture de guédiawaye/i)
    chooseStopInField('Destination', 'petersen', /petersen.*BRT/i)
    const region = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i })
    const metric = region.textContent ?? ''
    expect(metric).toMatch(/\d+ m|\d+,\d km/)
    const section = openSettingsSection('units')
    fireEvent.click(section.getByRole('button', { name: /miles/i }))
    fireEvent.click(screen.getByRole('tab', { name: /^trajet$/i }))
    const imperial = screen.getByRole('region', { name: /itinéraires sur tracés vérifiés/i }).textContent ?? ''
    expect(imperial).toMatch(/\d+ pi|\d+,\d+ mi/)
    expect(imperial).not.toBe(metric)
  })
})


describe('accordéon maritime compact', () => {
  it('affiche un seul compte à rebours compact dans la barre et conserve les sens dans le panneau', async () => {
    // Heure figée : en fin de journée (aucun départ à moins d'une heure), le
    // résumé maritime n'expose volontairement pas de compte à rebours. Le test
    // dépendait donc de l'heure réelle à laquelle la CI tournait.
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2026-11-18T11:30:00.000Z'))
    stubApi([{ match: '/api/network', respond: () => jsonResponse(NETWORK_EMPTY) }])
    render(<App />)
    const maritime = document.querySelector('.network-item-maritime') as HTMLElement
    expect(maritime).toBeTruthy()
    const summary = within(maritime).getByRole('timer', { name: 'Prochain départ maritime' })
    expect(summary.className).toContain('network-summary-passage')
    expect(summary.querySelectorAll('.network-summary-line')).toHaveLength(0)
    expect(summary.textContent).not.toContain('Voir départs et retours')
    const toggle = within(maritime).getByRole('button', { name: /Afficher les horaires et comptes à rebours de la mobilité maritime/i })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(await within(maritime).findByRole('region', { name: /Réseau de ferries de Dakar/i })).toBeTruthy()
    expect(within(maritime).getByRole('button', { name: 'Gorée → Dakar' })).toBeTruthy()
    expect(within(maritime).getByRole('button', { name: 'Dakar → Gorée' })).toBeTruthy()
    expect(within(maritime).getByRole('button', { name: 'Rufisque → Dakar' })).toBeTruthy()
    expect(within(maritime).getByRole('button', { name: 'Dakar → Rufisque' })).toBeTruthy()
    expect(within(maritime).getAllByRole('button', { name: 'Île → Port' })).toHaveLength(2)
    expect(within(maritime).getAllByRole('button', { name: 'Port → Île' })).toHaveLength(2)
    vi.useRealTimers()
  })
})
