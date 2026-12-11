export function assessPosition(record, expectedName, nowMs = Date.now()) {
  const name = String(record?.name ?? '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, ' ');
  const expected = String(expectedName ?? '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, ' ');
  const data = record?.data ?? {};
  const position = data.lastPosition ?? record?.lastPosition ?? null;
  const lat = Number(position?.latitude ?? position?.lat);
  const lon = Number(position?.longitude ?? position?.lon);
  const timestamp = Date.parse(position?.timestamp ?? position?.reportedAt ?? position?.time ?? '');
  const identityMatches = Boolean(expected && name === expected);
  const coordinatesValid = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180;
  const timestampValid = Number.isFinite(timestamp);
  const sources = Array.isArray(position?.sources) ? position.sources :
    (Array.isArray(record?.sources) ? record.sources : []);
  const licenses = Array.isArray(position?.license) ? position.license :
    (Array.isArray(record?.license) ? record.license : []);
  const provenanceComplete = sources.length > 0 && licenses.length > 0;
  const ageSeconds = timestampValid ? Math.round((nowMs - timestamp) / 1000) : null;
  const fresh = ageSeconds !== null && ageSeconds >= -60 && ageSeconds <= 900;
  return {
    identityMatches, coordinatesValid, timestampValid, provenanceComplete,
    ageSeconds, fresh,
    usableAsLivePosition: identityMatches && coordinatesValid && timestampValid && provenanceComplete && fresh,
    withheld: Array.isArray(record?.withheld) ? record.withheld : [],
  };
}
