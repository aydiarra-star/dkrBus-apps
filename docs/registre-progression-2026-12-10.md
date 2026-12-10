# Registre unique de progression — Dakar Bus

Date de cette passe : 2026-12-10
Base : `main` à `5edd43b` (fusion PR #351).
Objet : registre à tenir à jour pour éviter les audits répétitifs (§15). Tous les
chiffres ci-dessous sont **recalculés depuis les fichiers du dépôt**, pas recopiés
d'un rapport antérieur.

## 1. Inventaire par réseau

| Réseau | Source dans le dépôt | Volume vérifié | Deux sens | Horaires |
|---|---|---|---|---|
| TER | `src/domain/terDakarDiamniadio.ts`, `data/ter/` | 14 gares et haltes (Dakar → AIBD), trace OSM/SHP | Sens unique documenté | Fréquences de référence + grilles PassBi |
| BRT B1 | `data/brt/brt-b1-osm.geojson`, `src/domain/corridors.ts` | 23 stations, Petersen ↔ Préfecture de Guédiawaye | Sens unique documenté | Fréquences de référence + grilles PassBi |
| BRT B2 | référentiel de corridors | Sous-réseau mentionné | — | — |
| DDD | `src/data/mobility-lines.json` | **37 numéros** | Voir §3 | 18 blocs de grilles candidates, 26 profils `weekly-cells` |
| AFTU | `src/data/mobility-lines.json` + `aftu-*-directions.json` | **72 numéros** | 21 fichiers avec les deux sens | 18 blocs candidats |
| TATA | `src/data/tata-lines.json` | **62 numéros** | Non systématique | Aucun horaire validé |
| Maritime | `src/components/MaritimeFerryBoard.tsx` | F1–F4 | F1 dans les deux sens | Horaires F1 + fréquences F2–F4 |

Le catalogue `mobility-lines.json` contient 109 entrées (72 AFTU + 37 DDD).
TATA est dans un fichier séparé (`tata-lines.json`, 62 entrées) et rejoint le
réseau d'exploitation `aftu_tata` à l'affichage.

## 2. Séquences directionnelles

29 fichiers de séquences (`src/data/*-directions.json` + `aftu-66-return.json`) :

- **21** avec les deux sens renseignés ;
- **2** avec un seul sens : **AFTU 74** et **AFTU 80** ;
- **6** sans aucun arrêt transcrit : **AFTU 83, 87, 88, 89, 90, 91**.

Le catalogue `mobility-lines.json` porte des points de passage pour **80** entrées
et aucune séquence pour **29**. Ces deux comptages ne mesurent pas la même chose :
le catalogue est le résumé commercial, les fichiers `*-directions.json` sont les
séquences longues.

## 3. État par ligne prioritaire (§4 et §5)

| Ligne | Séquences | Arrêts aller / retour | Horaires | Statut |
|---|---|---|---|---|
| AFTU 57 | deux sens | 56 / 57 | deux grilles | **intégrée** — comptes à rebours actifs |
| AFTU 58 | deux sens | 39 / 43 | grille aller | intégrée, retour sans horaires inventés |
| AFTU 41 | deux sens | 60 / 61 | grilles en quarantaine | séquences visibles, terminus « Arrêt De Bus » non résolu |
| AFTU 74, 80 | **un sens** | 14 / 17 | non | direction opposée non documentée |
| AFTU 83, 87–91 | **aucun arrêt** | — | non | fiche commerciale seulement |
| DDD 233 | deux sens | 41 / 39 | cadence propriétaire (15/20/25 min) | séquences intégrées, **comptes à rebours désactivés** : aucune grille par arrêt |
| DDD 210, 228 | grilles partielles | 51 / 53 rangs | partiel | matrice existante conservée |

### Blocage explicite — DDD 233

La cadence confirmée par le propriétaire (`src/data/ddd233ServiceCadence.ts`) est
une information **de ligne** : fenêtres et fréquences, sans phase de départ ni
temps de parcours par rang. Elle ne peut donc pas produire un horaire par arrêt.
Les deux pages horaires sources (41 et 39 rangs, 316 courses dénombrées) restent
inaccessibles à l'extraction automatisée (HTTP 403 sur le runner) et l'API du
fournisseur exige une clé et une signature non disponibles dans le dépôt.
**Décision maintenue : aucun compte à rebours DDD 233 tant que les cellules par
arrêt ne sont pas transcrites.** Aucune heure n'est reconstruite à partir des
bornes ni d'une autre direction.

## 4. Comptes à rebours et identité visuelle

- Composant unique `PassageArcs` (double demi-arc vert), vert signature
  `--passage-green: #00B140`, animation respectant `prefers-reduced-motion`.
- Utilisé par TER, BRT, DDD, AFTU/TATA et Maritime ; le résumé maritime utilise
  le même arc et la même horloge que les autres mobilités.
- Aucune teinte olive dans les sources (vérifié).
- Un compte à rebours n'est calculé que depuis un horaire exact (grille
  transcrite) ou une fréquence officielle de référence explicitement étiquetée ;
  sinon l'interface affiche l'indisponibilité.

## 5. Temps réel et GPS

Aucun flux temps réel n'est intégré : ni GTFS-RT, ni API opérateur, ni AIS.
L'état « LIVE » n'est jamais affiché. Les positions ne sont jamais fabriquées.
Les recherches de flux (CAPTRANS, supervision DDD, AIS Gorée) restent des
travaux de recherche isolés sur une branche de recherche, sans intégration
tant que les droits de réutilisation ne sont pas établis.

## 6. Interface voyageur — dernière passe (PR #351)

- Provenance documentaire retirée du résumé de recherche, du copilote et des
  fiches cartographiques ; provenance conservée dans les données internes.
- Liste des numéros AFTU / TATA dédoublonnée et triée.
- Identifiant interne `aftu_tata` remplacé par le libellé « AFTU / TATA ».

## 7. Qualité

| Contrôle | Résultat |
|---|---|
| `vitest` | 146 fichiers, **1322 tests verts** |
| `node --test` | **65 tests verts** |
| `tsc -b` | aucune erreur |
| `npm run build` | bundle conforme + smoke runtime (Explorer, Trajet, Alertes, Paramètres) |
| CI GitHub | verte sur le commit de fusion |
| Déploiement Pages | **succès** (run 48569277482) |

## 8. Problèmes encore bloquants

1. **DDD 233** : grilles par arrêt non transcrites (accès source bloqué) → pas de
   compte à rebours, malgré une cadence de ligne confirmée.
2. **Terminus génériques** : AFTU 41 (et d'autres) se terminent sur
   `Arrêt De Bus`, nom de repère et non arrêt officiel. Non résolu sans source.
3. **Directions manquantes** : AFTU 74 et 80 n'ont qu'un sens ; AFTU 83 et 87–91
   n'ont aucune séquence d'arrêts.
4. **Temps réel** : aucun flux public exploitable identifié avec des droits de
   réutilisation clairs.
5. **Maritime F2–F4** : fréquences de retour non établies pour certaines
   liaisons ; aucune position de chaloupe n'est affichée.

Règle de tenue : une ligne n'est marquée « terminée » que lorsque ses données
sont intégrées, testées et visibles dans l'application — pas sur la seule base
d'un rapport de recherche.
