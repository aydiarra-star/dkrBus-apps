# Audit de couverture DDD / AFTU / TATA — 2026-12-11

## Récupération, périmètre et limite de la recherche externe

Les deux fichiers demandés étaient présents dans l'espace de travail de la passe précédente, mais **non suivis par Git**. Ils ne sont pas retrouvés dans l'historique local (checkout shallow à `99a82ac4f783aba063ef6ecff242b58a0d8c2ace`), dans une autre worktree (une seule worktree), ni dans les arbres de **365 branches distantes** et **354 références de têtes de PR** inspectés sans checkout : aucune de ces 369 révisions distinctes ne contient les deux chemins. La recherche de code GitHub a renvoyé zéro résultat (avec `incomplete_results`), et la recherche des artefacts Actions n'a pas révélé de copie portant les noms demandés. La PR #347 conserve un rapport de recherche différent (`docs/recherche-arrets-horaires-bidirectionnels-2026-12-09.md`), pas ces deux fichiers. Les PR #333 et #334 portent une proposition AFTU 58; #347 une recherche sur les lignes sans arrêts et les matrices; #356/#357 sont des changements distincts. Aucun n'a été modifié.

Les deux branches de recherche repérées ont été examinées en lecture seule sans checkout : `research/accelerate-network-coverage-schedules-gps-2026-12-10` (commit `1a51e8b`, 10 décembre) conserve des audits de sources publiques GPS/horaires et d'extraction ArcGIS DDD; `research/missing-lines-directional-evidence-2026-12-10` (commit `b0a8b60`, 10 décembre) consigne notamment le rapprochement AFTU 57. Ces documents apportent des recherches antérieures et leurs limites, mais leurs URLs ne sont pas des consultations fraîches de cette passe. La PR #347 est brouillon/ouvert et n'a qu'un rapport daté du 9 décembre. Aucun contenu ni statut d'une PR historique n'a été modifié.

Les fichiers ont donc été **reconstruits à partir des catalogues et JSON présents dans le checkout**, pas à partir des seuls nombres du résumé. Le script `scripts/build_route_completeness_inventory.mjs` lit les 3 catalogues, les `directions` imbriquées, les profils et les notes sensibles. Le second CSV registre les URLs réellement conservées dans les catalogues et rapports internes. La reconstruction est reproductible et explicitement distinguée d'une récupération d'un artefact historique.

L'inventaire porte sur **toutes les 176 entrées** des trois catalogues explicites de `src/domain/publicBusLineCatalog.ts` (73 AFTU, 41 DDD, 62 TATA), une ligne par réseau/numéro. Il ne prouve pas que les catalogues comprennent toutes les lignes exploitées.

**État au moment de la reconstruction initiale de cet inventaire :** aucune page officielle, TransitRun ou Moovit n'avait alors été ouverte; le registre initial (389 associations / 219 URLs) était un inventaire de liens archivés, pas une preuve de consultation. Cette déclaration est historique et a été supersédée par la vérification web ultérieure documentée dans [`audit-verification-externe-ddd-aftu-tata-2026-12-11.md`](audit-verification-externe-ddd-aftu-tata-2026-12-11.md) : 9 fiches TransitRun, 2 catalogues TransitRun et des pages officielles/institutionnelles ont depuis été ouvertes le 2026-12-11. Le registre actuel distingue les consultations effectives des références archivées. Les cases « fiche non identifiée » signifient uniquement qu'aucune référence exacte n'avait été trouvée dans les éléments locaux initiaux; elles ne prouvent pas l'absence de fiche.

Le projet contient une règle de réutilisation plus restrictive que la simple disponibilité publique : aucun export massif Moovit n'est autorisé sans permission. Les grilles tierces existantes sont gardées comme provenance interne et ne sont ni nouvellement extraites, ni promues ici en horaires validés. Aucun horaire, arrêt, terminus ou itinéraire non prouvé n'a été ajouté au catalogue voyageur.

## Synthèse de l'inventaire

| Validation | Nombre | Interprétation conservative |
|---|---:|---|
| COMPLET | 0 | Aucun couple de séquences aller/retour et grille exploitable n'a reçu, dans cet audit, la validation externe exigée. |
| PARTIEL | 124 | Certaines informations existent, mais manque un sens, une grille exploitable ou une preuve actuelle. |
| À CORROBORER | 14 | Le dépôt contient des séquences/profils candidats qui exigent un rapprochement de corridor, source ou date. |
| CONTRADICTOIRE | 11 | Divergences locales annotées, dont les AFTU 58, 87, 89 et DDD 233; ne pas publier avant arbitrage. |
| BLOQUÉ | 27 | Aucun élément local suffisant pour établir les deux directions et leurs horaires. |
| **Total** | **176** | Comptage calculé sur les catalogues présents à la date de cette passe. |

Les nombres d'arrêts sont des occurrences ordonnées, pas des arrêts uniques. Le CSV distingue les séquences simples, les séquences validées par le responsable du projet et les données qui ne sont pas corroborées dans cette passe. Dans le checkout, **10 séquences directionnelles (5 lignes AFTU : 83, 88, 89, 90 et 91)** sont explicitement marquées comme validées par le projet; cette validation n'est pas une certification d'horaires par l'opérateur et ne résout pas nécessairement les terminus (89 reste en divergence). L'AFTU 58 a une séquence retour de 49 arrêts validée par le propriétaire dans les PR ouvertes #333/#334, mais elle n'est pas présente dans le checkout actif et n'est pas incluse dans les comptages locaux 39/43 du CSV. Une séquence manquante affiche `0 confirmé`; aucun sens n'est créé par inversion. Les profils horaires restent candidats/historiques/non licenciés pour réutilisation ou à recouper; **aucune grille complète n'est certifiée dans cette passe**.

## Fiches et données récupérées dans le dépôt

### AFTU

Le catalogue général conserve 73 numéros avec terminus de référence. `src/data/mobility-lines.json` apporte une séquence de waypoints pour une partie des lignes; des fichiers `aftu-*-directions.json` fournissent des séquences aller et retour candidates pour un sous-ensemble; `src/data/weekly-cells/` et les profils `outboundSchedule` / `inboundSchedule` conservent des horaires candidats sur certaines lignes. Les séquences sont distinctes quand elles sont effectivement présentes dans les deux champs. Le générateur compte les profils par sens et n'infère pas le second sens.

La plupart des références de fréquence locales ne sont pas des grilles opérateur certifiées. Une ligne qui a deux tableaux de données dans le dépôt n'est donc pas automatiquement classée `COMPLET`. Les cas expressément contradictoires (dont les divergences de terminus/corridor déjà documentées pour des lignes comme 1, 53 et 57) restent hors publication validée jusqu'à arbitrage. Le CSV donne l'état exact par numéro, les nombres de séquences candidates, la référence détaillée connue et la solution d'acquisition.

Références officielles enregistrées dans le code : index AFTU `https://aftu-senegal.org/infos-pratiques/`; lorsque présente, fiche de parcours `https://aftu-senegal.org/map/dakar-urbain-ligne-{N}/`. Les URL de fiche détaillée sont conservées dans le CSV pour chaque ligne où le dépôt en a une.

### Lignes prioritaires et cas protégés

- **AFTU 57** : deux séquences distinctes et des profils de passage internes couvrent 56/57 rangs; un rapport du 10 décembre documente le rapprochement du corridor Liberté 6–Rufisque. Les grilles sont Moovit et le projet refuse un export massif sans autorisation. Solution : demander une feuille de service ou un export licencié CETUD/opérateur; ne pas recopier le profil existant dans une autre ligne/réseau.
- **AFTU 41** : deux séquences et profils secondaires existent, mais le retour finit par un arrêt générique au lieu d'un terminus raccordé à Étage Madiale. Solution : obtenir une confirmation explicite du terminus et une source horaire réutilisable; quarantaine conservée.
- **AFTU 58** : le catalogue courant conserve une fiche Moovit Fass Mbao–Gueule Taupée (39/43 occurrences). Les PR ouvertes #333/#334 gardent séparément les 49 arrêts de retour SAHM/Gueule Tapée–COMICO Yeumbeul/Terminus 43, validés par le propriétaire, et indiquent un aller incomplet. Rien n'est copié ou fusionné avec ces PR. Il faut arbitrer le bon corridor et obtenir les rangs manquants de l'aller.
- **AFTU 87** : les 68/71 occurrences et fenêtres théoriques de départ sont conservées, mais l'index Bambilor–Mosquée Massalikou Djinane ne concorde pas avec le retour vers Maristes. Une publication ancienne signale une évolution sans séquence lisible. Reste `CONTRADICTOIRE`; ne pas réactiver.
- **AFTU 89** : 55/53 occurrences ont été validées par le propriétaire. L'index actuel Bargny–Croisement Niague ne prouve pas que ces extrémités correspondent à Terminus 89 ↔ Bargny/Gare TER. Garder les deux séquences, la divergence et le statut `CONTRADICTOIRE`.
- **AFTU 83, 90 et 91** : des séquences aller/retour validées au niveau projet sont conservées (83 : 93/90; 90 : 82/82; 91 : 70/70). Aucun profil de passages complet n'en découle; demander une grille valide dans les deux sens avant usage horaire.
- **AFTU 30/64 et autres terminus génériques** : préserver « Arrêt De Bus » et les occurrences répétées; aucune substitution géographique n'est autorisée sans pièce de l'opérateur.

### DDD

Le catalogue d'information voyageurs contient 41 entrées. Les séquences DDD transcrites dans `dddPublishedRoutes.ts` et les registres agrégés de séquences publiées sont des ordres de repères; ils ne garantissent pas une séquence d'arrêt retour distincte. Les séquences de circuits ne sont pas artificiellement séparées. Les fenêtres générales publiées ne sont pas converties en horaires de passage.

**Ligne 233 :** le dépôt conserve une fiche TransitRun explicite et deux matrices horaires tierces déjà dénombrées dans `audit-ddd-233-timetable-matrices-2026-12-10.md` (41 rangs aller, 39 rangs retour, matrices totalisant 316 courses dénombrées, mais non transcrites). Le propriétaire du projet a confirmé une cadence de ligne dans les deux sens : lundi–vendredi 07:00–21:00 à 15 min, samedi 07:30–20:50 à 20 min, dimanche 08:00–20:55 à 25 min. C'est une information au niveau de la ligne, pas une grille d'horaires de passage aux 41/39 arrêts; elle demeure séparée d'une `SourceGrid` et ne permet pas un compte à rebours fiable. La page DDD ne fournit pas les matrices complètes, et l'identité commerciale actuelle des rangs n'est pas certifiée. Le statut de la 233 dans le CSV reste `CONTRADICTOIRE` car la fiche réseau DDD décrite dans le dépôt reprend à tort le corridor Aéroport LSS de la 232, malgré la confirmation du terminus Baux Maraîchers–Palais 1 dans le guide CETUD. La cadence propriétaire ne résout pas la divergence des séquences.

Références DDD connues : `https://demdikk.sn/info-voyageurs/`, `https://demdikk.sn/reseau-urbain-dakar/`; fiche TransitRun déjà répertoriée : `https://transitrun.com/fr/public-transit-line_233_226860`.

### TATA

62 entrées sont visibles dans le catalogue public. Le catalogue de référence utilisé par le projet est issu principalement de MoMove (et non d'une publication officielle de l'opérateur); les 62 terminus ne constituent donc pas une preuve primaire. Les waypoints contenus dans `src/data/tata-lines.json` sont des pistes de parcours, pas des séquences aller-retour confirmées. Aucun horaire TATA autonome n'est qualifié d'officiel dans ce passage. Toute ligne reste partielle ou bloquée jusqu'à obtention de deux séquences sources indépendantes et d'une documentation horaire opérateur.

## Registre des références externes

À l'origine, le registre comptait 389 associations / 219 URLs exactes distinctes, dont 8 fiches TransitRun archivées. Après les vérifications partielles, il est enrichi et régénérable par `node scripts/build_external_route_reference_registry.mjs`; son état actuel compte 405 associations / 233 URLs distinctes, dont 21 lignes de registre marquées comme page effectivement ouverte le 2026-12-11. Plusieurs associations correspondent à la même page, donc 21 entrées consultées ne signifient pas 21 URL distinctes. Les trois fiches TATA de Dakar ouvertes en phase 3 (41, 55 et 60) ne fournissent pas un retour distinct ou des horaires; la fiche L3 consultée concerne Bus TATA Thiès, hors du périmètre des 62 lignes TATA Dakar. La date et la validation actuelles distinguent les pages effectivement ouvertes des références archivées seulement. Le détail et la portée de chaque preuve figurent dans [`audit-verification-externe-ddd-aftu-tata-2026-12-11.md`](audit-verification-externe-ddd-aftu-tata-2026-12-11.md).

## Références TransitRun disponibles et recherche à poursuivre

Les associations conservées explicitement dans les sources du dépôt sont :

- AFTU 24 : https://transitrun.com/fr/public-transit-line_24_226920
- AFTU 38 : https://transitrun.com/fr/public-transit-line_38_226932
- AFTU 41 : https://transitrun.com/fr/public-transit-line_41_226929
- AFTU 42 : https://transitrun.com/fr/public-transit-line_42_226925
- AFTU 47 : https://transitrun.com/fr/public-transit-line_47_226915
- AFTU 52 : https://transitrun.com/fr/public-transit-line_52_226941
- AFTU 69 : https://transitrun.com/fr/public-transit-line_69_226970
- DDD 233 : https://transitrun.com/fr/public-transit-line_233_226860

Les URL ci-dessus prouvent uniquement qu'une référence est archivée dans le dépôt, pas qu'elle a été consultée ou recoupée le 11 décembre 2026, ni que son identifiant correspond actuellement au corridor officiel. Les variantes aller/retour doivent être recherchées et rapprochées de leurs terminus avant de retenir un résultat. Les URL/horaires trouvés pour un numéro homonyme d'un autre opérateur ne doivent pas être rattachés automatiquement.

## Solution concrète par ligne et publication

Le CSV est le tableau obligatoire exhaustif : chaque entrée comporte les terminus, les nombres de séquences candidates, la confirmation par sens, la disponibilité de grilles, fréquence/amplitude si conservées, références, divergences, statut, et une action de complétion. Le traitement recommandé est :

1. Pour chaque ligne, consulter sa fiche et variantes TransitRun, archiver l'URL exacte et transcrire séparément les deux sens avec chaque rang d'arrêt.
2. Retrouver la page, affiche ou fiche de l'opérateur correspondante; vérifier que les deux terminus et le numéro commercial concordent avec TransitRun. Si les sources sont en désaccord, passer/maintenir en `CONTRADICTOIRE`.
3. Transcrire les horaires de départ et de passage seulement quand les cellules sont réellement publiées. Garder jours, sens, arrêts, durée et provenance attachés aux données. Une amplitude ou une fréquence seule ne génère pas de passages fictifs.
4. Si aucune grille ne peut être corroborée, demander à l'opérateur/CETUD une fiche actuelle, une grille par sens et jours, ou un export GTFS à calendrier valable. Conserver une estimation éventuelle dans une couche non publique distincte, jamais parmi les horaires confirmés.
5. N'intégrer dans le catalogue public validé qu'après contrôle des terminus, ordre de chaque sens, correspondance rang/heure, dates de validité et tests de non-régression.

### Priorité de complétion possible

1. **AFTU 57 puis 41** : les deux directions et des grilles par arrêt sont déjà conservées, mais leurs horaires sont tiers et le 41 a une extrémité générique. Obtenir l'autorisation/document opérateur et résoudre le terminus du 41; ne pas réexporter les pages Moovit.
2. **AFTU 58** : arbitrer la fiche courante contre le retour de 49 arrêts validé par le propriétaire dans les PR #333/#334, puis récupérer l'aller complet. Les PR restent inchangées.
3. **AFTU 83, 90, 91** : acquérir les horaires par direction pour les séquences validées. La validation des arrêts ne fournit aucune phase horaire.
4. **DDD 233** : résoudre le conflit 232/233 et obtenir les matrices via une copie/licence stable; transcrire 41/39 rangs indépendamment. Garder la cadence propriétaire hors grille de passage.
5. **DDD 210 et 228** : la PR documentaire #347 indique une matrice détaillée dans un seul sens et seulement des départs au terminus dans l'autre; obtenir le sens opposé et un fichier autorisé.
6. **TATA (toutes lignes)** : demander au CETUD/CAPTRANS et aux GIE identifiés les feuilles aller/retour, jours et horaires actuels; le catalogue MoMove/Covoiturage n'est pas une preuve opérateur.

Les confirmations opérateur/propriétaire encore nécessaires incluent au minimum AFTU 41 (terminus), 58 (corridor/aller), 87 (terminus), 89 (équivalence des terminus), 30/64 (terminus génériques), DDD 233 (corridor), et les horaires actuels AFTU/TATA. La PR #347 reste ouverte et non modifiée; sa recherche plus large est un apport existant, pas la validation de toutes les entrées du CSV.

Pour les lignes `BLOQUÉ`, la solution est l'acquisition des documents cités ci-dessus; le projet ne contient pas de base permettant de compléter avec fiabilité. Pour `PARTIEL`, la solution par ligne décrit dans le CSV le sens ou le profil manquant. Pour `CONTRADICTOIRE`, l'arbitrage du corridor précède l'extraction horaire. Pour `À CORROBORER`, le travail est une validation de provenance et de correspondance plutôt qu'une reconstruction.

## Vérifications effectuées dans cette reprise

- `node scripts/build_route_completeness_inventory.mjs` — succès : **176 entrées**, répartition 73 AFTU, 41 DDD, 62 TATA; statuts 124 `PARTIEL`, 27 `BLOQUÉ`, 14 `À CORROBORER`, 11 `CONTRADICTOIRE`, 0 `COMPLET`.
- `node scripts/build_external_route_reference_registry.mjs` — résultat initial avant la phase 2 : **389 associations, 219 URLs exactes distinctes**. Après les consultations effectives, le registre compte **408 associations, 236 URLs distinctes**, dont 21 enregistrements d’ouverture effective; la fiche TATA Thiès L3 est explicitement hors inventaire Dakar, et les fiches TATA 41/55/60 restent des séquences d’agrégateur sans retour/grille vérifiés. Les tests contrôlent ces totaux et les limites de rattachement.
- `node --test scripts/route_completeness_inventory.node-test.mjs` — **8/8 réussis**. Les tests vérifient le périmètre, l'absence de faux « complet », les divergences 58/87/89, DDD 233, les liens TransitRun explicites et l'attribution réseau/numéro des sources profil.
- `npm run test:all` — **succès** dans cette reprise : Vitest **1 364 tests / 150 fichiers**, Node **73 tests**, Python **372 tests (1 ignoré)**.
- `npm run build` n'a pas été relancé pendant cette reprise. Le rapport précédent du dépôt consignait un échec du smoke runtime avec 0 compteur DDD et 0 AFTU, après réussite de TypeScript/Vite; le problème doit rester signalé et ne constitue pas un résultat de ce nouveau passage.
- Aucun horaire, sens, arrêt ni donnée fonctionnelle n'a été modifié pour satisfaire les tests. Cette conclusion concernait la reconstruction initiale de phase 1; la vérification externe partielle de phase 2, ses 9 fiches ouvertes, les trois changements de statut et ses limites sont détaillés dans [`audit-verification-externe-ddd-aftu-tata-2026-12-11.md`](audit-verification-externe-ddd-aftu-tata-2026-12-11.md). Le travail reste très loin d'une vérification exhaustive des 176 lignes.

## Reprise phase 3 — état exhaustif (2026-12-11)

Les quatre livrables de phase 2 ont été relus et recalculés; le CSV de couverture conserve ses 176 lignes et les statuts **123 `PARTIEL`, 25 `BLOQUÉ`, 12 `À CORROBORER`, 16 `CONTRADICTOIRE`, 0 `COMPLET`**. Sur les 167 entrées annoncées comme non vérifiées en phase 2, trois pages TATA (41, 55 et 60) ont été ouvertes, sans fournir de seconde séquence ou d’horaire; il reste donc **164 fiches individuelles non ouvertes** parmi les 176 entrées. Les URL référencées, les catalogues réseau, les résultats de recherche et les données GTFS ne remplacent pas une fiche individuelle examinée.

Une page de la L3 « Bus TATA Thiès » a également été ouverte et ajoutée au registre avec une note de portée. Elle est géographiquement/opérationnellement distincte de l’inventaire TATA Dakar et ne corrobore aucune des lignes Dakar. Les divergences prioritaires DDD 217/218/219/228 et AFTU 57/58/64 restent ouvertes. La référence utilisateur AFTU 58, les réserves 87/89, les termes génériques, et les cadences DDD 233 restent séparés des preuves de séquence et de grille horaire.

Conclusion documentaire : inventaire reproductible et registre de provenance enrichi, mais mission d’audit externe exhaustif **inachevée**. La prochaine passe doit ouvrir chaque fiche/pièce individuelle manquante, consigner succès, contenu et limites ou erreur d’accès, puis ne changer un statut que sur preuve examinée. La réparation du smoke, elle, est détaillée dans [`phase-3-diagnostic-smoke-runtime-2026-12-11.md`](phase-3-diagnostic-smoke-runtime-2026-12-11.md).

## Phase 4 — suivi individuel, outils et état courant (11 décembre 2026)

Le suivi persistant [`progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv`](progression-fiches-individuelles-ddd-aftu-tata-2026-12-11.csv) contient les 176 identifiants réseau/ligne : 12 déjà examinés individuellement dans les passes précédentes et **164 fiches/pièces restant à ouvrir**. Les deux nouvelles cartes AFTU (57 et 64) sont des compléments pour deux des neuf lignes AFTU/DDD déjà ouvertes, pas de nouvelles identités ouvertes; elles ne changent donc pas le compte de 164. L’article Xibaaru est une source tarifaire historique multi-lignes, non 62 vérifications de fiches.

Le registre externe en clôture de phase 5 comptait **411 associations / 238 URLs distinctes / 34 associations fraîches**; les totaux 405/233/21 consignés ci-dessus décrivent des états antérieurs. Après les quatre tranches de phase 6 consignées, le registre conserve 411 associations / 238 URLs, avec **59 associations fraîches**. Le CSV de couverture conserve 176 identités; son décompte métier ne mesure pas les ouvertures. Tracker : **19 ouvertes / 157 non ouvertes en clôture phase 5**, puis **43 ouvertes / 133 non ouvertes après les consultations phase 6**. Les 176 fiches ne sont toujours pas toutes examinées. Les tests ciblés passent 10/10 après ajout des assertions phase 6. Les détails figurent dans [`phase-5-bilan-audit-ddd-aftu-tata-2026-12-11.md`](phase-5-bilan-audit-ddd-aftu-tata-2026-12-11.md) et [`phase-6-revue-documentaire-progress-2026-12-11.md`](phase-6-revue-documentaire-progress-2026-12-11.md).

`npm run smoke:arena` a réussi avec Chromium temporaire; les assertions n’ont été ni supprimées ni relâchées. OSM/ArcGIS : les workflows, entrées et formats d’export ont été qualifiés, mais aucune paire JSON authentique requise par le comparateur n’est disponible localement; le comparateur n’a pas été lancé sur des données inadaptées. Git : branche Arena et HEAD conservés, sans nettoyage, suppression, commit, push, fusion ni changement de branche. Détails : [`phase-4-environnement-chromium-osm-git-2026-12-11.md`](phase-4-environnement-chromium-osm-git-2026-12-11.md).
