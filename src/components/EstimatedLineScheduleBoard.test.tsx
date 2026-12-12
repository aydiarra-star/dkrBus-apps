// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BUS_BOARD_LINES } from '../domain/busBoardCatalog'
import { fixtureNetwork } from '../test/passengerTransferFixture'
import { EstimatedLineScheduleBoard } from './EstimatedLineScheduleBoard'

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-19T07:40:00Z')) })
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals() })
const buttons = (c: HTMLElement, code: string) => [...c.querySelectorAll<HTMLButtonElement>(`[data-line-code="${code}"] .station-board-direction-toggle`)]
const opened = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('.bus-occurrences li')]
const value = (r: Element) => r.querySelector('.station-board-passage strong')!.textContent!
function withEstimates(node: React.ReactElement) {
  return render(node)
}

describe('panneaux voyageurs des bus', () => {
  it('affiche les comptes à rebours estimés à l’aller et au retour sans secondes secondaires', async () => {
    vi.setSystemTime(new Date('2026-11-19T05:50:00Z'))
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    const [out,back] = buttons(container,'84')
    for (const direction of [out,back]) {
      expect(direction.querySelector('[role="timer"]')).not.toBeNull()
      expect(direction.querySelector('[role="timer"] strong')?.textContent?.trim()).not.toBe('')
      expect(direction.querySelector('.passage-remaining, time')).toBeNull()
    }
    fireEvent.click(back)
    const rows = opened(container); expect(rows).toHaveLength(73)
    expect(rows.map(r => r.querySelector('.bus-rank')!.textContent)).toEqual(Array.from({ length:73 },(_,i) => `${i+1}.`))
    expect(rows[0].textContent).toContain('Delafosse Commerce'); expect(rows.at(-1)?.textContent).toContain('Arrivée au terminus')
    expect(container.querySelectorAll('.passage-remaining, time')).toHaveLength(0)
    fireEvent.click(out); expect(back.getAttribute('aria-expanded')).toBe('false')
    expect(opened(container)[0].textContent).toContain('Jaxaay 2 Pénitence')
    expect(container.textContent).not.toMatch(/\bFCFA\b|temps réel/i)
  })
  it('conserve les deux listes CETUD (93/90), y compris les libellés répétés et le vrai terminus', () => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    const [out,back] = buttons(container,'83'); fireEvent.click(out); expect(opened(container)).toHaveLength(93)
    const start = opened(container)[0].textContent; fireEvent.click(back); expect(opened(container)).toHaveLength(90)
    expect(opened(container)[0].textContent).not.toBe(start); expect(container.querySelectorAll('.bus-occurrences')).toHaveLength(1)
  })
  it('laisse Banoba sans minutes et maintient la grille de Fass Mbao sur sa propre variante, jamais sur Comico', () => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    for (const b of [...buttons(container,'85'), ...buttons(container,'58').slice(0,2)]) {
      expect(value(b)).toBe('—'); fireEvent.click(b); expect(opened(container)).toHaveLength(0)
      expect(container.querySelector('.bus-occurrences')!.textContent).not.toMatch(/Baye Ly Lac Rose|Terminus Fass Mbao/i)
    }
    const variants = buttons(container,'58').slice(2); expect(variants).toHaveLength(3)
    for (const [i,b] of variants.entries()) {
      if (i === 2) {
        expect(value(b)).toBe('—')
        fireEvent.click(b)
        expect(opened(container)).toHaveLength(49)
        expect(container.querySelectorAll('.bus-occurrences time')).toHaveLength(0)
        expect(container.querySelector('.bus-occurrences')!.textContent).toContain('aucun compte à rebours')
        expect(opened(container)[0].textContent).toContain('Sham Terminus 38 45 58')
        continue
      }
      expect(value(b)).toBe(i ? '15 min' : '2 min') // les prochaines origines imprimées à 07:40 sont 07:55 / 07:42
      fireEvent.click(b); expect(opened(container)).toHaveLength(i ? 43 : 39)
      expect(container.querySelectorAll('.bus-occurrences time, .passage-remaining')).toHaveLength(0)
      expect(opened(container)[i ? 42 : 0].textContent).toContain('Libellé local')
    }
  })
  it.each([['74',14,/Bargny.*Colobane.*Jaxaay.*Keur Massar.*COCEHAS/i],['80',17,/Diamalaye.*Keur Massar.*Darou Thioub/i]] as const)('modélise uniquement les repères publiés de la %s', (code,n,route) => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    const [out,back] = buttons(container,code); expect(out.querySelector('[role="timer"]')).not.toBeNull(); expect(out.querySelector('.bus-estimate small')?.textContent).toBe('Estimé'); expect(value(back)).toBe('—')
    fireEvent.click(out); expect(opened(container)).toHaveLength(n); expect(container.querySelector('.bus-occurrences')?.textContent).toMatch(route)
    expect(container.querySelector('.bus-occurrences-head')!.textContent).toContain(`${n} repères`)
    fireEvent.click(back); expect(opened(container)).toHaveLength(0); expect(container.querySelector('.bus-occurrences')!.textContent).toContain('Retour non confirmé')
  })
  it('filtre par numéro exact ou par arrêt, sépare TATA et AFTU et ne réutilise pas une grille homonyme', () => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    const find = within(container).getByRole('searchbox'); expect(container.querySelectorAll('[data-family=aftu]')).toHaveLength(73)
    fireEvent.change(find,{target:{value:'84'}}); expect(container.querySelectorAll('[data-line-code]')).toHaveLength(1)
    expect(buttons(container,'84')[0].querySelector('[role="timer"]')).not.toBeNull()
    fireEvent.click(within(container).getByRole('button',{name:'TATA'})); expect(value(buttons(container,'84')[0])).toBe('—')
    fireEvent.change(find,{target:{value:''}}); expect(container.querySelectorAll('[data-family=tata]')).toHaveLength(65)
    fireEvent.change(find,{target:{value:'mbeubeuss'}}); expect(buttons(container,'59')).toHaveLength(2)
    fireEvent.click(buttons(container,'59')[0]); expect(opened(container)).toHaveLength(14); expect(value(opened(container)[0])).toBe('—')
    expect(opened(container)[0].textContent).toContain('Stade L.S.S'); expect(opened(container).at(-1)?.textContent).toContain('Mbarou Samba Dème')
  })
  it('ouvre TO1 pour son autre identifiant sans doubler les rangs ni emprunter le TAF TAF aéroport', () => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="ddd" />)
    const box = within(container).getByRole('searchbox')
    for (const alias of ['TO1','DDD TAF_TAF_TO1','TAF TAF TO1']) {
      fireEvent.change(box,{ target:{ value:alias } }); expect(container.querySelectorAll('[data-line-code]')).toHaveLength(1)
      expect(buttons(container,'TO1')[0].textContent).toMatch(/Ouakam.*Palais 2/)
    }
    fireEvent.click(buttons(container,'TO1')[0]); expect(opened(container)).toHaveLength(10)
    fireEvent.change(box,{ target:{ value:'TAF TAF' } }); expect(buttons(container,'TAF_TAF')).toHaveLength(4)
    expect(container.textContent).toMatch(/AIBD/); expect(container.textContent).not.toMatch(/Palais 2/)
  })
  it('respecte la direction du texte quand le titre est dans l’autre sens et ne colle pas le texte sur une fiche en conflit', () => {
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="aftu_tata" />)
    fireEvent.click(buttons(container,'24')[1]); expect(opened(container)[0].textContent).toContain('Notaire'); expect(opened(container).at(-1)?.textContent).toContain('Université Cheikh Anta Diop')
    const [index,,body] = buttons(container,'1'); fireEvent.click(index); expect(opened(container)).toHaveLength(0)
    fireEvent.click(body); expect(opened(container).at(-1)?.textContent).toMatch(/HLM Grand Médine/)
  })
  it('reste sans arc avant l’ouverture; après fermeture, ne projette pas demain', () => {
    vi.setSystemTime(new Date('2026-11-19T03:20:00Z'))
    const { container } = withEstimates(<EstimatedLineScheduleBoard network="ddd" />)
    const [a,b] = buttons(container,'7').slice(2); expect(value(a)).toMatch(/^(?:\d+ min|\d+ h(?: \d+(?: min)?)?)$/); expect(value(b)).toMatch(/^(?:\d+ min|\d+ h(?: \d+(?: min)?)?)$/)
    expect(a.querySelector('.station-board-double-apostrophe')).toBeNull(); expect(b.querySelector('.station-board-double-apostrophe')).toBeNull()
    vi.setSystemTime(new Date('2026-11-19T23:59Z')); act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(value(a)).toBe('Fin de service'); expect(value(b)).toBe('Fin de service')
  })
  it('préfère la grille datée distincte en tête et ne montre plus l’édition de recherche d’hier', () => {
    const base = fixtureNetwork.patterns[0], origin = Date.parse('2026-11-19T07:42Z')/1000
    const times = { kind:'offsets' as const,source:'test',arrivals:[0,200],departures:[0,230] }
    const pattern = { ...base,mode:'ddd' as const,shape:{...base.shape,source:'REVIEWED_GTFS_SHAPE' as const},lineId:'gtfs:qa:w:0',name:'Bus de recette',times,arrivals:times.arrivals,departures:times.departures,service:{ kind:'timetable' as const,source:'qa',departures:[origin] } }
    const net = { ...fixtureNetwork,patterns:[pattern] }, published = { snapshot:'qa', day:'2026-11-19',network:net,rediscover:vi.fn() }
    const fetcher = vi.fn((_input: RequestInfo | URL) => Promise.resolve(new Response('{}',{status:404}))); vi.stubGlobal('fetch',fetcher)
    const { container } = render(<EstimatedLineScheduleBoard network="ddd" published={published} />)
    expect(container.querySelector('.bus-board-section-title')?.textContent).toBe('Horaires du jour'); expect(fetcher).not.toHaveBeenCalled()
    fireEvent.click(buttons(container,'Bus de recette')[0])
    const terminal = opened(container).at(-1)!
    expect(terminal.textContent).toContain('6 min')
    expect(terminal.querySelector('time, .passage-remaining')).toBeNull()
    expect(terminal.querySelector('.station-board-passage strong')?.textContent).toContain('6 min')
    vi.setSystemTime(new Date('2026-11-20T07:40Z')); act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(buttons(container,'Bus de recette')).toHaveLength(0); expect(fetcher.mock.calls[0]?.[0]).toContain('date=2026-11-20')
  })
})

it('ne rend jamais de seconde horloge sous les comptes à rebours', () => {
  vi.setSystemTime(new Date('2026-11-19T19:00:01Z'))
  const { container, unmount } = render(<EstimatedLineScheduleBoard network="ddd" />)
  const [a, b] = buttons(container, '7').slice(2); fireEvent.click(a)
  const rows = [a, b, ...opened(container)]
  expect(rows.length).toBeGreaterThan(2)
  expect(container.querySelectorAll('time, .passage-remaining')).toHaveLength(0)
  expect(vi.getTimerCount()).toBe(1)
  fireEvent.click(b); expect(opened(container).length).toBeGreaterThan(0)
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  try {
    act(() => document.dispatchEvent(new Event('visibilitychange'))); expect(vi.getTimerCount()).toBe(0)
    vi.setSystemTime(new Date('2026-11-19T23:59:00Z')); hidden.mockReturnValue(false)
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect([value(a), value(b)]).toEqual(['Fin de service', 'Fin de service'])
    for (const el of [a, b, ...opened(container)]) expect(el.querySelector('time, .passage-remaining, svg.station-board-double-apostrophe')).toBeNull()
    unmount(); expect(vi.getTimerCount()).toBe(0)
  } finally { hidden.mockRestore() }
})


it('does not expose external map or timetable links in DDD, AFTU or TATA details', () => {
  const { container, rerender } = render(<EstimatedLineScheduleBoard network="ddd" />)
  for (const side of [0,1,2]) {
    fireEvent.click(buttons(container,'218')[side])
    expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
  }
  rerender(<EstimatedLineScheduleBoard network="aftu_tata" />)
  fireEvent.click(within(container).getByRole('button',{name:'TATA'}))
  fireEvent.click(buttons(container,'60')[1])
  expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
})

it('keeps quarantined AFTU 73 source sheets out of public timetable panels', () => {
  const { container } = render(<EstimatedLineScheduleBoard network="aftu_tata" />)
  const [official, back] = buttons(container,'73')
  expect(buttons(container,'73')).toHaveLength(2)
  fireEvent.click(official)
  expect(opened(container)).toHaveLength(10)
  expect(container.querySelectorAll('a[href^="http"], .bus-occurrences time, .passage-remaining')).toHaveLength(0)
  expect(container.querySelector('.bus-occurrences .bus-survey-note')).toBeNull()
  fireEvent.click(back)
  expect(opened(container)).toHaveLength(0)
  expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
})

it('does not render source-specific survey or terminus notes in bus details', () => {
  const { container } = render(<EstimatedLineScheduleBoard network="aftu_tata" />)
  fireEvent.click(within(container).getByRole('button',{name:/^TATA$/}))
  for (const code of ['54','67']) {
    const row = container.querySelector(`[data-line-code="${code}"]`)
    expect(row).not.toBeNull()
    expect(row?.querySelector('.bus-survey-note, .bus-variant-note')).toBeNull()
  }
  expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
})

it('relie la ligne AFTU 57 à ses deux profils directionnels concordants sans inverser les arrêts', () => {
  const line = BUS_BOARD_LINES.aftu.find(l => l.code === '57')!
  expect(line.directions).toHaveLength(2)
  const [rufisqueToL6, l6ToRufisque] = line.directions
  expect([rufisqueToL6.from, rufisqueToL6.to]).toEqual(['Rufisque', 'Liberté 6'])
  expect([l6ToRufisque.from, l6ToRufisque.to]).toEqual(['Liberté 6', 'Rufisque'])
  for (const d of line.directions) {
    expect(d.clock?.kind).toBe('model')
    expect(d.points.length).toBeGreaterThan(40)
    expect(d.directionPage).toMatch(/moovitapp\.com/)
  }
  expect(rufisqueToL6.points[0]).toBe('Terminus 57')
  expect(rufisqueToL6.points.at(-1)).toBe('Route Des Niayes / Av. Abdel Aziz')
  expect(l6ToRufisque.points.at(-1)).toBe('Terminus 57')

  const { container } = render(<EstimatedLineScheduleBoard network="aftu_tata" />)
  for (const direction of buttons(container, '57')) {
    expect(direction.querySelector('[role="timer"]')).not.toBeNull()
    expect(direction.querySelector('[role="timer"] strong')?.textContent?.trim()).not.toBe('')
  }
  fireEvent.click(buttons(container, '57')[0])
  expect(opened(container)).toHaveLength(rufisqueToL6.points.length)
  fireEvent.click(buttons(container, '57')[1])
  expect(opened(container)).toHaveLength(l6ToRufisque.points.length)
})
