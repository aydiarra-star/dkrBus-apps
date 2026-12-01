# Audit de fiabilité des horaires — 1er décembre 2026

## Périmètre

Audit en lecture du dépôt `aydiarra-star/dkrBus-apps`, branche `main`, révision de référence `0ef9a7bf9e05efc59f32f61afeb23b933eedf559`. Application visée : https://aydiarra-star.github.io/dkrBus-apps/.

Cet audit distingue strictement :
- un horaire transcrit et daté ;
- une grille hebdomadaire documentée ;
- une fréquence de référence ;
- une projection de modèle ;
- une estimation issue d'observations ;
- un flux temps réel horodaté.

Ces notions ne sont pas interchangeables.

## Constats confirmés dans le code

1. **Panneaux DDD/AFTU/TATA** — `EstimatedLineScheduleBoard` sépare les éditions datées, les fiches et les projections. Les projections de modèle sont masquées par défaut ; si l'utilisateur les demande, elles portent le libellé « Projection non confirmée » et ne reçoivent pas de compte à rebours. La PR #284 a renforcé l'affichage en compte à rebours pour les passages effectivement datés/hebdomadaires, sans convertir les projections non confirmées en échéances.
2. **TER/BRT** — `headways.ts` calcule un prochain créneau théorique à partir d'une fréquence, d'une amplitude et des jours de service. Le code rappelle explicitement que ce n'est ni une position de véhicule ni un retard observé. Une fréquence ne révèle pas à elle seule la phase réelle d'un véhicule.
3. **TER Dakar–Diamniadio** — le tableau du tronc commun utilise 13 gares et des offsets de parcours de référence. Il s'agit d'une projection depuis la grille de fréquence, pas d'un horaire de mission observé à chaque gare. Le segment Diamniadio–AIBD est défini séparément dans le référentiel.
4. **GPS** — la géolocalisation utilisateur et les points de carte ne constituent pas une position GPS d'un bus. Aucune position de véhicule ne doit être affichée comme réelle sans flux opérateur horodaté et frais.
5. **Observations DDD/AFTU** — `observedWaits.ts` est isolé et non connecté à l'interface ni à un stockage persistant. Il exige au moins 12 intervalles, limite les observations à 60 jours et sépare réseau, ligne, sens, arrêt, jour et période. Il ne doit pas être activé sans collecte volontaire et validation.
6. **Sources secondaires** — le dossier contient des références à Moovit, mais la PR #253 documente que l'extraction en masse a été retirée après vérification des conditions d'utilisation ; aucune extraction automatique ni import non autorisé ne doit être ajouté.
7. **Données bus** — les fiches officielles AFTU et DDD restent à compléter/réconcilier : voir les issues #32 et #33. La PR #272 (audit Waymark AFTU) est encore ouverte et n'active pas automatiquement les géométries extraites.
8. **Passages observés** — l'issue #34 décrit une collecte volontaire DDD/AFTU, mais aucun signalement ne doit être simulé ou prérempli pour atteindre le seuil statistique.

## Évolution réalisée dans cette branche

Le panneau TER Dakar–Diamniadio affichait en dur « 8 / 20 min » et un libellé de jours statique, alors que le calcul utilisait déjà `TER_DAKAR_DIAMNIADIO_FREQUENCIES`.

Le composant utilise désormais `libelleFrequenceTerDakarDiamniadio()`, calculé à partir du référentiel partagé, et supprime le second affichage redondant de fréquence. Un test de composant verrouille la présence des deux périodes de fréquence et l'absence du libellé redondant.

Cette évolution ne modifie aucun horaire, fréquence, calendrier, gare, offset, itinéraire ou position GPS.

## Priorités de fiabilisation

### P0 — Bloquer les faux horaires et faux temps réel
- Conserver les statuts séparés : horaire daté, grille hebdomadaire, fréquence, projection, estimation observée, temps réel.
- Ne jamais transformer le GPS du voyageur en GPS de véhicule.
- Ne jamais faire descendre un compte à rebours vers une projection non confirmée.
- Vérifier les dates de validité et calendriers avant tout affichage.

### P1 — Renforcer les horaires affichés
- Raccorder chaque cellule affichée à sa source, son URL, sa date de consultation, son jour de service, son sens et son arrêt/rang.
- Réconcilier les variantes DDD et AFTU avec les publications actuelles des opérateurs ; conserver les contradictions non résolues.
- Importer uniquement les tableaux dont l'usage et la provenance sont vérifiables.
- Rejouer les audits de panneaux et de cellules après chaque changement de source.

### P2 — GPS et observations
- Chercher un flux opérateur documenté (GTFS-RT/SAE/API) avec timestamp, identifiant de véhicule/course, fraîcheur et licence.
- À défaut, garder le GPS utilisateur pour la proximité et le cheminement piéton uniquement.
- Étudier la collecte volontaire des passages DDD/AFTU selon l'issue #34, derrière un contrôle qualité et sans collecte GPS en arrière-plan.

## Recette à exécuter avant publication

Depuis un checkout propre :
```sh
npm ci
npm run build
npm run test:all
npm run audit:bus-boards
npm run audit:bus-screen
npm run audit:bus-signs
npm run audit:bus-day
npm run audit:bus
npm run audit:place-connections
npm run audit:passenger-transfers
npm run smoke:arena
```

Les commandes ci-dessus constituent la recette attendue ; cet audit distant n'affirme pas qu'elles ont été exécutées dans cette session. La révision de référence n'a pas fourni de run CI exploitable via l'API consultée au moment de l'audit. La fusion et la publication restent conditionnées aux contrôles verts et à la revue du diff.

## Décision

Continuer sur `dkrBus-apps` comme dépôt de production. Les données existantes et leurs garde-fous sont la base de continuité ; les nouvelles données doivent être ajoutées de façon traçable et additive. Aucun déploiement ne doit être présenté comme certifié tant que les tests, les audits de données et la recette du build publié n'ont pas été vérifiés.


## Sources externes à exploiter sans extraction non autorisée (vérification du 1er décembre 2026)

- **CETUD Mobilités** — la fiche officielle de l'application annonce les lignes, arrêts, horaires et itinéraires AFTU, DDD, BRT et TER. C'est une référence de comparaison manuelle et un canal de signalement ; la fiche publique ne fournit pas à elle seule un flux téléchargeable ou une API réutilisable. URL : https://play.google.com/store/apps/details?id=sn.cetud.move
- **Moovit** — une API officielle existe, avec authentification par clé et signature HMAC ; la documentation décrit notamment les arrivées aux arrêts et un flux GTFS-RT. L'intégration doit passer par un accès contractuel/API autorisé, avec respect des en-têtes de cache. La WebApp Moovit interdit notamment le scraping, l'export, l'extraction en masse et la constitution d'une base de données à partir de son contenu. URLs : https://api-docs.moovit.com/ et https://moovit.com/legal/webappterms/
- **PassBi** — le site public affiche actuellement une offre de planification, paiement et suivi multimodal. Cette présentation commerciale ne prouve pas qu'un endpoint public, une licence de réutilisation ou un flux de positions véhicule soit disponible pour Dakar Bus. À vérifier par documentation technique et autorisation avant intégration. URL : https://senpassbi.com/
- **Flux GTFS-RT** — pour qualifier un vrai temps réel, rechercher un flux GTFS-RT/SIRI documenté, avec horodatage, fraîcheur, identifiants de courses/véhicules et licence. Le standard GTFS-RT et les exigences de publication sont décrits ici : https://doc.transport.data.gouv.fr/type-donnees/operateurs-de-transport-regulier-de-personnes/administration-des-donnees-transport-collectif/publier-des-donnees-temps-reel/temps-reel-des-transports-en-commun

Aucun de ces constats ne confirme qu'un flux de véhicules DDD/AFTU/TER/BRT de Dakar est actuellement accessible à Dakar Bus. Les sources applicatives sont des pistes de vérification, pas une autorisation d'aspirer leurs données ni une preuve de positions en direct.
