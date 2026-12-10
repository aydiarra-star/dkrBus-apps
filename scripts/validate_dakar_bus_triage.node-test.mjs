import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function parseCsv(source) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(value);
      value = '';
    } else if (char === '\n') {
      row.push(value.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }
  if (value.length || row.length) {
    row.push(value.replace(/\r$/, ''));
    rows.push(row);
  }
  assert.equal(quoted, false, 'CSV must not end inside a quoted field');
  const headers = rows.shift();
  assert.ok(headers?.length, 'CSV header is required');
  return rows
    .filter((cells) => cells.some((cell) => cell !== ''))
    .map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ''])));
}

const root = resolve(process.cwd(), 'docs/triage');
const directional = parseCsv(readFileSync(resolve(root, 'lacunes-par-sens-triage-2026-12-10.csv'), 'utf8'));
const lines = parseCsv(readFileSync(resolve(root, 'priorisation-lignes-2026-12-10.csv'), 'utf8'));
const number = (value) => Number(value || 0);

test('directional triage keeps all 421 source fiches unique', () => {
  assert.equal(directional.length, 421);
  const keys = directional.map((row) => row.fiche);
  assert.equal(new Set(keys).size, 421);
  assert.ok(directional.every((row) => row.sequence_status && row.timetable_status && row.priority));
});

test('directional triage reproduces DDD and AFTU coverage totals', () => {
  const totals = (family) => directional
    .filter((row) => row.famille === family)
    .reduce((sum, row) => ({
      covered: sum.covered + number(row.rangs_couverts),
      partial: sum.partial + number(row.rangs_partiels),
      noHours: sum.noHours + number(row.rangs_sans_heure),
    }), { covered: 0, partial: 0, noHours: 0 });

  assert.deepEqual(totals('ddd'), { covered: 305, partial: 447, noHours: 650 });
  assert.deepEqual(totals('aftu'), { covered: 487, partial: 688, noHours: 2409 });
});

test('TATA sectors are not silently counted as stop-time coverage', () => {
  const tata = directional.filter((row) => row.famille === 'tata');
  assert.ok(tata.length > 0);
  assert.equal(tata.reduce((sum, row) => sum + number(row.rangs_couverts) + number(row.rangs_partiels) + number(row.rangs_sans_heure), 0), 0);
  assert.ok(tata.every((row) => ['not_validated_stop_sequence', 'missing_sequence'].includes(row.sequence_status)));
});

test('line-level backlog contains 185 unique network/line keys', () => {
  assert.equal(lines.length, 185);
  const keys = lines.map((row) => row.line_key);
  assert.equal(new Set(keys).size, 185);
  assert.ok(lines.every((row) => ['ddd', 'aftu', 'tata'].includes(row.family)));
});

test('candidate schedule notes keep 67 and 71 in research-only scope', () => {
  const note = readFileSync(resolve(root, 'candidats-grilles-horaires-2026-12-10.md'), 'utf8');
  assert.match(note, /AFTU 67/);
  assert.match(note, /AFTU 71/);
  assert.match(note, /Pas encore intégré/);
  assert.match(note, /week-end/);

  const section67 = note.split('## AFTU 67')[1]?.split('## AFTU 71')[0] ?? '';
  const section71 = note.split('## AFTU 71')[1]?.split('## AFTU 62')[0] ?? '';
  assert.match(section67, /31 août 2026/);
  assert.doesNotMatch(section67, /7 décembre 2026/);
  assert.match(section71, /7 décembre 2026/);
  assert.match(section71, /31 août 2026/);
  assert.match(section67, /droits de copie et de republication/);
  assert.match(section71, /droits de copie et de republication/);
});

test('AFTU 67 and 71 source sequences match candidate grid column counts', () => {
  const line67 = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/aftu-67-directions.json'), 'utf8'));
  const line71 = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/aftu-71-directions.json'), 'utf8'));

  assert.equal(line67.waypoints.length, 71);
  assert.equal(line67.inboundWaypoints.length, 71);
  assert.equal(line67.waypoints[0], 'Espi');
  assert.equal(line67.waypoints.at(-1), 'Poste De Sante');
  assert.equal(line67.inboundWaypoints[0], 'École 6');
  assert.equal(line67.inboundWaypoints.at(-1), 'Espi');

  assert.equal(line71.waypoints.length, 54);
  assert.equal(line71.inboundWaypoints.length, 55);
  assert.equal(line71.waypoints[0], 'Terminus 71');
  assert.equal(line71.waypoints.at(-1), 'Bvard. Canal 4 / Rue Fn-32');
  assert.equal(line71.inboundWaypoints[0], 'Rocade Bel Air / Route De Fann');
  assert.equal(line71.inboundWaypoints.at(-1), 'Terminus 71');
});

test('DDD 7 keeps its existing complete weekday sheets and explicit weekend gap', () => {
  const outbound = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/bus-sheets/ddd-7-outbound.json'), 'utf8'));
  const inbound = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/bus-sheets/ddd-7-inbound.json'), 'utf8'));

  assert.equal(outbound.points.length, 27);
  assert.equal(inbound.points.length, 29);
  assert.equal(outbound.weekdays.ranks.length, 27);
  assert.equal(inbound.weekdays.ranks.length, 29);
  assert.equal(outbound.weekdays.nextUntranscribedOrigin, null);
  assert.equal(inbound.weekdays.nextUntranscribedOrigin, null);
  assert.equal(outbound.weekend, undefined);
  assert.equal(inbound.weekend, undefined);
  for (const sheet of [outbound, inbound]) {
    assert.ok(sheet.weekdays.profiles.length > 0);
    for (const profile of sheet.weekdays.profiles) {
      assert.equal(profile.elapsed.length, sheet.weekdays.ranks.length);
      assert.ok(profile.elapsed.every((value, index) => Number.isInteger(value) && value >= 0 &&
        (index === 0 || value >= profile.elapsed[index - 1])));
      assert.ok(profile.origins.every((origin) => /^\d{2}:\d{2}$/.test(origin)));
    }
  }
});

test('DDD 6 partial weekday grids retain their next-untranscribed cursors', () => {
  const outbound = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/weekly-cells/ddd-6-outbound.json'), 'utf8'));
  const inbound = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/weekly-cells/ddd-6-inbound.json'), 'utf8'));

  assert.equal(outbound.weekday.ranks.length, 69);
  assert.equal(inbound.weekday.ranks.length, 71);
  assert.equal(outbound.weekday.nextUntranscribedOrigin, '04:50');
  assert.equal(inbound.weekday.nextUntranscribedOrigin, '05:40');
  for (const grid of [outbound.weekday, inbound.weekday]) {
    assert.ok(grid.profiles.length > 0);
    for (const profile of grid.profiles) {
      assert.equal(profile.elapsed.length, grid.ranks.length);
      assert.ok(profile.elapsed.every((value, index) => Number.isInteger(value) && value >= 0 &&
        (index === 0 || value >= profile.elapsed[index - 1])));
      assert.ok(profile.origins.every((origin) => /^\d{2}:\d{2}$/.test(origin)));
    }
  }
});
