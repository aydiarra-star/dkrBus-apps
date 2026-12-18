import type { RemoteMobilityGraph } from './mobilityKnowledge'
import {
  PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE,
  VALIDATED_AFTU_DIRECTIONAL_SHEETS,
} from './validatedAftuDirectionalSheets'

const LOCAL_SOURCE_PREFIX = 'local-validated-aftu'

interface CandidateSequence {
  key: string
  lineCode: string
  publicName: string
  directionCode: string
  origin: string
  destination: string
  labels: readonly string[]
  sourceStatus: string
  sourceUrl: string
  headwayMinutes?: number
  identityNote?: string
}

function candidateSequences(): CandidateSequence[] {
  const sequences: CandidateSequence[] = VALIDATED_AFTU_DIRECTIONAL_SHEETS
    .filter(sheet => sheet.labels.length >= 2 && !sheet.variant)
    .map(sheet => ({
      key: `line-${sheet.line}-${sheet.side}`,
      lineCode: sheet.line,
      publicName: `AFTU ${sheet.line}`,
      directionCode: sheet.side,
      origin: sheet.labels[0],
      destination: sheet.labels[sheet.labels.length - 1],
      labels: sheet.labels,
      sourceStatus: sheet.sourceStatus,
      sourceUrl: sheet.url,
    }))

  const sahmComico = PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE
  if (sahmComico && sahmComico.labels.length >= 2) {
    sequences.push({
      key: sahmComico.routeKey,
      lineCode: 'SAHM–COMICO · numéro à confirmer',
      publicName: 'SAHM–COMICO · numéro à confirmer',
      directionCode: `${sahmComico.origin} → ${sahmComico.destination}`,
      origin: sahmComico.origin,
      destination: sahmComico.destination,
      labels: sahmComico.labels,
      sourceStatus: sahmComico.sourceStatus,
      sourceUrl: sahmComico.url,
      headwayMinutes: sahmComico.reportedHeadwayMinutes,
      identityNote: 'Numéro de ligne non résolu : le catalogue AFTU actuel associe 57 à SAHM–COMICO et 58 à Diamalaye–Cité Gendarmerie ; des documents antérieurs attribuent 58 à SAHM–COMICO, tandis que la fiche détaillée 58 décrit un autre corridor.',
    })
  }
  return sequences
}

/**
 * Adds project-validated AFTU transcriptions to the documentary candidate
 * graph. The SAHM–COMICO sequence remains unnumbered while catalogue identity
 * conflicts are unresolved. All added stops have no coordinates and remain
 * candidate-only; they never enter the confirmed passenger graph.
 */
export function appendValidatedAftuCandidateSheets(
  graph: RemoteMobilityGraph,
): RemoteMobilityGraph {
  const sequences = candidateSequences()
  if (!sequences.length) return graph

  const networks = [...graph.networks]
  let network = networks.find(item => item.code === 'aftu')
  if (!network) {
    network = { id: `${LOCAL_SOURCE_PREFIX}-network`, code: 'aftu', name: 'AFTU / TATA' }
    networks.push(network)
  }

  const lines = [...graph.lines]
  const directions = [...graph.directions]
  const orderedLineStops = [...graph.ordered_line_stops]
  const referenceStops = [...graph.reference_stops]
  const memberships = [...graph.stop_network_memberships]
  const servicePatterns = [...graph.service_patterns]
  const mobilitySources = [...graph.mobility_sources]

  for (const sequence of sequences) {
    const existingLine = lines.find(line =>
      line.network_id === network!.id
      && line.code === sequence.lineCode
      && (line.status === 'candidate' || line.status === 'verified'),
    )
    const lineId = existingLine?.id ?? `${LOCAL_SOURCE_PREFIX}-line-${sequence.key}`
    if (!existingLine && !lines.some(line => line.id === lineId)) {
      lines.push({
        id: lineId,
        network_id: network.id,
        code: sequence.lineCode,
        public_name: sequence.publicName,
        status: 'candidate',
        source_id: `${LOCAL_SOURCE_PREFIX}-source-${sequence.key}`,
      })
    }

    const directionId = `${LOCAL_SOURCE_PREFIX}-direction-${sequence.key}`
    if (!directions.some(direction => direction.id === directionId)) {
      directions.push({
        id: directionId,
        line_id: lineId,
        direction_code: sequence.directionCode,
        origin_label: sequence.origin,
        destination_label: sequence.destination,
        status: 'candidate',
        direction_method: 'source_documented',
        direction_notes: [
          `Séquence ${sequence.sourceStatus} ; géolocalisation des positions et accès physiques non confirmés.`,
          sequence.identityNote,
          `Aucun sens opposé n'est déduit.`,
        ].filter(Boolean).join(' '),
      })
    }

    const sourceId = `${LOCAL_SOURCE_PREFIX}-source-${sequence.key}`
    if (!mobilitySources.some(source => source.id === sourceId)) {
      mobilitySources.push({
        id: sourceId,
        name: `Transcription AFTU ${sequence.publicName} — ${sequence.sourceStatus}`,
        url: sequence.sourceUrl,
        reliability_level: 'project-validated-sequence',
      })
    }

    sequence.labels.forEach((label, index) => {
      const rank = index + 1
      const stopId = `${LOCAL_SOURCE_PREFIX}-stop-${sequence.key}-${rank}`
      if (!referenceStops.some(stop => stop.id === stopId)) {
        referenceStops.push({ id: stopId, canonical_name: label, aliases: [] })
      }
      const callId = `${LOCAL_SOURCE_PREFIX}-call-${sequence.key}-${rank}`
      if (!orderedLineStops.some(call => call.id === callId)) {
        orderedLineStops.push({
          id: callId,
          direction_id: directionId,
          stop_id: stopId,
          stop_sequence: rank,
        })
      }
      const membershipIndex = memberships.findIndex(item => item.stop_id === stopId)
      const directionLabel = `${sequence.directionCode} · rang ${rank}`
      if (membershipIndex >= 0) {
        const existingMembership = memberships[membershipIndex]
        memberships[membershipIndex] = {
          ...existingMembership,
          network_codes: [...new Set([...existingMembership.network_codes, 'aftu'])],
          line_codes: [...new Set([...existingMembership.line_codes, sequence.lineCode])],
          direction_codes: [...new Set([...existingMembership.direction_codes, directionLabel])],
          has_geolocation: false,
          interchange_status: 'unverified',
          physical_interchange_verified: false,
        }
      } else {
        memberships.push({
          stop_id: stopId,
          canonical_name: label,
          network_codes: ['aftu'],
          line_codes: [sequence.lineCode],
          direction_codes: [directionLabel],
          has_geolocation: false,
          interchange_status: 'unverified',
          physical_interchange_verified: false,
        })
      }
    })

    // This 9-minute headway is reported by the project, not an operator
    // timetable. It remains candidate-only and is attached to the unnumbered
    // SAHM–COMICO identity, never to catalogue line 57 or 58.
    if (sequence.headwayMinutes) {
      const patternId = `${LOCAL_SOURCE_PREFIX}-headway-${sequence.key}`
      if (!servicePatterns.some(pattern => pattern.id === patternId)) {
        servicePatterns.push({
          id: patternId,
          direction_id: directionId,
          pattern_type: 'reported_headway',
          period_label: 'Fréquence rapportée par le projet · non vérifiée indépendamment',
          headway_minutes: sequence.headwayMinutes,
          status: 'candidate',
          notes: 'Information rapportée ; ne constitue ni une grille de départs ni un temps de passage par arrêt.',
        })
      }
    }
  }

  return {
    ...graph,
    networks,
    lines,
    directions,
    ordered_line_stops: orderedLineStops,
    reference_stops: referenceStops,
    stop_network_memberships: memberships,
    service_patterns: servicePatterns,
    mobility_sources: mobilitySources,
  }
}
