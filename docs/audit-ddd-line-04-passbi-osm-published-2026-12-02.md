# DDD 4 — recoupement séquentiel PassBi / OSM / séquence publiée

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive source GTFS DDD : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Artefact OSM `dakar-osm-route-candidates` ID `15572458353`, run CI `46816619107` ; JSON SHA-256 `aaba6fafcdc8581f7380a449d2c1a4832f83391859ab8503097698925ec21f9f`.
- Artefact DDD publié `ddd-official-published-route-candidates` ID `15572221720` ; JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198` ; page récupérée le 13 novembre 2026 : `https://demdikk.sn/reseau-urbain-dakar/`.

## Séquences GTFS

- `route_id=DDD_04`, `route_long_name=DDD_04_DIEUPPEUL_LECLERC`, 156 trips : 75 `direction_id=0`, 81 `direction_id=1`.
- Trip représentatif dir0 `DDD_04_LECLERC_LAV_1`, shape `DDD_04_LECLERC` : 37 arrêts, **Terminus Leclerc → Terminus Liberté 5**.
- Trip représentatif dir1 `DDD_04_DIEUPPEUL_LAV_1`, shape `DDD_04_DIEUPPEUL` : 36 arrêts, **Terminus Liberté 5 → Terminus Leclerc**.
- Le headsign est vide ; le sens est interprété ici à partir de la séquence ordonnée et des terminus.

## Comparaison des relations OSM

| Relation | from → to | Plateformes | Direction GTFS la plus cohérente | ≤25 m | ≤50 m | ≤100 m | Inversions de rang |
|---:|---|---:|---|---:|---:|---:|---:|
| `6990830` | Terminus Leclerc → Terminus Liberté 5 | 34 | dir0 Leclerc → Liberté 5 | 22/34 | 22/34 | 25/34 | 1 |
| `7203970` | « Termibus Liberté 5 » → Terminus Leclerc | 32 | dir1 Liberté 5 → Leclerc | 22/32 | 24/32 | 26/32 | 0 |

Les deux relations sont rattachées à l'opérateur Dakar Dem Dikk. Leurs terminus indiquent des sens opposés. Les rapprochements spatiaux sont calculés en associant chaque plateforme OSM au stop GTFS le plus proche de la séquence représentative ; il ne s'agit pas d'une correspondance bijective. Les rangs non monotones indiquent des écarts à examiner, pas des erreurs à corriger automatiquement.

Écarts de terminus :
- Relation `6990830` face au GTFS dir0 : environ 544,9 m au premier terminus et 217,4 m au dernier.
- Relation `7203970` face au GTFS dir1 : environ 81,6 m au premier terminus et 352,6 m au dernier.

Les plateformes les plus éloignées restent donc importantes malgré les séquences globalement ordonnées. Le libellé OSM « Termibus Liberté 5 » est conservé tel quel ; il n'est pas corrigé silencieusement.

## Séquence publiée DDD

La page DDD publie **« LIGNE 4 : LIBERTÉ 5 PLACE LECLERC »**, dans l'ordre Liberté 5 (Dieuppeul) → Leclerc, avec 26 jalons nommés. Cet ordre concorde avec le trip PassBi dir1 et l'orientation de la relation OSM `7203970`. La page publiée ne donne pas une seconde séquence retour. Les 36 arrêts GTFS et 32 plateformes OSM ne sont pas assimilés rang par rang aux 26 jalons publiés.

## Décision

- `direction_id=0` ↔ relation `6990830` : `CANDIDATE_MATCH`, cohérence générale d'ordre, une inversion locale et écarts de terminus importants.
- `direction_id=1` ↔ relation `7203970` : `CANDIDATE_MATCH`, ordre monotone et cohérence avec la séquence DDD publiée ; terminus Leclerc distant d'environ 353 m dans le contrôle de plateforme.
- Aucun rapprochement arrêt-à-arrêt n'est déclaré `CONFIRMED_MATCH`.
- Les deux relations OSM restent `REVIEW_ONLY`. Aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`, aucun arrêt n'est fusionné et aucun pattern n'est injecté dans le calculateur.
- Aucune source, base active, secret, snapshot public ou déploiement n'a été modifié.

## Suite

Revue humaine des extrémités Leclerc et Liberté 5, puis poursuite du lot sur les lignes 1, 2, 5, 6, 8 et 11. Les écarts ne doivent pas être résolus par une simple translation géographique ni par substitution de noms.
