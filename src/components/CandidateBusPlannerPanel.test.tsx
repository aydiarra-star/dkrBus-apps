// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { CandidateBusPlannerPanel } from './CandidateBusPlannerPanel'
import { setRemoteMobilityGraph, type RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { directionEvidenceLabel, directionLabel, isIdentifiableEndpoint, keepBusLinkedCandidatePlan, networkLabel, servicePatternLabel } from './CandidateBusPlannerPanel'
import type { CandidateBusPlan } from '../routing/candidateBusTopology'

describe('directionLabel', () => {
  it('does not confuse a candidate outbound direction with a reverse direction', () => {
    expect(directionLabel('candidate_outbound', 'candidate')).toContain('sens aller')
    expect(directionLabel('candidate_outbound', 'candidate')).toContain('direction candidate à confirmer')
  })

  it('keeps candidate return and explicitly reverse-derived directions distinct', () => {
    expect(directionLabel('candidate_return', 'candidate')).toContain('sens retour')
    expect(directionLabel('reverse_derived', 'candidate')).toContain('sens inverse candidat')
  })

  it('preserves explicit origin and destination labels for project-validated variants', () => {
    expect(directionLabel('inbound · SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43', 'candidate'))
      .toContain('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43')
    expect(directionLabel('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43', 'candidate'))
      .toContain('direction candidate à confirmer')
  })

  it('shows an unnumbered SAHM–COMICO route by its explicit endpoints', () => {
    expect(directionLabel('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43', 'candidate'))
      .toBe('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43 · direction candidate à confirmer')
  })
})

describe('directionEvidenceLabel', () => {
  it('does not describe a reverse-derived order as documented', () => {
    expect(directionEvidenceLabel('reverse_derived')).toBe('ordre inverse dérivé du sens aller ; retour non confirmé.')
  })

  it('distinguishes a source-published order from an unknown direction method', () => {
    expect(directionEvidenceLabel('source_documented')).toBe('ordre des arrêts issu de la source ; ligne et sens à confirmer.')
    expect(directionEvidenceLabel('unknown')).toBe('méthode de sens non documentée ; à vérifier.')
    expect(directionEvidenceLabel(null)).toBe('méthode de sens non documentée ; à vérifier.')
  })
})

describe('servicePatternLabel', () => {
  it('states earliest published bounds precisely without calling them indicative', () => {
    const label = servicePatternLabel({
      periodLabel: null, serviceStart: null, serviceStartEarliest: '06:00', serviceStartLatest: null,
      serviceEnd: null, serviceEndEarliest: '21:00', serviceEndLatest: null,
      headwayMinMinutes: null, headwayMaxMinutes: null, expectedWaitMinutes: 5, status: 'candidate',
    })
    expect(label).toContain('début au plus tôt 06:00')
    expect(label).toContain('fin au plus tôt 21:00')
    expect(label).toContain('attente moyenne théorique 5 min')
    expect(label).not.toContain('indicatif')
    expect(label).not.toContain('estimation')
  })
})

describe('isIdentifiableEndpoint', () => {
  it('rejects generic map points before requesting the remote bus graph', () => {
    expect(isIdentifiableEndpoint({ label: 'Point choisi sur la carte' })).toBe(false)
    expect(isIdentifiableEndpoint({ label: 'Ma position' })).toBe(false)
    expect(isIdentifiableEndpoint({ label: 'Destination' })).toBe(false)
    expect(isIdentifiableEndpoint({ kind: 'map', label: 'Petersen' })).toBe(false)
    expect(isIdentifiableEndpoint({ kind: 'map', lat: 14.7003, lng: -17.4416 })).toBe(true)
    expect(isIdentifiableEndpoint({ kind: 'map', lat: 48.8566, lng: 2.3522 })).toBe(false)
  })

  it('accepts a stop identity or a named published stop', () => {
    expect(isIdentifiableEndpoint({ stopId: 'ddd-stop-1' })).toBe(true)
    expect(isIdentifiableEndpoint({ label: 'Petersen' })).toBe(true)
  })
})


describe('networkLabel', () => {
  it('labels all five public networks without collapsing TER or BRT into DDD', () => {
    expect(networkLabel('ddd')).toBe('DDD')
    expect(networkLabel('aftu')).toBe('AFTU / TATA')
    expect(networkLabel('tata')).toBe('AFTU / TATA')
    expect(networkLabel('ter')).toBe('TER')
    expect(networkLabel('brt')).toBe('BRT')
  })
})

describe('keepBusLinkedCandidatePlan', () => {
  it('keeps bus-linked multimodal journeys but suppresses rail-only duplicates', () => {
    const railOnly = {
      status: 'candidate',
      message: 'candidate',
      journeys: [{
        status: 'candidate',
        legs: [{ kind: 'ride', networkCode: 'ter' }],
        lineChanges: 0, departureAt: null, waitingSeconds: null, rideSeconds: null,
        walkingSeconds: null, totalSeconds: null, warnings: [],
      }],
    } as unknown as CandidateBusPlan
    expect(keepBusLinkedCandidatePlan(railOnly).status).toBe('unavailable')

    const busAndRail = {
      ...railOnly,
      journeys: [{
        ...railOnly.journeys[0],
        legs: [{ kind: 'ride', networkCode: 'aftu' }, { kind: 'ride', networkCode: 'ter' }],
      }],
    } as unknown as CandidateBusPlan
    expect(keepBusLinkedCandidatePlan(busAndRail).status).toBe('candidate')
    expect(keepBusLinkedCandidatePlan(busAndRail).journeys).toHaveLength(1)
  })
})


vi.mock('../domain/lazyMobilityGraph', () => ({
  ensureMobilityGraphLoaded: vi.fn().mockResolvedValue(undefined),
}))

function keurMassarCandidateGraph(): RemoteMobilityGraph {
  const networks = [{ id: 'net-ter', code: 'ter' }, { id: 'net-aftu', code: 'aftu' }]
  const lines = [
    { id: 'line-ter', network_id: 'net-ter', code: 'TER', status: 'candidate' },
    { id: 'line-aftu-55', network_id: 'net-aftu', code: '55', status: 'candidate' },
    { id: 'line-aftu-57', network_id: 'net-aftu', code: '57', status: 'candidate' },
  ]
  const directions = [
    { id: 'direction-ter', line_id: 'line-ter', direction_code: 'Dakar → Diamniadio', status: 'candidate', direction_method: 'source_documented' },
    { id: 'direction-aftu-55', line_id: 'line-aftu-55', direction_code: 'outbound_candidate', status: 'candidate', direction_method: 'source_documented' },
    { id: 'direction-aftu-57', line_id: 'line-aftu-57', direction_code: 'outbound_candidate', status: 'candidate', direction_method: 'source_documented' },
  ]
  const reference_stops = [
    { id: 'ter-dakar', canonical_name: 'Dakar', aliases: [] },
    { id: 'keur-mbaye-fall', canonical_name: 'Keur Mbaye Fall', aliases: [], status: 'candidate', location: '0101000020E6100000256E5F515B5031C0E04735ECF77C2D40' },
    { id: 'croisement-keur-massar', canonical_name: 'Croisement Keur Massar', aliases: [] },
  ]
  const ordered_line_stops = [
    { id: 'ter-call-1', direction_id: 'direction-ter', stop_id: 'ter-dakar', stop_sequence: 1 },
    { id: 'ter-call-2', direction_id: 'direction-ter', stop_id: 'keur-mbaye-fall', stop_sequence: 2 },
    { id: 'aftu-call-1', direction_id: 'direction-aftu-55', stop_id: 'keur-mbaye-fall', stop_sequence: 1 },
    { id: 'aftu55-call-2', direction_id: 'direction-aftu-55', stop_id: 'croisement-keur-massar', stop_sequence: 2 },
    { id: 'aftu57-call-1', direction_id: 'direction-aftu-57', stop_id: 'keur-mbaye-fall', stop_sequence: 1 },
    { id: 'aftu57-call-2', direction_id: 'direction-aftu-57', stop_id: 'croisement-keur-massar', stop_sequence: 2 },
  ]
  const stop_network_memberships = reference_stops.map(stop => {
    const network_codes = stop.id === 'ter-dakar' ? ['ter']
      : stop.id === 'keur-mbaye-fall' ? ['ter', 'aftu'] : ['aftu']
    return {
      stop_id: stop.id,
      canonical_name: stop.canonical_name,
      network_codes,
      line_codes: network_codes.flatMap(code => code === 'ter' ? ['TER'] : ['AFTU 55', 'AFTU 57']),
      direction_codes: network_codes.map(code => code === 'ter' ? 'Dakar → Diamniadio' : 'outbound_candidate'),
      has_geolocation: stop.id === 'keur-mbaye-fall',
      interchange_status: network_codes.length > 1 ? (stop.id === 'keur-mbaye-fall' ? 'shared_reference_geolocated_candidate' : 'shared_name_reference_only') : 'single_network_reference',
      physical_interchange_verified: false,
    }
  })
  return {
    generated_at: '2026-12-17T00:00:00Z',
    graph_only: true,
    networks,
    lines,
    directions,
    ordered_line_stops,
    reference_stops,
    stop_network_memberships,
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [],
  }
}

describe('CandidateBusPlannerPanel — intégration des candidats multimodaux', () => {

  it('explains why a generic GPS point without coordinates cannot seed a documentary bus candidate', async () => {
    const onPlan = vi.fn()
    render(
      <CandidateBusPlannerPanel
        origin={{ label: 'Ma position' }}
        destination={{ stopId: 'croisement-keur-massar', label: 'Croisement Keur Massar' }}
        maxChanges={1}
        networkCodes={['ddd', 'aftu']}
        enabled
        onPlan={onPlan}
        requestKey="gps-origin-candidate-search"
      />,
    )

    const panel = screen.getByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(panel.getAttribute('data-result-kind')).toBe('unavailable'))
    expect(panel.textContent).toContain('Aucun arrêt documentaire géolocalisé et non ambigu')
    expect(panel.textContent).toContain('Choisissez un arrêt nommé ou publié')
    expect(onPlan).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'unavailable' }), 'gps-origin-candidate-search')
  })
  afterEach(() => {
    cleanup()
    setRemoteMobilityGraph(null)
  })


  it('uses a nearby GPS reference only for a documentary candidate and warns that the bus platform is unverified', async () => {
    setRemoteMobilityGraph(keurMassarCandidateGraph())
    render(
      <CandidateBusPlannerPanel
        origin={{ kind: 'map', lat: 14.744079, lng: -17.3138934, label: 'Ma position' }}
        destination={{ kind: 'documentary', stopId: 'croisement-keur-massar', label: 'Croisement Keur Massar' }}
        maxChanges={1}
        networkCodes={['aftu']}
        enabled
        requestKey="gps-near-reference-stop"
      />,
    )
    const panel = screen.getByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(panel.getAttribute('data-result-kind')).toBe('candidate'))
    expect(panel.textContent).toContain('Point GPS rapproché du repère « Keur Mbaye Fall » à 0 m.')
    expect(panel.textContent).toContain('n’est pas une preuve de quai bus ni d’accès voyageurs')
    expect(panel.textContent).toContain('AFTU / TATA 55')
    expect(panel.textContent).toContain('Départ, attente, durée totale et marche : non calculés')
  })

  it('signale le rapprochement par nom exact entre catalogue géographique et graphe documentaire', async () => {
    setRemoteMobilityGraph(keurMassarCandidateGraph())
    render(
      <CandidateBusPlannerPanel
        origin={{ kind: 'reference', stopId: 'published-ter-dakar', label: 'Dakar' }}
        destination={{ kind: 'documentary', stopId: 'croisement-keur-massar', label: 'Croisement Keur Massar' }}
        maxChanges={1}
        networkCodes={['ter', 'aftu']}
        enabled
        requestKey="cross-catalogue-name-crosswalk"
      />,
    )
    const panel = screen.getByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(panel.getAttribute('data-result-kind')).toBe('candidate candidate'))
    expect(panel.textContent).toContain('Rapprochement par nom exact du catalogue géographique vers le graphe documentaire')
    expect(panel.textContent).toContain('identité candidate uniquement')
    expect(panel.textContent).toContain('accès et quai non confirmés')
  })

  it('affiche TER → AFTU 55 jusqu’à Croisement Keur Massar comme candidat, sans inventer la liaison finale', async () => {
    setRemoteMobilityGraph(keurMassarCandidateGraph())
    const onPlan = vi.fn()
    render(
      <CandidateBusPlannerPanel
        origin={{ stopId: 'ter-dakar', label: 'Dakar' }}
        destination={{ stopId: 'croisement-keur-massar', label: 'Croisement Keur Massar' }}
        maxChanges={1}
        networkCodes={['ter', 'aftu']}
        enabled
        onPlan={onPlan}
        requestKey="keur-massar-candidate-search"
      />,
    )

    const panel = screen.getByRole('region', { name: /parcours bus candidats/i })
    await waitFor(() => expect(panel.getAttribute('data-result-kind')).toBe('candidate candidate'))
    expect(panel.querySelectorAll('.candidate-bus-journeys > li')).toHaveLength(2)
    expect(panel.textContent).toContain('TER')
    expect(panel.textContent).toContain('AFTU / TATA 55')
    expect(panel.textContent).toContain('AFTU / TATA 57')
    expect(panel.textContent).toContain('Keur Mbaye Fall')
    expect(panel.textContent).toContain('Croisement Keur Massar')
    expect(panel.textContent).toContain('Correspondance candidate')
    expect(onPlan).toHaveBeenLastCalledWith(expect.objectContaining({ journeys: expect.arrayContaining([
      expect.objectContaining({ legs: expect.arrayContaining([expect.objectContaining({ kind: 'ride', lineCode: '55' })]) }),
      expect.objectContaining({ legs: expect.arrayContaining([expect.objectContaining({ kind: 'ride', lineCode: '57' })]) }),
    ]) }), 'keur-massar-candidate-search')
    expect(panel.textContent).toContain('Durée et distance de marche non confirmées')
    expect(panel.textContent).toContain('Départ, attente, durée totale et marche : non calculés')
    expect(panel.textContent).not.toContain('Keur Massar ·')
    expect(onPlan).toHaveBeenLastCalledWith(expect.objectContaining({
      status: 'candidate',
      journeys: expect.arrayContaining([expect.objectContaining({ lineChanges: 1, totalSeconds: null })]),
    }), 'keur-massar-candidate-search')
  })
})
