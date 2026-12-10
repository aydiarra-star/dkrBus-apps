import { describe, expect, it } from 'vitest'
import line90 from './aftu-90-directions.json'
import official from './mobility-lines.json'
import { AFTU_PUBLIC_LINE_CATALOG, AFTU_TATA_PUBLIC_LINE_CATALOG } from '../domain/publicBusLineCatalog'
import { getBusLineDirections } from '../domain/bidirectionalBusLines'
import { getAftuOfficialIndexCrosswalk } from './aftuOfficialIndexCrosswalk'
import { PASSENGER_LINE_SHEETS } from '../domain/passengerLineSheets'

const catalogue = () => official.find((line) => line.network === 'aftu' && line.code === '90')

describe('AFTU 90 : correspondance catalogue / fiche directionnelle', () => {
  it('présente la ligne 90 une seule fois au catalogue voyageurs', () => {
    expect(AFTU_PUBLIC_LINE_CATALOG.filter((line) => line.line === '90')).toHaveLength(1)
    expect(AFTU_TATA_PUBLIC_LINE_CATALOG.filter((line) => line.line === '90')).toHaveLength(1)
  })

  it('reprend les terminus de la fiche validée, sans la recopier dans le catalogue', () => {
    const entry = catalogue()
    expect(entry).toBeDefined()
    expect(entry?.origin).toBe(line90.directions.outbound.waypoints[0])
    expect(entry?.destination).toBe(line90.directions.outbound.waypoints.at(-1))
    expect(entry?.origin).toBe('Terminus 90 (Départ)')
    expect(entry?.destination).toBe('Deni Birame Ndao Nord (Terminus)')
    // Une seule source de séquence : la fiche directionnelle.
    expect(entry?.waypoints).toEqual([])
    expect(entry?.detailSourceUrl).toBeNull()
  })

  it('conserve les 82 occurrences de chaque sens dans la fiche, sans horaire ni coordonnée', () => {
    expect(line90.stopCount).toEqual({ outbound: 82, inbound: 82 })
    expect(line90.directions.outbound.waypoints).toHaveLength(82)
    expect(line90.directions.inbound.waypoints).toHaveLength(82)
    expect(line90.directions.outbound.waypoints[0]).toBe('Terminus 90 (Départ)')
    expect(line90.directions.inbound.waypoints[0]).toBe('Deni Birame Ndao Nord (Départ)')
    expect(line90.directions.outbound.waypoints).not.toEqual(line90.directions.inbound.waypoints)
    for (const side of ['outbound', 'inbound'] as const) {
      expect('times' in line90.directions[side]).toBe(false)
      expect('coordinates' in line90.directions[side]).toBe(false)
    }
    expect('frequency' in line90).toBe(false)
  })

  it('ne fabrique ni fréquence ni horaire pour la ligne 90', () => {
    const entry = catalogue() as Record<string, unknown>
    expect(entry).not.toHaveProperty('frequency')
    expect(entry).not.toHaveProperty('outboundSchedule')
    expect(entry).not.toHaveProperty('inboundSchedule')
    expect(line90.note).toContain('Aucune fréquence, coordonnée ou heure')
  })

  it('expose les deux sens validés aux fiches voyageurs, sans les recopier au catalogue', () => {
    const line = getBusLineDirections('aftu', '90')
    expect(line).not.toBeNull()
    // Le registre bidirectionnel d'audit conserve sa liste de séquences
    // propriétaires ; l'accès voyageur passe par la fiche directionnelle.
    const sheets = PASSENGER_LINE_SHEETS.filter((sheet) => sheet.network === 'aftu' && sheet.line === '90')
    expect(sheets).toHaveLength(2)
    expect(sheets.map((sheet) => sheet.labels.length)).toEqual([82, 82])
    expect(sheets[0].labels[0]).toBe(catalogue()?.origin)
    expect(sheets[0].labels.at(-1)).toBe(catalogue()?.destination)
    expect(sheets[1].labels[0]).toBe('Deni Birame Ndao Nord (Départ)')
  })

  it('garde la revue de sources distincte du catalogue : un corridor d’index n’est pas une séquence', () => {
    // Aucune entrée d’index officiel AFTU pour la 90 : on n’en invente pas.
    expect(getAftuOfficialIndexCrosswalk('90')).toBeNull()
    expect(catalogue()?.sourceUrl).toBe('https://aftu-senegal.org/infos-pratiques/')
  })
})
