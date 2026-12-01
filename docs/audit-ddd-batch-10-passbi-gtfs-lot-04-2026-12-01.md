# Audit DDD PassBi — lot 4 : lignes 223, 227, 228, 231, 232, 233, 234, 301, 305, 308

Date : 1 décembre 2026  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive dérivée : SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Méthode

Comptages recalculés depuis les quatre tables GTFS principales. `direction_id` est conservé brut. Les terminus sont les premier/dernier arrêts des trips, sans certification d'identité terrain. Dates source préservées (2022-01-01 au 2023-12-31) ; `ACTIVE / ROLLING` est la règle produit, pas une preuve d'exploitation actuelle. Horaires programmés uniquement.

## Inventaire

| Route | Code | Trips | Stop times |
|---|---|---:|---:|
| DDD_223 | D223DP | 129 | 3 306 |
| DDD_227 | D227TM | 181 | 7 595 |
| DDD_228 | D228RY | 113 | 3 164 |
| DDD_231 | D231BJ | 161 | 5 863 |
| DDD_232 | D232AB | 136 | 4 896 |
| DDD_233 | D233 M | 129 | 5 160 |
| DDD_234 | D234JL | 138 | 4 768 |
| DDD_301 | D301MP | 288 | 7 344 |
| DDD_305 | D305PY | 288 | 6 480 |
| DDD_308 | D308OP | 288 | 6 336 |
| **Total** | | **1 851** | **54 912** |

## Séquences directionnelles GTFS

| Route | direction_id | Trips | Arrêts distincts | Origine → terminus (stop_id) | Départ min. → arrivée max. |
|---|---:|---:|---:|---|---|
| 223 | 0 | 59 | 24 | D_1274 Petersen → D_1056 Daroukhane | 06:00 → 21:49:18 |
| 223 | 1 | 70 | 27 | D_1056 Daroukhane → D_1274 Petersen | 06:00 → 21:57:06 |
| 227 | 0 | 87 | 43 | D_805 Parcelles → D_989 Keur Massar | 05:30 → 22:03:04 |
| 227 | 1 | 94 | 41 | D_989 Keur Massar → D_805 Parcelles | 05:30 → 22:00:32 |
| 228 | 0 | 56 | 28 | D_814 Terminus → D_964 Espi | 05:30 → 21:59:27 |
| 228 | 1 | 57 | 28 | D_964 Espi → D_814 Terminus | 06:00 → 21:34:35 |
| 231 | 0 | 76 | 38 | D_1254 Baux Maraîchers → D_1181 La Linguère | 05:30 → 23:02:57 |
| 231 | 1 | 85 | 35 | D_1181 La Linguère → D_1254 Baux Maraîchers | 05:30 → 22:24:58 |
| 232 | 0 | 63 | 36 | D_1229 Aéroport LSS → D_1254 Baux Maraîchers | 06:20 → 21:32:00 |
| 232 | 1 | 73 | 36 | D_1254 Baux Maraîchers → D_1229 Aéroport LSS | 06:20 → 21:12:13 |
| 233 | 0 | 59 | 40 | D_709 Palais 1 → D_1254 Baux Maraîchers | 06:00 → 21:57:07 |
| 233 | 1 | 70 | 40 | D_1254 Baux Maraîchers → D_709 Palais 1 | 06:00 → 21:59:43 |
| 234 | 0 | 62 | 34 | D_140 Leclerc → D_1181 La Linguère | 05:30 → 23:09:37 |
| 234 | 1 | 76 | 35 | D_1181 La Linguère → D_140 Leclerc | 05:30 → 22:28:57 |
| 301 | 0 | 144 | 27 | D_1259 Sham → D_805 Parcelles | 06:30 → 19:47:43 |
| 301 | 1 | 144 | 24 | D_805 Parcelles → D_1259 Sham | 06:30 → 19:42:28 |
| 305 | 0 | 144 | 24 | D_1239 Aéroport LSS → D_708 Palais 2 | 06:30 → 19:43:05 |
| 305 | 1 | 144 | 21 | D_708 Palais 2 → D_1239 Aéroport LSS | 06:30 → 19:53:56 |
| 308 | 0 | 144 | 21 | D_657 Terrain Basket Hôpital Nabil Choucair → D_1263 Mamelles | 06:30 → 19:31:00 |
| 308 | 1 | 144 | 23 | D_1263 Mamelles → D_582 Jardin Patte d'Oie | 06:30 → 19:40:20 |

## Recoupement ArcGIS et publication DDD

- **Ligne 227** : candidat ArcGIS, huit arrêts, distance max. 9 m ; comparaison de noms/ordre compatible vers l'avant (trois ancres directes, une inverse), sans certification du sens.
- **Ligne 232** : candidat ArcGIS, 23 arrêts, distance max. 9,7 m ; comparaison de noms/ordre compatible vers l'avant (trois ancres directes, une inverse), sans certification du sens.
- **Ligne 228** : groupe ArcGIS exclu pour `STOP_GEOMETRY_REVIEW_REQUIRED` ; l'extrait exclu ne contient que quatre points, insuffisant pour une séquence.
- **223, 231, 233, 234, 301, 305, 308** : aucun groupe ArcGIS exploitable dans l'artefact de séquences ; non évalué, pas preuve d'absence.

## Points de vigilance

- **DDD 223** : le feed donne Petersen ↔ Daroukhane ; ne pas extrapoler les arrêts manquants d'autres lignes.
- **DDD 227** : la compatibilité d'ordre publiée/ArcGIS est une piste, pas une validation d'arrêt-à-arrêt.
- **DDD 228** : garder la géométrie en quarantaine ; pas de rapprochement à partir du seul numéro ou de quatre points.
- **DDD 232** : conserver les arrêts GTFS et ArcGIS séparés jusqu'à validation des ancres.
- **DDD 233** : conserver distinct de DDD 16A/16B et des autres variantes de corridor ; le terminus GTFS est Palais 1.
- **DDD 234** : conserver le couple Jaxaay/Leclerc tel que fourni ; ne pas importer de variante par proximité.
- **DDD 301, 305, 308** : séquences horaires PassBi natives, sans crosswalk ou géométrie routable certifiée.

Le manifeste DDD indique 53 routes, 9 196 trips, 314 029 stop_times, zéro erreur structurelle et 92 avertissements ; `production_ready=false`. L'ordre ArcGIS est calculé géométriquement et ne certifie pas la direction commerciale. Aucune donnée applicative, horaire existant, géométrie, crosswalk, base Supabase ou publication n'est modifiée.