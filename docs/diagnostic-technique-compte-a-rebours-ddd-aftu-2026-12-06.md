# Diagnostic technique du compte à rebours DDD/AFTU — 2026-12-06

## Résultat principal

Le compte à rebours de la fiche détaillée ne lit pas directement les fichiers `weekly-cells`. Le parcours réel est :

1. `src/components/EstimatedLineScheduleBoard.tsx` appelle `BusLineScheduleBoard`.
2. `BusLineScheduleBoard` construit les lignes avec `BUS_BOARD_LINES`.
3. `src/domain/busBoardCatalog.ts` assemble chaque sens et appelle `modelClock`.
4. `src/domain/busBoardModel.ts` génère les créneaux à partir d'une fenêtre de service et d'une cadence modèle, puis calcule le passage à chaque rang d'arrêt.

Les grilles `weekly-cells/*.json` sont lues par `busSheetCatalog.ts` pour présenter des heures imprimées et des sources uniquement si la page, le sens, les terminus et la séquence correspondent exactement. Elles ne remplacent pas à elles seules le branchement d'un sens dans `BUS_BOARD_LINES`.

Le petit compte à rebours de la tuile réseau est une autre voie : `PassBiNetworkCountdown` charge `data/passbi/ddd-summary.json` ou `aftu-summary.json`. Le panneau de recherche par arrêt utilise le flux GTFS compressé. Ces deux éléments sont séparés du tableau de fiches par ligne.

## Pourquoi des sens n'ont pas de compte à rebours

Dans `busBoardCatalog.ts`, un sens non documenté est explicitement créé avec `clock: null` et un motif « Sens non documenté ». Un sens avec une séquence de points validée peut recevoir un modèle de compte à rebours. La présence d'un numéro dans le catalogue public ne garantit donc pas deux sens exploitables.

Le modèle AFTU de secours est une cadence réseau générique basée sur les paramètres CETUD (fenêtre 05:30–22:00, cadence 10–15 min en pointe et 25–40 min hors pointe). Ce n'est pas une grille de départs propre à chaque ligne. Les fréquences candidates DDD sont séparées des itinéraires : elles ne suffisent pas à créer un retour.

## Inventaire réel du dépôt

Le listing complet de `src/data/weekly-cells` montre les fichiers de lignes AFTU 30, 57, 58, 62, 64, 65, 66, 67, 68, 70, 71, 72, 73, 74, 75, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90 et 91, ainsi que DDD 6, 12, 16A, 16B, 23 et 319. Il n'y a pas de fichier weekly-cells pour AFTU 31, 38, 41, 46, 52, 53, 56, ni pour DDD 217, 218, 219 ou 228.

Le listing complet de `src/data/bus-sheets` contient seulement AFTU 42 et 60 et DDD 7. Il n'apporte donc pas de sens de retour prêt à brancher pour les lignes prioritaires de cet audit.

### AFTU

- 57 : deux fichiers directionnels et deux grilles de fréquence existent déjà. Le code sait construire les deux sens depuis `aftu-57-directions.json`. Les horaires viennent de Moovit et restent des estimations tierces, pas une grille officielle AFTU. Il faut tester le rendu de ces deux sens avant de recréer des données.
- 58 : le fichier Moovit existant est Fass Mbao–Gueule Tapée, alors que l'index AFTU courant affiche Sahm–Comico. Le code isole déjà la fiche tierce des deux sens officiels vides. Ne pas rattacher les horaires de la fiche Fass Mbao à la ligne officielle 58.
- 31, 38, 41, 46, 52, 53 et 56 : l'index public donne les terminus, mais le dépôt n'a pas de fiche directionnelle complète dédiée pour ces numéros. Le repli par `mobility-lines.json` peut construire un sens si ses extrémités correspondent ; il ne crée pas un retour en inversant artificiellement la liste.

### DDD

- 217 et 218 : la page officielle DDD publie actuellement la même séquence de quinze repères pour les deux numéros, avec un conflit explicitement conservé dans le dépôt. Les pages Moovit trouvées ne résolvent pas le conflit : la ligne 217 y est associée à un départ Rufisque alors que la fiche officielle annonce Thiaroye–Ouakam ; la ligne 218 y est associée à Rufisque–Aéroport alors que la fiche officielle annonce Thiaroye–Aéroport. Ne pas importer ces horaires comme preuve d'un sens retour.
- 219 : la fiche officielle annonce Daroukhane–Ouakam. Moovit publie deux itinéraires, Daroukhane vers Ouakam et Stade Municipal vers Daroukhane. Le second terminus doit encore être rapproché de façon certaine du terminus Ouakam officiel avant branchement automatique.
- 228 : la fiche officielle annonce Rufisque–Yenne. Le PDF Moovit montre bien deux itinéraires et 53 arrêts par sens. Il donne une grille détaillée de départs pour le sens Rufisque–Yenne ; pour le sens Yenne–Rufisque, la copie PDF consultée expose surtout les plages de service et ne suffit pas à reconstituer tous les ancrages de départ. Candidat prioritaire à compléter, mais pas encore prêt pour un compte à rebours fiable dans les deux sens.

## Plan d'exécution raccourci

1. Vérifier par test que la ligne AFTU 57 fournit bien deux directions avec un `clock` valide et que la ligne 58 conserve la séparation entre le corridor officiel et la fiche tierce.
2. Traiter DDD 228 en premier si une grille de départs complète du sens Yenne–Rufisque est retrouvée et si les terminus de la fiche Moovit sont rapprochés de la séquence officielle.
3. Traiter DDD 219 ensuite, après confirmation du terminus Stade Municipal ↔ Ouakam.
4. Garder 217/218 et AFTU 31/38/41/46/52/53/56 en attente de séquences retour distinctes et vérifiées. Ne jamais fabriquer le retour en inversant la séquence aller.
5. Ajouter des tests de contrat sur les deux sens et sur l'absence de `clock` lorsque les données sont insuffisantes.

## Protection visuelle et périmètre

Aucun composant, style, carte, compte à rebours, arc vert, format mm:ss ou ordre des lignes n'a été modifié dans cette passe. TER/BRT sont hors périmètre. Aucun horaire de production n'a été ajouté.

## Sources externes examinées

- Index AFTU : https://aftu-senegal.org/infos-pratiques/
- Réseau urbain DDD : https://demdikk.sn/reseau-urbain-dakar/
- Moovit 217 (direction Ouakam) : https://moovitapp.com/index/fr/transport_en_commun-time-217-Dakar-5996-1618037-18051502-4256325-0
- Moovit 217 (direction Thiaroye) : https://moovitapp.com/index/fr/transport_en_commun-line-217-Dakar-5996-1618037-18051502-1
- Moovit 218 (direction Aéroport) : https://moovitapp.com/index/fr/transport_en_commun-line-218-Dakar-5996-1618037-18051488-0
- Moovit 218 (direction Thiaroye) : https://moovitapp.com/index/fr/transport_en_commun-line-218-Dakar-5996-1618037-18051488-1
- Moovit 219 (direction Ouakam) : https://moovitapp.com/index/fr/transport_en_commun-time-219-Dakar-5996-1618037-18051501-4256322-0
- Moovit 219 (direction Guédiawaye) : https://moovitapp.com/index/fr/transport_en_commun-line-219-Dakar-5996-1618037-18051501-0
- Moovit 228 (PDF, deux sens) : https://appassets.mvtdev.com/map/48/l/5996/18051444.pdf
- Moovit 228 (grille Rufisque → Yenne) : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4730608-0

## État de cette passe

- Diagnostic technique et inventaire : documentés.
- Code et données horaires de production : inchangés.
- Tests exécutés : aucun dans cette passe de lecture documentaire.
- CI : non déclenchée par ce commit documentaire.


## Addendum — vérification du flux GTFS généré au build

La première vérification de l'arborescence source ne trouvait pas `public/data/passbi`, mais ce dossier est **généré pendant la compilation** : `.github/workflows/deploy-pages.yml` exécute `npm run build:passbi-boards` avant `npm run build`. Il ne s'agit donc pas d'un dossier source manquant et il ne faut pas ajouter des fichiers statiques à la main.

Le générateur `tools/build_passbi_countdown_data.py` télécharge quatre archives PassBi épinglées par SHA-256, puis produit les fichiers gzip et les résumés réseau. Pour DDD et AFTU, les dates originales des calendriers sont du 01/01/2022 au 31/12/2023. Le générateur conserve ces dates source, marque la projection `ACTIVE` / `ROLLING` et expose une sémantique `SCHEDULED_ONLY`. La répétition du calendrier hebdomadaire est donc une règle de projection explicitement choisie, pas une preuve d'horaires actuels ni du temps réel.

La tuile réseau appelle actuellement `nextPassBiSummaryDeparture` (singulier) : elle montre le prochain départ global du réseau. Le tableau par ligne est un autre composant, construit depuis `BUS_BOARD_LINES`. Le panneau GTFS par arrêt, lui, expose plusieurs départs route/sens après sélection d'un arrêt. Cette distinction évite de chercher la cause du tableau de lignes dans les fichiers de résumé réseau.

Conséquence : vérifier l'exécution réussie de `build:passbi-boards` et les fichiers dans l'artefact Pages déployé, mais concentrer la réparation des lignes/sens manquants dans `BUS_BOARD_LINES` et ses sources directionnelles, sans modifier la tuile visuelle.
