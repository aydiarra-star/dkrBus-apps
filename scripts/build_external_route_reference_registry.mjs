import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const reports = [
  'docs/recherche-acceleree-lignes-manquantes-2026-12-10.md',
  'docs/audit-ddd-233-timetable-matrices-2026-12-10.md',
  'docs/audit-horaires-manquants-ddd-aftu-2026-12-06.md',
  'docs/audit-complement-lignes-aftu-31-38-41-46-52-53-56-57-2026-12-06.md',
]
const records = new Map()

function add(url, network, line, date, provenance, proofType) {
  if (!/^https:\/\//.test(url)) return
  const key = `${network}|${line}|${url}`
  const entry = records.get(key) ?? { network, line, url, dates: new Set(), provenance: new Set(), proofTypes: new Set() }
  if (date) entry.dates.add(date)
  if (provenance) entry.provenance.add(provenance)
  if (proofType) entry.proofTypes.add(proofType)
  records.set(key, entry)
}

function inferred(url) {
  const lineMatch = url.match(/(?:dakar-urbain-ligne-|public-transit-line_|(?:line|time|map)-)(\d+[A-Za-z]?)(?:[-_/]|$)/i)
  let network = ''
  if (/demdikk\.sn/i.test(url)) network = 'DDD'
  else if (/aftu-senegal\.org|transitbycity\.com/i.test(url)) network = 'AFTU'
  else if (/transitrun\.com/i.test(url)) network = lineMatch?.[1] === '233' ? 'DDD' : 'AFTU'
  else if (/moovitapp\.com/i.test(url)) {
    const group = url.match(/5996-(\d+)-/)
    network = group?.[1] === '1618037' ? 'DDD' : 'AFTU'
  } else if (/cetud\.sn/i.test(url)) network = /aftu/i.test(url) ? 'AFTU' : 'RÉSEAU'
  else if (/vie-publique\.sn/i.test(url)) network = 'DDD'
  else if (/xibaaru|covoiturage\.sn|momove\.app/i.test(url)) network = 'TATA'
  else network = 'RÉSEAU'
  const line = lineMatch?.[1] ?? ''
  const category = /aftu-senegal\.org|demdikk\.sn|cetud\.sn/i.test(url)
    ? 'Opérateur / institution'
    : /transitrun\.com/i.test(url) ? 'TransitRun'
      : /moovitapp\.com/i.test(url) ? 'Moovit'
        : 'Autre référence citée'
  return { network, line, category }
}

for (const report of reports) {
  if (!fs.existsSync(path.join(root, report))) continue
  const text = fs.readFileSync(path.join(root, report), 'utf8')
  const date = report.match(/(2026-12-\d\d)/)?.[1] ?? ''
  const urls = [...text.matchAll(/https:\/\/[^\s<>"')\]]+/g)].map(([url]) => url.replace(/[.,;:!?]+$/, ''))
  for (const url of urls) {
    const { network, line, category } = inferred(url)
    add(url, network, line, `${date} (audit qui cite la référence; non actualisée le 2026-12-11)`, report, category)
  }
}

// Add line-level URLs and consultation dates already captured in the source catalog.
for (const file of ['src/data/mobility-lines.json', 'src/data/tata-lines.json']) {
  const lines = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
  for (const item of lines) {
    const network = item.network.toUpperCase()
    for (const [url, proof] of [[item.sourceUrl, 'URL de référence du catalogue'], [item.detailSourceUrl, 'URL de fiche détaillée du catalogue']]) {
      if (!url) continue
      add(url, network, item.code, `${item.consultedAt ?? 'date non enregistrée'} (champ consultedAt du catalogue; non actualisée le 2026-12-11)`, file, proof)
    }
  }
}

// Source links used by archived directional schedule profiles. Their presence is
// not permission to bulk-import the source data or evidence of current service.
for (const file of fs.readdirSync(path.join(root, 'src/data/weekly-cells'))) {
  if (!file.endsWith('.json')) continue
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/weekly-cells', file), 'utf8'))
  const family = data.family ?? file.match(/^(aftu|ddd)-/i)?.[1] ?? ''
  const code = data.code ?? file.match(/^(?:aftu|ddd)-(\d+[a-z]?)-/i)?.[1] ?? ''
  const network = family.toUpperCase()
  for (const url of [data.page, data.source]) {
    if (url) add(url, network, code, 'date non portée par le profil; non actualisée le 2026-12-11', `src/data/weekly-cells/${file}`, 'URL source d’un profil horaire conservé')
  }
}
for (const file of fs.readdirSync(path.join(root, 'src/data'))) {
  if (!/^aftu-\d+(?:-[a-z]+)?-directions\.json$/.test(file)) continue
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data', file), 'utf8'))
  for (const key of ['outboundSchedule', 'inboundSchedule']) {
    const url = data[key]?.sourceUrl
    if (url) add(url, 'AFTU', data.code, 'date non portée par le profil; non actualisée le 2026-12-11', `src/data/${file}`, `URL ${key} conservée`)
  }
}

// TransitRun pages explicitly linked in repository research. Keep network identity
// from the line-specific audit references; never join by numeric code alone.
const transitRun = [
  ['AFTU','24','https://transitrun.com/fr/public-transit-line_24_226920'],
  ['AFTU','38','https://transitrun.com/fr/public-transit-line_38_226932'],
  ['AFTU','41','https://transitrun.com/fr/public-transit-line_41_226929'],
  ['AFTU','42','https://transitrun.com/fr/public-transit-line_42_226925'],
  ['AFTU','47','https://transitrun.com/fr/public-transit-line_47_226915'],
  ['AFTU','52','https://transitrun.com/fr/public-transit-line_52_226941'],
  ['AFTU','69','https://transitrun.com/fr/public-transit-line_69_226970'],
  ['DDD','233','https://transitrun.com/fr/public-transit-line_233_226860'],
]
for (const [network, line, url] of transitRun) add(url, network, line, 'date antérieure non déterminée dans le dépôt; non actualisée le 2026-12-11', 'URL explicite conservée dans des audits du dépôt', 'TransitRun')

// Freshly opened pages from the 2026-12-11 external review. These records are
// deliberately separate from archival URL mentions and carry only the scope
// that the opened page actually supports.
const consulted = [
  ['AFTU', '— (catalogue réseau)', 'https://transitrun.com/fr/public-transit-lines_AFTU_12223', 'Titre « AFTU, Dakar - Itinéraires, arrêts et horaires »; indique 64 itinéraires et 3 813 arrêts; inventaire seulement'],
  ['DDD', '— (catalogue réseau)', 'https://transitrun.com/fr/public-transit-lines_Dakar+Dem+Dikk_12221', 'Titre « Dakar Dem Dikk, Dakar - Itinéraires, arrêts et horaires »; indique 45 itinéraires et 2 286 arrêts; inventaire seulement'],
  ['DDD', '217', 'https://transitrun.com/fr/public-transit-line_217_226897', 'Titre « Itinéraire de la 217, Dakar - Horaires, arrêts et cartes »; une seule séquence apparente; terminus/cadences en divergence avec DDD'],
  ['DDD', '218', 'https://transitrun.com/fr/public-transit-line_218_226896', 'Titre « Itinéraire de la 218, Dakar - Horaires, arrêts et cartes »; une seule direction apparente; terminus divergent avec DDD'],
  ['DDD', '219', 'https://transitrun.com/fr/public-transit-line_219_226868', 'Titre « Itinéraire de la 219, Dakar - Horaires, arrêts et cartes »; une seule direction apparente; terminus divergent avec DDD'],
  ['DDD', '228', 'https://transitrun.com/fr/public-transit-line_228_226894', 'Titre « Itinéraire de la 228, Dakar - Horaires, arrêts et cartes »; une seule direction apparente; terminus divergent avec DDD'],
  ['DDD', '233', 'https://transitrun.com/fr/public-transit-line_233_226860', 'Fiche TransitRun ouverte; une séquence Gare Palais → Gare Baux Maraichers, 39 arrêts affichés; plages/fréquences de ligne secondaires (15 min semaine, 20 min samedi, 25 min dimanche); aucun horaire par arrêt ni retour indépendant; conserver séparément la cadence utilisateur et le conflit de corridor'],
  ['DDD', '23', 'https://transitrun.com/fr/public-transit-line_23_226890', 'Fiche TransitRun ouverte; une séquence Terminus Parcelles-Assainies → Gare Palais, 57 arrêts affichés, dont plusieurs libellés génériques; fenêtres et fréquences secondaires; aucun retour indépendant ni grille par arrêt; divergences avec le descriptif DDD'],
  ['DDD', '23', 'https://demdikk.sn/reseau-urbain-dakar/', 'Section individuelle « LIGNE 23 » ouverte sur la page de réseau DDD; l’intitulé annonce Palais 1 mais la séquence détaillée se termine à Palais 2; la page contient aussi de nombreux liens sans rapport qui signalent une possible pollution de contenu; aucun horaire'],
  ['AFTU', '30', 'https://transitrun.com/fr/public-transit-line_30_226918', 'Titre « Itinéraire de la 30, Dakar - Horaires, arrêts et cartes »; une direction apparente; terminus d’origine générique'],
  ['AFTU', '41', 'https://transitrun.com/fr/public-transit-line_41_226929', 'Titre « Itinéraire de la 41, Dakar - Horaires, arrêts et cartes »; une direction apparente; terminus générique, comparer corridor AFTU'],
  ['AFTU', '57', 'https://transitrun.com/fr/public-transit-line_57_226964', 'Titre « Itinéraire de la 57, Dakar - Horaires, arrêts et cartes »; une direction apparente; corridor divergent avec AFTU'],
  ['AFTU', '58', 'https://transitrun.com/fr/public-transit-line_58_226947', 'Titre « Itinéraire de la 58, Dakar - Horaires, arrêts et cartes »; une direction apparente; ne confirme pas le relevé local 49 arrêts/9 min'],
  ['AFTU', '64', 'https://transitrun.com/fr/public-transit-line_64_226962', 'Titre « Itinéraire de la 64, Dakar - Horaires, arrêts et cartes »; une direction apparente; corridor divergent avec AFTU'],
  ['AFTU', '56', 'https://aftu-senegal.org/map/dakar-urbain-ligne-56/', 'Fiche AFTU datée du 6 juillet 2026; séquence affichée Terminus Jaxaay 1 → Petersen; conflit avec le catalogue général qui affiche Jaxaay 2; une séquence seulement, aucun horaire ou retour indépendant'],
  ['AFTU', '68', 'https://aftu-senegal.org/map/dakar-urbain-ligne-68/', 'Fiche AFTU datée du 9 juillet 2026; séquence affichée Sébikotane → Station Yeumbeul; une séquence seulement, pas d’horaire ni de retour indépendant; conserver le sens de référence en divergence avec l’index'],
  ['AFTU', '72', 'https://aftu-senegal.org/map/dakar-urbain-ligne-72/', 'Fiche AFTU datée du 13 juillet 2026; séquence affichée Guédiawaye Cité des Enseignants → Kounoune (Cité Cardinal Thiandoum); pas d’horaire ni de retour indépendant'],
  ['AFTU', '74', 'https://aftu-senegal.org/map/dakar-urbain-ligne-74/', 'Fiche AFTU datée du 13 juillet 2026; une séquence affichée Bargny (gare ferroviaire) → Cité Cocehas, via Colobane Rufisque, Poste Courant, RN1, Rufisque, Jaxaay, Keur Massar et Tivaouane Peul; aucun horaire ni retour indépendant'],
  ['AFTU', '84', 'https://transitrun.com/fr/public-transit-line_84_226922', 'Fiche TransitRun identifiée explicitement AFTU; une direction Terminus Jaxaay → Terminus, 86 arrêts affichés, dont de nombreux « Arrêt De Bus »; fenêtres/fréquences secondaires 14 min semaine, 18 min week-end; aucun horaire par arrêt ni retour indépendant sur cette page'],
  ['AFTU', '84', 'https://moovitapp.com/index/en/public_transit-line-84-Dakar-5996-1618038-18051515-0', 'Fiche Moovit AFTU 84 ouverte; direction Grand Yoff, 86 arrêts; calendrier secondaire 03:50–21:48 / 14 min semaine et 04:00–22:00 / 18 min week-end; aucun horaire de passage par arrêt dans la page'],
  ['AFTU', '84', 'https://moovitapp.com/index/en/public_transit-line-84-Dakar-5996-1618038-18051515-1', 'Fiche Moovit AFTU 84 ouverte; direction Jaaxay, 87 arrêts; calendrier secondaire 03:55–21:46 / 17 min semaine et 04:05–21:56 / 21 min week-end; fréquences différentes de l’autre direction; pas de grille complète par arrêt'],
  ['DDD', '— (portée multiple)',   'https://demdikk.sn/info-voyageurs/', 'Titre « INFO VOYAGEURS - Dakar Dem Dikk »; corridors annoncés, pas de matrices de passage'],
  ['CETUD', '— (portée réseau)', 'https://cetud.sn/observatoire/systeme-de-donnees/', 'Titre « Système de données - CETUD - Conseil Exécutif des Transports Urbains durables »; décrit données GTFS/exploitation, sans flux exploitable ici'],
  ['CETUD', 'AFTU', 'https://cetud.sn/reseaux-de-transport/aftu/', 'Titre « AFTU - CETUD - Conseil Exécutif des Transports Urbains durables »; informations de réseau, pas de validation des horaires par ligne'],
  ['AFTU', '— (portée multiple)', 'https://aftu-senegal.org/infos-pratiques/', 'Titre « Infos pratiques - Aftu-Sénégal »; liste/corridors; un appel distinct a échoué, voir audit'],
  ['AFTU', '41', 'https://aftu-senegal.org/map/dakar-urbain-ligne-41/', 'Titre « Dakar-Urbain ligne 41 - Aftu-Sénégal »; corridor Petersen–Étage Madiale, sans grille horaire complète'],
  ['AFTU', '58', 'https://aftu-senegal.org/map/dakar-urbain-ligne-58/', 'Titre « Dakar-Urbain ligne 58 - Aftu-Sénégal »; corridor Fass Mbao–Sham, sans grille horaire complète'],
  ['AFTU', '57', 'https://aftu-senegal.org/map/dakar-urbain-ligne-57/', 'Page datée du 7 juillet 2026; décrit le corridor Terminus Rufisque Gouye Mouride–Giratoire Liberté 6 avec repères d’itinéraire; les extrémités correspondent au corridor publié par AFTU mais l’ordre diffère; pas d’horaires, le statut contradictoire avec TransitRun reste ouvert'],
  ['AFTU', '64', 'https://aftu-senegal.org/map/dakar-urbain-ligne-64/', 'Page datée du 8 juillet 2026; décrit Terminus Diamniadio–Notaire avec repères; pas d’horaires; reste en divergence avec la fiche TransitRun, sans arbitrage'],
  ['AFTU', '2', 'https://aftu-senegal.org/map/dakar-urbain-ligne-2/', 'Fiche ouverte le 11 décembre 2026, publiée le 19 mai 2026; une description Route principale des Parcelles Assainies–Gare Petersen; signale Rue 39 (retour par Rue 17) et Rue 25 (retour par Rue 37), sans liste exhaustive du retour ni grille horaire'],
  ['AFTU', '5', 'https://aftu-senegal.org/map/dakar-urbain-ligne-5/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; une description Gare des Parcelles Assainies–Petersen; mentionne Rue 39/retour Rue 17 et Rue 25/retour Rue 37, sans liste exhaustive du retour ni grille horaire'],
  ['AFTU', '24', 'https://aftu-senegal.org/map/dakar-urbain-ligne-24/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; une description Notaire (Guédiawaye)–Université Cheikh Anta Diop, pas de retour indépendant ni grille horaire visible'],
  ['AFTU', '26', 'https://aftu-senegal.org/map/dakar-urbain-ligne-26/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; une description Gare des Parcelles Assainies–Guédiawaye, pas de retour indépendant ni grille horaire visible'],
  ['AFTU', '29', 'https://aftu-senegal.org/map/dakar-urbain-ligne-29/', 'Fiche ouverte le 11 décembre 2026, publiée le 27 juin 2026; une description Cité Nations Unies (Camberène)–Gare Petersen, pas de retour indépendant ni grille horaire visible'],
  ['AFTU', '1', 'https://aftu-senegal.org/map/dakar-urbain-ligne-1/', 'Fiche ouverte le 11 décembre 2026, publiée le 18 mai 2026; itinéraire Gare Lat Dior–Espace HLM Grand Médine; « Rue 34 » apparaît deux fois dans le texte et est conservé; aucun retour ou horaire indépendant visible'],
  ['AFTU', '3', 'https://aftu-senegal.org/map/dakar-urbain-ligne-3/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; itinéraire Yoff-Village–Gare Petersen; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '4', 'https://aftu-senegal.org/map/dakar-urbain-ligne-4/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; itinéraire Yoff-Village–Petersen; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '25', 'https://aftu-senegal.org/map/dakar-urbain-ligne-25/', 'Fiche ouverte le 11 décembre 2026, publiée le 21 mai 2026; itinéraire Gare des Parcelles Assainies–Gare Petersen; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '27', 'https://aftu-senegal.org/map/dakar-urbain-ligne-27/', 'Fiche ouverte le 11 décembre 2026, publiée le 24 juin 2026; itinéraire Marché Boubess–Gare Petersen; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '28', 'https://aftu-senegal.org/map/dakar-urbain-ligne-28/', 'Fiche ouverte le 11 décembre 2026, publiée le 25 juin 2026; itinéraire Hamo V/VI–Gare Petersen; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '34', 'https://aftu-senegal.org/map/dakar-urbain-ligne-34/', 'Fiche ouverte le 11 décembre 2026, publiée le 27 juin 2026; itinéraire Nord-Foire–Lat-Dior; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '35', 'https://aftu-senegal.org/map/dakar-urbain-ligne-35/', 'Fiche ouverte le 11 décembre 2026, publiée le 28 juin 2026; itinéraire Pikine Texaco–Ngor; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '30', 'https://aftu-senegal.org/map/dakar-urbain-ligne-30/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 27 juin 2026; une description Gadaye (Guédiawaye)–Gare de Colobane; aucun retour indépendant ni horaire visible'],
  ['AFTU', '31', 'https://aftu-senegal.org/map/dakar-urbain-ligne-31/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 27 juin 2026; Tally Icotaf × Route des Niayes–Hôpital Abass Ndao; aucun retour indépendant ni horaire visible'],
  ['AFTU', '32', 'https://aftu-senegal.org/map/dakar-urbain-ligne-32/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 27 juin 2026; une description SAHM–Serigne Assane; aucun retour indépendant ni horaire visible'],
  ['AFTU', '33', 'https://aftu-senegal.org/map/dakar-urbain-ligne-33/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 27 juin 2026; une description Colobane–Serigne Assane; aucun retour indépendant ni horaire visible'],
  ['AFTU', '36', 'https://aftu-senegal.org/map/dakar-urbain-ligne-36/', 'Fiche ouverte le 11 décembre 2026, publiée le 29 juin 2026; itinéraire Marché Ndiarème–Ngor; description à sens unique, pas de grille horaire visible'],
  ['AFTU', '37', 'https://aftu-senegal.org/map/dakar-urbain-ligne-37/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 29 juin 2026; une description Terminus APIX–UCAD (Claudel); aucun retour indépendant ni horaire visible'],
  ['AFTU', '38', 'https://aftu-senegal.org/map/dakar-urbain-ligne-38/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 29 juin 2026; une description Cité Enseignants–SAHM; aucun retour indépendant ni horaire visible'],
  ['AFTU', '39', 'https://aftu-senegal.org/map/dakar-urbain-ligne-39/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 29 juin 2026; une description Lat-Dior–Diamalaye; aucun retour indépendant ni horaire visible'],
  ['AFTU', '40', 'https://aftu-senegal.org/map/dakar-urbain-ligne-40/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 29 juin 2026; une description Grand Mbao–Petersen; aucun retour indépendant ni horaire visible'],
  ['AFTU', '42', 'https://aftu-senegal.org/map/dakar-urbain-ligne-42/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 30 juin 2026; une description Gadaye–Ouakam Baye; aucun retour indépendant ni horaire visible'],
  ['AFTU', '43', 'https://aftu-senegal.org/map/dakar-urbain-ligne-43/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 30 juin 2026; une description Ouakam–Thierno Ndiaye; aucun retour indépendant ni horaire visible'],
  ['AFTU', '44', 'https://aftu-senegal.org/map/dakar-urbain-ligne-44/', 'Fiche AFTU ouverte le 11 décembre 2026, publiée le 30 juin 2026; une description Grand Mbao–Ouakam; aucun retour indépendant ni horaire visible'],
  ['TATA', '— (document multi-lignes)', 'https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/', 'Page consultée en 9 chunks; contient un document tarifaire TATA historique et des extraits d’itinéraires pour plusieurs numéros, dont certains jusqu’à 84; source secondaire, date d’origine non établie; la ligne 84 n’a qu’un bloc tarifaire, sans itinéraire détaillé dans l’article; consultation multi-lignes, pas vérification individuelle des 62 fiches du registre; ne confirme pas le service actuel'],
  ['TATA', '— (Bus TATA Thiès L3, hors inventaire Dakar)',  'https://transitrun.com/fr/public-transit-line_L3_226906', 'Page ouverte intégralement; route affichée à Thiès (31 arrêts, fréquence source secondaire); ne correspond à aucune ligne TATA Dakar inventoriée et ne valide aucune des 62 lignes TATA Dakar'],
  ['TATA', '55', 'https://www.covoiturage.sn/bus-tata-itineraire/ligne/55/terminus-rufisque-sonadis/petersen/', 'Page ouverte intégralement; liste présentée Terminus Rufisque SONADIS ⇔ Petersen; pas de retour distinct, calendrier ou grille; source de plateforme, pas preuve opérateur'],
  ['TATA', '60', 'https://www.covoiturage.sn/bus-tata-itineraire/ligne/60/colobane/bargny/', 'Page ouverte intégralement; liste présentée Colobane ⇔ Bargny; pas de retour distinct, calendrier ou grille; source de plateforme, pas preuve opérateur'],
  ['TATA', '41', 'https://www.covoiturage.sn/bus-tata-itineraire/ligne/41/petersen/etage-madiale/', 'Page ouverte intégralement; liste présentée Petersen ⇔ Etage Madialé; pas de retour distinct, calendrier ou grille; source de plateforme, pas preuve opérateur'],
]
for (const [network, line, url, scope] of consulted) {
  const kind = /transitrun\.com/i.test(url) ? 'TransitRun; consultation web effective'
    : /xibaaru\.sn|covoiturage\.sn/i.test(url) ? 'Source secondaire; consultation web effective'
      : /aftu-senegal\.org|demdikk\.sn|cetud\.sn/i.test(url) ? 'Opérateur / institution; consultation web effective'
        : 'Source externe; consultation web effective'
  add(url, network, line, '2026-12-11 (consultation effective)', `Page ouverte pendant la vérification externe; ${scope}`, kind)
}

const rows = [...records.values()].map((entry) => ({
  network: entry.network,
  line: entry.line || '— (fiche réseau / portée multiple)',
  type: [...entry.proofTypes].join('; '),
  url: entry.url,
  date: [...entry.dates].join('; '),
  repositoryEvidence: [...entry.provenance].join('; '),
  validation: [...entry.dates].some((date) => date.includes('2026-12-11 (consultation effective)'))
    ? 'Page effectivement ouverte le 2026-12-11; portée/limites précisées dans le rapport d’audit externe'
    : 'Référence archivée seulement; pas de reconsultation ni corroboration nouvelle dans cette passe',
})).sort((a, b) => a.network.localeCompare(b.network) || a.line.localeCompare(b.line, 'en', { numeric: true }) || a.url.localeCompare(b.url))

const headers = ['Opérateur / réseau', 'Ligne', 'Type de référence', 'URL exacte conservée', 'Date portée par la preuve', 'Fichier(s) interne(s) attestant le lien', 'Validation actuelle']
const escape = (value) => `"${String(value).replaceAll('"', '""')}"`
const csv = [headers.map(escape).join(','), ...rows.map((row) => [row.network, row.line, row.type, row.url, row.date, row.repositoryEvidence, row.validation].map(escape).join(','))].join('\n') + '\n'
const output = path.join(root, 'docs/registre-fiches-externe-ddd-aftu-tata-2026-12-11.csv')
fs.writeFileSync(output, csv)
const uniqueUrls = new Set(rows.map((row) => row.url))
const uniqueTransitRun = new Set(rows.filter((row) => row.type.includes('TransitRun')).map((row) => row.url))
console.log(JSON.stringify({ file: path.relative(root, output), records: rows.length, uniqueUrls: uniqueUrls.size, transitRunUrls: uniqueTransitRun.size, sourceAuditDocuments: reports.length }, null, 2))
