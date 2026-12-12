# Phase 3 — Diagnostic du smoke runtime DDD / AFTU — 2026-12-11

## Résultat exécutif

La cause reproduite n’est pas un défaut de sélection de ligne, de calcul d’amplitude, de minuterie React, ni une raison de changer les données publiques : le smoke runtime était lancé sans les assets PassBi compilés qu’il lit depuis `dist/data/passbi`. Dans cet état, la requête locale renvoie 404 (`Missing countdown asset`), le chargement du résumé échoue et aucun prochain départ GTFS ne peut alimenter le contrôle. Le build du projet comporte un prérequis séparé (`npm run build:passbi-boards`) dans la CI et le workflow de déploiement; le smoke ne doit donc être évalué qu’après celui-ci.

La reproduction avec les quatre ZIP épinglés à leur commit et leurs SHA-256 attendus a produit les assets, puis `npm run build` a réussi intégralement, y compris les tests bundle et runtime. Aucun changement du comportement applicatif, aucune suppression/relaxation d’assertion, aucun compteur artificiel et aucune modification des séquences, horaires ou fréquences métier n’ont été nécessaires.

## Reproduction, accès réseau et intégrité

1. `npm run build:passbi-boards` a d’abord échoué au téléchargement de `raw.githubusercontent.com` avec `urllib.error.URLError: <urlopen error TLS/SSL connection has been closed (EOF)>`. Aucun asset n’a alors été créé.
2. Le commit source étant épinglé dans `tools/build_passbi_countdown_data.py` à `7a2b99824699cb10daf69852c8fbecb746200d77`, une archive de ce commit a été obtenue depuis `codeload.github.com`, puis seulement les quatre ZIP nommés par le générateur ont été extraits dans le cache hors Git `.cache/passbi/`.
3. Le générateur a lui-même vérifié la taille et le SHA-256 des octets originaux avant normalisation. Résultats reportés :

| Réseau | Taille source | SHA-256 source vérifié | Trips sources | Stop-times sources | Résumé produit |
|---|---:|---|---:|---:|---|
| DDD | 2 635 299 | `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159` | 9 529 | 314 029 | `ddd-summary.json` |
| AFTU | 10 693 791 | `7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428` | 11 077 | 677 918 | `aftu-summary.json` |

Les deux feeds ont une date de source 2026-02-10 mais leurs calendriers d’origine sont indiqués 2022–2023. Les résultats ne constituent donc pas une validation de service actuel ni une nouvelle autorisation de publication ou de modification de l’offre. Le smoke confirme le fonctionnement du scénario avec ces fixtures de production épinglées; il ne certifie pas la fraîcheur des données.

## Cause établie par comparaison

| État d’exécution | Asset résumé dans `dist/data/passbi` | Résultat observé |
|---|---|---|
| Avant la génération (état initial) | Absent | La lecture locale de `fetch` aboutit au fallback 404; aucun résumé chargé; le smoke historique observe zéro compteur DDD/AFTU et échoue. |
| Après génération du feed épinglé, avant nouveau build | Disponible dans `public/data/passbi` | Les fichiers sont des entrées du prochain Vite build, pas des modules inclus automatiquement par TypeScript/Vite. |
| Après le build Vite | `dist/data/passbi/ddd-summary.json` et `aftu-summary.json` présents | Résumés décompressables, prochaine course déterminée, parcours runtime complet concluant. |

La logique métier observée dans `src/components/PassBiCountdownBoard.tsx` charge explicitement `data/passbi/{ddd,aftu}-summary.json`. `scripts/smoke_bundle_runtime.mjs` substitue uniquement le transport : il résout cette URL vers le vrai fichier construit dans `dist`, et ne fabrique ni les résumés ni les départs. Cette lecture, l’absence initiale des assets, la génération checksum-vérifiée et le passage du même smoke après génération isolent le scénario de préparation des données comme cause suffisante. Aucun indice n’étaye un défaut dans `serviceStatus.ts`, `frequencies.ts`, les fréquences ou les séquences.

## Correction conservatrice apportée au smoke

`smoke_bundle_runtime.mjs` vérifie désormais en amont que les deux résumés non vides existent dans `dist`. Si le prerequisite CI/deploy n’a pas été exécuté, le smoke sort immédiatement avec le chemin de l’asset manquant et la commande à lancer, au lieu d’attendre 10 secondes puis de rendre un rapport de compteurs absents ambigu.

Les assertions métier restent fortes et sont étendues dans le temps, sans changement de la logique appliquée :

- à 05:15 UTC (heure de Dakar), une reprise annoncée à 05:30 pour DDD et à 06:00 pour AFTU; exactement un compteur résumé; pas de demi-arc avant la reprise;
- à 06:30 UTC, un vrai compte à rebours alimenté par les résumés épinglés et le demi-arc pendant le service pour chacun des deux réseaux;
- à 21:01 UTC, aucun timer restant, « Fin de service » visible, aucun demi-arc.

Le script conserve aussi les contrôles déjà présents sur le montage des cinq vues, la sélection DDD/AFTU sans frontière d’erreur, l’absence d’un second panneau horaire et l’absence de liste défilante. L’échéance monotone préexistante basée sur `performance.now()` est intacte. Le test n’accepte pas zéro compteur comme résultat réussi.

## Validation runtime

Commande exécutée après génération checksum-vérifiée : `npm run build`.

- `tsc -b` : succès.
- Vite production : succès, 1 841 modules transformés.
- `scripts/smoke_bundle.mjs` : succès (CSP, préfixe Pages, cache borné, chunks, tailles, graphe d’imports et contraste).
- `scripts/smoke_bundle_runtime.mjs` : succès; compteurs visibles (1 chacun) avant ouverture, annonces de reprise exactes, décomptes et arcs pendant le service, état fini et arcs absents après fermeture; aucune erreur runtime signalée.

Les smoke Playwright Chromium mobile/desktop n’ont pas pu être lancés dans ce conteneur : aucune installation Chromium système n’est disponible. L’installation npm ponctuelle de Playwright et Chromium a été essayée hors dépôt; le binaire ne démarre pas car les bibliothèques Linux `libnspr4.so`, `libnss3.so` et `libnssutil3.so` manquent. Ce résultat est une limitation d’environnement, pas un succès de recette navigateur.

## Hors périmètre et décision de données

Aucun code applicatif ou dataset public DDD/AFTU/TATA n’a été modifié par cette correction. Les assets générés et les ZIP cache servent à la reproduction locale; ils ne doivent pas être confondus avec des données fraîches ou validées pour diffusion, ni commis comme résultats de l’audit. La CI existante exécute déjà `npm run build:passbi-boards`, vérifie la présence des feeds DDD/AFTU, puis lance `npm run build`; le smoke clarifie seulement son prérequis local et vérifie trois phases temporelles.

Les fenêtres DDD `05:30–21:00` et AFTU `06:00–21:00` et `officialFrequencies: []` restent inchangées. Une cadence seule n’est jamais utilisée ici pour fabriquer un passage par arrêt. Les réserves documentaires DDD/AFTU/TATA et les décisions protégées (AFTU 58, 87/89, DDD 233) demeurent entièrement indépendantes de ce diagnostic.

## Complément phase 4 — Chromium disponible et smoke navigateur (11 décembre 2026)

Depuis le diagnostic précédent, Chromium a été rendu exécutable à partir de dépendances et bibliothèques temporaires hors dépôt. La commande `BROWSER_TOOLS=/tmp/dkrbus-browser-tools CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/chromium-al2023-runtime/lib npm run smoke:arena` a terminé avec le code 0; tous les groupes configurés ont réussi. Cette vérification est distincte de `smoke_bundle_runtime.mjs`, dont les assertions fortes et la modification préexistante ont été laissées intactes. Aucun paquet système ni dépendance persistante au dépôt n’a été ajouté.

Le détail reproductible, les limites de fraîcheur des données de build et l’état OSM/ArcGIS/Git sont consignés dans [`phase-4-environnement-chromium-osm-git-2026-12-11.md`](phase-4-environnement-chromium-osm-git-2026-12-11.md).
