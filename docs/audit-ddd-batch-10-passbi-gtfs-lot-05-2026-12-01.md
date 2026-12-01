# Audit DDD PassBi — lot 5 : lignes 311, 315, 319, 323, 401, 402, 403, 404, 405, 501, 502, 503 et 504

Date : 1 décembre 2026  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive dérivée : SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Méthode et limites

Comptages recalculés depuis `routes.txt`, `trips.txt`, `stop_times.txt` et `stops.txt). `direction_id` est conservé brut ; aucune direction opposée n'est créée. Les terminus sont les premier/dernier arrêts GTFS. Les dates source originales (2022-01-01 au 2023-12-31) restent préservées malgré la règle produit `ACTIVE / ROLLING`. Les heures supérieures à 24:00 sont conservées en temps GTFS étendu, dans le jour de service correspondant. Horaires programmés, non temps réel.

## Inventaire

| Route | Code | Trips | Stop times |
|---|---|---:|---:|
| DDD_311 | D311TT | 41 | 697 |
| DDD_315 | D315RY | 288 | 6 480 |
| DDD_319 | D319SL | 288 | 6 768 |
| DDD_323 | D323PT | **0** | **0** |
| DDD_401 | D401AO | 58 | 1 578 |
| DDD_402 | D402AT | 147 | 3 948 |
| DDD_403 | D403AP | 69 | 2 037 |
| DDD_404 | D404AL | 88 | 440 |
| DDD_405 | D405AD | 90 | 1 581 |
| DDD_501 | D501GP | 300 | 2 700 |
| DDD_502 | D502CU | 52 | 780 |
| DDD_503 | D503CB | 52 | 416 |
| DDD_504 | D504DS | 300 | 1 506 |
| **Total** | | **1 773** | **28 931** |

## Séquences directionnelles GTFS

| Route | direction_id | Trips | Arrêts distincts | Origine → terminus (stop_id) | Départ min. → arrivée max. |
|---|---:|---:|---|---|---|
| 311 | 0 | 41 | 17 | D_314 Croisement Keur Massar/Senoil → D_343 Terminus 311 | 06:00 → 21:32:06 |
| 315 | 0 | 144 | 23 | D_1210 Sébikhotane → D_1234 Gare Rufisque | 06:30 → 19:49:43 |
| 315 | 1 | 144 | 22 | D_1234 Gare Rufisque → D_1210 Sébikhotane | 06:30 → 19:47:59 |
| 319 | 0 | 144 | 23 | D_1262 Liberté 6 → D_23 Terminus 7218/219 | 06:30 → 19:39:11 |
| 319 | 1 | 144 | 24 | D_23 Terminus 7218/219 → D_1262 Liberté 6 | 06:30 → 19:39:15 |
| 323 | — | **0** | **0** | — | — |
| 401 | 0 | 31 | 30 | D_1216 Diamniadio → D_23 Terminus 7218/219 | 06:00 → 22:47:12 |
| 401 | 1 | 27 | 24 | D_23 Terminus 7218/219 → D_1216 Diamniadio | 06:00 → **24:30:05** |
| 402 | 0 | 84 | 26 | D_1216 Diamniadio → D_686 Poste Thiaroye | 05:45 → 22:58:29 |
| 402 | 1 | 63 | 28 | D_686 Poste Thiaroye → D_1216 Diamniadio | 06:30 → 22:31:23 |
| 403 | 0 | 33 | 29 | D_1216 Diamniadio → D_805 Parcelles | 06:50 → **24:40:19** |
| 403 | 1 | 36 | 30 | D_805 Parcelles → D_1216 Diamniadio | 06:50 → 23:53:24 |
| 404 | 0 | 44 | 6 | D_1211 AIBD → D_140 Leclerc | 06:30 → **24:03:25** |
| 404 | 1 | 44 | 4 | D_140 Leclerc → D_1211 AIBD | 06:30 → **24:09:44** |
| 405 | 0 | 47 | 19 | D_1216 Diamniadio → D_713 Liberté 5 | 05:45 → **24:37:41** |
| 405 | 1 | 43 | 16 | D_713 Liberté 5 → D_1216 Diamniadio | 05:45 → 23:27:29 |
| 501 | 0 | 150 | 9 | D_1275 Port de Dakar → D_708 Palais 2 | 06:40 → 23:09:54 |
| 501 | 1 | 150 | 9 | D_708 Palais 2 → D_1275 Port de Dakar | 06:40 → 23:09:19 |
| 502 | 0 | 52 | 15 | D_1273 Gare TER HLM → D_700 Terrain Colobane | 06:00 → 23:26:06 |
| 503 | 1 | 52 | 8 | D_1273 Gare TER HLM → D_699 SCOA | 06:00 → 23:18:51 |
| 504 | 0 | 153 | 6 | D_1267 Gare TER Diamniadio → D_1272 Institut Recherche Santé | 06:15 → 23:03:00 |
| 504 | 1 | 147 | 4 | D_1272 Institut Recherche Santé → D_1267 Gare TER Diamniadio | 05:45 → 21:50:17 |

## Constats et blocages

- **DDD 311** : un seul groupe directionnel `direction_id=0`, 41 trips ; ne pas fabriquer le sens opposé.
- **DDD 323** : route présente dans `routes.txt`, mais zéro trip et zéro stop_time dans le dérivé ; elle ne peut pas alimenter un panneau horaire tant que la source n'est pas clarifiée.
- **DDD 401, 403, 404 et 405** : certains trips dépassent 24:00. Le moteur et les tests doivent préserver le jour de service et les heures étendues, sans rabattement artificiel sur minuit.
- **DDD 502 et 503** : un seul `direction_id` chacun ; pas d'inversion automatique.
- **DDD 501 à 504** : les noms indiquent des liaisons vers des pôles/gares TER, mais ces routes de bus ne doivent pas être confondues avec le service ferroviaire TER ni présentées comme correspondances garanties.
- Aucun groupe ArcGIS exploitable n'est fourni pour les lignes de ce lot dans l'artefact de séquences ; statut géospatial non évalué, pas preuve d'absence de service.

## Contrôle qualité du feed

Le manifeste DDD indique 53 routes, 9 196 trips et 314 029 stop_times, zéro erreur structurelle et 92 avertissements ; `production_ready=false`. Les heures étendues sont une fonctionnalité GTFS à conserver, non une erreur à normaliser en heure civile. L'intégrité structurelle ne certifie ni les droits de réutilisation, ni l'accord opérateur, ni l'actualité du service.

Aucune donnée applicative, horaire existant, géométrie, crosswalk, base Supabase ou publication n'est modifiée par cet audit.