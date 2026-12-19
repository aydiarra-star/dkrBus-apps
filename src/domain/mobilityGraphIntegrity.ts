type Row = Record<string, unknown>

function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasUniqueIds(rows: unknown, key = 'id'): rows is Row[] {
  if (!Array.isArray(rows)) return false
  const seen = new Set<string>()
  for (const row of rows) {
    if (!isRow(row) || typeof row[key] !== 'string' || row[key] === '' || seen.has(row[key] as string)) return false
    seen.add(row[key] as string)
  }
  return true
}

/**
 * Vérifie les relations internes d'un instantané avant toute fusion/cache.
 * Cette validation ne certifie ni les données publiées ni les correspondances :
 * elle empêche seulement les références orphelines et identifiants ambigus.
 */
export function hasValidMobilityGraphRelations(value: unknown): boolean {
  if (!isRow(value)) return false
  const collections = [
    value.networks,
    value.lines,
    value.directions,
    value.ordered_line_stops,
    value.reference_stops,
    value.service_patterns,
    value.transfers,
    value.mobility_sources,
  ]
  if (!collections.every((rows) => hasUniqueIds(rows))) return false

  const networks = value.networks as Row[]
  const lines = value.lines as Row[]
  const directions = value.directions as Row[]
  const orderedStops = value.ordered_line_stops as Row[]
  const referenceStops = value.reference_stops as Row[]
  const patterns = value.service_patterns as Row[]
  const transfers = value.transfers as Row[]
  const sources = value.mobility_sources as Row[]
  const memberships = value.stop_network_memberships

  const networkIds = new Set(networks.map((row) => row.id as string))
  const lineIds = new Set(lines.map((row) => row.id as string))
  const directionIds = new Set(directions.map((row) => row.id as string))
  const stopIds = new Set(referenceStops.map((row) => row.id as string))
  const sourceIds = new Set(sources.map((row) => row.id as string))

  // A network code must identify exactly one network in this snapshot.
  const networkCodes = new Set<string>()
  for (const network of networks) {
    if (typeof network.code !== 'string' || networkCodes.has(network.code)) return false
    networkCodes.add(network.code)
  }

  for (const line of lines) {
    if (typeof line.network_id !== 'string' || !networkIds.has(line.network_id)) return false
    if (line.source_id !== undefined && line.source_id !== null
      && (typeof line.source_id !== 'string' || !sourceIds.has(line.source_id))) return false
  }

  for (const direction of directions) {
    if (typeof direction.line_id !== 'string' || !lineIds.has(direction.line_id)) return false
  }

  for (const stop of orderedStops) {
    if (typeof stop.direction_id !== 'string' || !directionIds.has(stop.direction_id)) return false
    if (typeof stop.stop_id !== 'string' || stop.stop_id === '') return false
    if (!Number.isInteger(stop.stop_sequence) || (stop.stop_sequence as number) < 1) return false
    // Nested payload identity mismatches are quarantined at direction level by documentaryGraph;
    // the stable stop_id relation remains available for partial candidate discovery.
  }

  for (const pattern of patterns) {
    if (typeof pattern.direction_id !== 'string' || !directionIds.has(pattern.direction_id)) return false
  }

  for (const transfer of transfers) {
    if (typeof transfer.from_stop_id !== 'string' || transfer.from_stop_id === '') return false
    if (typeof transfer.to_stop_id !== 'string' || transfer.to_stop_id === '') return false
    if (transfer.from_stop_id === transfer.to_stop_id) return false
    if (!stopIds.has(transfer.from_stop_id) || !stopIds.has(transfer.to_stop_id)) return false
    // Preserve known-stop transfers as untrusted candidates; consumers resolve labels by canonical stop ID.
  }

  if (!Array.isArray(memberships)) return false
  const referenceStopById = new Map(referenceStops.map((stop) => [stop.id as string, stop]))
  const membershipStopIds = new Set<string>()
  for (const membership of memberships) {
    if (!isRow(membership) || typeof membership.stop_id !== 'string'
      || !stopIds.has(membership.stop_id) || membershipStopIds.has(membership.stop_id)) return false
    const referenceStop = referenceStopById.get(membership.stop_id)
    // Validate each source membership before mergeGraphs can hide a later conflict.
    if (membership.canonical_name != null && referenceStop?.canonical_name && membership.canonical_name !== referenceStop.canonical_name) return false
    membershipStopIds.add(membership.stop_id)
  }

  return true
}


/**
 * Plusieurs réponses réseau peuvent partager des références globales.
 * Un même identifiant est acceptable uniquement si son enregistrement est
 * identique dans chaque snapshot ; une collision contradictoire est refusée.
 */
export function hasCompatibleMobilityGraphOverlaps(graphs: unknown[]): boolean {
  const collections = [
    'networks',
    'lines',
    'directions',
    'ordered_line_stops',
    'reference_stops',
    'service_patterns',
    'transfers',
    'mobility_sources',
  ] as const

  for (const collection of collections) {
    const seen = new Map<string, string>()
    for (const graph of graphs) {
      if (!isRow(graph) || !Array.isArray(graph[collection])) return false
      for (const row of graph[collection] as unknown[]) {
        if (!isRow(row) || typeof row.id !== 'string' || row.id === '') return false
        const signature = JSON.stringify(row)
        const previous = seen.get(row.id)
        if (previous !== undefined && previous !== signature) return false
        seen.set(row.id, signature)
      }
    }
  }

  // Membership rows are keyed by stable stop ID rather than their own ID.
  // Check their canonical identity before mergeGraphs can retain only the first copy.
  const membershipNames = new Map<string, string | null>()
  for (const graph of graphs) {
    if (!isRow(graph) || !Array.isArray(graph.stop_network_memberships)) return false
    for (const membership of graph.stop_network_memberships as unknown[]) {
      if (!isRow(membership) || typeof membership.stop_id !== 'string') return false
      const name = typeof membership.canonical_name === 'string' ? membership.canonical_name : null
      const previous = membershipNames.get(membership.stop_id)
      if (previous !== undefined && previous !== name) return false
      membershipNames.set(membership.stop_id, name)
    }
  }

  return true
}


/** Vérifie les codes agrégés des appartenances après fusion des cinq réseaux. */
export function hasValidMergedMobilityMemberships(graph: unknown): boolean {
  if (!isRow(graph)) return false
  const networks = graph.networks
  const lines = graph.lines
  const directions = graph.directions
  const stops = graph.reference_stops
  const memberships = graph.stop_network_memberships
  if (![networks, lines, directions, stops, memberships].every(Array.isArray)) return false

  const networkCodes = new Set((networks as Row[]).map((row) => row.code).filter((code): code is string => typeof code === 'string'))
  const networkById = new Map((networks as Row[]).map((row) => [row.id as string, row.code as string]))
  const lineCodes = new Set((lines as Row[]).flatMap((row) => {
    if (typeof row.code !== 'string') return []
    const networkCode = typeof row.network_id === 'string' ? networkById.get(row.network_id) : undefined
    // The knowledge endpoint emits qualified values such as "DDD 11".
    // Accept raw line codes too for older cached snapshots.
    return networkCode ? [row.code, `${networkCode.toUpperCase()} ${row.code}`] : [row.code]
  }))
  const directionCodes = new Set((directions as Row[]).map((row) => row.direction_code).filter((code): code is string => typeof code === 'string'))
  const stopById = new Map((stops as Row[]).map((row) => [row.id as string, row]))

  for (const membership of memberships as unknown[]) {
    if (!isRow(membership) || typeof membership.stop_id !== 'string') return false
    const stop = stopById.get(membership.stop_id)
    if (!stop) return false
    if (membership.canonical_name != null && stop.canonical_name && membership.canonical_name !== stop.canonical_name) return false
    if (typeof membership.has_geolocation !== 'boolean'
      || typeof membership.physical_interchange_verified !== 'boolean'
      || typeof membership.interchange_status !== 'string') return false
    if (!Array.isArray(membership.network_codes) || !membership.network_codes.every((code) => typeof code === 'string' && networkCodes.has(code))) return false
    if (!Array.isArray(membership.line_codes) || !membership.line_codes.every((code) => typeof code === 'string' && lineCodes.has(code))) return false
    if (!Array.isArray(membership.direction_codes) || !membership.direction_codes.every((code) => typeof code === 'string' && directionCodes.has(code))) return false
  }

  return true
}
