import { describe, expect, it } from 'vitest'
import { auditBidirectionalBusLines } from './bidirectionalRouteAudit'
import { BIDIRECTIONAL_BUS_LINES } from '../domain/bidirectionalBusLines'
import type { BidirectionalBusLine, BusDirection } from '../domain/bidirectionalBusLines'

const source = {
  line: '7',
  origin: 'Petersen',
  destination: 'Ouakam',
  network: 'aftu' as const,
  sourceUrl: 'https://aftu-senegal.org/infos-pratiques/',
  sourceLabel: 'AFTU Sénégal',
}

function direction(
  id: 'outbound' | 'inbound',
  origin: string,
  destination: string,
  stopIds: string[],
  status: BusDirection['status'],
): BusDirection {
  return {
    id,
    label: id === 'outbound' ? 'Aller' : 'Retour',
    origin,
    destination,
    stopIds,
    stopNames: [],
    status,
    sourceUrl: source.sourceUrl,
    sourceLabel: source.sourceLabel,
    sequenceValidatedByProjectOwner: false,
  }
}

function lineWith(
  outbound: BusDirection,
  inbound: BusDirection,
): BidirectionalBusLine {
  return {
    id: 'aftu-7',
    network: 'aftu',
    line: '7',
    source,
    serviceWindow: null,
    directions: { outbound, inbound },
  }
}

describe('auditBidirectionalBusLines', () => {
  it('does not manufacture a return by reversing the outbound sequence', () => {
    const line = lineWith(
      direction('outbound', 'Petersen', 'Ouakam', ['a', 'b', 'c'], 'stops_mapped'),
      direction('inbound', 'Ouakam', 'Petersen', [], 'awaiting_stops'),
    )

    const report = auditBidirectionalBusLines([line])

    expect(report.analyzedLines).toBe(1)
    expect(report.analyzedDirections).toBe(2)
    expect(report.completeLines).toBe(0)
    expect(report.counts.MISSING_DIRECTION_STOPS).toBe(1)
    expect(report.findings.some((finding) =>
      finding.kind === 'MISSING_DIRECTION_STOPS' && finding.direction === 'inbound',
    )).toBe(true)
    expect(line.directions.inbound.stopIds).toEqual([])
  })

  it('does not treat a mapped sequence as verified', () => {
    const report = auditBidirectionalBusLines([lineWith(
      direction('outbound', 'Petersen', 'Ouakam', ['a', 'b'], 'stops_mapped'),
      direction('inbound', 'Ouakam', 'Petersen', ['c', 'd'], 'stops_mapped'),
    )])

    expect(report.counts.DIRECTION_NOT_VERIFIED).toBe(2)
    expect(report.completeLines).toBe(0)
  })

  it('counts a line complete only when both independently supplied directions are verified and valid', () => {
    const report = auditBidirectionalBusLines([lineWith(
      direction('outbound', 'Petersen', 'Ouakam', ['a', 'b'], 'verified'),
      direction('inbound', 'Ouakam', 'Petersen', ['c', 'd'], 'verified'),
    )])

    expect(report.completeLines).toBe(1)
    expect(report.findings).toEqual([])
  })

  it('accepts the four owner-validated AFTU route lists as complete independent directions', () => {
    const validatedLines = BIDIRECTIONAL_BUS_LINES.filter((line) =>
      line.network === 'aftu' && ['83', '88', '89', '91'].includes(line.line),
    )
    const report = auditBidirectionalBusLines(validatedLines)

    expect(report.analyzedLines).toBe(4)
    expect(report.analyzedDirections).toBe(8)
    expect(report.completeLines).toBe(4)
    expect(report.findings).toEqual([])
  })

  it('ne raccorde pas le retour 58 SAHM → COMICO au sens Comico → Sahm du catalogue', () => {
    const line = BIDIRECTIONAL_BUS_LINES.find(l => l.network === 'aftu' && l.line === '58')!
    const report = auditBidirectionalBusLines([line])
    expect(report.validatedSheetsNotWired).toBe(0)
    const back = report.findings.find(f => f.direction === 'inbound' && f.kind === 'MISSING_DIRECTION_STOPS')
    expect(back?.evidence.join(' ')).toContain('COMICO Yeumbeul / Terminus 43, 49 occurrences')
  })

  it('qualifie une fiche validée disponible mais non raccordée, sans la recopier', () => {
    const line = lineWith(
      direction('outbound', 'Terminus 90 (Départ)', 'Deni Birame Ndao Nord (Terminus)', [], 'awaiting_stops'),
      direction('inbound', 'Deni Birame Ndao Nord (Terminus)', 'Terminus 90 (Départ)', [], 'awaiting_stops'),
    )
    const report = auditBidirectionalBusLines([{ ...line, line: '90' }])

    const unwired = report.findings.filter((finding) => finding.kind === 'VALIDATED_SHEET_NOT_WIRED')
    expect(unwired).toHaveLength(2)
    expect(report.findings.some((finding) => finding.kind === 'MISSING_DIRECTION_STOPS')).toBe(false)
    expect(report.validatedSheetsNotWired).toBe(1)
    expect(unwired.every((finding) => finding.validatedSheet?.labels === 82)).toBe(true)
    // Toujours aucune séquence injectée dans le registre audité.
    expect(line.directions.outbound.stopNames).toEqual([])
    expect(line.directions.inbound.stopNames).toEqual([])
  })

  it('signale une donnée réellement absente quand aucune fiche validée n’existe', () => {
    const line = lineWith(
      direction('outbound', 'Banoba', 'Liberté 5', [], 'awaiting_stops'),
      direction('inbound', 'Liberté 5', 'Banoba', [], 'awaiting_stops'),
    )
    const report = auditBidirectionalBusLines([{ ...line, line: '85' }])

    expect(report.findings.filter((finding) => finding.kind === 'MISSING_DIRECTION_STOPS')).toHaveLength(2)
    expect(report.findings.some((finding) => finding.kind === 'VALIDATED_SHEET_NOT_WIRED')).toBe(false)
    expect(report.validatedSheetsNotWired).toBe(0)
    expect(report.findings.every((finding) => finding.validatedSheet === undefined)).toBe(true)
  })

  it('ne fabrique aucune fiche validée pour un réseau autre qu’AFTU', () => {
    const line = lineWith(
      direction('outbound', 'Petersen', 'Ouakam', [], 'awaiting_stops'),
      direction('inbound', 'Ouakam', 'Petersen', [], 'awaiting_stops'),
    )
    const dddLine: BidirectionalBusLine = {
      ...line,
      id: 'ddd-84',
      network: 'ddd',
      line: '84',
      source: { ...source, network: 'ddd' },
    }
    const report = auditBidirectionalBusLines([dddLine])

    // Ligne DDD : aucun raccordement à une fiche AFTU, même sur le même numéro.
    expect(report.findings.some((finding) => finding.kind === 'MISSING_DIRECTION_STOPS')).toBe(true)
    expect(report.findings.some((finding) => finding.kind === 'VALIDATED_SHEET_NOT_WIRED')).toBe(false)
    expect(report.findings.every((finding) => finding.validatedSheet === undefined)).toBe(true)
    expect(report.validatedSheetsNotWired).toBe(0)
  })

  it('flags repeated geographic IDs without silently repairing a sequence', () => {
    const repeated = ['a', 'b', 'a']
    const line = lineWith(
      direction('outbound', 'Petersen', 'Ouakam', repeated, 'verified'),
      direction('inbound', 'Ouakam', 'Petersen', ['c', 'd'], 'verified'),
    )
    const report = auditBidirectionalBusLines([line])

    expect(report.counts.INVALID_DIRECTION_SEQUENCE).toBe(1)
    expect(report.findings.find((finding) =>
      finding.kind === 'INVALID_DIRECTION_SEQUENCE',
    )?.direction).toBe('outbound')
    expect(line.directions.outbound.stopIds).toEqual(repeated)
  })
})
