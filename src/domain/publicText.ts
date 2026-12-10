/**
 * Texte destiné à l'interface voyageur : aucune source documentaire, citation,
 * note de recherche ni lien externe ne doit y apparaître (règle de la section 12
 * du chantier Dakar Bus).
 *
 * Les générateurs de réponses (`assistant.ts`, `mobilityKnowledge.ts`,
 * `fares.ts`, `referential.ts`, `routing/answers.ts`) conservent leur provenance
 * complète : c'est elle qui reste traçable dans les fichiers internes et les
 * documents techniques. Mais le texte qui atteint l'écran — bulle du copilote,
 * résumé de recherche, lecture audio — est nettoyé ici, en un seul endroit.
 *
 * Le nettoyage est volontairement conservateur :
 * - il ne retire que des segments identifiables comme provenance (URL,
 *   « Source : … », « Fiche opérateur : … », date de consultation, renvoi
 *   interne vers les sources) ;
 * - il conserve toute la substance voyageur (heures, arrêts, lignes, tarifs,
 *   réserves de service) ;
 * - il est idempotent.
 *
 * Piège évité : « de référence : » est une formule voyageur courante
 * (« ticket aller simple de référence : 500 F »). Seuls le mot « source » et
 * quelques libellés de provenance explicites déclenchent une coupe.
 */

/** URL complète ; `lastIndex` est réinitialisé par `replace`. */
const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s<>"')]+/gi
/** Même détection sans état, pour un simple test. */
const HAS_URL = /(?:https?:\/\/|www\.)\S/i

/** Libellés qui introduisent une provenance, jamais un contenu voyageur. */
const SOURCE_LABEL =
  /(?:^|\s)(?:sources?(?:\s+de\s+la\s+r[ée]f[ée]rence)?|r[ée]f[ée]rences?\s+documentaires?|fiches?\s+op[ée]rateur|provenance)\s*:/i

/** Renvoi interne : la provenance existe mais n'est pas affichée. */
const SOURCE_REFERRAL =
  /(?:les\s+)?sources?(?:\s+et\s+les?\s+dates?[^.\n]*?)?\s+(?:sont\s+)?(?:dans|internes?|restent\s+internes)/i

/** Date de consultation / statut de vérification d'une référence. */
const CONSULTATION_TAIL =
  /(?:^|[\s.;·])(?:consult[ée]e?s?\s+le|v[ée]rifi[ée]e?s?\s+le|v[ée]rification\s+en\s+ligne|date\s+de\s+publication)[^.\n]*/i

/** Vocabulaire de provenance : une phrase qui n'a que lui n'informe pas. */
const PROVENANCE_VOCABULARY =
  /r[ée]f[ée]rence\s+documentaire|suivi\s+en\s+direct|consult[ée]e?s?\s+le|v[ée]rifi[ée]e?s?\s+le|date\s+de\s+publication|publication\s+du|pr[ée]sente\s+dans\s+le\s+d[ée]p[ôo]t|v[ée]rification\s+en\s+ligne|date\s+de\s+consultation/i

/** Une heure de service (« 05:35 », « 06h30 ») prouve un contenu voyageur. */
const CLOCK_TIME = /\b\d{1,2}\s*[:hH]\s*\d{2}\b/

function stripUrls(text: string): string {
  return text.replace(URL_PATTERN, '')
}

/** Découpe en phrases sans perdre la ponctuation. */
function sentencesOf(text: string): string[] {
  return text.match(/[^.;]+[.;]?/g) ?? [text]
}

function isProvenanceSegment(segment: string): boolean {
  const trimmed = segment.replace(/^[\s.;:·,—-]+|[\s.;:·,—-]+$/g, '')
  if (!trimmed) return true
  if (CLOCK_TIME.test(trimmed)) return false
  return (
    SOURCE_LABEL.test(trimmed) ||
    PROVENANCE_VOCABULARY.test(trimmed) ||
    CONSULTATION_TAIL.test(trimmed) ||
    SOURCE_REFERRAL.test(trimmed)
  )
}

/**
 * Coupe la provenance inline d'une ligne en gardant ce qui précède et toute
 * réserve voyageur qui suit (« Une fréquence seule ne permet pas de déduire un
 * départ imminent. »).
 */
function stripInlineProvenance(line: string): string {
  const match = SOURCE_LABEL.exec(line)
  if (!match || match.index === undefined) return line
  const head = line.slice(0, match.index).replace(/[\s;·,—-]+$/, '')
  const tail = line.slice(match.index)

  const segments = sentencesOf(tail)
  const kept: string[] = []
  // Le libellé et sa valeur occupent toujours le premier segment : on le retire,
  // puis on continue tant que les segments suivants ne sont que de la provenance.
  for (let index = 1; index < segments.length; index += 1) {
    const segment = segments[index]
    if (isProvenanceSegment(segment)) continue
    kept.push(segment.trim())
  }
  const remainder = kept.join(' ').replace(/^[\s.;:·,—-]+/, '').trim()
  return remainder ? `${head}${head ? ' ' : ''}${remainder}` : head
}

/** Retire les phrases qui ne portent que la provenance. */
function dropProvenanceSentences(line: string): string {
  const kept = sentencesOf(line).filter((segment) => !isProvenanceSegment(segment))
  return kept.join('').trim()
}

function tidy(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+$/g, '').replace(/^\s*[;·,]\s*/, '').trim())
    .filter((line) => line.length > 0)
    .join('\n')
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]+([.,])/g, '$1')
    .replace(/([.,;:])\1+/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Version voyageur d'un texte de réponse : sans URL, sans « Source : … », sans
 * date de consultation ni renvoi externe. La substance reste intacte.
 */
export function publicPassengerText(text: string): string {
  if (!text) return ''
  // Les URL d'abord : une phrase ne doit jamais être découpée au milieu d'un
  // domaine (« www.sunubrt.sn »).
  const withoutUrls = stripUrls(text)
  const cleaned = withoutUrls
    .split('\n')
    .map((line) => stripInlineProvenance(line))
    .map((line) => dropProvenanceSentences(line))
    .join('\n')
  return tidy(cleaned)
}

/** Un texte contient-il encore une URL ou une mention de source affichable ? */
export function exposesExternalSource(text: string): boolean {
  if (!text) return false
  return HAS_URL.test(text) || SOURCE_LABEL.test(text)
}
