#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { summarizeSenegalGtfsCsv, summarizeSenegalRealtimeCsv } from './public_mobility_database_csv.mjs';

const out = 'artifacts/public-mobility-database-senegal-csv';
await mkdir(out, { recursive: true });
const url = 'https://files.mobilitydatabase.org/feeds_v2.csv';
const manifest = {
  checkedAt: new Date().toISOString(),
  source: 'Mobility Database public CSV catalog',
  url,
  access: 'Anonymous public CSV download; no OAuth token, account, cookie or private API.',
  purpose: 'Find Senegal static GTFS feeds for schedule/stop research and GTFS-Realtime vehicle-position feeds.',
  status: 'unavailable',
};
try {
  const response = await fetch(url, {
    headers: { accept: 'text/csv,text/plain,*/*', 'user-agent': 'DakarBus-public-feed-catalog-audit/1.0' },
    signal: AbortSignal.timeout(30000),
  });
  manifest.httpStatus = response.status;
  if (!response.ok) throw new Error(`CSV HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const csv = await response.text();
  const summary = summarizeSenegalGtfsCsv(csv);
  const realtime = summarizeSenegalRealtimeCsv(csv);
  manifest.status = 'downloaded';
  Object.assign(manifest, summary);
  manifest.csvBytes = Buffer.byteLength(csv);
  await writeFile(`${out}/senegal-gtfs-feeds.json`, JSON.stringify(summary, null, 2) + '\n');
  await writeFile(`${out}/senegal-realtime-feeds.json`, JSON.stringify(realtime, null, 2) + '\n');
} catch (error) {
  manifest.error = String(error?.message ?? error);
}
await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(`${out}/README.md`, [
  '# Mobility Database Senegal GTFS catalog',
  '',
  'Uses the public feeds_v2.csv download; no API account or OAuth token is used.',
  'Senegal static GTFS and GTFS-Realtime metadata are summarized separately.',
  'A static candidate requires explicit authentication_type 0, active/unspecified status and a direct URL.',
  'A realtime vehicle-position candidate additionally requires entity_type vp.',
  'Missing authentication metadata is unknown, not proof of anonymous access.',
  'No feed is downloaded by this catalog audit. A no-auth URL is not assumed to have an open reuse license.',
  '',
  'See manifest.json, senegal-gtfs-feeds.json and senegal-realtime-feeds.json.',
].join('\n') + '\n');
console.log(JSON.stringify({
  checkedAt: manifest.checkedAt,
  status: manifest.status,
  httpStatus: manifest.httpStatus,
  csvRowCount: manifest.csvRowCount,
  senegalGtfsFeedCount: manifest.senegalGtfsFeedCount,
  senegalStaticGtfsFeedCount: manifest.senegalStaticGtfsFeedCount,
  publicNoAuthStaticGtfsFeedCount: manifest.publicNoAuthStaticGtfsFeedCount,
  senegalRealtimeFeedCount: manifest.senegalRealtimeFeedCount,
  vehiclePositionFeedCount: manifest.vehiclePositionFeedCount,
  publicNoAuthVehiclePositionCandidateCount: manifest.publicNoAuthVehiclePositionCandidateCount,
  error: manifest.error,
}, null, 2));
