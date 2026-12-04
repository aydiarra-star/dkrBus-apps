import { useEffect, useMemo, useState } from 'react'
import { formatPassageCountdown } from '../domain/headways'
import { indexFeed, nextDeparturesAtStop, passBiFeedUrl, type Feed, type Network } from '../domain/passbiCountdown'
import { PassageClock } from './PassageClock'

const NETWORK_LABEL: Record<Network, string> = { TER: 'TER', BRT: 'BRT', DDD: 'Dakar Dem Dikk', AFTU: 'AFTU' }
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim()

async function loadFeed(network: Network, signal: AbortSignal): Promise<Feed> {
  const response = await fetch(passBiFeedUrl(network, import.meta.env.BASE_URL), { signal })
  if (!response.ok || !response.body) throw new Error('Horaires programmés indisponibles')
  if (typeof DecompressionStream === 'undefined') throw new Error('Décompression gzip non prise en charge par ce navigateur')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const value = await new Response(stream).json() as Feed
  if (value?.meta?.network !== network || value.meta.calendar_mode !== 'ROLLING' || value.meta.time_semantics !== 'SCHEDULED_ONLY') {
    throw new Error('Les horaires chargés ne correspondent pas au réseau demandé')
  }
  return value
}

export function CountdownBoard({ network, now }: { network: Network; now: number }) {
  const [feed, setFeed] = useState<Feed | null>(null)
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

  const index = useMemo(() => feed ? indexFeed(feed) : null, [feed])
  const suggestions = useMemo(() => {
    if (!feed || !query.trim()) return []
    const q = normalize(query)
    return feed.stops.filter(stop => stop[4] === 1 && normalize(stop[1]).includes(q)).slice(0, 8)
  }, [feed, query])
  const selectedStopIndex = feed ? feed.stops.findIndex(stop => stop[0] === selectedStopId) : -1
  const departures = feed && index && selectedStopIndex >= 0
    ? nextDeparturesAtStop(feed, index, selectedStopIndex, now).slice(0, 12) : []
  const selectedStop = selectedStopIndex >= 0 ? feed?.stops[selectedStopIndex] : null

  return <section className="countdown-countdown-board" aria-label={`Horaires ${NETWORK_LABEL[network]}`}>
    <header className="countdown-countdown-head">
      <strong>Horaires · {NETWORK_LABEL[network]}</strong>
      <span>Compte à rebours programmé</span>
    </header>
    {loading && <p className="countdown-countdown-state">Chargement des horaires…</p>}
    {error && <p className="countdown-countdown-error" role="status">{error}</p>}
    {feed && <>
      <p className="countdown-countdown-provenance">Horaires programmés uniquement. Aucun suivi de véhicule en temps réel n’est disponible dans ce panneau.</p>
      <label className="countdown-countdown-search">
        <span>Rechercher un arrêt</span>
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setSelectedStopId('') }}
          placeholder="Nom exact ou partie du nom" aria-label={`Rechercher un arrêt ${NETWORK_LABEL[network]}`} />
      </label>
      {suggestions.length > 0 && <ul className="countdown-countdown-suggestions">
        {suggestions.map(stop => <li key={stop[0]}>
          <button type="button" onClick={() => { setSelectedStopId(stop[0]); setQuery(stop[1]) }}>
            <strong>{stop[1]}</strong>
          </button>
        </li>)}
      </ul>}
      {!selectedStop && query.trim() && suggestions.length === 0 && <p className="countdown-countdown-state">Aucun arrêt correspondant.</p>}
      {!selectedStop && !query.trim() && <p className="countdown-countdown-state">Saisissez un arrêt pour consulter les prochains départs programmés.</p>}
      {selectedStop && <div className="countdown-countdown-results">
        <div className="countdown-countdown-selected">
          <strong>{selectedStop[1]}</strong>
          <button type="button" onClick={() => { setSelectedStopId(''); setQuery('') }}>Changer d’arrêt</button>
        </div>
        {departures.length === 0
          ? <p className="countdown-countdown-state">Aucun départ embarquable calculable dans les sept prochains jours pour cet arrêt.</p>
          : <ul>{departures.map(item => {
            const minutes = Math.max(0, Math.ceil((item.at - now) / 60_000))
            const direction = item.headsign ? item.headsign : item.directionId ? `Direction GTFS ${item.directionId}` : 'Sens non renseigné dans le feed'
            return <li key={`${item.route.id}:${item.directionKey}`}>
              <span className="countdown-countdown-route"><strong>{item.route.short}</strong><small>{item.route.long} · {direction}</small></span>
              <span className="countdown-countdown-time" role="timer"><strong>Dans {formatPassageCountdown(minutes)}</strong><PassageClock atMs={item.at} now={now} /></span>
            </li>
          })}</ul>}
      </div>}
    </>}
  </section>
}

export default CountdownBoard
