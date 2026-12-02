# DDD 5, 6, 8 et 11 — revue de couverture PassBi / DDD publié / OSM

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- GTFS DDD `gtfs_Dem_Dikk.zip` SHA-256 : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15573752116`, run `46817230185` : JSON SHA-256 `ab149c5a4c9350092b73ce47dcf0036fbc96f4b868f0709247ddb5b664ed7699`.
- Séquences publiées DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`, page récupérée le 13 novembre 2026.

Les trips GTFS cités ci-dessous sont des exemples complets, non une validation de toutes les courses. La source GTFS est historique (2022–2023) ; le contrat ACTIVE/ROLLING du manifeste ne constitue pas une preuve indépendante d'exploitation actuelle. Les heures restent programmées.

## Résumé comparatif

| Ligne | PassBi : trips / directions | Séquence GTFS représentative (dir1) | Séquence DDD publiée | Couverture OSM | Décision |
|---|---:|---|---|---|---|
| 5 | 216 (105 dir0 / 111 dir1) | Guédiawaye → Palais 1, 40 arrêts | Guédiawaye → Palais 1, 15 jalons | Relation `7108131` avec `ref=L23;L5`, ambiguë, 47 nœuds stop/platform | Ne pas apparier |
| 6 | 163 (78 dir0 / 85 dir1) | Camberene 2 → Palais 2, 58 arrêts | Guédiawaye → Palais 1, 25 jalons | Relation `7499433` `ref=6`, nom « 7 Palais 1 → Parcelles-Assainies », un seul nœud stop/platform et fixme de mauvais sens | Contradiction / non résolu |
| 8 | 202 (99 dir0 / 103 dir1) | Aéroport LSS → Palais 2, 50 arrêts | Aéroport LSS → Palais 2, 28 jalons | Relation `7495137` `ref=L8`, 91 membres mais zéro nœud stop/platform | Relation sans séquence exploitable |
| 11 | 186 (83 dir0 / 103 dir1) | Keur Massar → Lat-Dior, 49 arrêts | Keur Massar → Lat Dior, 16 jalons | Aucune relation OSM explicitement attribuable à ref 11 | Lacune de couverture |

## DDD 5 — relation OSM multi-références

PassBi `DDD_05_GUEDIAWAYE_PALAIS1` contient 216 trips. Le trip représentatif dir1 `DDD_05_GUEDIAWAYE_LAV_1` (shape `DDD_05_GUEDIAWAYE`) parcourt 40 arrêts de **Terminus Guédiawayee** à **Terminus Palais 1**, 05:30:00–06:09:54. Le trip dir0 `DDD_05_PALAIS1_LAV_1` (33 arrêts) effectue le sens opposé.

La page DDD publie **« LIGNE 5 : GUÉDIAWAYE PALAIS 1 »**, 15 jalons, dans le sens Guédiawaye → Palais 1. Les extrémités concordent avec GTFS dir1.

L'OSM contient la relation `7108131`, nommée « ARRET CITE SOPRIM », dont le tag `ref=L23;L5` regroupe deux références. Elle a 150 membres, dont 47 nœuds stop/platform, et les extrémités Parcelles Assainies → Palais 1. Le terminus Palais 1 commun ne suffit pas à déterminer si cette relation représente la ligne 5, la ligne 23, une portion partagée ou une relation mal étiquetée. Le départ Parcelles Assainies ne concorde pas avec le départ Guédiawaye de la séquence DDD publiée.

**Décision DDD 5 :** `AMBIGUOUS_MULTI_REF`. Ne pas attribuer `7108131` à DDD_05, ne pas extraire un sens retour, ne pas utiliser cette relation comme tracé de ligne 5.

## DDD 6 — conflit entre sources

PassBi `DDD_06_CAMBERENE_PALAIS2` contient 163 trips. Le trip dir1 `DDD_06_CAMBERENE_LAV_1` (58 arrêts) va de **Terminus Canberene 2** à **Terminus Palais 2**. Le trip dir0 `DDD_06_PALAIS2_LAV_1` (52 arrêts) va de **Terminus Palais 2** à **Terminus Canberene 2**.

La page DDD publie **« LIGNE 6 : GUÉDIAWAYE PALAIS 1 »**, 25 jalons, de Guédiawaye à Palais 1. Cette séquence ne concorde pas avec les deux terminus du GTFS DDD_06. Cela peut signaler une évolution, une différence de version ou une incohérence d'identification ; aucune source ne permet ici de choisir arbitrairement l'une des versions.

La relation OSM `7499433` porte `ref=6`, mais son nom est « 7 Palais 1 → Parcelles-Assainies », ses tags indiquent `from=Palais 1` et `to=Parcelles-Assainies`. Elle ne contient qu'un nœud stop/platform et porte le fixme : « Route passes a oneway road in the wrong direction (9) ». Elle ne correspond pas aux terminus GTFS DDD_06 et ne fournit pas de séquence exploitable.

**Décision DDD 6 :** `SOURCE_CONFLICT` et `OSM_DIRECTION_WARNING`. La relation 7499433 reste exclue de DDD_06 ; aucun sens ni arrêt n'est corrigé. La divergence GTFS / page DDD nécessite une vérification opérateur ou terrain.

## DDD 8 — OSM sans séquence d'arrêts

PassBi `DDD_08_AEROPORT-LSS_PALAIS-02` contient 202 trips. Le trip dir1 `DDD_08_AEROPORT-LSS_LAV_1` (50 arrêts) va de **Aéroport Léopold Sédar Senghor** à **Terminus Palais 2** ; dir0 (47 arrêts) va du Palais 2 à l'aéroport.

La page DDD publie **« LIGNE 8 : AEROPORT LSS PALAIS 2 »**, 28 jalons, de l'aéroport au Palais 2. Les extrémités et le sens concordent avec GTFS dir1.

La relation OSM `7495137` (`ref=L8`, nom « Ligne 8 ») indique « Aéroport de Dakar » → « Palais », mais ses 91 membres ne comprennent aucun nœud avec rôle `stop` ou `platform`. Elle ne permet aucun contrôle d'ordre des arrêts ni aucun rapprochement spatial.

**Décision DDD 8 :** GTFS et page publiée sont concordants sur le sens dir1 ; relation OSM `TRACE_ONLY_NO_STOP_SEQUENCE`. Ne pas construire une séquence d'arrêts à partir de la seule géométrie ou des terminus.

## DDD 11 — concordance GTFS / page publiée, pas de relation OSM identifiée

PassBi `DDD_11_KEUR MASSAR_LAT DIOR` contient 186 trips. Le trip dir1 `DDD_11_KEUR MASSAR_LAV_1` (49 arrêts) va de **Terminus Keur Massar** à **Lat-Dior** ; dir0 (48 arrêts) va de Lat-Dior à Keur Massar.

La page DDD publie **« LIGNE 11 : KEUR MASSAR LAT DIOR »**, 16 jalons, dans le même ordre. Les extrémités et le sens concordent.

L'extraction OSM ne contient aucune relation explicitement identifiée avec `ref=11` ou un nom de ligne 11. Aucun candidat de remplacement n'est sélectionné.

**Décision DDD 11 :** GTFS et séquence publiée concordent sur dir1 ; `OSM_COVERAGE_GAP`. Ne pas emprunter la relation d'une ligne voisine.

## Décisions communes

- Les séquences GTFS, les séquences DDD publiées et les objets OSM restent des sources distinctes.
- Aucune correspondance arrêt-à-arrêt n'est certifiée par cet audit.
- Les divergences de noms, de terminus et de références multiples sont conservées.
- Aucun retour publié n'est fabriqué ; aucune géométrie n'est copiée depuis une autre ligne.
- Aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`, aucune donnée n'est injectée dans le calculateur.
- Aucune base active, aucun secret, snapshot public, déploiement ou source originale n'a été modifié.

## Actions de revue prioritaires

1. Obtenir de DDD la version et l'identité de service actuelles de la ligne 6 (GTFS Camberene–Palais 2 vs page Guédiawaye–Palais 1).
2. Faire clarifier la relation OSM multi-références `7108131` avant tout rapprochement avec DDD 5 ou 23.
3. Corriger/compléter les données OSM de ligne 8 seulement à partir d'une source indépendante, sans déduire les arrêts de la géométrie seule.
4. Chercher une preuve officielle ou terrain pour la couverture OSM de DDD 11.
