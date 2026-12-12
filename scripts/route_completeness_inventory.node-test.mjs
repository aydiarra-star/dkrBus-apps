import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const root = new URL('../', import.meta.url)
const rootPath = new URL(root).pathname
const output = new URL('../docs/data-completeness-ddd-aftu-tata-2026-12-11.csv', import.meta.url)
const registryOutput = new URL('../docs/registre-fiches-externe-ddd-aftu-tata-2026-12-11.csv', import.meta.url)
const progressOutput = new URL('../docs/progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv', import.meta.url)

function parseCsvLine(line) {
  const fields = []
  let value = ''
  let quoted = false
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    if (quoted && char === '"' && line[i + 1] === '"') { value += '"'; i += 1 }
    else if (char === '"') quoted = !quoted
    else if (char === ',' && !quoted) { fields.push(value); value = '' }
    else value += char
  }
  fields.push(value)
  return fields
}

function loadRows() {
  execFileSync(process.execPath, ['scripts/build_route_completeness_inventory.mjs'], { cwd: rootPath })
  const [headerLine, ...lines] = fs.readFileSync(output, 'utf8').trimEnd().split('\n')
  const headers = parseCsvLine(headerLine)
  return lines.map((line) => Object.fromEntries(parseCsvLine(line).map((value, index) => [headers[index], value])))
}

function loadRegistry() {
  execFileSync(process.execPath, ['scripts/build_external_route_reference_registry.mjs'], { cwd: rootPath })
  const [headerLine, ...lines] = fs.readFileSync(registryOutput, 'utf8').trimEnd().split('\n')
  const headers = parseCsvLine(headerLine)
  return lines.map((line) => Object.fromEntries(parseCsvLine(line).map((value, index) => [headers[index], value])))
}

function loadProgression() {
  const [headerLine, ...lines] = fs.readFileSync(progressOutput, 'utf8').trimEnd().split('\n')
  const headers = parseCsvLine(headerLine)
  return lines.map((line) => Object.fromEntries(parseCsvLine(line).map((value, index) => [headers[index], value])))
}

test('inventory covers each explicit DDD, AFTU and TATA catalog row exactly once', () => {
  const rows = loadRows()
  assert.equal(rows.length, 176)
  const counts = Object.groupBy(rows, (row) => row['Opérateur'])
  assert.equal(counts.AFTU.length, 73)
  assert.equal(counts.DDD.length, 41)
  assert.equal(counts.TATA.length, 62)
  const keys = rows.map((row) => `${row['Opérateur']}|${row['Numéro de ligne']}`)
  assert.equal(new Set(keys).size, keys.length)
})

test('no line is called complete without direction-by-direction corroboration', () => {
  const rows = loadRows()
  assert.equal(rows.filter((row) => row['Niveau de validation'] === 'COMPLET').length, 0)
  assert.ok(rows.every((row) => row['Arrêts aller confirmés'].startsWith('Non') || row['Arrêts aller confirmés'].startsWith('Validé par le responsable du projet')))
  assert.ok(rows.every((row) => row['Arrêts retour confirmés'].startsWith('Non') || row['Arrêts retour confirmés'].startsWith('Validé par le responsable du projet')))
})

test('fresh external evidence is retained as secondary, directional, and non-complete', () => {
  const rows = loadRows()
  assert.equal(rows.length, 176)
  const counts = Object.fromEntries(['COMPLET', 'PARTIEL', 'À CORROBORER', 'CONTRADICTOIRE', 'BLOQUÉ']
    .map((status) => [status, rows.filter((row) => row['Niveau de validation'] === status).length]))
  assert.deepEqual(counts, { COMPLET: 0, PARTIEL: 123, 'À CORROBORER': 12, CONTRADICTOIRE: 16, BLOQUÉ: 25 })
  for (const [network, line] of [['DDD','217'],['DDD','218'],['DDD','219'],['DDD','228'],['AFTU','30'],['AFTU','41'],['AFTU','57'],['AFTU','58'],['AFTU','64']]) {
    const row = rows.find((candidate) => candidate['Opérateur'] === network && candidate['Numéro de ligne'] === line)
    assert.ok(row)
    assert.match(row['Référence TransitRun'], /^https:\/\/transitrun\.com\/fr\/public-transit-line_/)
    assert.match(row['Horaires aller disponibles'], /aucune grille de passages par arrêt/)
    assert.match(row['Note de couverture locale'], /Page TransitRun ouverte le 2026-12-11/)
    assert.notEqual(row['Niveau de validation'], 'COMPLET')
  }
  const aftu58 = rows.find((row) => row['Opérateur'] === 'AFTU' && row['Numéro de ligne'] === '58')
  assert.match(aftu58['Fréquence'], /fréquence communiquée 9 min/)
  assert.match(aftu58['Divergences constatées'], /49 arrêts retour/)
})

test('missing returns remain missing and no sequence is inferred by reversing the other direction', () => {
  const rows = loadRows()
  for (const row of rows) {
    if (row['Arrêts retour confirmés'] === 'Non') assert.equal(row['Nombre d’arrêts retour'], '0 confirmé')
    assert.match(row['Note de couverture locale'], /Aucun sens n'est déduit par inversion/)
  }
})

test('known TransitRun references are only emitted for explicit references retained in the repository', () => {
  const rows = loadRows()
  const refs = rows.filter((row) => row['Référence TransitRun'].startsWith('https://'))
  assert.deepEqual(refs.map((row) => `${row['Opérateur']}|${row['Numéro de ligne']}`).sort(), [
    'AFTU|24', 'AFTU|30', 'AFTU|38', 'AFTU|41', 'AFTU|42', 'AFTU|47', 'AFTU|52', 'AFTU|57', 'AFTU|58', 'AFTU|64', 'AFTU|69',
    'DDD|217', 'DDD|218', 'DDD|219', 'DDD|228', 'DDD|233',
  ])
})

test('owner-validated directional sequences are preserved as such without certifying their timetable', () => {
  const row = loadRows().find((candidate) => candidate['Opérateur'] === 'AFTU' && candidate['Numéro de ligne'] === '90')
  assert.match(row['Nombre d’arrêts aller'], /^82 /)
  assert.match(row['Nombre d’arrêts retour'], /^82 /)
  assert.match(row['Arrêts aller confirmés'], /responsable du projet/)
  assert.match(row['Arrêts retour confirmés'], /responsable du projet/)
  assert.match(row['Horaires aller disponibles'], /Aucune preuve/)
  assert.match(row['Horaires retour disponibles'], /Aucune preuve/)
  assert.notEqual(row['Niveau de validation'], 'COMPLET')
})

test('sensitive AFTU 58, 87 and 89 disputes remain explicit and unpromoted', () => {
  const rows = loadRows()
  for (const code of ['58', '87', '89']) {
    const row = rows.find((candidate) => candidate['Opérateur'] === 'AFTU' && candidate['Numéro de ligne'] === code)
    assert.equal(row['Niveau de validation'], 'CONTRADICTOIRE')
    assert.match(row['Divergences constatées'], /Divergence/)
  }
  const row58 = rows.find((candidate) => candidate['Opérateur'] === 'AFTU' && candidate['Numéro de ligne'] === '58')
  assert.match(row58['Divergences constatées'], /49 arrêts/)
  assert.match(row58['Divergences constatées'], /non fusionnées/)
  const row87 = rows.find((candidate) => candidate['Opérateur'] === 'AFTU' && candidate['Numéro de ligne'] === '87')
  assert.match(row87['Divergences constatées'], /Maristes/)
  const row89 = rows.find((candidate) => candidate['Opérateur'] === 'AFTU' && candidate['Numéro de ligne'] === '89')
  assert.match(row89['Divergences constatées'], /Croisement Niague/)
})

test('DDD 233 cadence remains distinct from stop-level timetable data', () => {
  const row = loadRows().find((candidate) => candidate['Opérateur'] === 'DDD' && candidate['Numéro de ligne'] === '233')
  assert.match(row['Fréquence'], /propriétaire confirmé/)
  assert.match(row['Horaires aller disponibles'], /Cadence de ligne seulement/)
  assert.match(row['Horaires retour disponibles'], /aucune grille/)
  assert.notEqual(row['Niveau de validation'], 'COMPLET')
})

test('external reference registry keeps weekly-cell and direction-file line attribution accurate', () => {
  const rows = loadRegistry()
  assert.equal(rows.length, 411)
  assert.equal(new Set(rows.map((row) => row['URL exacte conservée'])).size, 238)
  assert.ok(rows.every((row) => row['URL exacte conservée'].startsWith('https://')))
  const freshlyConsulted = rows.filter((row) => row['Date portée par la preuve'].includes('2026-12-11 (consultation effective)'))
  assert.equal(freshlyConsulted.length, 59)
  assert.ok(freshlyConsulted.every((row) => row['Validation actuelle'].includes('Page effectivement ouverte')))
  const tataThies = freshlyConsulted.filter((row) => row['Opérateur / réseau'] === 'TATA' && row['URL exacte conservée'].endsWith('public-transit-line_L3_226906'))
  assert.equal(tataThies.length, 1)
  assert.match(tataThies[0]['Ligne'], /hors inventaire Dakar/)
  for (const line of ['41', '55', '60']) {
    assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'TATA' && row['Ligne'] === line
      && row['URL exacte conservée'].includes('covoiturage.sn/bus-tata-itineraire/ligne/')))
  }
  assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === '57'
    && row['URL exacte conservée'] === 'https://aftu-senegal.org/map/dakar-urbain-ligne-57/'
    && row['Fichier(s) interne(s) attestant le lien'].includes('pas d’horaires')))
  assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === '64'
    && row['URL exacte conservée'] === 'https://aftu-senegal.org/map/dakar-urbain-ligne-64/'))
  for (const line of ['56', '68', '72']) {
    assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === line
      && row['URL exacte conservée'] === `https://aftu-senegal.org/map/dakar-urbain-ligne-${line}/`))
  }
  const ddd233 = freshlyConsulted.find((row) => row['Opérateur / réseau'] === 'DDD' && row['Ligne'] === '233'
    && row['URL exacte conservée'] === 'https://transitrun.com/fr/public-transit-line_233_226860')
  assert.match(ddd233['Fichier(s) interne(s) attestant le lien'], /39 arrêts affichés/)
  assert.match(ddd233['Fichier(s) interne(s) attestant le lien'], /aucun horaire par arrêt/)
  const ddd23 = freshlyConsulted.find((row) => row['Opérateur / réseau'] === 'DDD' && row['Ligne'] === '23'
    && row['URL exacte conservée'] === 'https://transitrun.com/fr/public-transit-line_23_226890')
  assert.match(ddd23['Fichier(s) interne(s) attestant le lien'], /57 arrêts affichés/)
  const official23 = freshlyConsulted.find((row) => row['Opérateur / réseau'] === 'DDD' && row['Ligne'] === '23'
    && row['URL exacte conservée'] === 'https://demdikk.sn/reseau-urbain-dakar/')
  assert.match(official23['Fichier(s) interne(s) attestant le lien'], /Palais 1.*Palais 2/)
  assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === '74'
    && row['URL exacte conservée'] === 'https://aftu-senegal.org/map/dakar-urbain-ligne-74/'))
  for (const direction of ['0', '1']) {
    assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === '84'
      && row['URL exacte conservée'].endsWith(`18051515-${direction}`)))
  }
  const tataArticle = freshlyConsulted.find((row) => row['URL exacte conservée'] === 'https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/')
  assert.ok(tataArticle['Type de référence'].includes('Source secondaire'))
  assert.match(tataArticle['Fichier(s) interne(s) attestant le lien'], /pas vérification individuelle des 62 fiches/)
  assert.ok(rows.filter((row) => !row['Date portée par la preuve'].includes('2026-12-11 (consultation effective)'))
    .every((row) => row['Validation actuelle'].includes('pas de reconsultation')))
  for (const [network, line] of [['DDD','217'],['DDD','218'],['DDD','219'],['DDD','228'],['AFTU','30'],['AFTU','41'],['AFTU','57'],['AFTU','58'],['AFTU','64']]) {
    assert.ok(freshlyConsulted.some((row) => row['Opérateur / réseau'] === network && row['Ligne'] === line && row['Type de référence'].includes('TransitRun')))
  }

  const weekly = rows.filter((row) => row['Fichier(s) interne(s) attestant le lien'].includes('src/data/weekly-cells/'))
  assert.ok(weekly.length > 0)
  for (const row of weekly) {
    const files = row['Fichier(s) interne(s) attestant le lien'].split('; ')
    const matchingFiles = files.filter((file) => file.startsWith('src/data/weekly-cells/'))
    assert.ok(matchingFiles.every((file) => file.match(/src\/data\/weekly-cells\/(aftu|ddd)-(\d+[a-z]?)-/i)?.[2]?.toUpperCase() === row['Ligne']))
    assert.ok(matchingFiles.every((file) => file.match(/src\/data\/weekly-cells\/(aftu|ddd)-/i)?.[1]?.toUpperCase() === row['Opérateur / réseau']))
  }

  const aftu30 = rows.filter((row) => row['Opérateur / réseau'] === 'AFTU' && row['Ligne'] === '30' && row['Fichier(s) interne(s) attestant le lien'].includes('aftu-30-directions.json'))
  assert.equal(aftu30.length, 2)
  assert.ok(aftu30.some((row) => row['Type de référence'].includes('outboundSchedule')))
  assert.ok(aftu30.some((row) => row['Type de référence'].includes('inboundSchedule')))
  assert.ok(rows.some((row) => row['Opérateur / réseau'] === 'DDD' && row['Ligne'] === '233' && row['URL exacte conservée'].includes('233_226860')))
})

test('individual fiche progress remains explicit for all 176 identities without treating links as consultations', () => {
  const rows = loadProgression()
  assert.equal(rows.length, 176)
  assert.equal(new Set(rows.map((row) => `${row['Opérateur']}|${row['Numéro de ligne']}`)).size, 176)
  const opened = rows.filter((row) => row['Statut ouverture individuelle'].startsWith('OUVERTE'))
  const notOpened = rows.filter((row) => row['Statut ouverture individuelle'].startsWith('NON OUVERTE'))
  assert.equal(opened.length, 43)
  assert.equal(notOpened.length, 133)
  assert.ok(opened.some((row) => row['Identifiant unique'] === 'DDD-233'
    && row['Informations établies'].includes('39 arrêts')))
  assert.ok(opened.some((row) => row['Identifiant unique'] === 'DDD-23'
    && row['Informations établies'].includes('57 arrêts')))
  for (const id of ['AFTU-56', 'AFTU-68', 'AFTU-72', 'AFTU-74', 'AFTU-84']) {
    assert.ok(opened.some((row) => row['Identifiant unique'] === id && row['Date de consultation effective documentée'] === '2026-12-11'))
  }
  for (const line of ['1', '2', '3', '4', '5', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '42', '43', '44']) {
    assert.ok(opened.some((row) => row['Identifiant unique'] === `AFTU-${line}`
      && row['Statut ouverture individuelle'] === 'OUVERTE — phase 6'
      && row['Date de consultation effective documentée'] === '2026-12-11'
      && row['URL de fiche effectivement ouverte'] === `https://aftu-senegal.org/map/dakar-urbain-ligne-${line}/`
      && row['Informations manquantes / divergences'].includes('séquence indépendante complète de retour')))
  }
  assert.ok(opened.some((row) => row['Identifiant unique'] === 'AFTU-1'
    && row['Informations établies'].includes('« RUE 34 » apparaît deux fois')))
  for (const line of ['2', '5']) {
    assert.ok(opened.some((row) => row['Identifiant unique'] === `AFTU-${line}`
      && row['Informations établies'].includes('Rue 17')
      && row['Informations établies'].includes('Rue 37')
      && row['Informations manquantes / divergences'].includes('liste indépendante complète')))
  }
  assert.ok(opened.some((row) => row['Identifiant unique'] === 'AFTU-58'
    && row['Documents ouverts / tentatives'].includes('https://aftu-senegal.org/map/dakar-urbain-ligne-58/')))
  for (const id of ['AFTU-87', 'AFTU-89']) {
    assert.ok(notOpened.some((row) => row['Identifiant unique'] === id
      && row['Statut ouverture individuelle'] === 'NON OUVERTE — tentative échouée'
      && row['Documents ouverts / tentatives'].includes('Failed to fetch page')))
  }
  assert.ok(notOpened.every((row) => row['URL de fiche effectivement ouverte'] === ''))
  assert.ok(notOpened.every((row) => row['Note de preuve et limites'].includes('Aucune page/pièce individuelle consultée')))
  for (const [line, url] of [['57', 'https://transitrun.com/fr/public-transit-line_57_226964'], ['64', 'https://transitrun.com/fr/public-transit-line_64_226962']]) {
    assert.ok(opened.some((row) => row['Opérateur'] === 'AFTU' && row['Numéro de ligne'] === line
      && row['URL de fiche effectivement ouverte'].includes(url)))
  }
})
