# Audit de validation des quatre archives GTFS PassBi — 2026-12-01

## Portée et source

Rapport généré à partir de l'artefact CI `passbi-four-feed-validation` du commit `e689f5d2b55b8260198f4689143631ffe337d124`, dépôt source `impactsolutionsas/passbi_core`, commit épinglé `7a2b99824699cb10daf69852c8fbecb746200d77`.

Les quatre archives ont été téléchargées, normalisées, mises en staging isolé et soumises au validateur GTFS. Aucune publication n'a été effectuée. Le manifeste conserve les dates calendaires sources. Le mode `ROLLING`, le statut produit `ACTIVE` et la sémantique `SCHEDULED_ONLY` ne prouvent pas que les services circulent aujourd'hui.

## Résultats structurels

| Réseau | Routes | Arrêts | Trips après normalisation | Stop times | Erreurs | Avertissements |
|---|---:|---:|---:|---:|---:|---:|
| AFTU | 73 | 2 401 | 9 941 | 643 602 | 0 | 189 |
| BRT | 2 | 79 | 4 036 | 58 674 | 0 | 88 |
| DDD | 53 | 1 277 | 9 196 | 314 029 | 0 | 92 |
| TER | 6 | 26 | 571 | 7 319 | 0 | 13 |

Les quatre archives sont structurellement valides dans le périmètre contrôlé. Elles ne sont pas déclarées prêtes pour la production : le validateur ne certifie ni droits de réutilisation, ni accord des opérateurs, ni actualité des horaires, ni exploitation effective.

## Avertissements par réseau

### AFTU — 189 avertissements
- 3 routes sans trip.
- 186 arrêts sans référence dans un `stop_time`.
- Normalisation : 738 trips sans stop_times, 289 avec séquences d'arrêts dupliquées et 109 avec ordre temporel invalide ; 1 136 trips exclus au total.
- 2 401 arrêts et 73 routes restent présents dans le flux validé ; la présence d'un arrêt dans `stops.txt` n'établit pas qu'il est desservi.

### BRT — 88 avertissements
- 1 URL d'agence manquante.
- 51 extensions de type de véhicule non standard.
- 36 arrêts sans référence dans un `stop_time`.
- Aucun trip n'a été exclu par les trois contrôles de normalisation indiqués dans le rapport.
- Le calendrier utilise des exceptions de service ; l'absence de lignes dans `calendar.txt` n'est pas assimilée à une absence de service, puisque `calendar_dates.txt` est présent.

### DDD — 92 avertissements
- 1 route sans trip.
- 91 arrêts sans référence dans un `stop_time`.
- 333 trips sans stop_times exclus pendant la normalisation.
- Aucun doublon de séquence ni ordre temporel invalide supplémentaire signalé par ces contrôles.

### TER — 13 avertissements
- 13 arrêts sans référence dans un `stop_time`.
- 1 trip avec ordre temporel invalide exclu pendant la normalisation.

## Décisions de sûreté des données

1. Conserver les quatre flux en staging privé et les dates sources intactes.
2. Ne pas supprimer automatiquement les arrêts non référencés : ils peuvent être des objets historiques, incomplets ou non utilisés par le feed ; leur statut doit être examiné à la source.
3. Ne pas reconstruire les trips exclus et ne pas réordonner les séquences automatiquement.
4. Ne pas transformer les calendriers expirés en preuve d'exploitation actuelle. Les panneaux restent strictement `SCHEDULED_ONLY`, sans GPS ni temps réel.
5. Maintenir `production_ready=false` tant que droits, accord opérateur, fraîcheur et validation métier ne sont pas établis.
6. Ne pas publier les données depuis ce rapport ; `publication_performed=false`.

## Conclusion

Les quatre archives passent les contrôles structurels automatisés avec zéro erreur bloquante, mais totalisent 382 avertissements et conservent des exclusions de trips. Ce résultat valide le traitement technique et le staging, pas la fiabilité opérationnelle des horaires ou l'exhaustivité des arrêts. Le prochain lot doit prioriser l'analyse des arrêts sans service et la traçabilité des trips exclus, sans altérer les archives d'origine.
