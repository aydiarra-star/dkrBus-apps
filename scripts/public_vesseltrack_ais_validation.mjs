export function normalizeVesselName(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
export function extractVesselIdentity(row) {
  const identity = row?.identity ?? row?.vessel?.identity ?? {};
  return {
    name: String(row?.name ?? identity?.name ?? row?.vessel?.name ?? '').trim(),
    mmsi: (row?.mmsi ?? identity?.mmsi ?? row?.vessel?.mmsi) == null ? '' : String(row?.mmsi ?? identity?.mmsi ?? row?.vessel?.mmsi),
    imo: (row?.imo ?? identity?.imo ?? row?.vessel?.imo) == null ? '' : String(row?.imo ?? identity?.imo ?? row?.vessel?.imo),
    aisClass: row?.ais_class ?? row?.ais?.class ?? row?.vessel?.ais?.class ?? null,
  };
}
export function assessVesselPosition(row, expectedName, nowMs = Date.now()) {
  const identity = extractVesselIdentity(row);
  const position = row?.position ?? row?.navigation?.position ?? row?.vessel?.navigation?.position ?? row ?? {};
  const lat = Number(position?.lat ?? position?.latitude);
  const lon = Number(position?.lon ?? position?.longitude);
  const timeValue = row?.last_position_update ?? row?.lastPositionUpdate ??
    position?.timestamp ?? position?.updated_at ?? row?.timestamps?.position ?? null;
  const timestamp = typeof timeValue === 'number'
    ? (timeValue < 1e12 ? timeValue * 1000 : timeValue)
    : Date.parse(String(timeValue ?? ''));
  const identityMatches = normalizeVesselName(identity.name) === normalizeVesselName(expectedName);
  const coordinatesValid = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180;
  const timestampValid = Number.isFinite(timestamp);
  const ageSeconds = timestampValid ? Math.round((nowMs - timestamp) / 1000) : null;
  const fresh = ageSeconds !== null && ageSeconds >= -60 && ageSeconds <= 900;
  return { ...identity, identityMatches, lat: coordinatesValid ? lat : null,
    lon: coordinatesValid ? lon : null, coordinatesValid, timestamp: timestampValid ? new Date(timestamp).toISOString() : null,
    timestampValid, ageSeconds, fresh,
    usableAsLivePosition: identityMatches && Boolean(identity.mmsi) && coordinatesValid && timestampValid && fresh };
}
