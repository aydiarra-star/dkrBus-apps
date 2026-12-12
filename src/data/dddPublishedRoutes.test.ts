import { describe, expect, it } from 'vitest'
import { DDD_PUBLISHED_ROUTES, getDddPublishedRoute } from './dddPublishedRoutes'

describe('DDD published route references', () => {
  it('keeps the published route lists as source references', () => {
    expect(DDD_PUBLISHED_ROUTES.map((route) => route.line)).toEqual([
      '1', '4', '7', '8', '9', '10', '13', '18', '20', '23', '121',
      '2', '5', '6', '11', '12', '16A', '16B', '208', '213', '218', '219',
      '220', '221', '227', '228', '232', '234', '217', '233', '311', '327', 'TO1', '319', '501',
    ])
    for (const route of DDD_PUBLISHED_ROUTES) {
      expect(route.stops.length).toBeGreaterThan(1)
      expect(route.sourceUrl).toBe(route.line === '6'
        ? 'https://demdikk.sn/info-voyageurs/'
        : 'https://demdikk.sn/reseau-urbain-dakar/')
      expect(route.directionVerified).toBe(false)
      expect(route.coordinatesVerified).toBe(false)
    }
  })

  it('preserves the published line 13 sequence without assigning its reverse', () => {
    const route = getDddPublishedRoute('13')
    expect(route?.origin).toBe('Liberté 5')
    expect(route?.destination).toBe('Palais 2')
    expect(route?.stops).toHaveLength(24)
    expect(route?.stops[0]).toContain('Liberté 5')
    expect(route?.stops.at(-1)).toBe('Terminus Palais 2')
  })

  it('keeps lines 18 and 20 as published circuits, not fabricated directional pairs', () => {
    expect(getDddPublishedRoute('18')?.kind).toBe('published_circuit')
    expect(getDddPublishedRoute('20')?.kind).toBe('published_circuit')
  })

  it('does not manufacture a sequence for a line absent from this source page', () => {
    expect(getDddPublishedRoute('6')?.origin).toBe('Cambérène 2')
    expect(getDddPublishedRoute('6')?.destination).toBe('Palais 2')
    expect(getDddPublishedRoute('6')?.sourceLabel).toBe('Dakar Dem Dikk · Info voyageurs')
  })
  it('flags the official title/sequence conflicts on lines 217 and 233', () => {
    const line217 = getDddPublishedRoute('217')
    expect(line217?.retrievedOn).toBe('2026-11-13')
    expect(line217?.destination).toBe('Ouakam')
    expect(line217?.stops.at(-1)).toBe('Terminus Aéroport LSS')
    expect(line217?.sourceConflict).toContain('titre officiel annonce Ouakam')

    const line233 = getDddPublishedRoute('233')
    expect(line233?.retrievedOn).toBe('2026-11-13')
    expect(line233?.destination).toBe('Palais 1')
    expect(line233?.stops.at(-1)).toBe('Terminus Aéroport LSS')
    expect(line233?.sourceConflict).toContain('titre officiel annonce Palais 1')
  })

  it('keeps DDD 217 and 218 separate while flagging their duplicated published sequence', () => {
    const line217 = getDddPublishedRoute('217')
    const line218 = getDddPublishedRoute('218')
    expect(line217?.stops).toEqual(line218?.stops)
    expect(line217?.sourceConflict).toContain('également publiée pour la ligne 218')
    expect(line218?.sourceConflict).toBeUndefined()
    expect(line218?.sourceDirectionNote).toContain('aussi publiée pour la ligne 217')
    expect(line217?.line).not.toBe(line218?.line)
  })

  it('preserves the newly transcribed DDD 311 and 327 sequences', () => {
    const line311 = getDddPublishedRoute('311')
    expect(line311?.kind).toBe('published_circuit')
    expect(line311?.origin).toBe('Lac Rose')
    expect(line311?.stops).toHaveLength(5)
    expect(line311?.stops.at(-1)).toBe('Croisement Keur Massar')
    expect(line311?.sourceDirectionNote).toBe('Retour vers Lac Rose')
    expect(line311?.directionVerified).toBe(false)

    const line327 = getDddPublishedRoute('327')
    expect(line327?.kind).toBe('published_order')
    expect(line327?.origin).toBe('Keur Massar')
    expect(line327?.destination).toBe('Terminus Parcelles')
    expect(line327?.stops).toHaveLength(11)
  })

  it('transcribes the official DDD 501 order without inventing a reverse sequence', () => {
    const line501 = getDddPublishedRoute('501')
    expect(line501?.origin).toBe('Palais 2')
    expect(line501?.destination).toBe('Leclerc')
    expect(line501?.kind).toBe('published_order')
    expect(line501?.stops).toEqual([
      'Terminus Palais 2',
      'Avenue Nelson Mandela',
      'Avenue Léopold Sédar Senghor',
      'Place de l’Indépendance',
      'Esso Port Embarcadère',
      'Terminus Leclerc',
    ])
    expect(line501?.retrievedOn).toBe('2026-12-12')
    expect(line501?.directionVerified).toBe(false)
    expect(line501?.coordinatesVerified).toBe(false)
    expect(line501?.sourceUrl).toBe('https://demdikk.sn/reseau-urbain-dakar/')
  })
})
