import { describe, expect, it } from 'vitest'
import { BIDIRECTIONAL_BUS_LINES } from '../domain/bidirectionalBusLines'
import { getCurrentBusRouteAudit } from './currentBusRouteAudit'

describe('getCurrentBusRouteAudit', () => {
  it('audits every catalogue line and both directions without modifying the catalogue', () => {
    const before = JSON.stringify(BIDIRECTIONAL_BUS_LINES)
    const report = getCurrentBusRouteAudit()
    const ownerValidatedDirections = 10

    expect(report.analyzedLines).toBe(BIDIRECTIONAL_BUS_LINES.length)
    expect(report.analyzedDirections).toBe(BIDIRECTIONAL_BUS_LINES.length * 2)
    expect(report.completeLines).toBe(5)
    expect(report.counts.DIRECTION_NOT_VERIFIED).toBe(report.analyzedDirections - ownerValidatedDirections)
    expect(report.findings.every((finding) => finding.status === 'NEEDS_HUMAN_REVIEW')).toBe(true)
    expect(JSON.stringify(BIDIRECTIONAL_BUS_LINES)).toBe(before)
  })

  it('exposes AFTU source evidence separately from the passenger catalogue audit', () => {
    const report = getCurrentBusRouteAudit()
    expect(report.aftuEvidence).toHaveLength(29)
    expect(report.aftuEvidence.find((route) => route.line === '82')?.outbound.waypoints).toHaveLength(51)
    expect(report.aftuEvidence.find((route) => route.line === '82')?.inbound.waypoints).toHaveLength(49)
    expect(report.aftuEvidence.find((route) => route.line === '86')?.inbound.waypoints).toHaveLength(64)
    expect(report.aftuEvidence.find((route) => route.line === '87')?.inbound.waypoints).toHaveLength(71)
    expect(report.aftuEvidence.find((route) => route.line === '83')?.inbound.waypoints).toHaveLength(90)
    expect(report.aftuEvidence.find((route) => route.line === '84')?.inbound.timetableEntries).toBe(73)
    expect(report.aftuEvidence.find((route) => route.line === '85-unverified')?.outbound.hasPerStopTimes).toBe(false)
    expect(report.aftuEvidence.some((route) => route.line === '85')).toBe(false)
    expect(report.aftuEvidence.find((route) => route.line === '41')?.outbound.waypoints).toHaveLength(60)
  })

  it('does not infer inbound stops from outbound stops', () => {
    const report = getCurrentBusRouteAudit()
    // Un constat de sens manquant, quel qu'il soit (donnée absente ou fiche
    // validée non raccordée), ne crée jamais d'arrêt pour l'autre sens.
    const inboundFindings = report.findings.filter((finding) =>
      finding.direction === 'inbound'
      && (finding.kind === 'MISSING_DIRECTION_STOPS' || finding.kind === 'VALIDATED_SHEET_NOT_WIRED'),
    )

    expect(inboundFindings).toHaveLength(BIDIRECTIONAL_BUS_LINES.length - 5)
    expect(inboundFindings.every((finding) => finding.stopCount === 0)).toBe(true)
  })

  it('distingue une fiche validée non raccordée d’une donnée réellement absente', () => {
    const report = getCurrentBusRouteAudit()
    const unwired = report.findings.filter((finding) => finding.kind === 'VALIDATED_SHEET_NOT_WIRED')

    // AFTU 84 et 90 disposent de deux fiches validées complètes.
    expect([...new Set(unwired.map((finding) => finding.line))].sort()).toEqual(['84', '90'])
    expect(unwired).toHaveLength(4)
    expect(unwired.every((finding) => finding.network === 'aftu')).toBe(true)
    expect(unwired.every((finding) => finding.stopCount === 0)).toBe(true)
    expect(report.validatedSheetsNotWired).toBe(2)

    // Les fiches validées portent les occurrences exactes, sans être recopiées.
    const sheet84 = unwired.filter((finding) => finding.line === '84')
    const sheet90 = unwired.filter((finding) => finding.line === '90')
    expect(sheet84.every((finding) => finding.validatedSheet?.labels === 73)).toBe(true)
    expect(sheet90.every((finding) => finding.validatedSheet?.labels === 82)).toBe(true)
    expect(sheet84[0].validatedSheet?.url).toContain('aftu-84-directions.json')
    expect(sheet90[0].validatedSheet?.url).toContain('aftu-90-directions.json')

    // Aucune séquence n'est injectée dans le catalogue pour l'occasion.
    for (const lineNumber of ['84', '90']) {
      const line = BIDIRECTIONAL_BUS_LINES.find((item) => item.network === 'aftu' && item.line === lineNumber)!
      expect(line.directions.outbound.stopNames).toEqual([])
      expect(line.directions.inbound.stopNames).toEqual([])
    }
  })

  it('ne signale une donnée absente que lorsqu’aucune fiche validée n’existe', () => {
    const report = getCurrentBusRouteAudit()
    const missing = report.findings.filter((finding) => finding.kind === 'MISSING_DIRECTION_STOPS')

    // AFTU 85 reste le cas de donnée réellement absente : aucune fiche validée.
    expect(missing.some((finding) => finding.line === '85')).toBe(true)
    expect(missing.every((finding) => finding.validatedSheet === undefined)).toBe(true)
    // Ni 84 ni 90 ne sont plus présentées comme dépourvues de données.
    expect(missing.some((finding) => finding.line === '84' || finding.line === '90')).toBe(false)
  })

  it('retains network, line, direction and source provenance on every finding', () => {
    const report = getCurrentBusRouteAudit()

    expect(report.findings.length).toBeGreaterThan(0)
    for (const finding of report.findings) {
      expect(['ddd', 'aftu', 'tata']).toContain(finding.network)
      expect(finding.line.trim()).not.toBe('')
      expect(['outbound', 'inbound']).toContain(finding.direction)
      expect(finding.sourceUrl.startsWith('https://')).toBe(true)
      expect(finding.sourceLabel.trim()).not.toBe('')
    }
  })
})
