# Triage opérationnel des lacunes — lignes, sens et horaires

**Date de calcul :** 10 décembre 2026  
**Branche :** `research/accelerate-network-coverage-schedules-gps-2026-12-10`  
**Source de calcul :** `docs/lacunes/lacunes-par-sens.csv` sur `main` (SHA blob `ed25a34c575bb062fea2560e7d0dc7a1c1aa7f8b`).  
**Périmètre :** audit interne uniquement. Ces fichiers ne sont pas lus par l'application voyageur.

## Résultat contrôlé

- 421 fiches de sens/variantes analysées ; 421 clés `fiche` uniques.
- 185 identifiants réseau/ligne regroupés pour priorisation.
- DDD : 305 occurrences couvertes, 447 partielles, 650 sans heure.
- AFTU : 487 couvertes, 688 partielles, 2409 sans heure.
- TATA : 0 occurrence classée comme arrêt dans cette matrice ; 1 458 repères/secteurs sont hors dénominateur et aucun horaire par arrêt n'est validé ici.

Les chiffres sont des occurrences dans les fiches du catalogue, pas des arrêts physiques uniques. Les lignes avec plusieurs variantes ou fiches de preuve peuvent compter plusieurs fois. Ne pas additionner les lignes sans tenir compte de cette granularité.

## Livrables

- `lacunes-par-sens-triage.csv` : les 421 fiches sources avec statut de séquence, statut horaire, priorité et indicateur de revue week-end.
- `priorisation-lignes.csv` : regroupement par réseau + code ligne, avec volumes et motifs.
- Le CSV source reste inchangé.

## Règles de classification

- `covered_in_matrix` : tous les rangs de la fiche ont des heures dans la matrice pour la portée régulière enregistrée ; cela ne prouve pas une grille complète toute la journée ni sa validité opérateur.
- `partial_in_matrix` : au moins un rang est couvert/partiel, mais la matrice signale une couverture incomplète.
- `no_stop_time` : des rangs d'arrêt sont répertoriés sans heure au rang.
- `no_stop_level_timetable` : aucune heure par arrêt n'est disponible pour cette fiche.
- Les repères, secteurs et simples origines ne sont jamais transformés automatiquement en arrêts.
- Les circuits restent des circuits ; aucune conversion artificielle en aller/retour.
- Les conflits de terminus, variantes et sources sont mis en revue prioritaire ; ils ne sont pas arbitrés automatiquement.

## Contrôles effectués

| Contrôle | Résultat |
|---|---:|
| Fiches lues | 421 |
| Clés fiche uniques | 421 |
| Groupes réseau/ligne | 185 |
| Totaux DDD conformes à la matrice | Oui |
| Totaux AFTU conformes à la matrice | Oui |
| TATA sans horaire par arrêt dans cette matrice | Oui |
| Fichier source modifié | Non |
| Données de production / horaires voyageurs modifiés | Non |

Ces contrôles valident l'extraction et le classement du registre existant. Ils ne valident pas encore l'exactitude terrain des séquences ni ne créent de nouvelles grilles horaires.
