import { describe, expect, it } from 'vitest'
import { directionLabel, isIdentifiableEndpoint, keepBusLinkedCandidatePlan, networkLabel, servicePatternLabel } from './CandidateBusPlannerPanel'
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
