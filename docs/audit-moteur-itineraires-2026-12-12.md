# Audit ciblé du calculateur d’itinéraires — 12 décembre 2026

## Portée et conclusion

Audit du dépôt `dkrBus-apps` uniquement, sur la base `main` `0f09484` (branche de travail Arena). Les PR historiques et leur contenu ont été consultés sur GitHub ; aucune autre branche n’a été importée ou fusionnée. La fondation du calculateur est déjà intégrée (PR #270, puis #274/#275) : ce chantier ne la remplace pas.

**État :** graphe multimodal et recherche temporelle multicritère existent, mais le graphe passager local ne contient pas encore de transfert inter-réseaux utilisable. Aucune proximité de carte, identité de gare, numéro de ligne similaire ou nom partagé ne crée une arête. La présente correction améliore la recherche de lieux en tolérant les petites fautes, sans rendre ces lieux plus admissibles au calcul.

## Inventaire reproductible du graphe local actif

Comptage exécuté sur `dakarNetwork` après `buildNetwork(localPassengerData)` avec le serveur Vite de test :

| Mesure | Valeur | Méthode |
|---|---:|---|
| Directions admises | 5 | `dakarNetwork.patterns.length` |
| Instances d’appels directionnels | 68 | Somme de `pattern.calls.length` |
| Points d’appel uniques | 36 | `Place.kind === 'call'` dans `dakarNetwork.places` |
| Points du graphe tous types | 50 | `dakarNetwork.places.size` |
| Quais physiques distincts | 12 | `Place.kind === 'platform'` |
| Chemins (nœuds) | 2 | `Place.kind === 'path'` |
| Arêtes piétonnes | 4 | Somme de `dakarNetwork.walking` |
| Directions rejetées à la compilation | 0 | `dakarNetwork.rejected.length` |

Détail des cinq directions : TER Dakar → Diamniadio (13 appels) ; BRT B1 Préfecture de Guédiawaye → Petersen (23) et portion Petersen → Gueule Tapée (22) ; DDD 1 Médina → Sandaga, vers Leclerc (8), et PMI Médina → Rue 37, vers Parcelles (2). Les deux directions DDD sont des portées partielles distinctes, pas une ligne DDD 1 complète.

Ce comptage **n’est pas** le nombre de lignes du catalogue, de lignes exploitées dans Dakar, ni d’arrêts distincts de l’ensemble des réseaux. Il ne comprend pas un éventuel snapshot GTFS publié : celui-ci est facultatif, daté, chargé à l’exécution et absent du dépôt local audité. Les 110 entrées du manifeste `mobility-lines.json` (73 AFTU + 37 DDD) sont elles aussi un périmètre documentaire, pas le graphe passager ; le rapport de couverture correspondant donne 80 séquences textuelles et 30 entrées sans waypoint (voir `passenger-catalogue-coverage-audit-2026-12-12.md`).

## Architecture conservée

- `src/routing/network.ts` valide les identités, ordres, provenances, directions, horaires et géométries ; une direction invalide n’est pas partiellement compilée.
- `vehicleGraph.ts` ne suit que les voies directionnelles attribuées à chaque paire d’appels ; `walking.ts` fait un Dijkstra orienté sur des cheminements piétons revus.
- `search.ts` effectue un balayage multimodal par nombre de montées, avec frontières de Pareto, services datés, accessibilité et marge de transfert ; borne par défaut à trois changements, configurable jusqu’à cinq.
- `samePlatformChanges.ts` n’admet une exception qu’avec preuve dédiée entre deux appels et courses horaires déclarées. Les correspondances ordinaires demandent des arêtes piétonnes orientées avec accès, traversées et obstacles vérifiés.
- `ranking.ts` conserve une seule option lorsqu’elle gagne plusieurs critères. `presentation.ts` transmet les segments effectivement calculés à la carte sans reconstruire de géométrie.
- `passengerEdition.ts` admet un complément distant uniquement pour le snapshot et la date attendus ; données et identifiants sont bornés, et une admission invalide échoue en bloc.

La compilation des itinéraires et leur recherche sont déjà séparées de la liste de sélection, de la présentation et des géométries cartographiques. Pas de second moteur introduit.

## Correspondances : capacité et état réel

L’algorithme sait chercher plusieurs changements : ses tests synthétiques couvrent des chaînes de trois véhicules, les horaires manqués, le sens retour explicite, les changements same-platform revus, la marche, et le classement. Ces fixtures synthétiques prouvent la logique, **pas** l’existence d’un tel trajet à Dakar.

Le relevé daté par `node scripts/audit_passenger_transfers.mjs --at 2026-11-18T19:00 --json` retrouve 4 arêtes piétonnes locales, toutes à Scat Urbam et toutes réservées à l’accès ou à la sortie du BRT. Elles ne constituent pas des changements entre véhicules. Les 86 directions de dossiers de correspondance de cet audit restent bloquées avant validation horaire ; deux directions de service additionnelles sont évaluées dans les dossiers concernés. Aucun transfert DDD↔AFTU/TATA, bus↔BRT, bus↔TER, BRT↔TER, ni maritime↔bus n’est donc qualifié comme parcours passager local dans cette version.

Les deux plateformes BRT reliées à Petersen ne prouvent que les rôles déclarés selon leurs appels ; elles ne raccordent pas un arrêt de bus. Les audits de sites et les pièces requises sont dans `docs/bilan-panneaux-et-correspondances.md`, `docs/validation-physique.md`, `docs/pieces-par-sens.md` et les dossiers `src/admin/dakarTransferDossiers.ts`. « Bloqué » signifie preuve absente pour le moteur, pas impossibilité physique sur place.

## Recherche de lieux : correction livrée

`src/domain/stops.ts` gérait déjà casse, accents, apostrophes, tirets, préfixes, mots-clés et recherche progressive ; les arrêts du snapshot sont cherchés séparément par l’API existante. Elle ne corrigeait pas les fautes simples. La recherche locale ajoute maintenant une distance de Damerau–Levenshtein bornée aux tokens : une édition pour les mots de 4–9 lettres, deux à partir de 10, et seulement si chaque mot significatif de la requête correspond. Les correspondances exactes et préfixes gardent la priorité ; mots courts et codes numériques ne déclenchent pas de correction approximative. Ce mécanisme ne crée aucun point, aucune géolocalisation, aucun alias durable ou identité d’arrêt.

Cas testés : « guediawye » → Guédiawaye, « petersne » → Petersen, « keurr massar » → Keur Massar, requêtes exactes prioritaires et requête sans résultat conservée.

## Données et lacunes à ne pas masquer

- TER : uniquement le sens et les 13 appels de phase 1 Dakar → Diamniadio dans le graphe local ; AIBD est hors périmètre de cette desserte.
- BRT : B1 seulement dans les portées/directions indiquées ; retour complet et B2 passager non admis dans le graphe local.
- DDD : deux portions directionnelles partielles de la ligne 1. Les fiches, géométries candidates et panneaux d’autres lignes ne sont pas en soi des appels admis avec voies, calendrier et heures.
- AFTU/TATA : zéro direction active dans le graphe voyageur local. Le catalogue/manifeste, les fiches, dessins et séquences textuelles restent consultables/documentaires selon leurs statuts ; ils ne sont pas assimilés à des quais et horaires calculables.
- Maritime : F1–F4 et des tableaux de passages sont affichés dans les composants maritimes, mais ils ne sont pas compilés dans `dakarNetwork` comme lignes, arrêts géolocalisés, accès, géométries directionnelles et transferts. Aucun itinéraire maritime n’est affirmé.
- Horaires fiables par arrêt, fréquences, durées, coordonnées de quais et sens manquent pour une couverture bus complète ; les contradictions AFTU 217/218/233, AFTU 84–91 et les données historiques DDD recensées restent à qualifier. Les documents d’audit préservent ces conflits ; aucune hypothèse ne les résout ici.
- Les heures TER/BRT du calculateur ont leurs propres modèles explicitement signalés ; elles ne sont pas des observations temps réel. Attente bus opérateur inconnue hors d’une édition datée valide.

## Travaux antérieurs et PR

- #270 (fusionnée le 18/11) a livré le graphe de routage, le calcul daté et les garde-fous physiques ; #274/#275 ont prolongé les résultats et leur présentation. Ces bases restent pertinentes et sont réutilisées.
- #209, #197–#201 et #210–#211 sont des travaux antérieurs de planification, d’identité de lignes, de points bus et de pôles : leurs limites de preuve demeurent explicitement contrôlées dans le moteur actuel.
- PR ouvertes examinées : #350 (audit/collectes candidates), #253 (sources horaires candidates) et #154 (chantier IA historique) sont divergentes et signalées `CONFLICTING`; elles ne sont pas intégrées au moteur. #113 est `MERGEABLE` mais concerne la réconciliation de migrations Supabase, pas les trajets. Aucune de ces PR n’a été modifiée ni fusionnée.

## Vérifications de cette modification

- `npm run test:routing` : 141 tests réussis avant la correction.
- Tests recherche ciblés après correction : `src/domain/stops.test.ts`, 11 réussis.
- `npm run test:all` : code de sortie 0 ; 1 370 tests Vitest, 85 Node, 388 Python réussis (1 test Python ignoré par le dépôt).
- `npm run demo:routing` : exemples locaux TER, B1, et refus attendus pour retour/sauts non étayés ; sorties conformes au périmètre connu.
- `npm run audit:passenger-transfers -- --at ... --json` : 86 dossiers/directions audités, aucune direction admissible à ce relevé.
- `npm run smoke:bundle` : réussi, dont les budgets des chunks.
- `npm run build:passbi-boards` : les sources des quatre archives ont été obtenues du commit épinglé `7a2b99824699cb10daf69852c8fbecb746200d77` via l’archive GitHub, puis leur taille et SHA-256 ont été validés par le script existant. Les résumés comptent 572 trajets TER, 4 036 BRT, 9 529 DDD et 11 077 AFTU dans ces sources datées ; ce sont des données de référence anciennes, pas des horaires actuels. Les anomalies/quarantaines ont été conservées par le générateur.
- `npm run build` : **réussi** après production des assets requis ; TypeScript, Vite, smoke statique et smoke d’exécution du vrai bundle réussis. Le smoke monte Explorer, Trajet, Alertes et Paramètres et contrôle les compteurs DDD/AFTU. Les assets générés ont ensuite été retirés du workspace : ils sont régénérables, non suivis dans Git, et ne font pas partie de ce changement.
- `npm audit --omit=dev --audit-level=moderate` : 0 vulnérabilité de production signalée. L’audit complet npm n’a pas été exigé par le script de cette phase ; l’audit npm couvre uniquement les dépendances installées.
- Tests mobiles React/jsdom inclus dans les 1 370 Vitest ; aucun test sur appareil iOS/Android ni inspection Safari/WebKit réelle n’a pu être effectuée ici.
- CI GitHub sur la tête de code `f5e6c16` : le run push initial `48981709422` a échoué au smoke Chromium. Le run de PR #388 `48982512194` a ensuite réussi : build/tests/audits, migration SQL, fonctions Deno et job OSM optionnel au vert, y compris Chromium et jeux de tests front/data locaux.
- PR #388 ouverte vers `main`, état `MERGEABLE`, non fusionnée. Pas d’ancienne PR mise à jour ou fusionnée par cette session. La PR reste à relire avant toute fusion ; la mission de couverture multimodale complète n’est pas achevée par cette amélioration ciblée.

La CI est verte sur le commit de code actuel. Le smoke du bundle n’est pas une preuve de test sur appareil ni une preuve que des correspondances bus inter-réseaux sont utilisables en conditions réelles.
