import assert from 'node:assert/strict'

const quarantinedStatuses = new Set([
  'unverified-terminal-crosswalk',
  'quarantined-unverified-secondary-sheets',
])

/**
 * Every detailed weekly-cell JSON must either feed a passenger-facing board or
 * be explicitly linked to a quarantined service reference in the source audit.
 * The latter is accounting only: it does not attach the schedule to a route or
 * make it eligible for a passenger countdown.
 */
export function assertWeeklyCellFilesAccounted({ weeklyFiles, passengerAttachments, unassigned }) {
  const quarantineReferences = unassigned.filter(entry =>
    entry.kind === 'quarantined-service-reference'
      && entry.network
      && entry.sourceCode
      && entry.side
      && entry.source
      && quarantinedStatuses.has(entry.status)
      && entry.schedule?.line
      && entry.schedule?.sourceUrl,
  )
  const usedQuarantineReferences = new Set()
  const accountedAsQuarantined = []

  for (const { path, data } of weeklyFiles) {
    if (passengerAttachments.has(path)) continue

    const matches = quarantineReferences.filter(entry =>
      entry.network === data.family
        && String(entry.sourceCode) === String(data.code)
        && entry.side === data.side
        && String(entry.schedule.line) === String(data.code)
        && entry.schedule.sourceUrl === data.page,
    )
    assert.equal(matches.length, 1,
      `${path}: fichier horaire sans panneau passager ni référence quarantainée unique (famille/code/sens/page)`)
    assert(!usedQuarantineReferences.has(matches[0]),
      `${path}: référence horaire quarantainée déjà utilisée par un autre fichier`)
    usedQuarantineReferences.add(matches[0])
    accountedAsQuarantined.push(path)
  }
  return accountedAsQuarantined
}
