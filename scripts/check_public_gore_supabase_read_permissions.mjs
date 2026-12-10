#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function extractPublicSupabaseConfig(html, script) {
  const page = String(html ?? '');
  const bundle = String(script ?? '');
  const host = bundle.match(/https:\/\/([a-z0-9-]+\.supabase\.co)/i)?.[1] ?? null;
  const token = bundle.match(/["'](eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)["']/)?.[1] ?? null;
  if (!host || !token) return { ok: false, reason: 'public_client_config_not_found' };
  let claims;
  try { claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')); }
  catch { return { ok: false, reason: 'public_client_token_unreadable' }; }
  if (claims.role !== 'anon') return { ok: false, reason: 'client_token_is_not_anon', role: claims.role ?? null };
  const pageOrigin = (() => {
    try { return new URL(page.match(/<script[^>]+src=["']([^"']*app\/live\/page-[^"']+\.js)["']/i)?.[1] ?? 'https://gaalgoree.sn/live', 'https://gaalgoree.sn').origin; }
    catch { return 'https://gaalgoree.sn'; }
  })();
  return { ok: true, host, role: 'anon', issuer: typeof claims.iss === 'string' ? claims.iss : null, pageOrigin, token };
}

export function parseContentRange(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/(?:\d+-\d+|\*)\/(\d+|\*)/);
  if (!match || match[1] === '*') return null;
  return Number(match[1]);
}

async function main() {
  const out = 'artifacts/public-gore-supabase-read-check';
  await mkdir(out, { recursive: true });
  const result = {
    checkedAt: new Date().toISOString(),
    source: 'VisiteGorée public /live page client bundle',
    access: 'Anonymous public client configuration only; HEAD requests; no user records downloaded.',
    safety: 'The embedded key is used only if its decoded JWT role is exactly anon. Service-role or other credentials are refused. No cookies, user session, password, private key, or access-control workaround is used.',
    tables: [],
  };
  try {
    const pageResponse = await fetch('https://gaalgoree.sn/live', {
      headers: { accept: 'text/html', 'user-agent': 'DakarBus-public-source-audit/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    result.pageHttpStatus = pageResponse.status;
    if (!pageResponse.ok) throw new Error(`Public live page HTTP ${pageResponse.status}`);
    const html = await pageResponse.text();
    const scriptUrl = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)]
      .map(m => new URL(m[1], pageResponse.url).href)
      .find(url => /\/app\/live\/page-[^/]+\.js$/i.test(new URL(url).pathname));
    if (!scriptUrl) throw new Error('Public live-page bundle not found');
    result.bundleUrl = scriptUrl;
    const bundleResponse = await fetch(scriptUrl, {
      headers: { accept: 'application/javascript', 'user-agent': 'DakarBus-public-source-audit/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    result.bundleHttpStatus = bundleResponse.status;
    if (!bundleResponse.ok) throw new Error(`Public page bundle HTTP ${bundleResponse.status}`);
    const config = extractPublicSupabaseConfig(html, await bundleResponse.text());
    if (!config.ok) {
      result.configStatus = config.reason;
      if (config.role) result.detectedRole = config.role;
      throw new Error(config.reason);
    }
    result.publicClientRole = config.role;
    result.publicClientIssuer = config.issuer;
    const headers = {
      apikey: config.token,
      authorization: `Bearer ${config.token}`,
      accept: 'application/json',
      prefer: 'count=exact',
      range: '0-0',
      'range-unit': 'items',
      'user-agent': 'DakarBus-public-source-audit/1.0',
    };
    for (const table of ['positions_gps', 'departs']) {
      const url = `https://${config.host}/rest/v1/${table}?select=id`;
      const entry = { table, method: 'HEAD', url, status: 'unavailable' };
      try {
        const response = await fetch(url, { method: 'HEAD', headers, signal: AbortSignal.timeout(12000) });
        entry.httpStatus = response.status;
        entry.contentRange = response.headers.get('content-range');
        entry.rowCount = parseContentRange(entry.contentRange);
        entry.status = response.ok ? (entry.rowCount === 0 ? 'publicly_readable_empty' :
          entry.rowCount !== null ? 'publicly_readable_count_only' : 'publicly_readable_count_unknown') :
          response.status === 401 || response.status === 403 ? 'not_publicly_readable' :
          response.status === 404 ? 'table_or_endpoint_not_found' : 'http_error';
      } catch (error) {
        entry.error = String(error?.message ?? error);
      }
      result.tables.push(entry);
      await new Promise(resolve => setTimeout(resolve, 700));
    }
  } catch (error) {
    result.error = String(error?.message ?? error);
  }
  await writeFile(`${out}/manifest.json`, JSON.stringify(result, null, 2) + '\\n');
  await writeFile(`${out}/README.md`, [
    '# VisiteGorée public GPS table read-permission check',
    '',
    'Checks only whether the two table endpoints referenced by the public live-page bundle answer anonymous HEAD requests.',
    'The embedded client token is accepted only when its decoded JWT role is exactly anon.',
    'No row contents are requested or downloaded; Content-Range counts are the only table-level result.',
    'A 401/403 is recorded as not publicly readable. No alternate credentials or access-control workarounds are attempted.',
    '',
    'See manifest.json.',
  ].join('\\n') + '\\n');
  console.log(JSON.stringify(result, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
