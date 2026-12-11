# Accès aux données AFTU déjà validées — correctif d'accès, 10 décembre 2026

Ce correctif ne recherche aucune donnée nouvelle. Il rend accessibles des
séquences qui existaient déjà dans le dépôt et corrige trois incohérences
d'accès. Aucune séquence n'est recopiée : les fiches directionnelles restent
l'unique source de l'ordre des arrêts, le catalogue reste la référence des
numéros et des terminus.

## 1. AFTU 90 — entrée de catalogue manquante

`src/data/aftu-90-directions.json` contient deux séquences validées par le
responsable du projet (82 arrêts aller, 82 arrêts retour, sans dédoublonnage).
`src/data/mobility-lines.json` n'avait aucune entrée pour ce numéro : le
copilote répondait « la ligne 90 n'est pas documentée ».

- Ajout d'une entrée catalogue AFTU 90 avec les terminus de la fiche validée
  (`Terminus 90 (Départ)` → `Deni Birame Ndao Nord (Terminus)`).
- `waypoints` reste vide : la fiche directionnelle est lue directement, aucune
  séquence n'est dupliquée dans le catalogue.
- Aucune fréquence, aucun horaire, aucune coordonnée n'est ajouté.
- La note de la 83 est alignée sur le même principe (elle annonçait qu'aucun
  retour n'existait alors que la fiche validée en fournit un).

Tests : `src/data/aftu-90-catalog-correspondence.test.ts`.

## 2. Copilote — lecture partagée des fiches validées

`src/domain/validatedAftuDirectionalSheets.ts` (nouveau) admet les fiches
directionnelles sous exactement les règles déjà utilisées par
`passengerLineSheets.ts` : deux sens complets, occurrences attendues respectées,
validation du responsable du projet. Il ne crée ni ne recopie aucune donnée.

- `passengerLineSheets.ts` lit désormais ce module (même sortie qu'avant).
- `mobilityKnowledge.ts` restitue les deux sens pour les lignes admises au lieu
  d'annoncer « arrêts intermédiaires pas encore transcrits ».
- Un seul sens documenté reste présenté comme tel : aucun sens n'est obtenu en
  inversant l'autre.
- Une question d'horaire, de fréquence ou de tarif garde la réponse honnête
  existante (« aucun prochain départ fiable »), les listes ne contenant aucune
  heure.

Tests : `src/domain/copilot.aftuSheets.test.ts` (88, 89, 90, 91), plus la mise
à jour des attentes de `mobilityKnowledge.test.ts`.

## 3. TER / BRT — libellé affiché dans `<strong>`

`serviceStatus.ts` expose `serviceDisplayLabel()` et le délai de reprise
(`minutesUntilStart`). `ReferencePassage` s'appuie sur
`getServiceDisplayState()` pour écrire le `<strong>` :

- `FINISHED` → « Fin de service » ;
- `UPCOMING` → « Reprise dans N min » ;
- `ACTIVE` avec départ → décompte inchangé.

Aucun `<small>`, aucune nouvelle horloge, aucun demi-arc n'est ajouté. Le
tableau par station réutilise l'amplitude déclarée du réseau au lieu de déduire
un état de service d'un horaire de passage.

Tests : `src/domain/serviceStatus.terBrt.test.ts` et trois cas rendus dans
`src/App.test.tsx` (TER et BRT, fin de service / reprise / service actif).

## Éléments volontairement inchangés

- AFTU 87 : conflit documentaire, exclusion maintenue.
- DDD 233 : pas de matrice horaire vérifiable, compte à rebours toujours désactivé.
- Terminus génériques : aucune substitution.
- AFTU 83 et 84 : données validées préservées (seule la note de la 83 a été
  rendue exacte).
- Maritime et Explorer : aucune modification de comportement.

## Validation

`npm test`, `npm run test:node`, `npm run test:data`, `tsc -b`,
`npm run build` (dont les deux smoke tests de bundle), `audit:bus`,
`audit:bus-signs`, `audit:bus-boards`, `audit:bus-screen` : tous verts.
La table `docs/couverture-sources-bus.md` est inchangée (aucune source nouvelle).

## Audit final avant fusion (D — TER / BRT)

Matrice des trois états vérifiée sur les cartes réseau **et** les tableaux par
station, à partir de la base validée (`6798248`) comparée au commit audité.

| Heure (Dakar) | Carte TER | Carte BRT | Tableau TER | Tableau BRT |
| --- | --- | --- | --- | --- |
| 03:00, service terminé | `FINISHED` — Fin de service | `FINISHED` — Fin de service | Fin de service | Fin de service |
| 05:30, avant ouverture | `UPCOMING` — Reprise dans 47 min | `UPCOMING` — Reprise dans 30 min | Reprise dans 47 min | Reprise dans 30 min |
| 12:00, service actif | `ACTIVE` — décompte | `ACTIVE` — décompte | décomptes | décomptes |
| 21:59, dernier départ passé | `ACTIVE` — 7 h 36 (inchangé) | `FINISHED` — Fin de service | Fin de service | Fin de service |

Deux points relevés pendant l'audit et corrigés, car démontrés :

1. **Statut du chemin ACTIVE modifié.** Une première version court-circuitait
   `summaryStatus === 'ACTIVE'`, ce qui basculait la carte réseau TER en vert à
   21:59 alors que la base affichait un créneau gris (`is-finished`). Le statut
   reprend désormais la résolution d'origine, à l'identique ; seul le texte du
   `<strong>` change. La carte réseau dont l'amplitude déclarée est encore
   active conserve donc son décompte (« 7 h 36 » à 21:59), comme avant.
2. **Couleur et texte contradictoires.** La carte réseau pouvait afficher un
   en-tête `ACTIVE` avec le texte « Fin de service ». Ce cas est écarté : un
   réseau déclaré actif garde son décompte ; « Fin de service » n'apparaît que
   lorsque le service est réellement terminé.

Écarts attendus et voulus, limités au texte du libellé :

- créneau du lendemain après le dernier départ : « 3 h 17 » → « Fin de service »
  (carte) et « 7 h 36 » → « Fin de service » (tableau par station) ;
- avant ouverture : « 47 min » → « Reprise dans 47 min », « 30 min » →
  « Reprise dans 30 min » ;
- aucun `<small>`, aucune horloge et aucun demi-arc ajoutés dans ces états ;
- le passage `RUNNING` d'un train déjà parti reste affiché en décompte
  (comportement d'origine conservé).

## Points examinés et laissés inchangés

- **AFTU 90** : une seule entrée par registre (catalogue, lignes unifiées,
  lignes bidirectionnelles, fiches voyageurs 82/82). Terminus identiques à la
  fiche, `waypoints: []`, aucune fréquence ni horaire. Le copilote restitue
  « 82 arrêts » et refuse toujours un décompte sur « AFTU 90 horaires ».
- **AFTU 89** : divergence de terminus conservée et documentée
  (`status: corridor_overlap_endpoint_identity_unconfirmed`, aller 55 / retour
  53, aucun renommage automatique). Aucun terminus modifié, faute de preuve.
- **Registre d'audit interne** (`CurrentBusRouteAuditPanel`) : les lignes 90
  restent signalées `MISSING_DIRECTION_STOPS` / `DIRECTION_NOT_VERIFIED`, comme
  en base. Ce panneau est réservé au Console technique : il ne conditionne ni le
  catalogue voyageur ni le copilote. Le corriger supposerait d'ajouter la 90 et
  la 84 aux séquences bidirectionnelles, c'est-à-dire de créer une seconde
  source pour des données déjà validées — écarté explicitement.

## Instabilité de test détectée et corrigée (E)

Le job `Build, tests and dependency audit` a échoué sur le run `push` du commit
`dadb4d0`, alors que le run `pull_request` du **même commit** réussissait. La
différence se limitait à l'étape « Run frontend and local data tests » : test
instable, pas une dépendance réseau.

Test en cause : `accordéon maritime compact → affiche un seul compte à rebours
compact dans la barre`. Il lisait l'heure réelle sans horloge figée. Or
`MaritimeFerrySummary` n'expose `role="timer"` que si un départ est à moins de
60 minutes ; à 20 h 19 (heure de la CI), plus aucun départ n'est aussi proche,
d'où l'échec.

Vérifié comme **préexistant** : la base `6798248`, sans aucune modification de
cette PR, échoue sur le même test (1 failed / 1321 passed). Aucune régression
n'est donc imputable à la PR ; le test est rendu déterministe (heure figée un
mercredi 11 h 30, `shouldAdvanceTime` pour laisser aboutir la région asynchrone,
`vi.useRealTimers()` en fin de test). Trois exécutions consécutives de
`npm test` à l'heure exacte de l'échec donnent 1355/1355.

## Correction du diagnostic interne (avant fusion)

Le panneau `CurrentBusRouteAuditPanel` comptait AFTU 84 et 90 comme « séquence
d’arrêts absente ou incomplète » (`MISSING_DIRECTION_STOPS`, `stopCount: 0`),
alors que ces deux lignes disposent de fiches directionnelles validées
complètes (73/73 et 82/82). Le diagnostic était trompeur : la donnée existe, elle
n'est simplement pas lue par le registre bidirectionnel.

Trois constats sont désormais distincts, sans changer le catalogue :

| Constat | Signification | Lignes concernées |
| --- | --- | --- |
| `VALIDATED_SHEET_NOT_WIRED` | Fiche validée disponible, non raccordée au registre | AFTU 84, AFTU 90 |
| `MISSING_DIRECTION_STOPS` | Aucune séquence, ni catalogue ni fiche validée | AFTU 85, etc. |
| `DIRECTION_NOT_VERIFIED` | Séquence présente mais aucun document validé | inchangé |

Mise en œuvre :

- la fiche validée est **lue** via `validatedDirectionalSheet()`, jamais recopiée ;
  le catalogue garde `stopNames: []` pour 84 et 90, et un test le vérifie ;
- le constat porte le nombre d'occurrences et le lien de la fiche de référence ;
- le résumé expose « Fiches validées non raccordées » et un filtre dédié ;
- le libellé « absente ou incomplète » devient « Séquence d’arrêts absente »,
  réservé aux cas réellement dépourvus de données.

Aucun autre affichage ni comportement validé n'est modifié : `completeLines`
reste à 5, `DIRECTION_NOT_VERIFIED` reste à 218, et aucune séquence n'entre dans
le catalogue.

Tests ajoutés : 8 assertions d'audit (`bidirectionalRouteAudit.test.ts`),
3 cas de registre (`currentBusRouteAudit.test.ts`), 2 cas de rendu
(`CurrentBusRouteAuditPanel.test.tsx`). Suite complète : 149 fichiers / 1362 tests.

## Fusion et déploiement

- PR **#353 fusionnée** le 2026-12-11 (`c3a244b`), checks verts avant fusion :
  `Build, tests and dependency audit`, `Verify private GTFS ingest function`,
  `Verify private GTFS worker database migration`, `audit`,
  `Optional DDD OSM relation evidence`. `MERGEABLE` / `CLEAN`.
- CI sur `main` après fusion : **succès** (run `48717392015`).
- Déploiement GitHub Pages : **succès** (run `48717392079`, étapes `build` et
  `deploy` vertes).
- Vérification de l'artefact publié : `index-DFc1Hts0.js` et
  `route-audit-Dt-7rjD4.js` ont les empreintes exactes de la build locale, et le
  chunk d'audit publié contient bien `Fiche validée disponible, non raccordée au
  catalogue`, `Fiches validées non raccordées` et `validated-sheet-not-wired`.
- Application servie en local sur l'artefact déployé : `index.html` et les deux
  chunks répondent HTTP 200, et la fiche AFTU 90 y est présente.
