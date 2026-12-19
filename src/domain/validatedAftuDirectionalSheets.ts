/**
 * Séquences directionnelles AFTU déjà validées, lues depuis les fiches
 * conservées dans `src/data/aftu-*-directions.json`.
 *
 * Ce module ne crée aucune donnée : il ne fait qu'admettre, sous les mêmes
 * règles que `passengerLineSheets.ts`, les fiches dont les deux sens sont
 * complets et validés par le responsable du projet. Le catalogue
 * (`mobility-lines.json`) reste la référence des numéros et des terminus ;
 * les fiches directionnelles restent la seule référence de l'ordre des
 * libellés. Le copilote et les fiches voyageurs lisent donc la même source,
 * sans qu'aucun des deux n'en recopie le contenu.
 */
import line58 from '../data/aftu-58-directions.json'

interface DirectionFile {
  network: string
  code: string
  sourceStatus?: string
  sourceLabel?: string
  validatedByProjectOwner?: boolean
  directions?: Partial<Record<Side, { waypoints: string[] }>>
}

export type Side = 'outbound' | 'inbound'

export interface ValidatedDirectionalSheet {
  network: 'aftu'
  line: string
  side: Side
  variant?: { origin: string; destination: string; validatedAt: string }
  /** Libellés ordonnés ; les occurrences répétées sont conservées. */
  labels: readonly string[]
  sourceStatus: string
  /** Fiche de transcription lisible, jamais une page d'accueil opérateur. */
  url: string
}

/** Lien vers la transcription réelle du dépôt, pas une page d'accueil opérateur. */
export const DIRECTIONAL_TRANSCRIPTION_BASE = 'https://github.com/aydiarra-star/dkrBus-apps/blob/e6240379239c4dc4750520930974ca38f151f0b7/src/'

/** Nombre d'occurrences validées par sens pour chaque fiche admise. */
const REVIEWED_COUNTS: Readonly<Record<string, readonly [number, number]>> = {
  '83': [93, 90],
  '84': [73, 73],
  '88': [78, 81],
  '89': [55, 53],
  '90': [82, 82],
  '91': [70, 70],
}

const files = import.meta.glob<DirectionFile>(['../data/aftu-*-directions.json', '../data/aftu-66-return.json'], {
  eager: true,
  import: 'default',
})

/** Une fiche est admise si ses deux sens ont exactement les occurrences validées. */
function isAdmitted(file: DirectionFile): boolean {
  const counts = REVIEWED_COUNTS[file.code]
  const outbound = file.directions?.outbound?.waypoints
  const inbound = file.directions?.inbound?.waypoints
  if (!counts || outbound?.length !== counts[0] || inbound?.length !== counts[1]) return false
  return Boolean(
    file.validatedByProjectOwner
    || (file.code === '90' && file.sourceStatus === 'user-validated-directional-sequences')
    || (file.code === '84' && file.sourceStatus === 'user-provided-cetud-reference'),
  )
}

/** La variante SAHM → COMICO est distincte des deux sens Fass Mbao ↔ Gueule Tapée. */
const back = line58.projectValidatedDirections.inbound
export const reviewedAftu58Return = line58.code === '58' && line58.network === 'aftu'
  && back.validatedAt === '2026-12-08'
  && back.origin === 'SAHM / Gueule Tapée'
  && back.destination === 'COMICO Yeumbeul / Terminus 43'
  && back.waypoints.length === 49
  && back.waypoints[0] === 'Sham Terminus 38 45 58'
  && back.waypoints.at(-1) === 'Terminus 43 Yeumbeul Nord'
  ? back : null

/** Séquence SAHM → COMICO validée par le projet, conservée sans attribution de numéro. */
export interface ProjectValidatedAftuSequence {
  network: 'aftu'
  routeKey: 'sahm-comico-number-unresolved'
  origin: string
  destination: string
  validatedAt: string
  labels: readonly string[]
  sourceStatus: 'project-validated-sequence-number-unresolved'
  sourceFile: 'aftu-58-directions.json'
  reportedHeadwayMinutes: 9
  url: string
}

export const PROJECT_VALIDATED_SAHM_COMICO_SEQUENCE: ProjectValidatedAftuSequence | null = reviewedAftu58Return
  ? {
    network: 'aftu',
    routeKey: 'sahm-comico-number-unresolved',
    origin: back.origin,
    destination: back.destination,
    validatedAt: back.validatedAt,
    labels: back.waypoints,
    sourceStatus: 'project-validated-sequence-number-unresolved',
    sourceFile: 'aftu-58-directions.json',
    reportedHeadwayMinutes: 9,
    url: `${DIRECTIONAL_TRANSCRIPTION_BASE}data/aftu-58-directions.json`,
  }
  : null

export function excludedAftuSheet(file: DirectionFile): boolean {
  return file.network !== 'aftu' || file.code.endsWith('-unverified')
    || file.sourceStatus === 'unverified-terminal-crosswalk'
    || file.sourceStatus === 'quarantined-unverified-secondary-sheets'
}

const reviewedPairs: ValidatedDirectionalSheet[] = [
  ...Object.values(files)
    .filter((file) => !excludedAftuSheet(file) && isAdmitted(file))
    .flatMap((file) => (['outbound', 'inbound'] as const).map((side) => ({
      network: 'aftu' as const,
      line: file.code,
      side,
      labels: [...file.directions![side]!.waypoints] as readonly string[],
      sourceStatus: file.sourceStatus ?? 'unspecified',
      url: `${DIRECTIONAL_TRANSCRIPTION_BASE}data/aftu-${file.code}-directions.json`,
    }))),
  // Preserve the project-validated 49-stop variant for audits and the board,
  // but keep its explicit corridor identity so it cannot be wired to the
  // catalogue's opposite COMICO → SAHM direction or copied into passenger sheets.
  ...(reviewedAftu58Return ? [{
    network: 'aftu' as const,
    line: '58',
    side: 'inbound' as const,
    variant: {
      origin: reviewedAftu58Return.origin,
      destination: reviewedAftu58Return.destination,
      validatedAt: reviewedAftu58Return.validatedAt,
    },
    labels: [...reviewedAftu58Return.waypoints] as readonly string[],
    sourceStatus: 'project-validated-sequence-number-unresolved',
    url: `${DIRECTIONAL_TRANSCRIPTION_BASE}data/aftu-58-directions.json`,
  }] : []),
]

export const VALIDATED_AFTU_DIRECTIONAL_SHEETS: readonly ValidatedDirectionalSheet[] = reviewedPairs

/** Libellé de provenance commun aux fiches voyageurs et au copilote. */
export const DIRECTIONAL_SHEET_SOURCE_LABEL =
  'Transcription fournie au projet · ordre des libellés, passage non confirmé'

/** Séquence admise d'une ligne pour un sens donné, ou null. */
export function validatedDirectionalSheet(line: string, side: Side): ValidatedDirectionalSheet | null {
  return VALIDATED_AFTU_DIRECTIONAL_SHEETS.find((sheet) => sheet.line === line && sheet.side === side) ?? null
}

/** Les deux sens d'une ligne, tels qu'admis (aucun n'est déduit de l'autre). */
export function validatedDirectionalSheetsFor(line: string): {
  outbound: ValidatedDirectionalSheet | null
  inbound: ValidatedDirectionalSheet | null
} {
  return { outbound: validatedDirectionalSheet(line, 'outbound'), inbound: validatedDirectionalSheet(line, 'inbound') }
}
