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
