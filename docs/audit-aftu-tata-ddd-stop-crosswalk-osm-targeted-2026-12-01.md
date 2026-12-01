# Audit complémentaire — rapprochement des arrêts AFTU/TATA avec DDD et OSM — 2026-12-01

## Statut et règles

Audit en lecture seule des artefacts de la CI #6433. Les rapprochements proposés restent des candidats de revue ; aucun arrêt AFTU/TATA n'est géocodé ni activé par ce rapport.

Règles conservées :
- une égalité de nom normalisé ne prouve pas que deux opérateurs utilisent le même quai ou le même côté de rue ;
- les coordonnées ci-dessous sont celles des arrêts DDD candidats, pas des coordonnées AFTU/TATA validées ;
- une suggestion floue ne devient jamais une correspondance automatique ;
- une ligne source non vérifiée reste en quarantaine ;
- aucune séquence retour ni horaire manquant n'est déduit.

## 1. Couverture du rapprochement exact

Sur 1 404 noms de points de passage AFTU/TATA et 5 311 occurrences :
- 18 noms ont un candidat DDD à emplacement unique après normalisation exacte ;
- 23 noms ont plusieurs emplacements DDD possibles et restent ambigus ;
- 1 360 noms n'ont pas de correspondance exacte ;
- 3 libellés sont génériques.

Les 18 candidats exacts à emplacement unique sont listés ci-dessous pour contrôle humain. Le nombre d'occurrences mesure combien de fois le nom apparaît dans les sources, pas le nombre de quais validés.

| Nom source AFTU/TATA | Coordonnées du candidat DDD (lat, lon) | Lignes DDD portant le nom | Occurrences source |
|---|---:|---|---:|
| Allées Papa Guèye Fall | 14.678021, -17.441931 | 6, 121 | 9 |
| Cambérène | 14.773464, -17.418294 | 6 | 4 |
| Case-Ba | 14.756216, -17.429750 | 227 | 19 |
| Caserne Sapeurs-Pompiers | 14.761086, -17.437432 | 227 | 1 |
| Derklé | 14.724603, -17.457056 | 10 | 1 |
| Gare de Keur Massar | 14.785414, -17.309209 | 11, 227 | 48 |
| Golf | 14.776305, -17.393024 | 2 | 7 |
| Hôtel de Ville | 14.671803, -17.432139 | 1, 4, 16A, 18, 121 | 2 |
| Marché Jeudi | 14.775779, -17.401428 | 2 | 2 |
| Petit Mbao | 14.749812, -17.334240 | 16B | 2 |
| Police des Parcelles Assainies | 14.750026, -17.447617 | 6 | 4 |
| Poste Fann | 14.695966, -17.465601 | 1 | 2 |
| Rocade Fann–Bel Air | 14.697832, -17.438535 | 16A, 18 | 5 |
| Route de Malika | 14.793653, -17.336456 | 227 | 2 |
| Rue 34 | 14.692639, -17.451660 | 4 | 3 |
| Rue 9 | 14.707770, -17.466238 | 4 | 2 |
| Stade | 14.678471, -17.447162 | 4, 7, 8, 12 | 2 |
| Terminus Gare des Parcelles Assainies | 14.760435, -17.439306 | 1, 23, 227 | 5 |

**Décision :** conserver ces 18 lignes comme file de revue prioritaire, jamais comme coordonnées passagers validées. Une validation doit confirmer l'entrée/quai exact, le côté de rue, la ligne et le sens à partir d'une source indépendante ou d'une vérification terrain.

## 2. Suggestions floues

Le rapport flou contient 16 noms à examiner (seuil de similarité 85 %), sans emplacement accepté :
- 3 suggestions de tête ont un seul cluster de localisation ;
- 13 ont plusieurs clusters et ne doivent pas être réduites à un point ;
- 0 ambiguïté de score sur le meilleur résultat, mais cela ne supprime pas l'ambiguïté géographique.

Trois cas à conserver uniquement comme pistes :
- **Aéroport LSS** → candidats « Arrêt Aéroport L.S.S » / « Terminus Aéroport L.S.S », 85,71 %, candidat DDD ligne 8 / 232 ;
- **SDE Guédiawaye** → « Terminus DDD Guédiawaye », 85,71 %, candidat DDD ligne 5 ;
- **École élémentaire HLM Grand Médine** → 97,06 %, mais la seule occurrence provient de la ligne AFTU `85-unverified`, qui reste non attribuée et exclue de l'activation.

Les deux premiers cas restent des rapprochements flous, pas des correspondances exactes ; le troisième est bloqué par le statut non vérifié de la ligne source.

## 3. Contrôle OSM ciblé des lignes DDD 217, 218, 219 et 228

La requête OSM ciblée a bien été exécutée le 1er décembre 2026 :
- endpoint de secours utilisé après expiration du délai sur le premier endpoint ;
- base OSM interrogée : 2026-12-01T10:27:51Z ;
- 0 relation et 0 élément retournés pour les références 217, 218, 219 et 228 dans l'emprise demandée.

Un résultat vide ne prouve pas l'absence de service commercial ni l'absence de relation OSM ailleurs. Il ne permet aucune correction de séquence ni validation de direction. Les anomalies ArcGIS antérieures sur les lignes 218/219 et le candidat 228 restent donc non résolues.

## 4. Priorités de suite

1. Vérifier humainement en priorité les 18 noms exacts à emplacement unique, en commençant par les pôles à forte occurrence (Gare de Keur Massar, Case-Ba, Allées Papa Guèye Fall, Golf).
2. Rechercher une preuve indépendante de quai/côté de rue avant de créer un identifiant d'arrêt partagé entre réseaux.
3. Garder les 23 noms ambigus et les 16 suggestions floues en revue, sans géocodage automatique.
4. Obtenir les séquences retour TATA et les horaires AFTU manquants avant d'activer des trajets bidirectionnels.
5. Répéter l'audit OSM ciblé avec une autre source de preuve si les relations restent absentes ; ne pas interpréter le résultat vide comme un itinéraire.

## Provenance

- CI : run #6433, commit `9f490e020ef0ec43aee037854d4871ff7e6eae4f`.
- Artefact `aftu-tata-ddd-stop-name-crosswalk` : `ddd-stop-name-crosswalk.json` et résumé.
- Artefact `aftu-tata-ddd-fuzzy-review` : `ddd-fuzzy-review-candidates.json`.
- Artefact `ddd-osm-217-218-219-228` : réponse brute et rapport OSM.
- Licence des données OSM lorsqu'elles sont utilisées : © OpenStreetMap contributors, ODbL 1.0.
