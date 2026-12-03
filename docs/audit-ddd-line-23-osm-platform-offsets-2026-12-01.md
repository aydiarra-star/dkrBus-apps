# Audit ciblé de continuité OSM — DDD ligne 23

Date de l'audit : 2026-12-01  
Source : extrait OSM PBF Dakar utilisé par le workflow CI, snapshot généré le 2026-12-01 à 10:47 UTC  
Attribution : © OpenStreetMap contributors, ODbL-1.0  
Relation examinée : [OSM relation 7495279](https://www.openstreetmap.org/relation/7495279), version 28  
Statut : `DIAGNOSTIC_ONLY` — aucune donnée de production modifiée.

## Résumé

La relation OSM 7495279 est étiquetée « 23 Termibus Palais 1 → Parcelles-Assainies », opérateur Dakar Dem Dikk. Elle contient 134 membres, dont 51 plateformes et 80 ways routiers. Sa description OSM est « Ligne 23 corrigée sur la ligne 8 » et sa dernière modification dans le snapshot date du 31 août 2026.

Le contrôle géométrique et topologique relève :

- 9 ruptures entre ways successifs (`DISJOINT_IDS`) ;
- 5 ways avec conflit de traversée dirigée (`NO_POSITIVE_DIRECTED_TRAVERSAL`) ;
- 5 plateformes à plus de 20 m de tout way de la séquence, dont 4 à plus de 400 m ;
- aucune route manquante et aucun rôle de way inconnu dans l'audit ;
- `orderedRoadChainPossible=false`.

Ces éléments suffisent à maintenir la relation hors du routage voyageurs. Ils ne prouvent pas que le service commercial est inexistant, ni que les arrêts eux-mêmes sont nécessairement mal placés : le problème peut aussi venir d'une séquence routière incomplète ou d'une relation OSM incohérente.

## Plateformes présentant les plus grands écarts

Les distances ci-dessous sont celles du diagnostic de proximité entre chaque plateforme et les ways de la séquence de la relation, pas une mesure de marche piétonne.

| Rang dans la relation | Nœud OSM | Nom OSM | Way le plus proche dans la séquence | Écart |
|---:|---:|---|---:|---:|
| 9 | 4755215633 | sans nom | 362032752 (rang 15) | 168,21 m |
| 10 | 4755215632 | sans nom | 25860686 (rang 18) | 482,04 m |
| 11 | 4755215631 | Arrêt autobus DDD 23-18 | 25860686 (rang 18) | 480,41 m |
| 12 | 4755215630 | sans nom | 25860686 (rang 18) | 483,06 m |
| 13 | 4755215629 | sans nom | 25860686 (rang 18) | 406,71 m |

Les cinq objets sont contigus dans l'ordre des plateformes de la relation (rangs 9 à 13). Leurs tags OSM identifient l'opérateur Dakar Dem Dikk ; les objets portent une provenance cartographique/survey de type `survey;bing;Dakar Dem Dikk`. Cette attribution dans OSM n'est pas une validation indépendante de leur emplacement ni du service actuel.

## Ruptures de continuité

| Après le rang de way | Way précédent | Way suivant |
|---:|---:|---:|
| 12 | 233379472 | 108821810 |
| 15 | 362032752 | 441232777 |
| 17 | 430805831 | 25860686 |
| 30 | 362038389 | 374385819 |
| 38 | 197492562 | 583004929 |
| 41 | 27294271 | 1553928440 |
| 44 | 1553928442 | 1553928438 |
| 54 | 1263442509 | 1458575611 |
| 77 | 686807567 | 37379680 |

## Conflits de sens de circulation

| Rang du way | Way OSM | Diagnostic |
|---:|---:|---|
| 45 | 1553928438 | aucune traversée dirigée positive |
| 46 | 1553928439 | aucune traversée dirigée positive |
| 48 | 233379475 | aucune traversée dirigée positive |
| 68 | 431665138 | aucune traversée dirigée positive |
| 69 | 1239668450 | aucune traversée dirigée positive |

## Décision et suite

1. Garder la relation 7495279 en `REVIEW_ONLY` et ne pas l'utiliser comme géométrie d'itinéraire ou comme preuve d'un sens commercial.
2. Examiner en priorité les cinq plateformes des rangs 9 à 13 avec une source indépendante : relevé terrain, document officiel de ligne ou validation explicite de l'opérateur.
3. Vérifier la succession des ways autour des rangs 12–18 et 44–48, puis 68–77. Ne pas raccorder automatiquement des ways simplement parce qu'ils sont proches.
4. Ne déplacer aucune plateforme, ne renommer aucun arrêt et ne fabriquer aucun trajet retour à partir de cette seule relation.
5. Conserver l'état historique du snapshot et relancer l'audit après toute nouvelle preuve validée.

**Conclusion :** la ligne 23 OSM est une piste cartographique détaillée mais topologiquement non fiable pour le calcul d'itinéraire à ce stade. La priorité est la validation indépendante du groupe de cinq plateformes du début de séquence, puis la résolution des ruptures et conflits de sens.
