/**
 * Read-only audit of the two directions recorded for DDD / AFTU / TATA lines.
 * It never creates a return by reversing the outbound sequence. A sequence
 * explicitly validated by the project owner is complete as a text route even
 * before its stop names receive geographic IDs or coordinates.
 */
import {
  validateBusDirection,
  type BidirectionalBusLine,
  type BusDirectionId,
  type BusDirectionStatus,
} from '../domain/bidirectionalBusLines'
import {
  validatedDirectionalSheet,
  type Side,
} from '../domain/validatedAftuDirectionalSheets'

/**
 * Trois constats distincts, volontairement séparés :
 *
 * - `VALIDATED_SHEET_NOT_WIRED` : une fiche directionnelle validée existe pour
 *   ce sens, mais le registre bidirectionnel du catalogue ne la lit pas encore.
 *   Rien ne manque dans les données : c'est un raccordement d'affichage.
 * - `MISSING_DIRECTION_STOPS` : aucune séquence, ni au catalogue ni dans une
 *   fiche validée. La donnée est réellement absente.
 * - `DIRECTION_NOT_VERIFIED` : une séquence existe mais aucune source validée
 *   ne l'atteste.
 */
export type DirectionAuditFindingKind =
  | 'VALIDATED_SHEET_NOT_WIRED'
  | 'MISSING_DIRECTION_STOPS'
  | 'DIRECTION_NOT_VERIFIED'
  | 'INVALID_DIRECTION_SEQUENCE'

/** Les constats qui décrivent un manque de données réel. */
export const DATA_GAP_KINDS: readonly DirectionAuditFindingKind[] = [
  'MISSING_DIRECTION_STOPS',
  'DIRECTION_NOT_VERIFIED',
  'INVALID_DIRECTION_SEQUENCE',
]

export interface DirectionAuditFinding {
  id: string
  kind: DirectionAuditFindingKind
  status: 'NEEDS_HUMAN_REVIEW'
  network: BidirectionalBusLine['network']
  line: string
  direction: BusDirectionId
  directionStatus: BusDirectionStatus
  stopCount: number
  origin: string
  destination: string
  sourceUrl: string
  sourceLabel: string
  evidence: string[]
  /** Fiche directionnelle validée lue comme référence pour ce sens. */
  validatedSheet?: {
    labels: number
    url: string
    sourceStatus: string
  }
}

export interface DirectionAuditReport {
  findings: DirectionAuditFinding[]
  counts: Record<DirectionAuditFindingKind, number>
  analyzedLines: number
  analyzedDirections: number
  completeLines: number
  /** Lignes dont au moins un sens ne lit pas encore sa fiche validée. */
  validatedSheetsNotWired: number
}

export function auditBidirectionalBusLines(
  lines: readonly BidirectionalBusLine[],
): DirectionAuditReport {
  const findings: DirectionAuditFinding[] = []
  let completeLines = 0

  let validatedSheetsNotWired = 0

  for (const line of lines) {
    let lineComplete = true
    let lineHasUnwiredSheet = false
    const directions: BusDirectionId[] = ['outbound', 'inbound']

    for (const directionId of directions) {
      const direction = line.directions[directionId]
      const errors = validateBusDirection(direction)
      const sequenceCount = direction.stopNames.length || direction.stopIds.length
      const ownerValidatedSequence = direction.status === 'sequence_validated'
        && direction.sequenceValidatedByProjectOwner
        && direction.stopNames.length >= 2
      const directionVerified = direction.status === 'verified' || ownerValidatedSequence
      // La fiche directionnelle validée est la référence de l'ordre des
      // libellés. Elle n'est jamais recopiée dans le catalogue : le constat
      // ci-dessous ne signale donc qu'un raccordement d'affichage manquant.
      const sheet = line.network === 'aftu'
        ? validatedDirectionalSheet(line.line, directionId as Side)
        : null
      // Une variante peut même appeler « retour » le sens qui est intitulé
      // « aller » dans le registre (58). Ne pas conseiller un raccord par numéro.
      const sameAxis = !sheet?.variant || (sheet.variant.origin === direction.origin && sheet.variant.destination === direction.destination)
      const validatedSheet = sheet && sameAxis && sheet.labels.length >= 2
        ? { labels: sheet.labels.length, url: sheet.url, sourceStatus: sheet.sourceStatus }
        : undefined
      const missingSequence = sequenceCount < 2
      const base = {
        status: 'NEEDS_HUMAN_REVIEW' as const,
        network: line.network,
        line: line.line,
        direction: directionId,
        directionStatus: direction.status,
        stopCount: sequenceCount,
        origin: direction.origin,
        destination: direction.destination,
        sourceUrl: direction.sourceUrl,
        sourceLabel: direction.sourceLabel,
        ...(validatedSheet ? { validatedSheet } : {}),
      }

      if (missingSequence && validatedSheet) {
        // Cas AFTU 84 et 90 : la séquence existe et elle est validée, mais le
        // catalogue ne la lit pas encore. Ce n'est pas une donnée absente.
        lineComplete = false
        lineHasUnwiredSheet = true
        findings.push({
          ...base,
          id: `validated-sheet-not-wired:${line.network}:${line.line}:${directionId}`,
          kind: 'VALIDATED_SHEET_NOT_WIRED',
          evidence: [
            `Fiche directionnelle validée disponible : ${validatedSheet.labels} occurrences.`,
            'Le catalogue bidirectionnel ne lit pas encore cette fiche ; la séquence n’est donc pas reprise ici et n’est pas dupliquée.',
            'Aucune donnée ne manque : seul le raccordement du registre reste à faire.',
          ],
        })
      } else if (missingSequence) {
        lineComplete = false
        findings.push({
          ...base,
          id: `missing-direction-stops:${line.network}:${line.line}:${directionId}`,
          kind: 'MISSING_DIRECTION_STOPS',
          evidence: ['Aucune séquence ordonnée complète de ce sens (au moins deux occurrences) n’est enregistrée.',
            ...(!sameAxis && sheet?.variant ? [`Variante distincte : ${sheet.variant.origin} → ${sheet.variant.destination}, ${sheet.labels.length} occurrences. Vérifier les terminus et l’orientation avant tout rapprochement.`] : [])],
        })
      }

      if (!directionVerified) {
        lineComplete = false
        findings.push({
          ...base,
          id: `direction-not-verified:${line.network}:${line.line}:${directionId}`,
          kind: 'DIRECTION_NOT_VERIFIED',
          evidence: [
            `Statut actuel : ${direction.status}.`,
            'Une séquence présente ou un terminus de catalogue ne suffit pas ; la validation du responsable du projet est enregistrée séparément.',
          ],
        })
      }

      if (errors.length) {
        lineComplete = false
        findings.push({
          ...base,
          id: `invalid-direction-sequence:${line.network}:${line.line}:${directionId}`,
          kind: 'INVALID_DIRECTION_SEQUENCE',
          evidence: errors,
        })
      }
    }

    if (lineComplete) completeLines += 1
    if (lineHasUnwiredSheet) validatedSheetsNotWired += 1
  }

  const counts: DirectionAuditReport['counts'] = {
    VALIDATED_SHEET_NOT_WIRED: 0,
    MISSING_DIRECTION_STOPS: 0,
    DIRECTION_NOT_VERIFIED: 0,
    INVALID_DIRECTION_SEQUENCE: 0,
  }
  for (const finding of findings) counts[finding.kind] += 1

  return {
    findings,
    counts,
    analyzedLines: lines.length,
    analyzedDirections: lines.length * 2,
    completeLines,
    validatedSheetsNotWired,
  }
}
