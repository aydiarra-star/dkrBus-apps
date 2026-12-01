# Audit ciblé OSM — DDD 1, 7, 10 et références ambiguës

Date : 2026-12-01  
Source : artefact `dakar-osm-route-candidates` et artefact `dakar-osm-directional-pairs` du workflow `Audit Dakar OSM bus routes (read only)`, run 46632274672.  
Instantané des relations directionnelles : 2026-12-01T11:01:07.589Z.  
Périmètre : diagnostic cartographique OSM uniquement. Aucun changement de données opérateur, de graphe de routage ou d'horaires.

## Résumé

- Les relations DDD 1, 7 et 10 sont conservées individuellement avec leurs membres ordonnés.
- Les distances plateforme–géométrie routière restent des signaux de revue, pas une preuve d'erreur de quai ou de voirie.
- La paire DDD 7 est classée `SHARED_ROUTE_MASTER_CANDIDATE`, pas comme itinéraire validé.
- La paire DDD 10 est classée `REVERSED_ENDPOINT_CANDIDATE`, pas comme service exploitable.
- Une relation porte une contradiction entre le nom « 7 » et la référence « 6 ».
- La relation OSM 7108131 porte simultanément les références 23 et 5 ; elle reste ambiguë et ne doit pas être attribuée automatiquement à la ligne 23.

## Distances plateforme–géométrie des relations

Distances recalculées depuis les géométries de voies de l'instantané, en mesurant chaque plateforme vers les segments des voies de sa relation. Seuil de signalement : 20 m.

| Ligne / relation | Direction OSM déclarée | Plateformes | Maximum observé | Plateformes au-delà de 20 m |
|---|---|---:|---:|---:|
| DDD 1 — 6951328 | Parcelles assainies → Terminus Leclerc | 38 | 22,1 m | 1 |
| DDD 7 — 6990669 | Terminus Palais → Terminus Ouakam | 31 | 16,6 m | 0 |
| DDD 7 — 7500475 | Terminus Ouakam → Terminus Palais 1 | 34 | 10,3 m | 0 |
| DDD 10 — 6990845 | Terminus Palais 1 → Terminus Liberté 5 | 30 | 16,6 m | 0 |
| DDD 10 — 7488283 | Terminus Liberté 5 → Terminus Palais 1 | 25 | 12,4 m | 0 |

Pour DDD 1, le signal supérieur à 20 m concerne la plateforme OSM node `4363241816` (22,1 m). Il faut contrôler la position du quai et la géométrie routière sur le terrain ou avec une source opérateur avant toute correction. Les valeurs sous le seuil ne certifient pas non plus l'exactitude des arrêts.

## Analyse des paires directionnelles candidates

### DDD 7 — relations 6990669 et 7500475

- 6990669 : « 7 Palais - Quakam », Terminus Palais → Terminus Ouakam, 31 membres d'arrêt.
- 7500475 : « 7 Quakam - Palais », Terminus Ouakam → Terminus Palais 1, 34 membres d'arrêt.
- L'analyse trouve la relation maître partagée `7500597`, un seul membre d'arrêt OSM commun (`node:4323838501`) et six noms normalisés communs.
- Classement de l'outil : `SHARED_ROUTE_MASTER_CANDIDATE`.

La relation maître et les recouvrements sont des indices de structure OSM, pas une validation des deux séquences, des quais, du service actuel ou des horaires. Les deux directions doivent rester distinctes.

### DDD 10 — relations 6990845 et 7488283

- 6990845 : « 10 Palais - Liberté », Terminus Palais 1 → Terminus Liberté 5, 30 membres d'arrêt.
- 7488283 : « 10 Liberté - Palais », Terminus Liberté 5 → Terminus Palais 1, 25 membres d'arrêt.
- L'analyse trouve des extrémités inversées, trois identifiants de plateformes communs et un nom normalisé commun.
- Classement de l'outil : `REVERSED_ENDPOINT_CANDIDATE`.

Ce rapprochement reste un candidat cartographique. Il ne valide ni la totalité de la séquence, ni l'identité physique de chaque quai, ni l'exploitation actuelle.

### DDD 1 — relation 6951328

La relation « 1 Parcelles - Leclerc » (Parcelles assainies → Terminus Leclerc) ne dispose pas d'une relation retour appariée par les critères automatiques de cet instantané. Cela ne démontre pas qu'aucun service retour n'existe : seule l'absence de paire OSM satisfaisant ces critères est constatée.

## Références contradictoires ou multi-lignes

### Relation 7499433 — nom 7, référence 6

- Nom : « 7 Palais 1 → Parcelles-Assainies ».
- Référence OSM : `6`.
- Référence principale extraite du nom : `7`.
- L'outil signale `referenceConflict: true`.

Ne pas renommer, réaffecter ou importer cette relation comme ligne 6 ou ligne 7 sans validation indépendante.

### Relation 7108131 — références L23 et L5

- Nom : « ARRET CITE SOPRIM ».
- Références : `23` et `5`.
- Terminus OSM déclarés : Terminus Parcelles Assainies → Terminus Palais 1.
- 47 membres d'arrêt.
- Motif de non-appariement : `AMBIGUOUS_MULTIPLE_ROUTE_REFS_NOT_PAIRED`.

Cette relation ne doit pas être considérée comme la direction retour de la relation DDD 23 `7495279`. Le fait que les deux partagent des terminus apparents n'efface pas l'ambiguïté L23/L5.

## Décisions de sûreté des données

1. Toutes les relations de cet audit restent `REVIEW_ONLY` / candidates OSM.
2. Aucun arrêt n'est déplacé automatiquement à partir d'une distance géométrique.
3. Aucune direction manquante n'est créée ou inversée.
4. Les relations 6990669 et 7500475 restent deux objets directionnels distincts.
5. Les relations 7499433 et 7108131 restent en quarantaine pour conflit ou ambiguïté de référence.
6. Aucune de ces données n'est injectée dans le moteur d'itinéraires, le calcul de correspondances ou les panneaux voyageurs.
7. Une validation opérateur, une vérification terrain ou une source officielle actuelle est nécessaire avant toute promotion.

## Limites

OpenStreetMap est une base collaborative. Les relations décrivent des objets cartographiques et leurs membres ; elles ne prouvent pas à elles seules l'existence d'un service actuellement exploité, ses horaires, ses fréquences, le côté de chaussée utilisé ni l'accessibilité réelle des quais. Les distances sont calculées sur les géométries disponibles dans l'instantané, et ne remplacent pas une inspection terrain.
