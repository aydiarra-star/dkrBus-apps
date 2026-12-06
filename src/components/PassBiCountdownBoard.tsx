import { useEffect, useMemo, useState } from 'react'
import { formatPassageCountdown } from '../domain/headways'
import { indexPassBiFeed, nextPassBiDeparturesAtStop, passBiFeedUrl, type PassBiFeed, type PassBiNetwork } from '../domain/passbiCountdown'
import { nextPassBiSummaryDepartures, type PassBiNetworkSummary } from '../domain/passbiNetworkSummary'
import { PassageClock } from './PassageClock'
import { PassageArcs } from './PassageArcs'

const NETWORK_LABEL: Record<PassBiNetwork, string> = { TER: 'TER', BRT: 'BRT', DDD: 'DDD', AFTU: 'AFTU' }
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim()

async function loadFeed(network: PassBiNetwork, signal: AbortSignal): Promise<PassBiFeed> {
  const response = await fetch(passBiFeedUrl(network, import.meta.env.BASE_URL), { signal })
  if (!response.ok || !response.body) throw new Error('Données horaires indisponibles')
  if (typeof DecompressionStream === 'undefined') throw new Error('Décompression gzip non prise en charge par ce navigateur')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const value = await new Response(stream).json() as PassBiFeed
  if (value?.meta?.network !== network || value.meta.calendar_mode !== 'ROLLING' || value.meta.time_semantics !== 'SCHEDULED_ONLY') {
    throw new Error('Le jeu de données ne correspond pas au réseau demandé')
  }
  return value
}

export function PassBiCountdownBoard({ network, now }: { network: PassBiNetwork; now: number }) {
  const [feed, setFeed] = useState<PassBiFeed | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [selectedStopId, setSelectedStopId] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError(''); setFeed(null); setSelectedStopId(''); setQuery('')
    loadFeed(network, controller.signal).then(value => {
      if (!controller.signal.aborted) { setFeed(value); setLoading(false) }
    }).catch(reason => {
      if (!controller.signal.aborted) { setError(reason instanceof Error ? reason.message : 'Erreur de lecture des horaires'); setLoading(false) }
    })
    return () => controller.abort()
  }, [network])

  const index = useMemo(() => feed ? indexPassBiFeed(feed) : null, [feed])
  const suggestions = useMemo(() => {
    if (!feed || !query.trim()) return []
    const q = normalize(query)
    return feed.stops.filter(stop => stop[4] === 1 && normalize(stop[1]).includes(q)).slice(0, 8)
  }, [feed, query])
  const selectedStopIndex = feed ? feed.stops.findIndex(stop => stop[0] === selectedStopId) : -1
  const departures = feed && index && selectedStopIndex >= 0
    ? nextPassBiDeparturesAtStop(feed, index, selectedStopIndex, now).slice(0, 12) : []
  const selectedStop = selectedStopIndex >= 0 ? feed?.stops[selectedStopIndex] : null

  return <section className="passbi-countdown-board" aria-label={`Horaires programmés ${NETWORK_LABEL[network]}`}>
    <header className="passbi-countdown-head">
      <strong>{NETWORK_LABEL[network]}</strong>
      <span>Prochains départs</span>
    </header>
    {loading && <p className="passbi-countdown-state">Chargement…</p>}
    {error && <p className="passbi-countdown-error" role="status">Horaires indisponibles</p>}
    {feed && <>
      <label className="passbi-countdown-search">
        <span>Arrêt</span>
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setSelectedStopId('') }}
          placeholder="Nom exact ou partie du nom" aria-label={`Rechercher un arrêt du réseau ${NETWORK_LABEL[network]}`} />
      </label>
      {suggestions.length > 0 && <ul className="passbi-countdown-suggestions">
        {suggestions.map(stop => <li key={stop[0]}>
          <button type="button" onClick={() => { setSelectedStopId(stop[0]); setQuery(stop[1]) }}>
            <strong>{stop[1]}</strong>
          </button>
        </li>)}
      </ul>}
      {!selectedStop && query.trim() && suggestions.length === 0 && <p className="passbi-countdown-state">Aucun arrêt du réseau correspondant dans ce jeu de données.</p>}
      {!selectedStop && !query.trim() && <p className="passbi-countdown-state">Rechercher un arrêt</p>}
      {selectedStop && <div className="passbi-countdown-results">
        <div className="passbi-countdown-selected">
          <strong>{selectedStop[1]}</strong>
          <button type="button" onClick={() => { setSelectedStopId(''); setQuery('') }}>Changer d’arrêt</button>
        </div>
        {departures.length === 0
          ? <p className="passbi-countdown-state">Aucun départ prochain</p>
          : <ul>{departures.map(item => {
            const minutes = Math.max(0, Math.ceil((item.at - now) / 60_000))
            const direction = item.headsign || ''
            return <li key={`${item.route.id}:${item.directionKey}`}>
              <span className="passbi-countdown-route"><strong>{item.route.short}</strong>{direction && <small>{direction}</small>}</span>
              <span className="passbi-countdown-time" role="timer"><strong>{formatPassageCountdown(minutes)}</strong><PassageClock atMs={item.at} now={now} /></span>
            </li>
          })}</ul>}
      </div>}
    </>}
  </section>
}


/** Compact network-wide countdown shown on the same tile as TER/BRT.
 * It is explicitly a scheduled stop departure, not a live GPS prediction.
 */
export function PassBiNetworkCountdown({ network, now }: { network: 'DDD' | 'AFTU'; now: number }) {
  const [summary, setSummary] = useState<PassBiNetworkSummary | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    setSummary(null)
    setError(false)
    const url = `${import.meta.env.BASE_URL.replace(/\/?$/, '/') }data/passbi/${network.toLowerCase()}-summary.json`
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Résumé horaire indisponible')
        return response.json() as Promise<PassBiNetworkSummary>
      })
      .then(value => {
        if (value.network !== network || value.calendar_mode !== 'ROLLING' || value.time_semantics !== 'SCHEDULED_ONLY' || !Array.isArray(value.weekdays) || value.weekdays.length !== 7) {
          throw new Error('Résumé horaire invalide')
        }
        if (!controller.signal.aborted) setSummary(value)
      })
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [network])
  const departures = useMemo(
    () => summary ? nextPassBiSummaryDepartures(summary, now, Number.MAX_SAFE_INTEGER) : [],
    [summary, now],
  )
  if (error) return <span className="network-summary-passage is-undeclared"><strong>—</strong></span>
  if (!summary) return <span className="network-summary-passage is-undeclared"><strong>…</strong></span>
  if (departures.length === 0) return <span className="network-summary-passage is-undeclared"><strong>—</strong></span>
  return <span className="network-summary-passage station-board-passage network-summary-multi-lines" aria-label={`Comptes à rebours des lignes ${network}`}>
    <span className="network-summary-lines" style={{ maxHeight: 180, overflowY: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'thin' }}>
      {departures.map(item => {
        const minutes = Math.max(1, Math.ceil((item.at - now) / 60_000))
        return <span className="network-summary-line" key={item.route.id}>
          <small>{item.route.short}</small>
          <strong role="timer" aria-label={`Ligne ${item.route.short}, ${formatPassageCountdown(minutes)}`}><PassageArcs />{formatPassageCountdown(minutes)}</strong>
          <PassageClock atMs={item.at} now={now} />
        </span>
      })}
    </span>
  </span>
}
export default PassBiCountdownBoard
