# Recoupement DDD — ligne 315 Sébikhotane ↔ Rufisque — 2026-12-07

## Portée

Audit documentaire. Aucun horaire, arrêt, tracé, catalogue public, interface, style, réseau TER ou BRT modifié. Les horaires Moovit restent hors publication tant que leur correspondance avec une grille opérateur actuelle n'est pas établie.

## Identité et sens

L'index de lignes Moovit Dakar Dem Dikk référence « 315 — Sébikhotane - Rufisque ». Deux fiches directionnelles séparées sont publiées :
- Terminus 53 - 315 → Terminus Rufisque : 29 arrêts.
- Terminus Rufisque → Terminus 53 - 315 : 32 arrêts.

Les deux terminus sont inversés correctement entre les fiches. Le corridor est également cohérent avec le relevé GTFS historique analysé dans l'audit du 2 décembre, qui identifie Sébikhotane ↔ Rufisque. En revanche, les listes Moovit contiennent de nombreux arrêts génériques « Arrêt De Bus » et leurs nombres d'appels diffèrent (29/32). Ne pas fusionner les séquences ni fabriquer une symétrie par inversion.

## Grilles directionnelles publiées par Moovit

### Terminus 53 - 315 → Terminus Rufisque (fiche « Rufisque »)

La fiche indique :
- semaine : 06:00–21:00, fréquence annoncée 20 min ;
- samedi : 06:15–20:50, fréquence annoncée 25 min ;
- dimanche : aucun service annoncé.

La grille détaillée consultée contient des heures de passage par arrêt, dont Terminus 53 - 315, Marché de Sébikhotane, Gendarmerie, Hôpital de Diamniadio, Hôtel de Ville, N1, Cimetière de Bargny, CCBM Industrie, Espi, Commissariat de Police, Jardin Public et Terminus Rufisque.

### Terminus Rufisque → Terminus 53 - 315 (fiche « Sébikhotane »)

La fiche indique :
- semaine : 06:15–20:49, fréquence annoncée 23 min ;
- samedi : 06:30–20:54, fréquence annoncée 27 min ;
- dimanche : aucun service annoncé.

La grille détaillée consultée contient les appels aux mêmes grands repères dans l'ordre inverse, mais avec 32 occurrences et de nombreux arrêts génériques.

## Contrôle de cohérence et limites

- Les deux fiches donnent des plages et fréquences différentes selon le sens ; ce n'est pas une anomalie à corriger en imposant une fréquence unique.
- Les terminus directionnels sont compatibles, mais la liste d'arrêts n'est pas un miroir exact : 29 contre 32.
- Les pages Moovit identifient l'opérateur Dakar Dem Dikk et publient les deux sens, mais ne constituent pas une publication d'exploitation DDD indépendante.
- Le GTFS examiné dans le rapport historique comporte 144 trips par direction et des séquences d'arrêts témoins (23 / 22 arrêts), mais son calendrier source est historique/expiré et ne certifie pas les horaires actuels.
- Le site officiel DDD n'a pas fourni de fiche exploitable 315 indépendante pendant ce contrôle. La recherche directe de la page officielle d'information voyageurs n'a pas été accessible.
- Aucun appariement stable entre chaque arrêt générique Moovit et les arrêts GTFS ne doit être inféré.

## Décision

Statut : TWO_SECONDARY_DIRECTIONS_FOUND / TERMINI_COMPATIBLE / STOP_SEQUENCE_UNMATCHED / HISTORICAL_GTFS_ONLY.

- Conserver les deux grilles Moovit comme preuves documentaires séparées.
- Ne pas injecter les amplitudes, fréquences ou heures de passage dans le catalogue public.
- Ne pas convertir le retour en simple inversion des 29 arrêts de l'aller.
- Ne pas afficher un compte à rebours à partir de ces horaires sans validation actuelle par DDD.
- Garder le GTFS historique comme référence d'audit uniquement.
- Rechercher une grille officielle actuelle et un identifiant commun d'arrêt avant toute promotion.

## Sources

- Index des lignes Dakar, Moovit : https://moovitapp.com/index/fr/transport_en_commun-linesIndex-Dakar-1-5996
- Ligne 315, direction Rufisque (29 arrêts), Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-315-Dakar-5996-1618037-18051477-0
- Grille direction Rufisque, Moovit : https://moovitapp.com/index/fr/transport_en_commun-time-315-Dakar-5996-1618037-18051477-4256275-0
- Ligne 315, direction Sébikhotane (32 arrêts), Moovit : https://moovitapp.com/index/fr/transport_en_commun-line-315-Dakar-5996-1618037-18051477-1
- Guide officiel mobilité JOJ Dakar 2026 (réseau DDD, page 23) : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf#page=23
- Site officiel Dakar Dem Dikk : https://demdikk.sn/info-voyageurs/
- Audit GTFS historique : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md


## Source de référence prioritaire : TransitRun

La fiche TransitRun consultée pour la 315 décrit Terminus 53 - 315 → Terminus Rufisque avec 29 arrêts. Elle publie : semaine 06:00–21:00, fréquence 20 min ; samedi 06:15–20:50, fréquence 25 min ; dimanche sans service. Les 29 appels comprennent de nombreux libellés génériques « Arrêt De Bus ». La page consultée ne présente pas le sens retour ni un tableau textuel d'heures de passage individuelles par arrêt.

La fiche Moovit retour (32 arrêts) demeure une piste documentaire distincte : elle ne doit pas être reconstruite par inversion de la fiche TransitRun. Les différences de nombre d'arrêts et de plages horaires doivent être conservées comme telles. TransitRun est désormais la source prioritaire pour la collecte, mais il manque toujours la fiche retour et les heures de passage individuelles pour produire une ligne complète. Aucune injection n'est autorisée sur cette seule base.

- TransitRun, DDD 315, Terminus 53 - 315 → Terminus Rufisque (29 arrêts) : https://transitrun.com/fr/public-transit-line_315_226895
