# Interface voyageur sans source visible — nettoyage centralisé

Date : 2026-12-10
Portée : interface publique (Explorer, recherche, copilote, fiches cartographiques).
Statut : `INTEGRE` — testé, buildé, prêt pour déploiement.

## Constat

La règle de la section 12 (« aucune source documentaire, citation, annotation de
recherche ou lien externe ne doit apparaître dans l'interface publique ») était
respectée sur la plupart des surfaces, mais trois fuites réelles subsistaient :

1. **Résumé de recherche (App.tsx)** — le texte de `answerAssistant` était rendu
   brut dans `.assistant-reply-text`. Les réponses sur les horaires TER/BRT, les
   tarifs, les zones BRT et les contacts opérateurs contenaient
   `Source : … (https://…)` et `Vérifiée le …`. La ligne `Source :` s'affiche
   donc telle quelle à l'écran.
2. **Copilote (`copilot.ts`)** — le panneau de chat et la lecture audio
   consommaient le texte brut du copilote. Aucun nettoyage n'était appliqué côté
   domaine ; le seul filet existant (`stripPublicSourceTail`, propre au panneau)
   ne retirait qu'un bloc final `\nSource :` et laissait passer les provenances
   inline.
3. **Fiches cartographiques (`referenceMapPoints.tsx`)** — le détail d'un arrêt
   de référence affichait un lien cliquable
   `<a href=…>Source : {authority}</a>` et le statut de vérification
   (« Vérifiée le … ») directement dans la bulle de la carte publique.

## Correctif

Nouveau module unique `src/domain/publicText.ts` :

- `publicPassengerText(text)` — version voyageur d'un texte de réponse.
- `exposesExternalSource(text)` — garde-fou de test.

Le nettoyage retire uniquement des segments de provenance identifiables : URL,
ligne ou phrase `Source : …`, `Fiche opérateur : …`, date de consultation,
renvoi « les sources sont dans … », et les phrases de pur statut de
vérification. Il conserve toute la substance voyageur : horaires, arrêts,
lignes, tarifs, réserves de service.

Points de vigilance traités (couverts par des tests) :

- « de référence : » est une formule voyageur (« ticket aller simple de
  référence : 500 F ») et ne doit jamais déclencher une coupe ; seul le mot
  « source » ou un libellé de provenance explicite le fait.
- Une provenance inline ne doit pas emporter la réserve qui la suit
  (« Une fréquence seule ne permet pas de déduire un départ imminent. »).
- Une URL ne doit jamais être découpée au milieu d'un domaine
  (`www.sunubrt.sn` → fragment `sunubrt.sn`).
- Le nettoyage est idempotent et respecte l'espace française avant `:` et `;`.

Branchements :

| Surface | Fichier | Changement |
|---|---|---|
| Résumé de recherche | `src/App.tsx` | rend `publicPassengerText(answer.answer)` |
| Copilote + synthèse vocale | `src/domain/copilot.ts` | `copilotAnswer` nettoie le texte avant de le retourner ; `copilotReply` reste la logique interne |
| Fiches cartographiques | `src/components/referenceMapPoints.tsx` | suppression du lien `Source :` et du statut de vérification affiché |

## Traçabilité conservée

Aucune donnée de provenance n'est supprimée des fichiers internes :
`frequencies.ts`, `referential.ts`, `mobilityKnowledge.ts`, `fares.ts`,
`assistant.ts` et les jeux de données gardent `sourceUrl`, `verifiedAt`,
`verificationStatus` et les dates de consultation. Le nettoyage s'applique au
seul texte affiché, pas aux données.

Les tests documentaires (`mobilityKnowledge.test.ts`, `answers.test.ts`)
continuent de vérifier que les générateurs internes conservent les URL ; le
nettoyage voyageur est vérifié séparément (`publicText.test.ts`).

## Tests

- `src/domain/publicText.test.ts` — 10 tests (provenance en fin de réponse,
  provenance inline, faux positif « de référence », renvoi interne, idempotence,
  réserves préservées, fragment d'URL, typographie française).
- `src/components/referenceMapPoints.test.tsx` — nouveau test de rendu : aucune
  ancre, aucune URL, aucune mention `Source :` dans les fiches.
- `src/domain/copilot.test.ts` — l'attente « pas un suivi en direct » est
  remplacée par l'exigence inverse : ni URL ni `Source :` dans la réponse
  voyageur.
- `src/domain/mobilityKnowledge.test.ts` — vérifie que le générateur garde son
  URL et que le texte voyageur ne la contient plus.

Résultats : **146 fichiers de tests, 1319 tests, tous verts** ; `tsc -b` sans
erreur ; `npm run build` conforme, y compris le smoke test du bundle construit
(Explorer, Trajet, Alertes, Paramètres).

## Reste à faire (hors de ce correctif)

- Les dates de consultation restent dans `fareGridSummaryText()` et
  `formatReferentialSource()` comme provenance interne ; elles sont retirées au
  rendu mais ces fonctions restent des générateurs documentaires, pas des
  formateurs d'interface.
- Les sources réellement utiles au voyageur (numéros d'opérateurs, canaux
  officiels d'information) restent affichées : ce ne sont pas des références
  documentaires.

## Deuxième passe — liste des lignes et identifiants internes

Audit de `answerMobilityKnowledge` (branche « liste ») :

1. **Numéros répétés et désordonnés.** La liste concaténait une entrée par
   variante (`UNIFIED_BUS_LINES` + `remoteCandidateLines`) sans dédoublonnage
   ni tri : « AFTU / TATA : 1, 2, …, 89, 91, 39, 40, …, 84 » avec chaque
   numéro répété. Corrigé par `documentedCodes()` (Set + tri numérique
   `localeCompare`) ; la réponse devient une liste unique croissante.
2. **Identifiant de réseau interne affiché.** La branche « ligne non
   documentée » interpolait `networks.join('/')`, ce qui produisait
   « La ligne 90 aftu_tata n’est pas documentée… ». Un libellé voyageur unique
   (`networkLabel`) est maintenant utilisé partout : « La ligne 90 AFTU / TATA… ».

Données non modifiées : seule la présentation du texte a changé.

Tests ajoutés (`mobilityKnowledge.test.ts`) : numéros dédoublonnés et triés,
absence de `aftu_tata` dans les réponses, libellé français pour un numéro absent.

### Vérification finale

- `vitest` : **146 fichiers, 1322 tests, tous verts**.
- `node --test` : **65 tests, tous verts**.
- `tsc -b` : aucune erreur.
- `npm run build` : bundle conforme + smoke test runtime (Explorer, Trajet,
  Alertes, Paramètres).
- Serveur de développement : répond 200 sur `/dkrBus-apps/` y compris avec un
  `Host` de prévisualisation, sans erreur d’origine.
