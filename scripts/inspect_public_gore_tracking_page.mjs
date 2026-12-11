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
      const sameOriginScripts = result.inspection.scripts.filter(url => {
        try {
          const parsed = new URL(url);
          return parsed.origin === new URL(response.url).origin &&
            !parsed.pathname.includes('/polyfills-') &&
            !parsed.pathname.includes('/webpack-');
        } catch { return false; }
      }).slice(0, 12);
      result.publicPageScripts = [];
      for (const scriptUrl of sameOriginScripts) {
        try {
          const chunkResponse = await fetch(scriptUrl, {
            headers: { accept: 'text/javascript, application/javascript, */*', 'user-agent': 'DakarBus-public-source-audit/1.0' },
            signal: AbortSignal.timeout(20000),
          });
          const chunkText = await chunkResponse.text();
          result.publicPageScripts.push({
            url: scriptUrl,
            httpStatus: chunkResponse.status,
            contentType: chunkResponse.headers.get('content-type'),
            ok: chunkResponse.ok,
            inspection: inspectPublicTrackingScript(chunkText, response.url),
          });
        } catch (error) {
          result.publicPageScripts.push({ url: scriptUrl, error: String(error?.message ?? error) });
        }
        await new Promise(resolve => setTimeout(resolve, 400));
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
  'No scripts were executed. Up to 12 first-party JavaScript chunks linked by the public /live page were downloaded as text for static inspection; no private API was called and no credentials or browser session were used.',
  'The inspection reports HTML metadata and sanitized script summaries only. A separate permission check tests the public page\'s anonymous client role with HEAD requests; this inspection script does not call the data API or download table rows.',
  'A client-rendered map may require a browser to inspect; this artifact does not claim that a map is live GPS unless a timestamped vessel position is independently visible.',
  '',
  'See manifest.json.',
].join('\n') + '\n');
console.log(JSON.stringify(manifest, null, 2));
