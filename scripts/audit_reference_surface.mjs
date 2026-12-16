#!/usr/bin/env node
// Run from the root of each candidate tree, with that tree's dependencies.
// Read-only: hash the complete serialized board/journey, not just successes or durations.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const { createServer } = await import(pathToFileURL(resolve('node_modules/vite/dist/node/index.js')))
const server = await createServer({configFile:false, logLevel:'error', server:{middlewareMode:true, hmr:false, ws:false, watch:null}, optimizeDeps:{noDiscovery:true, include:[]}})
const load = path => server.ssrLoadModule(`/src/${path}.ts`)
const hash = () => createHash('sha256')
const append = (h, obj) => h.update(JSON.stringify(obj, (_, v) => v instanceof Map ? [...v.entries()] : v instanceof Set ? [...v] : v) + '\n')

try {
  const { buildStationBoard, boardLinesForNetwork } = await load('domain/stationBoard')
  const { genererHorairesTerDakarDiamniadio } = await load('domain/terDakarDiamniadio')
  const { dakarNetwork, planDakarJourney } = await load('routing/dakar')
  const { buildStopIndex } = await load('domain/stops')
  const instants = ['2026-11-19T04:44:59','2026-11-19T06:00:00','2026-11-19T12:07:30','2026-11-19T19:00:00',
    '2026-11-19T23:59:59','2026-11-20T19:00:00','2026-11-21T19:00:00','2026-11-22T19:00:00']
  const panels = hash(), trainBoards = hash(), journeys = hash()
  let boards = 0, stationRows = 0, brtBoardsWithheld = 0, pairs = 0, ok = 0
  for (const i of instants) for (const net of ['ter','brt']) for (const line of boardLinesForNetwork(net)) {
    const board = buildStationBoard(line, Date.parse(i + 'Z'))
    if (net === 'brt') {
      // The B1 operator lists 21 active stations, while the infrastructure
      // reference contains 23 points and only one direction is grounded.
      // The public station board must stay withheld at every tested instant.
      assert.equal(board, null, 'BRT station board must remain withheld until both active directions are evidenced')
      append(panels, [i,net,line.id,{status:'WITHHELD',reason:'active-station and bidirectional evidence incomplete'}])
      brtBoardsWithheld++
      continue
    }
    assert.ok(board); append(panels, [i,net,line.id,board]); boards++; stationRows += board.rows.length
  }
  // Both directions of the separate 13-station board from main, not the AIBD board.
  for (const i of instants) for (const direction of ['aller', 'retour']) {
    const train = genererHorairesTerDakarDiamniadio(direction, Date.parse(i + 'Z'))
    assert.equal(train?.rows.length, 13)
    append(trainBoards, [i, direction, train])
  }
  const options = buildStopIndex([], dakarNetwork.places.values()).filter(o => o.selectable)
  assert.equal(options.length, new Set(options.map(o => o.value)).size)
  const point = o => ({label:o.label, lat:o.lat, lng:o.lon, ...(o.kind === 'landmark' ? {kind:'map', landmarkId:o.value} : {stopId:o.stopId})})
  const at = '2026-11-19T19:00:00Z', settings = {departAt:Date.parse(at)/1000, maxChanges:3, stepFreeOnly:false}
  for (const a of options) for (const b of options) {
    if (a === b) continue
    const response = planDakarJourney(point(a), point(b), settings, dakarNetwork)
    append(journeys, [a.value,b.value,response]); pairs++; if (response.ok) ok++
  }
  const result = {at, pairs, points:options.length, ok, allOutcomesSha256:journeys.digest('hex'), instants, boards, stationRows, brtBoardsWithheld, allBoardsSha256:panels.digest('hex'), trainBoardsSha256:trainBoards.digest('hex')}
  console.log(JSON.stringify(result, null, 2))
  if (process.argv.includes('--check')) {
    // Independent parent witnesses (see docs/recette-275): journeys from Arena,
    // both kinds of rail board from main after the Diamniadio anchor correction.
    // PR #450 deliberately changes the order and displayed count of nearby stop sections.
    // The full OD matrix is replayed; its 23,562 pairs and 745 whole journeys remain unchanged.
    assert.equal(result.allOutcomesSha256, '0fd3b2bbf0b48fad8b1cf780440e7af7b74e830833e9a8b2b7b7825056b7c5ef', 'Arena journey responses changed')
    assert.equal(result.boards, instants.length, 'only the TER station board should be exposed at each tested instant')
    assert.equal(result.stationRows, instants.length * 14, 'TER station-board rows changed')
    assert.equal(result.brtBoardsWithheld, instants.length, 'BRT station board must remain withheld at every tested instant')
    assert.equal(result.allBoardsSha256, '013d04b27bbbb8cfd1ae8f94757b840b6bc8a5c3390c3aad75952f456922f4b6', 'reference board and withholding receipts changed')
    assert.equal(result.trainBoardsSha256, '07cb7a1a56726015124e54a7da79b502f40a7319b956daadb700ca3f980cd5f5', 'Dakar–Diamniadio train boards changed')
  }
} finally { await server.close() }
