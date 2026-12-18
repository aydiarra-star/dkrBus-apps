# AFTU / TATA — audit de couverture directionnelle et file de géocodage (2026-12-18)

## Objet et règle d'admission

Cette note transforme l'artefact CI `aftu-tata-directional-source-coverage/source-coverage.json` (généré le 18 décembre 2026 à 15:28 UTC) en file de travail vérifiable. Elle ne constitue ni une validation d'itinéraire ni une autorisation d'activer des lignes dans le graphe voyageurs.

Règle stricte : une séquence de noms d'arrêts, même présente dans les deux sens et accompagnée d'horaires, reste documentaire tant que les arrêts individuels ne sont pas identifiés géographiquement et que la continuité physique des accès n'est pas vérifiée. Les libellés génériques « Arrêt de bus » ne sont pas des arrêts géocodables. Aucun horaire, arrêt, sens retour ou chemin piéton ne doit être extrapolé.

## Résultat de couverture

| Réseau | Lignes recensées | Deux sens présents | Deux sens avec horaires | Arrêts géocodés |
|---|---:|---:|---:|---:|
| AFTU | 29 | 27 | 18 | 0 |
| TATA | 62 | 0 séquence retour | 0 documenté dans cet audit | 0 |

- AFTU : 1 203 libellés génériques sont recensés dans les séquences sources. Onze lignes n'ont pas les deux sens avec leurs deux horaires : 74, 80, 83, 84, 85 (séquence non vérifiée), 86, 87, 88, 89, 90 et 91.
- TATA : les 62 lignes recensées ne présentent qu'une séquence aller. Cette séquence ne prouve pas le trajet retour.
- Aucun waypoint AFTU/TATA de cet artefact n'a de latitude/longitude fiable. Aucun de ces parcours ne doit donc être ajouté au graphe voyageurs sur la seule base de ce rapport.

## File AFTU — première vague de géocodage documentaire

Les 18 lignes ci-dessous ont une séquence aller, une séquence retour et des horaires présents dans les deux sens selon l'artefact. Elles sont classées par nombre croissant de libellés génériques, uniquement pour organiser une première revue manuelle moins coûteuse. Ce classement n'est pas un classement d'importance commerciale, de fréquentation ou de qualité de service.

| Ordre de revue | Ligne | Libellés génériques | Séquences aller/retour | Horaires aller/retour |
|---:|---:|---:|---|---|
| 1 | 58 | 19 | présents | présents |
| 2 | 71 | 26 | présents | présents |
| 3 | 82 | 37 | présents | présents |
| 4 | 41 | 44 | présents | présents |
| 5 | 67 | 46 | présents | présents |
| 6 | 62 | 47 | présents | présents |
| 7 | 75 | 47 | présents | présents |
| 8 | 65 | 55 | présents | présents |
| 9 | 68 | 61 | présents | présents |
| 10 | 57 | 62 | présents | présents |
| 11 | 64 | 65 | présents | présents |
| 12 | 70 | 73 | présents | présents |
| 13 | 30 | 81 | présents | présents |
| 14 | 66 | 83 | présents | présents |
| 15 | 72 | 96 | présents | présents |
| 16 | 81 | 100 | présents | présents |
| 17 | 73 | 112 | présents | présents |
| 18 | 79 | 149 | présents | présents |

### Procédure de revue pour chaque ligne

1. Conserver séparément les séquences publiées aller et retour ; ne jamais inverser automatiquement l'aller pour fabriquer le retour.
2. Remplacer chaque libellé générique par un arrêt précis uniquement avec une preuve indépendante (panneau, relevé terrain, coordonnées vérifiées ou source cartographique exploitable).
3. Dédupliquer les variantes de noms sans fusionner deux lieux distincts ; garder les cas ambigus en attente.
4. Vérifier l'ordre des arrêts et la géométrie de ligne dans les deux sens. Une proximité à une route ou à un arrêt DDD n'est pas une preuve d'identité.
5. Mesurer séparément l'accès piéton depuis/vers les arrêts et chaque correspondance. Aucun changement de réseau ne doit être créé sans chemin piéton vérifié.
6. Revoir les horaires et leur période de validité indépendamment de la géométrie. Un horaire présent dans la source n'est pas automatiquement un prochain départ temps réel.
7. N'admettre au graphe voyageurs que les tronçons qui satisfont toutes les validations requises ; garder le reste dans le catalogue documentaire avec son statut explicite.

## Lignes AFTU à compléter avant toute activation

- 74 et 80 : séquence retour absente ; horaires aller/retour absents dans l'artefact.
- 83, 84, 86, 87, 88, 89, 90 et 91 : deux séquences présentes, mais horaires absents dans les deux sens.
- 85 : séquences présentes mais marquées `UNVERIFIED_SOURCE_SEQUENCE`, sans horaires ; ne pas la traiter comme une ligne confirmée.

## TATA — règle de traitement

Les 62 fiches TATA restent des repères d'itinéraire à sens unique. La prochaine étape est de retrouver une preuve indépendante pour chaque séquence retour, puis de géocoder les arrêts. Aucun retour ne doit être créé par inversion de l'aller, même si les terminus paraissent symétriques.

## Livrable attendu de la revue

Pour chaque ligne et chaque sens : séquence sourcée, arrêt normalisé, identifiant stable, preuve de localisation, rang le long de la géométrie, statut de validation, horaire et période de validité lorsqu'ils existent, puis preuve d'accès piéton pour chaque correspondance envisagée. Les champs inconnus restent explicitement inconnus.

**Conclusion opérationnelle :** l'audit révèle une base documentaire AFTU plus avancée que TATA sur les deux sens et les horaires, mais aucun arrêt AFTU/TATA n'est géocodé dans cet artefact. La priorité immédiate est donc une revue des arrêts, en commençant par la ligne 58, et non l'injection automatique de 18 lignes dans le calculateur.


## Dossier détaillé — AFTU 58 (première ligne de revue)

Sources de travail internes utilisées : inventaire de couverture des panneaux et artefact de rapprochement AFTU/TATA–DDD produits par la CI du 18 décembre 2026. Les listes directionnelles proviennent d'une source secondaire de parcours ; elles restent des pistes documentaires, pas des données publiques certifiées.

### Séquences et terminus à distinguer

| Sens source | Fiche | Arrêts listés | Premier libellé | Dernier libellé |
|---|---|---:|---|---|
| Aller | `aftu:58/3` | 39 | Arrêt De Bus | Bvar. Tapée / Rue 18 |
| Retour | `aftu:58/4` | 43 | Bvar. Tapée / Av. Diop | Arrêt De Bus |

Les libellés de terminus ne sont pas strictement symétriques dans les deux fiches : « Bvar. Tapée / Rue 18 » à l'aller et « Bvar. Tapée / Av. Diop » au retour. Ne pas fusionner ces points sans preuve qu'ils désignent le même quai ou un accès piéton continu. Les libellés « Arrêt De Bus » en tête ou fin de liste ne permettent pas d'identifier un arrêt.

### Résultat du rapprochement de noms

Pour les occurrences des deux listes directionnelles dans le crosswalk AFTU/TATA–DDD :

| Statut | Occurrences | Interprétation |
|---|---:|---|
| Libellé générique sans géocodage | 19 | « Arrêt De Bus », impossible à localiser par le nom |
| Nom avec plusieurs lieux DDD possibles | 2 | « Ucad », 7 candidats DDD ; ambigu |
| Aucun nom DDD exact | 61 | Pas de correspondance exacte exploitable |
| Correspondance exacte DDD unique | 0 | Aucun arrêt ne peut être retenu automatiquement |

Le point « Avenue Bourguiba » apparaît dans le corridor AFTU publié, avec 36 candidats DDD : c'est un repère de corridor trop étendu, pas un arrêt précis. Il ne résout donc pas le géocodage de la ligne.

### Écart à réconcilier entre deux inventaires

L'export de couverture des panneaux contient 22 occurrences « Arrêt De Bus » sur les 82 rangs (10 dans la fiche aller, 12 dans la fiche retour), alors que le crosswalk directionnel ne comptabilise que 19 occurrences génériques. Trois libellés génériques de bord de séquence ne sont pas représentés dans le crosswalk : deux au début de l'aller et un à la fin du retour. Il faut conserver les deux comptes et corriger la règle d'extraction ou son périmètre avant de considérer le décompte des arrêts génériques comme réconcilié.

### Décision pour le calculateur

- La ligne 58 ne doit pas encore être injectée dans le graphe voyageurs, même si les deux séquences et les horaires apparaissent dans l'audit de couverture.
- Garder les 39 et 43 rangs séparés ; ne pas inverser une séquence ni combler les rangs génériques.
- Priorité de terrain/documentation : identifier les deux terminus côté Boulevard de la Tapée, puis les arrêts nommés le long de la RN1, SIPS, Pikine, Bourguiba et UCAD. Ce sont des secteurs de recherche, pas des coordonnées ni des correspondances validées.
- Toute correspondance avec DDD reste bloquée tant que l'identité exacte du point, le côté de voirie, le sens et l'accès piéton ne sont pas vérifiés.

**Bilan de la première revue :** la ligne 58 dispose d'une matière directionnelle exploitable pour organiser la vérification, mais le rapprochement actuel n'a identifié aucun arrêt DDD unique. La suite utile est une vérification d'arrêts sur preuves indépendantes, pas une activation prématurée de la ligne.
