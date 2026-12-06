# Audit initial des horaires manquants DDD/AFTU — 2026-12-06

## Périmètre et règle de protection

Audit documentaire uniquement, basé sur le commit de référence `8e044939889b5f1a98d1853fc95f5ef78d45dfa5` (PR #301).
Aucun composant d'affichage, style, composant de compte à rebours, itinéraire TER/BRT ou donnée horaire de production n'est modifié dans ce chantier.

Objectif : identifier les lignes et directions qui ne disposent pas d'une source horaire suffisamment rattachée à leur ligne commerciale. Une fréquence publiée par un agrégateur ne suffit pas si le corridor ou le sens ne correspond pas à la fiche opérateur.

## Sources de référence consultées

- DDD, page officielle des itinéraires : https://demdikk.sn/reseau-urbain-dakar/
- DDD, assistant officiel et FAQ horaires : https://demdikk.sn/chatbot-2303/
- CETUD, page AFTU : https://cetud.sn/reseaux-de-transport/aftu/
- AFTU-Sénégal, index des lignes : https://aftu-senegal.org/infos-pratiques/
- Archives GTFS historiques PassBi : dépôt public `impactsolutionsas/passbi_core`, commit `7a2b99824699cb10daf69852c8fbecb746200d77`; calendrier original 2022-01-01 au 2023-12-31.
- Rapports internes de validation : `audit-passbi-four-gtfs-feeds-validation-2026-12-01.md`, `audit-passbi-aftu-ddd-sequence-anomalies-2026-12-01.md` et lots DDD 01 à 06 du 2026-12-01.

## Constat global

Le feed historique DDD contient 53 routes, 9 196 trajets et 314 029 horaires d'arrêts après normalisation. Le feed AFTU contient 73 routes, 9 941 trajets et 643 602 horaires d'arrêts après normalisation. Les quatre archives PassBi sont structurellement valides dans le périmètre automatisé, mais les calendriers DDD/AFTU sont expirés depuis 2023. Le mode applicatif ROLLING est une décision de calcul des motifs hebdomadaires, pas une preuve de mise à jour des horaires par l'opérateur.

Aucune archive ne doit être qualifiée d'horaire actuel certifié. La source conserve une valeur de recherche historique et doit être rapprochée des lignes commerciales, des directions et des arrêts actifs avant tout usage complémentaire.

## DDD — lacunes confirmées dans l'archive horaire

| Ligne / direction GTFS | Constat source | Décision |
|---|---|---|
| 311, direction 1 | 41/41 trajets sans stop_times ; seule la direction 0 dispose de passages | Ne pas fabriquer le retour ; rechercher une source horaire indépendante |
| 323, directions 0 et 1 | 0 trajet et 0 stop_time dans le dérivé ; route présente sans courses exploitables | Aucun compte à rebours dérivable de cette archive |
| 217, direction 1 | 4 trajets du dimanche sans stop_times ; 97 autres trajets conservés | Conserver uniquement les courses valides du groupe, sans reconstituer les quatre trajets exclus |

Les autres lignes des lots DDD 01 à 06 disposent de données horaires historiques dans au moins un groupe directionnel, mais l'identité commerciale de certains corridors et la correspondance des arrêts restent à vérifier. Les `direction_id` GTFS 0/1 ne sont pas renommés Aller/Retour sans preuve indépendante.

La page officielle DDD donne les itinéraires mais son assistant précise que les horaires exacts par ligne ne sont pas publiés. Il indique des plages générales et des fréquences variables ; ces valeurs générales ne permettent pas de construire une grille exacte propre à chaque ligne ou arrêt. Elles ne seront donc pas utilisées pour inventer des départs.

## AFTU — directions sans courses horaires valides

Le rapport de normalisation identifie les groupes suivants :

| Route GTFS | Direction | Constat |
|---|---:|---|
| AFTU_31 | 0 | 85/85 trajets sans stop_times |
| AFTU_38 | 1 | 71/71 trajets sans stop_times |
| AFTU_41 | 1 | 70/70 trajets sans stop_times |
| AFTU_46 | 1 | 73/73 trajets sans stop_times |
| AFTU_52 | 0 et 1 | 99/99 et 91/91 trajets sans stop_times |
| AFTU_53 | 0 | 89/89 trajets sans stop_times |
| AFTU_57 | 0 | 91/91 trajets sans stop_times |
| AFTU_69 | 1 | 69/69 trajets sans stop_times |
| AFTU_47 | — | Route présente dans routes.txt, sans trip |

Autres exclusions à maintenir en quarantaine : AFTU_43 direction 1, AFTU_59 direction 0 et AFTU_80 direction 0 ont des stop_sequence dupliqués ; AFTU_84 direction 0 présente également des séquences dupliquées et direction 1 présente une régression horaire/shape aux rangs 72/73. Ne pas réordonner ces arrêts sans preuve indépendante.

## Candidats horaires trouvés — non rattachés pour l'instant

Ces pages publient des horaires ou fréquences, mais leur corridor ne correspond pas clairement à la ligne AFTU de l'index officiel. Elles sont des pistes de rapprochement, pas des données autorisées à être injectées.

| Ligne | Référence officielle AFTU | Source horaire tierce consultée | Écart / décision |
|---|---|---|---|
| 47 | Cité Serigne Mansour – Lat Dior | Moovit : Camp Vert ; TransitRun publie 04:10–20:58 et 12 min en semaine, 04:30–20:56 et 17 min le week-end | Terminus/corridor non concordants ; ne pas rattacher |
| 46 | Lat Dior – Almadies | Moovit : Guédiawaye–Rebeuss, avec une fiche retour Rebeuss | Corridor différent ; ne pas rattacher |
| 52 | Keur Massar – Sébikotane | Moovit/TransitRun : Gare Baux Maraîchers–Garage Keur Massar, 05:50–21:00 / 13 min en semaine, 06:00–20:44 / 17 min le week-end | Variante/terminus non réconciliés ; ne pas rattacher |
| 53 | Terminus Keur Massar (Cité MTOA) – UCAD | Moovit : Lac Rose–Sébikotane ; TransitByCity : Terminus 53–315–Sébikotane | Corridor divergent ; ne pas rattacher |
| 57 | Sahm – Comico | Moovit : Terminus 57–Route des Niayes / Liberté 6 | Corridor divergent ; ne pas rattacher |
| 84 | La référence de ligne doit être confirmée dans l'index et le fichier directionnel | Moovit : 03:55–21:46 / 17 min en semaine, 04:05–21:56 / 21 min le week-end ; TransitByCity : 03:50–21:48 / 14 min, 04:00–22:00 / 18 min | Sources tierces contradictoires ; ne pas choisir une fréquence sans arbitrage |

URLs consultées :
- Ligne 47 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-47-Dakar-5996-1618038-18051505-0
- Ligne 47 TransitRun : https://transitrun.com/fr/public-transit-line_47_226915
- Ligne 46 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-0
- Ligne 52 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0
- Ligne 52 TransitRun : https://transitrun.com/fr/public-transit-line_52_226941
- Ligne 53 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-53-Dakar-5996-1618038-18051484-0
- Ligne 53 TransitByCity : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/53/
- Ligne 57 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-0
- Ligne 84 Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-84-Dakar-5996-1618038-18051515-1
- Ligne 84 TransitByCity : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/84/

## Prochain ordre de recherche

1. Rapprocher chaque groupe GTFS incomplet avec le numéro et le corridor AFTU/DDD réellement publiés ; ne jamais faire le rapprochement par numéro seul.
2. Pour les directions manquantes, rechercher une deuxième source directionnelle indépendante : fiche opérateur, panneau physique daté, document CETUD/AFTU ou tableau horaire d'une application avec terminus concordants.
3. Quand une page tierce présente une fréquence, vérifier les jours, la direction et les heures exactes de départ ; garder la fréquence distincte d'une ancre horaire.
4. Si seule une fréquence est disponible sans départ ancré, ne pas fabriquer un compte à rebours exact.
5. Intégrer les données confirmées dans une couche de données isolée, sans toucher aux composants d'affichage, aux styles, ni aux données TER/BRT.
6. Exiger les tests de non-régression de l'interface actuelle avant toute fusion.

## État de cet audit

- Type : documentation de recherche uniquement.
- Données horaires de production modifiées : non.
- Composants d'affichage modifiés : non.
- Styles / carte / TER / BRT modifiés : non.
- Publication effectuée : non.
