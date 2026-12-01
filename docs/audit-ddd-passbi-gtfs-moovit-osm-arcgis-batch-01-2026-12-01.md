# Audit DDD — lot 1 : PassBi GTFS + Moovit + OSM + ArcGIS

Date : 1 décembre 2026  
Dépôt : `aydiarra-star/dkrBus-apps`  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Périmètre : audit documentaire et qualification des sources ; aucune donnée passager ni aucun horaire de production modifié.

## 1. Décision principale

Les données GTFS PassBi de l'ancien dépôt `aydiarra-star/dakar-bus` ont bien été retrouvées. Elles constituent une source pour **exploiter le motif horaire historique des lignes DDD, les directions GTFS, les séquences d'arrêts, les courses et les temps de passage d'origine**, selon la décision produit ACTIVE/ROLLING.

Les calendriers DDD du manifeste source couvrent le 2022-01-01 au 2023-12-31 et sont donc expirés au sens de leur validité d'origine. Cette date reste inchangée et visible dans la provenance. Conformément à la décision explicite de l'utilisateur, le mode applicatif `ACTIVE` + `ROLLING` réapplique le motif hebdomadaire aux jours courants pour les panneaux PassBi dédiés. Cela autorise l'affichage d'horaires **programmés selon le calendrier roulant**, sans les qualifier de grille officiellement actualisée, de passages observés ou de temps réel. Le dépôt PassBi public contient toujours les mêmes quatre archives (mêmes Git blob SHAs que les copies archivées dans l'ancien dépôt) ; aucune nouvelle version des ZIP n'a été identifiée dans l'arbre consulté.

La couche `processed_manifest.json` de l'ancien projet affiche `operational_status: ACTIVE` et `calendar_mode: ROLLING`. **Cette décision produit prévaut pour l'exploitation applicative du feed** : les dates source sont conservées et le calendrier roulant est une règle de calcul distincte. Les panneaux natifs doivent exposer la provenance et la sémantique `SCHEDULED_ONLY`, sans les confondre avec des passages observés ou du temps réel.

## 2. Inventaire PassBi retrouvé

Archives sous `data/transit/passbi/` dans l'ancien dépôt :

| Archive | Réseau | Routes | Arrêts | Trips | Stop times | Calendrier source |
|---|---:|---:|---:|---:|---:|---|
| `gtfs_Dem_Dikk.zip` | DDD | 53 | 1 277 | 9 529 | 314 029 | 2022-01-01 → 2023-12-31, expiré |
| `gtfs_AFTU.zip` | AFTU | 73 | 2 401 | 11 077 | 677 918 | 2022-01-01 → 2023-12-31, expiré |
| `gtfs_BRT.zip` | BRT B1/B2 | 2 | 79 | 4 036 | 58 674 | 2024-10-24 → 2024-12-31, expiré |
| `gtfs_TER.zip` | TER | 6 | 26 | 572 | 7 332 | 2025-08-18 → 2025-08-31, expiré |

Provenance déclarée dans le manifeste : dépôt public `impactsolutionsas/passbi_core`, dossier `gtfs_folder/`, commit source `7a2b99824699cb10daf69852c8fbecb746200d77` du 10 février 2026. Les ZIP présents dans l'arbre public actuellement consulté ont les mêmes Git blob SHAs que ceux déjà archivés dans Dakar Bus. L'archive est donc retrouvée, mais aucun renouvellement de calendrier n'est démontré. Point juridique à clarifier avant toute republication : le manifeste de l'ancien Dakar Bus signalait l'absence de fichier LICENSE au 27 septembre 2026 ; le README actuel de PassBi mentionne MIT, mais l'arbre public consulté ne contient toujours pas de LICENSE à la racine. Cette incohérence ne permet pas de considérer automatiquement la redistribution des ZIP comme autorisée. En attendant une licence explicite ou une autorisation claire, conserver les archives dans l'ancien dépôt et ne transférer vers le nouveau que les constats et métadonnées non substitutifs.

### Qualité et limites connues du feed DDD

- 53 routes DDD, 9 529 trajets et 314 029 horaires d'arrêts.
- Les courses portent des `direction_id` 0/1 ; le feed source ne fournit pas de `trip_headsign` exploitable.
- 52 routes sur 53 disposent de `stop_times` calculables dans l'audit historique ; `DDD_323` est sans horaire d'arrêt.
- `calendar_dates.txt` du feed DDD utilise un séparateur point-virgule dans l'archive analysée, alors que le format GTFS attend des virgules : toute réutilisation exige une normalisation contrôlée et traçable.
- Les horaires sont des horaires historiques, pas des observations de circulation réelle, pas du temps réel et pas des horaires valides pour décembre 2026.

## 3. Lot 1 — lignes DDD 7, 9 et 10

Ce premier lot cible trois lignes pour lesquelles les audits du nouveau dépôt disposent déjà de deux directions Moovit, de relations OSM distinctes et de preuves ArcGIS sur le corridor. Le feed PassBi permet d'ajouter un quatrième axe de comparaison historique.

| Ligne commerciale | Route PassBi candidate | Trips / arrêts / stop_times historiques | Premiers–derniers départs observés dans le feed | État du croisement |
|---|---|---:|---|---|
| DDD 7 | `DDD_07`, Ouakam–Palais 2 | 298 / 70 / 10 728 | 05:45–22:01 | Identité candidate forte par extrémités ; calendriers expirés |
| DDD 9 | `DDD_09`, Liberté 6–Palais 2 | 237 / 64 / 7 818 | 05:50–21:59 | Identité candidate par terminus ; contrôler les variantes de terminus et chaque sens |
| DDD 10 | `DDD_10`, Liberté 5–Palais 2 | 185 / 62 / 5 894 | 06:00–22:26 | Identité candidate par terminus ; contrôler la divergence Gare Palais / Palais 2 |

### Ligne 7

- Référence DDD publiée : Ouakam → Palais 2.
- Moovit : deux fiches directionnelles (29 et 27 arrêts), avec terminus indiqués comme Gare Palais / Rue Okm 60, 67.
- OSM : deux relations distinctes ; la relation 7500475 est la plus cohérente spatialement (31/34 points à 100 m ou moins dans l'audit existant), le retour OSM est un candidat de confiance plus faible.
- ArcGIS : corridor de la relation principale corroboré, sans validation automatique de chaque arrêt ni du sens retour.
- PassBi : `DDD_07` a des courses dans les deux directions GTFS, mais les headsigns sont vides ; les directions doivent être comparées par leurs séquences d'arrêts, pas par le seul `direction_id`.
- Décision : conserver les deux sens secondaires séparés. Ne pas assimiler Gare Palais à Palais 2 sans correspondance documentée. Les horaires PassBi peuvent alimenter le panneau dédié en identifiants d'arrêts natifs sous ACTIVE/ROLLING ; ils ne remplacent pas la grille locale publiée et restent `SCHEDULED_ONLY`.

### Ligne 9

- Référence DDD publiée : Liberté 6 → Palais 2.
- Moovit : deux fiches directionnelles (39 et 38 arrêts), avec des libellés de terminus qui ne prouvent pas tous une identité avec les terminus DDD.
- OSM : relation 7487218 (29 membres, 27 à 25 m ou moins dans l'audit) et relation opposée 6996431, plus dispersée.
- ArcGIS : apporte une corroboration de corridor, mais ne résout pas toutes les divergences d'arrêts et de terminus.
- PassBi : `DDD_09` possède 237 trips et 7 818 stop_times historiques ; le contrôle doit vérifier si les deux séquences GTFS rejoignent les deux séquences OSM/Moovit et la séquence DDD publiée.
- Décision : garder la séquence DDD de référence et les deux candidats OSM/Moovit. Le panneau PassBi natif peut calculer les départs sous ACTIVE/ROLLING sans remplacement de séquence ni fusion d'arrêts.

### Ligne 10

- Référence DDD publiée : Liberté 5 (Dieuppeul) → Palais 2.
- Moovit : deux fiches directionnelles (35 et 36 arrêts), avec Gare Palais comme terminus.
- OSM : relation 7488283 (25 membres, 18 à 25 m ou moins) et relation opposée 6990845, dont la cohérence spatiale est plus faible.
- ArcGIS : route et points du corridor présents ; la couche ne suffit pas à valider tous les arrêts du retour.
- PassBi : `DDD_10` possède 185 trips et 5 894 stop_times historiques ; les deux directions GTFS doivent être rapprochées par arrêts et géométrie.
- Décision : ne pas assimiler Gare Palais et Palais 2. Conserver les deux sens comme sources distinctes ; le panneau PassBi natif peut afficher les départs programmés ACTIVE/ROLLING, sans importer ces horaires dans le calculateur d'itinéraires.

## 4. Un second GTFS ancien ne constitue pas un horaire DDD

L'ancien dépôt contient aussi `data/gtfs/`, distinct de `data/transit/passbi/`. Son `feed_info.txt` annonce une fenêtre 2026, mais l'inspection croisée de `routes.txt`, `trips.txt` et `stop_times.txt` montre :

- quelques routes DDD et des trips DDD déclarés ;
- **aucune ligne DDD dans le fichier `stop_times.txt` inspecté** ;
- les horaires présents concernent notamment TER et BRT.

Ce jeu ne peut donc pas servir à calculer un départ DDD. La seule présence d'une route ou d'un trip ne constitue pas un horaire GTFS exploitable : il faut une chaîne complète route → trip → service actif → stop_times → stops.

## 5. Moovit et PassBi : voies d'accès

### Moovit

La documentation publique Moovit décrit des fonctions utiles pour un connecteur autorisé : recherche d'arrêts, arrêts d'une ligne, géométrie de ligne, horaires statiques, arrivées, positions de véhicules et flux GTFS-Realtime. L'API est protégée par une clé et une signature HMAC-SHA256 ; un `MOOVIT_METRO_ID` ou `USER_LOC` est requis. La documentation précise que le Metro ID est obtenu auprès du gestionnaire de compte et que les directives Cache-Control doivent être respectées.

Conséquence : les pages publiques déjà auditées restent une source de comparaison ponctuelle. Aucun appel API authentifié ne peut être déclaré testé sans clés autorisées ; aucun scraping de WebApp ni contournement de protection n'est prévu.

### PassBi

Le dépôt public PassBi documente des endpoints de catalogue, d'horaires et de trajets, notamment `GET /v2/routes/list`, `GET /v2/routes/{id}/schedule`, `GET /v2/routes/{id}/trips` et `GET /v2/stops/{id}/departures`. La documentation du dépôt indique que l'API de production est `https://passbi-api.onrender.com`. Le point d'accès n'a pas fourni de réponse exploitable lors de cette vérification ; son fonctionnement actuel reste donc **non confirmé**. L'ancien manifeste Dakar Bus signalait déjà une suspension de l'API le 27 septembre 2026, mais ce constat historique ne vaut pas contrôle de disponibilité au 1er décembre.

Priorité : intégrer et exploiter les quatre feeds GTFS PassBi selon le contrat ACTIVE/ROLLING déjà retenu dans l'ancien Dakar Bus. L'API PassBi documentée reste une source complémentaire à tester ; elle ne remplace pas le GTFS archivé et son fonctionnement actuel reste non confirmé.

## 6. Règle de rapprochement à appliquer à chaque ligne

Pour chaque route et chaque sens, le tableau de rapprochement doit garder séparément :

1. identifiant commercial DDD et terminus publiés ;
2. relation OSM et ordre des membres ;
3. route / couche / OBJECTID ArcGIS, géométrie et points ;
4. identifiant de ligne Moovit, sens, liste d'arrêts et URL source ;
5. route_id / trip_id / direction_id / service_id / stop_sequence / stop_times GTFS ;
6. correspondances d'arrêts exactes, candidates, conflictuelles ou absentes ;
7. fraîcheur du calendrier, date de source, date de vérification et empreinte du feed ;
8. décision : `CONFIRMED_MATCH`, `CANDIDATE_MATCH`, `CONFLICT`, `NO_MATCH`, puis `ADDITIVE_ONLY`, `KEEP_EXISTING`, `REVIEW_REQUIRED` ou `REJECT_MISMATCH`.

Un sens GTFS 0/1 n'est pas automatiquement le sens commercial aller/retour. L'ordre des arrêts, les extrémités et la géométrie doivent corroborer cette interprétation. Aucun retour n'est fabriqué par inversion. Aucun terminus proche n'est fusionné sans preuve.

## 7. Solution au manque d'horaires et de retours

Le manque doit être traité comme deux états indépendants, en exploitant les horaires PassBi sous le mode ACTIVE/ROLLING :

- **Couverture directionnelle** : aller confirmé / retour confirmé / retour candidat / retour absent.
- **Couverture horaire** : horaire actuel validé / grille publiée datée / horaire historique / fréquence théorique / absence de donnée.

Ainsi, une ligne peut avoir deux directions identifiées mais aucun horaire actuel ; elle peut aussi avoir un horaire historique exploitable pour comparer les arrêts sans afficher de départ en 2026.

Pour les lignes sans retour, la recherche suit cet ordre : séquence DDD conservée → relation OSM opposée → fiche Moovit opposée → séquence GTFS directionnelle → géométrie ArcGIS. Si les preuves convergent, le retour devient un candidat documenté puis peut être validé ; si elles divergent, il reste en revue. Pour les horaires, le calendrier ROLLING du feed PassBi doit alimenter le calcul des départs selon les règles de service et exceptions du manifeste opérationnel. Les dates GTFS d'origine restent conservées dans la provenance et le statut applicatif doit être explicite (`ACTIVE` + `ROLLING`). Les départs calculés sont des horaires programmés issus de PassBi, pas des observations de passage ni du temps réel.

## 8. Sources internes à conserver

- Ancien dépôt : `data/transit/passbi/MANIFEST.json`, `README.md`, `processed_manifest.json`.
- Ancien audit PassBi : `docs/INTEGRATION_PASSBI_4_18_2026-09-27.md`.
- Ancien audit DDD/AFTU : `docs/INTEGRATION_PASSBI_DDD_AFTU_TATA_4_21_2026-09-28.md`.
- Ancien GTFS distinct : `data/gtfs/feed_info.txt`, `routes.txt`, `trips.txt`, `stop_times.txt`.
- Nouveau dépôt : `docs/ddd-lines-7-9-10-moovit-osm-arcgis-directions-2026-11-15.md`.
- Nouveau dépôt : `docs/ddd-triple-source-osm-arcgis-moovit-2026-11-15.md`.
- Nouveau dépôt : `docs/ddd-lines-7-9-10-source-crosscheck-2026-11-14.md`.

## 9. État de ce lot

- Audit documentaire et inventaire : effectué.
- DDD 7/9/10 : preuves existantes consolidées ; correspondance arrêt-à-arrêt GTFS ↔ Moovit ↔ OSM ↔ ArcGIS encore à effectuer.
- Import des ZIP ou JSON PassBi dans le nouveau dépôt : **non effectué**, à la fois parce que les calendriers sont expirés et parce que la licence de redistribution des archives n'est pas établie.
- Modification des horaires, des directions, des données passagers, de Supabase ou du déploiement : **aucune**.
- Exploitation PassBi ACTIVE/ROLLING : **à intégrer au nouveau dépôt** ; aucun horaire ni trajet n'a encore été importé dans ce PR.

Le lot suivant doit effectuer la comparaison arrêt-à-arrêt pour les lignes 7, 9 et 10, puis traiter les lignes dont le retour est absent ou incomplet, en gardant la même méthode et le même registre de preuves.


## 10. Décision produit confirmée — PassBi ACTIVE / ROLLING

L'utilisateur confirme que le statut `ACTIVE` et le calendrier `ROLLING` de `data/transit/passbi/processed_manifest.json` ont été définis volontairement dans l'ancien Dakar Bus et doivent être repris dans le nouveau projet.

Contrat d'intégration :
- importer les quatre feeds PassBi (DDD, AFTU, BRT, TER), pas uniquement les extraits DDD ;
- préserver les ZIP bruts, leurs SHA-256, les métadonnées source, les dates originales, les services et exceptions ;
- appliquer le mode `ROLLING` défini par le projet à la couche de calcul, sans modifier les dates originales des archives ;
- conserver le statut `ACTIVE` comme statut opérationnel applicatif décidé, avec la provenance `PUBLIC_GTFS` et le marqueur `calendar_mode=ROLLING` ;
- comparer et enrichir par lot avec Moovit, OSM, ArcGIS et les données déjà présentes dans le nouveau dépôt ;
- ne jamais présenter les horaires calculés comme preuve de circulation réelle ou comme temps réel ;
- aucune donnée existante du nouveau dépôt ne doit être écrasée ; les conflits sont ajoutés au registre de rapprochement.

Le pipeline du nouveau dépôt (`stage_gtfs.py`, `review_gtfs.py`, `publish_gtfs.py`) doit être adapté ou configuré pour reconnaître explicitement ce contrat PassBi. Il ne faut pas contourner ses contrôles : toute adaptation doit être testée, journalisée et conserver les gates de validation, revue et publication.
