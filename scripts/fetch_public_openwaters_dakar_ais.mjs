#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = 'https://ais.openwaters.io/v1';
const UA = 'DakarBus-public-source-audit/1.0 (https://github.com/aydiarra-star/dkrBus-apps)';
const CANDIDATES = new Map([
  ['B JOSEPH NDIAYE', { expectedMmsi: '663334000', route: 'Dakar-Gorée candidate', identityStatus: 'unverified' }],
  ['COUMBA CASTEL', { expectedMmsi: null, route: 'Dakar-Gorée candidate', identityStatus: 'historical name; current MMSI unverified' }],
  ['BEER', { expectedMmsi: null, route: 'Dakar-Gorée candidate', identityStatus: 'historical name; current MMSI unverified' }],
  ['AUGUSTIN ELIMANE LY', { expectedMmsi: null, route: 'Dakar-Gorée candidate', identityStatus: 'historical name; current MMSI unverified' }],
  ['ALINE SITOE DIATTA', { expectedMmsi: '663036000', route: 'Dakar-Ziguinchor', identityStatus: 'verified; not Gorée shuttle' }],
  ['AGUENE', { expectedMmsi: '663096000', route: 'Dakar-Ziguinchor', identityStatus: 'verified COSAMA passenger ferry; not Gorée shuttle' }],
  ['PELICAN PRIDE', { expectedMmsi: '572741220', route: 'Dakar-Sangomar offshore support', identityStatus: 'verified oil-service PSV; not Gorée shuttle' }],
  ['IB ATLANTIC III', { expectedMmsi: '341926001', route: 'Lomé', identityStatus: 'verified passenger ship with reported destination Lomé; not Gorée shuttle' }],
  ['STAPEM VAQUITA', { expectedMmsi: '538010244', route: 'Dakar offshore crew boat', identityStatus: 'verified offshore crew boat; not Gorée shuttle' }],
  ['DIAMBOGNE', { expectedMmsi: null, route: 'unknown', identityStatus: 'AIS-catcher passenger-vessel candidate' }],
]);

export function normalizeAisName(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
export function assessOpenWatersFeature(feature, nowMs = Date.now(), responseAttribution = null) {
  const properties = feature?.properties ?? {};
  const [lon, lat] = Array.isArray(feature?.geometry?.coordinates) ? feature.geometry.coordinates : [];
  const coordinatesValid = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180;
  const seen = properties.seen ?? properties.time ?? null;
  const seenMs = Date.parse(String(seen ?? ''));
  const timestampValid = Number.isFinite(seenMs);
  const ageSeconds = timestampValid ? Math.round((nowMs - seenMs) / 1000) : null;
  const fresh = ageSeconds !== null && ageSeconds >= -60 && ageSeconds <= 900;
  const withinDakarGoreeBox = coordinatesValid && lat >= 14.55 && lat <= 14.82 && lon >= -17.55 && lon <= -17.25;
  const name = String(properties.name ?? '');
  const candidate = CANDIDATES.get(normalizeAisName(name)) ?? null;
  const mmsi = String(properties.mmsi ?? feature?.id ?? '');
  const expectedMmsiMatches = !candidate?.expectedMmsi || candidate.expectedMmsi === mmsi;
  const identityVerified = Boolean(candidate?.expectedMmsi && candidate.identityStatus.startsWith('verified') && expectedMmsiMatches && mmsi);
  return {
    name: name || null,
    mmsi: mmsi || null,
    shipType: properties.type ?? null,
    withinDakarGoreeBox,
    seen: timestampValid ? new Date(seenMs).toISOString() : null,
    ageSeconds,
    fresh,
    coordinatesValid,
    candidateRoute: candidate?.route ?? null,
    candidateIdentityStatus: candidate?.identityStatus ?? null,
    identityVerified,
    source: properties.source ?? null,
    station: properties.station ?? null,
    attribution: responseAttribution ?? feature?.attribution ?? null,
    license: properties.license ?? properties.terms ?? null,
    usableAsLiveDakarGoreePosition: Boolean(identityVerified && candidate?.route === 'Dakar-Gorée candidate' && coordinatesValid && withinDakarGoreeBox && fresh),
  };
}
function featuresFrom(body) {
  if (Array.isArray(body?.features)) return body.features;
  if (body?.type === 'Feature') return [body];
  return [];
}
export function summarizeOpenWatersVesselDetails(body) {
  const feature = body?.type === 'Feature' ? body : null;
  const properties = feature?.properties ?? {};
  const particulars = properties.particulars ?? {};
  const provenance = properties.provenance ?? {};
  const sources = Array.isArray(properties.sources) ? properties.sources.map(source => ({
    name: source?.name ?? source?.source ?? null,
    license: source?.license ?? null,
    url: source?.url ?? null,
  })) : [];
  return {
    name: properties.name ?? particulars.name ?? null,
    mmsi: String(properties.mmsi ?? feature?.id ?? ''),
    imo: properties.imo ?? particulars.imo ?? null,
    callSign: properties.call_sign ?? particulars.call_sign ?? null,
    aisShipTypeCode: properties.type ?? null,
    destination: properties.destination ?? particulars.destination ?? null,
    flag: properties.flag ?? particulars.flag ?? null,
    seen: properties.seen ?? null,
    source: properties.source ?? null,
    attribution: body?.attribution ?? null,
    provenance,
    sources,
    geometryPresent: Boolean(feature?.geometry),
    rawCoordinatesOmitted: true,
  };
}

async function requestJson(url) {
  const response = await fetch(url, {
    headers: { accept: 'application/geo+json, application/json', 'user-agent': UA },
    signal: AbortSignal.timeout(15000),
  });
  const raw = await response.text();
  let body = null;
  try { body = JSON.parse(raw); } catch {}
  return { status: response.status, ok: response.ok, body, error: response.ok ? null : raw.slice(0, 300) };
}
async function main() {
  const out = 'artifacts/public-openwaters-dakar-ais';
  await mkdir(out, { recursive: true });
  const urls = [
    { key: 'dakar_bbox', url: `${BASE}/vessels?bbox=14.55,-17.55,14.82,-17.25&max_age=900&limit=300` },
    { key: 'b_joseph_ndiaye', url: `${BASE}/vessels/663334000` },
    { key: 'aline_sitoe_diatta', url: `${BASE}/vessels/663036000` },
    { key: 'aguene', url: `${BASE}/vessels/663096000` },
    { key: 'pelican_pride', url: `${BASE}/vessels/572741220` },
    { key: 'ib_atlantic_iii', url: `${BASE}/vessels/341926001` },
    { key: 'stapem_vaquita', url: `${BASE}/vessels/538010244` },
  ];
  const manifest = {
    checkedAt: new Date().toISOString(),
    provider: 'Open Waters AIS',
    documentation: 'https://openwaters.io/api/ais/',
    access: 'Anonymous public GET; no token, account, cookie, credential, private endpoint or access-control workaround.',
    licenseScope: 'Free anonymous/personal access is documented for non-commercial use; commercial production use is not assumed or authorized by this audit.',
    safety: 'Research only; not for navigation or safety decisions. No automatic passenger-app publication. Raw latitude/longitude values are never written to the artifact.',
    area: 'Dakar-Gorée bounding box 14.55,-17.55,14.82,-17.25; max age 900 seconds.',
    responses: {},
    candidates: [],
  };
  for (const item of urls) {
    try {
      const result = await requestJson(item.url);
      manifest.responses[item.key] = { url: item.url, status: result.status, ok: result.ok, error: result.error };
      if (result.ok && result.body) {
        const features = featuresFrom(result.body);
        const assessed = features.map(feature => assessOpenWatersFeature(feature, Date.now(), result.body.attribution))
          .filter(row => row.candidateRoute || row.shipType >= 60 && row.shipType <= 69);
        manifest.responses[item.key].featureCount = features.length;
        manifest.responses[item.key].passengerOrNamedCandidates = assessed;
        if (item.key !== 'dakar_bbox') {
          const feature = result.body.type === 'Feature' ? result.body : features[0];
          if (feature) manifest.candidates.push({ request: item.key, ...assessOpenWatersFeature(feature, Date.now(), result.body.attribution) });
        } else {
          manifest.candidates.push(...assessed.map(row => ({ request: item.key, ...row })));
        }
      }
    } catch (error) {
      manifest.responses[item.key] = { url: item.url, error: String(error?.message ?? error) };
    }
    await new Promise(resolve => setTimeout(resolve, 700));
  }
  manifest.freshAisPassengerTypeCandidatesInDakarBox = manifest.candidates.filter(row =>
    row.shipType >= 60 && row.shipType <= 69 && row.coordinatesValid && row.withinDakarGoreeBox && row.fresh).length;
  manifest.freshCandidateProfiles = [];
  const profileIds = [...new Set(manifest.candidates
    .filter(row => row.shipType >= 60 && row.shipType <= 69 && row.coordinatesValid && row.withinDakarGoreeBox && row.fresh && /^\d{9}$/.test(row.mmsi ?? ''))
    .map(row => row.mmsi))].slice(0, 10);
  for (const mmsi of profileIds) {
    try {
      const result = await requestJson(`${BASE}/vessels/${mmsi}`);
      manifest.freshCandidateProfiles.push({
        requestedMmsi: mmsi,
        status: result.status,
        ok: result.ok,
        ...(result.ok && result.body ? summarizeOpenWatersVesselDetails(result.body) : { error: result.error }),
      });
    } catch (error) {
      manifest.freshCandidateProfiles.push({ requestedMmsi: mmsi, error: String(error?.message ?? error) });
    }
    await new Promise(resolve => setTimeout(resolve, 700));
  }
  manifest.verifiedFreshDakarGoreePositions = manifest.candidates.filter(row => row.usableAsLiveDakarGoreePosition).length;
  await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
  await writeFile(`${out}/README.md`, [
    '# Public Open Waters AIS snapshot — Dakar/Gorée',
    '',
    'Anonymous read-only HTTP GETs to the documented public API.',
    'The local bounding-box request is limited to 15-minute observations. Two known passenger-vessel identifiers are checked separately.',
    'The artifact contains only derived area/freshness checks, source/license attribution and vessel identity; raw coordinates are intentionally omitted because source-specific redistribution terms differ.',
    'A Gorée position is accepted only for an exact candidate name, verified MMSI, valid coordinates and a timestamp no older than 15 minutes.',
    'Aline Sitoe Diatta is kept separate as the Dakar–Ziguinchor ferry, not a Gorée shuttle.',
    'Free anonymous/personal API access is documented for non-commercial use only; no production reuse is assumed.',
    '',
    'See manifest.json.',
  ].join('\n') + '\n');
  console.log(JSON.stringify({
    checkedAt: manifest.checkedAt,
    responses: Object.fromEntries(Object.entries(manifest.responses).map(([key, value]) => [key, { status: value.status, ok: value.ok, featureCount: value.featureCount, error: value.error }])),
    verifiedFreshDakarGoreePositions: manifest.verifiedFreshDakarGoreePositions,
    freshAisPassengerTypeCandidatesInDakarBox: manifest.freshAisPassengerTypeCandidatesInDakarBox,
    freshCandidateProfiles: manifest.freshCandidateProfiles,
    candidates: manifest.candidates,
  }, null, 2));
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main();
