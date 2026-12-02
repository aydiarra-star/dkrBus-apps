# DDD 2 — couverture des sources PassBi / DDD publié / OSM

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- GTFS DDD `gtfs_Dem_Dikk.zip` SHA-256 : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15573752116`, run `46817230185` : JSON SHA-256 `ab149c5a4c9350092b73ce47dcf0036fbc96f4b868f0709247ddb5b664ed7699`.
- Séquences publiées DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`, page récupérée le 13 novembre 2026.

## GTFS PassBi DDD_02

- `route_id=DDD_02`, `route_short_name=D2DL`, libellé `DDD_02_DAROUKHANE_LECLERC`.
- 172 trips : 79 en `direction_id=0`, 93 en `direction_id=1`.
- Trip représentatif dir0 `DDD_02_LECLERC_LAV_1`, shape `DDD_02_LECLERC` : 55 arrêts, **Terminus Leclerc → Terminus Daroukhane**, 05:30:00–06:23:44.
- Trip représentatif dir1 `DDD_02_DAROUKHANE_LAV_1`, shape `DDD_02_DAROUKHANE` : 49 arrêts, **Terminus Daroukhane → Terminus Leclerc**, 05:30:00–06:26:18.
- Le headsign n'est pas utilisé pour attribuer un sens commercial.

## Séquence publiée

La page DDD publie **« LIGNE 2 : DAROUKHANE PLACE LECLERC »**, dans l'ordre **Terminus Daroukhane → Terminus Leclerc**, avec 35 jalons nommés. Les extrémités et l'ordre général concordent avec le trip PassBi dir1. Cette page ne fournit qu'un ordre publié ; elle ne certifie pas une séquence retour, ne donne pas d'identifiants d'arrêt et ne permet pas de faire correspondre les 35 jalons aux 49 arrêts GTFS rang par rang.

## Couverture OSM : absence de relation de ligne 2 attribuable

Dans l'extraction OSM de 7 198 éléments :
- aucune relation `route=bus` n'a `ref=2` ;
- aucune relation candidate ne porte un nom explicite « Ligne 2 » / « 2 ... » ;
- la seule relation avec un préfixe de nom « Ligne 2 » est absente ; l'objet proche lexicalement `7499003` est `ref=L23`, `name=Ligne 23`, 3 membres, et n'est pas la ligne 2 ;
- aucune relation OSM ne peut donc être appariée de façon fiable à DDD_02 à partir de cette extraction.

Ce résultat signifie « aucune relation OSM de ligne 2 identifiée dans cet instantané », pas « la ligne 2 n'existe pas » ni « aucune donnée OSM n'existe hors de cet instantané ». La couverture OSM est incomplète et ne doit pas être compensée par l'emprunt d'une géométrie d'une autre ligne.

## Décision

- PassBi DDD_02 et la séquence DDD publiée sont conservés comme deux sources distinctes et concordantes sur le sens Daroukhane → Leclerc.
- Aucun rapprochement OSM n'est créé : `OSM_COVERAGE_GAP`.
- Le retour Leclerc → Daroukhane est disponible dans les séquences GTFS représentatives, mais n'est pas attesté par une séquence retour publiée ni par une relation OSM de ligne 2 dans l'instantané.
- Aucune géométrie OSM d'une ligne voisine, aucun arrêt, aucun sens, aucune fréquence ni horaire n'est fabriqué.
- Les données GTFS restent des horaires programmés ; la période historique 2022–2023 ne prouve pas l'exploitation actuelle.
- Aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`, aucune donnée n'est injectée dans le calculateur et aucune base active n'est modifiée.

## Suite

Revue des lignes DDD 5, 6, 8 et 11 : comparer GTFS et séquences publiées, puis vérifier si un objet OSM explicitement attribuable existe. Les absences de couverture seront documentées comme telles.
