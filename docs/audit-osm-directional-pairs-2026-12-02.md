# Audit des paires directionnelles OSM et des ambiguïtés — 2 décembre 2026

## Périmètre et provenance

Analyse en lecture seule de l'artefact `dakar-osm-route-candidates` et de son fichier `dakar-osm-directional-pairs.json`, produits par le workflow « Audit Dakar OSM bus routes (read only) » sur le commit `adb998cfc5e1dcbd7478767fe16628e72624c198`.

- Artefact GitHub Actions : `dakar-osm-route-candidates`, ID `15517275498`, SHA-256 de l'archive `033bb34abd4c55bfea74ac441cf5395eb0434a9b3dd99364b50f00e663b71c2b`.
- `dakar-osm-directional-pairs.json` : SHA-256 `65ce93d8a652368445db7956e53b2d0daf98b0fa90e6b366bf36e0a9efad4de4`.
- `dakar-osm-route-candidates.json` : SHA-256 `da2e812f7fa129a700af005fef9ba272e18affed679e424f9071ced49a8440bb`.
- Crosswalk AFTU/TATA–OSM : artefact `aftu-tata-osm-stop-crosswalk`, ID `15517025825`, SHA-256 de l'archive `60e38f98128dbe9ba7bec19bbf130a941fb3334d839fbf75a30ee29d80332049`.

Ces objets OSM sont des candidats cartographiques communautaires, pas des preuves d'exploitation actuelle. Aucun horaire ni fréquence n'est inféré.

## Synthèse de l'extraction

- 7 198 éléments OSM inspectés ; 25 relations `route=bus`, 2 relations `route_master`.
- 23 relations classées candidates dans l'emprise de Dakar ; 2 relations en conflit de périmètre.
- 18 relations ont des membres d'arrêt ordonnés ; 522 membres d'arrêt au total ; 7 relations n'ont aucun membre d'arrêt.
- 5 paires directionnelles candidates : 4 par extrémités inversées et 1 par route_master partagé.
- 13 relations restent non appariées.

Une requête Overpass a rencontré une erreur HTTP 502 (serveur saturé). Le workflow a néanmoins utilisé le PBF disponible ; cette erreur de service ne constitue pas une preuve d'absence d'objets.

## Paires directionnelles candidates

| Référence | Relation A → B | Membres d'arrêt A/B | Indice observé | Limite principale |
|---|---|---:|---|---|
| 4 | 6990830 ↔ 7203970 | 34 / 32 | Extrémités inversées ; 2 noms distincts communs ; Jaccard 0,154 | Faible recouvrement nominatif ; séquences non validées |
| 9 | 6996431 ↔ 7487218 | 32 / 29 | Extrémités inversées ; 6 noms communs ; Jaccard 0,500 | Correspondance partielle des noms seulement |
| 10 | 6990845 ↔ 7488283 | 30 / 25 | Extrémités inversées ; 3 identifiants de membres communs ; 1 nom commun ; Jaccard 0,167 | Faible recouvrement nominatif |
| B1 | 19961937 ↔ 19961993 | 50 / 50 | 25 paires stop/platform par relation ; 24 noms distincts communs ; Jaccard 1,000 ; ordre des 24 noms distincts exactement inversé | `sameOperator=false` ; relation OSM seule ne certifie pas l'opérateur ni l'exploitation |
| 7 | 6990669 ↔ 7500475 | 31 / 34 | Route_master commun 7500597 ; 6 noms communs ; Jaccard 0,353 | Extrémités textuelles non inversées strictement ; variantes « Quakam/Ouakam » et terminus à examiner |

### B1 : forte cohérence de séquence, mais pas de certification

Après compression des membres stop/platform consécutifs de même nom, la relation 19961937 donne 24 noms distincts de « Préfecture de Guédiawaye » à « Petersen ». La relation 19961993 donne exactement ces 24 noms dans l'ordre inverse, de « Petersen » à « Préfecture de Guédiawaye ». Les 25 couples stop/platform par relation sont conservés dans les données brutes ; ils ne sont pas supprimés de la source.

C'est un indice topologique fort que ces deux relations décrivent des parcours opposés du B1. Toutefois, l'extraction indique `sameOperator=false` et les relations ne portent pas un opérateur explicite commun. Elles restent donc `REVIEW_ONLY` : aucune direction d'exploitation, fréquence, horaire ou identité d'opérateur n'est certifiée par cet audit.

### Lignes 4, 9 et 10

Les extrémités OSM sont inversées pour chacune de ces paires, mais le recouvrement nominatif varie fortement. La ligne 9 présente le recouvrement le plus net (6 noms distincts communs sur 10 et 8). Les lignes 4 et 10 ont des recouvrements faibles. Ne pas traiter les seules extrémités inversées comme preuve que les séquences d'arrêt sont complètes ou actuelles.

### Ligne 7

Les relations 6990669 et 7500475 sont liées au même route_master 7500597. Leurs libellés utilisent « Quakam » et « Ouakam » et les terminus sont formulés différemment. Le rapprochement est fondé sur le route_master partagé, pas sur une inversion stricte des extrémités. Conserver comme candidat à examiner, sans corriger les noms automatiquement.

## Relations non appariées et anomalies

| Relation | Référence | Diagnostic | Décision |
|---:|:---:|---|---|
| 2792903 | 121 | 3 membres d'arrêt, aucun nommé ; métadonnées `from/to` absentes | Ne pas apparier aux autres relations 121 |
| 6990794 | 121 | 27 membres, 7 nommés ; pas d'extrémités inversées ni de route_master partagé | Conserver séparément |
| 6999013 | 121 | 7 membres, 1 nommé ; pas d'extrémités inversées ni de route_master partagé | Conserver séparément |
| 3982642 | 40 | `operator=Aftu`, `network=Tata`, mais zéro membre d'arrêt et aucun `from/to` | Trace OSM uniquement, pas de séquence AFTU/TATA |
| 7108131 | 23;5 | Deux références dans la même relation ; ambiguïté multi-référence | Ne pas attribuer à une seule ligne |
| 7499433 | `ref=6` | Nom commençant par « 7 Palais 1 → Parcelles-Assainies » ; un seul membre d'arrêt non nommé ; tag `fixme` signale un conflit de sens avec une voie à sens unique | Conflit de métadonnées ; aucune correction automatique |
| 7495137 | 8 | Zéro membre d'arrêt malgré `from=Aéroport de Dakar` et `to=Palais` | Ne pas construire de séquence |
| 7499475 | 18 | Aucun membre d'arrêt ; nom absent | Ne pas construire de séquence |
| 7495279 | 23 | 51 membres, 31 nommés ; pas de paire inverse candidate | Conserver comme candidat isolé |
| 6951328 | 1 | 38 membres ; aucune paire inverse candidate dans l'extraction | Ne pas inventer le retour |

Les relations 10123245 et 10123246 portent `operator=APSRTC`, avec des extrémités Vijayawada/Hyderabad. L'extracteur les classe `SCOPE_CONFLICT` malgré une géométrie locale présente dans le PBF. Elles ne sont pas des services de Dakar et doivent être exclues du produit. Aucun changement de données OSM n'est effectué ici.

Deux autres objets candidats sans référence ou métadonnées suffisantes (3853555 et 14222002) restent non qualifiés.

## Crosswalk AFTU/TATA–OSM : vérification du dernier artefact

Le dernier artefact du commit audité confirme : 1 404 noms uniques AFTU/TATA ; 0 candidat OSM explicitement attribuable AFTU/TATA par nom exact ; 15 références vers des objets d'autres réseaux ; 11 groupes multi-objets dans une même zone ; 13 groupes multi-localisations ; 1 362 noms sans correspondance exacte ; 3 libellés génériques ; 458 objets d'arrêt OSM nommés dans l'emprise.

Le nombre de 458 est celui du résumé JSON de cet artefact précis. Il ne faut pas le remplacer par le décompte d'une extraction précédente. Les références DDD/BRT identiques ne sont pas requalifiées en arrêts AFTU/TATA.

## Décisions de sécurité des données

- Toutes les relations restent `OSM_RELATION_CANDIDATE_ONLY` / `REVIEW_ONLY`.
- Aucune relation n'est fusionnée, réassignée ou utilisée pour écraser les données opérateur.
- Aucun sens, horaire, fréquence, arrêt manquant ou itinéraire retour n'est inventé.
- Les 25 paires stop/platform par direction du B1 restent préservées comme membres OSM distincts ; leur compression n'est utilisée que pour comparer les noms dans cet audit.
- Les 121 restent trois relations distinctes ; la relation 40 reste sans séquence d'arrêts exploitable.
- Aucune écriture en base active, aucun changement de ZIP source, aucune activation de donnée, aucune fusion de PR ni aucun déploiement.

## Suite de travail

1. Prioriser la validation indépendante du B1 (arrêts et opérateur), car c'est la paire ayant la cohérence de séquence nominative la plus forte.
2. Vérifier les paires 9, 4 et 10 contre des séquences DDD officielles datées, en commençant par la ligne 9.
3. Résoudre le conflit de tags de la relation 7499433 à la source OSM via revue contributive, sans le corriger dans le routage.
4. Demander des listes AFTU/TATA datées, coordonnées et dans les deux sens ; ne pas exploiter la relation 40 comme substitut.
5. Conserver les relations 121 et les références multi-lignes hors de toute fusion automatique.

## Références

- Workflow CI : run `46699743981` ; workflow OSM : run `46699743961` ; tous deux terminés avec succès sur le SHA `adb998cfc5e1dcbd7478767fe16628e72624c198`.
- Crosswalk AFTU/TATA–OSM : artefact `15517025825`, fichier `osm-stop-crosswalk.json` SHA-256 `db8a6496b34a762a7676a4226af10236372699f791f2d78dcf7e2132afde51ba`.
- Source : © OpenStreetMap contributors, ODbL 1.0.

## Contrôle de stabilité des objets OSM épinglés dans l'inventaire

L'artefact `dakar-bus-occurrence-review` du même workflow (ID `15516803551`) a également été inspecté. Son fichier `occurrences.json` porte le statut `REVIEW_ONLY`, utilise le même extrait PBF Geofabrik (`e03f469bf69e09cc5649df66e7d8b11b98f558cd46cae4b704f1969107a19807`) et présente :

- 35 sections de comparaison documentées (AFTU, TATA et DDD) ;
- 35/35 sections avec le contrôle `pinned-objects-match` ;
- aucune anomalie de membres épinglés dans les catégories nodes, ways et relations (`memberDrift` vide) ;
- 12 autres identifiants de relations conservés séparément de l'inventaire principal.

Ce contrôle confirme la stabilité des identifiants OSM épinglés dans ces sections par rapport au PBF utilisé pour l'audit. Il ne valide ni le tracé complet, ni l'identité des arrêts, ni l'exploitation actuelle, ni la direction commerciale. Les résultats restent `REVIEW_ONLY`.

SHA-256 de `occurrences.json` : `46213221df8bd9bbe530b28344d3d297bd99d4bf8d8ae873ce23ca9f1f59a620` ; SHA-256 de l'archive `dakar-bus-occurrence-review` : `c66f1f05a05f006c15bf63c804e4b09bdc4670fe4554a8ac4667b614dce9301e`.


## Recontrôle de stabilité sur le commit `391eb307052b3d91c411525122bb307c663987da` — 2 décembre 2026

Le workflow OSM en lecture seule a été relancé sur le dernier SHA de la PR #286 (run `46812260078`, terminé avec succès). Les nouveaux artefacts ont été téléchargés et leurs empreintes recalculées localement :

- `dakar-osm-route-candidates`, artefact ID `15571157529`, archive SHA-256 `e788846ea489fa15049277c1f94304e86dacbd9e5999f1c9cd19595edc6755dd`.
- `dakar-osm-route-candidates.json`, SHA-256 `985639ad3359a28aadfadc59c8e8c29381de194dfc4c860ae7bc862d28a6afe2`.
- `dakar-osm-directional-pairs.json`, SHA-256 `5b80f4b1f227e15265e36a14889d2f15959ec4dc62cc1fcf39c18e0083b0da19`.
- Crosswalk `aftu-tata-osm-stop-crosswalk`, artefact ID `15570309378`, archive SHA-256 `3ef27235dc133bc7c5925c878ded9631dd5965a3bec91c6ce36237aff68af2f2`.
- `osm-stop-crosswalk.json`, SHA-256 `958a8f7d17aa5a5076fd6e760aa28c4883a988812bcc277c75f2767f1a38c8ac`.

### Résultat de la comparaison avec l'extraction précédente

La comparaison du nouvel artefact directionnel avec celui de l'artefact ID `15517275498` confirme que les cinq paires candidates conservent exactement les mêmes identifiants de relations :

- Ligne 4 : `6990830 ↔ 7203970`.
- Ligne 9 : `6996431 ↔ 7487218`.
- Ligne 10 : `6990845 ↔ 7488283`.
- B1 : `19961937 ↔ 19961993`.
- Ligne 7 : `6990669 ↔ 7500475`.

Les compteurs restent identiques : 23 relations candidates dans le périmètre, 5 paires candidates, 4 paires aux extrémités inversées, 1 paire liée par route_master, 50 candidats stop/platform sur les deux sens et 13 relations non appariées. Les avertissements de l'extracteur restent explicites : une paire est un candidat, le recouvrement des noms n'est pas une preuve d'identité physique, et aucune direction, fréquence ou desserte n'est inventée.

La nouvelle extraction confirme également les opérateurs explicitement renseignés dans les relations : les paires 4, 9, 10 et 7 portent toutes `Dakar Dem Dikk` des deux côtés (`sameOperator=true`). Pour B1, les deux relations conservent `operator=null` et `network=SunuBRT`, donc `sameOperator=false`. Cette précision améliore la qualification des candidats DDD, mais ne certifie toujours ni leur exploitation actuelle, ni leur séquence complète, ni leur horaire.

### Crosswalk AFTU/TATA actualisé

Le résumé du nouveau fichier `osm-stop-crosswalk.json` confirme sans évolution :
- 1 404 noms uniques et 5 311 occurrences ;
- 72 lignes sources AFTU officielles détaillées et 62 lignes TATA ;
- 458 objets d'arrêt OSM nommés dans l'emprise ;
- 0 candidat OSM explicitement attribuable à AFTU/TATA ;
- 15 références inter-réseaux, 11 groupes multi-objets dans une zone, 13 groupes multi-localisations, 1 362 sans correspondance exacte et 3 libellés génériques.

Le contrôle confirme donc la stabilité de l'inventaire et des diagnostics entre les deux extractions. Il ne fait apparaître aucune nouvelle correspondance AFTU/TATA exploitable. Les relations OSM DDD/BRT ne sont pas réaffectées à AFTU/TATA sur la seule base d'un nom ou d'une proximité.

### Décision après recontrôle

Aucune paire ne passe automatiquement au statut opérationnel. Les lignes DDD 4, 9, 10 et 7 peuvent être priorisées pour une validation indépendante de séquence et de date ; B1 reste à valider avec une source opérateur distincte. Le crosswalk AFTU/TATA reste sans attribution OSM explicite. Tous les candidats demeurent `REVIEW_ONLY`.

La CI Dakar Bus sur ce SHA est terminée avec succès (run PR `46812260239` et run push `46812255568`). L'audit OSM en lecture seule est également réussi. Aucun ZIP source n'a été modifié, aucune donnée activée, aucune écriture en base active, aucune fusion de PR et aucun déploiement.
