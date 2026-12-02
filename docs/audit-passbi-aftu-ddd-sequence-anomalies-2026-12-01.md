# PassBi — audit détaillé des anomalies de séquences AFTU/DDD

Date : 2026-12-01  
Commit source de l'artefact : `ad5c3455ec93c3097999d5e59e2aa64e4abd4703`  
Artefact analysé : `passbi-staged-candidates`, ZIP sources et `normalization.json`.  
Portée : lecture seule des archives originales. Aucun horaire, ordre, arrêt ou identifiant n'a été modifié.

## Méthode

Les trajets ont été regroupés par `route_id` et `direction_id` natifs. Pour les séquences dupliquées, les valeurs `stop_sequence` ont été contrôlées dans chaque `trip_id`. Pour les retours horaires, les passages adjacents ont été comparés dans l'ordre numérique de `stop_sequence`. Les valeurs 0/1 ne sont pas interprétées comme « aller » ou « retour ».

## AFTU — anomalies de séquence reproductibles

| Route GTFS | direction_id | Trajets source | Trajets avec anomalie | Séquence concernée |
|---|---:|---:|---:|---:|
| AFTU_43 | 1 | 73 | 73 | 49 |
| AFTU_59 | 0 | 71 | 71 | 50 |
| AFTU_80 | 0 | 63 | 63 | 90 |
| AFTU_84 | 0 | 82 | 82 | 40 |

Le contrôle sur l'ensemble des trajets de chaque groupe confirme que l'anomalie est présente dans tous les trajets du groupe, et non uniquement dans l'échantillon inspecté.

Les exemples de lignes source montrent que les deux arrêts portant le même numéro de séquence sont distincts :

- AFTU_43, trip `AFTU_43_Comico_1`, séquence 49 : arrêts `A_1051` à 06:07:48 (distance 16.97898) et `A_1166` à 06:09:25 (distance 17.4132).
- AFTU_59, trip `AFTU_59_Diamalaye_1`, séquence 50 : `A_433` à 06:39:35 (13.693) et `A_437` à 06:41:04 (14.043).
- AFTU_80, trip `AFTU_80_Diamalaye_1`, séquence 90 : `A_254` à 07:02:34 (23.82345) et `A_470` à 07:03:20 (24.05391).
- AFTU_84, trip `AFTU_84_UCAD_1`, séquence 40 : `A_772` à 06:40:32 (22.44157) et `A_475` à 06:41:40 (22.96581).

Ces paires sont des arrêts distincts, avec des horaires et distances qui progressent. Il ne s'agit pas de doublons de lignes identiques que l'on pourrait dédupliquer sans décision métier. Réattribuer les rangs de séquence serait une reconstruction et n'est donc pas effectué.

## AFTU 84 — ordre horaire non monotone

Pour les 109 trajets de `AFTU_84`, `direction_id=1`, l'anomalie se situe à la fin de la séquence : le passage à `stop_sequence=73` est antérieur à celui de `stop_sequence=72`.

Exemple `AFTU_84_Jaxaay_1` :

| Rang | Arrêt | Heure | shape_dist_traveled |
|---:|---|---|---:|
| 72 | A_293 | 07:48:53 | 36.569 |
| 73 | A_292 | 07:48:22 | 36.39179 |

Les deux signaux régressent ensemble : l'heure recule de 31 secondes et la distance de forme de 0.17721. Les 109 trajets ont une régression au même couple de rangs 72/73 ; les heures varient par trajet. Le dérivé horaire les maintient en quarantaine. Aucun échange de rang ni de passage n'est tenté.

## AFTU — absences de stop_times par direction

Le rapport de normalisation confirme notamment :

- AFTU_31, direction 0 : 85/85 trajets sans stop_times ; direction 1 : 75 trajets conservés.
- AFTU_38, direction 1 : 71/71 sans stop_times.
- AFTU_41, direction 1 : 70/70 sans stop_times.
- AFTU_46, direction 1 : 73/73 sans stop_times.
- AFTU_52, directions 0 et 1 : 99/99 et 91/91 sans stop_times.
- AFTU_53, direction 0 : 89/89 sans stop_times.
- AFTU_57, direction 0 : 91/91 sans stop_times.
- AFTU_69, direction 1 : 69/69 sans stop_times.

Les identifiants complets restent dans `normalization.json` sous `route_direction_audit[].excluded_trip_ids` et `excluded_trip_ids`. L'absence de passages ne permet pas de reconstruire les horaires.

## DDD — anomalies et exclusions

- Route `D217OT`, direction 1 : quatre trajets sans stop_times : `DDD_217_THIAROYE_DIMANCHE_27` à `_30`. Les 97 autres trajets de cette direction restent dans le dérivé.
- Route `D311TT`, direction 1 : 41/41 trajets sans stop_times.
- Route `D323PT`, directions 0 et 1 : 144/144 trajets sans stop_times dans chaque direction.

Les routes et leurs métadonnées sont conservées. Les trajets sans passages restent exclus du dérivé de calcul des départs.

## Décisions

1. Maintenir les exclusions AFTU/DDD existantes : les anomalies sont confirmées dans les ZIP sources.
2. Ne pas renuméroter les séquences 49, 50, 90 ou 40 : les arrêts concernés sont distincts.
3. Ne pas permuter les passages 72/73 de AFTU_84 : la correction demanderait une preuve indépendante de l'ordre réel.
4. Ne pas fabriquer de stop_times pour les groupes qui en sont dépourvus.
5. Conserver les identifiants, les archives sources et les rapports par route/direction pour revue ultérieure.

## Reproductibilité

L'analyse a été effectuée sur les `source.zip` inclus dans l'artefact GitHub Actions `passbi-staged-candidates` et recoupée avec les rapports `normalization.json`. Les empreintes source sont présentes dans ces rapports. Ce document est une pièce d'audit, pas une autorisation de publication ou d'activation.


## Complément de contrôle global AFTU — archive source brute

Contrôle indépendant effectué le 2026-12-02 directement sur `gtfs_AFTU.zip` dans l'archive PassBi, avant normalisation.

- SHA-256 de `gtfs_AFTU.zip` : `7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428`.
- 73 lignes dans `routes.txt` ; 72 identifiants de route disposent de trips, chacun avec `direction_id=0` et `direction_id=1`. `AFTU_47` est présent dans `routes.txt` mais n'a aucun trip dans `trips.txt`.
- 11 077 trips source et 677 918 lignes `stop_times`.
- 738 trips sans aucun `stop_times`.
- 289 trips avec des valeurs `stop_sequence` dupliquées, tous concentrés dans les quatre groupes AFTU_43 dir 1, AFTU_59 dir 0, AFTU_80 dir 0 et AFTU_84 dir 0.
- 109 trips avec une régression horaire, tous dans AFTU_84 dir 1.
- Après exclusion séparée de ces trois catégories non chevauchantes (738 + 289 + 109), 9 941 trips restent dans le dérivé horaire.

Le comptage confirme les exclusions déjà consignées dans le rapport de normalisation. Il ne justifie aucune correction de la source : les 289 trips à rangs dupliqués contiennent des arrêts distincts, et les 109 trips AFTU_84 dir 1 présentent une régression conjointe de l'heure et de la distance à la séquence 72/73.
