import { describe, expect, it } from 'vitest'
import { BUS_BOARD_LINES } from './busBoardCatalog'
import { thiaroyeCheckpoints } from './thiaroyeCheckpoints'
import { checkpointProfiles, modelClock, sheetWeek } from './busBoardModel'
import { boardDay, busPassage, datedBusBoards, everyDay, transcribedOffsets, type BusBoardDirection, type BusFamily } from './busPassageBoard'
import { midnight, MINUTE, originSlots } from './stopPassageCountdown'
import { dakarNetwork } from '../routing/dakar'
import { fixtureNetwork } from '../test/passengerTransferFixture'
import type { Pattern } from '../routing/model'

const th = '2026-11-19', at = (clock: string, day = th) => Date.parse(`${day}T${clock}Z`)
const dirs = (f: BusFamily, c: string) => BUS_BOARD_LINES[f].find(l => l.code === c)!.directions
const get = (d: BusBoardDirection, i: number, time: string, date?: string) => {
  const now = at(time,date); return busPassage(boardDay(d,midnight(now)), i, now)
}
const clockOf = (d: BusBoardDirection) => { if (d.clock?.kind !== 'model') throw Error('missing model'); return d.clock }

describe('time on a bus sign, not a trip planner', () => {
  it('rejects malformed candidate service windows before modelling them', () => {
    const schedule = (start: string, end: string, interval: string) => ({
      line: 'test', weekday: { start, end, interval }, saturday: null, sunday: null,
      sourceUrl: 'https://example.test/line', sourceLabel: 'fixture',
    })
    expect(sheetWeek(schedule('06:00', '21:00', '12 min')).weekday).toHaveLength(1)
    expect(sheetWeek(schedule('06:00', '24:00', '12 min')).weekday).toHaveLength(1)
    for (const invalid of [
      schedule('06:00', '05:59', '12 min'),
      schedule('24:00', '24:00', '12 min'),
      schedule('06:00', '21:00', '0 min'),
      schedule('06:00', '21:00', '0.01 min'),
      schedule('06:00', '21:00', 'NaN min'),
      schedule('6:00', '21:00', '12 min'),
    ]) expect(sheetWeek(invalid).weekday).toBeNull()
  })
  it('caps later AFTU candidate windows without changing directional order or earlier service ends', () => {
    const [out65, back65] = dirs('aftu','65')
    expect(clockOf(out65).week.weekday).toEqual([{ start:'04:12', end:'22:50', every:15 }])
    expect(clockOf(back65).week.weekday).toEqual([{ start:'04:20', end:'22:50', every:12 }])
    expect(clockOf(out65).week.saturday).toEqual([{ start:'04:30', end:'22:50', every:22 }])
    expect(clockOf(back65).week.saturday).toEqual([{ start:'04:35', end:'22:50', every:18 }])
    const [out84, back84] = dirs('aftu','84')
    expect(clockOf(out84).week.weekday).toEqual([{ start:'06:00', end:'21:00', every:14 }])
    expect(clockOf(back84).week.weekday).toEqual([{ start:'05:49', end:'21:00', every:14 }])
  })
  it('keeps fractional headways, true last departures, ties, negative and invalid input separate', () => {
    const w = { start: '06:00', end: '06:30', every: 12.5 }
    expect(originSlots(w,at('00:00'))).toEqual(['06:00','06:12:30','06:25'].map(t => at(t)))
    expect(originSlots({ ...w, includePublishedLast: true },at('00:00')).at(-1)).toBe(at('06:30'))
    for (const window of [{ ...w, every: NaN },{ ...w, end: '05:59' },{ ...w, start: '24:00' }]) expect(originSlots(window,at('00:00'))).toEqual([])
    expect(transcribedOffsets(['05:49','05:51','05:51'],3)).toEqual([0,2*MINUTE,2*MINUTE])
    expect(transcribedOffsets(['06:00','05:58'],2)).toBeNull(); expect(transcribedOffsets(['99:59'],1)).toBeNull()
    expect(busPassage(null,0,at('12:00')).state).toBe('unknown')
  })
  it('uses the different first/last departures of DDD 1 without making up a Leclerc return list', () => {
    const [out, back] = dirs('ddd','1'); expect(back.points).toEqual(['Place Leclerc'])
    expect(get(out,0,'05:29')).toEqual({ state:'upcoming', at:at('05:30') })
    expect(get(back,0,'06:29')).toEqual({ state:'upcoming', at:at('06:30') })
    expect(get(out,0,'20:29:59.999')).toEqual({ state:'active', minutes:1, at:at('20:30'), serviceStarted:true })
    expect(get(out,0,'20:30').state).toBe('finished'); expect(get(back,0,'20:59')).toMatchObject({ minutes:1 })
    expect(get(out,out.points.length-1,'20:30').state).toBe('active')
    expect(get(back,1,'06:35').state).toBe('unknown')
  })
  it('preserves the operator table after Leclerc as a partial list, not a made-up timed return', () => {
    const [, ,go,back]=dirs('ddd','1'); expect([go.points.length,back.points.length]).toEqual([47,43])
    expect([go.points[43],back.points[3]]).toEqual(['CBAO (Avenue Ponty)','Poste (Avenue Ponty)'])
    expect(back.partialList).toBe(true); expect(back.points.at(-1)).toBe('Sapeur Pompier PA'); expect(back.points).not.toContain('Ront point case ba')
    for(const d of [go,back]) expect(get(d,0,'19:00')).toEqual({state:'unknown'})
  })
  it('keeps variable Maristes running profiles attached to the origin run and preserves the Fann variant', () => {
    const [fann, , out, back] = dirs('ddd','12'); expect(fann.points).toHaveLength(20)
    expect(fann.points.join(' ')).toMatch(/Hôpital Fann/); expect(clockOf(fann).peakOffsetsMs).toBeUndefined()
    expect([out,back].map(x => x.points.length)).toEqual([63,67])
    expect([out,back].map(d => [clockOf(d).offsetsMs.at(-1)!/MINUTE,clockOf(d).peakOffsetsMs!.at(-1)!/MINUTE])).toEqual([[51,66],[54,70]])
    expect(get(out,62,'05:50')).toMatchObject({ minutes:1, at:at('05:51') })
    expect(get(out,62,'08:05')).toMatchObject({ minutes:1, at:at('08:06') })
    expect(get(back,66,'08:17')).toMatchObject({ minutes:1, at:at('08:18') })
    expect(get(out,0,'06:00','2026-11-21')).toMatchObject({ minutes:20 }); expect(get(out,0,'06:00','2026-11-22')).toMatchObject({ minutes:30 })
  })
  it('counts the two Palais itineraries independently, including the 16B departure at the end of the service day', () => {
    for (const [code, n, m] of [['6',69,71],['16A',65,64],['16B',83,82]] as const) {
      const [out,back] = dirs('ddd',code).slice(-2)
      expect([out.points.length,back.points.length]).toEqual([n,m]); expect(out.to).toBe('Gare Palais'); expect(back.from).toBe('Gare Palais')
      expect(out.points).not.toEqual([...back.points].reverse())
    }
    const malika = dirs('ddd','16B').at(-2)!, board = (date:string) => boardDay(malika,at('00:00',date))!
    expect(board(th).profiles.flatMap(p => p.today)).toHaveLength(79)
    expect(board('2026-11-20').profiles.flatMap(p => p.today)).toHaveLength(78)
    expect(get(malika,0,'23:59:30')).toMatchObject({minutes:1,at:at('00:00','2026-11-20')})
    expect(get(malika,0,'23:45','2026-11-20').state).toBe('finished')
    expect(get(malika,82,'01:07:30','2026-11-20')).toMatchObject({minutes:1,at:at('01:08','2026-11-20')})
    expect(get(malika,82,'01:08','2026-11-20').state).toBe('upcoming')
    expect(get(malika,82,'08:35')).toMatchObject({minutes:1,at:at('08:36')})
    expect(get(malika,23,'00:13:30','2026-11-20')).toMatchObject({minutes:1,at:at('00:14','2026-11-20')})
    expect(get(malika,0,'23:25','2026-11-21').state).toBe('finished')
    expect(get(malika,0,'23:59:30','2026-11-22')).toMatchObject({minutes:1})
    expect(checkpointProfiles(['one','two'],[[1,'one',0,0],[2,'other',5,6]])).toBeNull()
  })
  it('reads both 311 weekly tables without manufacturing a stop or a ride from the official return instruction', () => {
    const [partial, go, back] = dirs('ddd','311')
    expect(partial.clock).toBeNull(); expect(dirs('ddd','TAF_TAF_TO1')[0].clock).toBeNull()
    expect([go,back].map(d => d.points.length)).toEqual([42,42]); expect(go.points).not.toEqual([...back.points].reverse())
    expect([go,back].map(d => [d.points[0],d.points.at(-1)])).toEqual(Array(2).fill(['Arrêt De Bus','Arrêt De Bus']))
    expect(go.points[7]).toBe('Marché De Niaga'); expect(back.points[34]).toBe('Marché De Niaga')
    expect(get(go,7,'07:08')).toMatchObject({ minutes:1, at:at('07:09') })
    expect(get(back,34,'07:39')).toMatchObject({ minutes:1, at:at('07:40') })
    expect(get(go,41,'07:09')).toMatchObject({ minutes:1, at:at('07:10') }) // 06:30 run, not the daytime profile
    for (const [i, d] of [go,back].entries()) {
      const runs = (date: string) => boardDay(d,at('00:00',date))!.profiles.flatMap(p => p.today ?? [])
      expect(runs(th).length).toBe(i ? 27 : 28); expect(runs('2026-11-21').length).toBe(i ? 17 : 18)
      expect(get(d,41,'10:15')).toMatchObject({ minutes:1, at:at('10:16') }) // 09:30 run crosses the peak boundary
      expect(get(d,41,'20:37:59')).toMatchObject({ minutes:1, at:at('20:38') }); expect(get(d,41,'20:38').state).toBe('finished')
      expect(get(d,41,'12:00','2026-11-22').state).toBe('closed')
      expect(get(d,41,i ? '20:14' : '20:25','2026-11-21')).toMatchObject({ minutes:1 })
    }
  })
  it('never transfers the Rufisque timetable or its Sunday closure to DDD Thiaroye', () => {
    const [thiaroye,,rufisque] = dirs('ddd','218'); expect(rufisque.from).toBe('Terminus Rufisque'); expect(rufisque.points).toHaveLength(69)
    expect(get(rufisque,68,'10:00','2026-11-22').state).toBe('closed')
    expect(get(thiaroye,0,'10:00','2026-11-22').state).toBe('active') // independently labelled model, not the Rufisque timetable
    expect(get(rufisque,0,'06:30','2026-11-21')).toMatchObject({ minutes:20 })
    expect(get(rufisque,0,'05:45')).toMatchObject({ minutes:25 })
    expect(dirs('ddd','217').at(-1)?.points).toHaveLength(126)
    const [go,back] = dirs('ddd','319'); expect([go,back].map(d => [d.points.length,clockOf(d).offsetsMs.at(-1)!/MINUTE])).toEqual([[27,23],[26,21]])
    expect(dirs('ddd','23').slice(2).map(d => d.points.length)).toEqual([57,56])
    expect(dirs('ddd','502').map(d => d.label)).toEqual(['Circuit']); expect(dirs('ddd','502A').map(d => d.points.length)).toEqual([1,1])
    expect(dirs('ddd','TAF_TAF').map(d => [d.from,d.to])).not.toContainEqual(['Ouakam','Palais 2'])
  })
  it('keeps AFTU 68–73 secondary sheets out of the public board and retains only official corridors', () => {
    const cases = [
      ['68', 9, 'Terminus Sébikotane', 'Terminus Station Yeumbeul', 'Sens cartographique publié'],
      ['70', 14, 'Terminus Daroukhane (Keur Serigne Assane)', 'Terminus Jaxaay 2', 'Aller · tracé officiel'],
      ['71', 18, 'Terminus Keur Massar Extension', 'Terminus Claudel', 'Aller · tracé officiel'],
      ['72', 22, 'Terminus Guédiawaye (Cité des Enseignants)', 'Terminus Kounoune (Cité Cardinal Thiandoum)', 'Aller · tracé officiel'],
      ['73', 10, 'Terminus Poste Thiaroye', 'Terminus Lac Rose', 'Aller · tracé officiel'],
    ] as const
    for (const [code, count, from, to, label] of cases) {
      const [out, back] = dirs('aftu', code)
      expect(out).toMatchObject({ label, from, to, pointKind:'repères', clock:null })
      expect(out.points).toHaveLength(count)
      expect(out.reason).toBe('Fiche directionnelle secondaire non publiée ; tracé officiel conservé sans grille validée')
      expect(back.points).toEqual([])
      expect(back.clock).toBeNull()
      expect(back.reason).toBe('Retour non confirmé')
    }
  })
  it('caps later AFTU candidate windows without changing directional order or earlier service ends', () => {
    for (const [code,counts] of Object.entries({ '79':[92,93], '81':[71,71] })) {
      const [a,b] = dirs('aftu',code); expect([a.points.length,b.points.length]).toEqual(counts)
      expect(a.points).not.toEqual([...b.points].reverse()); expect(get(b,b.points.length-1,'19:00').state).toBe('active')
    }
    const lac = dirs('aftu','73')[0]; expect(lac.to).toBe('Terminus Lac Rose'); expect(get(lac,0,'22:54').state).toBe('unknown')
    expect(get(dirs('aftu','65')[0],0,'22:41')).toMatchObject({ minutes:1, at:at('22:42') })
    expect(get(dirs('aftu','65')[0],0,'22:42').state).toBe('finished')
    const [out,back] = dirs('aftu','84'); expect(back.points[0]).toMatch(/Delafosse/); expect(out.points.at(-1)).not.toBe(back.points[0])
    expect([2,3].map(i => get(back,i,'05:50'))).toEqual(Array(2).fill({ state:'active', minutes:1, at:at('05:51'), serviceStarted:true }))
    expect(get(back,72,'07:08:59')).toMatchObject({ minutes:1 }); expect(get(back,72,'07:09')).toMatchObject({ minutes:14 })
  })
  it('ne réactive pas les repères horaires Thiaroye sur le corridor officiel AFTU 73 mis en quarantaine', () => {
    const [official, back] = dirs('aftu','73')
    expect(thiaroyeCheckpoints(official)).toEqual(official)
    expect(official).toMatchObject({ pointKind:'repères', clock:null, from:'Terminus Poste Thiaroye', to:'Terminus Lac Rose' })
    expect(official.points).toHaveLength(10)
    expect(back.points).toEqual([])
    expect(back.clock).toBeNull()
    expect(dirs('tata','73').every(other => !clockOf(other).byOrigin)).toBe(true)
  })
  it('requires the fingerprint of the consumed full ordered list, not the same family, code and count', () => {
    const d = dirs('aftu','89')[0], c = clockOf(d)
    expect(c.offsetBasis).toContain('historique')
    const changed = d.points.map((v,i) => i === 1 ? `${v} bis` : v)
    expect(modelClock('aftu','89','outbound',changed,'arrêts',{ owner:true }).offsetBasis).not.toContain('historique')
    expect(modelClock('tata','89','outbound',d.points,'arrêts',{ owner:true }).offsetBasis).not.toContain('historique')
  })
  it('carries in a late run before testing the new day/holiday, but does not repeat service tomorrow', () => {
    const late: BusBoardDirection = { ...dirs('ddd','501')[0], points:['A','B'], clock: { kind:'model', week:everyDay([{ start:'23:54',end:'23:54',every:10 }]),offsetsMs:[0,12*MINUTE],originBasis:'fixture',offsetBasis:'fixture' } }
    const holiday = '2026-12-25'
    expect(get(late,1,'00:05:59',holiday)).toMatchObject({ minutes:1, at:at('00:06',holiday) })
    expect(get(late,1,'00:06',holiday)).toEqual({ state:'calendar' })
    expect(get(late,0,'23:54')).toEqual({ state:'finished' }); expect(get(late,0,'12:00','2027-11-19').state).toBe('calendar')
  })
  it('garde les repères TATA sans horloge et ne remplit pas les retours avec un autre terminus tarifaire', () => {
    const [go, back] = dirs('tata','1')
    expect(go.from).toBe('Lat-Dior'); expect(back.points).toHaveLength(12)
    expect(back.indexSource).toBeTruthy(); expect(back.indexSource).not.toBe(back.source)
    expect(back.points.slice(1,5)).toEqual(['Scat Urbam','Liberté 6','Derklé','Liberté 4'])
    expect(back).toMatchObject({pointKind:'repères', clock:null, to:'Terminus Lat Dior'})
    const alt = dirs('tata','53').find(d=>d.from==='Lac Rose')!
    expect(alt.points).toHaveLength(10);expect(alt.clock).toBeNull();expect(alt.to).toBe('Sébikotane')
    for (const code of ['36','37','50','52','63','78','83']) {
      const ds = dirs('tata',code);expect(ds[1].points).toEqual([])
      const stages = ds.filter(d=>d.label.endsWith('sections 2020')); expect(stages).toHaveLength(2)
      expect(stages.every(d=>d.pointKind==='secteurs' && !d.clock && !d.sourceHours)).toBe(true)
    }
    expect(dirs('tata','52')[2].points.slice(2,4)).toEqual(['STATION TOTAL YEUMBEUL','KAW MONTAGNE'])
    expect(dirs('tata','52')[3].points.slice(2,4)).toEqual(['TALLY BOU KHONK','TOURNAL TALLY DIALLO'])
    expect(dirs('aftu','1').some(d=>d.source === back.source)).toBe(false)
  })
  it('exposes the separately reviewed 49-stop SAHM → COMICO variant without inventing a timetable', () => {
    const variant = dirs('aftu', '58').find(direction => direction.label === 'Retour · 49 arrêts validés')
    expect(variant).toMatchObject({
      from: 'SAHM / Gueule Tapée',
      to: 'COMICO Yeumbeul / Terminus 43',
      pointKind: 'arrêts',
      projectValidated: true,
      clock: null,
    })
    expect(variant?.points).toHaveLength(49)
    expect(variant?.points[0]).toBe('Sham Terminus 38 45 58')
    expect(variant?.points.at(-1)).toBe('Terminus 43 Yeumbeul Nord')
  })
  it('respects per-family registrations, repeated landmarks, and unavailable directions', () => {
    expect(dirs('tata','59')[0]).toMatchObject({ from:'Stade L.S.S', to:'Mbarou Samba Dème (Mbeubeuss)',pointKind:'repères' })
    expect(dirs('tata','60')[0]).toMatchObject({ from:'Colobane',to:'Bargny' })
    const sectors = dirs('tata','69')[1]; expect(sectors).toMatchObject({pointKind:'secteurs',from:'Namora'})
    expect(sectors.from).not.toBe(dirs('tata','69')[0].to); expect(dirs('tata','40')[1].points.at(-1)).toBe('SIPRES')
    expect(dirs('tata','79')[0].points).toContain('Malika'); expect(dirs('aftu','79')[0].pointKind).toBe('arrêts')
    expect(dirs('aftu','5')[1].points.slice(1,-1)).toEqual(['Rue 37','Rue 17']); expect(dirs('aftu','5')[0].points.join(' ')).not.toMatch(/retour/i)
    expect(dirs('aftu','58').slice(0,2).every(d => !d.clock)).toBe(true)
    for (const code of ['74','80']) expect(dirs('aftu',code)[1].clock).toBeNull()
    for (const code of ['85','86','87']) expect(dirs('aftu',code).every(d => d.clock === null)).toBe(true)
    const [towardsUcad, towardsJaxaay] = dirs('tata','84').filter(d => d.pointKind === 'secteurs')
    expect([towardsUcad.from,towardsUcad.to,towardsJaxaay.from,towardsJaxaay.to]).toEqual(['JAXAAY','UCAD','UCAD','JAXAAY'])
    expect(towardsUcad.points).toHaveLength(10); expect(towardsJaxaay.points).toHaveLength(10)
    const otherEnd = dirs('tata','83').find(d => d.pointKind === 'secteurs')!
    expect(otherEnd.points.slice(-3)).toEqual(['SIPRES','DIOUTIBA','JAXAAY']); expect(otherEnd.clock).toBeNull()
    expect(dirs('tata','84').every(d => d.clock === null)).toBe(true)
    // A modelled directional ride is not a dated timetable for Explorer.
    for (const family of ['ddd','aftu','tata'] as const) expect(datedBusBoards(dakarNetwork.patterns, family, at('00:00'))).toEqual([])
  })
})

it('compares all the running profiles of the same reviewed edition direction at each call; excludes other dates, families, shapes and IDs', () => {
  const base = fixtureNetwork.patterns[0]
  const p = (id: string, start: string, end: number, shape = 'shape'): Pattern => ({ ...base, mode:'tata',lineId:`gtfs:snap:review:${id}`,shape:{...base.shape,source:'REVIEWED_GTFS_SHAPE',sourceId:shape},
    times:{ kind:'offsets',arrivals:[0,end],departures:[0,end+30],source:'qa' },arrivals:[0,end],departures:[0,end+30],service:{ kind:'timetable',source:'qa',departures:[at(start)/1000] } })
  const patterns = [p('0','08:00',1200),p('1','08:03',300),p('2','08:00',100,'other'),{ ...p('0','08:00',100),lineId:'gtfs:other:review:0' }]
  const boards = datedBusBoards(patterns,'tata',at('00:00')); expect(boards).toHaveLength(3)
  const d = boards[0].directions[0]; expect(get(d,0,'08:00')).toMatchObject({ at:at('08:03') }); expect(get(d,1,'08:07')).toMatchObject({ minutes:1,at:at('08:08') })
  expect(get(d,1,'08:08')).toMatchObject({ minutes:12,at:at('08:20') }); expect(get(d,1,'08:20').state).toBe('finished')
  expect(datedBusBoards([{ ...patterns[0], shape:{...patterns[0].shape,source:'OSM_ROUTE_RELATION'} }], 'tata', at('00:00'))).toEqual([])
  expect(datedBusBoards(patterns,'aftu',at('00:00'))).toEqual([]); expect(datedBusBoards(patterns,'tata',at('00:00','2026-11-20'))).toEqual([])
})
