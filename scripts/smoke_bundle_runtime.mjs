/**
 * Exécute réellement le bundle de production dans jsdom.
 *
 * Pourquoi ce contrôle existe : les tests vitest exécutent la source et
 * remplacent TransitMap par un double — jamais les chunks construits. Le
 * 10 octobre 2026, un cycle entre chunks (voir scripts/smoke_bundle.mjs)
 * plantait le bundle au premier import : HTML et assets répondaient 200,
 * l'écran restait blanc, et rien ne l'avait détecté. Ce script importe le
 * chunk d'entrée tel que construit et vérifie que l'application se monte.
 *
 * Usage : node scripts/smoke_bundle_runtime.mjs   (après vite build)
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'
import { JSDOM } from 'jsdom'

const root = new URL('..', import.meta.url).pathname
const dist = join(root, 'dist')
const failures = []

// The runtime smoke is meaningful only after the checksum-pinned PassBi
// countdown assets have been built by the normal CI/deploy prerequisite.
for (const network of ['ddd', 'aftu']) {
  const asset = join(dist, 'data', 'passbi', `${network}-summary.json`)
  try {
    if (readFileSync(asset).length === 0) throw new Error('fichier vide')
  } catch (error) {
    console.error(`échec  prérequis asset PassBi ${network.toUpperCase()} — ${asset} absent ou illisible (${error.message}); exécuter npm run build:passbi-boards avant le build`)
    process.exit(1)
  }
}

function check(name, ok, detail = '') {
  if (ok) {
    console.log(`ok  ${name}${detail ? ` — ${detail}` : ''}`)
    return
  }
  failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
  console.error(`échec  ${name}${detail ? ` — ${detail}` : ''}`)
}

let indexHtml = ''
try {
  indexHtml = readFileSync(join(dist, 'index.html'), 'utf8')
} catch {
  check('dist/index.html', false, 'introuvable : lancer vite build d’abord')
  process.exit(1)
}

const entryMatch = indexHtml.match(/assets\/(index-[^"]+\.js)/)
if (!entryMatch) {
  check('chunk d’entrée', false, 'script index introuvable dans dist/index.html')
  process.exit(1)
}
const entryPath = join(dist, 'assets', entryMatch[1])

// Même environnement jsdom, avec les véritables fichiers horaires gzip produits
// dans dist afin de vérifier aussi leur décompression et le compte à rebours.
const dom = new JSDOM(indexHtml, {
  url: 'https://aydiarra-star.github.io/dkrBus-apps/',
  pretendToBeVisual: true,
})
const { window } = dom

// Keep the runtime smoke deterministic and exercise before, during, and after
// the declared DDD/AFTU service windows. The pinned PassBi schedule feeds are
// real build inputs; this smoke changes only the clock, never production data.
// Before opening, an opening countdown may appear but the demi-arcs must not.
let smokeNow = Date.parse('2026-12-09T05:15:00Z')
Date.now = () => smokeNow
async function advanceSmokeClock(iso) {
  smokeNow = Date.parse(iso)
  // PassageClock listens for visibilitychange as its immediate wake-up hook.
  window.document.dispatchEvent(new window.Event('visibilitychange'))
  await new Promise((resolve) => setTimeout(resolve, 100))
}

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => ({
    matches: false, media: query,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
    dispatchEvent() { return false }, onchange: null,
  })
}
if (typeof window.ResizeObserver !== 'function') {
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
}
const canvasContext = new Proxy({ canvas: null }, {
  get(target, prop) {
    if (prop === 'canvas') return target.canvas
    if (prop === 'measureText') return () => ({ width: 10 })
    if (prop in target) return target[prop]
    return () => {}
  },
  set(target, prop, value) { target[prop] = value; return true },
})
window.HTMLCanvasElement.prototype.getContext = function getContext() { return canvasContext }
window.HTMLCanvasElement.prototype.toDataURL = function toDataURL() { return 'data:,' }
// Les seules requêtes satisfaites sont les deux assets horaires construits.
window.DecompressionStream = globalThis.DecompressionStream
window.fetch = async function fetch(input) {
  const pathname = new URL(String(input), window.location.href).pathname
  const match = pathname.match(/data\/passbi\/(ddd|aftu)(-summary)?\.json(\.gz)?$/)
  if (!match) return new Response('Not found', { status: 404 })
  const file = join(dist, 'data', 'passbi', `${match[1]}${match[2] || ''}.json${match[3] || ''}`)
  try {
    return new Response(readFileSync(file), { status: 200 })
  } catch {
    return new Response('Missing countdown asset', { status: 404 })
  }
}

for (const [key, value] of Object.entries({
  window,
  document: window.document,
  navigator: window.navigator,
  fetch: window.fetch,
  MutationObserver: window.MutationObserver,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  SVGElement: window.SVGElement,
  Node: window.Node,
  localStorage: window.localStorage,
  requestAnimationFrame: window.requestAnimationFrame?.bind(window),
  cancelAnimationFrame: window.cancelAnimationFrame?.bind(window),
  getComputedStyle: window.getComputedStyle.bind(window),
})) {
  if (value === undefined) continue
  try {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
  } catch {
    // Un global non remplaçable n'est pas bloquant si jsdom le fournit déjà.
  }
}

const runtimeErrors = []
window.addEventListener('error', (event) => {
  runtimeErrors.push(event.error?.stack || event.message)
})
process.on('unhandledRejection', (reason) => {
  runtimeErrors.push(`rejet non géré : ${reason?.stack || reason}`)
})

let imported = false
try {
  await import(pathToFileURL(entryPath).href)
  imported = true
} catch (error) {
  check('exécution du bundle construit', false, error?.stack || String(error))
  process.exit(1)
}
check('exécution du bundle construit', true, entryMatch[1])

// Laisse React monter et les effets initiaux se jouer.
await new Promise((resolve) => setTimeout(resolve, 1500))

const text = window.document.body.textContent || ''
for (const marker of ['Explorer', 'Trajet', 'Alertes', 'Paramètres', 'GUIDE DE DÉPLACEMENT']) {
  check(`montage de l’application — ${marker}`, text.includes(marker))
}
check(
  'frontière d’erreur non déclenchée au démarrage',
  !text.includes('pas pu afficher'),
  runtimeErrors.length ? `${runtimeErrors.length} erreur(s) runtime` : '',
)
// Exercise the two bus-network selection paths in the built app. A lazy
// chunk import failure used to replace the whole application with the fatal
// screen only after the passenger selected DDD or AFTU.
for (const network of ['DDD', 'AFTU']) {
  const button = [...window.document.querySelectorAll('button')]
    .find((candidate) => { const label = (candidate.getAttribute('aria-label') || '').toUpperCase(); return network === 'DDD' ? label.includes('DDD') : label.includes('AFTU') })
  check(`bouton réseau ${network}`, Boolean(button))
  if (button) {
    button.click()
    await new Promise((resolve) => setTimeout(resolve, 250))
    const pageText = window.document.body.textContent || ''
    check(`sélection réseau ${network} sans écran fatal`, !pageText.includes('pas pu afficher'))
    // The DDD/AFTU line table is the only detailed timetable. The former
    // independent PassBi countdown panel was deliberately removed to avoid
    // mounting duplicate schedule UIs and loading the same data twice.
    const duplicateSchedulePanel = window.document.querySelector('.passbi-countdown-board')
    check(`aucun second panneau horaire pour ${network}`, !duplicateSchedulePanel)
    const item = window.document.querySelector(network === 'DDD' ? '.network-item-ddd' : '.network-item-aftu_tata')
    const header = item?.querySelector(':scope > .network-summary-header')
    // Date.now is intentionally frozen above for the service-window fixture;
    // use a monotonic clock here so a missing timer cannot hang the build.
    const deadline = performance.now() + 10_000
    while (header && !header.querySelector(':scope > .network-summary-passage[role="timer"]') && performance.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    const timers = header ? [...header.querySelectorAll('.network-summary-passage[role="timer"]')] : []
    check(`prochain compte à rebours fixe visible pour ${network}`, timers.length === 1, `${timers.length} compteur(s)`)
    check(`aucune liste défilante pour ${network}`, !header?.querySelector('.network-summary-lines'))
    check(`aucun demi-arc avant la reprise du service ${network}`, timers.length === 1 && timers.every(timer => !timer.querySelector('.station-board-double-apostrophe')))
  }
}

// At 05:15, both networks are inside their declared one-hour pre-opening
// window. Assert the actual message, not just a timer role, and forbid arcs.
for (const [network, expectedOpening] of [['DDD', '15 min'], ['AFTU', '15 min']]) {
  const header = window.document.querySelector(network === 'DDD' ? '.network-item-ddd > .network-summary-header' : '.network-item-aftu_tata > .network-summary-header')
  const passage = header?.querySelector('.network-summary-passage[role="timer"]')
  check(`reprise annoncée avant ouverture pour ${network}`, passage?.getAttribute('aria-label')?.includes(expectedOpening) === true)
  check(`aucun demi-arc avant ouverture pour ${network}`, !passage?.querySelector('.station-board-double-apostrophe'))
}

// During service, each real built schedule must render its countdown and arcs.
await advanceSmokeClock('2026-12-09T06:30:00Z')
for (const network of ['DDD', 'AFTU']) {
  const header = window.document.querySelector(network === 'DDD' ? '.network-item-ddd > .network-summary-header' : '.network-item-aftu_tata > .network-summary-header')
  const passage = header?.querySelector('.network-summary-passage[role="timer"]')
  check(`compte à rebours en service pour ${network}`, Boolean(passage))
  check(`demi-arcs pendant le service pour ${network}`, Boolean(passage?.querySelector('.station-board-double-apostrophe')))
}

// DDD closes at 21:00; AFTU/TATA keeps its separate 22:50 display ceiling.
await advanceSmokeClock('2026-12-09T21:01:00Z')
for (const network of ['DDD', 'AFTU']) {
  const header = window.document.querySelector(network === 'DDD' ? '.network-item-ddd > .network-summary-header' : '.network-item-aftu_tata > .network-summary-header')
  const passage = header?.querySelector('.network-summary-passage')
  if (network === 'DDD') {
    check('aucun compte à rebours après fermeture pour DDD', !header?.querySelector('.network-summary-passage[role="timer"]'))
    check('service terminé annoncé pour DDD', passage?.getAttribute('role') === 'status' && passage.textContent?.includes('Fin de service') === true)
    check('aucun demi-arc après fermeture pour DDD', !passage?.querySelector('.station-board-double-apostrophe'))
  } else {
    check('compte à rebours AFTU maintenu après 21:00', Boolean(header?.querySelector('.network-summary-passage[role="timer"]')))
    check('demi-arcs AFTU maintenus avant 22:50', Boolean(passage?.querySelector('.station-board-double-apostrophe')))
  }
}

await advanceSmokeClock('2026-12-09T22:51:00Z')
const aftuHeader = window.document.querySelector('.network-item-aftu_tata > .network-summary-header')
const aftuPassage = aftuHeader?.querySelector('.network-summary-passage')
check('aucun compte à rebours AFTU après 22:50', !aftuHeader?.querySelector('.network-summary-passage[role="timer"]'))
check('fin de service AFTU annoncée après 22:50', aftuPassage?.getAttribute('role') === 'status' && aftuPassage.textContent?.includes('Fin de service') === true)
check('aucun demi-arc AFTU après 22:50', !aftuPassage?.querySelector('.station-board-double-apostrophe'))

for (const error of runtimeErrors.slice(0, 3)) {
  console.error(error)
}

process.exit(failures.length > 0 ? 1 : 0)
