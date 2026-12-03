# DDD 7 et DDD 10 — recoupement séquentiel PassBi / OSM / DDD publié

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Objet et méthode

Contrôle des deux directions GTFS de `DDD_07` et `DDD_10` face aux relations OSM de parcours et aux séquences publiées par Dakar Dem Dikk. Les directions sont identifiées par l'ordre natif des arrêts et les coordonnées, jamais par la seule valeur `direction_id`. Les rapprochements spatiaux sont des candidats : ils ne constituent pas une identité d'arrêt ni une autorisation de publier un tracé.

Pour chaque relation OSM, chaque plateforme ordonnée est rapprochée du stop GTFS le plus proche dans une séquence représentative du sens. Distances haversine calculées sur les coordonnées sources. Les compteurs ≤25 m, ≤50 m et ≤100 m sont des filtres de revue. Les rangs du stop GTFS le plus proche servent à détecter les inversions successives. Il ne s'agit pas d'un appariement bijectif : plusieurs plateformes peuvent pointer vers le même stop GTFS. Les arrêts sans nom restent sans nom.

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive source GTFS DDD dans l'artefact staging : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Archive staging PassBi complète, artefact `passbi-staged-candidates` ID `15571227784` : SHA-256 `a5235fe1d127c4bf9d936f7f57ce21a09118f8ff4f600cc6ec904b9d1513c507`.
- OSM, artefact `dakar-osm-route-candidates` ID `15572458353` (audit CI PR #286, run `46816619107`) : archive SHA-256 `1c6b7de18e1d826be30c20a7f349d49c75c491067ca917a7406b6c35ab4d3a3b`; `dakar-osm-route-candidates.json` SHA-256 `aaba6fafcdc8581f7380a449d2c1a4832f83391859ab8503097698925ec21f9f`; `dakar-osm-directional-pairs.json` SHA-256 `ba0d66bf6b29db95bc8c83e039d217e4714a0d3d61d1466b64b50c14f9e49ab3`.
- Séquences publiées DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`; page récupérée le 13 novembre 2026 : `https://demdikk.sn/reseau-urbain-dakar/`.

Les archives GTFS sont historiques (source couvrant 2022–2023) et le manifeste applique le contrat produit ACTIVE/ROLLING. Cette règle de calcul ne prouve pas l'exploitation actuelle. Les heures restent des horaires programmés.

## DDD 7 — Ouakam / Palais 2

### PassBi GTFS

- `route_id=DDD_07`, libellé `DDD_07_OUAKAM_PALAIS-02`.
- 298 trips : 138 en `direction_id=0`, 160 en `direction_id=1`.
- Deux séquences représentatives complètes de 36 arrêts :
  - `direction_id=0`, trip `DDD_07_PALAIS-02_LAV_1`, shape `DDD_07_PALAIS-02` : **Terminus Palais 2 → Terminus 7218 219**.
  - `direction_id=1`, trip `DDD_07_OUAKAM_LAV_1`, shape `DDD_07_OUAKAM` : **Terminus 7218 219 → Terminus Palais 2**.
- Le headsign est vide. « 7218 219 » n'est donc pas renommé en « Ouakam » dans les données.

### OSM et comparaison spatiale

Les deux relations sont rattachées au route_master OSM `7500597` (Ligne 7) :

| Relation OSM | from → to | Plateformes | Direction GTFS avec ordre spatial cohérent | ≤25 m | ≤50 m | ≤100 m | Inversions de rang |
|---:|---|---:|---|---:|---:|---:|---:|
| `6990669` | Terminus Palais → Terminus Ouakam | 31 | `direction_id=0` Palais → 7218 219 | 23/31 | 24/31 | 27/31 | 0 |
| `7500475` | Terminus Ouakam → Terminus Palais 1 | 34 | `direction_id=1` 7218 219 → Palais 2 | 24/34 | 27/34 | 30/34 | 0 |

Les extrémités de chaque relation sont très proches des extrémités GTFS dans le sens correspondant : relation `6990669`, environ 13,5 m et 7,2 m ; relation `7500475`, environ 7,2 m et 12,6 m. Dans le sens opposé, ces mêmes extrémités sont à plus de 10,9 km. La répartition spatiale et l'ordre sont donc très discriminants.

### Recoupement DDD publié

La page DDD publie **« LIGNE 7 : OUAKAM PALAIS 2 »**, dans l'ordre Ouakam → Palais 2, avec 21 jalons nommés. Cela concorde avec l'orientation de la relation OSM `7500475` et du trip PassBi `direction_id=1`. Le GTFS appelle toutefois le terminus de départ « Terminus 7218 219 » et OSM l'appelle « Terminus Ouakam » : la proximité des coordonnées est forte, mais l'alias commercial doit être documenté avant de fusionner les libellés.

**Décision DDD 7 :** deux `CANDIDATE_MATCH` directionnels solides (6990669 ↔ GTFS dir0 ; 7500475 ↔ GTFS dir1), avec forte corroboration géographique et ordinale. Ce n'est pas une validation des identifiants d'arrêt : les plateformes non nommées, les écarts >50 m et la différence « 7218 219 » / « Ouakam » restent à examiner. La séquence publiée DDD ne couvre qu'un seul ordre ; aucun retour publié n'est inventé.

## DDD 10 — Liberté 5 / Palais 2

### PassBi GTFS

- `route_id=DDD_10`, libellé `DDD_10_LIBERTE 5_PALAIS-02`.
- 185 trips : 86 en `direction_id=0`, 99 en `direction_id=1`.
- Deux séquences représentatives :
  - `direction_id=0`, trip `DDD_10_PALAIS-02_LAV_1`, shape `DDD_10_PALAIS-02` : 34 arrêts, **Terminus Palais 2 → Terminus Liberté 5**.
  - `direction_id=1`, trip `DDD_10_LIBERTE 5_LAV_1`, shape `DDD_10_LIBERTE 5` : 30 arrêts, **Terminus Liberté 5 → Terminus Palais 2**.
- Le headsign est vide ; les sens commerciaux sont établis ici par les terminus et les séquences natives, pas par l'étiquette numérique seule.

### OSM et comparaison spatiale

| Relation OSM | from → to | Plateformes | Direction GTFS avec ordre spatial cohérent | ≤25 m | ≤50 m | ≤100 m | Inversions de rang |
|---:|---|---:|---|---:|---:|---:|---:|
| `6990845` | Terminus Palais 1 → Terminus Liberté 5 | 30 | `direction_id=0` Palais 2 → Liberté 5 | 25/30 | 26/30 | 27/30 | 0 |
| `7488283` | Terminus Liberté 5 → Terminus Palais 1 | 25 | `direction_id=1` Liberté 5 → Palais 2 | 17/25 | 19/25 | 22/25 | 0 |

Les extrémités montrent cependant des écarts à conserver :
- Relation `6990845` face au GTFS dir0 : première extrémité à environ 13,5 m, dernière à 217,4 m.
- Relation `7488283` face au GTFS dir1 : première extrémité à environ 385,5 m, dernière à 12,6 m.

Les correspondances ordonnées sont globalement cohérentes, mais les écarts de terminus et les plateformes plus éloignées interdisent de conclure à une identité de tous les arrêts. Le fait que les deux relations aient zéro inversion dans le sens correspondant ne compense pas ces écarts.

### Recoupement DDD publié

La page DDD publie **« LIGNE 10 : LIBERTÉ 5 PALAIS 2 »**, dans l'ordre Liberté 5 (Dieuppeul) → Palais 2, avec 29 jalons nommés. Cela correspond à l'ordre de la relation OSM `7488283` et du trip PassBi `direction_id=1`. La relation OSM utilise néanmoins « Palais 1 » comme terminus, alors que le GTFS et la page publiée indiquent « Palais 2 ». La séquence GTFS comporte 30 arrêts dans ce sens, contre 29 jalons publiés ; aucune égalité rang par rang n'est présumée.

**Décision DDD 10 :** deux `CANDIDATE_MATCH` directionnels (6990845 ↔ GTFS dir0 ; 7488283 ↔ GTFS dir1), avec ordre spatial monotone et proximité généralement bonne. Les terminus « Palais 1 » / « Palais 2 », les écarts 217 m et 386 m aux extrémités et les plateformes éloignées empêchent une certification complète. Aucun arrêt n'est fusionné.

## Décisions communes

- Les deux directions natives PassBi sont préservées, sans renumérotation ni inversion des `stop_times` ou des shapes.
- Les relations OSM restent `OSM_RELATION_CANDIDATE_ONLY` / `REVIEW_ONLY`.
- Les libellés « Palais », « Palais 1 », « Palais 2 », « Terminus 7218 219 » et « Ouakam » restent distincts dans les sources tant que l'identité fonctionnelle n'est pas attestée.
- La séquence DDD publiée constitue un seul ordre documentaire par ligne ; aucun ordre retour n'est fabriqué.
- Aucun rapprochement n'est déclaré `CONFIRMED_MATCH` au niveau arrêt ; aucun tracé n'est promu `REVIEWED_GTFS_SHAPE` ni injecté dans le calculateur.
- Aucune source GTFS, base active, secret, snapshot public ou déploiement n'a été modifié.

## Suite

1. Revue humaine ciblée des terminus et des plateformes OSM les plus éloignées, en priorité DDD 10 (Liberté 5 et Palais 1/2), puis DDD 7 (alias 7218 219 / Ouakam).
2. Continuer le lot DDD 1 sur les lignes 1, 2, 4, 5, 6, 8 et 11 ; les lignes 7, 9 et 10 ont maintenant un audit directionnel dédié mais restent en revue.
3. Étendre ensuite la même méthode aux lignes du lot DDD 2, sans importer les candidats OSM comme données opérationnelles.
