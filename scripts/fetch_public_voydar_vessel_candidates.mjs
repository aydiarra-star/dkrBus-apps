#!/usr/bin/env node
import { assessPosition } from './public_voydar_position_validation.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'artifacts/public-voydar-vessel-check';
await mkdir(OUT, { recursive: true });

const candidates = [
  { id: '9099121', expectedName: 'COUMBA CASTEL', identifier: 'IMO', note: 'historical chaloupe candidate; current assignment to passenger rotations is not confirmed' },
  { id: 'mmsi-663334000', expectedName: 'B. JOSEPH NDIAYE', identifier: 'unverified MMSI candidate', note: 'public AIS listing has an identifier-field inconsistency; identity must be rechecked' },
];
const manifest = {
  retrievedAt: new Date().toISOString(),
  source: 'Voydar public vessel endpoint',
  documentation: 'https://www.voydar.com/developers/credits',
  access: 'Unauthenticated public GET; no API key, cookies, credentials or private endpoint.',
  policy: 'Read-only identity/provenance check. No position is accepted unless vessel identity, coordinates, timestamp, source, licence and freshness all pass.',
  candidates: [],
};
for (const candidate of candidates) {
  const url = `https://www.voydar.com/api/v1/vessels/${candidate.id}`;
  const result = { ...candidate, url, status: 'unavailable' };
  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    });
    result.httpStatus = response.status;
    const raw = await response.text();
    await writeFile(`${OUT}/${candidate.id.replace(/[^a-zA-Z0-9-]/g, '_')}.json`, raw + '\n');
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${raw.slice(0, 250)}`);
    const body = JSON.parse(raw);
    result.returnedName = body.name ?? null;
    result.sources = body.sources ?? [];
    result.license = body.license ?? [];
    result.withheld = body.withheld ?? [];
    result.positionAssessment = assessPosition(body, candidate.expectedName, Date.now());
    result.status = result.positionAssessment.usableAsLivePosition ? 'verified_fresh_position' :
      (result.positionAssessment.identityMatches ? 'identity_found_no_usable_live_position' : 'identity_mismatch_or_unresolved');
  } catch (error) {
    result.error = String(error?.message ?? error);
  }
  manifest.candidates.push(result);
  await new Promise(resolve => setTimeout(resolve, 1200));
}
manifest.verifiedLivePositions = manifest.candidates.filter(c => c.positionAssessment?.usableAsLivePosition).length;
manifest.identitiesFound = manifest.candidates.filter(c => c.positionAssessment?.identityMatches).length;
await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeFile(`${OUT}/README.md`, [
  '# Public vessel identity and AIS-position check',
  '',
  'Two unauthenticated public GET requests to Voydar vessel profiles.',
  'No live position is accepted unless identity, coordinates, timestamp, source, licence and freshness all pass.',
  'A withheld position is recorded as withheld; no key, paywall or access control is bypassed.',
  'The historical chaloupe names are not assumed to be the currently assigned fleet.',
  '',
  'See manifest.json for per-candidate results.',
].join('\n') + '\n');
console.log(JSON.stringify(manifest, null, 2));
if (manifest.candidates.some(c => c.status === 'unavailable')) process.exitCode = 1;
