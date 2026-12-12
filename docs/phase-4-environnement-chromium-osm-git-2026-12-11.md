# Phase 4 — Chromium, progression des fiches, OSM/ArcGIS et état Git

Date de suivi : 11 décembre 2026
Branche de travail : `arena/06440dfe-dkrbus-apps` (HEAD observé : `99a82ac4f783aba063ef6ecff242b58a0d8c2ace`).
Périmètre : reprise documentaire et technique en lecture seule pour les données voyageur. Aucune publication, fusion, poussée Git, modification des horaires, tracés ou séquences validés n’a été effectuée.

## Synthèse

- **Smoke Chromium : réussi.** `npm run smoke:arena` a terminé avec le code 0; tous les groupes et assertions existants ont passé. Aucun test ni assertion n’a été retiré ou relâché. Les détails d’installation temporaire figurent ci-dessous; rien n’a été installé dans le dépôt.
- **Audit externe : progression traçable, mais aucune nouvelle ligne parmi les 164 restantes n’est close.** Les pages AFTU 57 et 64 ont été ouvertes et enregistrées; il s’agit de sources complémentaires sur deux des neuf lignes déjà comptées comme ouvertes, pas de nouvelles lignes au dénominateur. La page Xibaaru est une page multi-lignes historique, non une ouverture individuelle des fiches TATA qu’elle mentionne.
- **Registre de progression :** [`progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv`](progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv) porte 176 identités uniques : 12 fiches ouvertes dans les passes déjà documentées et **164 à ouvrir**. Une référence archivée n’est pas comptée comme consultation.
- **État métier inchangé :** 176 lignes; 123 `PARTIEL`, 25 `BLOQUÉ`, 12 `À CORROBORER`, 16 `CONTRADICTOIRE`, 0 `COMPLET`. Aucune promotion, rétrogradation, modification de source active ou édition des CSV métier.
- **OSM/ArcGIS :** formats et étapes reproductibles identifiés, mais les entrées nécessaires au comparateur de cette passe ne sont pas disponibles localement. Aucune collecte réseau ou comparaison sur un jeu incomplet n’a été lancée.
- **Git :** état conservé sans nettoyage ni opération destructive. Aucun commit, push, merge ou changement de branche.

## Sources ouvertes et portée réellement établie

### AFTU 57

La page [Dakar-Urbain ligne 57](https://aftu-senegal.org/map/dakar-urbain-ligne-57/) a été ouverte le 11 décembre; elle affiche une date de fiche du 7 juillet 2026 et une séquence/repères entre Terminus Rufisque Gouye Mouride et Giratoire Liberté 6. L’ordre des extrémités est inverse du libellé de corridor AFTU déjà relevé. Ce constat n’apporte aucune grille ni fréquence et ne remplace pas la fiche TransitRun ouverte antérieurement. Le conflit avec la fiche secondaire et les éléments de corridor sont maintenus sans arbitrage.

### AFTU 64

La page [Dakar-Urbain ligne 64](https://aftu-senegal.org/map/dakar-urbain-ligne-64/) a été ouverte le 11 décembre; elle affiche une date de fiche du 8 juillet 2026 et des repères de Terminus Diamniadio à Notaire. Aucun horaire ou fréquence n’y a été établi. Les différences avec la fiche TransitRun restent en `À CORROBORER`; la page officielle seule ne complète pas les exigences d’une fiche métier complète.

### Article multi-lignes TATA

La page Xibaaru [Bus TATA : nouveaux tarifs](https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/) a été parcourue en neuf chunks. Les extraits présentent un document tarifaire ancien et des parcours/tarifs de plusieurs lignes, avec des numéros jusqu’à 84. Cette source secondaire ne confirme pas le service actuel, ne fournit pas systématiquement des séquences directionnelles indépendantes, ni des grilles horaires; un numéro ou un palier tarifaire ne prouve pas l’identité ou l’exhaustivité d’une fiche. Pour la ligne 84, la page présente un bloc tarifaire, sans itinéraire détaillé. Les 62 lignes TATA du CSV restent non validées par cette consultation. Le catalogue [Covoiturage TATA](https://www.covoiturage.sn/bus-tata-itineraire/) consulté précédemment reste un index et non une vérification individuelle des fiches listées.

Les fiches AFTU 57/64 correspondent à des lignes déjà comprises dans les 12 fiches ouvertes dans les phases antérieures (quatre fiches DDD TransitRun, cinq AFTU TransitRun et trois TATA Covoiturage). Elles enrichissent les sources consultées sans réduire les **164 identités encore non ouvertes**. Ces observations sont ajoutées au registre externe régénérable et à son CSV; aucun statut de complétude n’est modifié.

## Smoke Chromium — environnement temporaire, résultat inchangé

Préparation temporaire hors dépôt : dépendances Node sous `/tmp/dkrbus-browser-tools`; binaire Chromium et bibliothèques sous `/tmp/chromium` et `/tmp/chromium-al2023-runtime/lib`. La commande passée était :

```sh
BROWSER_TOOLS=/tmp/dkrbus-browser-tools \
CHROMIUM_PATH=/tmp/chromium \
LD_LIBRARY_PATH=/tmp/chromium-al2023-runtime/lib \
npm run smoke:arena
```

Résultat observé : code retour 0, tous les groupes configurés réussis, notamment les compteurs mobiles, la sélection/carte, les itinéraires mobiles et les changements de correspondance. Les dépendances manquantes du binaire Chromium ont été résolues en extrayant ses bibliothèques temporaires; aucune installation système ni changement au projet n’a servi à contourner une assertion. Les caches PassBi sont des sources épinglées existantes pour les builds, non une validation de fraîcheur des calendriers ni une autorisation de publier des horaires.

Le changement préexistant de `scripts/smoke_bundle_runtime.mjs` a été conservé; cette passe n’a ni changé son contenu ni réduit ses assertions. Le smoke navigateur Chromium (`smoke:arena`) et le smoke de bundle/runtime (`npm run build`) sont des vérifications distinctes.

## État OSM/ArcGIS et procédure qualifiée

### Formats et sources présentes

- `data/ter/osm-source/ter-dakar-aibd.osm-extract.json` : extraction OSM ciblée TER, pas l’export de relations bus requis par le comparateur DDD.
- `data/brt/brt-b1-osm.geojson` : GeoJSON de BRT, hors entrées comparateur DDD/OSM/ArcGIS.
- Dans `.github/workflows/audit-ddd-osm-arcgis-crosswalk.yml`, l’export attendu produit `artifacts/osm/dakar-osm-route-candidates.json` et `artifacts/arcgis/ddd-route-stop-candidates.json`; le comparateur écrit `artifacts/arcgis/ddd-osm-arcgis-crosscheck.json`.
- Le workflow directionnel `audit-ddd-osm-arcgis-directional-crosswalk.yml` télécharge un PBF OSM (`senegal-and-gambia.osm.pbf`), l’extrait en JSON de relations directionnelles (`dakar-bus-route-relations.json`), extrait les couches ArcGIS DDD en GeoJSON encodé dans le rapport JSON, puis écrit `ddd-osm-arcgis-directional-crosswalk.json`. Le workflow requiert ses 24 couches urbaines ArcGIS avant comparaison.
- `scripts/export_ddd_arcgis_layers.mjs` interroge en lecture seule 24 couches urbaines (12 arrêts + 12 itinéraires, IDs 0–23) et 12 couches de banlieue; il conserve `geometry`, attributs, champs, système de coordonnées, date ArcGIS et erreurs dans `artifacts/arcgis/ddd-route-stop-candidates.json`.
- `scripts/export_dakar_osm_routes.mjs` utilise Overpass et produit une extraction JSON avec relations, membres ordonnés, géométries et diagnostic d’échec distinct. Les workflows mentionnent aussi le crosswalk AFTU/TATA OSM comme artefact séparé. Ces documents indiquent une procédure, pas la présence de résultats actuels.

### Disponibilité et décision d’exécution

La recherche locale n’a trouvé aucune paire de JSON OSM et ArcGIS adaptée au comparateur DDD. L’archive OSM historique référencée dans la revue du 13 novembre 2026 (605 080 octets) n’est pas présente dans le workspace. L’accès GitHub Actions ayant répondu HTTP 404 dans les commandes déjà tentées, elle n’a pas été récupérée. Les seules données locales trouvées sont les fichiers TER/BRT cités ci-dessus. Le comparateur n’a donc pas été exécuté : cela éviterait de confondre un JSON hors réseau ou incomplet avec une preuve.

Pour une prochaine exécution, obtenir les deux exports authentiques par les workflows documentés ou via un artefact de run vérifié; enregistrer commit, horodatage, source, licence, tailles et SHA-256; vérifier la complétude et l’attribution de chaque couche; puis lancer le script correspondant sur ces chemins. Conserver les relations et sens séparément, les conflits de périmètre visibles, et toute sortie en audit interne seulement. Ne jamais utiliser les résultats comme validation de service/horaires ni modifier les données publiques automatiquement.

## Vérification des documents de mission et addenda

Lecture intégrale effectuée de `docs/memoire-maitre-2026-10-10.md`, `docs/mission-couverture-bus.md` et des trois addenda primaires AFTU/TATA du 2 décembre 2026, ainsi que des deux addenda multi-lignes consultés lors de la reprise antérieure. Les réserves des addenda (ordre et répétitions AFTU/TATA, omissions, libellés de terminus, source Xibaaru historique, ligne 84 sans séquence vérifiable, `REVIEW_ONLY`) restent intactes.

La recherche de noms de fichiers ne révèle pas de document explicitement désigné comme « prompt maître ». Les mémos et documents de mission retrouvés ne sont pas assimilés à ce prompt absent; une lecture d’un fichier homonyme ne peut pas être affirmée. Aucun ajout de conclusion métier n’a été tiré de cette absence.

## Registre de sources et tests

`node scripts/build_external_route_reference_registry.mjs` régénère maintenant le registre à **407 associations**, **234 URLs distinctes** et **24 associations de consultation effective** datées du 11 décembre. Le registre distingue le nouvel article TATA comme `Source secondaire` et marque explicitement que la page multi-lignes n’est pas une vérification individuelle des 62 fiches. Les liens AFTU 57/64 ajoutés gardent leur portée et leurs réserves.

`node --test scripts/route_completeness_inventory.node-test.mjs` : **10/10 réussis**. Les assertions de décompte ont été actualisées pour les associations fraîches ajoutées; aucune assertion métier n’a été retirée ou assouplie. De nouvelles assertions vérifient l’attribution des pages AFTU 57/64, la nature secondaire de Xibaaru, les 176 identités de suivi et les 164 fiches encore non ouvertes.

Le CSV [`data-completeness-ddd-aftu-tata-2026-12-11.csv`](data-completeness-ddd-aftu-tata-2026-12-11.csv) reste à 176 lignes et conserve exactement les cinq statuts et totaux indiqués plus haut. Le registre [sources](registre-fiches-externe-ddd-aftu-tata-2026-12-11.csv) est une provenance, pas une certification de données opérationnelles.

## Git et conservation

État de branche vérifié : `arena/06440dfe-dkrbus-apps`, HEAD `99a82ac4f783aba063ef6ecff242b58a0d8c2ace`. Aucun checkout, reset, clean, commit, push, merge ou suppression n’a été effectué. La modification préexistante de `scripts/smoke_bundle_runtime.mjs` demeure intacte.

Les fichiers préexistants non suivis sont conservés sans tri destructif. `.cache/passbi/` contient quatre ZIP (AFTU 10 693 791; BRT 520 189; Dem Dikk 2 632 539; TER 109 650 octets; total environ 14 MiB). `public/data/passbi/` contient les résumés et archives générés (environ 13 MiB). Ils n’ont pas été ajoutés au suivi Git ni supprimés. Les nouveaux rapports et registres de phase 4 sont également non committés et visibles dans le worktree. Toute décision de commit, push ou nettoyage reste à prendre explicitement; rien n’a été envoyé sur `main`.

## Suite prioritaire

1. Ouvrir individuellement les fiches/pièces des **164** lignes suivies comme non ouvertes dans le CSV de progression, et noter chaque tentative, résultat, portée et limite.
2. Ne promouvoir aucune ligne tant que les deux directions, les arrêts et les éléments horaires exigés ne sont pas documentés et corroborés; ne jamais inverser l’aller pour créer un retour.
3. Obtenir des sources OSM/ArcGIS authentiques et vérifiées avant d’exécuter le comparateur.
4. Préserver l’état Git actuel et les caches tant qu’ils ne sont pas qualifiés; ne pas toucher aux données publiques ni aux PR historiques.
