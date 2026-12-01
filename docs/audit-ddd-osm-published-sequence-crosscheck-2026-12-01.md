# Recoupement des relations OSM DDD avec les séquences publiées — 1er décembre 2026

## Objet et limites

Audit en lecture seule des relations OSM du PBF déjà extrait par la CI, comparées aux séquences publiées sur le site Dakar Dem Dikk. Il s'agit d'un contrôle de cohérence documentaire, pas d'une certification de ligne, de sens, d'arrêt, de quai ou de service actif.

Sources examinées :
- Relations OSM : artefact CI `dakar-bus-route-relations.json`, extrait du PBF Geofabrik Sénégal–Gambie dont le SHA-256 source est `27ff563e82d3ef047bc74cf8ff80e89f62096a299f323cdb18a685eb3f4fe840` (artefact de la dernière CI).
- Séquences publiées : `https://demdikk.sn/reseau-urbain-dakar/`, récupérées le 13 novembre 2026 ; 39 séquences uniques publiées dans l'artefact `ddd-official-published-route-candidates.json`.
- Contrôle ArcGIS/ordre publié existant : artefact `official-sequence-crosscheck.json`.

Empreintes des fichiers JSON analysés :
- Relations OSM : `c2482e61d9f3426e91da9bf525bdf03a02054be720eab140ebb35992fa41e719`.
- Séquences DDD publiées : `2a3cee21edebbb705a7bb7dcdaaf09907a052e99416de56d666ed8c590f70de9`.
- Comparaison ArcGIS / séquences publiées : `7cfb685cae5d027e969a8cdeed2681157c21eff17a43bda3a77478fbd9aecb24`.

## Méthode de rapprochement des noms

1. Les relations `route=bus` dont la référence normalisée correspond à une séquence DDD publiée sont comparées séparément, sans fusionner les objets qui partagent un `ref`.
2. Les noms d'arrêts OSM sont comparés aux noms de la séquence publiée après normalisation de casse, accents et ponctuation.
3. Les rapprochements de similarité textuelle égale ou supérieure à 0,80 sont conservés comme ancres candidates. Les occurrences répétées d'un même nom ne sont pas comptées comme des arrêts distincts.
4. Les arrêts OSM sans nom ne sont pas devinés à partir de leur position ou de leur voisinage.
5. Le résultat ne transforme jamais l'ordre des membres OSM en sens « aller » ou « retour ». Aucun score de direction n'est produit.

Ce seuil est un filtre de revue, pas une preuve d'identité : les ancres restent à confirmer par identifiant de source, coordonnées et observation indépendante.

## Résultats par relation OSM

| Relation OSM | Réf. | Membres d'arrêt | Arrêts nommés (occurrences / noms distincts) | Ancres candidates distinctes ≥ 0,80 |
|---:|:---:|---:|---:|---|
| 6951328 | 1 | 38 | 14 / 13 | Terminus Parcelles-Assainies ; Terrain Acapes ; UCAD ; Marché Tilène ; Place de l’Indépendance |
| 6990845 | 10 | 30 | 5 / 5 | Aucune au seuil ; « Gare Palais 2 » et « Khar Yalla » restent sous 0,80 |
| 7488283 | 10 | 25 | 2 / 2 | Hôpital Principal |
| 2792903 | 121 | 3 | 0 / 0 | Aucune |
| 6990794 | 121 | 27 | 7 / 7 | Place de l’Indépendance |
| 6999013 | 121 | 7 | 1 / 1 | Aucune |
| 7499475 | 18 | 0 | 0 / 0 | Aucune ; relation sans membre d’arrêt |
| 6990830 | 4 | 34 | 11 / 9 | Marché Tilène |
| 7203970 | 4 | 32 | 7 / 6 | Marché Tilène ; Place de l’Indépendance |
| 7499433 | 6 | 1 | 0 / 0 | Aucune ; conflit entre `ref=6` et le nom « 7 Palais 1 → Parcelles-Assainies » |
| 6990669 | 7 | 31 | 14 / 13 | Marché Tilène ; UCAD |
| 7500475 | 7 | 34 | 11 / 10 | UCAD ; Marché Tilène ; Hôpital Principal |
| 6996431 | 9 | 32 | 12 / 12 | Terminus Liberté 6 |
| 7487218 | 9 | 29 | 11 / 11 | Terminus Liberté 6 ; Hôpital Principal |
| 7495279 | 23 (tag `L 23`) | 51 | 34 / 34 | UCAD ; Police Parcelles |
| 7495137 | 8 (tag `L8`) | 0 | 0 / 0 | Aucune ; relation sans membre d’arrêt |

Les deux relations 121 `6990794` et `6999013` n'ont pas de tag `operator=Dakar Dem Dikk` dans l'extrait, contrairement à la relation 121 `2792903`. Elles sont recensées à part sur la seule base de leur référence 121 et ne sont pas considérées comme une paire certifiée.

## Anomalies et précautions particulières

### DDD 121

Trois relations distinctes portent `ref=121` :
- `2792903` : 3 arrêts sans nom, 4 voies ; aucun ancrage nominatif possible.
- `6990794` : 27 arrêts dont 7 nommés, de « Terminus Hlm Grand Yoff » à « terminus Leclerc » ; une seule ancre candidate forte avec la séquence publiée (Place de l’Indépendance).
- `6999013` : 7 arrêts dont un seul nommé, de « Terminus Leclerc » à « HLM Grand Medine » ; aucune ancre forte.

La séquence publiée 121 est intitulée « SCAT URBAM – LECLERC » et comporte 25 arrêts. Les trois objets OSM ne sont donc pas interchangeables. Les deux relations décrites comme des segments distincts ne sont ni fusionnées ni interprétées comme une paire de directions.

### Référence 6 / nom de ligne 7

La relation `7499433` porte `ref=6`, mais son nom est « 7 Palais 1 → Parcelles-Assainies », avec un seul membre d'arrêt non nommé. La séquence officielle publiée pour la ligne 6 est Guédiawaye–Palais 1, tandis que le nom OSM évoque une autre paire de terminus. C'est une contradiction de métadonnées à examiner dans OSM, pas une base pour corriger automatiquement le numéro.

### Référence 23 et références partagées

La relation `7495279` (`ref=L 23`) contient 51 membres d'arrêt, dont 34 nommés distincts ; deux ancres textuelles candidates sont relevées (UCAD et Police Parcelles), ce qui ne suffit pas à établir une correspondance complète des 40 arrêts publiés. La relation `7108131` porte `ref=L23;L5` et décrit un arrêt/segment partagé : elle est volontairement exclue d'une comparaison mono-ligne. Le route_master `7499003` n'est pas une relation de parcours et ne doit pas être traité comme une séquence d'arrêts.

### Couverture partielle des noms

Plusieurs relations ont de nombreux membres d'arrêt sans nom. Pour ces membres, aucune identité n'est déduite par proximité. Les répétitions d'un même nom (par exemple Marché Tilène) sont conservées comme occurrences OSM, mais ne créent pas de nouveaux arrêts officiels. Le tableau distingue désormais les occurrences nommées du nombre de noms distincts.

## Contrôle Overpass complémentaire des références DDD 217, 218, 219 et 228

La dernière CI a interrogé deux instances Overpass pour les références 217, 218, 219 et 228 dans l'emprise de Dakar. Une instance a expiré ; l'autre a répondu avec zéro relation. Le diagnostic a été conservé dans l'artefact `ddd-osm-217-218-219-228` (SHA-256 `029f099ea7cf88d52fb6d5c68e4cd6e6489f6292e30acd46f3d79f70eca8b171`). Ce résultat ne prouve pas l'absence de ces lignes dans OSM : il indique seulement qu'aucune relation n'a été retournée par cette requête bornée.

## Articulation avec le contrôle ArcGIS existant

Le contrôle antérieur portait sur 18 séquences ArcGIS : 14 étaient compatibles avec l'ordre publié dans le sens testé, 0 dans l'ordre inverse testé et 4 restaient non résolues. Sa conclusion demeure `directionCertification=NONE`.

Le présent recoupement OSM ajoute des ancres nominatives candidates et révèle des métadonnées incohérentes, mais ne modifie pas cette conclusion. Les deux sources géographiques restent des preuves distinctes et non une validation de l'exploitation actuelle.

## Décision

- Toutes les relations restent `OSM_RELATION_CANDIDATE_ONLY` / `REVIEW_ONLY`.
- Aucune direction commerciale n'est déduite de `from`, `to`, du nom, de l'ordre des membres ou de la géométrie.
- Aucun arrêt OSM n'est fusionné avec un arrêt GTFS/ArcGIS sur le seul nom.
- Les relations 121 restent séparées ; la relation 6/7 et les références partagées restent signalées.
- Aucun tracé n'est recollé, aucune séquence d'arrêts ou aucun horaire n'est reconstruit.
- Aucun ZIP source, flux GTFS, base active, snapshot public ou déploiement n'est modifié.

## Suite nécessaire

1. Faire vérifier individuellement les membres et les identifiants des relations 1, 4, 7, 9, 10, 23 et 121 par une revue humaine.
2. Corriger les contradictions de tags côté source OSM via le processus de contribution approprié, jamais par substitution silencieuse dans Dakar Bus.
3. Obtenir une preuve indépendante d'exploitation et de sens avant toute certification de parcours.
4. Conserver la séparation entre séquences DDD publiées, GTFS PassBi, géométries ArcGIS et candidats OSM.
