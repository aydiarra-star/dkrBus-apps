# PassBi — ingestion ACTIVE/ROLLING et affichages horaires

Date : 2026-12-01  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
PR : #286

## Décision de calendrier

Le pipeline reconnaît désormais deux modes explicites :

- `FIXED` (défaut) : les dates de validité source déterminent l'état effectif du dataset.
- `ROLLING` : si le statut déclaré est `ACTIVE` et que `valid_from` est atteint, le motif hebdomadaire GTFS peut être appliqué aux jours correspondants, même si `valid_until` source est passé.

Les champs `valid_from`, `valid_until` et `validity_status` restent inchangés et traçables. Le catalogue calcule séparément `effective_validity_status`. Le mode roulant ne modifie ni les dates GTFS, ni les exceptions calendaires datées, ni les heures des trips.

Le mode roulant n'est pas une observation d'exploitation : il rend le motif hebdomadaire utilisable selon la décision produit. Les horaires restent `SCHEDULED`, jamais `REAL_TIME`.

## Import reproductible

Commande :

```bash
npm run import:passbi
```

Le script `tools/import_passbi_gtfs.py` :

1. télécharge les quatre archives depuis le commit PassBi épinglé `7a2b99824699cb10daf69852c8fbecb746200d77` ;
2. vérifie la taille et le SHA-256 de chaque archive avant lecture ;
3. applique les métadonnées `ACTIVE` + `ROLLING`, sans falsifier les dates source ;
4. utilise le staging GTFS existant, avec ses contrôles d'intégrité et de structure ;
5. n'approuve, ne publie et ne supprime aucun dataset.

Les identifiants, dates d'origine et empreintes attendues sont déclarés dans le script. Les archives téléchargées sont temporaires ; le staging reste local et non publié. Une version déjà présente n'est jamais écrasée.

## Particularités des quatre archives

- DDD : le fichier source `calendar_dates.txt` utilise un séparateur point-virgule non conforme. Le validateur le lit explicitement et émet un avertissement ; l'archive source n'est pas réécrite.
- BRT : le fichier `calendar.txt` est vide ; les jours de service sont portés par `calendar_dates.txt`. Le validateur signale cette particularité sans traiter le fichier vide comme une erreur.
- AFTU : `fare_rules.txt` est volumineux et conservé ; le validateur vérifie les identifiants de tarif et les références de route.
- TER : les six routes et les deux directions restent distinctes ; le référentiel des treize gares n'est pas remplacé.

## Affichages et compte à rebours

Le nouveau dépôt possède déjà un moteur de compte à rebours et des panneaux horaires. Le flux d'affichage est prévu dans `src/domain/busPassageBoard.ts` : `datedBusBoards` transforme les motifs GTFS publiés en panneaux directionnels, puis `busPassage` calcule le prochain appel à partir des départs et offsets du motif. Le composant `EstimatedLineScheduleBoard` affiche le compte à rebours.

Les règles d'affichage à conserver sont :

- un départ GTFS calculé depuis `trips`, `stop_times` et le calendrier roulant applicable est affiché comme horaire programmé ;
- une fréquence ou projection reste une estimation et ne devient jamais un départ GTFS ;
- une observation usager reste distincte ;
- une arrivée temps réel confirmée exige une source temps réel indépendante.

Le raccordement fonctionnel passe par le snapshot GTFS publié et ses `Pattern` validés. `datedBusBoards` n'admet que les motifs `timetable` portant une géométrie `REVIEWED_GTFS_SHAPE` : les feeds DDD/AFTU/BRT disposent de tables `shapes` à examiner et peuvent alimenter ces panneaux après revue/publication. Le feed TER PassBi ne contient pas de `shapes.txt` ; ses affichages restent liés au référentiel des treize gares et aux horaires TER dédiés, sans fabriquer une géométrie.

Le script d'import ne publie rien. Tant que les snapshots ne sont pas revus et publiés, les quatre réseaux ne sont pas encore activés dans les panneaux de production.

## Portes de validation conservées

Le staging reste non publié. La revue humaine, les attestations de provenance et de droits, la séparation reviewer/publisher, la publication immuable et les contrôles CI restent requis. Aucune fusion, publication, écriture Supabase ou mise en production n'est effectuée par ce chantier.
