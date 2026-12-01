# Audit ciblé de continuité OSM — DDD ligne 9, deux relations directionnelles

Date de l'audit : 2026-12-01  
Source : extrait OSM PBF Dakar utilisé par le workflow CI, snapshot généré le 2026-12-01 à 10:47 UTC  
Attribution : © OpenStreetMap contributors, ODbL-1.0  
Statut : `DIAGNOSTIC_ONLY` — aucune donnée de production modifiée.

## Relations examinées

Deux relations OSM distinctes portent le ref 9 et des noms qui décrivent des directions opposées :

| Relation | Nom OSM | De → vers | Plateformes | Ways routiers | Dernière modification du snapshot |
|---:|---|---|---:|---:|---|
| [6996431](https://www.openstreetmap.org/relation/6996431) | 9 Palais - Liberté | palais 1 → terminus Liberté 6 | 32 | 73 | 19 juin 2026 |
| [7487218](https://www.openstreetmap.org/relation/7487218) | 9 Liberté - Palais | Termibus Liberté 6 → Palais1 | 29 | 67 | 19 juin 2026 |

Les libellés OSM et l'ordre des membres indiquent deux candidats directionnels cartographiques. Ils ne constituent pas une validation indépendante des itinéraires commerciaux, des arrêts desservis ou de l'exploitation actuelle.

## Résultats de continuité

| Relation | Ruptures entre ways | Conflits de traversée dirigée | Plateformes > 20 m | Écart maximal | Chaîne routière validée |
|---:|---:|---:|---:|---:|---|
| 6996431 | 8 | 8 | 0 | 12,4 m | non |
| 7487218 | 4 | 6 | 0 | 10,4 m | non |

Les deux séquences comportent donc 12 ruptures topologiques et 14 conflits de sens au total. Les écarts plateforme/route restent sous 20 m dans cet audit : le défaut dominant est la continuité et la direction des ways, et non le positionnement des plateformes selon ce seul indicateur.

## Détail — relation 6996431, Palais vers Liberté

Ruptures `DISJOINT_IDS` :

| Après le rang de way | Way précédent | Way suivant | Noms OSM |
|---:|---:|---:|---|
| 25 | 362032752 | 441232777 | Avenue Blaise Diagne → non renseigné |
| 27 | 25860752 | 1322598372 | Avenue Malick Sy → Avenue Malick Sy |
| 29 | 362032749 | 431665152 | Avenue Malick Sy → non renseigné |
| 34 | 431670635 | 1227662762 | non renseigné → non renseigné |
| 36 | 431670643 | 25860929 | non renseigné → Boulevard Mamadou Dia |
| 48 | 108697078 | 401691378 | Boulevard Dial Diop → Boulevard Dial Diop |
| 50 | 395950808 | 154511912 | Boulevard Dial Diop → Rue Lieutenant-Colonel Pierre Faye |
| 52 | 362039591 | 44418732 | Rue Lieutenant-Colonel Pierre Faye → Allées Cheikhna Cheikh Sidaty Aîdara |

Conflits de traversée dirigée :

| Rang du way | Way OSM | Nom OSM |
|---:|---:|---|
| 20 | 647109656 | Avenue Peytavin |
| 21 | 647689557 | Avenue Peytavin |
| 30 | 431665152 | non renseigné |
| 31 | 475874534 | non renseigné |
| 33 | 1322598371 | Avenue Malick Sy |
| 35 | 1227662762 | non renseigné |
| 36 | 431670643 | non renseigné |
| 39 | 1227662761 | non renseigné |

## Détail — relation 7487218, Liberté vers Palais

Ruptures `DISJOINT_IDS` :

| Après le rang de way | Way précédent | Way suivant | Noms OSM |
|---:|---:|---:|---|
| 8 | 23513115 | 27294315 | non renseigné → non renseigné |
| 24 | 395950808 | 197286087 | Boulevard Dial Diop → Boulevard Dial Diop |
| 34 | 431665130 | 1445759745 | Boulevard Mamadou Dia → non renseigné |
| 44 | 411081532 | 108821791 | non renseigné → Avenue Blaise Diagne |

Conflits de traversée dirigée :

| Rang du way | Way OSM | Nom OSM |
|---:|---:|---|
| 9 | 27294315 | non renseigné |
| 23 | 431670569 | Boulevard Dial Diop |
| 24 | 395950808 | Boulevard Dial Diop |
| 35 | 1445759745 | non renseigné |
| 36 | 431665142 | non renseigné |
| 38 | 1322598370 | non renseigné |

## Décision et suite

1. Conserver les deux relations comme candidats distincts et ne pas inverser l'une pour reconstruire l'autre.
2. Garder les deux géométries en `REVIEW_ONLY` : aucune ne satisfait le contrôle strict `orderedRoadChainPossible`.
3. Faire vérifier les raccordements topologiques et les sens de circulation sur les segments listés, en priorité les ruptures autour des boulevards Dial Diop et Mamadou Dia.
4. Ne pas déplacer les plateformes sur la base de cet audit ; aucun écart supérieur à 20 m n'a été relevé pour ces deux relations.
5. Ne pas annoncer d'horaires, de fréquences ou de service actif à partir des relations OSM.

**Conclusion :** la ligne 9 possède bien deux objets cartographiques distincts qui se présentent comme Palais→Liberté et Liberté→Palais, mais leurs chaînes routières ne sont pas validées. Les conserver séparément est nécessaire ; les activer dans le calcul d'itinéraire ne l'est pas encore.
