# AFTU / TATA — contrôle du croisement actif par terminus

Date : 2 décembre 2026  
SHA de base contrôlé : `1b63bbae2b82cc879f7a7206848566dad371fc83`  
Périmètre : lecture seule des deux catalogues actifs. Aucun itinéraire, arrêt, horaire ou statut d'exploitation n'a été modifié.

## Sources exactes

- `src/data/mobility-lines.json` — blob `a4556e1b1c17d6b4a0a4b997299594d042037624` (72 lignes AFTU).
- `src/data/tata-lines.json` — blob `d0ba9f6840a8336e9a71cc9b93e7684b5252e7a9` (62 fiches TATA secondaires).

Normalisation des terminus et des étapes : Unicode NFD, minuscules, accents supprimés, ponctuation convertie en espaces, espaces compactés. La comparaison d'étapes utilise une plus longue sous-séquence commune (LCS). Un résultat mesure uniquement un alignement textuel ordonné ; il ne valide ni les arrêts physiques, ni les rues empruntées, ni la date d'exploitation, ni l'identité de service.

## Résultat global recalculé

- 31 codes ont des terminus normalisés égaux dans le même sens ou inversés.
- 27 paires ont les mêmes terminus dans le même sens.
- 4 paires ont des terminus inversés : 35, 61, 73 et 84.
- Parmi les 27 paires de même sens, 15 ont tous les repères TATA présents dans le même ordre dans la liste AFTU ; 12 en ont au moins un absent ou non aligné.
- La ligne 60 est maintenant dans le groupe « mêmes terminus, même sens » dans les deux fichiers actifs (Colobane → Bargny), avec seulement 4 repères TATA alignés sur 6. Elle était auparavant signalée comme inversion historique : cette divergence de version reste à faire confirmer à la source.
- La ligne 84 est un cas incomplet : la fiche AFTU ne contient aucun waypoint dans le catalogue actif. Son LCS est donc nul ; seule l'inversion des libellés de terminus est observable.

## Paires de même sens — 27 codes

| Code | Repères AFTU | Repères TATA | LCS | Repères TATA non alignés |
|---:|---:|---:|---:|---:|
| 1 | 21 | 18 | 12 | 6 |
| 4 | 10 | 8 | 8 | 0 |
| 30 | 18 | 6 | 5 | 1 |
| 33 | 18 | 16 | 16 | 0 |
| 34 | 10 | 7 | 7 | 0 |
| 36 | 18 | 14 | 10 | 4 |
| 39 | 15 | 11 | 8 | 3 |
| 40 | 11 | 9 | 9 | 0 |
| 41 | 21 | 18 | 18 | 0 |
| 43 | 15 | 12 | 8 | 4 |
| 44 | 13 | 8 | 7 | 1 |
| 45 | 34 | 31 | 31 | 0 |
| 46 | 20 | 15 | 13 | 2 |
| 48 | 12 | 9 | 9 | 0 |
| 49 | 22 | 19 | 18 | 1 |
| 50 | 20 | 17 | 17 | 0 |
| 51 | 10 | 7 | 7 | 0 |
| 55 | 13 | 11 | 10 | 1 |
| 56 | 12 | 10 | 10 | 0 |
| 60 | 11 | 6 | 4 | 2 |
| 62 | 18 | 17 | 16 | 1 |
| 66 | 23 | 21 | 21 | 0 |
| 76 | 12 | 10 | 10 | 0 |
| 78 | 12 | 10 | 9 | 1 |
| 79 | 15 | 4 | 4 | 0 |
| 80 | 17 | 15 | 15 | 0 |
| 83 | 14 | 12 | 12 | 0 |

« Repères TATA non alignés » = longueur TATA moins LCS. Une valeur zéro n'implique pas que la fiche TATA soit complète : la ligne 79, par exemple, n'aligne que 4 repères TATA face à 15 repères AFTU.

### Douze paires incomplètement alignées

Les codes sont 1, 30, 36, 39, 43, 44, 46, 49, 55, 60, 62 et 78. Les divergences de libellés et les étapes non alignées doivent être examinées sur les sources originales avant tout rapprochement d'arrêts. Les cas prioritaires restent 1, 30, 36, 39, 43 et 44.

## Terminus inversés — 4 codes

| Code | AFTU | TATA | Repères TATA / AFTU | LCS dans l'ordre TATA |
|---:|---|---|---:|---:|
| 35 | Ngor → Pikine Texaco | Pikine Texaco → Ngor | 8 / 10 | 8 |
| 61 | Almadies → Keur Massar | Keur Massar → Almadies | 9 / 10 | 8 |
| 73 | Lac Rose → Poste Thiaroye | Poste Thiaroye → Lac Rose | 8 / 10 | 8 |
| 84 | UCAD → Jaxaay | Jaxaay → UCAD | 8 / 0 | 0 |

Pour 35, 61 et 73, les étapes TATA s'alignent mieux dans le même ordre que dans l'ordre inversé de la liste AFTU. Il est donc interdit de retourner automatiquement les tableaux AFTU ou de déduire une séquence retour. Pour 84, aucune liste AFTU de points n'est présente : ne rien reconstituer.

## Décisions

1. Les 31 rapprochements restent des candidats de revue, pas des identités de lignes certifiées.
2. Les 15 inclusions ordonnées ne valident pas la complétude ni l'actualité des fiches TATA.
3. Les 12 divergences de séquence et les 4 terminus inversés restent non résolus.
4. Le code 60 doit être vérifié auprès de la source, compte tenu de l'écart avec l'audit historique.
5. Les fiches TATA restent unidirectionnelles/secondaires ; aucun retour ne doit être fabriqué.
6. Aucune correspondance issue de cette analyse ne doit alimenter le calculateur, le suivi LIVE ou les horaires.
7. Les points cartographiques schématiques restent distincts des séquences opérateur et des arrêts certifiés.

Aucune base active, aucun secret, déploiement, publication ou archive source n'a été touché.


## Addendum du 2 décembre 2026 — requalification des quatre inversions apparentes

Une vérification directe des fiches AFTU publiées corrige l'interprétation du tableau précédent. Pour les lignes 35, 61 et 73, les champs généraux `origin` / `destination` du catalogue AFTU sont inversés par rapport à l'ordre explicite de la fiche détaillée :
- 35 : la fiche AFTU décrit Pikine Texaco → Ngor ;
- 61 : la fiche AFTU décrit Keur Massar → Almadies ;
- 73 : la fiche AFTU décrit Poste Thiaroye → Lac Rose.

Les séquences TATA disponibles suivent également ces directions. Il faut donc requalifier ces trois cas en **incohérences de métadonnées AFTU**, et non en preuves d'une séquence TATA dans le sens opposé. Ne pas inverser les waypoints.

Pour la ligne 84, le catalogue AFTU ne contient aucun waypoint. Le document historique TATA consulté présente des sections tarifaires UCAD ↔ Jaxaay, et non une séquence complète d'arrêts. Le cas est donc **sans preuve de séquence directionnelle**, et non une inversion démontrée.

Rapport détaillé et sources consultées : `docs/audit-aftu-tata-apparent-inversions-35-61-73-84-2026-12-02.md`.

Le tableau historique ci-dessus conserve les valeurs brutes du croisement terminus, mais sa section « Terminus inversés — 4 codes » doit être lue à la lumière de cette requalification.
