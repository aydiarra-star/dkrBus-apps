/**
 * Le graphe documentaire DDD/AFTU/TATA sert uniquement aux réponses détaillées
 * du copilote. Il ne doit pas être téléchargé pendant le démarrage de l'app.
 * Le module et ses données sont chargés à la première ouverture du copilote.
 */
import { BUS_LINES, setRemoteCandidateLines, setRemoteMobilityGraph } from './mobilityKnowledge'

const localLineKeys = new Set(BUS_LINES.map((line) => `${line.network}:${line.code}`))
let loading: Promise<void> | null = null

export function ensureMobilityGraphLoaded(): Promise<void> {
  if (!loading) {
    loading = import('./supabaseGraph')
      .then(async ({ hydrateSupabaseGraphFromCache, refreshSupabaseGraph }) => {
        const cached = await hydrateSupabaseGraphFromCache(localLineKeys)
        if (cached) {
          setRemoteMobilityGraph(cached.graph)
          setRemoteCandidateLines(cached.candidateLines)
        }
        const result = await refreshSupabaseGraph(fetch, localLineKeys)
        if (result.ok && result.graph) {
          setRemoteMobilityGraph(result.graph)
          setRemoteCandidateLines(result.candidateLines ?? [])
        } else {
          loading = null
        }
      })
      .catch(() => {
        // Le copilote garde son référentiel local si le complément distant échoue.
        loading = null
      })
  }
  return loading
}
