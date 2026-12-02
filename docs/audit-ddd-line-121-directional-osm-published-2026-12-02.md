# DDD 121 — contrôle directionnel GTFS / OSM / séquence publiée

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- GTFS DDD `gtfs_Dem_Dikk.zip` SHA-256 : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15575400194`, run `46818946068` : archive SHA-256 `f5a2c4ef2823ebd2a1b37cbab82ed421a38d2c839613c0148dcb027ee8a2c448`; JSON SHA-256 `680f9927859dc1f4ca203d53c4d7b235647b2efbde93ac95de977b4ffef97379`.
- Séquence publiée DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`, page récupérée le 13 novembre 2026.

Le GTFS est historique (2022–2023) et ne prouve pas l'exploitation actuelle. Les heures sont programmées.

## GTFS PassBi

- `route_id=DDD_121`, `route_short_name=D121LS`, `route_long_name=DDD_121_LECLERC_SCAT URBAM`.
- 225 trips : 108 en dir0 et 117 en dir1.
- Trip dir0 `DDD_121_LECLERC_LAV_1`, shape `DDD_121_LECLERC` : 32 arrêts, **Terminus Leclerc → Terminus 121**, 06:00:00–06:41:17.
- Trip dir1 `DDD_121_SCAT URBAM_LAV_1`, shape `DDD_121_SCAT URBAM` : 36 arrêts, **Terminus 121 → Terminus Leclerc**, 06:00:00–06:36:48.

## Séquence publiée DDD

La page publie « LIGNE 121 : SCAT URBAM LECLERC », 25 jalons, dans le sens **Terminus Scat Urban → Terminus Leclerc**. Ce sens est globalement compatible avec le trip GTFS dir1 (Terminus 121 → Leclerc), mais le libellé de départ n'est pas identique. Le rapprochement « Terminus 121 » = « Terminus Scat Urban » n'est pas établi par une clé d'arrêt ou une source d'opérateur indépendante.

La publication ne fournit qu'un sens et 25 jalons ; elle ne permet pas de certifier les 36 arrêts GTFS ni le retour dir0.

## Relations OSM ref=121

### Relation 6990794 — HLM Grand Yoff → Leclerc

- Nom : « 121 Hlm Grand Yoff - Leclerc ».
- `from=Terminus Hlm Grand Yoff`, `to=terminus Leclerc`.
- 27 plateformes ordonnées.

Comparaison des coordonnées de chaque plateforme à l'arrêt GTFS le plus proche dans les trips représentatifs :

| GTFS comparé | ≤25 m | ≤50 m | ≤100 m | Inversions de rang | Première / dernière distance |
|---|---:|---:|---:|---:|---:|
| dir0 Leclerc → Terminus 121 | 6/27 | 13/27 | 19/27 | 21 | 13,4 m / 139,2 m |
| dir1 Terminus 121 → Leclerc | 18/27 | 20/27 | 23/27 | 0 | 71,2 m / 7,6 m |

L'ordre OSM est nettement plus compatible avec le trip dir1 : aucun renversement du rang GTFS du plus proche arrêt, contre 21 inversions dans le sens inverse. Les distances restent toutefois significatives pour certaines plateformes : maximum au plus proche arrêt GTFS d'environ 318,8 m. Le terminus OSM « HLM Grand Yoff » n'est pas textuellement identique au terminus GTFS « Terminus 121 » ni au « Terminus Scat Urban » publié.

### Relation 6999013 — Leclerc → HLM Grand Médine

- Nom : « 121 Leclerc - HLM Grand Medine ».
- `from=Terminus Leclerc`, `to=HLM Grand Medine`.
- 7 plateformes ordonnées.

Comparaison :
- GTFS dir0 : 4/7 à ≤25 m, 5/7 à ≤50 m, 5/7 à ≤100 m, aucune inversion ; première plateforme à 3,5 m, dernière à 296,6 m.
- GTFS dir1 : 1/7 à ≤25 m, 3/7 à ≤50 m, 4/7 à ≤100 m, 5 inversions ; première plateforme à 144,9 m, dernière à 43,4 m.

Cette petite relation est compatible en ordre avec le sens GTFS dir0, mais elle ne couvre que sept plateformes et son terminus HLM Grand Médine diverge du terminus GTFS « Terminus 121 ». Elle ne prouve donc pas à elle seule un itinéraire retour complet.

### Relation 2792903 — « Ligne 121 »

- `ref=121`, 3 plateformes, aucun `from` ou `to`.
- Les trois nodes sont aussi présents dans la relation 6990794 ; ce n'est pas une séquence indépendante.
- Les distances aux arrêts GTFS sont ≤100 m dans les deux sens et ne suffisent pas à déterminer un parcours.

Ne pas compter cette relation comme un troisième sens ni comme preuve d'un itinéraire supplémentaire.

## Décision

- Relation 6990794 ↔ GTFS DDD_121 dir1 : `CANDIDATE_DIRECTION_MATCH` fondé sur l'ordre monotone et les proximités. Identité de terminus non confirmée.
- Relation 6999013 ↔ GTFS DDD_121 dir0 : `PARTIAL_DIRECTION_CANDIDATE`, seulement 7 plateformes, terminus divergent et couverture incomplète.
- Relation 2792903 : `OVERLAPPING_FRAGMENT`, déjà incluse dans 6990794.
- Page publiée ↔ GTFS dir1 : cohérence de sens, divergence de nom de terminus à résoudre.
- Aucun rapprochement arrêt-à-arrêt n'est `CONFIRMED_MATCH`. Les relations OSM restent `REVIEW_ONLY`.

## Actions requises

1. Confirmer avec DDD si « Terminus 121 », « Scat Urban » et « HLM Grand Yoff » désignent le même terminus ou des points distincts.
2. Obtenir une preuve indépendante de la continuité de la relation 6999013 au-delà des sept plateformes.
3. Ne pas fusionner 2792903 avec une nouvelle ligne ou un nouveau sens ; préserver son chevauchement avec 6990794.
4. Ne pas promouvoir les relations OSM en géométrie de calculateur sans validation d'arrêt et de parcours.

Aucun arrêt n'est fusionné, aucun horaire n'est modifié, aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`, aucune donnée n'est injectée dans le calculateur. Aucune base active, aucun secret, déploiement ou archive source n'a été modifié.
