import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const outDir = 'artifacts/public-221-transport';
await mkdir(outDir, { recursive: true });

const sources = [
  { name: 'transport.csv', url: 'https://221.orvlabs.com/donnees/transport.csv', format: 'csv' },
  { name: 'transport.json', url: 'https://221.orvlabs.com/donnees/transport.json', format: 'json' },
];
const manifest = {
  retrievedAt: new Date().toISOString(),
  policy: 'Public unauthenticated GET only. No cookies, credentials, tokens, or private endpoints. Research-only evidence; not production data.',
  datasetPage: 'https://221.orvlabs.com/donnees/transport',
  licenseStatus: 'UNSPECIFIED',
  sources: [],
};

for (const source of sources) {
  const entry = { ...source, status: 'unavailable' };
  try {
    const response = await fetch(source.url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { accept: source.format === 'json' ? 'application/json' : 'text/csv,text/plain;q=0.9,*/*;q=0.1' },
    });
    entry.httpStatus = response.status;
    entry.contentType = response.headers.get('content-type');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > 2_000_000) throw new Error(`Unexpected size: ${bytes.length}`);
    const text = bytes.toString('utf8');
    if (/^\s*</.test(text)) throw new Error('HTML response instead of a dataset');
    if (source.format === 'json') {
      JSON.parse(text);
    } else {
      const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
      if (!firstLine.includes(',')) throw new Error('CSV header not detected');
      entry.dataRows = Math.max(0, text.trimEnd().split(/\r?\n/).length - 1);
    }
    await writeFile(join(outDir, source.name), bytes);
    entry.status = 'downloaded';
    entry.bytes = bytes.length;
    entry.sha256 = createHash('sha256').update(bytes).digest('hex');
  } catch (error) {
    entry.error = String(error?.message ?? error);
  }
  manifest.sources.push(entry);
}

manifest.warning = 'The catalogue describes partial coverage, mixed provenance (including some non-official details), and no specified reuse license. Do not publish or merge these records into passenger data without per-record validation and rights review.';
await writeFile(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await writeFile(join(outDir, 'README.md'), [
  '# 221 transport dataset — research snapshot',
  '',
  'Public, unauthenticated download attempt of the CSV and JSON files listed on the dataset page.',
  'The catalogue describes 51 rows and 8 columns, partial coverage, mixed provenance and an unspecified license.',
  'This is a research-only snapshot; do not use as production or official truth without validation.',
  '',
  'Source page: https://221.orvlabs.com/donnees/transport',
  'License: unspecified on the page at retrieval time.',
  '',
  'See manifest.json for HTTP status, timestamps, sizes, and SHA-256 checksums.',
].join('\n') + '\n');
console.log(JSON.stringify(manifest, null, 2));
