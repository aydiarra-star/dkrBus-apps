# Recoupement DDD 305 — Patte d'Oie ↔ Centre-ville — 2026-12-07

## Portée

Audit documentaire uniquement. Aucune donnée publique, aucun horaire, arrêt, tracé, interface, style, TER ou BRT modifié. Aucun horaire secondaire ou ancien n'est injecté.

## Source opérateur historique

Le Bulletin Mobilité n°4 hébergé sur le domaine officiel de Dakar Dem Dikk (février 2023) mentionne explicitement la navette « Patte d’oie-Centre ville » assurée par la ligne 305. Le même paragraphe cite les navettes 301 UCAD–Dior, 319 Ouakam–Liberté 6, 323 UCAD–Case bi, 311 Lac Rose–Croisement Keur Massar et 315 Sébikotane–garage Rufisque.

Cette source établit l'identité historique de la navette 305, mais ne fournit pas de grille horaire, de liste ordonnée d'arrêts, de fréquence, ni de confirmation de maintien en exploitation en décembre 2026.

## Écart avec le GTFS historique analysé

L'audit GTFS du 2 décembre relève pour la ligne 305 :
- 288 trajets, 144 par sens ;
- séquences directionnelles de 24 et 21 arrêts ;
- terminus témoins : Aéroport Léopold Sédar Senghor ↔ Terminus Palais 2 ;
- le nom de shape mentionne Yoff, sans démontrer que Yoff est l'arrêt terminal ou que l'aéroport correspond à Patte d'Oie.

Les deux pôles GTFS ne correspondent pas aux extrémités « Patte d'Oie – Centre-ville » de la navette décrite par le bulletin opérateur 2023. Aucune preuve d'un changement d'itinéraire, d'une renumérotation, d'une fusion de services ou d'une correspondance d'identifiants d'arrêts n'a été retrouvée dans ce contrôle.

## Vérification Moovit actuelle

Les recherches ciblées dans l'index Dakar et sur les pages Moovit de ligne 305 n'ont pas fait ressortir de fiche Dakar 305 exploitable ni de grille directionnelle actuelle. Les résultats homonymes retournés concernent d'autres réseaux et sont exclus.

L'index Moovit consulté présente une liste partielle de 20 lignes sur 45 ; l'absence de 305 dans cet extrait ne constitue donc pas une preuve d'absence de la ligne.

## Décision

Statut : HISTORICAL_OPERATOR_CORRIDOR_FOUND / GTFS_TERMINI_CONFLICT / NO_CURRENT_TIMETABLE.

- Conserver le bulletin DDD 2023 comme preuve historique du corridor Patte d'Oie–Centre-ville.
- Ne pas réutiliser les horaires ou séquences GTFS de l'aéroport–Palais comme s'ils décrivaient automatiquement Patte d'Oie–Centre-ville.
- Ne pas reconstruire les arrêts ni calculer des comptes à rebours à partir du feed historique.
- Ne pas déclarer la ligne inactive : la source consultée ne permet pas de trancher son état actuel.
- Demander, avant toute publication, une grille opérateur actuelle ou une preuve de continuité entre les deux corridors et les identifiants d'arrêts.

## Sources

- Bulletin Mobilité n°4, hébergé par Dakar Dem Dikk (février 2023), page 12 : https://demdikk.sn/dsi-download/2023/02/Bulletin_Mobilite_N4_16_pages.pdf#page=12
- Index Dakar Dem Dikk de Moovit (45 lignes, affichage partiel) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618037
- Site officiel Dakar Dem Dikk : https://demdikk.sn/info-voyageurs/
- Audit GTFS historique : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md
