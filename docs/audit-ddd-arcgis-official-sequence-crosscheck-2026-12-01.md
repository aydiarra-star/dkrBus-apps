# Audit de rapprochement des séquences DDD officielles et des candidats ArcGIS — 2026-12-01

## Objet et limites

Ce rapport compare les séquences d'arrêts publiées sur la page officielle du réseau urbain Dakar Dem Dikk aux séquences candidates extraites des couches ArcGIS. Il s'agit d'un contrôle documentaire et géométrique en lecture seule.

**Ce rapprochement ne certifie aucune direction commerciale, aucun sens aller/retour, aucune desserte actuelle, aucun horaire ni aucune correspondance d'identifiants d'arrêts.** Une compatibilité d'ordre indique seulement que plusieurs noms d'arrêts se retrouvent dans un ordre globalement compatible. Elle ne permet pas de publier la séquence ArcGIS dans le calculateur voyageurs.

## Sources et dates

- Séquences publiées DDD : https://demdikk.sn/reseau-urbain-dakar/
- Index voyageurs DDD : https://demdikk.sn/info-voyageurs/
- Couche ArcGIS DDD : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Dem_dikk_mise_a_jour/FeatureServer
- Date de récupération de la transcription officielle : 2026-11-13.
- Dernière édition des points d'arrêts ArcGIS : 2024-09-24T12:00:06.687Z.
- Dernière édition des géométries de lignes ArcGIS : 2019-01-11T16:17:22.796Z.
- Artefacts analysés : `ddd-official-published-route-candidates` et `ddd-arcgis-ordered-candidate-sequences`, produits par le workflow d'audit du 2026-12-01.

La transcription officielle contient 40 sections brutes, ramenées à 39 séquences uniques (une section dupliquée écartée). Les 39 séquences ont au moins deux arrêts publiés. Le rapprochement automatisé couvre 18 lignes seulement, là où un candidat ArcGIS admissible existe.

## Résultat global

| Indicateur | Résultat |
|---|---:|
| Séquences officielles uniques | 39 |
| Lignes comparées | 18 |
| Ordre global compatible dans le sens publié | 14 |
| Ordre non résolu | 4 |
| Compatibilité démontrée dans le sens inverse | 0 |
| Direction commerciale certifiée | **Aucune** |
| Candidats ArcGIS retenus | 18 lignes / 593 arrêts |
| Groupes ArcGIS exclus de l'ordonnancement | 6 |

Les 14 lignes avec compatibilité d'ordre sont : 1, 4, 6, 7, 8, 9, 10, 12, 16B, 18, 23, 121, 227 et 232.

Les quatre lignes non résolues sont : 2, 5, 11 et 16A. Le faible nombre d'ancrages communs ne permet pas de conclure à une séquence équivalente.

## Détail du rapprochement

Les scores et nombres d'ancrages ci-dessous sont ceux du comparateur automatisé. Ils sont des indicateurs de rapprochement de noms et d'ordre, pas des probabilités ni des scores de confiance opérationnelle.

| Ligne | Arrêts officiels | Arrêts ArcGIS | Ancrages ordre publié | Ancrages ordre inverse | Résultat |
|---|---:|---:|---:|---:|---|
| 1 | 22 | 44 | 8 | 2 | Compatible ordre publié |
| 2 | 35 | 32 | 2 | 1 | Non résolu |
| 4 | 26 | 29 | 4 | 1 | Compatible ordre publié |
| 5 | 15 | 18 | 2 | 1 | Non résolu |
| 6 | 25 | 60 | 10 | 1 | Compatible ordre publié |
| 7 | 21 | 33 | 5 | 2 | Compatible ordre publié |
| 8 | 28 | 49 | 3 | 2 | Compatible ordre publié |
| 9 | 24 | 36 | 5 | 1 | Compatible ordre publié |
| 10 | 29 | 26 | 7 | 1 | Compatible ordre publié |
| 11 | 16 | 23 | 2 | 1 | Non résolu |
| 12 | 20 | 40 | 5 | 1 | Compatible ordre publié |
| 16A | 19 | 13 | 2 | 1 | Non résolu |
| 16B | 27 | 30 | 7 | 1 | Compatible ordre publié |
| 18 | 41 | 44 | 9 | 3 | Compatible ordre publié |
| 23 | 40 | 54 | 8 | 2 | Compatible ordre publié |
| 121 | 25 | 31 | 7 | 1 | Compatible ordre publié |
| 227 | 16 | 8 | 3 | 1 | Compatible ordre publié |
| 232 | 15 | 23 | 3 | 1 | Compatible ordre publié |

### Exemples d'ancrages à contrôler humainement

- Ligne 1 : Parcelles Assainies, Terrain Acapes, Rond-point 26, VDN/Foire, UCAD, Marché Tilène, Place de l'Indépendance et terminus Leclerc.
- Ligne 6 : Camberène, Police des Parcelles Assainies, Rond-point 26, Foire, Liberté 6, Liberté 5, Allées Papa Guèye Fall, Faidherbe, André Peytavin et Jean Jaurès.
- Ligne 10 : Liberté 5, Cité Derklé, Bourguiba, Aimé Césaire, Corniche Ouest, Sorano et Institut Pasteur.
- Ligne 18 : plusieurs ancrages de voirie et terminus, mais les libellés ArcGIS sont parfois plus génériques ou désignent un lieu voisin (par exemple « Port de Dakar » face à « Gare de Dakar »). Ne pas assimiler ces noms automatiquement.
- Ligne 23 : Parcelles Assainies, Grand Médine, Acapes, Mame Abdou, Bourguiba, Cheikh Anta Diop, Gueule Tapée et Institut Pasteur.

## Candidats ArcGIS : statut et qualité géométrique

Les séquences ArcGIS sont ordonnées par chaînage le long d'une géométrie de ligne. Tous les candidats retenus ont leurs points dans un rayon maximal de 25 mètres de la géométrie nommée, mais ce contrôle spatial ne prouve ni l'identité commerciale de la ligne ni le bon sens de circulation.

| Ligne ArcGIS | Groupe source | Arrêts | Distance max. à la géométrie |
|---|---|---:|---:|
| 1 | LIgne_1 | 44 | 14,9 m |
| 2 | ligne_2 | 32 | 15,0 m |
| 4 | LIgne_4 | 29 | 12,2 m |
| 5 | ligne_5 | 18 | 9,5 m |
| 6 | ligne_6 | 60 | 11,6 m |
| 7 | ligne_7 | 33 | 14,3 m |
| 8 | ligne_8 | 49 | 12,1 m |
| 9 | ligne_9 | 36 | 15,3 m |
| 10 | LIgne_10 | 26 | 12,2 m |
| 11 | Ligne_11 | 23 | 17,1 m |
| 12 | Ligne_12 | 40 | 9,5 m |
| 16A | ligne_16A | 13 | 13,4 m |
| 16B | ligne_16B | 30 | 16,8 m |
| 18 | LIgne_18 | 44 | 8,4 m |
| 23 | LIgne_23 | 54 | 10,5 m |
| 121 | LIgne_121 | 31 | 10,9 m |
| 227 | ligne_227 | 8 | 9,0 m |
| 232 | ligne_232 | 23 | 9,7 m |

Les candidats portent les statuts `directionStatus=UNVERIFIED` et `serviceStatus=HISTORICAL_CANDIDATE`. Les géométries de lignes datent de 2019 et les points d'arrêts de 2024 : une vérification terrain ou opérateur reste nécessaire.

## Groupes exclus

Six groupes n'ont pas été utilisés dans les séquences ordonnées :

- Groupe vide : 2 arrêts, absence de clé de ligne.
- `ligne_13` : 23 arrêts et `LIgne_13` : 22 arrêts, deux groupes partageant la même géométrie ; ne pas fusionner ni choisir arbitrairement l'un des deux.
- `ligne_217` : 30 arrêts, géométrie à revoir.
- `ligne_218` : 103 arrêts, géométrie à revoir ; les doublons et chevauchements avec le corridor 219 restent non résolus.
- `ligne_228` : 4 arrêts, géométrie à revoir.

Ces exclusions sont volontaires. Elles évitent de fabriquer une correspondance à partir d'une proximité ou d'un nom semblable.

## Décisions et suite

1. Conserver les 14 rapprochements compatibles comme **candidats de revue**, jamais comme lignes validées.
2. Examiner en priorité les 4 lignes non résolues (2, 5, 11, 16A) et les groupes exclus.
3. Vérifier les arrêts communs sur des preuves indépendantes : séquences directionnelles publiées, fiches opérateur, panneaux d'arrêt, relevés terrain datés.
4. Garder les séquences officielles publiées dans leur ordre d'origine ; ne pas créer la séquence retour par inversion.
5. Ne pas importer ces géométries ou points dans le calculateur, le moteur d'itinéraires ou les panneaux de passage tant que les validations nécessaires ne sont pas obtenues.

**Conclusion :** l'audit apporte 14 rapprochements d'ordre utiles à la revue, mais zéro certification de direction. Aucune donnée opérationnelle n'est modifiée par ce rapport.
