# Audit DDD PassBi — lot 2 : lignes 12, 13, 15, 16, 18, 20, 23, 102, 103 et 105

Date : 1 décembre 2026  
Dépôt : `aydiarra-star/dkrBus-apps`  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive dérivée auditée : `feed.zip`, SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Portée et règles

Ce lot reprend dix routes commerciales présentes dans `routes.txt`. Les compteurs ont été recalculés directement depuis l'archive GTFS dérivée vérifiée du workflow, en reliant `routes.txt`, `trips.txt`, `stop_times.txt` et `stops.txt`. Les dates de validité originales du feed (2022-01-01 au 2023-12-31) sont préservées. Le contrat applicatif PassBi reste `ACTIVE / ROLLING`, sans prétendre que le service actuel ou les passages sont observés.

- `direction_id=0/1` est conservé comme valeur GTFS brute. Il n'est pas renommé Aller/Retour sans preuve indépendante.
- Les terminus lus dans le tableau ci-dessous proviennent du premier et du dernier `stop_time` des trips, pas d'une validation terrain.
- Les plages horaires sont des bornes observées dans les horaires programmés du feed : première heure de départ et dernière heure d'arrivée des trips de chaque groupe.
- Les nombres d'arrêts sont les IDs distincts référencés par les stop_times de la route et du groupe directionnel ; ils ne sont pas un décompte d'arrêts publics certifiés.
- Aucun crosswalk local, géométrie routable, horaire existant, cellule de panneau ou donnée Supabase n'a été modifié.

## Inventaire des dix routes

| Route PassBi | Code court | Trips | Stop times | Arrêts distincts référencés | Services |
|---|---:|---:|---:|---:|---|
| DDD_12 | D12GP | 196 | 11 659 | 117 | LAV, SAMEDI, DIMANCHE |
| DDD_13 | D13T0 | 206 | 5 052 | 47 | LAV, SAMEDI, DIMANCHE |
| DDD_15 | D15PR | 208 | 9 170 | 86 | LAV, SAMEDI, DIMANCHE |
| DDD_16 | D16MP | 204 | 8 844 | 85 | LAV, SAMEDI, DIMANCHE |
| DDD_18 | D18D | 39 | 1 677 | 43 | LAV |
| DDD_20 | D20D | 39 | 1 755 | 45 | LAV |
| DDD_23 | D23P2 | 196 | 11 082 | 104 | LAV, SAMEDI, DIMANCHE |
| DDD_102 | D102CC | 225 | 7 974 | 69 | LAV, SAMEDI, DIMANCHE |
| DDD_103 | D103AC | 225 | 7 551 | 65 | LAV, SAMEDI, DIMANCHE |
| DDD_105 | D105CP | 225 | 5 976 | 52 | LAV, SAMEDI, DIMANCHE |
| **Total** | | **1 763** | **70 740** | **713 route-arrêts** | |

`713 route-arrêts` est la somme des décomptes par route ; ce n'est pas le nombre d'IDs uniques à l'échelle du feed.

## Séquences et sens GTFS observés

| Route | direction_id | Trips | Arrêts distincts | Origine GTFS (premier stop) | Terminus GTFS (dernier stop) | Plage des départs → arrivées |
|---|---:|---:|---:|---|---|---|
| DDD_12 | 0 | 95 | 60 | Terminus Palais 1 | Terminus Guédiawayee | 05:30 → 23:09:42 |
| DDD_12 | 1 | 101 | 59 | Terminus Guédiawayee | Terminus Palais 1 | 05:30 → 23:32:36 |
| DDD_13 | 0 | 98 | 24 | Terminus Palais 2 | Terminus Liberté 5 | 06:00 → 21:38:55 |
| DDD_13 | 1 | 108 | 25 | Terminus Liberté 5 | Terminus Palais 2 | 06:00 → 21:51:35 |
| DDD_15 | 0 | 95 | 43 | Terminus Palais 1 | Terminus Rufisque P15 | 05:30 → 22:43:37 |
| DDD_15 | 1 | 113 | 45 | Terminus Rufisque P15 | Terminus Palais 1 | 05:30 → 22:35:38 |
| DDD_16 | 0 | 92 | 45 | Terminus Palais 2 | Terminus Malika | 05:30 → 23:10:57 |
| DDD_16 | 1 | 112 | 42 | Terminus Malika | Terminus Palais 2 | 05:30 → 22:56:06 |
| DDD_18 | 1 | 39 | 43 | Terminus Liberté 5 | Lonase Dieuppeul | 06:00 → 22:08:49 |
| DDD_20 | 0 | 39 | 45 | Terminus Liberté 5 | Pharmacie La Miséricorde | 06:00 → 22:08:36 |
| DDD_23 | 0 | 90 | 56 | Terminus Palais 1 | Terminus Parcelles Assainies | 05:50 → 22:42:54 |
| DDD_23 | 1 | 106 | 57 | Terminus Parcelles Assainies | Terminus Palais 2 | 05:50 → 22:30:08 |
| DDD_102 | 0 | 108 | 37 | Terrain Colobane | Terminus Camberene 2 | 06:00 → 22:27:34 |
| DDD_102 | 1 | 117 | 34 | Terminus Camberene 2 | Terrain Colobane | 06:00 → 22:21:22 |
| DDD_103 | 0 | 108 | 32 | Terrain Colobane | Aéroport Léopold Sédar Senghor | 06:00 → 22:11:51 |
| DDD_103 | 1 | 117 | 35 | Aéroport Léopold Sédar Senghor | Terrain Colobane | 06:00 → 22:19:17 |
| DDD_105 | 0 | 108 | 25 | Ecole Papa Gueye Fall | Terminus Camberene 2 | 06:00 → 22:18:08 |
| DDD_105 | 1 | 117 | 28 | Terminus Camberene 2 | Grande Mosquée de Dakar | 06:00 → 22:23:16 |

## Constats de rapprochement à conserver

### DDD 12 — Guédiawaye / Palais 1
Le feed porte deux groupes directionnels cohérents et réciproques entre les terminus GTFS Guédiawaye et Palais 1. Les séquences ont respectivement 60 et 59 arrêts référencés. C'est une base solide pour comparer les arrêts, mais elle ne prouve pas l'équivalence de chaque arrêt avec les listes DDD, Moovit ou OSM. Aucun import de crosswalk automatique.

### DDD 13 — Liberté 5 / Palais 2
Le feed porte deux groupes entre Liberté 5 et Palais 2, cohérents avec les terminus généraux de la ligne 13 publiés par DDD. L'audit ArcGIS antérieur relève toutefois 23 points nommés contre 24 entrées de la liste DDD et un terminus ArcGIS Palais 1 contre Palais 2 dans la publication. Le GTFS n'arbitre pas cette divergence documentaire : garder Palais 1 et Palais 2 distincts et effectuer le rapprochement rang par rang.

Référence d'audit existante : `docs/ddd-lines-13-18-arcgis-stop-layer-review-2026-11-13.md`.

### DDD 15 — Rufisque / Palais 1
Le feed identifie une route générique `DDD_15` avec deux groupes directionnels entre Rufisque P15 et Palais 1. Il ne distingue pas les variantes commerciales 15A et 15B. La publication DDD confirme l'existence des variantes 15A & 15B mais ne publie pas deux séquences distinctes. Ne pas dupliquer automatiquement ce parcours sur 15A et 15B, ni déduire que les deux variantes sont identiques.

Référence d'audit existante : `docs/source-audits/ddd-line-15ab-variant-clarification-2026-11-14.md`.

### DDD 16 — Malika / Palais
Le libellé long PassBi indique Malika–Palais 1, mais les premiers/derniers arrêts des trips portent « Terminus Palais 2 » dans les deux groupes directionnels. L'audit DDD antérieur référence 16A & 16B vers Palais 1, tandis que Moovit affiche Gare Palais. Cette divergence est bloquante pour tout rapprochement de terminus : ne pas assimiler Palais 1, Palais 2 et Gare Palais. Le feed ne sépare pas les variantes 16A et 16B.

Référence d'audit existante : `docs/ddd-lines-16a-233-234-source-crosscheck-2026-11-14.md`.

### DDD 18 et DDD 20 — boucles publiées vs groupes GTFS
La publication DDD décrit les lignes 18 et 20 comme des boucles Dieuppeul–centre-ville–Dieuppeul. Le feed PassBi ne contient ici qu'un seul `direction_id` pour chacune :
- DDD 18 : Liberté 5 → Lonase Dieuppeul ;
- DDD 20 : Liberté 5 → Pharmacie La Miséricorde.

Ces groupes ne constituent pas à eux seuls les boucles complètes publiées. Il ne faut ni inverser les séquences, ni compléter le retour, ni assimiler automatiquement les terminus GTFS aux terminus de la liste DDD. Garder les séquences publiées et GTFS séparées jusqu'au rapprochement géospatial et arrêt-à-arrêt.

Référence d'audit existante : `docs/ddd-lines-8-18-20-source-crosscheck-2026-11-14.md`.

### DDD 23 — Palais / Parcelles
Le groupe `direction_id=0` part de « Terminus Palais 1 » et termine à Parcelles Assainies ; le groupe `direction_id=1` part de Parcelles Assainies et termine à « Terminus Palais 2 ». La route longue annonce Palais 2–Parcelles. Les deux libellés de terminus restent distincts : aucun remplacement silencieux de Palais 1 par Palais 2.

### DDD 102 — Camberène / Colobane
Les deux groupes GTFS relient Terrain Colobane et Terminus Camberene 2. Les deux séquences ont 34–37 arrêts distincts. Les identifiants de terminus doivent encore être comparés aux relations OSM et aux séquences publiées avant d'être utilisés comme géométrie routable.

### DDD 103 — Aéroport LSS / Colobane
Les deux groupes GTFS relient Terrain Colobane et Aéroport Léopold Sédar Senghor, avec 32 et 35 arrêts distincts. Le parcours est exploitable comme séquence horaire PassBi native ; la correspondance avec les arrêts DDD/OSM reste à qualifier.

### DDD 105 — Camberène / Petersen
Le libellé long PassBi annonce Camberene–Petersen, mais les séquences GTFS observées relient :
- Ecole Papa Gueye Fall → Terminus Camberene 2 ;
- Terminus Camberene 2 → Grande Mosquée de Dakar.

Le terminus « Grande Mosquée de Dakar » ne doit pas être renommé Petersen sans preuve. Les deux groupes ne sont pas une paire strictement réciproque par leurs extrémités telles qu'encodées.

## Contrôle qualité et limites

Le manifeste du feed DDD indique :
- 53 routes, 9 196 trips et 314 029 stop_times dans l'archive dérivée ;
- `validity_status=STALE`, `effective_validity_status=CURRENT`, `calendar_mode=ROLLING`, `service_status=ACTIVE` ;
- validation structurelle réussie avec zéro erreur et 92 avertissements ;
- `production_ready=false`, car le contrôle structurel ne valide ni la provenance/droits, ni l'accord opérateur, ni l'actualité réelle du service, ni la fraîcheur des horaires.

Les dates sources sont conservées. L'usage du calendrier roulant est une règle produit confirmée, pas une preuve de service actuel. Les heures de ce rapport sont des horaires programmés.

## Suite

1. Extraire les séquences complètes et ordonnées des dix routes par trip représentatif, sans perdre les variations entre trips.
2. Comparer les groupes directionnels avec les pages DDD déjà documentées, les fiches Moovit, les relations OSM et les couches ArcGIS.
3. Construire un crosswalk arrêt-à-arrêt avec statuts `CONFIRMED_MATCH`, `CANDIDATE_MATCH`, `CONFLICT`, `NO_MATCH`, en gardant source IDs, coordonnées, rang et preuve.
4. Prioriser les divergences bloquantes : DDD 13 (Palais 1/2), DDD 16 (Palais 1/2), DDD 23 (Palais 1/2), DDD 105 (Petersen/Grande Mosquée) et les boucles 18/20.
5. Conserver les horaires PassBi dans les panneaux par arrêt natif ; ne pas promouvoir les séquences vers le calculateur avant validation des correspondances et géométries.

Aucune modification de données applicatives, géométrie, horaires existants, correspondance, base Supabase ou déploiement n'est autorisée par cet audit.
