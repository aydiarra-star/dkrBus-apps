#!/usr/bin/env node
// Render the same open React panel used by Explorer. The cell-by-cell audit
// separately compares its selector to transcribed source columns, including
// passage boundaries. Here a correct time in memory alone is not sufficient.
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'
const app = await createServer({configFile:false, appType:'custom',logLevel:'error', esbuild:{jsx:'automatic'},
  optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false,watch:null,ws:false}})
try {
  const { BusDirectionPanel } = await app.ssrLoadModule('/src/components/EstimatedLineScheduleBoard.tsx')
  const { BUS_BOARD_LINES } = await app.ssrLoadModule('/src/domain/busBoardCatalog.ts')
  const { compileSign } = await app.ssrLoadModule('/src/domain/busSignReading.ts')
  const { formatPassageCountdown } = await app.ssrLoadModule('/src/domain/headways.ts')
  for (const iso of ['2026-11-19T05:10:59Z','2026-11-19T14:00:00Z','2026-11-19T19:00:00Z','2026-11-20T23:59:59Z','2026-11-21T00:52:59Z','2026-11-21T14:00:00Z','2026-11-22T19:00:00Z']) for (const estimates of [false,true]) {
    const now = Date.parse(iso), day = Date.parse(iso.slice(0,10)+'T00:00Z')
    let panels=0, occurrences=0, timers=0, projections=0, readingLinks=0
    const timersByFamily={ddd:0,aftu:0,tata:0}
    for (const [family, lines] of Object.entries(BUS_BOARD_LINES)) for (const line of lines) if (!line.aliasOf) {
      for (const [idx,d] of line.directions.entries()) {
        const sign=compileSign(d,day,estimates), id=line.key+'/'+(idx+1), name=family.toUpperCase()+' '+line.code
        const html = renderToStaticMarkup(createElement(BusDirectionPanel,{d,sign,estimates,now,name,open:true,toggle(){},id}))
        const doc = JSDOM.fragment(html), rows = [...doc.querySelectorAll('.bus-occurrences li')]
        const check=(el,rank) => {
          const {kind,passage:p} = sign.at(rank,now), loc=`${id} r${rank} ${iso} estimations=${estimates}`
          const secondaryClock=el.querySelector('time, .passage-remaining'),value=el.querySelector('.station-board-passage strong')?.textContent
          const hasScheduledPassage = p.state==='active' && (kind==='dated'||kind==='weekly')
          const active = hasScheduledPassage && p.serviceStarted === true
          const upcoming = kind !== 'model' && p.state==='upcoming' && 'at' in p
          const timed = hasScheduledPassage || upcoming
          assert.equal(!!secondaryClock,false,loc)
          assert.equal(!!el.querySelector('[role=timer]'),timed,loc)
          assert.equal(!!el.querySelector('svg.station-board-double-apostrophe'),active,loc)
          if(timed) {
            const minutes=Math.max(1,Math.ceil((p.at-now)/60000))
            assert.equal(value,formatPassageCountdown(minutes),loc)
            assert(!/\b(?:[01]\d|2[0-3]):[0-5]\d\b/.test(value),loc)
            assert(!/\d+\s*s\b/i.test(value),loc)
          }
          return {active,estimate:kind==='model' && 'at' in p}
        }
        const toggle=doc.querySelector('.station-board-direction-toggle');assert.equal(toggle.getAttribute('aria-controls'),id);check(toggle,1)
        assert.equal(rows.length,d.points.length,id);panels++
        for (const [i,el] of rows.entries()) {
          assert.equal(el.querySelector('.bus-rank').textContent,`${i+1}.`,id);assert.equal(el.querySelector('.station-board-stop strong').textContent,d.sourceHours?.printedLabels?.[i+1]??d.points[i],id)
          if(d.sourceHours?.printedLabels?.[i+1]) assert(el.textContent.includes('Libellé local : '+d.points[i]),id)
          const r=check(el,i+1);occurrences++;timers+=Number(r.active);projections+=Number(r.estimate);timersByFamily[family]+=Number(r.active)
          // Passenger panels never expose external source links.
          const link=el.querySelector('a');assert.equal(link,null,id)
        }
      }
    }
    console.log(JSON.stringify({iso,estimates,panels,occurrences,timers,timersByFamily,projections,readingLinks}))
  }
} finally { await app.close() }
