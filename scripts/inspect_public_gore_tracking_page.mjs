#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { inspectPublicTrackingHtml, inspectPublicTrackingScript } from './public_gore_tracking_page_inspector.mjs';

const out = 'artifacts/public-gore-tracking-page';
await mkdir(out, { recursive: true });
const pages = [
  { key: 'home', url: 'https://gaalgoree.sn/' },
  { key: 'live', url: 'https://gaalgoree.sn/live' },
];
const manifest = {
  checkedAt: new Date().toISOString(),
  source: 'VisiteGorée public website',
  urls: pages,
  access: 'Anonymous public GET only; no cookies, credentials, API keys, or private routes.',
  purpose: 'Check whether the advertised live-tracking page exposes coordinates or a public map/data reference in its server-delivered HTML.',
  pages: [],
};
for (const page of pages) {
  const result = { ...page };
  try {
    const response = await fetch(page.url, {
      headers: { accept: 'text/html', 'user-agent': 'DakarBus-public-source-audit/1.0' },
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    });
    const html = await response.text();
    result.httpStatus = response.status;
    result.finalUrl = response.url;
    result.contentType = response.headers.get('content-type');
    result.ok = response.ok;
    result.inspection = inspectPublicTrackingHtml(html, response.url);
    if (page.key === 'live') {
      const liveChunk = result.inspection.scripts.find(url => new URL(url).pathname.includes('/app/live/page-'));
      if (liveChunk) {
        try {
          const chunkResponse = await fetch(liveChunk, {
            headers: { accept: 'text/javascript, application/javascript, */*', 'user-agent': 'DakarBus-public-source-audit/1.0' },
            signal: AbortSignal.timeout(20000),
          });
          const chunkText = await chunkResponse.text();
          result.publicPageScript = {
            url: liveChunk,
            httpStatus: chunkResponse.status,
            contentType: chunkResponse.headers.get('content-type'),
            ok: chunkResponse.ok,
            inspection: inspectPublicTrackingScript(chunkText, response.url),
          };
        } catch (error) {
          result.publicPageScript = { url: liveChunk, error: String(error?.message ?? error) };
        }
      }
    }
    await writeFile(`${out}/${page.key}.html`, html);
  } catch (error) {
    result.error = String(error?.message ?? error);
  }
  manifest.pages.push(result);
  await new Promise(resolve => setTimeout(resolve, 1000));
}
await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(`${out}/README.md`, [
  '# Public VisiteGorée tracking-page inspection',
  '',
  'Only the public home page and the advertised /live page were requested anonymously.',
  'No scripts were executed. Only the single public page-specific JavaScript asset linked by /live was downloaded as text for static inspection; no private API was called and no credentials or browser session were used.',
  'The inspection reports HTML metadata and a sanitized summary of the public script: keyword counts and URL paths with query strings removed. It does not execute the script or call any discovered API.',
  'A client-rendered map may require a browser to inspect; this artifact does not claim that a map is live GPS unless a timestamped vessel position is independently visible.',
  '',
  'See manifest.json.',
].join('\n') + '\n');
console.log(JSON.stringify(manifest, null, 2));
