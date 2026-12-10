import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPublicTrackingHtml, inspectPublicTrackingScript } from './public_gore_tracking_page_inspector.mjs';

test('extracts public title and same-page script references', () => {
  const html = '<html><head><title>Live Chaloupe</title><script src="/assets/app.js"></script></head></html>';
  const result = inspectPublicTrackingHtml(html, 'https://gaalgoree.sn/live');
  assert.equal(result.title, 'Live Chaloupe');
  assert.equal(result.scripts[0], 'https://gaalgoree.sn/assets/app.js');
});

test('counts public tracking hints and visible coordinate pairs without fetching scripts', () => {
  const html = '<title>Map</title><div>GPS latitude longitude 14.6800, -17.4200</div>';
  const result = inspectPublicTrackingHtml(html, 'https://gaalgoree.sn/live');
  assert.equal(result.keywordHits.gps, 1);
  assert.equal(result.coordinatePairs.length, 1);
  assert.equal(result.coordinatePairs[0].first, 14.68);
  assert.equal(result.visibleSignals.zeroPositions, false);
});

test('handles empty or malformed HTML safely', () => {
  const result = inspectPublicTrackingHtml('', 'https://gaalgoree.sn/live');
  assert.equal(result.title, null);
  assert.equal(result.scriptCount, 0);
  assert.equal(result.coordinatePairs.length, 0);
});

test('extracts sanitized public endpoint paths from a static page bundle', () => {
  const js = 'const api="/api/live/positions"; const supabase="https://public-demo.supabase.co/rest/v1/boats?apikey=secret";';
  const result = inspectPublicTrackingScript(js, 'https://gaalgoree.sn/live');
  assert.equal(result.endpoints.includes('https://public-demo.supabase.co/rest/v1/boats'), true);
  assert.equal(result.supabaseHosts.includes('public-demo.supabase.co'), true);
  assert.equal(result.endpoints.some(value => value.includes('apikey')), false);
});

test('counts script hints without executing the bundle', () => {
  const result = inspectPublicTrackingScript('fetch("/api/positions"); const mock = true;', 'https://gaalgoree.sn/live');
  assert.equal(result.keywordHits.fetch, 1);
  assert.equal(result.keywordHits.mock, 1);
  assert.equal(result.endpoints.includes('https://gaalgoree.sn/api/positions'), true);
});

test('reports public Supabase project and table names without exposing the anon key', () => {
  const key = 'eyJhbGciOiJIUzI1NiJ9abcdefghij.eyJzdWIiOiJwdWJsaWMiLCJyb2xlIjoiYW5vbiJ9.signatureabcdefghijklmnop';
  const js = `createClient("https://demo-project.supabase.co","${key}"); db.from("boat_positions").select("*"); db.rpc("latest_positions"); db.channel("public:boat_positions");`;
  const result = inspectPublicTrackingScript(js, 'https://gaalgoree.sn/live');
  assert.deepEqual(result.supabaseUrls, ['https://demo-project.supabase.co']);
  assert.equal(result.supabaseClientInitCount, 1);
  assert.equal(result.supabaseKeyLikeCount, 1);
  assert.deepEqual(result.supabaseTables, ['boat_positions']);
  assert.deepEqual(result.tableSelections, { boat_positions: '*' });
  assert.deepEqual(result.supabaseRpcNames, ['latest_positions']);
  assert.deepEqual(result.supabaseChannels, ['public:boat_positions']);
  assert.equal(JSON.stringify(result).includes(key), false);
});

test('detects an offline tracking page with zero received positions', () => {
  const html = '<p>0 position</p><span>Reconnexion…</span><p>Partager ma position</p><p>position(s) en attente hors ligne</p>';
  const result = inspectPublicTrackingHtml(html, 'https://gaalgoree.sn/live');
  assert.equal(result.visibleSignals.zeroPositions, true);
  assert.equal(result.visibleSignals.reconnecting, true);
  assert.equal(result.visibleSignals.shareMyPosition, true);
  assert.equal(result.visibleSignals.offlinePositionQueue, true);
});
