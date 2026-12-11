import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeFeedList, summarizeSenegalFeeds } from './fetch_public_mobility_database_senegal.mjs';

test('normalizes supported catalog response envelopes', () => {
  assert.deepEqual(normalizeFeedList([{ id: 'a' }]), [{ id: 'a' }]);
  assert.deepEqual(normalizeFeedList({ data: [{ id: 'b' }] }), [{ id: 'b' }]);
  assert.deepEqual(normalizeFeedList({ feeds: [{ id: 'c' }] }), [{ id: 'c' }]);
  assert.deepEqual(normalizeFeedList({ nope: [] }), []);
});

test('isolates Senegal feeds and detects GTFS realtime candidates', () => {
  const result = summarizeSenegalFeeds({ data: [
    { id: 'static-sn', provider: 'CETUD', data_type: 'gtfs', status: 'active', locations: [{ country_code: 'SN', municipality: 'Dakar' }] },
    { id: 'rt-sn', provider: 'Dakar Realtime', data_type: 'gtfs_rt', status: 'active', locations: [{ country_code: 'SN' }], latest_dataset: { license: 'CC-BY-4.0', urls: ['https://example.test/vehicle.pb?token=secret'] } },
    { id: 'rt-fr', provider: 'France', data_type: 'gtfs_rt', locations: [{ country_code: 'FR' }] },
  ] });
  assert.equal(result.catalogFeedCount, 3);
  assert.equal(result.senegalFeedCount, 2);
  assert.equal(result.senegalRealtimeFeedCount, 1);
  assert.equal(result.realtimeCandidates[0].id, 'rt-sn');
  assert.deepEqual(result.realtimeCandidates[0].publicUrls, ['https://example.test/vehicle.pb']);
});

test('does not classify a static GTFS schedule as vehicle positions', () => {
  const result = summarizeSenegalFeeds([{ id: 'a', data_type: 'gtfs', locations: [{ country_code: 'SN' }] }]);
  assert.equal(result.senegalRealtimeFeedCount, 0);
});
