import test from 'node:test';
import assert from 'node:assert/strict';
import { assessVesselPosition, extractVesselIdentity, normalizeVesselName } from './public_vesseltrack_ais_validation.mjs';

const now = Date.parse('2026-12-10T12:00:00Z');
const fresh = { name: 'COUMBA CASTEL', mmsi: 663000111, lat: 14.666, lon: -17.421, last_position_update: '2026-12-10T11:55:00Z' };

test('normalizes accented and punctuated vessel names', () => {
  assert.equal(normalizeVesselName('B. Joseph-Ndiaye'), 'B JOSEPH NDIAYE');
});

test('extracts nested search identity', () => {
  assert.deepEqual(extractVesselIdentity({ identity: { name: 'COUMBA CASTEL', mmsi: 663000111, imo: 9099121 }, ais: { class: 'A' } }),
    { name: 'COUMBA CASTEL', mmsi: '663000111', imo: '9099121', aisClass: 'A' });
});

test('accepts exact identity with fresh, timestamped coordinates', () => {
  const result = assessVesselPosition(fresh, 'Coumba Castel', now);
  assert.equal(result.usableAsLivePosition, true);
  assert.equal(result.ageSeconds, 300);
});

test('rejects similar but non-identical vessel names', () => {
  assert.equal(assessVesselPosition(fresh, 'Coumba Castel 2', now).usableAsLivePosition, false);
});

test('rejects missing MMSI, even when coordinates exist', () => {
  const row = { ...fresh, mmsi: null };
  assert.equal(assessVesselPosition(row, 'Coumba Castel', now).usableAsLivePosition, false);
});

test('rejects stale positions', () => {
  const row = { ...fresh, last_position_update: '2026-12-10T11:00:00Z' };
  assert.equal(assessVesselPosition(row, 'Coumba Castel', now).usableAsLivePosition, false);
});

test('rejects future timestamps beyond clock tolerance', () => {
  const row = { ...fresh, last_position_update: '2026-12-10T12:05:00Z' };
  assert.equal(assessVesselPosition(row, 'Coumba Castel', now).usableAsLivePosition, false);
});

test('rejects invalid coordinates and absent per-vessel timestamp', () => {
  const invalid = assessVesselPosition({ ...fresh, lat: 91 }, 'Coumba Castel', now);
  const missingTime = assessVesselPosition({ ...fresh, last_position_update: undefined }, 'Coumba Castel', now);
  assert.equal(invalid.usableAsLivePosition, false);
  assert.equal(missingTime.usableAsLivePosition, false);
});
