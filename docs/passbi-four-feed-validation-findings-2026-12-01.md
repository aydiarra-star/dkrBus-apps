# PassBi — résultats de validation réelle des quatre archives

Date du contrôle : 2026-12-01  
Dépôt source : `impactsolutionsas/passbi_core`  
Commit source épinglé : `7a2b99824699cb10daf69852c8fbecb746200d77`

## Vérification de provenance et intégrité des téléchargements

Les quatre téléchargements ont réussi et leurs tailles/SHA-256 correspondent aux empreintes épinglées dans l'importeur. Les archives originales ont été conservées dans l'artefact CI `passbi-source-archives` pour audit. Aucune archive n'a été réécrite.

| Réseau | Routes | Arrêts | Trips | Stop times | Taille source | SHA-256 |
|---|---:|---:|---:|---:|---:|---|
| DDD | 53 | 1 277 | 9 529 | 314 029 | 2 635 299 | `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159` |
| AFTU | 73 | 2 401 | 11 077 | 677 918 | 10 693 791 | `7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428` |
| BRT | 2 | 79 | 4 036 | 58 674 | 520 189 | `f5e27b7ee446d52a6c32961db3684637cb0ebb319bb80883c82bcc47104e46c4` |
| TER | 6 | 26 | 572 | 7 332 | 109 650 | `09cb31f4291b28aae072b9b053dc31d06154a7eeb8c212b4bc08825823197408` |

Les compteurs ci-dessus sont ceux des archives sources, pas des horaires publiés dans l'application.

## Résultat du validateur strict

| Réseau | Erreurs | Avertissements | Résultat |
|---|---:|---:|---|
| DDD | 342 | 92 | staging bloqué |
| AFTU | 1 723 | 166 | staging bloqué |
| BRT | 12 | 36 | staging bloqué |
| TER | 1 | 13 | staging bloqué |

La correction de lecture du fichier `calendar_dates.txt` est désormais appliquée en mémoire : DDD et AFTU ont un en-tête séparé par `;` alors que les lignes de données sont séparées par des virgules. Les ZIP originaux restent inchangés.

## Anomalies à traiter avant publication

### DDD
- 333 trips de la source ne possèdent aucune ligne `stop_times` : ils ne peuvent pas alimenter un compte à rebours. Ils doivent rester identifiés comme trips sans horaire, et non recevoir des heures inventées.
- 8 séquences présentent un recul d'heure au passage de minuit (ex. départ/arrivée après 23 h suivi d'une heure 00 h). Le flux n'encode pas ces heures sous la forme GTFS supérieure à 24 h. Ces trips doivent être normalisés dans une vue dérivée auditée ou exclus des panneaux jusqu'à correction.

### AFTU
- Des séquences d'arrêt sont dupliquées dans plusieurs trips. Exemple vérifié sur `AFTU_43_Comico_1` : les séquences 49 sont toutes deux présentes, mais les heures et `shape_dist_traveled` progressent dans l'ordre source (06:07:48 puis 06:09:25 ; 16.97898 puis 17.4132). Cela fournit une piste d'ordre, pas une autorisation de réécrire `stop_sequence`.
- 6 géométries ont aussi des `shape_pt_sequence` dupliqués. Les distances progressent dans l'ordre source, mais ces formes ne doivent pas être publiées sans une règle stable d'ordre et un test dédié.
- La table tarifaire `fare_rules.txt` est volumineuse ; ses références doivent rester contrôlées indépendamment des horaires.

### BRT
- `agency_url` est vide.
- `stops.txt` contient une colonne fournisseur `vehicle_type` non encore prise en charge.
- 10 géométries présentent une distance `shape_dist_traveled` non croissante. Les horaires et les formes doivent être distingués : ne pas utiliser cette distance comme ordre de forme si elle n'est pas monotone.

### TER
- Une ligne terminale présente `departure_time` antérieur à `arrival_time` (trip `2025-34-2:54:00 PM-8b77441c-ffee-517b-d612-ca0065bf559c`, séquence 13). La ligne indique `pickup_type=1` et `drop_off_type=1`, donc elle n'est pas embarquable ; elle reste néanmoins une anomalie source à documenter.

## Décision de sécurité

Les quatre archives ont été téléchargées et authentifiées, mais **aucun des quatre feeds n'a été accepté dans le staging** à ce contrôle. Le validateur bloque volontairement les anomalies non résolues. Aucun snapshot, aucune publication, aucune donnée Supabase et aucun affichage PassBi de production n'ont été modifiés.

Le mode `ACTIVE/ROLLING` est bien pris en charge par le pipeline, mais il ne dispense pas de contrôler l'intégrité des horaires, des directions et des géométries. La prochaine étape est un lot de normalisation dérivée et testée, en conservant les ZIP sources intacts et en traçant chaque exclusion/correction.
