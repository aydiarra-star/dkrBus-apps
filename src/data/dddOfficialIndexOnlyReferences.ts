/**
 * Références d'index officiel DDD dont la page détaillée ne permet pas
 * d'affecter sans ambiguïté une séquence d'arrêts. Ce registre est informatif :
 * aucune de ces fiches n'est une route voyageurs calculable.
 */
export type DddIndexDetailStatus = 'endpoint_conflict' | 'variant_mapping_unresolved'

export interface DddOfficialIndexOnlyReference {
  line: string
  origin: string
  destination: string
  detailStatus: DddIndexDetailStatus
  detailedPageLine: string
  detailedPageOrigin: string | null
  detailedPageDestination: string | null
  sourceUrl: string
  retrievedOn: '2026-12-03'
  routingEligible: false
  stops: readonly []
  sourceConflict: string
}

const sourceUrl = 'https://demdikk.sn/info-voyageurs/'

const reference = (
  line: string,
  origin: string,
  destination: string,
  detailStatus: DddIndexDetailStatus,
  detailedPageLine: string,
  detailedPageOrigin: string | null,
  detailedPageDestination: string | null,
  sourceConflict: string,
): DddOfficialIndexOnlyReference => ({
  line,
  origin,
  destination,
  detailStatus,
  detailedPageLine,
  detailedPageOrigin,
  detailedPageDestination,
  sourceUrl,
  retrievedOn: '2026-12-03',
  routingEligible: false,
  stops: [],
  sourceConflict,
})

export const DDD_OFFICIAL_INDEX_ONLY_REFERENCES: readonly DddOfficialIndexOnlyReference[] = [
  reference(
    '501', 'Gare de Dakar', 'Palais 2', 'endpoint_conflict',
    '501', 'Palais 2', 'Leclerc',
    'L’index annonce Gare de Dakar ↔ Palais 2 ; la page détaillée annonce Palais 2 ↔ Leclerc. Aucun terminus n’est choisi automatiquement.',
  ),
  reference(
    '502A', 'Colobane', 'UCAD', 'variant_mapping_unresolved',
    '502', null, null,
    'L’index distingue 502A vers UCAD et 502B vers Abass Ndao ; la page détaillée ne publie qu’une boucle générique 502. Aucun arrêt de la boucle n’est attribué à 502A.',
  ),
  reference(
    '502B', 'Colobane', 'Abass Ndao', 'variant_mapping_unresolved',
    '502', null, null,
    'L’index distingue 502A vers UCAD et 502B vers Abass Ndao ; la page détaillée ne publie qu’une boucle générique 502. Aucun arrêt de la boucle n’est attribué à 502B.',
  ),
  reference(
    '503A', 'Colobane', 'Mole 8', 'variant_mapping_unresolved',
    '503', null, null,
    'L’index distingue 503A vers Mole 8 et 503B vers Hydrocarbure ; la page détaillée ne publie qu’une boucle générique 503. Aucun arrêt de la boucle n’est attribué à 503A.',
  ),
  reference(
    '503B', 'Colobane', 'Hydrocarbure', 'variant_mapping_unresolved',
    '503', null, null,
    'L’index distingue 503A vers Mole 8 et 503B vers Hydrocarbure ; la page détaillée ne publie qu’une boucle générique 503. Aucun arrêt de la boucle n’est attribué à 503B.',
  ),
]

export const getDddOfficialIndexOnlyReference = (line: string) =>
  DDD_OFFICIAL_INDEX_ONLY_REFERENCES.find((item) => item.line === line) ?? null
