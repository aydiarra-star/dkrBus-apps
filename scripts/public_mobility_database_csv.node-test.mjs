import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsvRecords, summarizeSenegalGtfsCsv, summarizeSenegalRealtimeCsv } from './public_mobility_database_csv.mjs';

test('parses quoted CSV fields, commas and escaped quotes', () => {
  const rows = parseCsvRecords('id,name\n1,"Ferry, Dakar"\n2,"The ""Blue"" Boat"\n');
  assert.equal(rows[0].name, 'Ferry, Dakar');
  assert.equal(rows[1].name, 'The "Blue" Boat');
});

test('isolates Senegal GTFS-RT vehicle position feeds', () => {
  const csv = [
    'id,data_type,entity_type,provider,status,is_official,location.country_code,location.municipality,urls.direct_download_url,urls.authentication_type,urls.license_url,static_reference',
    'sn-vp,gtfs-rt,vp|tu,Dakar Transit,active,True,SN,Dakar,https://example.test/vehicle.pb,0,https://example.test/license,static-1',
    'sn-alert,gtfs-rt,sa,Dakar Alerts,active,True,SN,Dakar,https://example.test/alerts.pb,0,,static-1',
    'sn-auth,gtfs-rt,vp,Private Dakar Feed,active,True,SN,Dakar,https://example.test/private.pb,2,https://example.test/license,static-1',
    'fr-vp,gtfs-rt,vp,France,active,True,FR,Paris,https://example.test/fr.pb,0,,static-fr',
    'sn-static,gtfs,vp,Static Dakar,active,True,SN,Dakar,https://example.test/static.zip,0,,',
  ].join('\n');
  const result = summarizeSenegalRealtimeCsv(csv);
  assert.equal(result.senegalRealtimeFeedCount, 3);
  assert.equal(result.vehiclePositionFeedCount, 2);
  assert.equal(result.publicNoAuthVehiclePositionCandidateCount, 1);
  assert.equal(result.publicCandidates[0].id, 'sn-vp');
  assert.equal(result.publicCandidates[0].staticReferences[0], 'static-1');
  assert.equal(result.publicCandidates[0].publicFeedUrl, 'https://example.test/vehicle.pb');
});

test('summarizes static GTFS separately from realtime feeds', () => {
  const csv = [
    'id,data_type,entity_type,provider,status,is_official,location.country_code,location.municipality,urls.direct_download_url,urls.authentication_type,urls.license_url',
    'sn-static-open,gtfs,,CETUD,active,True,SN,Dakar,https://example.test/dakar.zip,0,https://example.test/odbl',
    'sn-static-private,gtfs,,Private,active,False,SN,Dakar,https://example.test/private.zip,2,',
    'sn-vp,gtfs-rt,vp,Dakar Realtime,active,True,SN,Dakar,https://example.test/vp.pb,0,',
  ].join('\n');
  const result = summarizeSenegalGtfsCsv(csv);
  assert.equal(result.senegalGtfsFeedCount, 3);
  assert.equal(result.senegalStaticGtfsFeedCount, 2);
  assert.equal(result.publicNoAuthStaticGtfsFeedCount, 1);
  assert.equal(result.publicStaticFeedCandidates[0].id, 'sn-static-open');
  assert.equal(result.senegalRealtimeFeedCount, 1);
  assert.equal(result.publicNoAuthVehiclePositionCandidateCount, 1);
});

test('missing authentication metadata is unknown, not anonymous', () => {
  const csv = 'id,data_type,entity_type,provider,location,urls\n' +
    'sn,gtfs-rt,vp,Dakar,"{""country_code"":""SN"",""municipality"":""Dakar""}","{""direct_download_url"":""https://example.test/feed.pb""}"';
  const all = summarizeSenegalGtfsCsv(csv);
  assert.equal(all.senegalRealtimeFeedCount, 1);
  assert.equal(all.feeds[0].authenticationType, null);
  assert.equal(all.feeds[0].publicNoAuth, false);
  assert.equal(all.publicCandidates.length, 0);
});

test('normalizes JSON entity type arrays and uppercase vehicle-position codes', () => {
  const csv = 'id,data_type,entity_type,location.country_code,urls.direct_download_url,urls.authentication_type\n' +
    'sn,gtfs-rt,"[""VP"",""TU""]",SN,https://example.test/vehicle.pb,0';
  const result = summarizeSenegalRealtimeCsv(csv);
  assert.equal(result.vehiclePositionFeedCount, 1);
  assert.equal(result.publicCandidates[0].hasVehiclePositions, true);
  assert.deepEqual(result.publicCandidates[0].entityTypes, ['vp', 'tu']);
});
