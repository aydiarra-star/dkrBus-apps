# Audit ordonné AFTU/TATA — lignes 46, 49, 55, 60, 62 et 78

Date : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Révision des catalogues : `61e3b1dc7c31fa099c4bea4397c62dac1051a0dd`  
Fichiers : `src/data/mobility-lines.json` et `src/data/tata-lines.json`.

## Méthode et limites

Les listes AFTU et TATA ont été comparées dans leur ordre publié par normalisation Unicode et calcul d'une plus longue sous-séquence commune (LCS). La LCS est un indicateur d'alignement textuel ordonné, pas une preuve d'identité physique des arrêts, de complétude, d'actualité ou de même tracé routier. Les fiches AFTU sont des fiches cartographiques officielles ; les fiches TATA Covoiturage.sn sont secondaires et non officielles, et le document Xibaaru utilisé pour certaines lignes est historique. Les retours ne sont pas décrits séparément dans les fiches TATA.

## Résumé

| Ligne | AFTU | TATA | LCS | Observation |
|---|---:|---:|---:|---|
| 46 | 20 | 15 | 13 | Bonne continuité centrale ; étapes AFTU omises côté TATA et libellé « Liberté » trop générique. |
| 49 | 22 | 19 | 18 | Séquence presque entièrement alignée ; TATA omet terminus et Échangeur de Hann. |
| 55 | 13 | 11 | 10 | Séquence interne quasi complète ; TATA omet les deux terminus. Normalisation du libellé Route nationale n°1 à améliorer. |
| 60 | 11 | 6 | 4 | Même sens de terminus dans les deux catalogues ; fiche TATA très abrégée, plusieurs étapes omises. |
| 62 | 18 | 17 | 16 | Très forte continuité ordonnée ; terminus omis dans la liste TATA. Source TATA historique. |
| 78 | 12 | 10 | 9 | Tronc commun fort ; « Poste Thiaroye » est plus court que « Poste de police Thiaroye ». |

## Détails par ligne

### Ligne 46 — SDE Serigne Assane → Lat Dior

La fiche AFTU publiée le 1er juillet 2026 décrit le parcours de SDE Serigne Assane vers Guédiawaye, Lycée Limamou Laye, Préfecture, Rue 10 Pikine, Cité Lobatt Fall, Route nationale, Technopole, Croisement Cambérène, Patte d’Oie, Grand Yoff, Rond-point Liberté 6, Derklé, Dieuppeul, Stade Demba Diop, Bourguiba, École Normale, Cheikh Anta Diop et Blaise Diagne jusqu'à Lat Dior.

La fiche TATA Covoiturage suit le même ordre général. « Lycée Limamoulaye » est une variante orthographique plausible de « Lycée Limamou Laye ». En revanche, TATA ne donne pas explicitement Derklé, Dieuppeul (Sapeurs-Pompiers), Stade Demba Diop et ne précise que « Liberté », trop générique pour être assimilé automatiquement au Rond-point Liberté 6.

**Décision :** conserver l'alignement des étapes nommées ; les étapes omises restent non confirmées par la fiche TATA. Ne pas compléter la fiche TATA à partir de l'AFTU.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-46/  
Source TATA secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/46/sde-serigne-assane/lat-dior/

### Ligne 49 — Gadaye → Ngor

La fiche AFTU publiée le 3 juillet 2026 décrit la séquence de Gadaye vers Marché Khelcom, Carrefour Serigne Assane, Marché Ndiarème, Deux voies Notaire, Arrêt Dial Mbaye, Stade Amadou Barry, Lycée Canada, Route des Niayes, Tally Icotaf Pikine, Marché aux poissons, SERAS, Route de Rufisque, CAPA, Échangeur de Hann, Liberté 6, Sacré-Cœur, Mermoz, Ouakam, Mamelles et Rond-point Almadies jusqu'à Ngor.

La fiche TATA aligne 18 repères dans le même ordre, mais ne mentionne pas le waypoint « Échangeur de Hann » et ne répète pas les terminus dans sa liste. Les champs généraux de terminus concordent.

**Décision :** rapprochement textuel fort, mais pas de preuve de complétude TATA ni de retour distinct.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-49/  
Source TATA secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/49/gadaye/ngor/

### Ligne 55 — Rufisque Sonadis → Petersen

La fiche AFTU publiée le 6 juillet 2026 donne le parcours Rufisque Sonadis, Boulevard Maurice Guèye, Route nationale n°1, Keur Mbaye Fall, Croisement Keur Massar, Poste Thiaroye, Bountou Pikine, Croisement Cambérène, Échangeur Patte d’Oie, Autoroute, Avenue Malick Sy et Allées Papa Guèye Fall jusqu'à Petersen.

La fiche TATA reproduit les étapes internes dans le même ordre mais ne reprend pas les terminus comme waypoints. L'alignement textuel rate aussi « Route nationale n°1 » / « Route Nationale 1 » à cause de la normalisation actuelle qui conserve le « n » de l'abréviation dans une seule chaîne.

**Décision :** continuité textuelle interne très forte ; améliorer la normalisation des abréviations sans écraser les formes originales. Ne pas présenter les waypoints TATA comme une liste complète.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-55/  
Source TATA secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/55/terminus-rufisque-sonadis/petersen/

### Ligne 60 — Colobane → Bargny

Les deux catalogues actifs donnent les mêmes terminus, Colobane → Bargny. La fiche AFTU publiée le 7 juillet 2026 ordonne : Colobane, Autoroute, Route nationale 1, Diamaguène, Sicap Mbao, Fass Mbao, Croisement Keur Massar, Dioutyba (Rufisque), Sonadis, Sococim, Bargny.

La fiche TATA Covoiturage reprend seulement Autoroute, Route Nationale, Diamaguène, Dioutyba, Sonadis et Sococim. Elle omet notamment Sicap Mbao, Fass Mbao et Croisement Keur Massar, et ne donne pas les terminus dans les waypoints. L'écart entre les audits historiques qui classaient la ligne 60 en inversion et les catalogues actifs actuels n'est donc pas confirmé par les fiches détaillées consultées : l'AFTU publiée décrit bien Colobane → Bargny.

**Décision :** classer l'ancien signalement d'inversion comme écart historique de métadonnées / version à tracer, pas comme inversion actuelle démontrée. La séquence TATA reste partielle et non probante pour les étapes manquantes.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-60/  
Source TATA secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/60/colobane/bargny/

### Ligne 62 — Arrêt Chérif (Rufisque) → Penc Mi (Gueule Tapée)

La fiche AFTU publiée le 7 juillet 2026 donne une séquence de Rufisque via Arafat, Marché Mardi, Poste Courant, Sonadis, Dangou, Fass Rufisque, HLM Rufisque, Dioutyba, Route nationale 1, Poste Thiaroye, Autoroute à péage, Cité des Eaux, HLM, Colobane et Fass, jusqu'à UCAD et Penc Mi.

La fiche TATA historique republiée par Xibaaru aligne les 16 étapes internes dans le même ordre, mais omet les terminus en tête et en queue. Le document secondaire ne démontre pas l'actualité de la desserte.

**Décision :** forte continuité de séquence entre les libellés, mais source TATA historique et absence de terminus dans ses waypoints ; conserver en revue.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-62/  
Source TATA historique : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/

### Ligne 78 — Diamaguène → Liberté 5

La fiche AFTU publiée le 14 juillet 2026 décrit Diamaguène, Croisement Tally Diallo, Tally Diallo, Poste de police Thiaroye, Lycée Canada, Golf, Corniche Fadia, Case-Ba, Police Parcelles, Pont de l’Émergence et Rond-point Liberté 6 jusqu'à Liberté 5.

La fiche TATA historique aligne neuf repères internes dans le même ordre, mais omet les terminus. Elle écrit « Poste Thiaroye », plus court que « Poste de police Thiaroye » ; cette variante est plausible mais doit être conservée comme variante textuelle, pas convertie en identité d'arrêt certifiée.

**Décision :** rapprochement ordonné fort, mais source TATA historique et terminus non repris dans les waypoints.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-78/  
Source TATA historique : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/

## Actions qualité proposées

1. Garder les six paires en `REVIEW_ONLY`.
2. Améliorer le normaliseur pour les abréviations « n° », « n » et variantes d'accents, tout en conservant les libellés sources intacts.
3. Ne pas transformer les étapes TATA absentes en arrêts implicites.
4. Garder la ligne 60 dans le sens Colobane → Bargny pour les fiches détaillées actuelles ; conserver l'écart historique comme anomalie de provenance à résoudre.
5. Conserver la distinction entre séquence publiée, horaires, retour, service actuel et statut LIVE.
6. Aucun changement de graphe, calculateur, horaires ou données actives n'est réalisé par cet audit.
