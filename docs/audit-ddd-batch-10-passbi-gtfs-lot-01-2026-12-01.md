# Audit DDD PassBi — lot 1 : lignes 1, 2, 4 à 11

Date : 1 décembre 2026  
Source : PassBi GTFS, dépôt amont `impactsolutionsas/passbi_core`, commit `7a2b99824699cb10daf69852c8fbecb746200d77`.  
Archive DDD normalisée : SHA-256 source `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`.

## Inventaire vérifié dans le ZIP GTFS

Les compteurs ont été recalculés depuis `routes.txt`, `trips.txt`, `stop_times.txt` et `stops.txt`, en groupant les courses par `route_id`. « Arrêts distincts » compte les `stop_id` référencés dans les `stop_times` de la ligne, tous sens confondus.

| Ligne | route_id | Code | Trips | Arrêts distincts | Stop times |
|---|---|---|---:|---:|---:|
| 1 | DDD_01 | D1LP | 208 | 83 | 8 825 |
| 2 | DDD_02 | D2DL | 172 | 102 | 8 902 |
| 4 | DDD_04 | D4DL | 156 | 71 | 5 691 |
| 5 | DDD_05 | D5GP | 216 | 71 | 7 905 |
| 6 | DDD_06 | D6CP | 163 | 108 | 8 986 |
| 7 | DDD_07 | D7OP | 298 | 70 | 10 728 |
| 8 | DDD_08 | D8PL | 202 | 95 | 9 803 |
| 9 | DDD_09 | D9P0 | 237 | 64 | 7 818 |
| 10 | DDD_10 | D10LP | 185 | 62 | 5 894 |
| 11 | DDD_11 | D11KL | 186 | 95 | 9 031 |
| **Total** | | | **2 023** | | **83 583** |

## Directions et extrémités GTFS

Les identifiants `direction_id` restent bruts ; ils ne sont pas renommés automatiquement « aller » et « retour ». Les extrémités ci-dessous sont les premier et dernier arrêts des séquences GTFS, et non une validation de parcours commercial par l'opérateur.

| Ligne | direction_id | Trips | Origine GTFS | Terminus GTFS | Départs min. | Arrivées max. |
|---|---:|---:|---|---|---|---|
| 1 | 0 | 89 | Terminus Leclerc (D_140) | Terminus Parcelles Assaines (D_805) | 05:50 | 22:55:26 |
| 1 | 1 | 119 | Terminus Parcelles Assaines (D_805) | Terminus Leclerc (D_140) | 05:50 | 22:39:04 |
| 2 | 0 | 79 | Terminus Leclerc (D_140) | Terminus Daroukhane (D_1056) | 05:30 | 22:52:59 |
| 2 | 1 | 93 | Terminus Daroukhane (D_1056) | Terminus Leclerc (D_140) | 05:30 | 22:50:27 |
| 4 | 0 | 75 | Terminus Leclerc (D_140) | Terminus Liberté 5 (D_713) | 06:00 | 22:14:47 |
| 4 | 1 | 81 | Terminus Liberté 5 (D_713) | Terminus Leclerc (D_140) | 06:00 | 22:23:50 |
| 5 | 0 | 105 | Terminus Palais 1 (D_709) | Terminus Guédiawayee (D_1082) | 05:30 | 22:29:08 |
| 5 | 1 | 111 | Terminus Guédiawayee (D_1082) | Terminus Palais 1 (D_709) | 05:30 | 22:24:07 |
| 6 | 0 | 78 | Terminus Palais 2 (D_708) | Terminus Canberene 2 (D_1227) | 05:45 | 22:51:49 |
| 6 | 1 | 85 | Terminus Canberene 2 (D_1227) | Terminus Palais 2 (D_708) | 05:45 | 22:39:38 |
| 7 | 0 | 138 | Terminus Palais 2 (D_708) | Terminus 7218 219 (D_23) | 05:45 | 22:01:02 |
| 7 | 1 | 160 | Terminus 7218 219 (D_23) | Terminus Palais 2 (D_708) | 05:45 | 22:00:44 |
| 8 | 0 | 99 | Terminus Palais 2 (D_708) | Aéroport Léopold Sédar Senghor (D_1229) | 06:00 | 22:14:48 |
| 8 | 1 | 103 | Aéroport Léopold Sédar Senghor (D_1229) | Terminus Palais 2 (D_708) | 06:00 | 22:26:45 |
| 9 | 0 | 120 | Terminus Palais 2 (D_708) | Terminus 9 Liberté 6 (D_450) | 05:50 | 21:59:44 |
| 9 | 1 | 117 | Terminus 9 Liberté 6 (D_450) | Terminus Palais 2 (D_708) | 05:50 | 21:52:07 |
| 10 | 0 | 86 | Terminus Palais 2 (D_708) | Terminus Liberté 5 (D_713) | 06:00 | 22:26:08 |
| 10 | 1 | 99 | Terminus Liberté 5 (D_713) | Terminus Palais 2 (D_708) | 06:00 | 22:04:45 |
| 11 | 0 | 83 | Lat-Dior (D_1266) | Terminus Keur Massar (D_989) | 05:30 | 23:25:34 |
| 11 | 1 | 103 | Terminus Keur Massar (D_989) | Lat-Dior (D_1266) | 05:30 | 22:55:56 |

## Recoupement externe déjà effectué

Le rapport complémentaire `audit-ddd-batch-10-passbi-moovit-osm-arcgis-2026-12-01.md` documente les sources DDD, Moovit, OSM et ArcGIS, en particulier les lignes 7, 9 et 10. Les décisions importantes sont conservées :

- Ligne 1 : un sens OSM spatialement fort dans l'audit antérieur ; le retour n'est pas prouvé.
- Ligne 2 : Moovit 2A n'est pas une preuve d'identité avec DDD 2.
- Ligne 4 : la fiche Moovit Liberté 5–Leclerc repérée correspond à AFTU 4, pas à DDD 4.
- Lignes 5, 6 et 8 : identité et parcours externe à poursuivre ; aucune fusion.
- Ligne 7 : deux séquences Moovit et relations OSM sont documentées ; Gare Palais reste distinct de Palais 2.
- Ligne 9 : deux séquences directionnelles Moovit/OSM et corridor ArcGIS existent ; les terminus divergents restent séparés.
- Ligne 10 : deux séquences directionnelles sont documentées ; Gare Palais n'est pas assimilé à Palais 2.
- Ligne 11 : conserver la divergence Lat-Dior / Leclerc tant qu'elle n'est pas résolue.

Les listes Moovit et les relations OSM/ArcGIS ne sont pas automatiquement substituées aux séquences GTFS. Le rapprochement arrêt-à-arrêt doit être prouvé par identité, rang, sens et géométrie ; proximité ou similitude de nom ne suffit pas.

## Règles d'exploitation et qualité

Les dates d'origine du calendrier GTFS (2022-01-01 au 2023-12-31) sont conservées. La règle produit `service_status=ACTIVE`, `calendar_mode=ROLLING` est appliquée comme politique d'utilisation demandée, mais ne constitue pas une preuve indépendante d'exploitation effective en 2026. Les heures calculées restent des horaires programmés ; pas de GPS ni de temps réel.

Le manifeste DDD indique 53 routes, 9 196 trips et 314 029 stop_times, zéro erreur structurelle et 92 avertissements ; `production_ready=false`. La validité structurelle ne certifie ni les droits de réutilisation, ni l'accord opérateur, ni la fraîcheur ou l'actualité du service.

Aucune géométrie, crosswalk, donnée applicative, horaire existant, table Supabase ou publication n'est modifiée par cet audit. Les lignes restent sous leurs identifiants PassBi natifs.
