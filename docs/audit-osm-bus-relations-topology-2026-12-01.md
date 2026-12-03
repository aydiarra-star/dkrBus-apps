# Audit des relations OSM de bus à Dakar — 1er décembre 2026

## Périmètre et provenance

Audit en lecture seule de l'artefact CI `dakar-bus-route-relations.json`, extrait le 1er décembre 2026 à 14:20:17 UTC depuis le PBF Geofabrik Sénégal–Gambie.

- Source : https://download.geofabrik.de/africa/senegal-and-gambia-latest.osm.pbf
- SHA-256 du PBF : `e03f469bf69e09cc5649df66e7d8b11b98f558cd46cae4b704f1969107a19807`
- Attribution : © OpenStreetMap contributors, ODbL 1.0.
- SHA-256 de l'extrait des dix secteurs : `8852f770e22619f48c855b1bc00072c60f0dce0c8a43667a1f8a8747105474b9`

L'extracteur conserve les membres, leur ordre, les rôles et les géométries séparément. Le contrôle topologique ne recolle pas les voies et ne certifie ni l'exploitation, ni le sens commercial.

## Résultats de l'extraction

| Mesure | Résultat |
|---|---:|
| Relations `route=bus` | 25 |
| Relations `route_master=bus` | 5 |
| Relations avec membres d'arrêt | 18 |
| Relations avec membres de voies | 26 |
| Relations marquées comme candidates de chemin simple par la seule topologie | 10 |
| Relations attribuées à DDD | 19 |
| Relations attribuées à AFTU | 1 |
| Relations attribuées à TATA | 1 |

Les 10 candidates topologiques ne sont pas 10 lignes validées : ce compteur inclut des relations sans opérateur ni arrêts, ainsi que des données OSM incohérentes décrites ci-dessous.

## Anomalies importantes

### Deux relations APSRTC étrangères incorporent des voies de Dakar

Les relations OSM `10123245` et `10123246` portent respectivement les tags :

- `operator=APSRTC`, `from=Vijayawada`, `to=Hyderabad`, `via=Kothagudem` ;
- `operator=APSRTC`, `from=Hyderabad`, `to=Vijayawada`, `via=Kothagudem`.

Pourtant, leurs membres de voies incluent des géométries locales à Dakar, notamment l'avenue Seydina Limamoulaye et la VDN (coordonnées autour de 14,74 N / -17,49 à -17,46). Elles comptent respectivement 7 et 12 membres de voies et aucun membre d'arrêt.

C'est une incohérence d'association dans les données OSM : la simple présence d'une relation dans l'extrait géographique ne doit pas lui donner une identité de ligne dakaroise. Elles doivent être exclues de toute utilisation produit et rester signalées pour correction côté source OSM, sans retoucher les données sources dans ce chantier.

### Relation AFTU/TATA 40 sans arrêts

La relation `3982642` est étiquetée `network=Tata`, `operator=Aftu`, `ref=40`, `name=Ligne 40`. Elle contient 35 membres de voies et zéro membre d'arrêt. Elle est une trace de route OSM candidate, pas une séquence de desserte ni une preuve de sens ou de service actif. Ne pas la substituer aux séquences AFTU/TATA issues des sources d'exploitation.

### DDD 121 : plusieurs objets de granularité différente

- Relation `2792903` (`ref=121`, nom générique « Ligne 121 ») : 3 membres d'arrêt et 4 voies ; topologie simple candidate.
- Relation `6990794` (« 121 Hlm Grand Yoff - Leclerc ») : 27 arrêts et 48 voies, mais 2 composantes topologiques.
- Relation `6999013` (« 121 Leclerc - HLM Grand Medine ») : 7 arrêts et 18 voies, topologie simple candidate.

Ces objets ne sont pas interchangeables. Le fait qu'ils partagent `ref=121` ne prouve ni qu'ils couvrent le même service, ni qu'ils forment une paire de directions complète. Ne pas fusionner leurs arrêts ou géométries sans vérification de chaque membre et de la source opérationnelle.

### BRT B1

Les relations `19961937` et `19961993` décrivent les deux intitulés opposés de B1, chacune avec 50 membres d'arrêt et 60 membres de voies. Elles sont des candidates topologiques simples dans l'extrait, mais les sens et le service ne sont pas certifiés par ce seul contrôle de graphe. La relation maître `19961994` ne porte aucune voie ni aucun arrêt.

## Décision de traitement

- Tous les objets restent `OSM_RELATION_CANDIDATE_ONLY` / `REVIEW_ONLY`.
- Ne pas activer les 10 candidates topologiques dans le calculateur.
- Ne pas déduire une direction à partir de l'ordre des membres ou du nom.
- Ne pas utiliser les relations APSRTC étrangères, les objets sans identité de réseau, ni les relations sans arrêts comme des lignes voyageurs.
- Garder distincts les identifiants OSM, les IDs GTFS PassBi et les arrêts locaux.
- Aucune géométrie n'est recollée, aucun arrêt n'est supprimé ou déplacé, aucune séquence horaire n'est reconstruite.
- Aucun ZIP source n'est modifié ; aucune base active n'est écrite et aucun déploiement n'est effectué.

## Suite nécessaire

1. Revoir côté OSM les deux relations APSRTC et leurs membres de voies locaux, sans les intégrer au produit.
2. Pour AFTU/TATA 40, obtenir une séquence d'arrêts et un sens confirmés par une source d'exploitation indépendante.
3. Pour DDD 121, comparer individuellement les membres et les arrêts avec la séquence DDD publiée et le GTFS PassBi ; documenter les écarts avant toute qualification.
4. Faire valider les relations BRT par comparaison à la séquence officielle des stations et à la géométrie d'exploitation.
5. Conserver la séparation entre candidats OSM, données horaires programmées PassBi et éventuelles observations terrain.
