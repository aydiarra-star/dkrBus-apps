# Audit des correspondances AFTU / TATA — DDD et OpenStreetMap

Date : 2026-12-01
Périmètre : rapprochements nominaux en lecture seule entre les catalogues de points AFTU/TATA, les arrêts DDD ArcGIS et les objets d'arrêt OpenStreetMap dans l'emprise de Dakar.

## Décision synthétique

**Aucune correspondance AFTU/TATA n'est admise automatiquement au routage.** Les catalogues AFTU/TATA n'apportent pas de coordonnées fiables pour leurs waypoints ; les correspondances par nom vers DDD ou OSM sont des pistes de revue, pas une preuve d'identité d'arrêt, de quai, de sens ou de desserte.

## Couverture des sources AFTU/TATA

- AFTU : 28 fichiers directionnels détaillés, 26 lignes avec les deux directions, 17 avec les deux jeux d'horaires, 11 lignes avec un ou plusieurs horaires manquants : 74, 80, 83, 84, 85-unverified, 86, 87, 88, 89, 90 et 91.
- AFTU : 1 159 libellés génériques parmi les occurrences analysées ; zéro waypoint géocodé dans les sources directionnelles contrôlées. La ligne 85-unverified reste explicitement non vérifiée.
- TATA : 62 lignes dans le catalogue ; aucune séquence retour fournie, donc 62 lignes aller uniquement ; zéro waypoint géocodé.
- Le catalogue global représente 5 311 occurrences et 1 404 noms normalisés uniques.

## Croisement nominal avec les arrêts DDD ArcGIS

Le croisement strict par nom normalisé donne :

| Statut | Noms uniques |
|---|---:|
| Nom exact avec candidat de localisation DDD unique | 18 |
| Plusieurs localisations DDD possibles | 23 |
| Aucun nom DDD exact | 1 360 |
| Libellé générique non géocodable | 3 |

Les 18 noms candidats comprennent notamment Cambérène, Case-Ba, Derklé, Golf, Marché Jeudi, Petit Mbao, Police des Parcelles Assainies, Poste Fann, Route de Malika, Rue 34 et Rue 9. D'autres candidats recouvrent plusieurs entités DDD portant le même nom : Allées Papa Guèye Fall (2), Gare de Keur Massar (2), Hôtel de Ville (5), Rocade Fann–Bel Air (2), Stade (4) et Terminus Gare des Parcelles Assainies (3). Même les 18 candidats restent REVIEW_ONLY : le nom commun ne prouve ni le point d'embarquement AFTU/TATA, ni l'actualité de l'arrêt, ni son côté de chaussée.

## Détail des 18 candidats DDD à point unique

Le dernier artefact CI « aftu-tata-ddd-stop-name-crosswalk » (généré le 1er décembre 2026 à 16:53 UTC) permet de rendre les 18 candidats auditables. « Point unique » signifie ici une seule position candidate dans le crosswalk, pas une preuve que l'arrêt AFTU/TATA est le même quai, ni que les entités DDD portant le nom sont une seule installation. Les coordonnées sont des points DDD de référence, non des coordonnées validées pour AFTU/TATA.

| Nom AFTU/TATA normalisé | Point DDD candidat (lat, lon) | Entités DDD de support | Lignes DDD associées | Occurrences AFTU/TATA |
|---|---:|---:|---|---:|
| Allées Papa Guèye Fall | 14.678021, -17.441931 | 2 | 6, 121 | 9 |
| Cambérène | 14.773464, -17.418294 | 1 | 6 | 4 |
| Case-Ba | 14.756216, -17.429750 | 1 | 227 | 19 |
| Caserne Sapeurs-Pompiers | 14.761086, -17.437432 | 1 | 227 | 1 |
| Derklé | 14.724603, -17.457056 | 1 | 10 | 1 |
| Gare De Keur Massar | 14.785414, -17.309209 | 2 | 11, 227 | 48 |
| Golf | 14.776305, -17.393024 | 1 | 2 | 7 |
| Hotel De Ville | 14.671803, -17.432139 | 5 | 1, 4, 16A, 18, 121 | 2 |
| Marché Jeudi | 14.775779, -17.401428 | 1 | 2 | 2 |
| Petit Mbao | 14.749812, -17.334240 | 1 | 16B | 2 |
| Police des Parcelles Assainies | 14.750026, -17.447617 | 1 | 6 | 4 |
| Poste Fann | 14.695966, -17.465601 | 1 | 1 | 2 |
| Rocade Fann–Bel Air | 14.697832, -17.438535 | 2 | 16A, 18 | 5 |
| Route de Malika | 14.793653, -17.336456 | 1 | 227 | 2 |
| Rue 34 | 14.692639, -17.451660 | 1 | 4 | 3 |
| Rue 9 | 14.707770, -17.466238 | 1 | 4 | 2 |
| Stade | 14.678471, -17.447162 | 4 | 4, 7, 8, 12 | 2 |
| Terminus Gare des Parcelles Assainies | 14.760435, -17.439306 | 3 | 1, 23, 227 | 5 |

Priorité de revue : Gare De Keur Massar (48 occurrences), Case-Ba (19), Allées Papa Guèye Fall (9), Golf (7), Rocade Fann–Bel Air (5), Cambérène et Police des Parcelles Assainies (4 chacune). Cette priorité reflète seulement la fréquence des références dans le catalogue, pas une certitude de correspondance. Les candidats soutenus par plusieurs entités DDD (Hôtel de Ville, Stade, Terminus Gare des Parcelles Assainies, etc.) exigent une désambiguïsation par identifiant et quai avant tout usage.
## Croisement nominal avec OpenStreetMap

L'audit OSM du 1er décembre couvre 458 objets d'arrêt nommés dans l'emprise géographique définie par le workflow. Résultat du croisement strict :

| Statut | Noms uniques |
|---|---:|
| Objet OSM explicitement attribué AFTU/TATA et candidat unique | 0 |
| Référence OSM d'un autre réseau uniquement | 15 |
| Plusieurs objets dans une même zone | 11 |
| Plusieurs localisations distinctes | 13 |
| Aucun nom OSM exact | 1 362 |
| Libellé générique | 3 |

Un cas mérite une revue humaine : « Terminus Diamalaye » correspond à deux objets OSM explicitement tagués AFTU_TATA, l'un avec sourceNetwork=TATA et l'autre avec sourceNetwork=AFTU. Ils sont distants d'environ 547 mètres et forment deux clusters distincts. Le rapprochement ne peut donc pas choisir un point unique ; aucun des deux n'est transmis au routage.

Les 15 références OSM inter-réseaux sont principalement des objets DDD ou BRT portant un nom identique. Elles peuvent aider à orienter une enquête, mais elles ne deviennent pas des arrêts AFTU/TATA par simple égalité de nom. Les 11 cas multi-objets dans une même zone restent également ambigus : un nom de quartier ou de gare peut désigner plusieurs quais, entrées ou arrêts.

## Règles de traitement maintenues

- Les 18 correspondances DDD, les 15 références inter-réseaux OSM et tous les autres rapprochements restent des candidats de revue uniquement.
- Ne pas injecter les coordonnées DDD/OSM dans les arrêts AFTU/TATA sans preuve indépendante par identifiant de source, position d'arrêt et validation de terrain ou source opérateur actuelle.
- Ne pas déduire une séquence retour TATA à partir de l'aller ; ne pas inverser une ligne AFTU pour combler un horaire manquant.
- Ne pas géocoder les libellés génériques (« Arrêt », « Arrêt de bus », etc.) comme s'il s'agissait d'un point unique.
- Conserver les lignes AFTU aux horaires incomplets et la ligne 85-unverified en état non activé ; les maintenir hors des calculs d'itinéraires jusqu'à preuve.
- Les sources OSM restent soumises à leur attribution © OpenStreetMap contributors et à l'ODbL ; les identifiants OSM servent à la traçabilité, pas à une validation d'exploitation.

## Prochaines preuves nécessaires

1. Obtenir pour chaque ligne AFTU/TATA une liste d'arrêts datée et attribuable à l'opérateur, avec coordonnées de quai ou identifiants stables, dans les deux sens.
2. Vérifier les correspondances à Diamalaye sur le terrain ou auprès de l'opérateur afin de distinguer les deux emplacements.
3. Résoudre les homonymes DDD/OSM par position, côté de chaussée, sens et séquence, pas seulement par nom.
4. Compléter les horaires AFTU manquants et obtenir les retours TATA depuis une source fiable avant toute activation.

## Provenance et limites

Couverture et crosswalk DDD : artefacts CI du commit ee92ee26b3b7a062ead4e8f8f7ddeb7f338937f8, générés le 2026-12-01 à 16:53 UTC. SHA-256 ddd-stop-name-crosswalk.json : b0b2c7f057db9679a59577489bb5bc68fd2391445200ea8931be0b0dcd3df35b ; SHA-256 source-coverage.json : b4a5b9ab01856c894a59a969eb0b79b3654c2e1572b4be41e8510dcc6827bf63. Crosswalk OSM : artefact « aftu-tata-osm-stop-crosswalk » de la CI sur le commit ee92ee26b3b7a062ead4e8f8f7ddeb7f338937f8 (généré le 2026-12-01 à 16:51 UTC). Le dernier artefact compte 454 objets OSM nommés dans l'emprise (contre 454 dans le rapport intermédiaire précédent) ; les statuts du crosswalk restent 0 candidat explicitement AFTU/TATA, 15 références inter-réseaux, 11 groupes multi-objets dans une même zone, 13 groupes multi-localisations, 1 362 sans correspondance exacte et 3 libellés génériques.

Le crosswalk OSM de la dernière CI a pour SHA-256 ea42862154b28c39bb323715a2a97b41bbfacdb62f6df368b139e62fc07e4a88. Les deux croisements utilisent des noms normalisés exacts ; aucun géocodage flou ni rapprochement par proximité n'est utilisé pour attribuer les arrêts AFTU/TATA. Les décomptes de ces artefacts sont des mesures de recherche, pas une certification du réseau. Aucun ZIP source n'a été modifié, aucune donnée n'a été activée et aucune écriture en base ou publication n'a été effectuée.