# Audit DDD PassBi — lot 3 : lignes 111, 121, 208, 210, 213, 217, 218, 219, 220, 221

Date : 1 décembre 2026  
Feed : PassBi DDD, commit source `7a2b99824699cb10daf69852c8fbecb746200d77`  
Archive dérivée : SHA-256 `8f8d370c75054b3495666945aa6bfd0742cc930d4c5dcbdf20de62580cccffea`

## Méthode et limites

Comptages recalculés depuis `routes.txt`, `trips.txt`, `stop_times.txt` et `stops.txt`. `direction_id` reste une valeur GTFS brute, jamais un libellé Aller/Retour présumé. Les arrêts et terminus ci-dessous sont les premier/dernier arrêts GTFS les plus fréquents des trips, pas des identités terrain certifiées. Les dates originales (2022-01-01 au 2023-12-31) sont préservées malgré la règle produit `ACTIVE / ROLLING`. Les horaires sont programmés, non temps réel.

## Inventaire

| Route | Code | Trips | Stop times |
|---|---|---:|---:|
| DDD_111 | D111LY | 225 | 6 759 |
| DDD_121 | D121LS | 225 | 7 668 |
| DDD_208 | D208BR | 170 | 5 525 |
| DDD_210 | D210TM | 161 | 5 541 |
| DDD_213 | D213DR | 161 | 7 728 |
| DDD_217 | D217OT | 188 | 11 844 |
| DDD_218 | D218AT | 153 | 5 268 |
| DDD_219 | D219DO | 188 | 11 183 |
| DDD_220 | D220DR | 156 | 5 768 |
| DDD_221 | D221AG | 159 | 8 579 |
| **Total** | | **1 786** | **75 863** |

## Séquences directionnelles GTFS

| Route | direction_id | Trips | Arrêts distincts | Origine → terminus (stop_id) | Départ min. → arrivée max. |
|---|---:|---:|---:|---|---|
| 111 | 0 | 108 | 29 | D_140 Leclerc → D_999 Diamalaye | 06:00 → 22:22:16 |
| 111 | 1 | 117 | 31 | D_999 Diamalaye → D_140 Leclerc | 06:00 → 22:03:36 |
| 121 | 0 | 108 | 32 | D_140 Leclerc → D_1264 Terminus 121 | 06:00 → 22:10:59 |
| 121 | 1 | 117 | 36 | D_1264 Terminus 121 → D_140 Leclerc | 06:00 → 22:03:24 |
| 208 | 0 | 85 | 33 | D_961 Rufisque P15 → D_1265 Bayakh | 06:00 → 22:43:23 |
| 208 | 1 | 85 | 32 | D_1265 Bayakh → D_961 Rufisque P15 | 06:00 → 22:43:26 |
| 210 | 0 | 76 | 36 | D_1254 Baux Maraîchers → D_2000 Tivaouane Peulh | 05:30 → 22:42:03 |
| 210 | 1 | 85 | 33 | D_2000 Tivaouane Peulh → D_1254 Baux Maraîchers | 05:30 → 22:32:50 |
| 213 | 0 | 76 | 48 | D_713 Liberté 5 → D_1234 Gare Rufisque | 05:30 → 22:29:39 |
| 213 | 1 | 85 | 48 | D_1234 Gare Rufisque → D_713 Liberté 5 | 05:30 → 22:29:28 |
| 217 | 0 | 91 | 63 | D_23 Terminus 7218/219 → D_686 Poste Thiaroye | 05:30 → 22:55:06 |
| 217 | 1 | 97 | 63 | D_686 Poste Thiaroye → D_23 Terminus 7218/219 | 05:30 → 23:07:22 |
| 218 | 0 | 66 | 35 | D_23 Terminus 7218/219 → D_686 Poste Thiaroye | 05:30 → 21:14:07 |
| 218 | 1 | 87 | 34 | D_686 Poste Thiaroye → D_23 Terminus 7218/219 | 05:30 → 21:13:09 |
| 219 | 0 | 91 | 60 | D_23 Terminus 7218/219 → D_1056 Daroukhane | 05:30 → 22:24:20 |
| 219 | 1 | 97 | 59 | D_1056 Daroukhane → D_23 Terminus 7218/219 | 05:30 → 22:31:38 |
| 220 | 0 | 80 | 36 | D_960 Supérette → D_406 Mairie Guédiawaye | 06:00 → 21:52:12 |
| 220 | 1 | 76 | 38 | D_406 Mairie Guédiawaye → D_960 Supérette | 06:00 → 21:52:42 |
| 221 | 0 | 76 | 55 | D_39 Garage Ngor → D_1096 Gadaye | 05:30 → 22:02:18 |
| 221 | 1 | 83 | 53 | D_1096 Gadaye → D_39 Garage Ngor | 05:30 → 21:50:40 |

## Recoupement géospatial disponible

- **Ligne 121** : candidat ArcGIS `LIgne_121`, 31 arrêts, distance maximale au tracé 10,9 m. Comparaison de noms/ordre : 25 arrêts publiés contre 31 ArcGIS, sept ancres directes et une inverse, statut `FORWARD_ORDER_COMPATIBLE`. Cela ne certifie ni le sens commercial ni l’identité de chaque arrêt.
- **Lignes 217 et 218** : groupes ArcGIS exclus pour `STOP_GEOMETRY_REVIEW_REQUIRED`. Ne pas déduire une correspondance à partir du numéro, notamment entre DDD 218 et AFTU 218.
- **111, 208, 210, 213, 219, 220, 221** : pas de groupe ArcGIS exploitable dans cet artefact ; statut non évalué, pas preuve d’absence de service.

## Décisions conservatoires

Aucun crosswalk ni géométrie routable n'est créé. Les identifiants natifs et les séquences restent distincts des données OSM, ArcGIS, Moovit et des arrêts locaux. Les lignes 217/218 restent en revue géométrique. Les horaires ne sont pas promus dans le calculateur.

Le manifeste DDD du staging indique 53 routes, 9 196 trips, 314 029 stop_times, zéro erreur structurelle et 92 avertissements ; `production_ready=false`. L'intégrité structurelle ne prouve ni droits de réutilisation, ni accord opérateur, ni actualité du service.

Aucune donnée applicative, horaire existant, géométrie, crosswalk, base Supabase ou publication n'est modifiée par cet audit.

## Recoupement avec les informations voyageurs DDD

Consultation des pages publiques officielles DDD le 1 décembre 2026 :

- La page [Info voyageurs](https://demdikk.sn/info-voyageurs/) publie les lignes 208 (Bayakh–Rufisque), 213 (Rufisque–Dieuppeul), 217 (Thiaroye–Ouakam), 218 (Thiaroye–Aéroport LSS), 219 (Daroukhane–Ouakam), 220 (Rufisque–Guédiawaye) et 221 (Gadaye–Almadies). Elle publie également 121 comme SCAT URBAM–Leclerc.
- La page [Réseau urbain Dakar](https://demdikk.sn/reseau-urbain-dakar/) donne des listes d'arrêts pour 208, 213, 217, 218, 219, 220 et 221. Ces listes permettent un contrôle d'identité et de quelques ancres, mais pas de certifier la totalité des séquences GTFS.
- La ligne 111 n'apparaît pas dans la liste actuelle affichée sur la page Info voyageurs. Elle reste donc une route du feed PassBi historique, non confirmée par cette liste publique.
- La ligne 210 n'apparaît pas non plus dans cette liste officielle. Un répertoire tiers (TransitRun) donne « Tivaouane Peul – Baux Maraîchers », mais ce résultat ne constitue pas une confirmation opérateur.
- Pour 208, la page officielle énumère Gorom 01, Gorom 02, Bambilor, Noflaye, Sangalkam, Keur Ndiaye Lo et Rufisque. Le GTFS, lui, utilise Bayakh et Rufisque P15. Ne pas fusionner Bayakh avec Gorom ni Rufisque P15 avec un autre terminus sans preuve.
- Pour 213, l'ordre officiel publié part de Gare de Rufisque vers Dieuppeul. La séquence brute GTFS `direction_id=1` part de Gare de Rufisque et finit à Liberté 5, compatible au niveau des terminus commerciaux. Cela ne valide pas tous les arrêts intermédiaires.
- Pour 217 et 218, la liste détaillée affichée sur la page DDD contient une extension vers l'aéroport LSS alors que les intitulés de ligne diffèrent (Thiaroye–Ouakam pour 217, Thiaroye–Aéroport LSS pour 218). Les deux routes PassBi utilisent le même couple de stops D_23 « Terminus 7218/219 » et D_686 « Poste Thiaroye ». Ce couple ne suffit pas à identifier le terminus « 7218/219 » comme Ouakam ou Aéroport LSS.
- Pour 219, la page officielle indique Daroukhane–Ouakam ; le GTFS utilise Daroukhane et D_23 « Terminus 7218/219 ». La correspondance de ce dernier avec Ouakam reste non prouvée.
- Pour 220, la page officielle indique Rufisque–Guédiawaye, tandis que le `route_long_name` PassBi est Daroukhane–Rufisque et les extrémités GTFS sont « Supérette » et « Devant la mairie de Guédiawaye ». Conflit de libellés/terminus à conserver en revue.
- Pour 221, l'identité commerciale Gadaye–Almadies est publiée ; le GTFS présente Gadaye et « Rond-point Garage Ngor ». Compatibilité générale, mais pas de preuve que ce dernier arrêt soit exactement le terminus Almadies.

La carte publique Moovit de la ligne 121 indique une mise à jour au 14 novembre 2026 et expose un ordre d'arrêts ; elle est utilisée ici uniquement comme indice documentaire complémentaire, pas comme source d'accès authentifié ni comme validation opérateur : https://moovitapp.com/index/fr/transport_en_commun-map-121-Dakar-5996-1618037-18051508-1

## Décisions affinées après recoupement

- **121** : l'identité commerciale SCAT URBAM–Leclerc est corroborée par DDD ; le terminus GTFS D_1264 « Terminus 121 » n'est pas résolu en SCAT URBAM. Le candidat ArcGIS et les sept ancres ordonnées demeurent des indices de compatibilité seulement.
- **208, 213, 217, 218, 219, 220, 221** : identité de ligne publiée par DDD, mais conserver les divergences et réserves de terminus détaillées ci-dessus.
- **111, 210** : aucune confirmation dans la liste officielle DDD consultée ; conserver uniquement comme données archivées PassBi jusqu'à corroboration.
- **217/218** : les groupes ArcGIS exclus pour revue géométrique ne sont pas réintégrés sur la seule base des noms ou des numéros.

Les résultats officiels confirment certains noms de lignes, pas la fraîcheur des calendriers GTFS 2022–2023. Aucune géométrie, séquence d'arrêts ni horaire n'est certifié en production par ce recoupement.
