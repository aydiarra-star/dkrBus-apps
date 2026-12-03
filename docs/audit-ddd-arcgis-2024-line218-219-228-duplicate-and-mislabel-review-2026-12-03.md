# Audit ArcGIS DDD 2024 — anomalie d'affectation 218/219 et géométrie 228 (2026-12-03)

## Source et méthode

Service public ArcGIS `Dem_dikk_mise_a_jour`, couches `Arrets_Ligne_Dakar_Dem_Dikk` et `Itinéraire_lignes_Dakar_Dem_Dikk`.
URL : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Dem_dikk_mise_a_jour/FeatureServer

La couche arrêts a été modifiée le 24 septembre 2024. Extraction en lecture seule le 3 décembre 2026 à 04:48 UTC. Les points ont été projetés sur les géométries de lignes disponibles pour diagnostiquer la cohérence spatiale. La proximité ne prouve pas une affectation officielle et l'ordre des objets ArcGIS n'est pas un ordre voyageurs.

## Constat 1 — 66 objets de la ligne 219 rangés sous l'étiquette 218

La couche d'arrêts renvoie 103 objets avec `Nom_Ligne = ligne_218`. Leur examen montre trois sous-ensembles :
- 37 objets distincts, OBJECTID 87 à 123, dont le terminus est « Terminus Aéroport L.S.S » ;
- 33 objets, OBJECTID 54 à 86, commençant par « Terminus Daroukhane » et se terminant à Ouakam ;
- 33 autres objets, OBJECTID 293 à 325, reproduisant exactement les mêmes noms et coordonnées que les 33 objets précédents.

Les 33 paires sont identiques par nom et coordonnées à 7 décimales, mais conservent des OBJECTID et GlobalID distincts. Il s'agit donc de 33 groupes de doublons source, soit 66 enregistrements à préserver dans l'audit, et non de 33 arrêts à fusionner silencieusement.

L'indice d'affectation à la ligne 219 est fort :
- la géométrie de ligne 219 est nommée « Daroukhane – marché Ndiarème » ;
- les 33 points des OBJECTID 54 à 86 se projettent le long de cette géométrie ;
- leur premier point « Terminus Daroukhane » est au chainage zéro de la géométrie 219 ;
- les noms couvrent Daroukhane, Ndiarème, Guédiawaye, Pont Sénégal 92 / secteur Patte d'Oie, Liberté 6, Ancienne Piste et Ouakam, cohérents avec la séquence DDD publiée pour la ligne 219.

Conclusion : ces 33 groupes sont des **candidats de correction d'étiquette vers 219**, et non une correction confirmée par l'opérateur. Les deux copies restent identifiées par leurs IDs et GlobalIDs, et les 66 objets restent en `REVIEW_ONLY`.

## Constat 2 — les 37 autres points 218 sont cohérents avec la géométrie 218

Après exclusion analytique des 66 enregistrements candidats 219 (sans suppression dans la source), les 37 objets OBJECTID 87 à 123 :
- sont tous à moins de 25 mètres de la géométrie 218 ;
- ont une distance médiane d'environ 6,9 mètres ;
- couvrent le dépôt Thiaroye, Pikine, Patte d'Oie, VDN, Ancienne Piste, Ouakam, Mamelles, Corniche et l'aéroport ;
- terminent à « Terminus Aéroport L.S.S ».

La géométrie 218 mesure environ 25,6 km dans le service. Cette cohérence géométrique renforce la lecture de ces 37 points comme candidats ligne 218. Elle ne confirme ni l'ordre exact des arrêts, ni l'exploitation actuelle, ni la fréquence.

## Constat 3 — la ligne 219 possède une géométrie mais aucun arrêt sous son étiquette

Le groupe exact `Nom_Ligne = ligne_219` contient zéro arrêt dans la couche points, alors que la couche itinéraires possède bien une géométrie « Daroukhane – marché Ndiarème » pour la ligne 219, longue d'environ 20,8 km.

Le croisement des deux couches indique une anomalie d'attribut : les 33 points Daroukhane–Ouakam ont été rangés sous `ligne_218`, puis dupliqués. Solution sûre :
1. conserver l'étiquette source `ligne_218` et tous les IDs ;
2. exposer les 33 groupes comme candidats de crosswalk vers 219 dans `src/data/dddArcgisReviewCandidates.ts` ;
3. ne pas déplacer les arrêts dans la couche source, ne pas supprimer les doublons, ne pas activer le crosswalk sans confirmation DDD ;
4. ne jamais afficher les 66 objets comme 66 arrêts supplémentaires dans le planificateur.

## Constat 4 — ligne 228 : quatre points, mais aucune géométrie correspondante

La couche points possède quatre objets étiquetés `ligne_228` :
- OBJECTID 50 : Terminus Gare Routière de Rufisque ;
- OBJECTID 51 : Gare Routière de Rufisque ;
- OBJECTID 52 : Mairie de Yène ;
- OBJECTID 53 : Terminus Toubab Dialaw/Rufisque.

La couche itinéraires ne contient pas de géométrie 228. La page officielle DDD publie la liaison Terminus Rufisque ↔ Yenne et quatre repères de parcours. Les quatre points sont conservés comme candidats d'arrêt, mais sans ligne calculable, sans ordre déduit de l'API et sans géométrie fabriquée.

## Changements sûrs dans le dépôt

- `src/data/dddArcgisReviewCandidates.ts` conserve 33 paires d'objets (66 IDs/GlobalIDs) comme candidats 219 `REVIEW_ONLY`, ainsi que les quatre points 228 sans géométrie.
- `src/data/dddArcgisReviewCandidates.test.ts` vérifie le nombre de groupes, l'unicité des IDs, la conservation de l'étiquette source, le statut de revue et l'absence de géométrie 228.
- Aucun arrêt n'est supprimé ou fusionné dans la source.
- Aucun changement n'est fait au calculateur d'itinéraires, aux horaires, aux fréquences, aux tarifs ou au statut LIVE.

## Statut de décision

| Élément | Décision |
|---|---|
| 33 groupes / 66 objets 218 candidats 219 | Crosswalk de revue uniquement |
| 37 objets restants 218 | Géométrie cohérente, ordre et service à confirmer |
| Ligne 219 sans objets points étiquetés 219 | Anomalie source documentée |
| Quatre points 228 sans géométrie | Points candidats seulement, itinéraire non calculable |
| Données opérationnelles | Aucune promotion |

La confirmation DDD reste nécessaire avant tout reclassement officiel. La correction logicielle immédiate est d'empêcher le double comptage et de conserver une piste d'audit complète.
