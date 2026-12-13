import { useEffect, useMemo, useState } from 'react'
import { formatPassageCountdown } from '../domain/headways'
import { indexPassBiFeed, nextPassBiDeparturesAtStop, passBiFeedUrl, type PassBiFeed, type PassBiNetwork } from '../domain/passbiCountdown'
import { nextPassBiSummaryDeparture, type PassBiNetworkSummary } from '../domain/passbiNetworkSummary'
import { dakarDayStart } from '../domain/passbiCountdown'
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
              <span className="passbi-countdown-time" role="timer"><strong>{formatPassageCountdown(minutes)}</strong></span>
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
    const url = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}data/passbi/${network.toLowerCase()}-summary.json`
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
  const departure = useMemo(
    () => summary ? nextPassBiSummaryDeparture(summary, now) : null,
    [summary, now],
  )
  // The countdown must follow the first and last departures actually present
  // in the scheduled feed. The general CETUD network reference window is not
  // a substitute for line-level scheduled departures.
  const scheduledWindow = useMemo(() => {
    if (!summary) return null
    const dayStart = dakarDayStart(now)
    const weekday = (new Date(dayStart).getUTCDay() + 6) % 7
    const rows = summary.weekdays[weekday] ?? []
    if (rows.length === 0) return null
    let first = Number.POSITIVE_INFINITY
    let last = Number.NEGATIVE_INFINITY
    for (const [seconds] of rows) {
      if (!Number.isFinite(seconds)) continue
      first = Math.min(first, seconds)
      last = Math.max(last, seconds)
    }
    return Number.isFinite(first) && Number.isFinite(last)
      ? { startAt: dayStart + first * 1000, endAt: dayStart + last * 1000 }
      : null
  }, [summary, now])
  if (error) return <span className="network-summary-passage is-undeclared"><strong>—</strong></span>
  if (!summary) return <span className="network-summary-passage is-undeclared"><strong>…</strong></span>
  if (!scheduledWindow) return <span className="network-summary-passage is-undeclared" role="status"><strong>Pas de service programmé</strong></span>
  if (now < scheduledWindow.startAt) {
    const remainingUntilOpening = scheduledWindow.startAt - now
    if (remainingUntilOpening < 60 * 60_000) {
      const minutesUntilOpening = Math.max(1, Math.ceil(remainingUntilOpening / 60_000))
      return <span className="network-summary-passage is-upcoming"
        role="timer" aria-label={`Ouverture du service ${network} dans ${formatPassageCountdown(minutesUntilOpening)}`} aria-live="off">
        <strong>{formatPassageCountdown(minutesUntilOpening)}</strong>
        
      </span>
    }
    return <span className="network-summary-passage is-undeclared" role="status"><strong>Service non démarré</strong></span>
  }
  if (now >= scheduledWindow.endAt) {
    return <span className="network-summary-passage is-undeclared" role="status"><strong>Fin de service</strong></span>
  }
  if (!departure) return <span className="network-summary-passage is-undeclared"><strong>—</strong></span>
  const minutes = Math.max(1, Math.ceil((departure.at - now) / 60_000))
  return <span className="network-summary-passage station-board-passage" role="timer"
    aria-label={`Décompte indicatif : départ programmé ${network}, ${formatPassageCountdown(minutes)}. Horaire de référence, pas une information en temps réel.`}
    title="Décompte indicatif fondé sur un horaire de référence ; ne confirme pas le service réel."
    aria-live="off">
    <strong><PassageArcs />{formatPassageCountdown(minutes)}</strong>
    
  </span>
}
export default PassBiCountdownBoard
