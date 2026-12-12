# Audit de couverture du manifeste des lignes passagers — 12 décembre 2026

## Périmètre exact

Audit statique en lecture seule du fichier `src/data/mobility-lines.json` sur le `main` après la fusion de la PR #384.

Ce fichier contient 110 entrées dans le périmètre examiné : 73 AFTU et 37 DDD. **Ces chiffres décrivent uniquement ce manifeste et ne doivent pas être présentés comme le nombre total de lignes du catalogue applicatif**, qui agrège d'autres registres et sources.

Aucune donnée voyageur, séquence, géométrie, fréquence ou horaire n'a été modifié.

## Résultat quantitatif

| Réseau dans ce manifeste | Entrées | Avec séquence `waypoints` non vide | Sans séquence `waypoints` |
|---|---:|---:|---:|
| AFTU | 73 | 65 | 8 |
| DDD | 37 | 15 | 22 |
| Total du fichier | 110 | 80 | 30 |

Dans ce fichier, les 8 entrées AFTU sans séquence ni URL de fiche détaillée sont les codes **84, 85, 86, 87, 88, 89, 90 et 91**.

Les 22 entrées DDD sans séquence ni URL de fiche détaillée sont les codes **2, 5, 6, 8, 9, 10, 12, 16A, 16B, 18, 20, 23, 121, 208, 217, 218, 227, 232, 233, 502, 503 et TO1**.

Le code 501 DDD est bien présent dans le manifeste avec six repères textuels issus de la publication DDD ; il ne possède pas de coordonnées certifiées par cette seule séquence.

## Ce que ces chiffres signifient — et ne signifient pas

- Une séquence `waypoints` non vide est une liste textuelle de repères. Elle ne prouve pas à elle seule une géométrie routière, une séquence de retour, un horaire ou une fréquence.
- L'absence de `waypoints` dans ce fichier ne prouve pas que la ligne n'existe pas, qu'elle est inactive ou qu'aucune donnée ne se trouve dans un autre registre du dépôt.
- Le manifeste ne contient pas de champ `returnWaypoints` pour les entrées examinées. Il est donc impossible de déduire, à partir de ce fichier seul, que le retour est absent de toute l'application.
- Le champ `consultedAt` de toutes les 110 entrées est antérieur au 1er décembre 2026. C'est un signal de priorité pour recontrôler les sources ; ce n'est pas une preuve que les publications officielles ont changé depuis la consultation.
- Les contradictions des lignes AFTU 1, 24, 58, 84, 90 et 91 et les conflits DDD 217/218/233 doivent rester visibles dans les registres internes tant qu'ils ne sont pas résolus par une preuve documentaire explicite.

## Ordre de travail recommandé

### Priorité 1 — compléter les preuves de lignes déjà identifiées comme lacunaires

1. AFTU 84–91 : obtenir les fiches détaillées officielles et réconcilier les numéros avant d'attacher des séquences. Ne pas décaler automatiquement les identifiants.
2. DDD 217, 218 et 233 : reprendre les conflits d'identité déjà signalés, sans remplacer une fiche par une autre.
3. DDD 227 et 232 : vérifier l'identité, les repères et la provenance avant toute activation.
4. AFTU 90 : préserver la fiche directionnelle historique 82/82 même si le manifeste courant ne contient pas ses waypoints.

### Priorité 2 — compléter le manifeste DDD

Examiner les entrées sans séquence (2, 5, 6, 8, 9, 10, 12, 16A, 16B, 18, 20, 23, 121, 208, 502, 503 et TO1), en commençant par la disponibilité de fiches DDD officielles et leur identité. Les codes 217, 218, 227, 232 et 233 restent soumis à l'audit de conflits de priorité 1.

### Priorité 3 — réactualiser les preuves

Reconsulter les pages officielles et dater la consultation de chaque fiche effectivement ouverte. Ne pas changer `consultedAt` simplement parce qu'un audit a été réalisé sur le fichier JSON : la date doit refléter la consultation réelle de la source correspondante.

## Conditions d'activation dans l'application

Une ligne ne doit être promue dans le calculateur ou sur la carte que si son identifiant, ses terminus, son sens, ses arrêts, sa géométrie et la provenance de ces éléments sont cohérents. Les deux sens doivent être établis indépendamment. Les horaires et fréquences nécessitent leurs propres preuves.

Les sources et notes de provenance restent internes au dépôt et ne doivent pas être exposées dans l'interface publique.

## Référence de données

- Fichier audité : `src/data/mobility-lines.json`
- Commit de base : fusion de l'audit AFTU #384, `1d25a9002fb18d116c5eec9c8a8f45a942ce8dfa`
- Méthode : lecture JSON, comptage des entrées par réseau, des tableaux `waypoints` non vides, des URL `detailSourceUrl` et des dates `consultedAt`.
