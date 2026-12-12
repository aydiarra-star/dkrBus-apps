/**
 * Le graphe documentaire DDD/AFTU/TATA sert uniquement aux réponses détaillées
 * du copilote. Il ne doit pas être téléchargé pendant le démarrage de l'app.
 * Le module et ses données sont chargés à la première ouverture du copilote.
 */
let loading: Promise<void> | null = null

export function ensureMobilityGraphLoaded(): Promise<void> {
  if (!loading) {
    loading = import('./supabaseGraph')
      .then(async ({ hydrateSupabaseGraphFromCache, refreshSupabaseGraph }) => {
        await hydrateSupabaseGraphFromCache()
        const result = await refreshSupabaseGraph()
        if (!result.ok) loading = null
      })
      .catch(() => {
        // Le copilote garde son référentiel local si le complément distant échoue.
        loading = null
      })
  }
  return loading
}
