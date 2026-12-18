import type { RemoteMobilityGraph } from './mobilityKnowledge'
import { VALIDATED_AFTU_DIRECTIONAL_SHEETS } from './validatedAftuDirectionalSheets'

const LOCAL_SOURCE_PREFIX = 'local-validated-aftu'

/**
 * Adds only project-validated AFTU directional transcriptions to the
 * documentary candidate graph. These rows deliberately have no coordinates
 * and remain candidate-only; they never enter the confirmed passenger graph.
 */
export function appendValidatedAftuCandidateSheets(
  graph: RemoteMobilityGraph,
): RemoteMobilityGraph {
  const sheets = VALIDATED_AFTU_DIRECTIONAL_SHEETS.filter(sheet => sheet.labels.length >= 2)
  if (!sheets.length) return graph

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

  for (const sheet of sheets) {
    const existingLine = lines.find(line =>
      line.network_id === network!.id
      && line.code === sheet.line
      && (line.status === 'candidate' || line.status === 'verified'),
    )
    const lineId = existingLine?.id ?? `${LOCAL_SOURCE_PREFIX}-line-${sheet.line}`
    if (!existingLine && !lines.some(line => line.id === lineId)) {
      lines.push({
        id: lineId,
        network_id: network.id,
        code: sheet.line,
        public_name: `AFTU ${sheet.line}`,
        status: 'candidate',
        source_id: `${LOCAL_SOURCE_PREFIX}-source-${sheet.line}-${sheet.side}`,
      })
    }

    const directionId = `${LOCAL_SOURCE_PREFIX}-direction-${sheet.line}-${sheet.side}-${sheet.variant?.validatedAt ?? 'validated'}`
    const directionCode = sheet.variant
      ? `${sheet.side} · ${sheet.variant.origin} → ${sheet.variant.destination}`
      : sheet.side
    if (!directions.some(direction => direction.id === directionId)) {
      directions.push({
        id: directionId,
        line_id: lineId,
        direction_code: directionCode,
        origin_label: sheet.variant?.origin ?? sheet.labels[0],
        destination_label: sheet.variant?.destination ?? sheet.labels[sheet.labels.length - 1],
        status: 'candidate',
        direction_method: 'source_documented',
        direction_notes: `Séquence ${sheet.sourceStatus} ; géolocalisation des positions et accès physiques non confirmés. Aucun sens opposé n'est déduit.`,
      })
    }

    const sourceId = `${LOCAL_SOURCE_PREFIX}-source-${sheet.line}-${sheet.side}`
    if (!mobilitySources.some(source => source.id === sourceId)) {
      mobilitySources.push({
        id: sourceId,
        name: `Transcription directionnelle AFTU ${sheet.line} — ${sheet.sourceStatus}`,
        url: sheet.url,
        reliability_level: 'project-validated-sequence',
      })
    }

    sheet.labels.forEach((label, index) => {
      const rank = index + 1
      const stopId = `${LOCAL_SOURCE_PREFIX}-stop-${sheet.line}-${sheet.side}-${rank}`
      if (!referenceStops.some(stop => stop.id === stopId)) {
        referenceStops.push({ id: stopId, canonical_name: label, aliases: [] })
      }
      const callId = `${LOCAL_SOURCE_PREFIX}-call-${sheet.line}-${sheet.side}-${rank}`
      if (!orderedLineStops.some(call => call.id === callId)) {
        orderedLineStops.push({
          id: callId,
          direction_id: directionId,
          stop_id: stopId,
          stop_sequence: rank,
        })
      }
      const membershipIndex = memberships.findIndex(item => item.stop_id === stopId)
      const lineCode = `AFTU ${sheet.line}`
      const directionLabel = `${directionCode} · rang ${rank}`
      if (membershipIndex >= 0) {
        const existingMembership = memberships[membershipIndex]
        memberships[membershipIndex] = {
          ...existingMembership,
          network_codes: [...new Set([...existingMembership.network_codes, 'aftu'])],
          line_codes: [...new Set([...existingMembership.line_codes, lineCode])],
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
          line_codes: [lineCode],
          direction_codes: [directionLabel],
          has_geolocation: false,
          interchange_status: 'unverified',
          physical_interchange_verified: false,
        })
      }
    })

    // The 9-minute headway is project-reported, not an independently verified
    // operator timetable. Keep it visible only as a candidate service pattern.
    if (sheet.line === '58' && sheet.sourceStatus === 'project-validated-return') {
      const patternId = `${LOCAL_SOURCE_PREFIX}-headway-58-${sheet.side}`
      if (!servicePatterns.some(pattern => pattern.id === patternId)) {
        servicePatterns.push({
          id: patternId,
          direction_id: directionId,
          pattern_type: 'reported_headway',
          period_label: 'Fréquence rapportée par le projet · non vérifiée indépendamment',
          headway_minutes: 9,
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
