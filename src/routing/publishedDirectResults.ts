import type { Journey, JourneySearch } from '../domain/journeys'

export type PublishedDirectRouteResult = {
  kind: 'published-direct'
  id: string
  journey: Journey
}

/** Stable keys for published direct courses; independent of the lazy bus graph. */
export function publishedDirectRouteResults(search: JourneySearch | null): PublishedDirectRouteResult[] {
  if (!search) return []
  return search.results.map((journey, index) => {
    const identity = journey.tripId ?? [
      journey.serviceId ?? 'no-service',
      journey.routeId,
      journey.departure.stopId,
      journey.arrival.stopId,
      journey.arrival.declaredTime,
    ].join(':')
    return {
      kind: 'published-direct' as const,
      id: `published-direct:${search.snapshotId ?? 'snapshot'}:${identity}:${journey.date}:${journey.departure.declaredTime}:${index}`,
      journey,
    }
  })
}
