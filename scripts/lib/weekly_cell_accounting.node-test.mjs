import test from 'node:test'
import assert from 'node:assert/strict'
import { assertWeeklyCellFilesAccounted } from './weekly_cell_accounting.mjs'

const file = (overrides = {}) => ({
  path: 'src/data/weekly-cells/aftu-73-inbound.json',
  data: {
    family: 'aftu', code: '73', side: 'inbound',
    page: 'https://example.test/line-73-inbound',
    source: 'https://example.test/timetable-73-inbound',
    ...overrides,
  },
})
const reference = (overrides = {}) => ({
  network: 'aftu', sourceCode: '73', side: 'inbound',
  source: 'aftu-73-directions.json', kind: 'quarantined-service-reference',
  status: 'quarantined-unverified-secondary-sheets',
  schedule: { line: '73', sourceUrl: 'https://example.test/line-73-inbound' },
  ...overrides,
})

test('accounts a quarantined timetable explicitly without making it passenger-attached', () => {
  const path = file().path
  assert.deepEqual(assertWeeklyCellFilesAccounted({
    weeklyFiles: [file()], passengerAttachments: new Set(), unassigned: [reference()],
  }), [path])
})

test('keeps files already attached to a passenger board on the strict normal path', () => {
  assert.deepEqual(assertWeeklyCellFilesAccounted({
    weeklyFiles: [file()],
    passengerAttachments: new Set([file().path]),
    unassigned: [],
  }), [])
})

test('does not let a quarantine reference excuse a different line, side, family, or page', () => {
  for (const data of [
    { code: '72' },
    { side: 'outbound' },
    { family: 'ddd' },
    { page: 'https://example.test/another-page' },
  ]) {
    assert.throws(() => assertWeeklyCellFilesAccounted({
      weeklyFiles: [file(data)], passengerAttachments: new Set(), unassigned: [reference()],
    }), /sans panneau passager ni référence quarantainée unique/)
  }
})

test('rejects duplicate matching references rather than choosing one', () => {
  assert.throws(() => assertWeeklyCellFilesAccounted({
    weeklyFiles: [file()], passengerAttachments: new Set(), unassigned: [reference(), reference()],
  }), /sans panneau passager ni référence quarantainée unique/)
})

test('does not accept an ordinary source reference or a non-quarantined source as an orphan justification', () => {
  for (const altered of [
    { kind: 'service-reference' },
    { status: 'verified' },
    { schedule: { line: '73' } },
  ]) {
    assert.throws(() => assertWeeklyCellFilesAccounted({
      weeklyFiles: [file()], passengerAttachments: new Set(), unassigned: [reference(altered)],
    }), /sans panneau passager ni référence quarantainée unique/)
  }
})

test('does not let one quarantine reference account for multiple distinct files', () => {
  const second = file({ source: 'https://example.test/second-times-file' })
  second.path = 'src/data/weekly-cells/aftu-73-inbound-copy.json'
  assert.throws(() => assertWeeklyCellFilesAccounted({
    weeklyFiles: [file(), second], passengerAttachments: new Set(), unassigned: [reference()],
  }), /sans panneau passager ni référence quarantainée unique|déjà utilisée/)
})
