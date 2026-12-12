# Bilan de phase 5 — audit individuel DDD / AFTU / TATA — 2026-12-11

## Résultat et portée réelle

Le registre individuel contient **176 identités réseau/numéro uniques** : 41 DDD, 73 AFTU et 62 TATA, une ligne par identité. À la clôture de cette passe, **19 fiches individuelles sont consignées comme ouvertes et 157 comme non ouvertes**. Le statut d’ouverture n’est pas le statut métier de complétude : une consultation réelle n’atteste ni un parcours complet, ni un retour indépendant, ni des horaires validés.

**La revue individuelle des 176 fiches n’est pas terminée.** Les 157 lignes restantes demeurent explicitement NON OUVERTE. Un lien présent dans un registre n’est pas compté comme une consultation. Les consultations agrégateur restent distinctes des sources opérateur et n’établissent pas la validation publique.

Fichiers de suivi :
- `docs/progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv` — état par identité, date, URL effectivement ouverte, limites et prochaine action.
- `docs/registre-fiches-externe-ddd-aftu-tata-2026-12-11.csv` — **411 associations, 238 URLs exactes distinctes**, dont **34 associations fraîches de consultation** au niveau du registre. Les associations ne sont pas des URL distinctes et ne s’ajoutent pas aux 19 identités pour produire un compte de fiches.
- `docs/data-completeness-ddd-aftu-tata-2026-12-11.csv` — inventaire de complétude métier du dépôt, distinct du journal de consultation.

## Consultations individuelles consignées

Les 19 identités actuellement marquées ouvertes sont :

- **DDD (6)** : 23, 217, 218, 219, 228, 233.
- **AFTU (10)** : 30, 41, 56, 57, 58, 64, 68, 72, 74, 84.
- **TATA (3)** : 41, 55, 60.

Les lignes 56, 68, 72 et 74 AFTU et DDD 23/233 ont une consultation individuelle de phase 5 documentée. Pour AFTU 84, les consultations TransitRun et Moovit sont des observations d’agrégateurs; elles ne constituent pas une fiche opérateur confirmée. Les ouvertures antérieures (par exemple TransitRun pour DDD 217/218/219/228) restent identifiées comme telles plutôt que présentées comme consultations fraîchement ouvertes de fiches opérateur en phase 5.

Les **157 autres identités** restent non ouvertes; les tentatives infructueuses AFTU 87 et 89 restent séparées des consultations réussies. Les statuts individuels et leurs raisons sont dans le CSV, et non déduits des URL conservées ailleurs.

## Cas prioritaires et décisions de preuve

### DDD 217 / 218 / 219 / 228 / 233

- **217 et 218** : conflit interne déjà relevé entre intitulés/corridors et séquences publiées DDD, qui se recoupent fortement et dépassent le terminus affiché pour 217. Les fiches TransitRun sont des sources secondaires; aucune réattribution, troncature ou fabrication de retour n’est faite.
- **219 et 228** : les consultations TransitRun archivées sont conservées comme références d’agrégateur, non comme validation d’une séquence opérateur ou de la fraîcheur actuelle. La géométrie historique ArcGIS peut seulement apporter un rapprochement de corridor si un export authentique apparié est disponible.
- **233** : TransitRun montre 39 arrêts sur sa séquence publiée, alors que la source DDD présente une divergence entre titre Baux Maraîchers–Palais 1 et séquence de l’axe Aéroport LSS. La cadence annoncée pour la ligne n’est pas une grille d’horaires de passage et ne valide ni la séquence ni les horaires aux arrêts. Le conflit demeure ouvert.

### AFTU 57 / 58 / 64 / 87 / 89

- **57 et 64** : les consultations TransitRun connues demeurent des observations d’agrégateur. Elles ne remplacent pas les fiches opérateur, ni une validation des terminus, séquences et horaires.
- **58** : ne pas fusionner les références. Préserver séparément la référence utilisateur « COMICO Yeumbeul ↔ Sham/SAHM », son retour de 49 arrêts et la fréquence déclarée de 9 minutes; les différences avec les références déjà présentes restent à arbitrer. Aucune inversion automatique du retour.
- **87** : les séquences et corridors issus de références distinctes restent en conflit. Les tentatives d’ouverture de cette passe sont consignées comme échouées, et non comme consultation aboutie. Ne pas résoudre l’écart Bambilor / Maristes / corridor actuellement affiché sans confirmation.
- **89** : même règle de conservation séparée pour les séquences 55/53 validées par le responsable du projet et le corridor de l’index AFTU. La tentative d’ouverture reste échouée; pas de résolution par supposition.

### Terminus génériques et TATA

- Les libellés génériques tels que « Arrêt De Bus » restent inchangés; pas de remplacement géographique fondé uniquement sur proximité ou homonymie.
- **TATA 41/55/60** : pages de répertoire déjà consultées précédemment; elles ne démontrent pas à elles seules un retour distinct ou des horaires opérateur. TATA Dakar reste distinct de TATA Thiès.
- **TATA 84** : la consultation est explicitement **différée** et le statut reste NON OUVERTE. Le résultat disponible concernant un document tarifaire de 2020 n’est pas une fiche d’itinéraire actuelle et n’est pas compté comme consultation de ligne. La prochaine étape utile est une fiche/feuille actuelle propre à TATA Dakar fournie par le CETUD, le GIE ou l’opérateur. Aucun retour, arrêt ou horaire n’est déduit.

## Évaluation du comparateur OSM / ArcGIS

Le script `scripts/compare_ddd_osm_arcgis_stops.mjs` est un outil de diagnostic en lecture seule qui exige **deux fichiers JSON** : un export OSM ayant les champs `routes`, `scopeStatus`, membres d’arrêts ordonnés et coordonnées; et un export ArcGIS avec des `layers`, de type d’arrêts et des `features` géolocalisées. Il calcule des proximités et un alignement d’ordre approximatif; son propre rapport avertit que la proximité ne prouve ni l’identité d’un arrêt, ni la validité actuelle du service, ni l’ordre opérationnel.

Dans l’espace de travail de cette passe, les entrées OSM/ArcGIS compatibles et appariées pour les lignes visées n’ont pas été retrouvées. Les fichiers géographiques repérés sont hors de portée du couple attendu (notamment un extrait OSM TER et un GeoJSON BRT); les rapports antérieurs décrivent des extractions DDD/OSM, mais les JSON sources nécessaires à une exécution reproductible ne sont pas présents dans les chemins vérifiés. Aucun export n’a été fabriqué, téléchargé ou présenté comme source. **Le comparateur n’a donc pas été exécuté** : il n’existe pas de nouveau résultat à interpréter.

Une exécution ultérieure n’est justifiée qu’avec les exports authentiques originaux, leur provenance/date et leur attribution conservées. Même alors, le résultat restera un diagnostic spatial secondaire, pas une preuve suffisante pour publier des arrêts ou régler les conflits documentaires.

## Recherche du prompt maître

Le prompt maître original n’a pas été identifié. Les recherches dépôt/GitHub documentées n’ont pas fourni de texte d’origine; le mémoire maître trouvé est un document interne et n’est pas assimilé au prompt. Le détail et les limites figurent dans `docs/audit-recherche-prompt-maitre-2026-12-11.md`. Il faut obtenir le fichier ou la provenance du responsable au lieu de reconstruire un texte hypothétique.

## Tests et état de publication

Vérifications exécutées après correction des assertions :

```text
node --test scripts/route_completeness_inventory.node-test.mjs — 10/10
npm test — terminé avec succès
npm run test:node — 75/75
npm run test:data — 372 tests réussis, 1 ignoré
```

L’assertion des lignes AFTU 57/64 a été corrigée pour comparer les URLs réellement consignées (TransitRun), au lieu d’attendre des fiches AFTU officielles absentes du tracker. Le CSV TATA 84 précise le report de consultation sans augmenter le total des fiches ouvertes. Aucun fichier de données publiques, horaire, parcours passager, interface ou source de production n’a été modifié. Aucun push, commit, fusion ou changement de PR n’a eu lieu.

## Actions à poursuivre

1. Ouvrir réellement chaque ligne encore NON OUVERTE, avec date, URL ouverte et résultats/échecs consignés séparément.
2. Prioriser les contradictions 217/218/233, les lignes AFTU 58/87/89, les terminus génériques et la demande de source actuelle TATA 84.
3. Obtenir des exports OSM et ArcGIS authentiques appariés avant tout lancement du comparateur; conserver la provenance et la date.
4. Résoudre les conflits par source opérateur/CETUD ou par confirmation documentée; ne pas publier les éléments non corroborés.
5. Rejouer le test ciblé après toute modification du registre ou du tracker; lancer la suite plus large uniquement si les dépendances et données nécessaires sont présentes.
