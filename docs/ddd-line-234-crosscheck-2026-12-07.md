# Recoupement DDD — ligne 234 — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun changement du catalogue passager, des horaires existants, des tracés, de l'interface, des styles, ni des réseaux TER/BRT. Les séquences et grilles Moovit restent candidates et ne sont pas injectées.

## Identité et corridor

Le catalogue public du projet référence déjà la ligne 234 comme « Jaxaay – Leclerc ». Une fiche GOAMobile/Dakar Dem Dikk publiée dans un relevé ancien (page indexée depuis environ 4,5 ans) décrit également « Jaxaay ↔ Leclerc » et un parcours via Mosquée Niakoul Rab, École Panthéon, deux voies Jaxaay, Station/Croisement Keur Massar, Fass Mbao, Diamaguène, Poste Thiaroye, Péage, Colobane, Grand Théâtre, avenue Sarraut et Leclerc.

La recherche dans le guide officiel de mobilité JOJ Dakar 2026 (liste des lignes Dem Dikk, page 23) ne retrouve pas la ligne 234. La page d'accueil officielle DDD consultée met en avant une information voyageurs pour la ligne 01, sans fournir ici de fiche d'exploitation 234. L'identité et le corridor 234 sont donc corroborés par des sources secondaires, mais pas par une fiche DDD actuelle indépendante dans ce recoupement.

## Fiches directionnelles Moovit

Deux fiches distinctes sont publiées :
- Gare Leclerc → Terminus Jaxaay : 53 arrêts.
- Terminus Jaxaay → Gare Leclerc : 54 arrêts.

Les listes comportent de nombreux arrêts génériques « Arrêt De Bus ». Certains points nommés (notamment autour de Route de Rufisque, Garage Keur Massar, Camp Lemonnier, Zoo et Gare Leclerc) ne suffisent pas à certifier l'ensemble des séquences ni leur géolocalisation. Ne pas reconstruire les arrêts manquants par interpolation géographique ou par supposition.

## Horaires et fréquences : divergences entre sens et sources

Moovit affiche :
- Direction Jaxaay : semaine 06:50–20:58, fréquence 8 min ; samedi et dimanche 07:00–21:00, fréquence 15 min.
- Direction Leclerc : semaine 06:55–20:55, fréquence 12 min ; samedi et dimanche 07:05–20:53, fréquence 18 min.

La fiche GOAMobile ancienne publie d'autres bornes :
- Départs de Jaxaay : 05:30–20:30.
- Départs de Leclerc : 06:30–21:00.

Ces horaires sont incompatibles entre les sources et ne sont pas confirmés par une grille d'exploitation DDD actuelle. Les horaires détaillés Moovit, y compris les horaires intermédiaires calculés, ne peuvent donc pas être considérés comme des départs opérateur certifiés.

## Décision de qualification

Statut : PARTIALLY_CORROBORATED / horaires CONFLICTING_SOURCES / ARRÊTS INCOMPLETS.

- Le corridor Jaxaay–Leclerc est documenté par GOAMobile et Moovit, mais pas confirmé ici par une fiche DDD officielle actuelle.
- Les deux fiches Moovit constituent des pistes directionnelles, pas une preuve suffisante de la séquence complète.
- Les fréquences et amplitudes sont divergentes entre sens et entre sources.
- Ne pas injecter les horaires, fréquences ou séquences Moovit dans le catalogue public.
- Ne pas remplacer le tracé existant et ne pas créer de compte à rebours numérique à partir de ces seules données.
- Conserver la ligne 234 comme candidate prioritaire pour recherche d'une fiche d'exploitation DDD actuelle ou d'un horaire officiel par sens.

## Sources

- Guide officiel de mobilité JOJ Dakar 2026 (CETUD / vie-publique.sn), réseau Dem Dikk, page 23 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf#page=23
- Dakar Dem Dikk, site officiel et information voyageurs : https://demdikk.sn/
- GOAMobile, relevé de parcours DDD et ligne 234 Jaxaay–Leclerc : https://goamobile.com/goam_ga/zoom_pub?activite=reseaugoamobile%40000%40&entreprise=Dakar+Dem+Dikk&num_image_cat=2387&textrechercher=reseau-goamobile%40000%40&textrechercher_niv1=255
- Moovit, direction Jaxaay : https://moovitapp.com/index/fr/transport_en_commun-line-234-Dakar-5996-1618037-18051464-0
- Moovit, direction Leclerc : https://moovitapp.com/index/fr/transport_en_commun-line-234-Dakar-5996-1618037-18051464-1
- Moovit, fiche PDF et horaires de la ligne 234 : https://appassets.mvtdev.com/map/48/l/5996/18051464.pdf


## Source de référence prioritaire : TransitRun

La fiche TransitRun consultée pour la ligne 234 décrit uniquement le sens Gare Leclerc → Terminus Jaxaay : 53 arrêts. Elle publie les amplitudes suivantes : semaine 06:50–20:58 avec une fréquence de 8 min ; samedi et dimanche 07:00–21:00 avec une fréquence de 15 min. La page ne fournit pas de fiche retour dans les éléments consultés, ni d'horaires individuels à chaque arrêt dans son contenu texte.

Cette source est désormais prioritaire pour la collecte documentaire du projet, mais elle ne résout pas l'absence de direction retour et ne valide pas les nombreux arrêts génériques. Conserver cette fiche comme sens aller candidat ; ne pas inventer le retour, ne pas interpoler les horaires de passage et ne pas injecter la grille dans le catalogue public sans corroboration opérationnelle.

- TransitRun, DDD 234, Gare Leclerc → Terminus Jaxaay (53 arrêts) : https://transitrun.com/fr/public-transit-line_234_226871
