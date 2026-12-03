# DDD 1 — recoupement PassBi / OSM / séquence publiée

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive GTFS DDD `gtfs_Dem_Dikk.zip`, extraite de l'artefact `passbi-source-archives` ID `15572703928` : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15573752116`, audit read-only run `46817230185` : archive SHA-256 `3f9ab48cee71a9b55989922571a54eec5a6819ba16246f514ee1c09d7bd25e6c`; `dakar-osm-route-candidates.json` SHA-256 `ab149c5a4c9350092b73ce47dcf0036fbc96f4b868f0709247ddb5b664ed7699`; `dakar-osm-directional-pairs.json` SHA-256 `bc562d7c63ae6ca3a74ebf02d4d9a885dcd18bf89939cfec954f6f434e4074e7`.
- Séquence publiée DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`; page `https://demdikk.sn/reseau-urbain-dakar/`, récupérée le 13 novembre 2026.

Le GTFS source couvre une période historique 2022–2023. Le statut produit ACTIVE/ROLLING du manifeste n'est pas une preuve indépendante de l'exploitation actuelle. Les heures GTFS restent des horaires programmés.

## PassBi GTFS DDD_01

- `route_id=DDD_01`, `route_short_name=D1LP`, libellé `DDD_01_LECLERC_PARCELLES-ASSAINIES`.
- 208 trips : 89 en `direction_id=0`, 119 en `direction_id=1`.
- Trip représentatif dir0 `DDD_01_LECLERC_LAV_1`, shape `DDD_01_LECLERC` : 43 arrêts, **Terminus Leclerc → Terminus Parcelles Assaines**, 05:50:00–06:35:00.
- Trip représentatif dir1 `DDD_01_PARCELLES-ASSAINIES_LAV_1`, shape `DDD_01_PARCELLES-ASSAINIES` : 42 arrêts, **Terminus Parcelles Assaines → Terminus Leclerc**, 05:50:00–06:39:33.
- Le headsign n'est pas utilisé pour déduire les sens ; l'orientation est tirée des arrêts ordonnés et des terminus.

## Relation OSM ligne 1

Une seule relation OSM clairement identifiée par `ref=1` est présente dans l'extraction :

- Relation `6951328`, nom `1 Parcelles - Leclerc`.
- `from=Parcelles assainies`, `to=Terminus Leclerc`.
- `operator=Dakar Dem Dikk`, `network=Dakar Dem Dikk`.
- 105 membres de relation au total, dont 38 membres node avec rôle `platform` ou `stop` ordonnés. Les autres membres comprennent notamment des ways et ne sont pas comptés comme plateformes.
- Aucun second itinéraire OSM inverse clairement identifié avec `ref=1` n'est présent dans cette extraction.

### Contrôle spatial de l'ordre

Chaque plateforme OSM est associée au stop GTFS le plus proche dans chacune des séquences représentatives (distance haversine). Ce rapprochement n'est pas bijectif : plusieurs plateformes peuvent pointer vers le même stop. Les seuils de distance sont des filtres de revue et ne prouvent pas l'identité des arrêts.

| Séquence GTFS comparée | Plateformes OSM à ≤25 m | ≤50 m | ≤100 m | Inversions successives des rangs GTFS les plus proches | Distance première / dernière plateforme |
|---|---:|---:|---:|---:|---:|
| dir0 Leclerc → Parcelles | 4/38 | 18/38 | 26/38 | 31 | 67,8 m / 33,6 m |
| dir1 Parcelles → Leclerc | 26/38 | 30/38 | 34/38 | 0 | 67,8 m / 26,6 m |

La relation OSM est donc orientée vers le trip GTFS dir1 (Parcelles → Leclerc) : les rangs des plus proches voisins sont monotones, alors que le sens inverse présente 31 inversions. Les deux extrémités de la relation sont proches des extrémités GTFS de dir1, mais la première plateforme reste à environ 67,8 m du terminus GTFS.

Les écarts les plus importants dans le sens dir1 :
- Plateforme OSM node `4363242544`, sans nom : environ 426,6 m du stop GTFS le plus proche.
- Node `4323839208`, nommé « Arrêt Terrain-Acapes » : environ 177,0 m.
- Node `4323838577`, sans nom : environ 154,8 m.
- Node `4666430951`, « Marché Tilène » : environ 152,9 m.

Les noms, coordonnées et rangs sources sont conservés ; aucune plateforme n'est déplacée ou renommée.

## Séquence publiée par DDD

La page DDD publie **« LIGNE 1 : PARCELLES ASSAINIES PLACE LECLERC »**, dans l'ordre :
- Terminus Parcelles Assainies
- Sapeur Pompiers
- Unités 09 10 15
- Ecole Dior
- Terrain Acapes
- Unités 22 24
- Marché Grand Médine
- Rond point 26
- VDN-Foire
- Cité Keur Gorgui
- Ecole Normale
- Ucad
- Rond point Sham
- Marché Tilène
- Poste Médina
- Difoncé
- Sandaga
- Avenue George Pompidou
- Place de l’Indépendance
- Gare TER
- Embarcadère
- Terminus Leclerc

Cette séquence documentaire de 22 jalons a les mêmes extrémités et le même ordre général que le trip GTFS dir1 et la relation OSM `6951328`. Elle ne fournit qu'un ordre publié : elle ne documente pas un deuxième sens, n'attribue pas d'identifiants d'arrêt et ne permet pas une égalité rang par rang avec les 42 arrêts GTFS ou les 38 plateformes OSM. Le candidat « Terrain Acapes » est cohérent avec le nom publié « Terrain Acapes », mais la distance mesurée sur la plateforme OSM correspondante est importante ; aucun rapprochement d'identité n'est certifié.

## Décision

- Relation OSM `6951328` ↔ GTFS `DDD_01` dir1 : `CANDIDATE_DIRECTION_MATCH`, cohérence des terminus, de l'ordre global et de la séquence DDD publiée.
- GTFS dir0 (Leclerc → Parcelles) : aucun retour OSM `ref=1` n'est identifié dans cet extrait. Ne pas inverser artificiellement la relation.
- Les 4 plateformes à plus de 100 m, les 8 plateformes à plus de 50 m et l'écart de terminus de 67,8 m restent à examiner.
- Aucun rapprochement arrêt-à-arrêt n'est `CONFIRMED_MATCH`.
- Relation OSM et rapprochements restent `REVIEW_ONLY`. Aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`, aucun arrêt n'est fusionné et aucune donnée n'est injectée dans le calculateur.

## Observation complémentaire — ref OSM 6

L'extraction contient aussi la relation `7499433` avec `ref=6`, mais son nom commence par « 7 Palais 1 → Parcelles-Assainies » et ses tags signalent un problème de sens sur une voie à sens unique. Elle n'est pas considérée comme preuve d'une ligne 6 valide ni comme relation retour de la ligne 1. Elle reste non résolue et exclue du rapprochement DDD_01.

## Limites et sécurité

Le calcul compare des coordonnées GTFS et OSM, sans preuve terrain de l'identité des points. Les séquences représentatives sont des exemples de trips complets, pas une certification de toutes les courses ni de leur exploitation présente. Aucun horaire live n'est déduit.

Aucune archive source n'a été modifiée. Aucune base active, aucun secret, snapshot public, déploiement ou service de production n'a été touché.
