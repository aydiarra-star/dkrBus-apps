# Audit des paires directionnelles OSM — Dakar Bus
Date de l'extraction : 2026-12-01T11:06:23.525Z  
Source : OpenStreetMap contributors via Overpass, licence ODbL.  
Périmètre : relations candidates dans l'emprise Dakar, diagnostic en lecture seule.

## Résumé

L'extraction contient 23 relations candidates dans le périmètre, dont 18 avec membres d'arrêts ordonnés. Le détecteur identifie cinq paires candidates :
- quatre paires dont les extrémités déclarées sont inversées (lignes DDD 4, 9, 10 et BRT B1) ;
- une paire DDD 7 liée à une relation maître commune, mais sans inversion stricte des libellés d'extrémité.

Ces résultats ne valident ni la desserte réelle, ni l'ordre complet des arrêts, ni l'exploitation actuelle, ni les horaires. Aucune relation n'est fusionnée ou utilisée pour alimenter le calcul d'itinéraires.

## Paires candidates

| Référence | Relation A | Relation B | Indices | Limite principale |
|---|---|---|---|---|
| DDD 4 | 6990830 — Leclerc → Liberté 5 (34 membres d'arrêts) | 7203970 — Liberté 5 → Leclerc (32) | mêmes opérateur et extrémités inversées | 2 noms d'arrêts communs sur 9 et 6 noms distincts ; aucun identifiant d'arrêt partagé |
| DDD 9 | 6996431 — Palais → Liberté 6 (32) | 7487218 — Liberté 6 → Palais (29) | mêmes opérateur et extrémités inversées | 6 noms communs ; aucun identifiant d'arrêt partagé ; diagnostics de continuité séparés déjà consignés |
| DDD 10 | 6990845 — Palais 1 → Liberté 5 (30) | 7488283 — Liberté 5 → Palais 1 (25) | mêmes opérateur, extrémités inversées et 3 identifiants de nœuds communs | un seul nom distinct commun ; partage partiel insuffisant pour certifier les séquences |
| BRT B1 | 19961937 — Guédiawaye → Petersen (50) | 19961993 — Petersen → Guédiawaye (50) | réseau SunuBRT, extrémités inversées, 5 nœuds communs, 24 noms distincts communs | attribut opérateur absent ; les noms partagés ne prouvent pas à eux seuls l'identité physique des quais |
| DDD 7 | 6990669 — Palais → Ouakam (31) | 7500475 — Ouakam → Palais 1 (34) | même opérateur et relation maître commune 7500597 | extrémités textuelles non strictement inversées ; un seul nœud partagé ; recouvrement des noms limité |

Les comptes d'arrêts correspondent aux membres ordonnés extraits des relations OSM ; ils ne sont pas assimilés à un nombre de points d'arrêt voyageurs validés.

## Relations non appariées et cas à mettre en quarantaine

Treize relations candidates restent sans paire. Motifs principaux :
- métadonnées d'extrémité manquantes pour les relations 1434825, 2792903, 3853555, 3982642 et 14222002 ;
- absence de relation inverse ou de relation maître commune détectée pour les relations 6951328 (DDD 1), 6990794 et 6999013 (DDD 121), 7495137 (ligne 8), 7495279 (DDD 23), 7499433 et 7499475 ;
- relation 7108131 explicitement ambiguë : plusieurs références de ligne, donc aucune association automatique à DDD 23.

Un conflit de métadonnées route/ref reste présent dans l'inventaire : une relation est nommée « 7 Palais 1 → Parcelles-Assainies » mais porte la référence « 6 ». Ne pas la réaffecter automatiquement à la ligne 7. Le rapprochement DDD 23 / L5 demeure également en quarantaine.

## Règles d'admission

1. Conserver séparément les relations directionnelles et leur ordre de membres.
2. Ne pas inverser une séquence pour fabriquer le retour.
3. Ne pas assimiler la relation maître à une preuve d'exploitation ou d'identité des quais.
4. Ne pas utiliser les paires candidates pour le routage, les tableaux voyageurs ou les horaires sans validation indépendante de l'opérateur et des séquences.
5. Conserver les données sources et les contradictions ; aucune correction automatique n'a été effectuée.

## Reproductibilité

Artefact CI : `dakar-osm-route-candidates` et `dakar-osm-directional-pairs`, produits par le workflow d'audit OSM en lecture seule sur le commit `b5b07a5139ca81e9272c38034683c769e4524fb1`.  
Le résultat mesure la cohérence des métadonnées et des membres OSM au moment de l'extraction, pas la validité opérationnelle des lignes.
