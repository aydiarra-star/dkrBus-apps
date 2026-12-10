import test from 'node:test';
import assert from 'node:assert/strict';
import { assessOpenWatersFeature, normalizeAisName } from './fetch_public_openwaters_dakar_ais.mjs';

const now = Date.parse('2026-12-10T12:00:00Z');
function feature(name, mmsi, seen, coords = [-17.42, 14.67]) {
  return {
    type: 'Feature',
    id: Number(mmsi),
    geometry: { type: 'Point', coordinates: coords },
    properties: { name, mmsi: Number(mmsi), type: 60, seen, source: 'station:test' },
  };
}

test('normalizes accented and punctuated AIS vessel names', () => {
  assert.equal(normalizeAisName('B. Joséph NDIAYE'), 'B JOSEPH NDIAYE');
});

test('rejects a fresh candidate when its MMSI identity is not independently verified', () => {
  const result = assessOpenWatersFeature(feature('B. JOSEPH NDIAYE', '663334000', '2026-12-10T11:58:00Z'), now);
  assert.equal(result.fresh, true);
  assert.equal(result.identityVerified, false);
  assert.equal(result.usableAsLiveDakarGoreePosition, false);
});

test('keeps a verified Dakar-Ziguinchor ferry separate from the Gorée shuttle', () => {
  const result = assessOpenWatersFeature(feature('ALINE SITOE DIATTA', '663036000', '2026-12-10T11:58:00Z'), now, { ais: 'Open Waters AIS' });
  assert.equal(result.identityVerified, true);
  assert.equal(result.attribution.ais, 'Open Waters AIS');
  assert.equal(result.candidateRoute, 'Dakar-Ziguinchor');
  assert.equal(result.usableAsLiveDakarGoreePosition, false);
  assert.equal('latitude' in result, false);
  assert.equal('longitude' in result, false);
});

test('rejects stale and invalid coordinates', () => {
  const stale = assessOpenWatersFeature(feature('ALINE SITOE DIATTA', '663036000', '2026-12-10T11:30:00Z'), now);
  const invalid = assessOpenWatersFeature(feature('ALINE SITOE DIATTA', '663036000', '2026-12-10T11:58:00Z', [200, 14.67]), now);
  assert.equal(stale.fresh, false);
  assert.equal(invalid.coordinatesValid, false);
  assert.equal(invalid.usableAsLiveDakarGoreePosition, false);
});

test('rejects unknown vessel names even when coordinates are fresh', () => {
  const result = assessOpenWatersFeature(feature('UNKNOWN VESSEL', '123456789', '2026-12-10T11:58:00Z'), now);
  assert.equal(result.identityVerified, false);
  assert.equal(result.usableAsLiveDakarGoreePosition, false);
});
