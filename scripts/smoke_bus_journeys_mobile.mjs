#!/usr/bin/env node
// Run against the built SPA. Use an external browser as for smoke_bus_boards_mobile.
import assert from 'node:assert/strict'
import { journeyMapRows } from './lib/mapPointSmoke.mjs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const previewUrl = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/dkrBus-apps/'
const require = createRequire(resolve(process.env.BROWSER_TOOLS ?? '.', 'package.json'))
const { chromium } = require('playwright-core')
const binary = process.env.CHROMIUM_PATH ? null : (await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href)).default
for (const theme of ['light','dark']) {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH ?? await binary.executablePath(),args:binary?.args})
  try {
    const page = await browser.newPage({viewport:{width:393,height:852},isMobile:true,reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Africa/Dakar',colorScheme:theme,serviceWorkers:'block',
      permissions:['geolocation'],geolocation:{latitude:14.6890347,longitude:-17.4577499}})
    page.setDefaultTimeout(10000)
    const errors=[], apiTrips=[]; page.on('pageerror', e=>errors.push(e.message))
    await page.route('**/api/**', r=>{ if (new URL(r.request().url()).pathname==='/api/journeys') apiTrips.push(r.request().url()); return r.fulfill({status:404,contentType:'application/json',body:'{}'}) })
    await page.route(/^https:\/\//, r => new URL(r.request().url()).origin === new URL(previewUrl).origin ? r.fallback() : r.abort())
    await page.clock.install({time:new Date('2026-11-19T18:59:59Z')})
    await page.clock.pauseAt(new Date('2026-11-19T19:00:00Z'))
    await page.goto(previewUrl, {waitUntil:'domcontentloaded'})
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme)
    await page.locator('.mobile-nav').getByRole('button',{name:/trajet/i}).click()
    // Trajet may be opened from a shortcut that already expands the search.
    // Open the launcher only when it is actually collapsed; never click the
    // submit action by an overlapping accessible name.
    const launcher=page.locator('.route-search-launcher')
    if (await launcher.isVisible()) await launcher.click()
    await page.getByRole('combobox',{name:'Départ du trajet'}).waitFor({state:'visible'})
    assert.equal(await page.getByRole('group',{name:'Type de calcul'}).count(),0, 'obsolete timetable mode must stay removed')
    const date=page.getByLabel('Date et heure de départ à Dakar'), strict=page.getByLabel(/Uniquement les parcours sans marches vérifiés/)
    await date.fill('2026-11-19T19:00')
    async function choose(field, name) {
      const group = page.locator(field === 'Départ' ? '.route-origin-group' : '.route-destination-group')
      let input = group.getByRole('combobox', { name: field + ' du trajet' })
      if (await input.count() === 0) {
        const clear = group.getByRole('button', { name: field === 'Départ' ? 'Retirer le départ' : 'Retirer la destination' })
        if (await clear.count()) await clear.click()
      }
      await input.waitFor({ state: 'visible' })
      await input.fill(name)
      await page.getByRole('listbox',{name:new RegExp(field+' :')}).getByRole('option',{name:new RegExp('^'+name+' · DDD 1')}).click()
    }
    await choose('Départ','École Manguiers'); await choose('Arrivée','Stade Iba Mar Diop')
    const geo=page.getByRole('region',{name:'Itinéraires sur tracés vérifiés'}), ride=geo.getByRole('heading',{name:'Votre trajet'})
    const boards=async ()=>(await journeyMapRows(page)).filter(p=>p.kind.startsWith('Montée · '))
    await page.getByRole('button',{name:'Rechercher mon itinéraire'}).click(); await ride.waitFor()
    assert.equal((await boards()).length,1); assert.match(await geo.innerText(),/SEUL PARCOURS CALCULABLE[^]*≈ 15 min/)
    assert.match(await geo.innerText(),/19:06/); assert.match(await geo.innerText(),/19:14/)
    const clock=geo.locator('.is-selected .leg-clock time').first(), sent=apiTrips.length
    assert.equal(await clock.textContent(),'6:38'); assert.equal(await clock.evaluate(e=>getComputedStyle(e).color),theme==='dark'?'rgb(0, 177, 64)':'rgb(0, 122, 45)')
    await page.clock.runFor(1000); assert.equal(await clock.textContent(),'6:37'); assert.equal(apiTrips.length,sent)
    await page.clock.resume()
    await page.getByRole('button',{name:'DDD actif',exact:true}).click(); await ride.waitFor({state:'detached'})
    await page.getByRole('button',{name:'DDD désactivé',exact:true}).click(); await ride.waitFor()
    await strict.check(); await ride.waitFor({state:'detached'}); await strict.uncheck(); await ride.waitFor()
    for (const d of ['2026-11-19T21:29','2026-11-22T19:00']) { await date.fill(d); await ride.waitFor({state:'detached'}) }
    await date.fill('2026-11-19T19:00'); await ride.waitFor()
    const swap=page.getByRole('button',{name:'Inverser départ et destination'}); await swap.click(); await ride.waitFor({state:'detached'}); await swap.click(); await ride.waitFor()
    await page.getByRole('button',{name:'Utiliser ma position comme départ'}).click(); await ride.waitFor({state:'detached'}); await geo.getByText(/Accès à pied non vérifié entre/).first().waitFor()
    assert.equal(await page.getByRole('group',{name:'Type de calcul'}).count(),0, 'timetable-only mode must not return')
    assert.equal(await page.getByRole('region',{name:'Carte de Dakar'}).count(),1)
    const submit=page.getByRole('button',{name:'Rechercher mon itinéraire'})
    await date.fill('2026-11-19T19:00')
    await choose('Départ','École Manguiers'); await choose('Arrivée','El Malick Sandaga'); await submit.click(); await ride.waitFor()
    assert.match(await geo.innerText(),/19:19/); assert.match((await boards())[0].name,/Manguiers/)
    await choose('Départ','PMI Médina'); await choose('Arrivée','Rue 37 × Blaise Diagne'); await submit.click(); await ride.waitFor()
    assert.match(await geo.innerText(),/19:05[^]*19:06/); assert.match(await geo.innerText(),/290 m/)
    // A delayed GPS callback updates the selected departure in the expanded
    // planner; it must not trigger an unrelated journey request.
    await page.evaluate(()=>Object.defineProperty(navigator.geolocation,'getCurrentPosition',{configurable:true,value: success=>{
      window.releaseOrigin=()=>success({coords:{latitude:14.6890347,longitude:-17.4577499,accuracy:5}})
    }}))
    const tripsBeforeLocation=apiTrips.length
    await page.getByRole('button',{name:'Utiliser ma position comme départ'}).click()
    await page.waitForFunction(()=>typeof window.releaseOrigin==='function')
    await page.evaluate(()=>window.releaseOrigin())
    await page.waitForFunction(()=>document.querySelector('.route-origin-group')?.textContent?.includes('Ma position'))
    assert.equal(apiTrips.length,tripsBeforeLocation)
    assert.equal(await page.getByRole('group',{name:'Type de calcul'}).count(),0)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    assert.deepEqual(errors,[]); console.log('393 × 852 · '+theme+' : 3 trajets directs, filtres, GPS différé, mode Maristes absent et aucun débordement OK')
  } finally { await browser.close() }
}
