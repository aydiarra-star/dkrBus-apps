# Phases 7 à 11 — audit technique et validation du dépôt — 2026-12-11

## Synthèse

Phases 7–11 poursuivies sur l’état réel du worktree. Le moteur multimodal et les garde-fous de correspondance sont déjà implémentés; la suite locale, le build/smoke et les recettes Chromium passent après correction de l’environnement. Le job en échec de #362 a été reproduit et sa cause est identifiée; la tête distante la plus récente contient une correction, mais les nouveaux contrôles sont encore en cours et le rapport de couverture versionné présente un écart reproductible à vérifier. La comparaison OSM/ArcGIS et l’exhaustivité des transferts restent bloquées par les sources authentiques appariées manquantes.

Ce rapport ne déclare ni la couverture transport complète, ni les transferts réels TER/BRT/DDD/AFTU/TATA vérifiés à l’échelle du réseau, ni la stabilité navigateur de tous les appareils.

## Audit Git, HEAD et PR

- Branche active conservée : `arena/06440dfe-dkrbus-apps`.
- HEAD local : `99a82ac4f783aba063ef6ecff242b58a0d8c2ace`.
- Après `git fetch origin`, `origin/main` observé à `6fcc2b09a5289d5445243bdca476d7aa1f53cceb`.
- Le dépôt fourni est shallow : les commits observés ne portent pas de parents accessibles localement; l’ascendance de ce checkout et de `origin/main` ne peut pas être établie avec les objets présents. Aucun rebase, merge de branche, checkout, reset, commit ou push n’a été tenté. Les changements non committés et les fichiers ignorés existants restent conservés.
- Le PR **#361** (« Intégrer séparément les 49 arrêts validés du retour AFTU 58 ») est **MERGED** sur `main` depuis 2026-12-11 16:01Z. Le PR ajoute la séquence utilisateur de 49 rangs en direction distincte, sans horaires/compte à rebours, et garde les références Moovit séparées. Le checkout courant, basé sur `99a82ac`, ne contient pas cette intégration; elle n’a pas été recopiée dans cette passe.
- Le PR **#362** est ouvert; son objectif est de mettre en quarantaine les grilles secondaires AFTU 68/70/71/72/73. Le run `48831839363` a échoué à l’étape 19 « Generate bus sign coverage files »; l’annotation API donnait `No files were found with the provided path: .../panneaux`. Reproduction du commit fautif `68ede68` dans une archive temporaire : l’assertion précise était `src/data/weekly-cells/aftu-73-inbound.json : fichier sans raccordement de panneau`. La grille Moovit est conservée mais n’est volontairement plus attachée à une fiche passager après mise en quarantaine de la route. Le script terminait avant d’écrire les fichiers demandés par l’upload; celui-ci échouait ensuite parce que le dossier était vide/absent. La tête distante a depuis été portée à `299b96f5393f1b173a2f3fb9063e792413782d38` et corrige l’allowlist avec contrôles du statut, réseau et code; reproduction locale de l’audit généré sur cette tête : réussite. Les contrôles récents restent **en cours**, donc pas de succès CI revendiqué. Le run `48841283795` sur la tête `299b96f` a franchi l’étape de génération et l’upload des panneaux, puis échoué à l’étape 21 `Verify versioned bus sign coverage`; le run parallèle `48841278064` échoue au même contrôle. Reproduction locale sur l’archive de cette tête : `diff -ru docs/panneaux /tmp/dkrbus-pr362-latest-out` retourne 1; les cinq fichiers différents sont `README.md`, `aftu.csv`, `fiches.csv`, `heures.csv` et `jours.csv`. Cause mesurée : les rapports suivis décrivent encore les 4 986 rangs d’arrêt/7 833 occurrences antérieurs, alors que la génération après mise en quarantaine décompte 4 356 rangs d’arrêt/7 276 occurrences; l’AFTU passe de 3 584 à 2 954 rangs d’arrêt comptabilisés. Les données brutes quarantainées restent dans l’inventaire-source mais sont exclues des panneaux voyageurs. Il faut que le responsable de la PR révise et synchronise les artefacts versionnés de couverture selon les nouvelles portées, sans retirer le `diff` ni réintroduire les horaires quarantainés. Le run parallèle `48841278064` échoue au même contrôle, puis poursuit l’étape OSM optionnelle. L’artefact OSM optionnel du run `48841283795` (`ddd-osm-217-218-219-228`, 597 octets selon l’API) et ses logs n’ont pas pu être téléchargés : les deux requêtes GitHub Actions ont retourné `EOF`; aucun contenu n’a été consulté. C’est une limite d’accès au stockage d’artefacts, pas un résultat OSM. Les checks requis de #362 ne sont donc pas verts et aucune fusion n’a été faite.
- Le PR **#350** est ouvert et en brouillon selon son corps; son texte demande explicitement une validation avant intégration. Pas de fusion ni modification.
- Le PR **#347** est ouvert et documentaire, avec les cas DDD 233, 210 et 228 et les horaires secondaires; les résultats ne sont pas copiés dans les données voyageurs et les PR ne sont pas modifiées.
- Aucun PR n’a été ouvert pour le worktree courant. Les autres PR ouverts n’ont pas tous fait l’objet d’une revue de fichiers dans cette passe; ce document ne prétend pas à un audit exhaustif de chaque PR historique.

## Phase 7 — entrées OSM / ArcGIS

### Vérifications réalisées

1. Inventaire local des fichiers nommés OSM/ArcGIS et GeoJSON : les entrées correspondant aux deux JSON du comparateur `scripts/compare_ddd_osm_arcgis_stops.mjs` ne sont pas présentes. Les fichiers repérés `data/ter/osm-source/ter-dakar-aibd.osm-extract.json` et `data/brt/brt-b1-osm.geojson` concernent respectivement le TER et le BRT; ils ne peuvent pas remplacer les exports relation-bus-OSM et couches d’arrêts DDD ArcGIS.
2. Les workflows du dépôt documentent les schémas d’export : candidats OSM (`routes` et membres d’arrêts ordonnés, coordonnées WGS84) et extrait ArcGIS DDD (couches `layers`, géométries et système de coordonnées déclaré). Les anciens rapports présentent des résultats de passes précédentes, mais ne livrent pas la paire source reproductible pour cette exécution.
3. Recherche d’artefacts Actions GitHub via l’API autorisée : le run `48831839282` (workflow « Audit Dakar OSM bus routes », PR #362) publie les artefacts `dakar-osm-route-candidates` (635 830 octets) et `aftu-tata-osm-stop-crosswalk` (74 078 octets). Ce sont des artefacts OSM; l’API n’a montré aucun partenaire ArcGIS DDD dans ce run.
4. Tentative réelle de téléchargement authentifié avec `gh run download 48831839282` : le téléchargement de l’artefact OSM a échoué sur l’URL signée de stockage Actions par `EOF`. Le contenu n’a pas été consulté. Je n’ai pas réutilisé l’URL signée, fabriqué de source ou appelé le comparateur avec des données de substitution.

### Décision

Le comparateur OSM/ArcGIS **n’a pas été lancé** : la source OSM non récupérée et surtout le JSON ArcGIS DDD apparié manquent. Il n’existe donc pas de nouvelle comparaison, CRS contrôlé ou diagnostic d’écarts/doublons dans cette passe. Pour reprendre, récupérer les artefacts authentiques via un environnement autorisé ou les workflows, vérifier leurs métadonnées et CRS (WGS84 des coordonnées OSM; CRS ArcGIS par couche, transformation annoncée et réversible), dates, complétude et attribution, puis comparer les tracés/points avec les scripts déjà testés. Proximité et nommage resteront des indices distincts; aucune fusion de noms ou d’identifiants ne doit être automatique.

## Phase 8 — correspondances et calcul d’itinéraires : audit de l’implémentation existante

### Garde-fous inspectés

- `src/routing/search.ts` réalise une recherche multimodale à fronts non dominés, borne les changements et les distances de marche, conserve directions et temps de service, et ne rend pas une hypothèse topologique comme itinéraire daté.
- `src/routing/transferReview.ts` exige des observations de plateformes liées à la bonne ligne/sens, une chaîne de voies piétonnes orientée et des preuves revues; entre sites, il contrôle aussi sorties/entrées. Un nom semblable ou deux coordonnées proches ne suffit pas.
- `src/routing/placeConnections.ts`, `network.ts` et `walking.ts` distinguent appel de ligne, quai, accès et marche. Ils n’infèrent pas de lien réciproque par inversion d’une seule marche ni de correspondance de station par identifiant commun seul.
- `src/routing/dakar.ts` n’active que les jeux de référence explicitement admis par ses validations : portion TER/BRT, liens de quai documentés à Scat Urbam/Petersen et un dossier partiel DDD 1 dans le service Médina. Les autres informations de ligne ne deviennent pas automatiquement des services routables.
- Le test `src/routing/passengerEdition.test.ts` emploie une édition synthétique pour vérifier une chaîne de cinq modes et quatre transferts. C’est une preuve d’intégration du mécanisme d’édition publiée, **pas** une preuve que ces mêmes connexions réelles existent à Dakar.

### Tests utilisés comme preuves de comportement

La suite Vitest complète passe, y compris `src/routing/search.test.ts`, `placeConnections.test.ts`, `transferReview.test.ts`, `dakarConnections.test.ts`, `stationAccess.test.ts`, `passengerEdition.test.ts` et les tests planner/domain. Ces tests protègent les cas suivants : marche dirigée, horaires et marges, arrêts/terminus non rapprochés par seul nom, origine/destination non géolocalisées, filtres, sens, absence de desserte et transferts bloqués sans preuves.

### Résultat produit limité

Aucune nouvelle vraie correspondance TER/BRT/DDD/AFTU/TATA n’a pu être validée ou créée : la paire OSM/ArcGIS DDD n’a pas pu être téléchargée; des données voyageurs complètes et des observations de quais/cheminements restent nécessaires. Aucun temps de marche, d’attente ou de distance n’a été ajouté. Il serait contraire aux règles du chantier de convertir un pôle de référence ou un point proche en chemin opérationnel. Le code fonctionnel existant n’a donc pas été modifié en l’absence d’un défaut reproduit par les tests et d’une preuve de trajet à ajouter.

## Phase 9 — cas de lignes prioritaires

- **DDD 217/218** : les écarts de titre/corridor et le chevauchement de séquences restent documentés; le comparateur des axes n’a pas été relancé faute d’entrées authentiques appariées.
- **DDD 233** : le titre Baux Maraîchers–Palais 1, la séquence publiée divergente et les matrices secondaires du PR #347 restent distincts. La cadence annoncée n’est pas une grille d’arrêts. Aucun arbitrage nouveau.
- **AFTU 58** : la fiche directe AFTU ouverte en phase 6 affiche un seul ordre Fass Mbao (Rail-Ba) → Sham et ne fournit pas la séquence retour. Le PR #361, déjà fusionné sur `origin/main` mais absent du checkout, porte séparément la séquence retour utilisateur de 49 arrêts. Conserver le corridor utilisateur COMICO Yeumbeul ↔ Sham/SAHM, la fréquence déclarée 9 min et les sources AFTU/Moovit distinctement; aucune fréquence ni grille horaire n’est certifiée par cette fiche.
- **AFTU 87/89** : nouvelles tentatives de récupération directe échouées; les divergences documentaires restent non résolues, sans conclusion sur l’existence des fiches à partir de l’erreur technique.
- **TATA 84** : reste différée; l’article tarifaire historique ne valide pas l’itinéraire actuel. TATA Dakar et TATA Thiès restent séparés.

## Phase 10 — revue ciblée des PR et risques de régression

Les PR #361, #362, #350 et #347 ont été examinées en lecture seule avec leur description, leurs fichiers touchés et les checks disponibles. Conclusions démontrées : #361 a déjà été intégré sur `main`; le check principal build/tests de #362 est maintenant en échec tandis que les autres checks observés sont réussis; la récupération du journal d’échec a à son tour échoué par `EOF`, donc la cause n’est pas établie. #350 demande sa propre validation explicite; #347 conserve de l’audit documentaire qui ne doit pas être assimilé à des données actives. Aucun conflit de travail ou régression nouvelle n’a été démontré par cette revue partielle. Le dépôt affiche 39 PR ouvertes et elles n’ont pas toutes été auditées individuellement; aucune modification ne leur a été faite.

Le test Vitest a notamment contrôlé l’Explorer, la console, le panneau de lignes et les compteurs dans le code actuel. Aucun changement de composant Explorer ou compteur n’a été proposé; rien ne justifie de modifier ces fonctionnalités dans cette passe.

## Phase 11 — vérifications réellement exécutées

### Réussies après la tranche de phase 6

- `node --test scripts/route_completeness_inventory.node-test.mjs` : **10/10** après correction des attentes de progression et ajout d’assertions sur les 25 consultations directes de fiches AFTU consignées pendant la reprise (dont une ligne déjà ouverte avant la reprise).
- `npm run test:all` : terminé avec code 0 : Vitest complet; `test:node` **81/81**; Python `test:data` **372 réussis, 1 ignoré**.
- `npm run build` : terminé avec code 0; TypeScript, Vite (**1 841 modules**), smoke bundle (CSP, chunks, tailles et contraste) et smoke runtime DDD/AFTU ont tous réussi.
- `npm run audit:bus-screen` : succès sur 421 fiches / 7 833 occurrences, tous les instants d’épreuve configurés, sans estimation ni avec option estimée.
- `node scripts/audit_bus_signs.mjs --dir /tmp/dkrbus-current-signs-final && diff -ru docs/panneaux /tmp/dkrbus-current-signs-final` : succès pour l’état de cette branche; toutes les grilles source restent soit raccordées, soit explicitement quarantenées par identité/sens/page. Aucun contenu voyageur n’a été changé.

### Chromium — dépendance runtime résolue sans relâcher les tests

- Première tentative : `playwright-core` manquait. Installation locale temporaire, sans changement de `package.json`/lock, de `playwright-core` et `@sparticuz/chromium`.
- Deuxième tentative : le binaire embarqué échouait à charger `libnspr4.so`, car l’environnement hôte n’est pas Amazon Linux 2023 et le paquet ne décompresse donc pas automatiquement ses bibliothèques AL2023.
- Résolution locale sans bibliothèque système : décompression de `node_modules/@sparticuz/chromium/bin/al2023.tar.br` vers `/tmp/chromium-al2023-runtime`, puis `LD_LIBRARY_PATH=/tmp/chromium-al2023-runtime/lib BROWSER_TOOLS=. CHROMIUM_PATH=/tmp/chromium npm run smoke:arena`. Code de sortie 0; les cinq suites `map_points`, `map_selections`, `bus_boards_mobile`, `bus_journeys_mobile` et `passenger_change_mobile` ont passé, y compris 70/70 choix, rendus mobile/tablette/desktop, clair/sombre et tests de correspondance. Aucune assertion n’a été désactivée et aucune dépendance persistante ajoutée au manifeste.
- Cet environnement utilise le binaire Serverless Chromium empaqueté. Le workflow GitHub CI, lui, choisit `google-chrome` du runner Ubuntu; son résultat propre reste distinct et doit être lu au terme des checks de #362.

### Ce qui n’a pas été validé

Pas de comparaison géographique DDD OSM ↔ ArcGIS, pas de test réel exhaustif de correspondances inter-réseaux, pas de recette réelle de toutes les 176 lignes, pas de mesure de performance en production ni de validation iPhone/ordinateur fraîche. Les résultats de tests unitaires/intégration montrent la logique implémentée et les protections, mais ne remplacent pas les sources de service réel.

## Travaux et fichiers concernés dans cette tranche

- Progression documentaire mise à jour dans `docs/progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv` : 43 ouvertes / 133 non ouvertes.
- `docs/registre-fiches-externe-ddd-aftu-tata-2026-12-11.csv` : 411 associations / 238 URL, 59 associations de consultation.
- `scripts/build_external_route_reference_registry.mjs` : portée des 25 consultations AFTU consignées en phase 6 ajoutée.
- `scripts/route_completeness_inventory.node-test.mjs` : effectifs et assertions sur les 25 consultations ajoutés, sans supprimer les assertions existantes.
- `scripts/lib/weekly_cell_accounting.mjs` et `scripts/lib/weekly_cell_accounting.node-test.mjs` : l’audit accepte un profil orphelin uniquement s’il correspond exactement à une référence de service déjà quarantainée (famille, ligne, sens, page, statut et unicité); les fichiers non appariés ou les doublons font toujours échouer le contrôle. 6 tests ajoutés; aucune grille quarantainée n’est réintégrée au catalogue passager.
- `docs/phase-6-revue-documentaire-progress-2026-12-11.md` : preuves et limites des consultations de phase 6.
- Ce bilan documente les phases 7–11 et les blocages. Aucune séquence publique, donnée de catalogue voyageur, fréquence, correspondance, fonction applicative, PR, commit ou push n’a été modifié par ces phases.
