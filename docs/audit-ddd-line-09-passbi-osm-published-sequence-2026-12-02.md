# DDD 9 — recoupement séquentiel PassBi / OSM / séquence publiée

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Objet

Vérifier si les deux relations OSM candidates de la ligne 9 se répartissent dans les deux sens GTFS de `DDD_09`, puis comparer les terminus et l'ordre à l'unique séquence publiée par Dakar Dem Dikk. Cet audit ne certifie ni l'exploitation actuelle, ni l'identité de chaque arrêt, ni les horaires, ni la géométrie à publier.

## Sources et empreintes

- PassBi, dépôt source épinglé `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- URL GTFS source : `https://raw.githubusercontent.com/impactsolutionsas/passbi_core/7a2b99824699cb10daf69852c8fbecb746200d77/gtfs_folder/gtfs_Dem_Dikk.zip`.
- Dataset staging : `dakar-dem-dikk-passbi-7a2b998-ddd-8f8d370c7505`.
- Feed dérivé `feed.zip` SHA-256 déclaré au manifeste : `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`.
- Archive source `source.zip` conservée dans l'artefact staging, SHA-256 recalculé : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Artefact staging `passbi-staged-candidates`, ID `15571227784`, SHA-256 ZIP téléchargé : `a5235fe1d127c4bf9d936f7f57ce21a09118f8ff4f600cc6ec904b9d1513c507`.
- OSM : artefact `dakar-bus-route-relations`, ID `15572810426`; PBF Geofabrik Sénégal–Gambie SHA-256 source : `6cd20ca07b712b8f9e9763e554ea6dc0deb9cc77cfe7351ee3f0c56113d8be29`; JSON de l'artefact SHA-256 : `63efe74996abf1f1b0a8c79b11ec77497db06e670e383bac068547c17f65d23e`.
- Séquence publiée : artefact `ddd-official-published-route-candidates`, ID `15572221720`; JSON SHA-256 : `6b3c853877ebb2552bc3c2a946fb76681db24c59c19913e45fd542b7c9c5e880`; page DDD `https://demdikk.sn/reseau-urbain-dakar/`, récupérée le 13 novembre 2026.

Le manifeste PassBi indique `validity_status=STALE` (fenêtre source du 1er janvier 2022 au 31 décembre 2023), `effective_validity_status=CURRENT`, `calendar_mode=ROLLING`, `service_status=ACTIVE`, avec confiance 0,5 déclarée par l'importateur et non vérifiée indépendamment. Ces champs relèvent du contrat produit ACTIVE/ROLLING ; ils ne sont pas une preuve indépendante de service en cours. Les départs issus de ce feed restent des horaires programmés.

## Contrôle GTFS DDD_09

- `route_id=DDD_09`, code court `D9P0`, libellé `DDD_09_LIBERTE-06_PALAIS-02`.
- 237 trips au total : 120 avec `direction_id=0`, 117 avec `direction_id=1`.
- 7 818 lignes `stop_times`, réparties sur les 237 trips.
- Aucun trip de cette route n'a été écarté du contrôle de séquence.
- Le `trip_headsign` est vide ; les valeurs 0/1 ne sont pas converties en « aller » / « retour ».

Un trip complet représentatif a été extrait dans chaque direction :
- `direction_id=0`, trip `DDD_09_PALAIS-02_LAV_1`, shape `DDD_09_PALAIS-02` : 32 arrêts, de **Terminus Palais 2** à **Terminus 9 Liberté 6**, 05:50:00–06:30:58.
- `direction_id=1`, trip `DDD_09_LIBERTE-06_LAV_1`, shape `DDD_09_LIBERTE-06` : 34 arrêts, de **Terminus 9 Liberté 6** à **Terminus Palais 2**, 05:50:00–06:25:20.

Les deux séquences ont été extraites directement de `source.zip` et recoupées avec le feed dérivé. Les distances `shape_dist_traveled` progressent dans les deux exemples. Cette vérification structurelle n'atteste pas que ces courses circulent actuellement.

## Correspondance des relations OSM candidates

| Relation | Tags from → to | Membres d'arrêt | Direction GTFS la plus cohérente | Plateformes à ≤25 m du stop GTFS le plus proche | À ≤50 m | Ordre des plus proches voisins |
|---:|---|---:|---|---:|---:|---|
| `6996431` | Palais 1 → Liberté 6 | 32 | `direction_id=0` (Palais 2 → Liberté 6) | 21/32 | 22/32 | 1 inversion locale |
| `7487218` | Liberté 6 → Palais 1 | 29 | `direction_id=1` (Liberté 6 → Palais 2) | 20/29 | 24/29 | aucune inversion |

Le calcul spatial associe indépendamment chaque plateforme OSM au stop GTFS le plus proche de la séquence représentative du sens considéré (distance haversine). Ce n'est **pas** un appariement bijectif : plusieurs plateformes peuvent pointer vers le même stop GTFS et une proximité ne démontre pas l'identité des deux objets. Le contrôle de monotonie sert uniquement à repérer une incohérence d'ordre.

Détails :
- Pour `6996431`, l'ordre général et les terminus concordent avec le sens Palais 2 → Liberté 6. Une inversion locale apparaît entre les membres OSM 25 et 26 : leurs stops GTFS les plus proches sont respectivement aux rangs 27 puis 26, à environ 329,6 m et 146,1 m. Ce segment doit rester non résolu ; aucune permutation automatique n'est justifiée.
- Pour `7487218`, l'ordre des plus proches voisins est monotone sur les 29 plateformes. 24/29 plateformes sont à 50 m ou moins d'un stop GTFS du sens Liberté 6 → Palais 2 ; cinq plateformes restent au-delà de 50 m. Plusieurs plateformes OSM n'ont pas de nom, et le premier membre OSM est plus proche d'un arrêt intermédiaire GTFS que du terminus GTFS. L'ordre global concorde, mais les correspondances individuelles restent candidates.

Les terminus des relations OSM utilisent « Palais 1 » alors que la séquence GTFS et la séquence publiée utilisent « Palais 2 ». Cette variante de libellé doit être conservée comme divergence de source, pas corrigée silencieusement.

## Recoupement avec la séquence DDD publiée

La page DDD présente une seule séquence, intitulée **« LIGNE 9 : LIBERTÉ 6 PALAIS 2 »**, dans l'ordre Liberté 6 → Palais 2. Ses extrémités concordent avec le trip PassBi `direction_id=1` et avec les tags de la relation OSM `7487218`.

La séquence publiée contient 24 jalons nommés. Elle n'établit pas de deuxième séquence publiée, ne fournit pas d'identifiants d'arrêt, et ne certifie pas l'inversion de son ordre. Le sens Palais 2 → Liberté 6 est donc corroboré par le GTFS et la relation OSM candidate, mais pas par une deuxième séquence DDD publiée.

## Décision de rapprochement

- `DDD_09` : les deux groupes de trips et leurs séquences natives sont conservés.
- `direction_id=1` ↔ relation OSM `7487218` : `CANDIDATE_MATCH`, corroboration forte d'ordre et de terminus, correspondances d'arrêts non certifiées.
- `direction_id=0` ↔ relation OSM `6996431` : `CANDIDATE_MATCH`, corroboration générale, inversion locale et écarts spatiaux à résoudre.
- Séquence DDD publiée : référence documentaire pour Liberté 6 → Palais 2 seulement ; aucune séquence retour n'est fabriquée.
- Les libellés « Palais 1 » / « Palais 2 » restent en divergence visible.
- Aucune fusion d'arrêts, correction de stop_sequence, inversion de shape, création de pattern, ni promotion en `REVIEWED_GTFS_SHAPE`.
- Les deux relations OSM restent `REVIEW_ONLY`. Aucun tracé n'est ajouté au calculateur d'itinéraires.

## Reproductibilité et limites

L'analyse a été réalisée en lecture seule sur les ZIP d'artefacts CI téléchargés. Les archives PassBi sources n'ont pas été modifiées. Les distances sont calculées entre coordonnées de plateformes OSM et coordonnées de stops GTFS ; les seuils 25 m et 50 m sont des filtres de revue, pas des critères automatiques d'identité. Le nombre de plateformes proches n'est donc pas un nombre d'arrêts officiellement rapprochés.

Aucune base active, aucun secret, snapshot public, déploiement ou service de production n'a été modifié.
