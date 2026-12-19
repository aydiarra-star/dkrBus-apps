/** Chargement du graphe documentaire : les réseaux disponibles restent utilisables même si un autre échoue. */
import { BUS_LINES, setRemoteCandidateLines, setRemoteMobilityGraph } from './mobilityKnowledge'
import { appendValidatedAftuCandidateSheets } from './validatedAftuCandidateGraph'
import { SUPABASE_KNOWLEDGE_ENDPOINT, SUPABASE_PUBLISHABLE_KEY } from './supabaseConfig'

const localLineKeys = new Set(BUS_LINES.map((line) => `${line.network}:${line.code}`))
const NETWORKS = ['DDD', 'AFTU', 'TATA', 'TER', 'BRT']
type GraphLoadStatus = { complete: boolean; unavailableNetworks: string[] }
let loading: Promise<GraphLoadStatus> | null = null

export function ensureMobilityGraphLoaded(): Promise<GraphLoadStatus> {
  if (!loading) {
    loading = import('./supabaseGraph')
      .then(async ({ hydrateSupabaseGraphFromCache, refreshSupabaseGraph }) => {
        const cached = await hydrateSupabaseGraphFromCache(localLineKeys)
        if (cached) {
          setRemoteMobilityGraph(appendValidatedAftuCandidateSheets(cached.graph))
          setRemoteCandidateLines(cached.candidateLines)
        }
        const result = await refreshSupabaseGraph({ endpoint: SUPABASE_KNOWLEDGE_ENDPOINT, publishableKey: SUPABASE_PUBLISHABLE_KEY }, fetch, localLineKeys)
        if (result.ok && result.graph && (result.complete || !cached)) {
          setRemoteMobilityGraph(appendValidatedAftuCandidateSheets(result.graph))
          setRemoteCandidateLines(result.candidateLines ?? [])
        }
        // Un cache complet reste préférable à un rafraîchissement partiel.
        if (cached) return { complete: true, unavailableNetworks: [] }
        if (result.ok) {
          return {
            complete: result.complete,
            unavailableNetworks: result.unavailableNetworks.map((code) => code.toUpperCase()),
          }
        }
        return { complete: false, unavailableNetworks: result.unavailableNetworks.map((code) => code.toUpperCase()) }
      })
      .catch(() => ({
        complete: false,
        unavailableNetworks: [...NETWORKS],
      }))
  }
  return loading
}
