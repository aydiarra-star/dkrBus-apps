#!/usr/bin/env node
// Mobile smoke for the passenger-facing timetable. The service countdown is
// the primary minute/hour label; a secondary seconds clock is forbidden.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const previewUrl = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/dkrBus-apps/'
const require = createRequire(resolve(process.env.BROWSER_TOOLS ?? '.', 'package.json'))
const { chromium } = require('playwright-core')
const binary = process.env.CHROMIUM_PATH ? null : (await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href)).default

for (const theme of ['light', 'dark']) {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH ?? await binary.executablePath(),
    args: binary?.args,
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 393, height: 852 }, isMobile: true,
      locale: 'fr-FR', timezoneId: 'Africa/Dakar',
      colorScheme: theme, serviceWorkers: 'block',
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/api/**', route => route.fulfill({ status: 404, contentType: 'application/json', body: '{}' }))
    await page.route(/^https:\/\//, route =>
      new URL(route.request().url()).origin === new URL(previewUrl).origin ? route.fallback() : route.abort())
    await page.clock.install({ time: new Date('2026-11-19T04:45:00Z') })
    await page.clock.pauseAt(new Date('2026-11-19T05:15:00Z'))
    await page.goto(previewUrl, { waitUntil: 'domcontentloaded' })
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme)

    const network = name => page.locator(`.network-item-${name} .network-summary-header`)
    const board = page.locator('.bus-board')
    const search = board.getByRole('searchbox')

    for (const [name, buttonName] of [['ddd', 'DDD'], ['aftu_tata', 'AFTU']]) {
      await network(name).click()
      const header = network(name)
      const summaryTimer = header.locator('[role="timer"]')
      assert.equal(await summaryTimer.count(), 1, `${buttonName}: un seul compteur principal`)
      assert.equal(await header.locator('time, .passage-remaining').count(), 0)
      assert.equal(await header.locator('.station-board-double-apostrophe').count(), 0,
        `${buttonName}: aucun demi-arc avant la reprise du service`)
      const summaryText = await summaryTimer.innerText()
      assert.match(summaryText, /\d+\s*(?:min|h)/)
      assert.doesNotMatch(summaryText, /\d+:\d{2}/)

      await search.fill(name === 'ddd' ? '7' : '73')
      const line = board.locator('[data-line-code]').first()
      assert.equal(await line.count(), 1)
      const directions = line.locator('.station-board-direction-toggle')
      assert(await directions.count() >= 1)
      await directions.first().click()
      const rows = board.locator('.bus-occurrences li')
      assert(await rows.count() > 0)
      assert.equal(await rows.locator('time, .passage-remaining').count(), 0,
        `${buttonName}: aucun compteur secondaire en secondes`)
      for (const timer of await rows.locator('[role="timer"]').all()) {
        const value = await timer.locator('strong').innerText()
        assert.match(value, /^(?:\d+ min|\d+ h(?: \d{1,2})?)$/)
        assert.doesNotMatch(value, /\d+:\d{2}/)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    }

    // Retain broad line/direction coverage while asserting the new
    // minute-only presentation (rather than the removed seconds sub-clock).
    async function inspectLine(networkName, code) {
      const networkHeader = network(networkName)
      if (await networkHeader.getAttribute('aria-pressed') !== 'true') await networkHeader.click()
      await search.fill(code)
      const line = board.locator(`[data-line-code="${code}"]`).first()
      assert.equal(await line.count(), 1, `${networkName} ${code}: fiche trouvée`)
      const directions = line.locator('.station-board-direction-toggle')
      const count = await directions.count()
      assert(count > 0, `${networkName} ${code}: au moins un sens`)
      for (let index = 0; index < count; index++) {
        await directions.nth(index).click()
        const panel = board.locator('.bus-occurrences').last()
        const rows = panel.locator('li')
        if (await rows.count() === 0) {
          // A direction explicitly marked unavailable must remain pending;
          // do not invent stop ranks merely to satisfy the smoke test.
          assert(await panel.locator('.station-board-itinerary-pending').count() === 1,
            `${networkName} ${code}: absence de rangs expliquée`)
          continue
        }
        assert.equal(await rows.locator('time, .passage-remaining').count(), 0,
          `${networkName} ${code}: aucune horloge secondaire`)
        const unconfirmed = rows.filter({
          has: page.getByText('Projection non confirmée', { exact: true })
        })
        assert.equal(
          await unconfirmed.locator('.station-board-double-apostrophe').count(),
          0,
          `${networkName} ${code}: aucun demi-arc sur une projection non confirmée`
        )
        assert.equal(
          await unconfirmed.locator('[role="timer"]').count(),
          0,
          `${networkName} ${code}: aucune projection non confirmée présentée comme un compte à rebours`
        )
        for (const timer of await rows.locator('[role="timer"]').all()) {
          const label = await timer.locator('strong').innerText()
          assert.match(label, /^(?:\d+ min|\d+ h(?: \d{1,2})?)$/)
          assert.doesNotMatch(label, /\d+:\d{2}|\d+ s/i)
          const arcs = timer.locator('.station-board-double-apostrophe')
          const upcoming = await timer.evaluate(el => el.classList.contains('is-upcoming'))
          assert.equal(await arcs.count(), upcoming ? 0 : 1)
        }
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    }

    for (const code of ['7', '16A', '319']) await inspectLine('ddd', code)
    for (const code of ['58', '57', '84']) await inspectLine('aftu_tata', code)
    await board.getByRole('button', { name: 'TATA', exact: true }).click()
    // The TATA switch turns the estimates off; re-enable them so the rows
    // inspected below really contain an unconfirmed projection — otherwise
    // the targeted assertions would never match anything.
    await board.getByRole('checkbox', { name: 'Inclure les passages estimés' }).check()
    await inspectLine('aftu_tata', '60')
    await board.getByRole('button', { name: 'AFTU', exact: true }).click()
    for (const code of ['1', '53']) await inspectLine('aftu_tata', code)

    // During service, the demi-arcs may appear only alongside a primary
    // active-service countdown. They are never a separate timer.
    await page.clock.pauseAt(new Date('2026-11-19T19:00:00Z'))
    await page.clock.runFor(1000)
    await network('ddd').click()
    await search.fill('7')
    const activeLine = board.locator('[data-line-code]').first()
    await activeLine.locator('.station-board-direction-toggle').first().click()
    const activeRows = board.locator('.bus-occurrences li')
    assert(await activeRows.count() > 0)
    assert.equal(await activeRows.locator('time, .passage-remaining').count(), 0)
    const activeTimers = activeRows.locator('[role="timer"]')
    assert(await activeTimers.count() > 0)
    for (const timer of await activeTimers.all()) {
      const label = await timer.locator('strong').innerText()
      assert.match(label, /^(?:\d+ min|\d+ h(?: \d{1,2})?)$/)
      const arcs = timer.locator('.station-board-double-apostrophe')
      assert.equal(await arcs.count(), 1, 'l’arc appartient au compteur principal actif')
    }

    // After the published service window, the summary must not keep an
    // active countdown or demi-arcs for a later service day.
    await page.clock.pauseAt(new Date('2026-11-19T23:30:00Z'))
    await page.clock.runFor(1000)
    for (const name of ['ddd', 'aftu_tata']) {
      const header = network(name)
      assert.equal(await header.locator('[role="timer"]').count(), 0,
        `${name}: aucun compte à rebours après la fin du service`)
      assert.equal(await header.locator('.station-board-double-apostrophe').count(), 0,
        `${name}: aucun demi-arc après la fin du service`)
    }

    assert.deepEqual(errors, [])
    console.log(`393 × 852 · ${theme} : compteurs principaux en minutes/heures, aucun secondaire en secondes, arcs absents avant reprise et présents en service OK`)
  } finally {
    await browser.close()
  }
}
