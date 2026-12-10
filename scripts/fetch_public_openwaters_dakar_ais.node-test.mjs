import test from 'node:test';
import assert from 'node:assert/strict';
import { assessOpenWatersFeature, normalizeAisName, summarizeOpenWatersVesselDetails } from './fetch_public_openwaters_dakar_ais.mjs';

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

test('rejects a verified offshore PSV even when AIS labels it as passenger type', () => {
  const result = assessOpenWatersFeature(feature('PELICAN PRIDE', '572741220', '2026-12-10T11:58:00Z'), now, { ais: 'Open Waters AIS' });
  assert.equal(result.identityVerified, true);
  assert.equal(result.candidateRoute, 'Dakar-Sangomar offshore support');
  assert.equal(result.usableAsLiveDakarGoreePosition, false);
});

test('rejects a verified Dakar offshore crew boat as a Gorée passenger shuttle', () => {
  const boat = feature('STAPEM VAQUITA', '538010244', '2026-12-10T11:58:00Z');
  boat.properties.type = 40;
  const result = assessOpenWatersFeature(boat, now);
  assert.equal(result.identityVerified, true);
  assert.equal(result.candidateRoute, 'Dakar offshore crew boat');
  assert.equal(result.usableAsLiveDakarGoreePosition, false);
});

test('rejects a verified Lomé-bound passenger ship as a Gorée shuttle', () => {
  const result = assessOpenWatersFeature(feature('IB ATLANTIC III', '341926001', '2026-12-10T11:58:00Z'), now);
  assert.equal(result.identityVerified, true);
  assert.equal(result.candidateRoute, 'Lomé');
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

test('summarizes fresh vessel profile identity and provenance without exposing coordinates', () => {
  const summary = summarizeOpenWatersVesselDetails({
    type: 'Feature',
    id: 572741220,
    geometry: { type: 'Point', coordinates: [-17.43, 14.67] },
    attribution: { aishub: 'Open Waters AIS' },
    properties: {
      mmsi: 572741220,
      name: 'PELICAN PRIDE',
      type: 60,
      seen: '2026-12-10T11:58:00Z',
      destination: 'DAKAR',
      particulars: { imo: 9992048, call_sign: 'T2CY6', flag: 'Tuvalu' },
      provenance: { destination: 'AIS broadcast' },
      sources: [{ name: 'AIS', license: 'source-specific' }],
    },
  });
  assert.equal(summary.name, 'PELICAN PRIDE');
  assert.equal(summary.mmsi, '572741220');
  assert.equal(summary.imo, 9992048);
  assert.equal(summary.destination, 'DAKAR');
  assert.equal(summary.attribution.aishub, 'Open Waters AIS');
  assert.equal(summary.sources[0].license, 'source-specific');
  assert.equal(summary.rawCoordinatesOmitted, true);
  assert.equal('coordinates' in summary, false);
  assert.equal('latitude' in summary, false);
  assert.equal('longitude' in summary, false);
});
