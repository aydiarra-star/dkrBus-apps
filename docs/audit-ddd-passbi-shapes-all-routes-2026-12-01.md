# Audit structurel des formes GTFS DDD — toutes les routes

Date : 1 décembre 2026  
Dépôt : `aydiarra-star/dkrBus-apps`  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive source : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`  
Archive dérivée : SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Portée

Contrôle en lecture seule de `routes.txt`, `trips.txt`, `shapes.txt` et `stop_times.txt` de l'archive source DDD conservée dans l'artefact CI `passbi-staged-candidates`.

L'objectif est limité à l'intégrité structurelle des références de forme, des séquences de points et des distances. Ce contrôle ne compare pas les formes à une trace GPS, à une chaussée ou à une observation terrain. Il ne certifie ni la desserte actuelle ni la direction commerciale.

## Résultats globaux

| Contrôle | Résultat |
|---|---:|
| Routes GTFS | 53 |
| Trips source | 9 529 |
| Trips avec stop_times conservés dans le dérivé | 9 196 |
| Lignes stop_times source | 314 029 |
| Shape IDs distincts référencés | 102 |
| Shape IDs sans groupe de points correspondant | 0 |
| Shape IDs réutilisés par plusieurs routes | 0 |
| Points de forme | 3 500 |
| Points par forme | 4 à 63 |
| Points sans shape_dist_traveled | 0 |
| Shape IDs avec shape_pt_sequence dupliqué | 0 |
| Shape IDs avec shape_dist_traveled décroissant | 0 |
| Formes avec coordonnées consécutives identiques | 0 |
| Points hors de l'emprise de contrôle Dakar (14.50–14.95 N, −17.60–−17.05 E) | 0 |
| Trips sans shape_id | 0 |

## Contrôle des passages

Les 314 029 lignes de `stop_times.txt` source disposent d'une valeur `shape_dist_traveled`.

Sur les 9 196 trips disposant de passages dans le dérivé :

- aucun `stop_sequence` dupliqué n'a été détecté dans le contrôle de ces séquences ;
- aucune régression de `shape_dist_traveled` entre passages successifs n'a été détectée ;
- aucune distance de passage ne sort des bornes min/max de la forme associée ;
- pour chaque trip contrôlé, l'étendue des distances de passage couvre les bornes min/max de la forme correspondante.

Les 333 trips source sans `stop_times` restent exclus du dérivé horaire. Ils ne sont pas inclus dans le contrôle de séquence des passages. Leur répartition déjà documentée est : DDD 217, quatre trips du service DIMANCHE ; DDD 311, 41 trips du service LAV ; DDD 323, 96 trips LAV, 96 SAMEDI et 96 DIMANCHE. Aucun passage n'est fabriqué pour ces IDs.

## Interprétation et limites

Ces résultats indiquent une bonne cohérence **interne** entre les références GTFS, les points de forme et les distances de passages dans cette archive.

Ils ne démontrent pas :

- que la géométrie suit exactement la route réellement empruntée ;
- que chaque point d'arrêt est placé sur le bon côté de la chaussée ou au bon quai ;
- que le sens GTFS 0/1 correspond à « Aller » ou « Retour » ;
- que le tracé correspond à l'exploitation actuelle ;
- que les données disposent de toutes les autorisations de réutilisation nécessaires.

Les audits géométriques ArcGIS/OSM et les revues d'identité d'arrêts restent indépendants. Les groupes déjà marqués `REVIEW_ONLY`, `ORDER_UNRESOLVED` ou `STOP_GEOMETRY_REVIEW_REQUIRED` ne sont pas requalifiés par ce contrôle.

## Décision

- Conserver les formes GTFS et leurs identifiants natifs tels quels dans le staging.
- Ne pas remplacer les formes par des tracés OSM/ArcGIS sur la seule base de ce résultat.
- Ne pas créer de correspondance avec les arrêts locaux ni de motif routable automatique.
- Ne pas modifier les horaires, les séquences, les ZIP source ou les données en base.
- Utiliser ce résultat comme contrôle d'intégrité structurelle préalable à la revue géométrique humaine.

Aucune modification de données applicatives, de base Supabase, de snapshot public ou de déploiement n'a été effectuée.
