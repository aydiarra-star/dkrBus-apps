# Audit géométrique DDD — rapprochements ArcGIS et anomalies de groupes

Date : 1 décembre 2026  
Source : FeatureServer ArcGIS Dem Dikk, couches d'arrêts et de tracés  
Artefact CI : `ddd-arcgis-stop-route-crosswalk`, exécution `46616986898`  
Projection de calcul : WGS84 vers UTM zone 28N (EPSG:32628), distance métrique point-vers-ligne.

## Portée et limites

Cet audit mesure uniquement la proximité géométrique entre les points d'arrêts ArcGIS et les polylignes de lignes. Il ne certifie ni l'identité réelle d'un arrêt, ni le sens, ni l'ordre de desserte, ni l'exploitation actuelle, ni un horaire. Aucun rapprochement n'est injecté automatiquement dans le réseau de production.

Les identifiants d'objets et les libellés de groupes d'origine sont conservés. Les groupes aux libellés distincts ne sont pas fusionnés, même lorsqu'ils aboutissent à la même géométrie candidate.

## Inventaire de l'extraction

- 777 entités d'arrêts ; 775 avec géométrie.
- 25 entités de lignes ; 24 avec géométrie.
- 718 arrêts à 25 m ou moins de la géométrie de ligne associée au groupe.
- 52 arrêts à plus de 100 m de cette géométrie.
- 6 arrêts sans correspondance de ligne nommée.
- 2 entités sans géométrie.

Ces chiffres décrivent la proximité du jeu ArcGIS, pas le taux de validité opérationnelle du réseau.

## Groupes géométriquement cohérents

Les groupes suivants ont tous leurs points à 25 m ou moins de leur géométrie de ligne correspondante dans cette extraction :

| Groupe ArcGIS source | Entités | Distance maximale |
|---|---:|---:|
| LIgne_4 | 29 | 12,2 m |
| LIgne_23 | 54 | 10,5 m |
| LIgne_18 | 44 | 8,4 m |
| LIgne_13 | 22 | 10,7 m |
| LIgne_121 | 31 | 10,9 m |
| LIgne_10 | 26 | 12,2 m |
| LIgne_1 | 44 | 14,9 m |
| ligne_9 | 36 | 15,3 m |
| ligne_8 | 49 | 12,1 m |
| ligne_7 | 33 | 14,3 m |
| ligne_6 | 60 | 11,6 m |
| ligne_13 | 23 | 10,5 m |
| ligne_5 | 18 | 9,5 m |
| ligne_232 | 23 | 9,7 m |
| ligne_227 | 8 | 9,0 m |
| ligne_2 | 32 | 15,0 m |
| ligne_16B | 30 | 16,8 m |
| ligne_16A | 13 | 13,4 m |
| Ligne_12 | 40 | 9,5 m |
| Ligne_11 | 23 | 17,1 m |

Le rapprochement de proximité reste un candidat à examiner avec les séquences ordonnées, les noms et les autres sources. Il ne suffit pas à autoriser une réaffectation de ligne.

## Anomalies à conserver en quarantaine

### Groupe ligne_218 mélangé avec le corridor 219

- 103 lignes de données dans le groupe source 218.
- 70 positions nom/coordonnées distinctes ; 33 positions sont dupliquées, soit 66 lignes répétées et 33 lignes excédentaires.
- Parmi les 33 positions dupliquées, 33 sont à 25 m ou moins de la géométrie 219.
- 26 positions dupliquées sont à plus de 100 m de la géométrie 218 ; 7 sont proches des deux géométries.
- Parmi les positions simples, 37 sont à 25 m ou moins de la géométrie 218 et 30 sont à plus de 100 m de la géométrie 219.
- Longueurs géométriques rapportées : 25,598 km pour 218 et 20,772 km pour 219.

Décision : ne pas traiter le groupe 218 comme une séquence homogène. Ne pas déplacer automatiquement les 33 positions dupliquées vers 219. Comparer les identifiants sources, noms, chainages et séquences ordonnées ; conserver les doublons et les ambiguïtés dans le rapport de revue.

### Groupe ligne_228 sans ligne nommée

- 4 arrêts dans le groupe source.
- 3 points à 25 m ou moins d'une géométrie candidate (ObjectID 10) ; le quatrième est à environ 85,47 m.
- Aucun rapprochement de ligne nommé n'a été retenu dans l'association initiale.

Décision : candidat géométrique seulement. Ne pas lui attribuer le nom ou l'identité de la ligne ObjectID 10 sans preuve indépendante.

### Deux groupes Ligne 13

Les groupes sources `LIgne_13` (22 arrêts) et `ligne_13` (23 arrêts) sont distincts dans l'extraction, bien qu'ils soient tous deux associés à la géométrie candidate ObjectID 22 et présentent des distances maximales respectives de 10,7 m et 10,5 m.

Décision : garder les deux groupes distincts. La proximité commune ne prouve ni qu'il s'agit d'une seule liste, ni que les doublons ou variantes peuvent être fusionnés.

### Groupe ligne_217

30 points ; 29 sont à 50 m ou moins et le maximum est de 62,2 m (30 sur 30 à 100 m ou moins). C'est un signal géométrique globalement proche, mais la tolérance de 25 m n'est pas satisfaite pour un point.

Décision : garder le point hors seuil en revue ; ne pas promouvoir le groupe en séquence certifiée sur ce seul indicateur.

## Résultat opérationnel

- Les données brutes ArcGIS restent inchangées.
- Aucun arrêt, sens, terminus ou tracé n'est fusionné ou réassigné.
- Les anomalies 218/219, 228, les deux groupes 13 et le point hors seuil de 217 sont explicitement signalés.
- Les correspondances géométriques sont des candidats de revue, pas une preuve d'exploitation actuelle.
- Les audits PassBi des six lots restent la source de l'inventaire GTFS ; cet audit spatial ne modifie aucun trip ni stop_time.
