import test from 'node:test';
import assert from 'node:assert/strict';
import { assessPosition } from './fetch_public_voydar_vessel_candidates.mjs';

const now = Date.parse('2026-12-10T12:00:00Z');
const good = {
  name: 'COUMBA CASTEL',
  data: { lastPosition: {
    latitude: 14.68, longitude: -17.42,
    timestamp: '2026-12-10T11:55:00Z',
    sources: ['licensed_public_ais'], license: ['CC BY 4.0'],
  } },
};

test('accepts a fresh, attributed position only for the matching vessel', () => {
  const result = assessPosition(good, 'Coumba Castel', now);
  assert.equal(result.usableAsLivePosition, true);
  assert.equal(result.fresh, true);
});

test('rejects a vessel identity mismatch', () => {
  assert.equal(assessPosition(good, 'Beer', now).usableAsLivePosition, false);
});

test('rejects missing provenance', () => {
  const row = structuredClone(good);
  delete row.data.lastPosition.sources;
  assert.equal(assessPosition(row, 'Coumba Castel', now).usableAsLivePosition, false);
});

test('rejects stale AIS observations', () => {
  const row = structuredClone(good);
  row.data.lastPosition.timestamp = '2026-12-10T11:00:00Z';
  assert.equal(assessPosition(row, 'Coumba Castel', now).usableAsLivePosition, false);
});

test('rejects invalid coordinates and missing timestamp', () => {
  const row = structuredClone(good);
  row.data.lastPosition.latitude = 190;
  row.data.lastPosition.timestamp = '';
  const result = assessPosition(row, 'Coumba Castel', now);
  assert.equal(result.coordinatesValid, false);
  assert.equal(result.timestampValid, false);
  assert.equal(result.usableAsLivePosition, false);
});

test('records withheld position sections without treating them as live', () => {
  const row = { name: 'COUMBA CASTEL', withheld: [{ section: 'lastPosition', reason: 'source_not_licensed_for_api' }] };
  const result = assessPosition(row, 'Coumba Castel', now);
  assert.equal(result.usableAsLivePosition, false);
  assert.equal(result.withheld[0].section, 'lastPosition');
});
