import { describe, expect, it } from 'vitest'
import route from './aftu-58-user-validated-49-stops.json'

describe('transcription utilisateur validée — AFTU 58', () => {
  it('conserve les 49 arrêts du sens SAHM → COMICO dans l’ordre confirmé', () => {
    expect(route.network).toBe('AFTU')
    expect(route.line).toBe('58')
    expect(route.direction).toBe('SAHM_TO_COMICO_YEUMBEUL')
    expect(route.origin).toContain('SAHM')
    expect(route.destination).toContain('COMICO Yeumbeul')
    expect(route.stopCount).toBe(49)
    expect(route.stops).toHaveLength(49)
    expect(route.stops.map((stop) => stop.rank)).toEqual(Array.from({ length: 49 }, (_, index) => index + 1))
    expect(route.stops[0].name).toBe('Sham Terminus 38 45 58')
    expect(route.stops.at(-1)?.name).toBe('Terminus 43 Yeumbeul Nord')
    expect(route.validation.status).toBe('user-confirmed')
  })

  it('ne transforme pas la fréquence annoncée en horaires de passage certifiés', () => {
    expect(route.service.headwayMinutes).toBe(9)
    expect(route.service.headwayStatus).toBe('reported-by-user-not-independently-verified')
    expect(route.service.operatingHours).toBeNull()
    expect(route.service.departureTimes).toBeNull()
  })

  it('garde le sens opposé incomplet et le jeu de données hors catalogue actif', () => {
    expect(route.otherDirection.reportedStopCount).toBe(41)
    expect(route.otherDirection.completeStopListAvailable).toBe(false)
    expect(route.integration.status).toBe('staged-not-yet-connected-to-public-catalogue')
  })
})
