# Recoupement DDD 308 — Patte d'Oie ↔ Almadies ↔ Mamelles — 2026-12-07

## Portée

Audit documentaire. Aucune donnée publique, aucun horaire, arrêt, tracé, interface, style, réseau TER ou BRT modifié. La grille Moovit trouvée n'est pas injectée en l'absence d'une fiche retour directionnelle vérifiée et d'une validation d'exploitation par DDD.

## Corridor opérateur historique

Le Bulletin Mobilité n°4 hébergé sur le domaine officiel Dakar Dem Dikk (février 2023) décrit la navette 308 comme « Patte d’oie-Almadies-Mamelles ». Cette mention confirme un corridor historique reliant ces pôles, sans fournir de liste détaillée d'arrêts, de fréquence, d'amplitude ni de confirmation de maintien en exploitation en décembre 2026.

## GTFS historique

L'audit du 2 décembre relève :
- 288 trajets, 144 dans chaque direction ;
- séquences directionnelles de 21 et 23 arrêts ;
- un sens témoin « Terrain Basket Hôpital Nabil Choucair → Mamelles » ;
- le retour « Mamelles → Jardin Patte d'Oie ».

Le point de départ Hôpital Nabil Choucair est géographiquement situé à Patte d'Oie : une fiche de lieu Moovit indique l'adresse Rue Serigne M. B. Dieng PO-50, Patte d'Oie. Cela renforce la compatibilité du corridor, sans démontrer à lui seul l'identité de tous les arrêts du GTFS.

## Fiche Moovit directionnelle retrouvée

La fiche horaire « 308 – Mamelles » publie une séquence de 35 appels, depuis Rue PO 110, 20, puis Dispensaire Nabil Choucair, Marché, Stade, Route de l'Aéroport, plusieurs arrêts de Yoff/Ngor, Almadies, jusqu'à Terminus 61.

Amplitudes publiées :
- semaine : 04:50–20:50, départs espacés d'environ 15 minutes dans la grille consultée ;
- week-end : 05:00–20:50, départs espacés d'environ 25 minutes dans les premières heures de la grille consultée.

La page de l'arrêt Dispensaire Nabil Choucair indique encore des passages 308 vers Mamelles et une mise à jour au 30 novembre 2026. Cela confirme l'existence d'un service directionnel récent dans la source Moovit, pas une validation directe par l'opérateur.

Aucune fiche retour complète et indépendante « Mamelles → Nabil Choucair / Patte d'Oie » avec sa grille et sa séquence d'arrêts n'a été retrouvée dans cette recherche. Les horaires d'arrêts individuels ne remplacent pas une fiche directionnelle complète.

## Concordance et limites

- Le bulletin DDD 2023, le libellé GTFS et la fiche Moovit convergent sur l'axe Patte d'Oie/Nabil Choucair ↔ Mamelles, via Almadies.
- Les listes d'arrêts n'ont pas la même longueur (GTFS 21/23, Moovit 35 appels) et contiennent des arrêts génériques. Les différences de granularité empêchent une fusion automatique.
- La direction retour GTFS existe historiquement, mais sa grille Moovit complète n'a pas été confirmée.
- Le calendrier GTFS est historique/expiré et ne valide pas les heures d'exploitation actuelles.

## Décision

Statut : HISTORICAL_OPERATOR_CORRIDOR_CONFIRMED / ONE_RECENT_SECONDARY_DIRECTION_FOUND / RETURN_TIMETABLE_UNCONFIRMED.

- Conserver la grille Moovit 308 vers Mamelles comme preuve secondaire documentaire.
- Ne pas l'injecter dans le catalogue public avant confirmation d'une fiche retour actuelle et d'une source d'exploitation DDD.
- Ne pas recalculer la séquence de retour par simple inversion des 35 appels Moovit.
- Garder le tracé officiel existant et les données de production intactes.
- Reprendre l'intégration lorsque les deux sens sont recoupés sur une grille actuelle et des identifiants d'arrêts fiables.

## Sources

- Bulletin Mobilité n°4, hébergé par Dakar Dem Dikk (février 2023), page 12 : https://demdikk.sn/dsi-download/2023/02/Bulletin_Mobilite_N4_16_pages.pdf#page=12
- Moovit, grille direction Mamelles : https://moovitapp.com/index/fr/transport_en_commun-time-308-Dakar-5996-1618037-18051427-4256176-0
- Moovit, arrêt Dispensaire Nabil Choucair (passages direction Mamelles, mise à jour 30 novembre 2026) : https://moovitapp.com/index/fr/transport_en_commun-Dispensaire_Nabil_Choucair-Dakar-site_148195721-5996
- Moovit, fiche de localisation Centre de Santé Nabil Choukaire, adresse à Patte d'Oie : https://moovitapp.com/index/fr/transport_en_commun-Centre_de_Sant%C3%A9_Nabil_Choukaire-Dakar-site_205907719-5996
- Index Moovit Dakar : https://moovitapp.com/index/fr/transport_en_commun-linesIndex-Dakar-1-5996
- Site officiel Dakar Dem Dikk : https://demdikk.sn/info-voyageurs/
- Audit GTFS historique : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md
