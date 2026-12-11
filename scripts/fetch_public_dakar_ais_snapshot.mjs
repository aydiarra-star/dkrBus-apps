#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const out = 'artifacts/public-dakar-ais';
await mkdir(out, { recursive: true });
const center = { lat: 14.68275, lon: -17.42688 };
const radiusKm = 30;
const url = `https://api.facha.dev/v1/ship/radius/${center.lat}/${center.lon}/${radiusKm}`;
const retrievedAt = new Date();
const manifest = {
  retrievedAt: retrievedAt.toISOString(),
  source: 'Facha public AIS API',
  documentation: 'https://api-docs.facha.dev/',
  endpoint: url,
  access: 'Public unauthenticated GET; no cookies, credentials, tokens or private endpoints.',
  requestedArea: { center, radiusKm },
  classification: 'AIS vessel positions only; not bus GPS and not proof that a vessel serves Dakar–Gorée.',
  status: 'unavailable',
};
let rawText = '';
try {
  const response = await fetch(url, {
    method: 'GET',
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(25000),
  });
  manifest.httpStatus = response.status;
  manifest.contentType = response.headers.get('content-type');
  manifest.rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
  manifest.rateLimitLimit = response.headers.get('x-ratelimit-limit');
  manifest.rateLimitReset = response.headers.get('x-ratelimit-reset');
  manifest.retryAfter = response.headers.get('retry-after');
  rawText = await response.text();
  if (response.status === 429) manifest.status = 'rate_limited';
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${rawText.slice(0, 300)}`);
  const data = JSON.parse(rawText);
  if (!Array.isArray(data)) throw new Error('AIS response is not a JSON array');
  const valid = [];
  const invalid = [];
  for (const row of data) {
    const ts = Date.parse(row.timestamp);
    const lat = Number(row.latitude);
    const lon = Number(row.longitude);
    if (!Number.isFinite(ts) || !Number.isFinite(lat) || !Number.isFinite(lon) ||
        !Number.isInteger(Number(row.mmsi)) || Number(row.mmsi) <= 0 ||
        lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      invalid.push({ row, reason: 'missing_or_invalid_position_identity_timestamp' });
      continue;
    }
    const ageSeconds = Math.round((retrievedAt.getTime() - ts) / 1000);
    const toRad = n => n * Math.PI / 180;
    const dLat = toRad(lat - center.lat);
    const dLon = toRad(lon - center.lon);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(center.lat)) * Math.cos(toRad(lat)) * Math.sin(dLon / 2) ** 2;
    const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    valid.push({ ...row, ageSeconds, distanceFromDakarKm: Number(distanceKm.toFixed(2)),
      freshness: ageSeconds <= 900 ? 'fresh_under_15m' : ageSeconds <= 3600 ? 'aging_under_1h' : 'stale_over_1h' });
  }
  manifest.status = 'downloaded';
  manifest.count = data.length;
  manifest.validPositionCount = valid.length;
  manifest.invalidPositionCount = invalid.length;
  manifest.freshUnder15Minutes = valid.filter(v => v.ageSeconds >= -60 && v.ageSeconds <= 900).length;
  manifest.aging15To60Minutes = valid.filter(v => v.ageSeconds > 900 && v.ageSeconds <= 3600).length;
  manifest.staleOver1Hour = valid.filter(v => v.ageSeconds > 3600).length;
  manifest.futureTimestampCount = valid.filter(v => v.ageSeconds < -60).length;
  manifest.withinRequestedRadius = valid.filter(v => v.distanceFromDakarKm <= radiusKm + 2).length;
  manifest.possiblePassengerOrServiceVessels = valid.filter(v =>
    /passenger|ferry|pilot|tug|service|port tender/i.test(String(v.vesselType ?? ''))
  ).map(v => ({ mmsi: v.mmsi, name: v.name, vesselType: v.vesselType,
    latitude: v.latitude, longitude: v.longitude, timestamp: v.timestamp,
    ageSeconds: v.ageSeconds, speedOverGround: v.speedOverGround, destination: v.destination }));
  manifest.sha256 = createHash('sha256').update(rawText).digest('hex');
  await writeFile(`${out}/positions.json`, JSON.stringify(valid, null, 2) + '\n');
  await writeFile(`${out}/invalid-records.json`, JSON.stringify(invalid, null, 2) + '\n');
} catch (error) {
  manifest.error = String(error?.message ?? error);
  if (rawText) await writeFile(`${out}/response-error.txt`, rawText);
}
await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(`${out}/README.md`, [
  '# Dakar-area public AIS snapshot',
  '',
  'One public no-key AIS query centered on the Port of Dakar, within a 30 km radius.',
  'AIS positions are maritime transponder reports, not land-transport vehicle positions.',
  'A ship near Dakar is not assumed to be a Dakar–Gorée passenger chaloupe.',
  'Check each timestamp, vessel identity, type, route and freshness before any use.',
  'Respect HTTP 429 and the Retry-After header; this script never retries automatically.',
  'No extrapolation, interpolation or passenger-facing publication is performed here.',
  '',
  'See manifest.json and positions.json.',
].join('\n') + '\n');
console.log(JSON.stringify(manifest, null, 2));
if (manifest.status !== 'downloaded') process.exitCode = 1;
