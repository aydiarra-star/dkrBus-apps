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

Couverture et crosswalk DDD : artefact CI « aftu-tata-ddd-stop-name-crosswalk » (rapport généré le 2026-12-01 à 13:30 UTC). Crosswalk OSM : artefact « aftu-tata-osm-stop-crosswalk » de l'audit OSM en lecture seule sur le commit bfa76cb65588cc9fd46f35fbb1e086ffad081619 (rapport généré le 2026-12-01 à 13:59 UTC).

Les deux croisements utilisent des noms normalisés exacts ; aucun géocodage flou ni rapprochement par proximité n'est utilisé pour attribuer les arrêts AFTU/TATA. Les décomptes de ces artefacts sont des mesures de recherche, pas une certification du réseau. Aucun ZIP source n'a été modifié, aucune donnée n'a été activée et aucune écriture en base ou publication n'a été effectuée.