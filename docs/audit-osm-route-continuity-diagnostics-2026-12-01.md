# Diagnostic de continuité OSM des relations de lignes — 2026-12-01

## Objet

Ce document synthétise l'artefact de revue `dakar-bus-occurrence-review` produit par le workflow Dakar Bus CI du 2026-12-01. Il examine les relations OSM épinglées, l'ordre des tronçons routiers, les rôles directionnels des voies et le décalage des plateformes d'arrêt.

**Statut : DIAGNOSTIC_ONLY / REVIEW_ONLY.** Ce contrôle ne valide pas les lignes, ne prouve pas l'exploitation actuelle, ne détermine pas les sens commerciaux et ne modifie aucun tracé de production. Une relation OSM peut représenter un itinéraire incomplet, une variante, une relation historique ou une géométrie dont les rôles ne sont pas ordonnés.

## Sources et portée

- Source géographique : extrait Geofabrik Sénégal–Gambie, https://download.geofabrik.de/africa/senegal-and-gambia-latest.osm.pbf
- Artefact : `dakar-bus-occurrence-review`, exécution CI 46619755796, artefact 15472922602.
- Relations de continuité diagnostiquées : 16.
- Inventaire de lignes : 186 entrées.
- Sections cartographiques de contrôle : 35.
- Les 35 sections de contrôle des objets épinglés ont le résultat `pinned-objects-match`, sans problème signalé. Cela vérifie la présence/version des objets attendus, pas leur validité opérationnelle.

## Résumé des relations diagnostiquées

| Réseau / ligne | Relation OSM | Tronçons | Arrêts OSM | Ruptures d'enchaînement | Conflits de sens | Décalages > 20 m | Diagnostic |
|---|---:|---:|---:|---:|---:|---:|---|
| DDD 1 | 6951328 | 66 | 38 | 7 | 4 | 1 | Chaîne non démontrée |
| DDD 10 | 6990845 | 64 | 30 | 4 | 0 | 0 | Chaîne non démontrée |
| DDD 10 | 7488283 | 72 | 25 | 3 | 0 | 0 | Chaîne non démontrée |
| DDD 121 | 2792903 | 4 | 3 | 0 | 0 | 1 | Fragment trop court |
| DDD 18 | 7499475 | 54 | 0 | 5 | 2 | — | Aucun arrêt OSM dans la relation |
| DDD 4 | 6990830 | 56 | 34 | 3 | 0 | 0 | Chaîne non démontrée |
| DDD 4 | 7203970 | 61 | 32 | 2 | 0 | 0 | Chaîne non démontrée |
| AFTU 40 | 3982642 | 35 | 0 | 3 | 5 | — | Aucun arrêt OSM dans la relation |
| DDD 6 | 7499433 | 91 | 1 | 7 | 4 | — | Couverture d'arrêts insuffisante |
| DDD 7 | 6990669 | 64 | 31 | 3 | 2 | 0 | Chaîne non démontrée |
| DDD 7 | 7500475 | 57 | 34 | 3 | 0 | 0 | Chaîne non démontrée |
| DDD 9 | 6996431 | 73 | 32 | 8 | 8 | 0 | Ruptures et conflits de sens |
| DDD 9 | 7487218 | 67 | 29 | 4 | 6 | 0 | Ruptures et conflits de sens |
| DDD 23 | 7495279 | 80 | 51 | 9 | 5 | 5 | Décalage majeur à examiner |
| DDD 23 / L5 | 7108131 | 102 | 47 | 10 | 5 | 0 | Identité multi-lignes ambiguë |
| DDD 8 | 7495137 | 80 | 0 | 15 | 14 | — | Aucun arrêt OSM dans la relation |

Les champs `breaks` représentent des tronçons consécutifs dont les identifiants de voies ne se raccordent pas dans l'ordre extrait. Les conflits de sens signalent l'absence de traversée positive conforme aux rôles directionnels attendus. Ils ne signifient pas nécessairement que la ligne est physiquement impossible : le modèle OSM peut être incomplet ou la relation peut ne pas être ordonnée comme une séquence de voyage.

## Points de vigilance prioritaires

### 1. DDD 23 — relation 7495279

La relation contient 80 tronçons et 51 arrêts, mais 9 ruptures d'enchaînement, 5 conflits de sens et 5 plateformes au-delà de 20 m de la voie la plus proche. Le décalage maximal relevé est de 483,1 m. Ce cas doit rester exclu de toute réutilisation automatique jusqu'à vérification des objets et de leur rôle.

### 2. DDD 9 — relations 6996431 et 7487218

Les deux relations présentent respectivement 8 et 4 ruptures, et 8 et 6 conflits de sens. Les extrémités affichées ne sont pas identiques (« palais 1 » / « Palais1 » et « Liberté 6 »). Conserver les identités séparées ; ne pas déduire une paire aller/retour de la seule proximité des terminus.

### 3. DDD 1 — relation 6951328

La relation comprend 38 arrêts, mais 7 ruptures et 4 conflits de sens. Une plateforme est à 22,07 m de la voie la plus proche. La chaîne routière continue n'est pas démontrée.

### 4. DDD 18, DDD 8, AFTU 40 et DDD 6

Les relations ne contiennent respectivement aucun arrêt OSM, aucun arrêt OSM, aucun arrêt OSM et un seul arrêt OSM. Les lignes ne peuvent donc pas être reconstituées à partir de ces seules relations.

### 5. DDD 121

La relation comporte 4 voies et 3 arrêts, sans rupture ni conflit de sens, mais il s'agit d'un fragment très court, avec une plateforme à 20,7 m. Le résultat `orderedRoadChainPossible=true` n'est pas une validation de ligne.

## Ce qui est établi — et ce qui ne l'est pas

- Les objets épinglés attendus pour les 35 sections de revue correspondent à leurs identifiants et versions observés dans l'extrait.
- Seize relations ont été soumises au diagnostic de continuité.
- Quinze relations ne satisfont pas le contrôle strict `orderedRoadChainPossible`; la relation DDD 121 qui le satisfait est trop fragmentaire pour être considérée comme un itinéraire complet.
- Aucune de ces données ne confirme les horaires, le service actuel, la direction commerciale, le sens aller/retour ou la desserte réelle d'un arrêt.
- Les géométries OSM ne doivent pas être injectées automatiquement dans le moteur d'itinéraires ou les panneaux de passage.

## Actions recommandées

1. Maintenir les 16 relations en lecture seule et en statut diagnostique.
2. Examiner DDD 23 relation 7495279 en priorité, compte tenu du décalage maximal de 483,1 m.
3. Revoir les rôles `forward/backward` et l'ordre des membres pour DDD 9, DDD 1, DDD 7 et AFTU 40.
4. Rechercher des preuves indépendantes pour DDD 18, DDD 8 et DDD 6, dont les relations n'apportent pas une liste d'arrêts suffisante.
5. Conserver les lignes et variantes distinctes tant qu'un document opérateur ou une validation terrain n'établit pas leur identité.

**Conclusion :** l'extrait confirme que les objets OSM épinglés sont retrouvés, mais la majorité des relations testées ne forme pas une chaîne routière ordonnée et directionnelle suffisante. Ce diagnostic doit guider la revue humaine, pas alimenter directement les trajets voyageurs.
