import { mkdir, writeFile } from 'node:fs/promises';

const pages = [
  {
    side: 'outbound',
    from: 'Gare Baux Maraichers',
    to: 'Gare Palais',
    expectedRanks: 41,
    url: 'https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256293-0',
  },
  {
    side: 'inbound',
    from: 'Gare Palais',
    to: 'Gare Baux Maraichers',
    expectedRanks: 39,
    url: 'https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256292-0',
  },
];

const decode = (value) => value
  .replace(/&nbsp;|&#160;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&#(\d+);|&#x([0-9a-f]+);/gi, (_, decimal, hex) => {
    const code = decimal ? Number(decimal) : Number.parseInt(hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd';
  });

const textOf = (html) => decode(html
  .replace(/<!--[^]*?-->|<(script|style|noscript)\b[^>]*>[^]*?<\/\1\s*>/gi, ' ')
  .replace(/<\/(?:tr|td|th|p|div|li|h[1-6]|section|article)\s*>/gi, '\n')
  .replace(/<[^>]*>/g, ' '))
  .replace(/[\t\r ]+/g, ' ')
  .replace(/ *\n */g, '\n')
  .replace(/\n{2,}/g, '\n')
  .trim();

const cellText = (html) => textOf(html).replace(/\n/g, ' ').trim();
const timePattern = /\b(?:[01]\d|2[0-3]):[0-5]\d\b/g;

async function fetchPage(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {\n          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',\n          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',\n          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.7',\n          'Referer': 'https://moovitapp.com/',\n        },
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      const html = await response.text();\n      if (html.trim().length < 500) throw new Error(`Empty or blocked HTML response (HTTP ${response.status}, ${html.length} bytes) for ${url}`);\n      return html;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise(resolve => setTimeout(resolve, [1000, 3000][attempt]));
    }
  }
  throw lastError ?? new Error(`Unable to fetch ${url}`);
}

function extractTables(html) {
  const tables = [];
  for (const [, tableHtml] of html.matchAll(/<table\b[^>]*>([^]*?)<\/table\s*>/gi)) {
    const rows = [];
    for (const [, rowHtml] of tableHtml.matchAll(/<tr\b[^>]*>([^]*?)<\/tr\s*>/gi)) {
      const cells = [...rowHtml.matchAll(/<(?:td|th)\b[^>]*>([^]*?)<\/(?:td|th)\s*>/gi)]
        .map(([, cell]) => cellText(cell));
      if (cells.length) rows.push(cells);
    }
    if (rows.length) tables.push(rows);
  }
  return tables;
}

function analyse(page, html) {
  const visibleText = textOf(html);
  const lines = visibleText.split('\n').map(line => line.trim()).filter(Boolean);
  const timeLines = lines.map((line, index) => ({
    line: index + 1,
    text: line,
    times: line.match(timePattern) ?? [],
  })).filter(row => row.times.length >= 3);
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([^]*?)<\/h\1\s*>/gi)]
    .map(([, level, content]) => ({ level: Number(level), text: cellText(content) }));
  const tables = extractTables(html);
  const tableRows = tables.flat();
  const candidateRows = tableRows.length
    ? tableRows.map((cells, index) => ({ row: index + 1, cells, times: cells.flatMap(cell => cell.match(timePattern) ?? []) }))
    : timeLines.map(({ line, text, times }) => ({ row: line, text, times }));
  return {
    side: page.side,
    from: page.from,
    to: page.to,
    expectedRanks: page.expectedRanks,
    url: page.url,
    title: headings[0]?.text ?? lines.slice(0, 4).join(' | '),
    headings,
    htmlBytes: Buffer.byteLength(html),
    tableCount: tables.length,
    tableRowCount: tableRows.length,
    timeLineCount: timeLines.length,
    candidateRows,
    visibleText: lines,
    extractionNote: tables.length
      ? 'HTML table cells extracted; verify day grouping and exact stop-column count before transcription.'
      : 'No HTML table found; visible time-bearing lines retained for structural review, not promoted to a timetable.',
  };
}

await mkdir('artifacts/ddd-233', { recursive: true });
const report = {
  generatedAt: new Date().toISOString(),
  policy: 'Acquisition and structural review only. Never publish or activate countdowns from this artifact alone. Preserve each direction and each printed service-day section; do not infer missing cells.',
  status: 'NOT_YET_VERIFIED',
  pages: [],
  errors: [],
};
for (const page of pages) {
  try {
    const html = await fetchPage(page.url);
    const result = analyse(page, html);
    report.pages.push(result);
    console.log(`::notice title=DDD 233 ${page.side}::${result.tableCount} tables · ${result.tableRowCount} table rows · ${result.timeLineCount} time lines`);
  } catch (error) {
    report.status = 'PARTIAL_SOURCE_RESPONSE';
    report.errors.push({ side: page.side, url: page.url, error: String(error) });
    console.log(`::warning title=DDD 233 ${page.side} non acquis::${String(error).replaceAll('%', '%25')}`);
  }
}
if (report.pages.length !== pages.length) report.status = 'PARTIAL_SOURCE_RESPONSE';
await writeFile('artifacts/ddd-233/timetable-acquisition.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({
  status: report.status,
  pages: report.pages.map(({ side, tableCount, tableRowCount, timeLineCount }) => ({ side, tableCount, tableRowCount, timeLineCount })),
  errors: report.errors,
}, null, 2));
