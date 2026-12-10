#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';

export function normalizeFeedList(body) {
  if (Array.isArray(body)) return body;
  for (const key of ['data', 'feeds', 'results', 'items']) {
    if (Array.isArray(body?.[key])) return body[key];
  }
  return [];
}

function safeUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    url.search = '';
    url.hash = '';
    return url.href;
  } catch { return null; }
}

export function summarizeSenegalFeeds(body) {
  const feeds = normalizeFeedList(body);
  const senegal = feeds.filter(feed => {
    const locations = Array.isArray(feed.locations) ? feed.locations : [];
    return locations.some(location => String(location.country_code ?? '').toUpperCase() === 'SN');
  });
  const summarized = senegal.map(feed => {
    const latest = feed.latest_dataset ?? {};
    const dataType = String(feed.data_type ?? feed.dataType ?? '').toLowerCase();
    const urls = [
      ...(Array.isArray(latest.urls) ? latest.urls : []),
      ...(Array.isArray(feed.urls) ? feed.urls : []),
      feed.url,
      feed.download_url,
    ].map(safeUrl).filter(Boolean);
    return {
      id: feed.id ?? null,
      provider: feed.provider ?? feed.name ?? null,
      dataType,
      status: feed.status ?? null,
      locations: (feed.locations ?? []).filter(location => String(location.country_code ?? '').toUpperCase() === 'SN')
        .map(location => ({ countryCode: location.country_code, municipality: location.municipality ?? null })),
      license: latest.license ?? feed.license ?? null,
      latestDatasetUpdatedAt: latest.latest_dataset_time ?? latest.updated_at ?? latest.timestamp ?? null,
      publicUrls: [...new Set(urls)],
      hasVehiclePositionsType: /realtime|gtfs.?rt|vehicle.?position/i.test(dataType),
    };
  });
  return {
    catalogFeedCount: feeds.length,
    senegalFeedCount: summarized.length,
    senegalRealtimeFeedCount: summarized.filter(feed => feed.hasVehiclePositionsType).length,
    realtimeCandidates: summarized.filter(feed => feed.hasVehiclePositionsType),
    feeds: summarized,
  };
}

async function main() {
  const out = 'artifacts/public-mobility-database-senegal';
  await mkdir(out, { recursive: true });
  const url = 'https://api.mobilitydatabase.org/v1/gtfs_feeds?country_code=SN';
  const manifest = {
    checkedAt: new Date().toISOString(),
    source: 'Mobility Database public feed catalog',
    endpoint: url,
    access: 'Anonymous public GET; no account, token, cookies or private endpoint.',
    purpose: 'Find catalogued Senegal GTFS-Realtime feeds that might publish public vehicle positions.',
    status: 'unavailable',
  };
  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json', 'user-agent': 'DakarBus-public-feed-catalog-audit/1.0' },
      signal: AbortSignal.timeout(20000),
    });
    manifest.httpStatus = response.status;
    if (!response.ok) throw new Error(`Catalog HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
    const body = await response.json();
    const summary = summarizeSenegalFeeds(body);
    manifest.status = 'downloaded';
    Object.assign(manifest, summary);
    await writeFile(`${out}/catalog-response.json`, JSON.stringify(body, null, 2) + '\\n');
  } catch (error) {
    manifest.error = String(error?.message ?? error);
  }
  await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\\n');
  await writeFile(`${out}/README.md`, [
    '# Public Mobility Database Senegal feed catalog audit',
    '',
    'One anonymous GET to the catalog endpoint filtered to country code SN.',
    'Catalogued static GTFS and GTFS-Realtime feeds are distinguished; catalog presence does not itself prove a live vehicle-position feed.',
    'No feed endpoint is called by this audit and no production data is changed.',
    '',
    'See manifest.json.',
  ].join('\\n') + '\\n');
  console.log(JSON.stringify({
    checkedAt: manifest.checkedAt,
    status: manifest.status,
    httpStatus: manifest.httpStatus,
    catalogFeedCount: manifest.catalogFeedCount,
    senegalFeedCount: manifest.senegalFeedCount,
    senegalRealtimeFeedCount: manifest.senegalRealtimeFeedCount,
    realtimeCandidates: manifest.realtimeCandidates,
    error: manifest.error,
  }, null, 2));
}
if (import.meta.url === new URL(`file://${process.argv[1]}`).href) await main();
