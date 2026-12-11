import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizePublicSupabaseRows } from './public_gore_supabase_validation.mjs';

const now = Date.parse('2026-12-10T12:00:00Z');

test('accepts a fresh, timestamped public GPS position and keeps safe fields', () => {
  const result = summarizePublicSupabaseRows('positions_gps', [{
    id: 7, depart_id: 3, lat: 14.666, lng: -17.421,
    created_at: '2026-12-10T11:55:00Z', user_id: 'private-user',
    email: 'private@example.test', phone: '+221000000000',
  }], now);
  assert.equal(result.usableFreshPositions, 1);
  assert.equal(result.sanitizedRows[0].usableAsLivePosition, true);
  assert.equal('user_id' in result.sanitizedRows[0], false);
  assert.equal('email' in result.sanitizedRows[0], false);
  assert.equal('phone' in result.sanitizedRows[0], false);
  assert.equal('lat' in result.sanitizedRows[0], false);
  assert.equal('lng' in result.sanitizedRows[0], false);
  assert.equal('latitude' in result.sanitizedRows[0], false);
  assert.equal('longitude' in result.sanitizedRows[0], false);
});

test('rejects stale positions and invalid coordinates', () => {
  const result = summarizePublicSupabaseRows('positions_gps', [
    { lat: 14.666, lng: -17.421, created_at: '2026-12-10T11:00:00Z' },
    { lat: 190, lng: -17.421, created_at: '2026-12-10T11:59:00Z' },
  ], now);
  assert.equal(result.usableFreshPositions, 0);
  assert.equal(result.sanitizedRows[0].fresh, false);
  assert.equal(result.sanitizedRows[1].coordinatesValid, false);
});

test('does not classify departure schedule rows as live positions', () => {
  const result = summarizePublicSupabaseRows('departs', [
    { id: 1, depart_at: '2026-12-10T12:10:00Z', lat: 14.666, lng: -17.421, created_at: '2026-12-10T11:59:00Z' },
  ], now);
  assert.equal(result.usableFreshPositions, 0);
  assert.equal(result.sanitizedRows[0].usableAsLivePosition, false);
});

test('returns a clean empty result when the public table has no rows', () => {
  const result = summarizePublicSupabaseRows('positions_gps', [], now);
  assert.equal(result.rowCount, 0);
  assert.deepEqual(result.safeColumns, []);
  assert.equal(result.usableFreshPositions, 0);
});
