# Audit DDD — lot de 10 lignes (PassBi ACTIVE / ROLLING)

Date : 1 décembre 2026  
Dépôt : `aydiarra-star/dkrBus-apps`  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Base PassBi : ancien dépôt `aydiarra-star/dakar-bus`, audit du 28 septembre 2026 et quatre feeds archivés.

## Décision de traitement

Ce lot applique la décision confirmée par l'utilisateur : **PassBi est une base opérationnelle ACTIVE, avec calendrier ROLLING**. Les quatre feeds PassBi (DDD, AFTU, BRT, TER) doivent être intégrés au nouveau Dakar Bus et utilisés. Les dates GTFS d'origine restent inchangées et traçables ; le calendrier roulant est une règle de calcul applicative issue du contrat de l'ancien projet.

Les horaires calculés sont des horaires programmés dérivés de PassBi. Ils ne constituent pas une observation de passage, une position de véhicule ou un flux temps réel. Les données Moovit, OSM, ArcGIS et les données déjà présentes dans le nouveau dépôt servent à confirmer les identités, les sens, les arrêts et à signaler les écarts — jamais à supprimer les enregistrements PassBi.

## Lot 1 — 10 identifiants DDD PassBi

Les compteurs ci-dessous proviennent du rapport d'audit PassBi du 28 septembre 2026, qui a interrogé les assets générés depuis les ZIP GTFS bruts. `stops` désigne le nombre d'arrêts distincts référencés par les trajets dans la table d'audit, pas nécessairement le nombre d'arrêts publics de la ligne.

| Ligne commerciale candidate | route_id PassBi | Code court | Trips | Stops | Stop times | Premiers–derniers horaires du feed | État de calcul |
|---|---|---|---:|---:|---:|---|---|
| DDD 1 | `DDD_01` | D1LP | 208 | 83 | 8 825 | 05:50–22:55 | calculable |
| DDD 2 | `DDD_02` | D2DL | 172 | 102 | 8 902 | 05:30–22:52 | calculable |
| DDD 4 | `DDD_04` | D4DL | 156 | 71 | 5 691 | 06:00–22:23 | calculable |
| DDD 5 | `DDD_05` | D5GP | 216 | 71 | 7 905 | 05:30–22:29 | calculable |
| DDD 6 | `DDD_06` | D6CP | 163 | 108 | 8 986 | 05:45–22:51 | calculable |
| DDD 7 | `DDD_07` | D7OP | 298 | 70 | 10 728 | 05:45–22:01 | calculable |
| DDD 8 | `DDD_08` | D8PL | 202 | 95 | 9 803 | 06:00–22:26 | calculable |
| DDD 9 | `DDD_09` | D9P0 | 237 | 64 | 7 818 | 05:50–21:59 | calculable |
| DDD 10 | `DDD_10` | D10LP | 185 | 62 | 5 894 | 06:00–22:26 | calculable |
| DDD 11 | `DDD_11` | D11KL | 186 | 95 | 9 031 | 05:30–23:25 | calculable |

**Bilan de ce lot :** 10 lignes, 2 033 trips et 83 583 stop_times PassBi. Les 10 routes possèdent des courses et des horaires d'arrêts calculables dans le feed. Le total est un comptage de données, pas une mesure de fréquence réelle en 2026.

Dans le GTFS, `direction_id=0/1` est présent, mais `trip_headsign` est vide. Ces deux valeurs ne doivent donc pas être renommées automatiquement « aller » et « retour ». Le sens commercial doit être établi par la séquence ordonnée des arrêts, les extrémités, la géométrie et les sources croisées.

## État des preuves externes et règles de résolution

| Ligne | Preuves déjà documentées | Risque / point à traiter | Décision temporaire |
|---|---|---|---|
| DDD 1 | Séquence publiée DDD ; un sens OSM spatialement fort dans l'audit antérieur | Pas de fiche Moovit directionnelle vérifiée ; retour OSM non prouvé | Garder les deux directions GTFS distinctes ; retour en revue |
| DDD 2 | Référence DDD et OSM à examiner | Moovit 2A ne prouve pas l'identité DDD 2 | Ne pas convertir 2A en DDD 2 |
| DDD 4 | Référence DDD Liberté 5–Leclerc | La fiche Moovit « Liberté 5–Leclerc » retrouvée correspond à AFTU 4, pas à DDD 4 | Rejeter ce rapprochement comme preuve DDD |
| DDD 5 | Route PassBi Guédiawaye–Palais 1 | Identité et sens Moovit/OSM/ArcGIS à vérifier | Candidat PassBi, aucune fusion |
| DDD 6 | Route PassBi Cambérène–Palais 2 | Identité et sens Moovit/OSM/ArcGIS à vérifier | Candidat PassBi, aucune fusion |
| DDD 7 | Moovit 2 fiches directionnelles ; OSM 2 relations ; ArcGIS corridor corroboré ; séquence DDD publiée | Gare Palais et Palais 2 ne sont pas assimilés ; retour OSM de confiance plus faible | Rapprochement arrêt-à-arrêt prioritaire |
| DDD 8 | Route PassBi Aéroport LSS–Palais 2 ; séquence DDD à consulter | Terminus et parcours opposé à confirmer par les sources externes | Candidat PassBi, aucune fusion |
| DDD 9 | Moovit 2 fiches directionnelles ; OSM 2 relations ; ArcGIS corridor corroboré | Divergences de terminus et qualité spatiale différente entre sens | Rapprochement arrêt-à-arrêt prioritaire |
| DDD 10 | Moovit 2 fiches directionnelles ; OSM 2 relations ; ArcGIS corridor corroboré | Gare Palais et Palais 2 ne sont pas assimilés ; retour OSM plus faible | Rapprochement arrêt-à-arrêt prioritaire |
| DDD 11 | Route PassBi Keur Massar–Lat Dior ; référence DDD existante | Divergence documentée entre Lat Dior et Leclerc dans les sources | Conserver les variantes et comparer les séquences |

Les lignes 7, 9 et 10 réutilisent les audits existants du nouveau dépôt ; elles ne sont pas réputées validées simplement parce que quatre sources existent. La comparaison rang par rang reste nécessaire.

## Méthode d'audit accélérée par ligne

Pour chacune des dix lignes :

1. **PassBi GTFS** : extraire routes, trips, services, exceptions, shapes, stops et stop_times ; séparer les deux groupes de `direction_id` ; conserver les heures GTFS telles quelles, y compris les heures après minuit.
2. **DDD existant** : conserver le code commercial, les terminus, les séquences publiées et les cellules horaires déjà validées.
3. **Moovit** : vérifier les deux pages de ligne, les terminus, le nombre d'arrêts, l'ordre, les horaires et les variantes commerciales ; enregistrer l'URL et la date de vérification.
4. **OSM** : identifier les relations par opérateur/route, suivre l'ordre des membres et la géométrie dans chaque sens ; ne pas confondre proximité spatiale et identité d'arrêt.
5. **ArcGIS** : confronter les routes, les objets, les géométries, les points et les identifiants ; garder la couche et l'OBJECTID d'origine.
6. **Crosswalk** : classer chaque paire d'arrêts `CONFIRMED_MATCH`, `CANDIDATE_MATCH`, `CONFLICT` ou `NO_MATCH`, avec distance, nom, rang, sens et provenance.
7. **Décision** : ajouter les preuves confirmées sans écraser les données préexistantes ; les conflits restent visibles et les lignes non résolues restent exploitables sous identifiants PassBi natifs.

## Règles ACTIVE / ROLLING à porter dans le nouveau dépôt

Le manifeste opérationnel de l'ancien projet donne :
- `operational_status = ACTIVE`
- `calendar_mode = ROLLING`
- source `PassBi`, type `PUBLIC_GTFS`
- date source et date de vérification conservées
- dates GTFS `valid_from` et `valid_to` conservées dans les métadonnées.

Le nouveau dépôt doit reprendre cette règle au niveau de la couche PassBi, plutôt que rejeter les horaires au seul motif de la date de fin du calendrier. Le calcul roulant doit s'appuyer sur les motifs hebdomadaires et exceptions du manifeste, et être documenté/testé. Il ne faut pas réécrire les dates du GTFS brut ni présenter le statut ACTIVE comme preuve d'un service effectivement observé.

## Plan d'accélération

- Lot DDD 1 : lignes 1, 2, 4, 5, 6, 7, 8, 9, 10, 11 (ce document).
- Lot DDD 2 : lignes 12, 13, 15, 16, 18, 20, 23, 102, 103, 105.
- Lot DDD 3 : lignes 111, 121, 208, 210, 213, 217, 218, 219, 220, 221.
- Lot DDD 4 : lignes 223, 227, 228, 231, 232, 233, 234, 301, 305, 308.
- Lot DDD 5 : lignes 311, 315, 319, 323, 401, 402, 403, 404, 405, 501.
- Lot DDD 6 : lignes 502, 503, 504 et toute route restante du manifeste GTFS si l'inventaire exact révèle une ligne supplémentaire.
- Ensuite : même traitement AFTU par lots de 10 à 30, puis contrôle BRT et TER ; les réseaux restent séparés.

## État du lot

- Inventaire PassBi et compteurs des dix routes : documentés à partir de l'audit PassBi existant.
- Présence de deux valeurs directionnelles GTFS : confirmée ; étiquettes commerciales aller/retour : à vérifier.
- Audit complet arrêt-à-arrêt des dix lignes : à poursuivre ; aucune fausse validation déclarée.
- Import des assets PassBi dans le nouveau dépôt : pas encore effectué dans ce lot.
- Données déjà présentes dans le nouveau dépôt : préservées.
- CETUD : aucune sollicitation, aucun accès requis.
