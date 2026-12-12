import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalogSource = fs.readFileSync(path.join(root, 'src/domain/publicBusLineCatalog.ts'), 'utf8')
const mobility = JSON.parse(fs.readFileSync(path.join(root, 'src/data/mobility-lines.json'), 'utf8'))
const tataDetailed = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tata-lines.json'), 'utf8'))

function catalog(name, network, officialRef, sectionEnd) {
  const start = catalogSource.indexOf(`export const ${name}`)
  if (start < 0) throw new Error(`Catalogue introuvable: ${name}`)
  const end = catalogSource.indexOf(sectionEnd, start)
  if (end < 0) throw new Error(`Fin du catalogue introuvable: ${name}`)
  const section = catalogSource.slice(start, end)
  const rows = [...section.matchAll(/\['([^']+)','([^']*)','([^']*)'\]/g)]
  return rows.map(([, code, origin, destination]) => ({ network, code, origin, destination, officialRef }))
}

const catalogs = [
  ...catalog('AFTU_PUBLIC_LINE_CATALOG', 'AFTU', 'https://aftu-senegal.org/infos-pratiques/', 'export const DDD_PUBLIC_LINE_CATALOG'),
  ...catalog('DDD_PUBLIC_LINE_CATALOG', 'DDD', 'https://demdikk.sn/info-voyageurs/', 'const tataSource'),
  ...catalog('TATA_PUBLIC_LINE_CATALOG', 'TATA', 'https://momove.app/guide', 'export const AFTU_DETAILED_PUBLIC_LINES'),
]

const transitRunRefs = new Map([
  ['AFTU|24', 'https://transitrun.com/fr/public-transit-line_24_226920'],
  ['AFTU|38', 'https://transitrun.com/fr/public-transit-line_38_226932'],
  ['AFTU|41', 'https://transitrun.com/fr/public-transit-line_41_226929'],
  ['AFTU|42', 'https://transitrun.com/fr/public-transit-line_42_226925'],
  ['AFTU|47', 'https://transitrun.com/fr/public-transit-line_47_226915'],
  ['AFTU|52', 'https://transitrun.com/fr/public-transit-line_52_226941'],
  ['AFTU|69', 'https://transitrun.com/fr/public-transit-line_69_226970'],
  ['AFTU|30', 'https://transitrun.com/fr/public-transit-line_30_226918'],
  ['AFTU|57', 'https://transitrun.com/fr/public-transit-line_57_226964'],
  ['AFTU|58', 'https://transitrun.com/fr/public-transit-line_58_226947'],
  ['AFTU|64', 'https://transitrun.com/fr/public-transit-line_64_226962'],
  ['DDD|217', 'https://transitrun.com/fr/public-transit-line_217_226897'],
  ['DDD|218', 'https://transitrun.com/fr/public-transit-line_218_226896'],
  ['DDD|219', 'https://transitrun.com/fr/public-transit-line_219_226868'],
  ['DDD|228', 'https://transitrun.com/fr/public-transit-line_228_226894'],
  ['DDD|233', 'https://transitrun.com/fr/public-transit-line_233_226860'],
])

const directionByLine = new Map()
for (const file of fs.readdirSync(path.join(root, 'src/data'))) {
  if (!/^aftu-\d+(?:-[a-z]+)?-directions\.json$/.test(file)) continue
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data', file), 'utf8'))
  if (data.network !== 'aftu' || !data.code) continue
  directionByLine.set(`AFTU|${data.code}`, { data, file })
}
const mobilityByLine = new Map(mobility.map((line) => [`${line.network.toUpperCase()}|${line.code}`, line]))
const tataByLine = new Map(tataDetailed.map((line) => [`TATA|${line.code}`, line]))
const weeklyFiles = fs.readdirSync(path.join(root, 'src/data/weekly-cells'))
const weeklyDirections = new Map()
for (const file of weeklyFiles) {
  const match = file.match(/^(aftu|ddd)-(\d+[a-z]?)-(inbound|outbound)\.json$/i)
  if (match) {
    const key = `${match[1].toUpperCase()}|${match[2].toUpperCase()}`
    const directions = weeklyDirections.get(key) ?? new Set()
    directions.add(match[3].toLowerCase())
    weeklyDirections.set(key, directions)
  }
}

const csvEscape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
const sensitiveNotes = new Map([
  ['AFTU|58', 'Divergence conservée: catalogue local/Moovit = Fass Mbao–Gueule Taupée (séquences candidates 39/43); PR #333/#334 non fusionnées documentent une liste utilisateur validée de 49 arrêts SAHM/Gueule Tapée→COMICO Yeumbeul/Terminus 43, tandis que l’autre sens reste partiel. Ne pas remplacer ni fusionner les sources.'],
  ['AFTU|87', 'Divergence de terminus: index AFTU = Bambilor–Mosquée Massalikou Djinane; fiche transmise = terminus Maristes (68/71 occurrences). L’ancienne publication signale un changement sans séquence exploitable. Ne pas réactiver ni substituer le corridor sans corroboration institutionnelle.'],
  ['AFTU|89', 'Divergence de terminus conservée: index AFTU = Bargny–Croisement Niague (Cité SICAP); séquences utilisateur validées = Terminus 89 ↔ Bargny/Gare TER. L’équivalence de Terminus 89 et Croisement Niague reste non prouvée; ne pas harmoniser.'],
])
const rows = catalogs.map((line) => {
  const key = `${line.network}|${line.code.toUpperCase()}`
  const local = mobilityByLine.get(key) ?? tataByLine.get(key)
  const direction = directionByLine.get(key)?.data
  const waypoints = direction?.waypoints ?? direction?.directions?.outbound?.waypoints ?? local?.waypoints ?? []
  const inbound = direction?.inboundWaypoints ?? direction?.directions?.inbound?.waypoints ?? []
  const hasOut = waypoints.length > 0
  const hasIn = inbound.length > 0
  const ownerValidated = Boolean(direction?.validatedByProjectOwner)
    || /user-validated|owner-validated/i.test(direction?.sourceStatus ?? '')
  const stopValidation = ownerValidated
    ? 'Validé par le responsable du projet; validation opérateur distincte et non établie ici'
    : 'Non validé/corroboré dans cette passe'
  const scheduleSides = direction
    ? Number(Boolean(direction.outboundSchedule)) + Number(Boolean(direction.inboundSchedule))
    : 0
  const weekly = weeklyDirections.get(key) ?? new Set()
  const weeklyOut = weekly.has('outbound')
  const weeklyIn = weekly.has('inbound')
  const timetable = scheduleSides || weekly.size
  const sourceConflict = sensitiveNotes.has(key)
    || /diverg|contrad|incompatib|à confirmer|conflict|désaccord|non concord/i.test(`${local?.note ?? ''} ${direction?.note ?? ''}`)
  let status
  if (sourceConflict) status = 'CONTRADICTOIRE'
  else if (hasOut && hasIn && timetable) status = 'À CORROBORER'
  else if (hasOut || hasIn || timetable) status = 'PARTIEL'
  else status = 'BLOQUÉ'

  const countText = (exists, count) => exists ? `${count} occurrence(s) dans une séquence distincte` : '0 confirmé'
  let frequency = 'Non établie pour cette ligne dans les références auditées'
  let amplitude = 'Non établie pour cette ligne dans les références auditées'
  const scheduleNotes = []
  for (const [side, schedule] of [['aller', direction?.outboundSchedule], ['retour', direction?.inboundSchedule]]) {
    if (!schedule) continue
    const parts = []
    for (const [day, value] of Object.entries(schedule)) {
      if (['sourceUrl', 'sourceLabel', 'line'].includes(day) || !value || typeof value !== 'object') continue
      const description = [value.firstDeparture, value.lastDeparture, value.frequencyMinutes, value.headwayMinutes]
        .filter((x) => x !== undefined).join('/')
      if (description) parts.push(`${day}:${description}`)
    }
    if (parts.length) scheduleNotes.push(`${side} ${parts.join('; ')}`)
  }
  if (scheduleNotes.length) {
    frequency = `Profil horaire interne non certifié: ${scheduleNotes.join(' | ')}`
    amplitude = 'Bornes/horaires seulement si présentes dans le profil interne; source à vérifier'
  } else if (weekly.size) {
    frequency = 'Profil(s) hebdomadaire(s) présent(s), provenance et corridor à vérifier'
    amplitude = 'Profil(s) hebdomadaire(s) présent(s), non qualifié(s) comme horaires actuels'
  }
  if (key === 'DDD|233') {
    frequency = 'Lun–ven 15 min; samedi 20 min; dimanche 25 min (propriétaire confirmé le 2026-12-10, cadence de ligne dans les deux sens; pas une grille officielle par arrêt)'
    amplitude = 'Aller et retour: lun–ven 07:00–21:00; samedi 07:30–20:50; dimanche 08:00–20:55 (cadence de ligne confirmée par le propriétaire, pas horaires de passage)'
  }
  const officialRef = line.network === 'TATA' ? `${line.officialRef} (catalogue de référence, non source opérateur)` : line.officialRef
  const divergence = [local?.note, direction?.note, sensitiveNotes.get(key)].filter(Boolean).join(' | ')
  const solution = status === 'CONTRADICTOIRE'
    ? 'Arbitrer le corridor/terminus avec l\'opérateur; ne pas publier les séquences ni horaires conflictuels.'
    : !hasOut && !hasIn
      ? 'Obtenir une fiche de ligne à arrêts ordonnés pour chaque sens, puis une grille horaire opérateur ou un export vérifiable; aucune reconstruction par inversion.'
      : !(hasOut && hasIn)
        ? 'Obtenir la séquence indépendante du sens manquant et une grille de départs/passages; la fréquence seule ne suffit pas.'
        : 'Recouper chaque séquence et chaque profil avec une référence officielle courante et la fiche TransitRun exacte; conserver hors catalogue validé jusque-là.'
  const lineRef = local?.detailSourceUrl || local?.sourceUrl || (line.network === 'TATA' ? 'https://momove.app/guide' : line.officialRef)
  const transitRef = transitRunRefs.get(key) ?? ''
  return {
    operator: line.network,
    line: line.code,
    outboundTerminus: line.origin,
    returnTerminus: line.destination,
    outboundStopCount: countText(hasOut, waypoints.length),
    returnStopCount: countText(hasIn, inbound.length),
    outboundStopsConfirmed: hasOut ? stopValidation : 'Non',
    returnStopsConfirmed: hasIn ? stopValidation : 'Non',
    outboundTimetable: scheduleSides > 0 && direction?.outboundSchedule ? 'Profil interne présent, à recouper' : weeklyOut ? 'Profil historique/interne candidat, non certifié' : key === 'DDD|233' ? 'Cadence de ligne seulement; aucune grille de passage certifiée' : 'Aucune preuve exploitable dans le catalogue',
    returnTimetable: scheduleSides > 1 && direction?.inboundSchedule ? 'Profil interne présent, à recouper' : weeklyIn ? 'Profil historique/interne candidat, non certifié' : key === 'DDD|233' ? 'Cadence de ligne seulement; aucune grille de passage certifiée' : 'Aucune preuve exploitable dans le catalogue',
    frequency,
    amplitude,
    officialReference: officialRef,
    transitRunReference: transitRef || 'Fiche non identifiée dans les références conservées au dépôt; recherche à faire',
    divergences: divergence || 'Aucune divergence explicitement annotée dans les métadonnées locales; vérification externe requise',
    proposedSolution: solution,
    validationLevel: status,
    localDetailReference: lineRef,
    localCandidateNote: `Waypoints: ${hasOut ? waypoints.length : 0} aller-candidats; ${hasIn ? inbound.length : 0} retour-candidats. Horaires structurés: ${scheduleSides}/2 sens; fichier hebdomadaire: ${weekly.size ? [...weekly].join('+') : 'non'}. Aucun sens n'est déduit par inversion.`,
  }
})

// External sources opened on 2026-12-11. Keep this overlay in the inventory
// builder so regeneration cannot erase the audited evidence or its caveats.
const externalFindings = new Map([
  ['DDD|217', ['https://transitrun.com/fr/public-transit-line_217_226897', 'Rufisque → Stade Municipal; 126 arrêts affichés; lun–ven 05:45–19:30/25 min, sam. 06:30–20:00/20 min, dim. 07:00–20:00/25 min.', true]],
  ['DDD|218', ['https://transitrun.com/fr/public-transit-line_218_226896', 'Rufisque → Aéroport; 69 arrêts affichés; lun–ven 05:45–19:30/25 min, sam. 06:30–20:00/20 min, dimanche « Pas Opérationnel ».', true]],
  ['DDD|219', ['https://transitrun.com/fr/public-transit-line_219_226868', 'Stade Municipal → Gare Routière Daroukhane; 80 arrêts affichés; lun–ven 06:40–20:40/20 min, sam. 07:00–19:55/25 min, dim. 08:30–20:10/25 min.', true]],
  ['DDD|228', ['https://transitrun.com/fr/public-transit-line_228_226894', 'Toubab Dialaw → Terminus Rufisque; 53 arrêts affichés; lun–ven 05:50–20:30/12 min, sam. 06:00–20:30/15 min, dim. 07:30–21:00/20 min.', true]],
  ['AFTU|30', ['https://transitrun.com/fr/public-transit-line_30_226918', '« Arrêt De Bus » → Gare de Colobane; 77 arrêts affichés; lun–ven 05:15–21:51/12 min, week-end 05:30–22:30/30 min.', false]],
  ['AFTU|41', ['https://transitrun.com/fr/public-transit-line_41_226929', 'Avenue Petersen → « Arrêt De Bus »; 60 arrêts affichés; lun–ven 05:30–22:47/17 min, week-end 05:50–22:38/28 min.', false]],
  ['AFTU|57', ['https://transitrun.com/fr/public-transit-line_57_226964', 'Terminus 57 → Route des Niayes / Av. Abdel Aziz; 56 arrêts affichés; lun–ven 04:40–21:00/10 min, week-end 05:10–20:55/15 min.', true]],
  ['AFTU|58', ['https://transitrun.com/fr/public-transit-line_58_226947', '« Arrêt De Bus » → Bvar. Tapée / Rue 18; 39 arrêts affichés; lun–ven 04:30–21:54/12 min, week-end 05:00–21:48/18 min.', false]],
  ['AFTU|64', ['https://transitrun.com/fr/public-transit-line_64_226962', 'Espi → « Arrêt De Bus »; 61 arrêts affichés; lun–ven 04:20–21:50/15 min, week-end 04:30–21:50/20 min.', true]],
])
for (const row of rows) {
  const finding = externalFindings.get(`${row.operator}|${row.line}`)
  if (!finding) continue
  const [url, detail, corridorConflict] = finding
  row.transitRunReference = url
  row.outboundTimetable = 'TransitRun consulté le 2026-12-11 : première/dernière course et fréquence seulement; aucune grille de passages par arrêt; source secondaire.'
  row.frequency = `${detail} (valeur secondaire TransitRun, non corroborée)`
  row.amplitude = 'Fenêtres de service affichées par TransitRun; elles ne constituent pas des heures de passage par arrêt.'
  row.divergences = `${row.divergences} | TransitRun consulté le 2026-12-11 (source secondaire, une seule séquence apparente) : ${detail}`
  row.localCandidateNote += ` | Page TransitRun ouverte le 2026-12-11; ${detail} Aucun retour n’en est déduit.`
  const officialCorridors = new Map([
    ['DDD|217', 'DDD Info voyageurs (https://demdikk.sn/info-voyageurs/, ouverte 2026-12-11) : THIAROYE ↔ OUAKAM'],
    ['DDD|218', 'DDD Info voyageurs (https://demdikk.sn/info-voyageurs/, ouverte 2026-12-11) : THIAROYE ↔ AÉROPORT LSS'],
    ['DDD|219', 'DDD Info voyageurs (https://demdikk.sn/info-voyageurs/, ouverte 2026-12-11) : DAROUKHANE ↔ OUAKAM'],
    ['DDD|228', 'DDD Info voyageurs (https://demdikk.sn/info-voyageurs/, ouverte 2026-12-11) : TERMINUS RUFISQUE ↔ YENNE'],
    ['AFTU|57', 'AFTU Infos pratiques (https://aftu-senegal.org/infos-pratiques/, ouverte 2026-12-11) : LIBERTE 6 - RUFISQUE'],
    ['AFTU|58', 'AFTU Infos pratiques (https://aftu-senegal.org/infos-pratiques/, ouverte 2026-12-11) : SAHM - COMICO'],
    ['AFTU|64', 'AFTU Infos pratiques (https://aftu-senegal.org/infos-pratiques/, ouverte 2026-12-11) : GUEDIAWAYE - RUFISQUE'],
  ])
  const official = officialCorridors.get(`${row.operator}|${row.line}`)
  if (official) row.divergences = `${row.divergences} | Corridor affiché par la source institutionnelle : ${official}. Conserver les deux versions sans arbitrage.`
  if (row.operator === 'AFTU' && row.line === '58') {
    row.frequency += ' | Référence utilisateur conservée séparément : fréquence communiquée 9 min, non corroborée par ces pages.'
    row.divergences += ' | Référence utilisateur à préserver : COMICO Yeumbeul ↔ Sham/SAHM (Gueule Tapée), 49 arrêts retour, fréquence communiquée 9 min; non confirmée par les sources web de cette passe.'
  }
  if (corridorConflict) {
    row.validationLevel = 'CONTRADICTOIRE'
    row.proposedSolution = 'Conserver côte à côte les corridors AFTU/DDD et TransitRun; demander confirmation de l’opérateur, les deux séquences et les grilles avant tout arbitrage.'
  }
}

const headers = [
  ['operator', 'Opérateur'], ['line', 'Numéro de ligne'], ['outboundTerminus', 'Terminus aller'], ['returnTerminus', 'Terminus retour'],
  ['outboundStopCount', 'Nombre d’arrêts aller'], ['returnStopCount', 'Nombre d’arrêts retour'], ['outboundStopsConfirmed', 'Arrêts aller confirmés'], ['returnStopsConfirmed', 'Arrêts retour confirmés'],
  ['outboundTimetable', 'Horaires aller disponibles'], ['returnTimetable', 'Horaires retour disponibles'], ['frequency', 'Fréquence'], ['amplitude', 'Amplitude'],
  ['officialReference', 'Référence officielle'], ['transitRunReference', 'Référence TransitRun'], ['divergences', 'Divergences constatées'], ['proposedSolution', 'Solution proposée'], ['validationLevel', 'Niveau de validation'],
  ['localDetailReference', 'Référence détaillée locale'], ['localCandidateNote', 'Note de couverture locale'],
]
const csv = [headers.map(([, label]) => csvEscape(label)).join(','), ...rows.map((row) => headers.map(([key]) => csvEscape(row[key])).join(','))].join('\n') + '\n'
const outPath = path.join(root, 'docs/data-completeness-ddd-aftu-tata-2026-12-11.csv')
fs.writeFileSync(outPath, csv)
const summary = Object.fromEntries(['COMPLET', 'PARTIEL', 'À CORROBORER', 'CONTRADICTOIRE', 'BLOQUÉ'].map((status) => [status, rows.filter((row) => row.validationLevel === status).length]))
console.log(JSON.stringify({ file: path.relative(root, outPath), lines: rows.length, byOperator: Object.fromEntries([...new Set(rows.map((r) => r.operator))].map((op) => [op, rows.filter((r) => r.operator === op).length])), status: summary }, null, 2))
