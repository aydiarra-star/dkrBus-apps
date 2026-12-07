# Recoupement DDD — ligne 311 — 2026-12-07

## Portée et protection

Audit documentaire uniquement. Aucun horaire, arrêt, tracé, catalogue public, composant d'affichage, style, réseau TER ou BRT modifié. Les horaires secondaires restent hors publication tant que le corridor et les terminus ne sont pas réconciliés.

## Constat GTFS historique

Le rapport de validation GTFS épinglé indique 82 trajets DDD 311 :
- groupe Thiaroye : 41 trajets avec stop_times, trip témoin de 17 arrêts ;
- groupe Tivaouane Peulh : 41 trajets sans aucun stop_times.

Le feed historique ne permet donc pas de dériver un tableau de départs par arrêt pour le second groupe. Les calendriers PassBi sont expirés en 2023 et ne prouvent pas l'exploitation actuelle.

## Fiches Moovit consultées

Moovit publie deux directions pour la ligne 311 « Lac Rose – Route Nationale 1 », chacune avec 42 arrêts :
- Lac Rose → RN 1 : jours ouvrés 06:30–20:00, fréquence annoncée 30 min ; samedi 07:00–19:45, 45 min ; dimanche non opérationnel.
- RN 1 → Lac Rose : jours ouvrés 07:00–20:00, fréquence annoncée 30 min ; samedi 07:30–19:30, 45 min ; dimanche non opérationnel.

Les pages PDF directionnelles présentent les grilles détaillées et de nombreux libellés « Arrêt De Bus ». Les horaires sont des données d'agrégateur ; ils ne sont pas confirmés ici par une grille d'exploitation DDD indépendante. Les deux sens Moovit sont réels comme fiches publiées, mais cela ne suffit pas à prouver que leurs 42 appels correspondent aux arrêts commerciaux et au corridor officiel actuellement exploités.

## Contradiction de rattachement au corridor

La page DDD « Réseau urbain Dakar » documentée dans l'audit du 2 décembre publie pour 311 une courte séquence Lac Rose / croisement Niague / croisement Tivaouane Peulh / terminus Keur Massar / station Keur Massar / croisement Keur Massar, avec la mention « Retour vers Lac Rose ». Cette mention de retour a été correctement conservée comme note, pas comme arrêt.

Cette séquence officielle est beaucoup plus courte et ne décrit pas explicitement RN 1. Le GTFS historique présente pour le sens exploitable un départ Croisement Keur Massar (Station Senoil) et un terminus générique « Terminus de la ligne 311 ». Les fiches Moovit sont nommées Lac Rose–RN 1. Les libellés ne permettent pas d'établir que « RN 1 », « Terminus de la ligne 311 » et les terminus de la courte séquence DDD sont des lieux équivalents.

Moovit affiche aussi des passages de la ligne 311 à l'arrêt Route du Lac Rose / Route de Keur Massar, ce qui confirme une présence de la fiche dans ce secteur, mais pas la totalité du parcours ni l'identité des 42 appels.

## Décision

Statut : SECONDARY_TIMETABLES_AVAILABLE / OFFICIAL_CORRIDOR_MISMATCH / GTFS_DIRECTIONAL_GAP.

- Conserver les deux grilles Moovit dans les références documentaires seulement.
- Ne pas promouvoir les horaires 06:30–20:00 / 07:00–20:00 ni les fréquences 30/45 min comme horaires DDD certifiés.
- Ne pas utiliser les 42 appels Moovit pour compléter automatiquement les 5 repères DDD publiés.
- Ne pas déduire le retour depuis la seule mention « Retour vers Lac Rose ».
- Garder le groupe GTFS sans stop_times exclu des dérivés horaires.
- Demander une preuve opérateur actuelle qui relie explicitement les terminus RN 1 et Lac Rose à la séquence DDD 311 avant toute intégration.

## Sources

- Dakar Dem Dikk, réseau urbain : https://demdikk.sn/reseau-urbain-dakar/
- Dakar Dem Dikk, info voyageurs : https://demdikk.sn/info-voyageurs/
- Moovit, direction Lac Rose : https://moovitapp.com/index/fr/transport_en_commun-line-311-Dakar-5996-1618037-18051435-0
- Moovit, direction RN 1 : https://moovitapp.com/index/fr/transport_en_commun-line-311-Dakar-5996-1618037-18051435-1
- Moovit, grille direction Lac Rose : https://moovitapp.com/index/fr/transport_en_commun-time-311-Dakar-5996-1618037-18051435-4256190-0
- Moovit, grille direction RN 1 : https://moovitapp.com/index/fr/transport_en_commun-time-311-Dakar-5996-1618037-18051435-4256191-0
- Moovit, PDF ligne 311 : https://appassets.mvtdev.com/map/48/l/5996/18051435.pdf
- Audit GTFS existant : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md
- Audit de la mention « Retour vers Lac Rose » : docs/corrections-ddd-217-218-228-311-et-arbitrages-501-502-503-2026-12-03.md


## Source de référence prioritaire : TransitRun

La fiche TransitRun de la ligne 311 présente un itinéraire circulaire de 42 arrêts, avec plusieurs arrêts génériques. Son calendrier indique : semaine 07:00–20:00, fréquence 30 min ; samedi 07:30–19:30, fréquence 45 min ; dimanche sans service. La fiche ne publie pas deux fiches séparées aller/retour dans le contenu consulté. Elle ne fournit pas non plus de tableau textuel d'heures de passage à chacun des arrêts.

Cette présentation circulaire diverge des fiches Moovit directionnelles et ne permet pas de relier de manière sûre les 42 appels à la courte séquence DDD officielle ni aux deux groupes GTFS historiques. TransitRun devient la source de référence prioritaire pour la collecte, mais cette fiche reste non intégrable tant que le sens de circulation, les terminus et les arrêts commerciaux ne sont pas explicitement raccordés.

- TransitRun, DDD 311, fiche circulaire (42 arrêts) : https://transitrun.com/fr/public-transit-line_311_226873
