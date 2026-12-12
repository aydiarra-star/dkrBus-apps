# Recoupement DDD 301 — UCAD ↔ Dior — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun horaire, arrêt, tracé, catalogue public, interface, style, réseau TER ou BRT modifié. Les horaires GTFS historiques ne sont pas traités comme un horaire d'exploitation actuel.

## Source opérateur historique

Le Bulletin Mobilité n°4 hébergé sur le domaine officiel Dakar Dem Dikk (février 2023) mentionne la navette « UCAD-Dior » assurée par la ligne 301. Cette mention est une preuve opérateur historique du corridor annoncé, mais le bulletin ne fournit pas d'amplitude, de fréquence, de liste ordonnée d'arrêts ni de confirmation de maintien en exploitation en décembre 2026.

## Écart avec le GTFS historique

L'audit du feed DDD historique relève :
- 288 trajets, répartis en 144 par direction ;
- séquences directionnelles de 27 et 24 arrêts ;
- terminus témoins : Sham ↔ Terminus Parcelles Assainies.

Ces pôles ne correspondent pas aux noms « UCAD » et « Dior » du bulletin 2023. Aucun identifiant d'arrêt, changement de numérotation, transfert de service ou document opérateur consulté ne prouve que les deux paires de terminus décrivent la même ligne.

## Vérification des sources secondaires

La recherche ciblée de fiches Moovit Dakar 301 et de grilles horaires directionnelles n'a pas fourni de fiche actuelle suffisamment identifiable pour recouper les terminus et les arrêts. L'index Moovit Dakar consulté affiche seulement 20 lignes sur 45 dans son extrait : l'absence de 301 dans cet extrait ne permet pas de conclure à l'absence de la ligne.

Aucune grille officielle DDD actuelle de la ligne 301 n'a été retrouvée dans les sources consultées.

## Décision

Statut : HISTORICAL_OPERATOR_CORRIDOR_FOUND / GTFS_TERMINI_CONFLICT / NO_CURRENT_TIMETABLE.

- Conserver le bulletin DDD 2023 comme preuve historique du corridor UCAD–Dior.
- Ne pas réinterpréter automatiquement Sham ↔ Parcelles Assainies comme UCAD ↔ Dior.
- Ne pas injecter les 27/24 arrêts ni générer des comptes à rebours à partir du GTFS historique.
- Ne pas déclarer la ligne inactive : les sources consultées ne tranchent pas son statut actuel.
- Reprendre l'intégration uniquement après obtention d'une grille actuelle ou d'une correspondance d'identifiants d'arrêts établie par l'opérateur.

## Sources

- Bulletin Mobilité n°4, hébergé par Dakar Dem Dikk (février 2023), page 12 : https://demdikk.sn/dsi-download/2023/02/Bulletin_Mobilite_N4_16_pages.pdf#page=12
- Index Dakar Dem Dikk de Moovit (45 lignes, affichage partiel) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618037
- Site officiel Dakar Dem Dikk : https://demdikk.sn/info-voyageurs/
- Audit GTFS historique : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md
