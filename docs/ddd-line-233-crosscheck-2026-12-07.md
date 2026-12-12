# Recoupement DDD — ligne 233 — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun changement du catalogue passager, des horaires existants, des tracés, de l'interface, des styles, ni des réseaux TER/BRT. Les données Moovit restent candidates et ne sont pas injectées.

## Identité et corridor

La ligne 233 est confirmée comme desserte Dakar Dem Dikk par plusieurs références publiques :
- Le guide officiel de mobilité JO Dakar 2026 la répertorie « 233 – Baux Maraîchers – Palais ».
- La page de parcours historique de Destination Sénégal décrit « Baux Maraîchers ↔ Palais 1 » et publie une séquence de repères allant de Baux Maraîchers / RN1 vers Croisement Cambérène, Maristes-Castors, itinéraire ligne 13, Malick Sy, Médine, Blaise Diagne, Peytavin, Ponty, Place de l'Indépendance et les hôpitaux du Plateau jusqu'au Palais 1.
- Le relevé de parcours GOAMobile reprend le même intitulé et une séquence presque identique, ce qui constitue une corroboration secondaire du corridor, pas une preuve d'exploitation actuelle.

## Fiches directionnelles Moovit

Les deux pages Moovit identifient la ligne 233 comme Dakar Dem Dikk et fournissent des séquences séparées :
- Gare Palais → Gare Baux Maraîchers : 39 arrêts.
- Gare Baux Maraîchers → Gare Palais : 41 arrêts.

Les deux séquences comportent des arrêts génériques « Arrêt De Bus » et des écarts dans les noms/positions. Elles ne doivent pas être fusionnées automatiquement avec les repères textuels officiels ni géolocalisées par supposition.

## Horaires et fréquences : conflit à conserver

Moovit affiche des grilles différentes selon le sens :
- Palais → Baux Maraîchers : semaine 07:00–21:00, fréquence 15 min ; samedi 07:30–20:50, 20 min ; dimanche 08:00–20:55, 25 min.
- Baux Maraîchers → Palais : semaine 06:30–21:00, fréquence 10 min ; samedi 07:00–21:00, 15 min ; dimanche 07:30–20:50, 20 min.

Une source secondaire de parcours (Destination Sénégal / GOAMobile) publie des amplitudes différentes :
- Départs de Baux Maraîchers : 06:00–19:30.
- Départs du Palais 1 : 06:30–20:00.

Le guide officiel JO 2026 confirme l'identité et les terminus généraux, mais ne fournit pas de fréquence ni d'amplitude horaire par sens. Aucune grille opérateur actuelle indépendante n'a été retrouvée dans ce recoupement.

## Décision de qualification

Statut : PARTIALLY_CORROBORATED / horaires CONFLICTING_SOURCES.

- L'identité de la ligne et le corridor Baux Maraîchers–Palais sont corroborés.
- Les deux fiches Moovit constituent des pistes directionnelles distinctes, mais leurs arrêts génériques et leurs variations ne suffisent pas à certifier les listes complètes.
- Les fréquences Moovit ne sont pas corroborées par une source primaire et les amplitudes divergent de la source secondaire historique.
- Ne pas injecter les horaires, fréquences ou séquences Moovit dans le catalogue public.
- Ne pas remplacer le tracé existant et ne pas créer de compte à rebours numérique à partir de ces seules données.
- Conserver cette ligne comme candidate prioritaire pour recherche d'une fiche d'exploitation DDD ou d'un horaire officiel actuel.

## Sources

- Guide officiel de mobilité JO Dakar 2026 (CETUD / vie-publique.sn), réseau Dem Dikk, page 23 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf#page=23
- Destination Sénégal, ligne 233 et amplitudes publiées : https://www.visitezlesenegal.com/explorer/transport/
- GOAMobile, relevé de la ligne 233 : https://goamobile.com/goam_ga/zoom_pub?activite=reseaugoamobile%40000%40&entreprise=Dakar+Dem+Dikk&num_image_cat=2387&textrechercher=reseau-goamobile%40000%40&textrechercher_niv1=255
- Moovit, direction Baux Maraîchers : https://moovitapp.com/index/fr/transport_en_commun-line-233-Dakar-5996-1618037-18051486-0
- Moovit, direction Palais : https://moovitapp.com/index/fr/transport_en_commun-line-233-Dakar-5996-1618037-18051486-1


## Source de référence prioritaire : TransitRun

La fiche TransitRun consultée décrit Gare Palais → Gare Baux Maraîchers avec 39 arrêts. Calendrier publié : semaine 07:00–21:00, fréquence 15 min ; samedi 07:30–20:50, fréquence 20 min ; dimanche 08:00–20:55, fréquence 25 min. Les valeurs de cette fiche concordent avec les plages publiées pour ce sens dans le recoupement Moovit, mais TransitRun ne fournit pas dans le contenu consulté la fiche retour ni un tableau textuel d'heures de passage individuelles par arrêt.

Cette fiche confirme une séquence directionnelle candidate, sans résoudre la direction Baux Maraîchers → Palais ni les arrêts génériques. Conserver les deux sens comme sources distinctes et ne pas fabriquer le retour par inversion. Aucune injection n'est autorisée sur la seule fiche disponible.

- TransitRun, DDD 233, Gare Palais → Gare Baux Maraîchers (39 arrêts) : https://transitrun.com/fr/public-transit-line_233_226860

TransitRun est désormais la source de référence prioritaire pour les collectes documentaires des lignes DDD ; les autres sources servent au recoupement, jamais à remplacer silencieusement les données existantes.
