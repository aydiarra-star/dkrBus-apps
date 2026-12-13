/**
 * Exécute réellement le bundle de production dans jsdom.
 *
 * Vérifie le montage de l'application et les compteurs horaires construits,
 * avant, pendant et après les amplitudes réseau déclarées.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'
import { JSDOM } from 'jsdom'

const root = new URL('..', import.meta.url).pathname
const dist = join(root, 'dist')
const failures = []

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

const entryMatch = indexHtml.match(/assets\/(index-[^\"]+\.js)/)
if (!entryMatch) {
  check('chunk d’entrée', false, 'script index introuvable dans dist/index.html')
  process.exit(1)
}
const entryPath = join(dist, 'assets', entryMatch[1])
const dom = new JSDOM(indexHtml, { url: 'https://aydiarra-star.github.io/dkrBus-apps/', pretendToBeVisual: true })
const { window } = dom
let smokeNow = Date.parse('2026-12-09T05:15:00Z')
Date.now = () => smokeNow
async function advanceSmokeClock(iso) {
  smokeNow = Date.parse(iso)
  window.document.dispatchEvent(new window.Event('visibilitychange'))
  await new Promise((resolve) => setTimeout(resolve, 100))
}

if (typeof window.matchMedia !== 'function') window.matchMedia = (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false }, onchange: null })
if (typeof window.ResizeObserver !== 'function') window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
const canvasContext = new Proxy({ canvas: null }, { get(target, prop) { if (prop === 'canvas') return target.canvas; if (prop === 'measureText') return () => ({ width: 10 }); if (prop in target) return target[prop]; return () => {} }, set(target, prop, value) { target[prop] = value; return true } })
window.HTMLCanvasElement.prototype.getContext = function getContext() { return canvasContext }
window.HTMLCanvasElement.prototype.toDataURL = function toDataURL() { return 'data:,' }
window.DecompressionStream = globalThis.DecompressionStream
window.fetch = async function fetch(input) {
  const pathname = new URL(String(input), window.location.href).pathname
  const match = pathname.match(/data\/passbi\/(ddd|aftu)(-summary)?\.json(\.gz)?$/)
  if (!match) return new Response('Not found', { status: 404 })
  const file = join(dist, 'data', 'passbi', `${match[1]}${match[2] || ''}.json${match[3] || ''}`)
  try { return new Response(readFileSync(file), { status: 200 }) } catch { return new Response('Missing countdown asset', { status: 404 }) }
}

for (const [key, value] of Object.entries({ window, document: window.document, navigator: window.navigator, fetch: window.fetch, MutationObserver: window.MutationObserver, HTMLElement: window.HTMLElement, Element: window.Element, SVGElement: window.SVGElement, Node: window.Node, localStorage: window.localStorage, requestAnimationFrame: window.requestAnimationFrame?.bind(window), cancelAnimationFrame: window.cancelAnimationFrame?.bind(window), getComputedStyle: window.getComputedStyle.bind(window) })) {
  if (value === undefined) continue
  try { Object.defineProperty(globalThis, key, { value, configurable: true, writable: true }) } catch {}
}

const runtimeErrors = []
window.addEventListener('error', (event) => runtimeErrors.push(event.error?.stack || event.message))
process.on('unhandledRejection', (reason) => runtimeErrors.push(`rejet non géré : ${reason?.stack || reason}`))
try {
  await import(pathToFileURL(entryPath).href)
} catch (error) {
  check('exécution du bundle construit', false, error?.stack || String(error))
  process.exit(1)
}
check('exécution du bundle construit', true, entryMatch[1])
await new Promise((resolve) => setTimeout(resolve, 1500))
const text = window.document.body.textContent || ''
for (const marker of ['Explorer', 'Trajet', 'Alertes', 'Paramètres', 'GUIDE DE DÉPLACEMENT']) check(`montage de l’application — ${marker}`, text.includes(marker))
check('frontière d’erreur non déclenchée au démarrage', !text.includes('pas pu afficher'), runtimeErrors.length ? `${runtimeErrors.length} erreur(s) runtime` : '')

for (const network of ['DDD', 'AFTU']) {
  const button = [...window.document.querySelectorAll('button')].find((candidate) => { const label = (candidate.getAttribute('aria-label') || '').toUpperCase(); return network === 'DDD' ? label.includes('DDD') : label.includes('AFTU') })
  check(`bouton réseau ${network}`, Boolean(button))
  if (!button) continue
  const summaryPath = join(dist, 'data', 'passbi', `${network.toLowerCase()}-summary.json`)
  const summary = JSON.parse(readFileSync(summaryPath, 'utf8'))
  const smokeDayStart = Date.parse('2026-12-09T00:00:00Z')
  const smokeWeekday = 2 // mercredi 9 décembre 2026
  const scheduledRows = summary.weekdays?.[smokeWeekday] ?? []
  const scheduledSeconds = scheduledRows.map(row => Number(row[0])).filter(Number.isFinite)
  if (scheduledSeconds.length === 0) {
    check(`départs programmés disponibles pour ${network}`, false, 'aucun départ dans le résumé du jour')
    continue
  }
  const firstScheduledAt = smokeDayStart + Math.min(...scheduledSeconds) * 1000
  const lastScheduledAt = smokeDayStart + Math.max(...scheduledSeconds) * 1000
  await advanceSmokeClock(new Date(firstScheduledAt - 15 * 60_000).toISOString())
  button.click()
  await new Promise((resolve) => setTimeout(resolve, 250))
  const pageText = window.document.body.textContent || ''
  check(`sélection réseau ${network} sans écran fatal`, !pageText.includes('pas pu afficher'))
  check(`aucun second panneau horaire pour ${network}`, !window.document.querySelector('.passbi-countdown-board'))
  const item = window.document.querySelector(network === 'DDD' ? '.network-item-ddd' : '.network-item-aftu_tata')
  const header = item?.querySelector(':scope > .network-summary-header')
  const deadline = performance.now() + 10_000
  while (header && !header.querySelector(':scope > .network-summary-passage[role="timer"]') && performance.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 100))
  const timers = header ? [...header.querySelectorAll('.network-summary-passage[role="timer"]')] : []
  check(`prochain compte à rebours fixe visible pour ${network}`, timers.length === 1, `${timers.length} compteur(s)`)
  check(`aucune liste défilante pour ${network}`, !header?.querySelector('.network-summary-lines'))
  check(`aucun demi-arc avant la reprise du service ${network}`, timers.length === 1 && timers.every(timer => !timer.querySelector('.station-board-double-apostrophe')))
}

// Les frontières sont dérivées des départs réellement présents dans chaque résumé
// horaire de build : aucun horaire de première/dernière course n'est supposé.
for (const network of ['DDD', 'AFTU']) {
  const summaryPath = join(dist, 'data', 'passbi', `${network.toLowerCase()}-summary.json`)
  const summary = JSON.parse(readFileSync(summaryPath, 'utf8'))
  const smokeDayStart = Date.parse('2026-12-09T00:00:00Z')
  const scheduledRows = summary.weekdays?.[2] ?? []
  const scheduledSeconds = scheduledRows.map(row => Number(row[0])).filter(Number.isFinite)
  if (scheduledSeconds.length === 0) continue
  const firstScheduledAt = smokeDayStart + Math.min(...scheduledSeconds) * 1000
  const lastScheduledAt = smokeDayStart + Math.max(...scheduledSeconds) * 1000
  const header = window.document.querySelector(network === 'DDD' ? '.network-item-ddd > .network-summary-header' : '.network-item-aftu_tata > .network-summary-header')

  await advanceSmokeClock(new Date(firstScheduledAt - 15 * 60_000).toISOString())
  let passage = header?.querySelector('.network-summary-passage[role="timer"]')
  check(`reprise annoncée 15 minutes avant le premier départ pour ${network}`, passage?.getAttribute('aria-label')?.includes('15 min') === true || passage?.textContent?.includes('15 min') === true)
  check(`aucun demi-arc avant le premier départ pour ${network}`, !passage?.querySelector('.station-board-double-apostrophe'))

  const duringServiceAt = firstScheduledAt + Math.max(1, Math.floor((lastScheduledAt - firstScheduledAt) / 2))
  await advanceSmokeClock(new Date(duringServiceAt).toISOString())
  passage = header?.querySelector('.network-summary-passage[role="timer"]')
  check(`compte à rebours pendant la plage programmée pour ${network}`, passage?.getAttribute('role') === 'timer')
  check(`demi-arcs pendant la plage programmée pour ${network}`, Boolean(passage?.querySelector('.station-board-double-apostrophe')))

  await advanceSmokeClock(new Date(lastScheduledAt + 60_000).toISOString())
  passage = header?.querySelector('.network-summary-passage')
  check(`aucun compte à rebours après le dernier départ pour ${network}`, !header?.querySelector('.network-summary-passage[role="timer"]'))
  check(`fin de service après le dernier départ pour ${network}`, passage?.getAttribute('role') === 'status' && passage.textContent?.includes('Fin de service') === true)
  check(`aucun demi-arc après le dernier départ pour ${network}`, !passage?.querySelector('.station-board-double-apostrophe'))
}

for (const error of runtimeErrors.slice(0, 3)) console.error(error)
process.exit(failures.length > 0 ? 1 : 0)
