#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { assessVesselPosition, extractVesselIdentity, normalizeVesselName } from './public_vesseltrack_ais_validation.mjs';

const OUT = 'artifacts/public-vesseltrack-dakar-ais';
await mkdir(OUT, { recursive: true });
const base = 'https://www.vesseltrack.net/api';
const requests = [
  { key: 'stats', url: `${base}/stats` },
  { key: 'map_dakar', url: `${base}/vessels/map?bbox=-17.55,14.55,-17.25,14.85&limit=500&show_unknown=1` },
  { key: 'map_destination_dakar', url: `${base}/vessels/map?destination=Dakar&limit=100&show_unknown=1` },
  { key: 'search_coumba_castel', url: `${base}/vessels/search?q=COUMBA%20CASTEL&limit=20` },
  { key: 'search_beer', url: `${base}/vessels/search?q=BEER&limit=20` },
  { key: 'search_b_joseph_ndiaye', url: `${base}/vessels/search?q=JOSEPH%20NDIAYE&limit=20` },
  { key: 'search_b_joseph_mmsi', url: `${base}/vessels/search?q=663334000&limit=5` },
  { key: 'search_coumba_imo', url: `${base}/vessels/search?q=9099121&limit=5` },
  { key: 'search_dakar', url: `${base}/vessels/search?q=DAKAR&limit=50` },
  { key: 'search_goree', url: `${base}/vessels/search?q=GOREE&limit=50` },
];
const evidence = {
  retrievedAt: new Date().toISOString(),
  provider: 'VesselTrack',
  sourceFeed: 'AISstream.io terrestrial receivers (as described by provider)',
  documentation: 'https://www.vesseltrack.net/api-docs',
  about: 'https://www.vesseltrack.net/about',
  terms: 'https://www.vesseltrack.net/terms',
  access: 'Documented public endpoints; anonymous GET only; no cookie, session, API key, account or private endpoint.',
  limits: 'One small Dakar-area map query, one destination-Dakar map filter, seven targeted searches and one feed-status query; stop on HTTP 429 and respect Retry-After.',
  safety: 'Informational only, never for navigation or safety-critical decisions. No auto-publication to passenger app.',
  candidates: [
    { expectedName: 'COUMBA CASTEL', searchKey: 'search_coumba_castel' },
    { expectedName: 'BEER', searchKey: 'search_beer' },
    { expectedName: 'B. JOSEPH NDIAYE', searchKeys: ['search_b_joseph_ndiaye', 'search_b_joseph_mmsi'] },
    { expectedName: 'COUMBA CASTEL', searchKeys: ['search_coumba_castel', 'search_coumba_imo'] },
  ],
  responses: {},
};
for (const item of requests) {
  try {
    const response = await fetch(item.url, {
      headers: { accept: 'application/json', 'user-agent': 'DakarBus-public-source-audit/1.0' },
      signal: AbortSignal.timeout(20000),
    });
    const raw = await response.text();
    await writeFile(`${OUT}/${item.key}.json`, raw + '\n');
    evidence.responses[item.key] = { url: item.url, status: response.status, ok: response.ok };
    if (response.status === 429) {
      evidence.responses[item.key].retryAfter = response.headers.get('retry-after');
      evidence.stoppedAtRateLimit = true;
      break;
    }
    if (!response.ok) {
      evidence.responses[item.key].error = raw.slice(0, 500);
      continue;
    }
    try { evidence.responses[item.key].data = JSON.parse(raw); }
    catch { evidence.responses[item.key].parseError = 'Response was not JSON'; }
  } catch (error) {
    evidence.responses[item.key] = { url: item.url, error: String(error?.message ?? error) };
  }
  await new Promise(resolve => setTimeout(resolve, 1200));
}
const map = evidence.responses.map_dakar?.data ?? {};
const mapRows = Array.isArray(map.vessels) ? map.vessels : [];
for (const candidate of evidence.candidates) {
  const found = (candidate.searchKeys ?? [candidate.searchKey]).flatMap(key => {
    const rows = evidence.responses[key]?.data?.vessels;
    return Array.isArray(rows) ? rows : [];
  });
  candidate.searchMatches = found.map(extractVesselIdentity);
  const exact = found.filter(row => normalizeVesselName(extractVesselIdentity(row).name) === normalizeVesselName(candidate.expectedName));
  candidate.mapMatches = [];
  for (const match of exact) {
    const id = extractVesselIdentity(match);
    const mapRow = mapRows.find(row => String(extractVesselIdentity(row).mmsi) === id.mmsi && id.mmsi);
    if (mapRow) {
      const assessment = assessVesselPosition(mapRow, candidate.expectedName);
      candidate.mapMatches.push({ assessment, rawMapRecord: mapRow });
    }
  }
  candidate.verifiedFreshPositions = candidate.mapMatches.filter(x => x.assessment.usableAsLivePosition).length;
  candidate.status = candidate.verifiedFreshPositions > 0 ? 'fresh_position_identity_matched' :
    (exact.length > 0 ? 'identity_found_but_no_fresh_position' : 'no_exact_identity_match');
}
evidence.feedMode = map.freshness?.mode ?? evidence.responses.stats?.data?.feed?.mode ?? 'unknown';
evidence.mapAsOf = map.asOf ?? map.freshness?.asOf ?? null;
evidence.mapRows = mapRows.length;
evidence.verifiedFreshCandidatePositions = evidence.candidates.reduce((n, c) => n + c.verifiedFreshPositions, 0);
await writeFile(`${OUT}/manifest.json`, JSON.stringify(evidence, null, 2) + '\n');
await writeFile(`${OUT}/README.md`, [
  '# Public VesselTrack AIS snapshot — Dakar/Gorée candidates',
  '',
  'Uses only documented public endpoints with anonymous GET requests.',
  'No credentials, browser cookies, private endpoints or access-control workarounds.',
  'The map snapshot is restricted to a small Dakar bounding box; a destination-Dakar map filter and targeted searches for ferry names, known IMO/MMSI identifiers, Dakar and Goree are also checked.',
  'A candidate is accepted only when the exact normalized vessel name, MMSI, valid coordinates and a per-vessel timestamp no older than 15 minutes are all present.',
  'A globally fresh AIS feed alone is not sufficient to certify a particular vessel position.',
  'Raw responses are retained for audit only; they are not published in the passenger app.',
  '',
  'See manifest.json for source status, response codes and candidate assessments.',
].join('\n') + '\n');
console.log(JSON.stringify({
  retrievedAt: evidence.retrievedAt,
  feedMode: evidence.feedMode,
  mapRows: evidence.mapRows,
  verifiedFreshCandidatePositions: evidence.verifiedFreshCandidatePositions,
  candidates: evidence.candidates.map(c => ({ name: c.expectedName, status: c.status, searchMatches: c.searchMatches, mapMatches: c.mapMatches.map(x => x.assessment) })),
  responses: Object.fromEntries(Object.entries(evidence.responses).map(([k,v]) => [k,{status:v.status,error:v.error,retryAfter:v.retryAfter}])),
}, null, 2));
