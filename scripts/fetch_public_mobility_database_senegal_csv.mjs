#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { summarizeSenegalRealtimeCsv } from './public_mobility_database_csv.mjs';

const out = 'artifacts/public-mobility-database-senegal-csv';
await mkdir(out, { recursive: true });
const url = 'https://files.mobilitydatabase.org/feeds_v2.csv';
const manifest = {
  checkedAt: new Date().toISOString(),
  source: 'Mobility Database public CSV catalog',
  url,
  access: 'Anonymous public CSV download; no OAuth token, account, cookie or private API.',
  purpose: 'Find Senegal GTFS-Realtime feeds with vehicle-position entities and no declared authentication.',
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
  const summary = summarizeSenegalRealtimeCsv(csv);
  manifest.status = 'downloaded';
  Object.assign(manifest, summary);
  manifest.csvBytes = Buffer.byteLength(csv);
  await writeFile(`${out}/senegal-realtime-feeds.json`, JSON.stringify(summary, null, 2) + '\n');
} catch (error) {
  manifest.error = String(error?.message ?? error);
}
await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(`${out}/README.md`, [
  '# Mobility Database Senegal GTFS-Realtime catalog',
  '',
  'Uses the public feeds_v2.csv download; no API account or OAuth token is used.',
  'Only Senegal rows whose data_type is GTFS-Realtime are retained.',
  'Vehicle positions are identified by entity_type vp. A public candidate additionally requires authentication_type 0 (or empty/default), active/unspecified status, and a direct download URL.',
  'The candidate feed URLs are catalog metadata only; this script does not call any realtime feed and does not infer that a feed is currently publishing positions.',
  '',
  'See manifest.json and senegal-realtime-feeds.json.',
].join('\n') + '\n');
console.log(JSON.stringify({
  checkedAt: manifest.checkedAt,
  status: manifest.status,
  httpStatus: manifest.httpStatus,
  csvRowCount: manifest.csvRowCount,
  senegalRealtimeFeedCount: manifest.senegalRealtimeFeedCount,
  vehiclePositionFeedCount: manifest.vehiclePositionFeedCount,
  publicNoAuthVehiclePositionCandidateCount: manifest.publicNoAuthVehiclePositionCandidateCount,
  publicCandidates: manifest.publicCandidates,
  error: manifest.error,
}, null, 2));
