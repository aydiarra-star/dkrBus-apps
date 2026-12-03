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

Le panneau PassBi natif est maintenant raccordé à l'explorateur :

- `src/components/PassBiCountdownBoard.tsx` est monté lorsqu'un réseau est ouvert dans Explorer (TER, BRT, DDD ou AFTU).
- L'utilisateur recherche un arrêt PassBi natif et obtient le prochain départ programmé par route et direction de trajet, avec compte à rebours et heure de passage. Le regroupement conserve le `direction_id` source et, lorsqu'il est vide, utilise l'identifiant du dernier arrêt réellement parcouru par le trip.
- Aucun rapprochement automatique avec les arrêts locaux : les identifiants PassBi restent distincts.
- Le libellé de sens utilise le `trip_headsign` source ou, s'il est vide, le nom du dernier arrêt du trip. Le `direction_id` reste brut ; il n'est jamais converti arbitrairement en Aller/Retour.
- Le calcul porte sur sept jours calendaires de Dakar, applique les exceptions datées puis le motif hebdomadaire ROLLING, inclut les trips de la veille dont l'heure GTFS dépasse 24 h et n'affiche que les départs embarquables (le trip continue après l'arrêt).
- Les trajets sans `stop_times`, à séquence dupliquée ou à ordre horaire invalide sont écartés du panneau. Les passages DDD traversant minuit sont normalisés en heures GTFS supérieures à 24 h dans un dérivé traçable ; le ZIP original est conservé.
- Le panneau affiche le nombre de trajets source, conservés, sans horaires et mis en quarantaine, ainsi que les dates de validité originales. Il ne présente jamais ces données comme du GPS bus ou du temps réel.

Le générateur `tools/build_passbi_countdown_data.py` produit quatre assets gzip compacts dans `public/data/passbi/` à partir des ZIP épinglés et de `scripts/normalize_passbi_gtfs.py`. Les workflows Pages exécutent `npm run build:passbi-boards` avant le build React. Les ZIP originaux restent inchangés ; les anomalies sont listées dans le manifeste et les trajets exclus sont tracés par le normaliseur.

**Limite importante :** ce panneau est une source horaire par arrêt, en identifiants PassBi natifs. Il n'ajoute pas encore de géométrie, de correspondance avec les arrêts Dakar Bus ni de tronçon au calculateur d'itinéraires. Les `Pattern` de routage restent soumis à la revue directionnelle et à la géométrie `REVIEWED_GTFS_SHAPE`. Le feed TER conserve son référentiel des treize gares et n'obtient pas une géométrie inventée.

La génération des assets est intégrée aux workflows de déploiement, mais cette PR n'est pas fusionnée : le site public n'a donc pas encore reçu ces nouveaux panneaux.

## Portes de validation conservées

Le staging reste non publié. La revue humaine, les attestations de provenance et de droits, la séparation reviewer/publisher, la publication immuable et les contrôles CI restent requis. Aucune fusion, publication, écriture Supabase ou mise en production n'est effectuée par ce chantier.
