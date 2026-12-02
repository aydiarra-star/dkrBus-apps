# DDD 18 et 20 — séquences publiées, GTFS unidirectionnel et couverture OSM

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- GTFS DDD `gtfs_Dem_Dikk.zip` SHA-256 : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15575400194`, run `46818946068` : archive SHA-256 `f5a2c4ef2823ebd2a1b37cbab82ed421a38d2c839613c0148dcb027ee8a2c448`; `dakar-osm-route-candidates.json` SHA-256 `ab149c5a4c9350092b73ce47dcf0036fbc96f4b868f0709247ddb5b664ed7699`.
- Séquences publiées DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`, page récupérée le 13 novembre 2026.

Le GTFS source est historique (2022–2023) ; il ne certifie pas l'exploitation actuelle. Les heures sont des horaires programmés.

## Résumé

| Ligne | Trips GTFS | Directions observées | Trip représentatif | Page DDD | OSM |
|---|---:|---|---|---|---|
| 18 | 39 | dir1 uniquement (39) | 43 arrêts, Terminus Liberté 5 → Lonase Dieuppeul | 41 jalons, boucle Dieuppeul / centre-ville / Dieuppeul | Relation 7499475, 54 membres, aucun nœud stop/platform |
| 20 | 39 | dir0 uniquement (39) | 45 arrêts, Terminus Liberté 5 → Pharmacie La Miséricorde | 42 jalons, boucle Dieuppeul / centre-ville / Dieuppeul | Aucune relation ref=20 identifiée |

## DDD 18

### GTFS

- `route_id=DDD_18`, `route_short_name=D18D`, `route_long_name=DDD_18_DIEUPEUL`.
- 39 trips, tous avec `direction_id=1`; aucun trip dir0 dans ce feed.
- Trip représentatif `DDD_18_DIEUPEUL_LAV_1`, shape `DDD_18_DIEUPEUL` : 43 arrêts, **Terminus Liberté 5 → Lonase Dieuppeul**, 06:00:00–06:51:56.

### Page publiée

La page DDD publie « LIGNE 18 : DIEUPPEUL CENTRE-VILLE », avec 41 jalons. La séquence commence au « Terminus Liberté 5 (Dieuppeul) – Cité Derklé », passe par Liberté 6, Khar Yalla, Colobane, Bel Air, centre-ville, Médina, Gueule Tapée, Bourguiba et Jet d’Eau, puis revient au « Terminus Liberté 5 (Dieuppeul) ».

La publication décrit donc une boucle revenant à son point de départ. Le trip GTFS représentatif termine à « Lonase Dieuppeul », qui n'est pas le libellé du terminus de retour de la page. L'ordre global et la proximité de la zone Dieuppeul ne suffisent pas à certifier que les 43 arrêts GTFS représentent les 41 jalons publiés. Le feed ne contient pas de second sens dir0 qui permettrait de contrôler le retour.

### OSM

La relation `7499475` a `ref=18`, `route=bus`, `operator=Dakar Dem Dikk`, `from=Terminus 1`, `to=Terminus 2`. Elle comprend 54 membres mais **zéro nœud avec rôle `stop` ou `platform`**. Les deux terminus génériques ne permettent pas d'identifier le parcours ni son sens.

**Décision DDD 18 :** `GTFS_DIRECTION_COVERAGE_INCOMPLETE`, `PUBLISHED_LOOP_VS_GTFS_TERMINUS_REVIEW`, OSM `TRACE_ONLY_NO_STOP_SEQUENCE`. Ne pas synthétiser un retour à partir de la page ou de la géométrie OSM.

## DDD 20

### GTFS

- `route_id=DDD_20`, `route_short_name=D20D`, `route_long_name=DDD_20_DIEUPPEUL`.
- 39 trips, tous avec `direction_id=0`; aucun trip dir1 dans ce feed.
- Trip représentatif `DDD_20_DIEUPEUL_LAV_1`, shape `DDD_20_DIEUPEUL` : 45 arrêts, **Terminus Liberté 5 → Pharmacie La Miséricorde**, 06:00:00–06:55:07.

### Page publiée

La page DDD publie « LIGNE 20 : DIEUPPEUL CENTRE-VILLE », avec 42 jalons. Elle commence à « Terminus Dieuppeul », passe par Jet d'Eau, Bourguiba, Fann, UCAD, Médina, Reubeuss, Lat Dior, Sandaga, Place de l'Indépendance, Bel Air, Colobane, HLM et Castors, puis revient au « Terminus Dieuppeul ».

La publication décrit une boucle. Le trip GTFS représentatif commence à « Terminus Liberté 5 » et termine à « Pharmacie La Miséricorde » ; ni son terminus final ni sa nomenclature ne sont identiques au cycle publié. Il n'y a pas de dir1 dans le feed pour contrôler le retour. Le fait que les deux séquences traversent plusieurs zones communes ne prouve pas qu'elles représentent la même variante de service.

### OSM

Aucune relation de bus de l'instantané ne porte `ref=20` ou un nom explicite de ligne 20. Il s'agit d'une lacune de couverture de cet instantané, pas d'une preuve d'inexistence de la ligne.

**Décision DDD 20 :** `GTFS_DIRECTION_COVERAGE_INCOMPLETE`, `PUBLISHED_LOOP_VS_GTFS_TERMINUS_REVIEW`, OSM `OSM_COVERAGE_GAP`. Ne pas inverser artificiellement le trip dir0 ni inventer un retour.

## Actions de validation nécessaires

1. Demander à DDD si les feeds GTFS 18 et 20 ne contiennent volontairement qu'un seul sens, et obtenir le service retour ou une version GTFS complète.
2. Confirmer le statut des boucles publiées et le lien entre « Lonase Dieuppeul », « Pharmacie La Miséricorde » et les terminus Dieuppeul indiqués sur le site.
3. Compléter OSM ligne 18 avec une séquence de plateformes vérifiée ; identifier une relation ligne 20 uniquement avec une preuve explicite.
4. Garder les séquences GTFS, les pages publiées et les relations OSM séparées tant que ces divergences ne sont pas levées.

## Garde-fous

Aucun arrêt n'est fusionné ; aucun retour n'est généré ; aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`. Aucune donnée n'est injectée dans le calculateur. Aucune base active, aucun secret, déploiement ou archive source n'a été modifié.
