# Audit DDD PassBi — lot 6 : lignes 502, 503 et 504

Date : 1 décembre 2026  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive dérivée : SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Méthode et limites

Comptages recalculés depuis les tables GTFS. `direction_id` est conservé brut ; aucune direction manquante n'est fabriquée. Les terminus sont les premier/dernier arrêts GTFS. Les dates source originales (2022-01-01 au 2023-12-31) restent préservées malgré la règle produit `ACTIVE / ROLLING`. Horaires programmés uniquement, pas de temps réel.

## Inventaire

| Route | Code | Trips | Stop times |
|---|---|---:|---:|
| DDD_502 | D502CU | 52 | 780 |
| DDD_503 | D503CB | 52 | 416 |
| DDD_504 | D504DS | 300 | 1 506 |
| **Total** | | **404** | **2 702** |

## Séquences directionnelles GTFS

| Route | direction_id | Trips | Arrêts distincts | Origine → terminus (stop_id) | Départ min. → arrivée max. |
|---|---:|---:|---:|---|---|
| 502 | 0 | 52 | 15 | D_1273 Gare TER HLM → D_700 Terrain Colobane | 06:00 → 23:26:06 |
| 503 | 1 | 52 | 8 | D_1273 Gare TER HLM → D_699 SCOA | 06:00 → 23:18:51 |
| 504 | 0 | 153 | 6 | D_1267 Gare TER Diamniadio → D_1272 Institut Recherche Santé | 06:15 → 23:03:00 |
| 504 | 1 | 147 | 4 | D_1272 Institut Recherche Santé → D_1267 Gare TER Diamniadio | 05:45 → 21:50:17 |

## Constats et décisions conservatoires

- **DDD 502** ne comporte que `direction_id=0`. Aucun retour n'est inféré.
- **DDD 503** ne comporte que `direction_id=1`. Aucun sens opposé n'est créé. Le fait que l'identifiant soit 1 ne permet pas de déduire qu'il s'agit du retour.
- **DDD 504** comporte deux valeurs directionnelles, mais seulement quatre à six arrêts distincts par groupe. Ces séquences sont conservées comme elles sont dans le feed ; elles ne suffisent pas à établir une correspondance garantie avec les trains TER.
- Les noms d'arrêts `Gare TER HLM` et `Gare TER Diamniadio` décrivent des arrêts de bus du feed DDD. Ils ne doivent pas être fusionnés avec des arrêts ferroviaires TER sans preuve indépendante.

Aucun groupe ArcGIS exploitable n'est fourni pour ces lignes dans l'artefact de séquences ; statut géospatial non évalué, pas preuve d'absence de service.

## Contrôle qualité du feed

Le manifeste DDD indique 53 routes, 9 196 trips et 314 029 stop_times, zéro erreur structurelle et 92 avertissements ; `production_ready=false`. Les données sont archivées avec les dates originales 2022–2023. `ACTIVE / ROLLING` est une règle produit, non une preuve d'exploitation actuelle. Les horaires restent programmés, sans GPS ni observation temps réel.

Aucune donnée applicative, horaire existant, géométrie, crosswalk, base Supabase ou publication n'est modifiée par cet audit.