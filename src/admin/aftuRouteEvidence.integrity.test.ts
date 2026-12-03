import { describe, expect, it } from 'vitest'
import { getAftuRouteEvidence } from './aftuRouteEvidence'

describe('AFTU route evidence source boundaries', () => {
  it('does not expose the unconfirmed reverse of line 74 as a documented inbound sequence', () => {
    const route = getAftuRouteEvidence('74')
    expect(route).not.toBeNull()
    expect(route?.outbound.waypoints).toHaveLength(14)
    expect(route?.inbound.waypoints).toHaveLength(0)
    expect(route?.inbound.sequenceStatus).toBe('missing')
    expect(route?.inbound.timetableEntries).toBe(0)
  })

  it('does not expose the unconfirmed reverse of line 80 as a documented inbound sequence', () => {
    const route = getAftuRouteEvidence('80')
    expect(route).not.toBeNull()
    expect(route?.outbound.waypoints).toHaveLength(17)
    expect(route?.inbound.waypoints).toHaveLength(0)
    expect(route?.inbound.sequenceStatus).toBe('missing')
    expect(route?.inbound.timetableEntries).toBe(0)
  })

  it('keeps the unassigned line 85 reference quarantined', () => {
    const route = getAftuRouteEvidence('85-unverified')
    expect(route).not.toBeNull()
    expect(route?.sourceStatus).toBe('unassigned-route-reference')
    expect(route?.validatedByProjectOwner).toBe(false)
    expect(route?.outbound.waypoints).toHaveLength(89)
    expect(route?.inbound.waypoints).toHaveLength(95)
  })

  it('reports the line 84 inbound times without inventing outbound stop times', () => {
    const route = getAftuRouteEvidence('84')
    expect(route).not.toBeNull()
    expect(route?.outbound.waypoints).toHaveLength(73)
    expect(route?.inbound.waypoints).toHaveLength(73)
    expect(route?.outbound.timetableEntries).toBe(0)
    expect(route?.inbound.timetableEntries).toBe(73)
    expect(route?.outbound.hasPerStopTimes).toBe(false)
    expect(route?.inbound.hasPerStopTimes).toBe(true)
  })

  it('keeps owner-validated sequence status distinct from supplied references', () => {
    expect(getAftuRouteEvidence('83')?.validatedByProjectOwner).toBe(true)
    expect(getAftuRouteEvidence('88')?.validatedByProjectOwner).toBe(true)
    expect(getAftuRouteEvidence('89')?.validatedByProjectOwner).toBe(true)
    expect(getAftuRouteEvidence('91')?.validatedByProjectOwner).toBe(true)
    expect(getAftuRouteEvidence('86')?.validatedByProjectOwner).toBe(false)
    expect(getAftuRouteEvidence('87')?.validatedByProjectOwner).toBe(false)
  })
})
