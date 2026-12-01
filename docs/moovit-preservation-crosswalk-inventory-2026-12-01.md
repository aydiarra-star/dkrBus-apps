# Inventaire de conservation et rapprochement Moovit — Dakar Bus
Date : 1er décembre 2026
Dépôt : `aydiarra-star/dkrBus-apps`
Branche de travail : `fix/ter-frequency-label-single-source-2026-12-01`

## Décision de conservation

Les données déjà présentes dans Dakar Bus sont des actifs du projet. Elles ne doivent être ni écrasées, ni supprimées, ni reconstruites à partir d'une nouvelle consultation Moovit.

Cette exploration est menée sans CETUD : aucune donnée, aucun fichier, aucun accès ni aucune dépendance CETUD ne sont nécessaires à ce chantier. Les éventuels fichiers historiques qui mentionnent cet organisme ne sont pas utilisés comme source de travail dans ce rapport.

## Inventaire vérifié dans le dépôt

L'arbre Git de la branche `main` a été examiné en lecture seule.

- 120 chemins sont présents sous `src/data/` (tous types de fichiers confondus).
- 64 fichiers JSON sont présents sous `src/data/`.
- 28 fichiers directionnels AFTU JSON sont présents, couvrant notamment les lignes 30, 57, 58, 62, 64 à 75, 79 à 91.
- 26 fichiers de cellules horaires hebdomadaires JSON sont présents sous `src/data/weekly-cells/` :
  - 14 fichiers AFTU ;
  - 12 fichiers DDD.
- 6 feuilles horaires supplémentaires sont présentes sous `src/data/bus-sheets/` : AFTU 42 (deux sens), AFTU 60 (deux sens), DDD 7 (deux sens).
- Les référentiels DDD comprennent notamment `dddPublishedRoutes.ts`, `dddOfficialPublishedRoutes.ts`, `dddOfficialUrbanPublishedRoutes.ts`, les séquences suburbaines et les registres historiques / géographiques ArcGIS.
- Les données TER et BRT sont conservées dans leurs propres dossiers et référentiels.

Ces nombres décrivent le contenu de l'arbre Git observé sur `main), pas le nombre de lignes ou d'arrêts effectivement publiés à l'écran.

## Preuves directes de données horaires déjà conservées

### AFTU 73

Les fichiers suivants existent déjà :
- `src/data/weekly-cells/aftu-73-inbound.json`
- `src/data/weekly-cells/aftu-73-outbound.json`

Ils contiennent les champs `family`, `code`, `side`, URL de fiche Moovit, URL de grille horaire Moovit, identifiant de séquence, terminus, rangs et profils d'horaires. Les deux sens comptent 75 rangs. Les données portent `sourceUpdated: 2026-11-16` et leurs pages de ligne utilisent le contexte Dakar `5996`, agence / groupe URL `1618038`, fiche ligne `18051511`.

Ce sont des données de grille horaire transcrites depuis les pages référencées. Elles sont réelles et traçables comme données publiées, mais ne constituent pas un flux temps réel ni une preuve que chaque départ a effectivement circulé.

Le fichier directionnel `src/data/aftu-73-directions.json` conserve séparément une séquence de repères entre Lac Rose et Thiaroye. Les cellules horaires et les séquences d'arrêts ne doivent pas être fusionnées sans correspondance de rang vérifiée.

### DDD 23

Les fichiers suivants existent :
- `src/data/weekly-cells/ddd-23-inbound.json`
- `src/data/weekly-cells/ddd-23-outbound.json`

Ils conservent les deux directions, les pages Moovit, les URL de grilles horaires, les terminus et les rangs. L'échantillon relu montre 56 rangs dans un sens et 57 dans l'autre. Le terminus « Gare Palais » reste un libellé de source à ne pas assimiler automatiquement à « Palais 1 » ou « Palais 2 ».

### DDD 6 et DDD 7

- `src/data/weekly-cells/ddd-6-inbound.json` conserve une grille avec une URL de grille Moovit et une page de ligne secondaire distincte ; la provenance doit rester explicitement attachée à chaque champ.
- `src/data/bus-sheets/ddd-7-inbound.json` conserve une liste directionnelle de 29 points, les terminus, la page Moovit et sa grille horaire. Le rapport antérieur documente les deux sens Moovit de la ligne 7 et les limites de leur correspondance avec les terminus DDD / OSM / ArcGIS.

## Audits Moovit déjà réalisés : ne pas recommencer à zéro

Le dépôt contient déjà deux rapports structurants :
- `docs/ddd-triple-source-osm-arcgis-moovit-2026-11-15.md`
- `docs/ddd-lines-7-9-10-moovit-osm-arcgis-directions-2026-11-15.md`

Le premier établit notamment :
- Ligne DDD 1 : pas de fiche Moovit directionnelle vérifiée dans l'audit consulté ; un seul sens OSM géospatialement fort, retour non prouvé.
- Ligne DDD 4 : la fiche Moovit « Liberté 5 – Leclerc » identifiée est AFTU 4, et ne constitue pas une preuve DDD 4.
- Ligne DDD 7 : deux directions Moovit existent (29 et 27 arrêts), mais la correspondance exhaustive avec les arrêts DDD n'est pas établie ; « Gare Palais », « Palais 1 » et « Palais 2 » restent distincts.
- Ligne DDD 9 : deux directions Moovit (39 et 38 arrêts), mais aucun remplacement de la séquence DDD de 24 repères n'est justifié.
- Ligne DDD 10 : deux directions Moovit (35 et 36 arrêts), mais les terminus et noms intermédiaires ne concordent pas complètement.
- Ligne DDD 121 : les relations OSM sont fragmentaires ; aucun rapprochement Moovit directionnel vérifié n'est disponible dans cet audit.

Il relève aussi des risques de confusion entre variantes commerciales : DDD 2 / Moovit 2A, DDD 11 et ses terminus différents, DDD 15 versus 15A/15B, DDD 16A, 233 et 234. Ces cas doivent rester séparés jusqu'à preuve.

Le second rapport détaille les séquences des lignes 7, 9 et 10, leurs deux directions Moovit et les conflits de terminus. Il confirme qu'une fiche Moovit peut apporter une séquence indépendante sans être une validation suffisante pour remplacer une séquence déjà présente.

## Modèle de rapprochement à appliquer

Pour chaque réseau, ligne et sens, maintenir une fiche de correspondance non destructive avec les champs suivants :

| Champ | Règle |
|---|---|
| Réseau / opérateur | Identité explicite ; ne jamais déduire DDD depuis un numéro seul |
| Code commercial | Conserver les variantes telles que 15, 15A et 15B |
| Sens | Aller et retour indépendants ; ne jamais fabriquer un retour par inversion |
| Terminus origine / destination | Comparaison exacte et variantes documentées |
| Arrêts source existants | Référence conservée, jamais écrasée |
| Arrêts Moovit | Liste distincte avec URL et identifiants candidats |
| Rang | Comparer les séquences ordonnées, pas seulement le nombre d'arrêts |
| Horaires publiés | Conserver les profils, jours, heures et rangs existants |
| Provenance | URL, date de consultation / mise à jour, type de donnée |
| Statut | CONFIRMED_MATCH, CANDIDATE_MATCH, CONFLICT ou NO_MATCH |
| Décision | ADDITIVE_ONLY, KEEP_EXISTING, REVIEW_REQUIRED ou REJECT_MISMATCH |

Un rapprochement ne devient `CONFIRMED_MATCH` que si l'opérateur, le code commercial, les terminus, le sens et les points d'ancrage concordent. Un score de similarité de noms ou un nombre d'arrêts proche ne suffit pas.

## Priorités de poursuite

1. **Protéger les 26 cellules horaires existantes** : vérifier les métadonnées et les liens de source, conserver intégralement les rangs, profils, origines et temps écoulés.
2. **Compléter l'inventaire AFTU** : rapprocher les 28 fichiers directionnels existants des 14 cellules hebdomadaires, sans remplir les trous par estimation.
3. **Compléter l'inventaire DDD** : rapprocher les 12 cellules hebdomadaires et les 6 feuilles horaires des référentiels de lignes, sans confondre les variantes et terminus.
4. **Réutiliser les audits Moovit antérieurs** des lignes 7, 9 et 10 et les résultats des comparaisons OSM / ArcGIS ; ne pas relancer un travail déjà documenté.
5. **Explorer les fiches publiques Moovit restantes de façon ciblée**, pour les lignes qui ont une donnée manquante ou un conflit identifié. Ne pas automatiser l'aspiration de la WebApp.
6. **Étudier séparément l'API officielle Moovit** : les arrivées par arrêt / ligne et RT GTFS sont décrits dans la documentation, mais toute requête API doit utiliser une authentification valide. Aucun identifiant d'URL publique ne doit être présumé égal à un identifiant API sans validation.
7. **Ne pas confondre horaires publiés et temps réel** : une cellule horaire avec des temps écoulés est une grille programmée ou transcrite, pas une position de véhicule ni un passage constaté en direct.

## Garde-fous non négociables

- Aucune suppression, réécriture, renumérotation ou inversion des données existantes dans le cadre de cet inventaire.
- Aucun écrasement par Moovit ; les écarts sont ajoutés à un rapport de rapprochement.
- Aucune donnée CETUD requise ni sollicitée.
- Aucun scraping massif ou contournement de contrôle d'accès de la WebApp Moovit.
- Aucune clé API ou signature HMAC dans le dépôt, le navigateur ou un commit.
- Aucun flux, ETA ou point GPS qualifié de temps réel sans réponse source horodatée et fraîche.
- Aucune écriture de base de données ou publication déclenchée par ce rapport.

## Références techniques

- Moovit API officielle : https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html
- GTFS Realtime : https://gtfs.org/documentation/realtime/
- Rapports internes cités ci-dessus et fichiers sources présents dans `src/data/`.

## Statut

Inventaire et règles de conservation documentés à partir de la branche `main`. Ce rapport n'affirme pas qu'une nouvelle extraction Moovit a été faite. Les fichiers existants restent la référence à protéger ; les prochaines explorations devront produire des rapprochements additifs et vérifiables.
