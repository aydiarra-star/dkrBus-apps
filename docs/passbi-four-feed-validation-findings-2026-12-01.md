# PassBi — constats réels des quatre archives et éligibilité des panneaux

Date de contrôle : 2026-12-01  
Source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`  
Mode produit : `ACTIVE` + `ROLLING`  
Sémantique : horaires programmés uniquement (`SCHEDULED_ONLY`).

## Résultat de l'import contrôlé

Les quatre ZIP ont été téléchargés depuis le commit épinglé, leurs tailles et SHA-256 vérifiés, puis conservés dans le staging sous `source.zip`. Le normaliseur a produit un dérivé horaire distinct. **Les quatre dérivés ont franchi le staging avec zéro erreur bloquante** ; les avertissements sont conservés dans les rapports et ne valent pas certification d'exploitation.

| Feed | Routes source → retenues | Trips source → retenus | Stop times source → retenus | Erreurs | Avertissements |
|---|---:|---:|---:|---:|---:|
| DDD | 53 → 53 | 9 529 → 9 196 | 314 029 → 314 029 | 0 | 92 |
| AFTU | 73 → 73 | 11 077 → 9 941 | 677 918 → 643 602 | 0 | 189 |
| BRT | 2 → 2 | 4 036 → 4 036 | 58 674 → 58 674 | 0 | 88 |
| TER | 6 → 6 | 572 → 571 | 7 332 → 7 319 | 0 | 13 |

Identifiants des datasets en staging :

- DDD : `dakar-dem-dikk-passbi-7a2b998-ddd-8f8d370c7505`
- AFTU : `association-de-financement-des-professio-passbi-7a2b998-aftu-d98ec5bc9235`
- BRT : `brt-dakar-mobilit-passbi-7a2b998-brt-37218f13506e`
- TER : `seter-passbi-7a2b998-ter-4fbf348fa20e`

Le staging n'est pas une publication. Aucun snapshot public ni graphe d'itinéraires PassBi n'a été déclaré publié.

## Anomalies constatées directement dans les ZIP

### DDD

- 333 trips n'ont aucune ligne dans `stop_times.txt` ; ils sont retirés du dérivé horaire. Le shell de route `DDD_323` reste conservé avec ses identifiants et métadonnées, mais sans départ horaire ; aucune route source n'est supprimée.
- Huit trips DDD traversent minuit ; leurs heures sont normalisées à 24 h+ (sans changer l'instant du passage). Aucun trip supplémentaire ne reste en anomalie d'ordre horaire.
- `calendar_dates.txt` a un en-tête séparé par `;` alors que les lignes de données sont séparées par des virgules. Le lecteur de validation normalise uniquement l'en-tête en mémoire ; le ZIP reste inchangé.

Conséquence panneau : un trip sans stop_times ne peut jamais fournir un compte à rebours. Les trips présentant un ordre horaire incohérent restent exclus d'une projection de départ jusqu'à vérification.

### AFTU

- 738 trips sans `stop_times`, 289 trips avec `stop_sequence` dupliqués et 109 trips avec ordre horaire invalide sont exclus du dérivé (1 136 trips uniques).
- Six shapes ambigus sont retirés du dérivé ; deux mesures `shape_dist_traveled` non monotones sont vidées sans toucher aux coordonnées.
- Trois routes (`AFTU_47`, `AFTU_52`, `AFTU_84`) n'ont plus de trip horaire valide après quarantaine. Leurs lignes de route et leurs règles tarifaires restent conservées telles quelles ; aucun départ ne sera affiché pour elles.
- Le séparateur de l'en-tête de `calendar_dates.txt` diffère de celui des lignes de données ; l'en-tête est normalisé uniquement dans le dérivé.

Conséquence panneau : aucun sens ne doit être fabriqué depuis ces séquences. Les trips ambigus ne peuvent pas devenir des itinéraires ordonnés. Les autres départs ne seront utilisables qu'après admission d'un modèle de panneau fondé sur les stop_times réellement valides.

### BRT

- `agency_url` est vide et reste vide ; le validateur émet un avertissement sans inventer d'URL.
- `stops.txt` contient une extension `vehicle_type`, conservée et signalée comme non utilisée pour les horaires.
- Dix mesures `shape_dist_traveled` non croissantes sont vidées dans le dérivé ; les coordonnées et séquences de points sont conservées.
- `calendar.txt` est vide ; le feed porte ses jours dans `calendar_dates.txt`. Le masque hebdomadaire roulant est dérivé des exceptions datées et la source reste inchangée.

Conséquence panneau : les heures de stop_times peuvent être auditées indépendamment des géométries, mais aucune géométrie BRT ne doit être publiée à partir de ces shapes non revues.

### TER

- Un trip contient une incohérence au rang d'arrêt 13 : arrivée `15:45:12`, départ `15:39:33`. Ce trip est exclu du dérivé ; les 571 autres sont conservés.
- Les 13 gares du référentiel restent un patrimoine distinct ; les 26 arrêts GTFS ne sont pas substitués automatiquement au référentiel.

Conséquence panneau : le trip comportant l'incohérence doit être mis en quarantaine ; les autres horaires peuvent être étudiés, mais la validation globale du feed reste bloquée.

## Règles d'éligibilité des comptes à rebours

1. Un départ doit provenir d'un trip avec service applicable et stop_times valides à l'arrêt demandé.
2. Un trip sans stop_times ne produit aucun départ.
3. Une séquence de stops dupliquée ou des horaires qui reculent ne produisent pas de sens directionnel fiable tant qu'ils ne sont pas résolus.
4. `direction_id=0/1` est conservé comme valeur GTFS ; il ne devient pas automatiquement « Aller » ou « Retour ».
5. Les arrêts PassBi restent dans leur espace d'identifiants natifs. Aucun rapprochement avec un arrêt local n'est fait sur le seul nom ou la proximité.
6. Une heure statique PassBi peut être affichée comme « horaire programmé » après validation. Elle ne devient jamais une arrivée temps réel.
7. Le moteur actuel `datedBusBoards` exige des motifs publiés avec géométrie `REVIEWED_GTFS_SHAPE`. Les ZIP PassBi ne satisfont pas encore cette porte de publication ; le fait de les télécharger ou de les analyser ne les rend pas visibles en production.

## Dérivé horaire et panneaux PassBi

Le panneau de compte à rebours utilise un dérivé d'affichage, pas les ZIP bruts directement. `scripts/normalize_passbi_gtfs.py` garde les ZIP sources intacts et produit un ZIP dérivé traçable :

- DDD : 333 trips sans `stop_times` ne produisent aucun départ ; huit trips traversant minuit sont exprimés en heures GTFS supérieures à 24 h dans le dérivé.
- AFTU : 738 trips sans horaires, 289 trips à séquence dupliquée et 109 trips avec ordre horaire non monotone sont exclus du calcul ; les références de géométrie absentes ou ambiguës ne sont pas présentées comme des tracés valides.
- BRT : les horaires restent exploitables ; les distances de forme non monotones, facultatives, sont écartées du dérivé sans changer l'ordre des arrêts.
- TER : le trip contenant l'incohérence arrivée/départ non embarquable est exclu du calcul.

Aucun `stop_sequence` n'est réécrit, aucun trip ou horaire n'est inventé. Les identifiants natifs et les exceptions calendaires sont conservés. Les panneaux indiquent les trajets retenus, les trips sans horaires et les trips mis en quarantaine. Le calcul du compte à rebours inclut aussi un trip de la veille lorsque son heure GTFS est supérieure à 24 h.

Le générateur `tools/build_passbi_countdown_data.py` vérifie les quatre SHA-256 source, appelle ce normaliseur et produit les assets gzip consommés par `PassBiCountdownBoard`. Le panneau est une source horaire autonome par arrêt PassBi ; il ne crée ni correspondance locale, ni géométrie, ni données temps réel. Le staging de routage, les attestations et la publication des snapshots restent des portes séparées.

## Patrimoine ancien réutilisable

L'ancien dépôt `aydiarra-star/dakar-bus` possède déjà un générateur déterministe `scripts/build-passbi-processed.mjs`, un lecteur générique `gtfs_source.dart`, le moteur `passbi_source.dart` et les tests associés. Ils constituent le modèle de portage fonctionnel à réutiliser. Le présent dépôt React utilise une autre chaîne de publication et un modèle `Pattern` qui exige des géométries directionnelles revues ; il ne suffit donc pas de copier les anciens JSON et de les présenter comme des lignes validées.

## État du lot après intégration du panneau

- Archives source : récupérées et empreintes vérifiées.
- Normalisation : un dérivé horaire distinct est produit par `scripts/normalize_passbi_gtfs.py` ; les ZIP originaux restent conservés. Trips sans horaires, séquences dupliquées et ordres horaires invalides sont exclus du dérivé, tandis que les passages DDD traversant minuit sont normalisés en heures GTFS supérieures à 24 h.
- Assets d'affichage : `tools/build_passbi_countdown_data.py` génère quatre fichiers gzip à partir du dérivé horaire, avec manifeste ACTIVE/ROLLING et dates source intactes.
- Interface : `PassBiCountdownBoard` est intégré dans Explorer pour TER, BRT, DDD et AFTU. Recherche d'arrêt natif, prochain départ par route/sens GTFS et compte à rebours programmé.
- Limites : le panneau n'ajoute pas de géométrie ni de correspondance avec les arrêts locaux et ne nourrit pas le calculateur d'itinéraires. Aucun GPS bus ni temps réel n'est déduit.
- Validation de publication : les quatre dérivés sont en staging avec zéro erreur bloquante et les avertissements source conservés. Le BRT garde notamment son URL d'agence source vide ; elle n'est pas inventée. Aucun snapshot PassBi n'est déclaré publié par ce panneau.
- Déploiement : les workflows Pages génèrent les assets avant le build, mais la PR #286 reste non fusionnée ; le site public n'a donc pas encore reçu cette interface.
- Suite : terminer la validation CI des quatre assets, revoir les sens et les géométries, puis seulement après revue autorisée, alimenter les snapshots routables.
