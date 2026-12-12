# Contrôle directionnel et copilote · 12 décembre 2026

## Périmètre et méthode de rejeu

Base `9d67dde` de **dkrBus-apps**. Il s’agit d’un contrôle de l’édition locale et des preuves conservées, pas d’une nouvelle collecte terrain ni d’une consultation en direct des sites opérateurs. Le contrôle de disponibilité ci-dessous simule **lundi 14 décembre à 08:00 UTC (Dakar)**, hors édition opérateur. Les colonnes de [l’inventaire](couverture-sources-bus.md) conservent les provenances ; il y a 73 numéros distincts dans l’union AFTU et TATA, **pas 138 lignes commerciales**. La classification ne présume pas qu’un trajet absent est hors service.

```sh
npm run audit:bus -- --output /tmp/bus.json
npm run audit:bus-day -- --at 2026-12-14T08:00 --output /tmp/jour.json --markdown /tmp/jour.md
npm run audit:passenger-transfers -- --at 2026-12-14T08:00 --markdown
npm run build:passbi-boards -- --cache-dir /tmp/archives
python3 -m scripts.compare_bus_occurrences --geometry --inventory /tmp/bus.json \
  --ddd /tmp/archives/gtfs_Dem_Dikk.zip --aftu /tmp/archives/gtfs_AFTU.zip --output /tmp/ecarts.json
```

`bus.json` : ordre intégral, répétitions, pièces séparées et quarantaine. `jour.json` : `rows[].direction.{outbound,inbound}` donne le statut pour cet instant, les listes réellement attribuables à la colonne (`orders`, extrémités, URL, dates disponibles, rangs anonymes), les appels physiques et les témoins (`reviewedCalls`). `otherAxes`, `unassignedText`, pièces géographiques, contradictions et dossiers de changement restent séparés. Une date absente est inconnue, jamais remplacée par celle du test. Le [tableau versionné](etat-par-ligne-2026-11-19.md) reste un rejeu au **19 novembre à 19 h**, pas une certification d’exploitation. Pas de recopie des ZIP, coordonnées brutes, journaux ou matrices générées dans l’application.

| Provenance | Identités | Sens sans ordre attribué à cet axe | Documentaire seul | Portion avec témoin | Sens entier avec témoin |
|---|---:|---:|---:|---:|---:|
| DDD | 48 | 56 | 38 | 2 | 0 |
| AFTU | 73 | 70 | 76 | 0 | 0 |
| TATA | 65 | 91 | 39 | 0 | 0 |

Les 372 colonnes ne sont pas 372 dessertes. Un repère de secteur, un doublon de transcription, un ordre publié sans orientation, une boucle et une variante ne donnent pas un aller-retour. Les listes comportant au moins un « Arrêt de bus » anonyme concernent 3 colonnes DDD et 28 AFTU. Les seuls voyages avec bus restent les deux [portions DDD 1](validation-physique.md), avec fenêtres et durées **modélisées** : 8 appels vers Leclerc (28 couples) et 2 vers Parcelles (1 couple). Sur 154 sélections et 23 562 couples ordonnés : **745 voyages**, 29 avec bus, aucun changement. Les 86 sens de [dossiers](pieces-par-sens.md) restent bloqués avant la vérification horaire. Quatre arcs piétons d’accès/sortie à Scat Urbam ne relient pas deux lignes. Ni poteau commun, ni marche à vol d’oiseau, ni intervalle entre deux heures de fiche ne vaut permission de changer de véhicule.

## Six contrôles prioritaires

Références : [réconciliation de l’index AFTU](aftu-official-index-reconciliation-2026-12-12.md) (corrige la lecture antérieure de la 87), [vérifications opérateurs et TransitRun](audit-verification-externe-ddd-aftu-tata-2026-12-11.md), [transcriptions DDD](../src/data/dddPublishedRoutes.ts), [publication des départs aux terminus](../src/data/dddTerminusNotices.ts). Les comptes ci-dessous comparent des **occurrences** et non des arrêts distincts.

| Ligne | Ordre et divergences | Ce qui reste à établir |
|---|---|---|
| AFTU / TATA 58 | Index SAHM–COMICO ; détail Fass Mbao–Sham (12 repères) ; autres listes 39/43. Retour projet du 08/12, **49** libellés SAHM → COMICO, dont deux « Sham » successifs. Le rapprochement historique aligne 44/49, pas les rangs 31–34 et 41. | Aller COMICO, variantes, positions et heures. Ni les grilles 39/43 ni les 9 minutes rapportées ne sont appliquées aux 49. |
| 87 | Index Bambilor–Mosquée Massalikou Djinane, listes candidates Terminus 79 87 ↔ Maristes. Alignement 67/68 (rang 55 non aligné) et 68/71 (rangs 2–4). | Résoudre les terminus et faire attester chaque sens. Pas de décalage de numérotation. |
| 89 | Séquences projet 55/53 : deux alignements textuels complets. Ni l’équivalence Terminus 89–Croisement Niague ni l’accès au TER de Bargny ne sont prouvés. | Deux tracés routiers indépendants, quais et calendrier actuels ; accès quai à quai. |
| DDD 217 | Titre Thiaroye–Ouakam ; même suite de 15 repères vers Aéroport LSS que la 218. TransitRun : Rufisque–Stade Municipal, 126. Archive : 63 et 63. | Pas de troncature à Ouakam, pas d’emprunt à la 218. Deux listes propres et grilles manquent. |
| DDD 218 | Les 15 repères Thiaroye → Aéroport LSS sont lisibles comme tels. TransitRun depuis Rufisque (69) distinct ; archive 34/35. Bornes DDD publiées le 25/06/2025 au départ de Thiaroye et de l’Aéroport, pas aux arrêts. | Retour ordonné, quais, grille datée ; ni arrivée à Thiaroye ni liaison avec la 73 prouvée. |
| DDD 233 | Baux Maraîchers–Palais 1 ; détail vers Aéroport LSS comme la 232. Listes tierces 41/39 distinctes de l’archive 40/40. [Cadences](../src/data/ddd233ServiceCadence.ts) 15/20/25 min confirmées au niveau ligne uniquement. | Réconcilier les deux listes avec les arrêts opérateur et leurs heures par rang. Aucun décompte extrapolé. |

### Limite géographique mesurée

La dernière révision du dossier amont contrôlée via l’API GitHub est `7a2b99824699cb10daf69852c8fbecb746200d77` (10/02/2026). Calendriers réguliers DDD et AFTU clos en 2023. `ecarts.json` fournit les rangs non alignés de chaque côté, les rangs sans coordonnées, trop éloignés ou sans progression, et les sauts de plus de 300 m. Les comparaisons restent intra-provenance : aucun prêt de géométrie AFTU à TATA.

Sur les **99 groupes DDD et 135 AFTU** des deux archives, les 99 + 131 suites sans anomalie de rang passent le contrôle interne à 20 m, **par construction** : leurs sommets sont les coordonnées des appels, dans le même ordre (`callPolyline`). Toutes ont un saut de plus de 300 m ; jusqu’à 7,3 km sur la 58. Les 4 autres groupes AFTU (43, 59, 80, 84) comportent des rangs à égalité. Ce contrôle ne démontre ni la voie réellement empruntée, ni le côté du quai. Les 19 codes DDD de l’archive absents de l’inventaire restent signalés dans `archiveOnlyCodes`. Aucun calendrier historique ni segment droit n’est promu.

### Effet sur les réponses

Le panneau connaissait déjà le retour 58 depuis #361. L’inventaire, les fiches de lecture et le copilote le lisent désormais comme **un autre axe**. Les dix listes secondaires mises en quarantaine sur 68, 70, 71, 72 et 73 ne sont plus proposées en passant par les fiches de lecture. Les descriptions officielles restent présentes. Comparaison champ par champ avec `9d67dde` à l’instant du rejeu de novembre : aucun changement sur les 745 succès ; seuls les champs `documentation` (36 refus) et `changesToCheck` (85 refus, ensembles non additifs) diffèrent. Les reçus 144/150/154 conservent les empreintes des voyages et des mouvements. La signature de **toutes** les réponses est donc mise à jour séparément (`507b0664…` → `3c10b52f…`), sans modifier les contrôles TER/BRT.

## Résilience du graphe distant et du copilote

Le graphe servi par Supabase n’est plus une aide à la lecture mais un document à valider à la frontière. Chaque réponse doit être rejetée avant présentation si un arrêt, une séquence contiguë, un sens, une source ou un transfert est incohérent. Le cache IndexedDB est vérifié avec le même validateur : une entrée non conforme n’est jamais rejouée comme une fiche valide, et aucun `lines[0]` ou `directions[0]` ne sert de contournement. Un retour qualifié `reverse_derived` ou `reverse_order_candidate` reste absent des réponses et des candidats ; seulement les sens documentés par l’`source_documented` sont honorés. Les fréquences centralisées restent des repères candidates, jamais la promesse d’un prochain départ, et les correspondances restent à vérifier sur le terrain.

Les réponses trafic reprennent la vérification de fraîcheur à l’instant de la question, puis sont recalculées à la seconde d’expiration prévue du snapshot ou du flux. Les vieux snapshots cachés et malformés sont écartés. Sur la voix, un événement d’erreur de synthèse arrête l’état d’écoute et ne laisse pas la liste affichée faire croire à une lecture réussie.

Aucun succès de calcul, aucune correspondance et aucune direction ne sont ajoutés par ce durcissement : la 58, la 87, la 89, la 217, la 218 et la 233 gardent exactement les limites ci-dessus.
