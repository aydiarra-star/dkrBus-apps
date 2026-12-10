const SAFE_FIELDS = new Set([
  'id','depart_id','departure_id','trip_id','boat_id','vessel_id','navire','nom_navire',
  'boat_name','vessel_name','timestamp','created_at','updated_at','recorded_at','position_at','date_depart',
  'departure_at','depart_at','status','state','active','is_active'
]);
export function summarizePublicSupabaseRows(table, rows, nowMs = Date.now()) {
  const sourceRows = Array.isArray(rows) ? rows : [];
  const sanitizedRows = sourceRows.slice(0, 20).map(row => {
    const safe = Object.fromEntries(Object.entries(row ?? {}).filter(([key]) => SAFE_FIELDS.has(key)));
    // Never persist raw coordinates or device identifiers in this audit artifact.
    const lat = Number(row?.lat ?? row?.latitude);
    const lon = Number(row?.lng ?? row?.longitude);
    const coordinatesValid = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
      Number.isFinite(lon) && lon >= -180 && lon <= 180;
    const timeValue = row?.timestamp ?? row?.recorded_at ?? row?.position_at ?? row?.created_at ?? row?.updated_at ?? null;
    const timestamp = typeof timeValue === 'number'
      ? (timeValue < 1e12 ? timeValue * 1000 : timeValue)
      : Date.parse(String(timeValue ?? ''));
    const timestampValid = Number.isFinite(timestamp);
    const ageSeconds = timestampValid ? Math.round((nowMs - timestamp) / 1000) : null;
    const fresh = ageSeconds !== null && ageSeconds >= -60 && ageSeconds <= 900;
    return {
      ...safe,
      hasCoordinates: coordinatesValid,
      coordinatesValid,
      timestamp: timestampValid ? new Date(timestamp).toISOString() : null,
      ageSeconds,
      fresh,
      usableAsLivePosition: table === 'positions_gps' && coordinatesValid && timestampValid && fresh,
    };
  });
  return {
    table,
    rowCount: sourceRows.length,
    safeColumns: [...new Set(sourceRows.flatMap(row => Object.keys(row ?? {}).filter(key => SAFE_FIELDS.has(key))))].sort(),
    sanitizedRows,
    usableFreshPositions: sanitizedRows.filter(row => row.usableAsLivePosition).length,
  };
}
