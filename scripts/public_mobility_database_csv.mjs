export function parseCsvRecords(input) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); field = ''; if (row.some(v => v !== '')) rows.push(row); row = []; }
    else if (ch !== '\r') field += ch;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some(v => v !== '')) rows.push(row); }
  if (!rows.length) return [];
  const headers = rows[0].map(v => v.trim());
  return rows.slice(1).map(values => Object.fromEntries(headers.map((header, i) => [header, values[i] ?? ''])));
}

function jsonValue(value) {
  if (typeof value !== 'string') return value ?? null;
  const text = value.trim();
  if (!text || !['{','['].includes(text[0])) return null;
  try { return JSON.parse(text); } catch { return null; }
}
function firstValue(row, names) {
  for (const name of names) if (row[name] !== undefined && row[name] !== '') return row[name];
  return null;
}
function cleanUrl(value) {
  if (typeof value !== 'string') return null;
  try { const url = new URL(value); url.search = ''; url.hash = ''; return url.href; } catch { return null; }
}
function listValue(value) {
  if (Array.isArray(value)) return value.map(v => String(v).toLowerCase());
  const parsed = jsonValue(value);
  if (Array.isArray(parsed)) return parsed.map(v => String(v).toLowerCase());
  return String(value ?? '').split(/[|,;]/).map(v => v.trim().toLowerCase()).filter(Boolean);
}

export function summarizeSenegalGtfsCsv(csvText) {
  const rows = parseCsvRecords(csvText);
  const staticFeeds = [];
  const realtimeFeeds = [];
  for (const row of rows) {
    const location = jsonValue(firstValue(row, ['location'])) ?? {};
    const urls = jsonValue(firstValue(row, ['urls'])) ?? {};
    const country = String(firstValue(row, ['location.country_code','location_country_code','country_code']) ?? location.country_code ?? '').toUpperCase();
    const dataType = String(firstValue(row, ['data_type','dataType']) ?? '').toLowerCase();
    if (country !== 'SN') continue;
    const isRealtime = /gtfs.?rt|gtfs-realtime/.test(dataType);
    const isStatic = /gtfs/.test(dataType) && !isRealtime;
    if (!isRealtime && !isStatic) continue;
    const entityTypes = listValue(firstValue(row, ['entity_type','entity_types']) ?? '');
    const directUrl = firstValue(row, ['urls.direct_download_url','direct_download_url']) ?? urls.direct_download_url ?? null;
    const authRaw = firstValue(row, ['urls.authentication_type','authentication_type']) ?? urls.authentication_type ?? null;
    // Missing authentication metadata is unknown, not proof of anonymous access.
    const authType = authRaw === null || String(authRaw).trim() === '' ? null : Number(authRaw);
    const status = String(row.status ?? '').toLowerCase();
    const official = String(row.is_official ?? '').toLowerCase() === 'true';
    const candidate = {
      id: row.id ?? null,
      provider: row.provider ?? null,
      name: row.name ?? null,
      dataType,
      status: status || 'unspecified',
      official,
      municipality: firstValue(row, ['location.municipality','location_municipality']) ?? location.municipality ?? null,
      entityTypes,
      hasVehiclePositions: isRealtime && entityTypes.includes('vp'),
      authenticationType: Number.isFinite(authType) ? authType : null,
      authenticationInfoUrl: cleanUrl(firstValue(row, ['urls.authentication_info_url','authentication_info_url']) ?? urls.authentication_info_url),
      publicFeedUrl: cleanUrl(directUrl),
      licenseUrl: cleanUrl(firstValue(row, ['urls.license_url','license_url']) ?? urls.license_url),
      staticReferences: listValue(firstValue(row, ['static_reference','static_references']) ?? ''),
    };
    candidate.publicNoAuth = candidate.authenticationType === 0;
    candidate.active = candidate.status === 'active' || candidate.status === 'unspecified';
    if (isStatic) {
      candidate.publicNoAuthStaticCandidate = candidate.publicNoAuth && candidate.active && Boolean(candidate.publicFeedUrl);
      staticFeeds.push(candidate);
    } else {
      candidate.publicVehiclePositionCandidate = candidate.hasVehiclePositions && candidate.publicNoAuth && candidate.active && Boolean(candidate.publicFeedUrl);
      realtimeFeeds.push(candidate);
    }
  }
  return {
    csvRowCount: rows.length,
    senegalGtfsFeedCount: staticFeeds.length + realtimeFeeds.length,
    senegalStaticGtfsFeedCount: staticFeeds.length,
    publicNoAuthStaticGtfsFeedCount: staticFeeds.filter(feed => feed.publicNoAuthStaticCandidate).length,
    publicStaticFeedCandidates: staticFeeds.filter(feed => feed.publicNoAuthStaticCandidate),
    staticFeeds,
    senegalRealtimeFeedCount: realtimeFeeds.length,
    vehiclePositionFeedCount: realtimeFeeds.filter(feed => feed.hasVehiclePositions).length,
    publicNoAuthVehiclePositionCandidateCount: realtimeFeeds.filter(feed => feed.publicVehiclePositionCandidate).length,
    publicCandidates: realtimeFeeds.filter(feed => feed.publicVehiclePositionCandidate),
    feeds: realtimeFeeds,
    policy: 'Catalog metadata only. Missing auth metadata is unknown. A no-auth URL is not assumed to have an open reuse license; no feed is downloaded by this parser.',
  };
}

export function summarizeSenegalRealtimeCsv(csvText) {
  const summary = summarizeSenegalGtfsCsv(csvText);
  return {
    csvRowCount: summary.csvRowCount,
    senegalRealtimeFeedCount: summary.senegalRealtimeFeedCount,
    vehiclePositionFeedCount: summary.vehiclePositionFeedCount,
    publicNoAuthVehiclePositionCandidateCount: summary.publicNoAuthVehiclePositionCandidateCount,
    publicCandidates: summary.publicCandidates,
    feeds: summary.feeds,
  };
}
