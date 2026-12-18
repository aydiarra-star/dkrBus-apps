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

## Classement automatique AFTU — couverture documentaire, pas priorité opérationnelle

Les 18 lignes ci-dessous ont une séquence aller, une séquence retour et des horaires présents dans les deux sens selon l'artefact. Elles sont classées par nombre croissant de libellés génériques, uniquement comme tri mécanique de l'artefact. Ce classement ne tient pas compte des conflits d'identité et ne fixe pas l'ordre réel des travaux. En particulier, l'entrée étiquetée 58 arrive première par ce seul indicateur, mais correspond à des fiches secondaires et ne résout pas l'identité catalogue actuelle de la liaison SAHM–COMICO.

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

**Conclusion opérationnelle :** l'audit révèle une base documentaire AFTU plus avancée que TATA sur les deux sens et les horaires, mais aucun arrêt AFTU/TATA n'est géocodé dans cet artefact. Le classement automatique ne suffit pas à choisir la prochaine ligne à activer : chaque fiche doit d'abord être confrontée à l'identité et au corridor officiels. La ligne 58 est explicitement exclue d'une géolocalisation de sa fiche secondaire Mbao–Gueule Tapée tant que le conflit d'identité n'est pas levé.


## Dossier documentaire — fiches secondaires étiquetées 58 (quarantaine)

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

### Deux inventaires distincts — ne pas fusionner les rangs

Le crosswalk directionnel généré depuis `src/data/aftu-58-directions.json` compte 19 occurrences « Arrêt De Bus » (8 dans l'aller, 11 dans le retour). L'export de couverture des panneaux contient également deux fiches de 39 et 43 rangs, mais avec 22 occurrences « Arrêt De Bus » (10 dans la fiche `aftu:58/3`, 12 dans `aftu:58/4`) et des libellés de tête/fin différents. Ces deux exports ont le même nombre total de rangs, mais ils ne portent pas les mêmes libellés : ce sont des inventaires de provenance distincte, pas une même séquence que l'on peut aligner rang par rang. L'écart de trois libellés génériques doit donc être traité comme une divergence entre inventaires, et non comme trois arrêts manquants dans le crosswalk. Aucune fusion n'est autorisée sans source de rattachement.

### Conflit de numérotation et de corridor — AFTU 57/58

Le dernier recoupement du dépôt distingue désormais trois pièces qui ne doivent pas être fusionnées :

- **Catalogue AFTU actuel :** la ligne 57 est libellée SAHM–COMICO ; la ligne 58 est libellée Diamalaye–Cité Gendarmerie.
- **Guide JOJ et anciennes pièces du projet :** ils associent encore le numéro 58 à SAHM–COMICO.
- **Fiche détaillée AFTU 58 :** elle décrit un autre corridor, Mbao–SHAM / Fass Mbao–SHAM.

La séquence de **49 arrêts SAHM → COMICO Yeumbeul**, validée dans le projet le 8 décembre 2026, reste une pièce indépendante. Elle ne permet pas, à elle seule, de trancher entre les numéros 57 et 58. Le sens opposé est annoncé avec 41 arrêts, mais sa capture est partielle. La fréquence de 9 minutes reste une information rapportée au projet, non une grille opérateur vérifiée indépendamment.

Les fiches secondaires étiquetées « 58 » de la source Moovit décrivent pour leur part Mbao ↔ Gueule Tapée (39 et 43 rangs). Elles ne doivent être assimilées ni à la fiche détaillée AFTU 58 Mbao–SHAM, ni à la séquence indépendante SAHM–COMICO.

**Décision d'identité :** ne pas attribuer automatiquement la séquence de 49 arrêts à la ligne 57 ou à la ligne 58. Dans le calculateur documentaire, elle est conservée sous l'identité **« SAHM–COMICO · numéro à confirmer »**, avec un seul sens candidat, sans coordonnées et sans accès physique confirmé. La fréquence rapportée de 9 minutes reste candidate et n'est attachée à aucun numéro de ligne. Les 39/43 rangs Moovit restent en quarantaine ; aucun horaire de cette source n'est importé.

### Décision pour le calculateur

- La séquence SAHM–COMICO de 49 arrêts est exploitable comme trajet direct documentaire candidat sous un numéro non résolu ; elle n'entre pas dans le graphe voyageurs confirmé.
- Aucun retour COMICO → SAHM n'est créé à partir de la liste partielle de 41 arrêts.
- Les lignes 57 et 58 du catalogue gardent leurs identités actuelles ; aucune des séquences contradictoires ne leur est automatiquement attribuée.
- Les 39 et 43 rangs des fiches Moovit restent séparés ; pas d'inversion, pas de fusion, pas d'horaire ni de géolocalisation inférés.
- Toute correspondance avec DDD reste candidate tant que l'identité exacte du point, le côté de voirie et le cheminement piéton ne sont pas vérifiés.

**Bilan :** l'entrée « 58 » du tri de couverture n'est pas une priorité d'activation. La progression correcte consiste à garder les trois pièces séparées, à exploiter uniquement la séquence SAHM–COMICO sous son identité non numérotée, puis à résoudre la numérotation avec une preuve opérateur ou terrain.
