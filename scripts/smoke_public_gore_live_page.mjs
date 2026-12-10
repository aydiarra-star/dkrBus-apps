#!/usr/bin/env node
// Visit the public live page exactly as an anonymous browser would.
// Geolocation is denied, no buttons are clicked, and no raw coordinates or user data are persisted.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { summarizePublicSupabaseRows } from './public_gore_supabase_validation.mjs';

const require = createRequire(resolve(process.env.BROWSER_TOOLS ?? '.', 'package.json'));
const { chromium } = require('playwright-core');
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('CHROMIUM_PATH must point to the installed browser');

const outDir = 'artifacts/public-gore-live-browser';
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const result = {
  checkedAt: new Date().toISOString(),
  url: 'https://gaalgoree.sn/live',
  access: 'Anonymous public page view only; no login, cookies, credentials or private routes.',
  geolocation: 'Denied by browser context; no device coordinates can be sent.',
  interaction: 'No buttons clicked; GPS sharing is never activated.',
  requests: [],
  page: {},
};
try {
  const context = await browser.newContext({ permissions: [] });
  await context.addInitScript(() => {
    const denied = { code: 1, message: 'Geolocation disabled in public audit' };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition(_success, error) { error?.(denied); },
        watchPosition(_success, error) { error?.(denied); return -1; },
        clearWatch() {},
      },
    });
  });
  const page = await context.newPage();
  let consoleErrors = 0;
  let failedRequests = 0;
  page.on('console', message => { if (message.type() === 'error') consoleErrors += 1; });
  page.on('requestfailed', () => { failedRequests += 1; });
  page.on('response', async response => {
    try {
      const url = new URL(response.url());
      if (!url.hostname.endsWith('.supabase.co') || !url.pathname.startsWith('/rest/v1/')) return;
      const table = decodeURIComponent(url.pathname.split('/').pop() ?? '');
      if (!['positions_gps', 'departs'].includes(table)) return;
      const item = { table, method: response.request().method(), httpStatus: response.status() };
      if (response.status() === 200 && response.request().method() === 'GET') {
        const body = await response.json();
        const rows = Array.isArray(body) ? body : [];
        const summary = summarizePublicSupabaseRows(table, rows, Date.now());
        const ages = summary.sanitizedRows.map(row => row.ageSeconds).filter(Number.isFinite);
        item.rowCount = summary.rowCount;
        item.safeColumns = summary.safeColumns;
        item.rowsWithCoordinates = summary.sanitizedRows.filter(row => row.hasCoordinates).length;
        item.rowsWithFreshTimestamps = summary.sanitizedRows.filter(row => row.fresh).length;
        item.usableFreshPositions = summary.usableFreshPositions;
        item.minimumAgeSeconds = ages.length ? Math.min(...ages) : null;
      }
      result.requests.push(item);
    } catch {
      // Never persist response bodies, headers, keys, row identifiers or coordinates.
    }
  });
  const response = await page.goto(result.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(7000);
  const bodyText = await page.locator('body').innerText({ timeout: 10000 }).catch(() => '');
  const countMatch = bodyText.match(/(\d+)\s+positions?/i);
  result.page = {
    httpStatus: response?.status() ?? null,
    finalUrl: page.url(),
    title: await page.title().catch(() => null),
    visiblePositionCount: countMatch ? Number(countMatch[1]) : null,
    showsZeroPositions: /0\s+positions?/i.test(bodyText),
    reconnecting: /reconnexion/i.test(bodyText),
    shareMyPositionControlVisible: /partager ma position/i.test(bodyText),
    offlineQueueVisible: /en attente.{0,80}hors ligne/i.test(bodyText),
    consoleErrorCount: consoleErrors,
    failedRequestCount: failedRequests,
  };
  await context.close();
} finally {
  await browser.close();
}
await writeFile(`${outDir}/manifest.json`, JSON.stringify(result, null, 2) + '\n');
await writeFile(`${outDir}/README.md`, [
  '# Public Gorée live page — browser verification',
  '',
  'A normal anonymous page view was performed with geolocation denied.',
  'No user location was read or sent, no GPS-sharing control was clicked, and no private route was accessed.',
  'Only aggregate table counts and timestamp freshness are recorded. Raw rows, coordinates, names, IDs, headers and API keys are not persisted.',
  'See manifest.json.',
].join('\n') + '\n');
console.log(JSON.stringify(result, null, 2));
