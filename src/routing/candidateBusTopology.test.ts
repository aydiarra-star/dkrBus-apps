import { describe, expect, it } from 'vitest'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { groupCandidateBusLegs, planCandidateBusJourneys } from './candidateBusTopology'

function graphFor(
  lines: Array<{ code: string; direction: string; network?: string; stops: Array<{ id: string; rank: number; name: string }> }>,
): RemoteMobilityGraph {
  const networkCodes = [...new Set(lines.map(line => line.network ?? 'ddd'))]
  const networks = networkCodes.map(code => ({ id: `net-${code}`, code, name: code.toUpperCase() }))
  const lineRows = lines.map((line, index) => ({
    id: `line-${index}`, network_id: `net-${line.network ?? 'ddd'}`, code: line.code, status: 'candidate',
  }))
  const directions = lines.map((line, index) => ({
    id: `direction-${index}`, line_id: `line-${index}`, direction_code: line.direction,
    status: 'candidate', direction_method: 'source_documented',
  }))
  const ordered_line_stops = lines.flatMap((line, index) => line.stops.map(stop => ({
    id: `call-${index}-${stop.rank}-${stop.id}`, direction_id: `direction-${index}`,
    stop_id: stop.id, stop_sequence: stop.rank,
  })))
  const reference_stops = [...new Map(lines.flatMap(line => line.stops.map(stop => [stop.id, {
    id: stop.id, canonical_name: stop.name, aliases: [] as string[],
  }] as const))).values()]
  return {
    generated_at: '2026-12-14T00:00:00Z',
    graph_only: true,
    networks,
    lines: lineRows,
    directions,
    ordered_line_stops,
    reference_stops,
    stop_network_memberships: reference_stops.map(stop => {
      const serving = lines.filter(line => line.stops.some(s => s.id === stop.id))
      return {
        stop_id: stop.id, canonical_name: stop.canonical_name,
        network_codes: [...new Set(serving.map(line => line.network ?? 'ddd'))],
        line_codes: [...new Set(serving.map(line => `${(line.network ?? 'ddd').toUpperCase()} ${line.code}`))],
        direction_codes: [...new Set(serving.map(line => line.direction))],
        has_geolocation: false, interchange_status: 'unverified', physical_interchange_verified: false,
      }
    }),
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [],
  }
}

describe('planCandidateBusJourneys', () => {
  it('finds a direct path through adjacent calls without requiring a timetable', () => {
    const graph = graphFor([{ code: '1', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' }, { id: 'c', rank: 3, name: 'C' },
    ] }])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'c' })
    expect(result.status).toBe('candidate')
    expect(result.journeys[0].legs.filter(leg => leg.kind === 'ride')).toHaveLength(2)
    expect(result.journeys[0].totalSeconds).toBeNull()
    expect(result.journeys[0].departureAt).toBeNull()
    const display = groupCandidateBusLegs(result.journeys[0].legs)
    expect(display).toHaveLength(1)
    expect(display[0].kind).toBe('ride')
    if (display[0].kind === 'ride') {
      expect(display[0].rides.map(ride => ride.fromStopName + ' → ' + ride.toStopName)).toEqual(['A → B', 'B → C'])
    }
  })

  it('attaches only direction-specific service patterns and preserves candidate uncertainty', () => {
    const graph = graphFor([{ code: '1', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    graph.service_patterns.push(
      {
        id: 'peak-outbound', direction_id: 'direction-0', pattern_type: 'estimated_frequency',
        period_label: 'Pointe', headway_min_minutes: 7, headway_max_minutes: 10,
        expected_wait_minutes: 4, service_start_earliest: '05:30', service_start_latest: '06:00',
        service_end_latest: '22:30', status: 'candidate',
      },
      {
        id: 'return-only', direction_id: 'direction-return', pattern_type: 'scheduled',
        service_start: '06:00', service_end: '22:00', headway_minutes: 15, status: 'verified',
      },
      {
        id: 'upper-bound-only', direction_id: 'direction-0', pattern_type: 'estimated_frequency',
        headway_max_minutes: 12, status: 'candidate',
      },
      {
        id: 'invalid-frequency', direction_id: 'direction-0', pattern_type: 'estimated_frequency',
        headway_min_minutes: -2, headway_max_minutes: 0, expected_wait_minutes: -1, status: 'candidate',
      },
    )
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' })
    expect(result.status).toBe('candidate')
    const ride = result.journeys[0].legs.find(leg => leg.kind === 'ride')
    expect(ride?.kind).toBe('ride')
    if (ride?.kind === 'ride') {
      expect(ride.servicePatterns).toEqual([{
        patternType: 'estimated_frequency',
        periodLabel: 'Pointe',
        serviceStart: null,
        serviceStartEarliest: '05:30',
        serviceStartLatest: '06:00',
        serviceEnd: null,
        serviceEndEarliest: null,
        serviceEndLatest: '22:30',
        headwayMinMinutes: 7,
        headwayMaxMinutes: 10,
        expectedWaitMinutes: 4,
        status: 'candidate',
      }, {
        patternType: 'estimated_frequency',
        periodLabel: null,
        serviceStart: null,
        serviceStartEarliest: null,
        serviceStartLatest: null,
        serviceEnd: null,
        serviceEndEarliest: null,
        serviceEndLatest: null,
        headwayMinMinutes: null,
        headwayMaxMinutes: 12,
        expectedWaitMinutes: null,
        status: 'candidate',
      }])
    }
    const reverse = planCandidateBusJourneys(graph, { stopId: 'b' }, { stopId: 'a' })
    expect(reverse.status).toBe('unavailable')
  })

  it('requires an explicit candidate transfer edge between line contexts', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub', rank: 2, name: 'Hub' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub', rank: 1, name: 'Hub' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' })
    expect(result.status).toBe('candidate')
    expect(result.journeys[0].legs.map(leg => leg.kind)).toEqual(['ride', 'transfer', 'ride'])
    const transfer = result.journeys[0].legs[1]
    expect(transfer.kind).toBe('transfer')
    if (transfer.kind === 'transfer') {
      expect(transfer.transferKind).toBe('same-stop-identity')
      expect(transfer.walkingMeters).toBeNull()
      expect(transfer.walkingSeconds).toBeNull()
    }
    expect(result.journeys[0].lineChanges).toBe(1)
    expect(groupCandidateBusLegs(result.journeys[0].legs).map(leg => leg.kind)).toEqual(['ride', 'transfer', 'ride'])
  })

  it('finds journeys with two successive line changes when stop identities match', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-1', rank: 2, name: 'Hub 1' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-1', rank: 1, name: 'Hub 1' }, { id: 'hub-2', rank: 2, name: 'Hub 2' },
      ] },
      { code: '3', direction: 'outbound', stops: [
        { id: 'hub-2', rank: 1, name: 'Hub 2' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, { maxChanges: 2 })
    expect(result.status).toBe('candidate')
    expect(result.journeys[0].lineChanges).toBe(2)
    expect(result.journeys[0].legs.map(leg => leg.kind)).toEqual(['ride', 'transfer', 'ride', 'transfer', 'ride'])
  })

  it('uses a published directional transfer and preserves verified walking metrics', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-a', rank: 2, name: 'Hub A' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-b', rank: 1, name: 'Hub B' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    graph.transfers.push({
      id: 'transfer-a-b', from_stop_id: 'hub-a', to_stop_id: 'hub-b',
      walking_distance_m: 240, walking_duration_seconds: 180,
      accessibility_status: 'unknown', status: 'verified', label: 'Passage documenté',
    })
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' })
    expect(result.status).toBe('candidate')
    const transfer = result.journeys[0].legs.find(leg => leg.kind === 'transfer')
    expect(transfer?.kind).toBe('transfer')
    if (transfer?.kind === 'transfer') {
      expect(transfer.transferKind).toBe('documented-transfer')
      expect(transfer.status).toBe('verified')
      expect(transfer.walkingMeters).toBe(240)
      expect(transfer.walkingSeconds).toBe(180)
    }
    const reverse = planCandidateBusJourneys(graph, { stopId: 'z' }, { stopId: 'a' })
    expect(reverse.status).toBe('unavailable')
  })

  it('does not turn candidate transfer metrics into confirmed walking values', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-a', rank: 2, name: 'Hub A' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-b', rank: 1, name: 'Hub B' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    graph.transfers.push({
      id: 'transfer-candidate', from_stop_id: 'hub-a', to_stop_id: 'hub-b',
      walking_distance_m: 240, walking_duration_seconds: 180,
      accessibility_status: 'unknown', status: 'candidate',
    })
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' })
    const transfer = result.journeys[0]?.legs.find(leg => leg.kind === 'transfer')
    expect(transfer?.kind).toBe('transfer')
    if (transfer?.kind === 'transfer') {
      expect(transfer.status).toBe('candidate')
      expect(transfer.walkingMeters).toBeNull()
      expect(transfer.walkingSeconds).toBeNull()
    }
  })

  it('surfaces identical names with different IDs only as unverified transfer candidates', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-a', rank: 2, name: 'Marché Central' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-b', rank: 1, name: 'Marche Central' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' })
    expect(result.status).toBe('candidate')
    const transfer = result.journeys[0].legs.find(leg => leg.kind === 'transfer')
    expect(transfer?.kind === 'transfer' && transfer.transferKind).toBe('same-name-unverified')
    expect(transfer?.kind === 'transfer' && transfer.walkingSeconds).toBeNull()
  })

  it('never creates name-based transfer candidates from generic stop labels', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'generic-a', rank: 2, name: 'Arrêt De Bus' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'generic-b', rank: 1, name: 'Arrêt de bus' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
      { code: '3', direction: 'outbound', stops: [
        { id: 'a2', rank: 1, name: 'A2' }, { id: 'terminal-a', rank: 2, name: 'Terminus' },
      ] },
      { code: '4', direction: 'outbound', stops: [
        { id: 'terminal-b', rank: 1, name: 'Terminus' }, { id: 'z2', rank: 2, name: 'Z2' },
      ] },
    ])
    for (const [origin, destination] of [['a', 'z'], ['a2', 'z2']]) {
      const result = planCandidateBusJourneys(graph, { stopId: origin }, { stopId: destination })
      expect(result.status).toBe('unavailable')
      expect(result.journeys).toHaveLength(0)
    }
  })

  it('respects the enabled network filter for TER and BRT candidate directions', () => {
    const terGraph = graphFor([{ code: 'TER', network: 'ter', direction: 'Dakar → Diamniadio', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    const busOnly = planCandidateBusJourneys(terGraph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['ddd', 'aftu', 'tata'] })
    expect(busOnly.status).toBe('unavailable')
    const terEnabled = planCandidateBusJourneys(terGraph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['ter'] })
    expect(terEnabled.status).toBe('candidate')

    const brtGraph = graphFor([{ code: 'B1', network: 'brt', direction: 'Petersen → Guédiawaye', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    const brtEnabled = planCandidateBusJourneys(brtGraph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['brt'] })
    expect(brtEnabled.status).toBe('candidate')
  })

  it('connects bus, TER and BRT through a shared-stop candidate and an unambiguous transfer candidate', () => {
    const graph = graphFor([
      { code: '37', network: 'aftu', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'Arrêt bus' }, { id: 'colobane', rank: 2, name: 'Colobane' },
      ] },
      { code: 'TER', network: 'ter', direction: 'return_reverse_candidate', stops: [
        { id: 'colobane', rank: 1, name: 'Colobane' }, { id: 'dakar', rank: 2, name: 'Dakar' },
      ] },
      { code: 'B1', network: 'brt', direction: 'Petersen → Guédiawaye', stops: [
        { id: 'petersen', rank: 1, name: 'Petersen' }, { id: 'z', rank: 2, name: 'Guédiawaye' },
      ] },
    ])
    graph.directions[1].direction_method = 'reverse_derived'
    graph.transfers.push({
      id: 'ter-dakar-to-brt-petersen', from_stop_id: 'dakar', to_stop_id: 'petersen',
      walking_distance_m: 1000, walking_duration_seconds: null, accessibility_status: 'unknown',
      status: 'candidate', label: 'Gare TER Dakar ↔ station BRT Petersen',
    })

    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, {
      networkCodes: ['aftu', 'tata', 'ter', 'brt'], maxChanges: 2,
    })
    expect(result.status).toBe('candidate')
    expect(result.journeys[0].lineChanges).toBe(2)
    expect(result.journeys[0].legs.filter(leg => leg.kind === 'ride').map(leg => leg.networkCode)).toEqual(['aftu', 'ter', 'brt'])
    const transfers = result.journeys[0].legs.filter(leg => leg.kind === 'transfer')
    expect(transfers.map(leg => leg.transferKind)).toEqual(['same-stop-identity', 'documented-transfer'])
    expect(transfers.every(leg => leg.status === 'candidate' && leg.walkingMeters === null && leg.walkingSeconds === null)).toBe(true)
  })

  it('finds TER to Keur Mbaye Fall then AFTU 55 to Croisement Keur Massar without inventing the final link', () => {
    const graph = graphFor([
      { code: 'TER', network: 'ter', direction: 'Dakar → Diamniadio', stops: [
        { id: 'dakar', rank: 1, name: 'Dakar' }, { id: 'keur-mbaye-fall', rank: 2, name: 'Keur Mbaye Fall' },
      ] },
      { code: '55', network: 'aftu', direction: 'outbound_candidate', stops: [
        { id: 'keur-mbaye-fall', rank: 1, name: 'Keur Mbaye Fall' }, { id: 'croisement-keur-massar', rank: 2, name: 'Croisement Keur Massar' },
      ] },
      { code: '59', network: 'aftu', direction: 'outbound_candidate', stops: [
        { id: 'boune', rank: 1, name: 'Boune' }, { id: 'keur-massar', rank: 2, name: 'Keur Massar' },
      ] },
    ])
    const toCroisement = planCandidateBusJourneys(graph, { stopId: 'dakar' }, { stopId: 'croisement-keur-massar' }, {
      networkCodes: ['ter', 'aftu'], maxChanges: 1,
    })
    expect(toCroisement.status).toBe('candidate')
    expect(toCroisement.journeys[0].legs.filter(leg => leg.kind === 'ride').map(leg => leg.networkCode)).toEqual(['ter', 'aftu'])
    expect(toCroisement.journeys[0].legs.filter(leg => leg.kind === 'transfer').map(leg => leg.transferKind)).toEqual(['same-stop-identity'])

    const toKeurMassar = planCandidateBusJourneys(graph, { stopId: 'dakar' }, { stopId: 'keur-massar' }, {
      networkCodes: ['ter', 'aftu'], maxChanges: 1,
    })
    expect(toKeurMassar.status).toBe('unavailable')
    expect(toKeurMassar.journeys).toHaveLength(0)
  })

  it('does not apply a transfer to every network sharing an ambiguous endpoint', () => {
    const graph = graphFor([
      { code: '37', network: 'aftu', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'Arrêt bus' }, { id: 'colobane', rank: 2, name: 'Colobane' },
      ] },
      { code: 'TER', network: 'ter', direction: 'outbound', stops: [
        { id: 'colobane', rank: 1, name: 'Colobane' }, { id: 'dakar', rank: 2, name: 'Dakar' },
      ] },
      { code: 'B1', network: 'brt', direction: 'Petersen → Guédiawaye', stops: [
        { id: 'nation', rank: 1, name: 'Place de la Nation' }, { id: 'z', rank: 2, name: 'Guédiawaye' },
      ] },
    ])
    graph.transfers.push({
      id: 'ambiguous-colobane-to-nation', from_stop_id: 'colobane', to_stop_id: 'nation',
      status: 'candidate', label: 'Gare TER Colobane ↔ station BRT Place de la Nation',
    })
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, {
      networkCodes: ['aftu', 'ter', 'brt'], maxChanges: 2,
    })
    expect(result.status).toBe('unavailable')
    expect(result.journeys).toHaveLength(0)
  })

  it('unifies identical AFTU and TATA records without duplicate routes or fake transfers', () => {
    const graph = graphFor([{ code: '58', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    graph.networks[0].code = 'aftu'
    graph.networks.push({ id: 'tata-network', code: 'tata' })
    graph.lines.push({ id: 'tata-line', network_id: 'tata-network', code: '58', status: 'candidate' })
    graph.directions.push({
      id: 'tata-direction', line_id: 'tata-line', direction_code: 'outbound',
      status: 'candidate', direction_method: 'source_documented',
    })
    graph.ordered_line_stops.push(
      { id: 'tata-call-a', direction_id: 'tata-direction', stop_id: 'a', stop_sequence: 1 },
      { id: 'tata-call-b', direction_id: 'tata-direction', stop_id: 'b', stop_sequence: 2 },
    )

    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['aftu', 'tata'] })
    expect(result.status).toBe('candidate')
    expect(result.journeys).toHaveLength(1)
    expect(result.journeys[0].lineChanges).toBe(0)
    expect(result.journeys[0].legs).toHaveLength(1)
  })

  it('respects the enabled network filter when building candidate routes', () => {
    const graph = graphFor([{ code: '58', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    graph.networks[0].code = 'aftu'

    const dddOnly = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['ddd'] })
    expect(dddOnly.status).toBe('unavailable')
    expect(dddOnly.journeys).toHaveLength(0)

    const aftuEnabled = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' }, { networkCodes: ['aftu', 'tata'] })
    expect(aftuEnabled.status).toBe('candidate')
    expect(aftuEnabled.journeys[0].legs.some(leg => leg.kind === 'ride' && leg.networkCode === 'aftu')).toBe(true)
  })

  it('honors the calculator maximum of five line changes without exceeding it', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-1', rank: 2, name: 'Hub 1' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-1', rank: 1, name: 'Hub 1' }, { id: 'hub-2', rank: 2, name: 'Hub 2' },
      ] },
      { code: '3', direction: 'outbound', stops: [
        { id: 'hub-2', rank: 1, name: 'Hub 2' }, { id: 'hub-3', rank: 2, name: 'Hub 3' },
      ] },
      { code: '4', direction: 'outbound', stops: [
        { id: 'hub-3', rank: 1, name: 'Hub 3' }, { id: 'hub-4', rank: 2, name: 'Hub 4' },
      ] },
      { code: '5', direction: 'outbound', stops: [
        { id: 'hub-4', rank: 1, name: 'Hub 4' }, { id: 'hub-5', rank: 2, name: 'Hub 5' },
      ] },
      { code: '6', direction: 'outbound', stops: [
        { id: 'hub-5', rank: 1, name: 'Hub 5' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
    ])
    const fiveChanges = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, { maxChanges: 5 })
    expect(fiveChanges.status).toBe('candidate')
    expect(fiveChanges.journeys[0].lineChanges).toBe(5)
    expect(fiveChanges.journeys[0].legs.filter(leg => leg.kind === 'transfer')).toHaveLength(5)

    const fourChanges = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, { maxChanges: 4 })
    expect(fourChanges.status).toBe('unavailable')
    expect(fourChanges.journeys).toHaveLength(0)
  })

  it('never bridges a missing sequence rank', () => {
    const graph = graphFor([{ code: '1', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'c', rank: 3, name: 'C' },
    ] }])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'c' })
    expect(result.status).toBe('unavailable')
    expect(result.journeys).toHaveLength(0)
  })

  it('requires explicit stop identity when a requested name is ambiguous', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'Marché' }, { id: 'b', rank: 2, name: 'B' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'c', rank: 1, name: 'Marche' }, { id: 'd', rank: 2, name: 'D' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { name: 'Marché' }, { stopId: 'd' })
    expect(result.status).toBe('ambiguous')
    expect(result.journeys).toHaveLength(0)
  })

  it('continues exploring after the display limit and prefers a direct route over an earlier multi-transfer path', () => {
    const graph = graphFor([
      { code: '1', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' }, { id: 'hub-1', rank: 2, name: 'Hub 1' },
      ] },
      { code: '2', direction: 'outbound', stops: [
        { id: 'hub-1', rank: 1, name: 'Hub 1' }, { id: 'hub-2', rank: 2, name: 'Hub 2' },
      ] },
      { code: '3', direction: 'outbound', stops: [
        { id: 'hub-2', rank: 1, name: 'Hub 2' }, { id: 'z', rank: 2, name: 'Z' },
      ] },
      { code: 'DIRECT', direction: 'outbound', stops: [
        { id: 'a', rank: 1, name: 'A' },
        { id: 'd1', rank: 2, name: 'D1' },
        { id: 'd2', rank: 3, name: 'D2' },
        { id: 'd3', rank: 4, name: 'D3' },
        { id: 'd4', rank: 5, name: 'D4' },
        { id: 'd5', rank: 6, name: 'D5' },
        { id: 'z', rank: 7, name: 'Z' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'z' }, {
      maxChanges: 2, maxJourneys: 1,
    })
    expect(result.status).toBe('candidate')
    expect(result.journeys).toHaveLength(1)
    expect(result.journeys[0].lineChanges).toBe(0)
    expect(result.journeys[0].legs.every(leg => leg.kind === 'ride' && leg.lineCode === 'DIRECT')).toBe(true)
  })

  
  it('does not elevate a verified direction on a candidate line to a verified ride', () => {
    const graph = graphFor([{ code: '1', direction: 'outbound', stops: [
      { id: 'a', rank: 1, name: 'A' }, { id: 'b', rank: 2, name: 'B' },
    ] }])
    graph.directions[0].status = 'verified'

    const candidateLine = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' })
    const candidateRide = candidateLine.journeys[0].legs.find(leg => leg.kind === 'ride')
    expect(candidateRide?.kind).toBe('ride')
    if (candidateRide?.kind === 'ride') {
      expect(candidateRide.directionStatus).toBe('verified')
      expect(candidateRide.sourceStatus).toBe('candidate')
    }

    graph.lines[0].status = 'verified'
    const verifiedLineAndDirection = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' })
    const verifiedRide = verifiedLineAndDirection.journeys[0].legs.find(leg => leg.kind === 'ride')
    expect(verifiedRide?.kind).toBe('ride')
    if (verifiedRide?.kind === 'ride') expect(verifiedRide.sourceStatus).toBe('verified')

    graph.directions[0].status = 'candidate'
    const candidateDirection = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'b' })
    const candidateDirectionRide = candidateDirection.journeys[0].legs.find(leg => leg.kind === 'ride')
    expect(candidateDirectionRide?.kind).toBe('ride')
    if (candidateDirectionRide?.kind === 'ride') expect(candidateDirectionRide.sourceStatus).toBe('candidate')
  })

  
  it('calculates the live Dakar TER → AFTU 55 corridor in both directions without claiming confirmed transfers', () => {
    const terOutbound = [
      'Dakar', 'Colobane', 'Hann', 'Dalifort', 'Baux Maraîchers', 'Pikine',
      'Thiaroye', 'Yeumbeul', 'Keur Mbaye Fall', 'PNR', 'Rufisque', 'Bargny', 'Diamniadio',
    ].map((name, index) => ({ id: name === 'Keur Mbaye Fall' ? 'keur-mbaye-fall' : `ter-${index}`, rank: index + 1, name }))
    const aftu55Outbound = [
      'Terminus Rufisque Sonadis', 'Boulevard Maurice Guèye', 'Route nationale n° 1',
      'Keur Mbaye Fall', 'Croisement Keur Massar', 'Poste Thiaroye', 'Bountou Pikine',
      'Croisement Cambérène', "Échangeur Patte d’Oie", 'Autoroute', 'Avenue Malick Sy',
      'Allées Papa Guèye Fall', 'Terminus Petersen',
    ].map((name, index) => ({
      id: name === 'Keur Mbaye Fall' ? 'keur-mbaye-fall'
        : name === 'Croisement Keur Massar' ? 'croisement-keur-massar' : `aftu55-${index}`,
      rank: index + 1,
      name,
    }))
    const graph = graphFor([
      { code: 'TER', network: 'ter', direction: 'Dakar → Diamniadio', stops: terOutbound },
      { code: 'TER', network: 'ter', direction: 'return_reverse_candidate', stops: [...terOutbound].reverse().map((stop, index) => ({ ...stop, rank: index + 1 })) },
      { code: '55', network: 'aftu', direction: 'outbound_candidate', stops: aftu55Outbound },
      { code: '55', network: 'aftu', direction: 'return_reverse_candidate', stops: [...aftu55Outbound].reverse().map((stop, index) => ({ ...stop, rank: index + 1 })) },
    ])
    graph.directions[1].direction_method = 'reverse_derived'
    graph.directions[3].direction_method = 'reverse_derived'

    const outbound = planCandidateBusJourneys(graph, { stopId: 'ter-0' }, { stopId: 'croisement-keur-massar' }, {
      networkCodes: ['ter', 'aftu', 'tata'], maxChanges: 1,
    })
    expect(outbound.status).toBe('candidate')
    expect(outbound.journeys[0].lineChanges).toBe(1)
    expect(outbound.journeys[0].totalSeconds).toBeNull()
    const outboundRideSegments = groupCandidateBusLegs(outbound.journeys[0].legs).filter(leg => leg.kind === 'ride')
    expect(outboundRideSegments.map(segment => segment.rides[0].lineCode)).toEqual(['TER', '55'])
    const outboundTransfer = outbound.journeys[0].legs.find(leg => leg.kind === 'transfer')
    expect(outboundTransfer?.kind).toBe('transfer')
    if (outboundTransfer?.kind === 'transfer') {
      expect(outboundTransfer.transferKind).toBe('same-stop-identity')
      expect(outboundTransfer.status).toBe('candidate')
      expect(outboundTransfer.walkingSeconds).toBeNull()
      expect(outboundTransfer.walkingMeters).toBeNull()
    }

    const inbound = planCandidateBusJourneys(graph, { stopId: 'croisement-keur-massar' }, { stopId: 'ter-0' }, {
      networkCodes: ['ter', 'aftu', 'tata'], maxChanges: 1,
    })
    expect(inbound.status).toBe('candidate')
    expect(inbound.journeys[0].lineChanges).toBe(1)
    const inboundRideSegments = groupCandidateBusLegs(inbound.journeys[0].legs).filter(leg => leg.kind === 'ride')
    expect(inboundRideSegments.map(segment => segment.rides[0].lineCode)).toEqual(['55', 'TER'])
    const inboundRides = inbound.journeys[0].legs.filter(leg => leg.kind === 'ride')
    expect(inboundRides.every(leg => leg.kind === 'ride' && leg.sourceStatus === 'candidate')).toBe(true)
    expect(inboundRides.every(leg => leg.kind === 'ride' && leg.directionMethod === 'reverse_derived')).toBe(true)
    expect(inboundRides[0].kind === 'ride' && inboundRides[0].directionCode).toContain('reverse')
    expect(inbound.journeys[0].totalSeconds).toBeNull()
  })


  it('does not mark an exhausted frontier as truncated when the budget is reached exactly', () => {
    const branches = Array.from({ length: 101 }, (_, index) => ({
      code: `BRANCH-${index}`,
      direction: 'outbound',
      stops: [
        { id: 'a', rank: 1, name: 'A' },
        { id: `branch-${index}`, rank: 2, name: `Branch ${index}` },
      ],
    }))
    const graph = graphFor([
      ...branches,
      { code: 'UNRELATED', direction: 'outbound', stops: [
        { id: 'x', rank: 1, name: 'X' }, { id: 'y', rank: 2, name: 'Y' },
      ] },
    ])
    // One start state plus 101 terminal branch states exhausts the queue.
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'y' }, {
      maxExpandedStates: 102,
    })
    expect(result.status).toBe('unavailable')
    expect(result.message).toContain('Aucun chemin topologique candidat')
    expect(result.message).not.toContain('Limite de recherche atteinte')
  })

  it('marks a search that reaches its expansion budget as inconclusive', () => {
    const branches = Array.from({ length: 101 }, (_, index) => ({
      code: `BRANCH-${index}`,
      direction: 'outbound',
      stops: [
        { id: 'a', rank: 1, name: 'A' },
        { id: `branch-${index}`, rank: 2, name: `Branch ${index}` },
      ],
    }))
    const graph = graphFor([
      ...branches,
      { code: 'UNRELATED', direction: 'outbound', stops: [
        { id: 'x', rank: 1, name: 'X' }, { id: 'y', rank: 2, name: 'Y' },
      ] },
    ])
    const result = planCandidateBusJourneys(graph, { stopId: 'a' }, { stopId: 'y' }, {
      maxExpandedStates: 100,
    })
    expect(result.status).toBe('unavailable')
    expect(result.message).toContain('Limite de recherche atteinte')
  })

})
