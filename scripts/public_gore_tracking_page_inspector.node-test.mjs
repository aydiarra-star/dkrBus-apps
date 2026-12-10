import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPublicTrackingHtml } from './public_gore_tracking_page_inspector.mjs';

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
});

test('handles empty or malformed HTML safely', () => {
  const result = inspectPublicTrackingHtml('', 'https://gaalgoree.sn/live');
  assert.equal(result.title, null);
  assert.equal(result.scriptCount, 0);
  assert.equal(result.coordinatePairs.length, 0);
});
