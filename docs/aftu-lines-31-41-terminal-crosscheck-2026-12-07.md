# Addendum de vérification AFTU — lignes 31 et 41 — 2026-12-07

## Ligne 31 — Moovit décrit un axe différent / seulement partiellement recoupé

Référence AFTU : l'index officiel affiche « Tally Icotaf x Route des Niayes – Hôpital Abass Ndao » pour la ligne 31.

Moovit publie deux directions sous l'intitulé commun « Gueule Tapée – Pikine » :
- sens Gueule Tapée : 45 arrêts, départ « Av. Malicky / Route De Niaye », arrivée « Bvar. Tapée / Av. Diop » ;
- sens Pikine : 46 arrêts, départ « Bvar. Tapée / Rue 18 », arrivée « Av. Malicky / Route De Niaye ».

Les séquences comprennent des repères communs à la zone Icotaf / Route des Niayes, mais le second terminus Moovit « Bvar. Tapée / Av. Diop » ou « Bvar. Tapée / Rue 18 » ne confirme pas l'arrêt officiel Hôpital Abass Ndao. Plusieurs arrêts sont également génériques.

Décision : ne pas reprendre les grilles ni la séquence complète Moovit comme itinéraire officiel de la 31. Le sens Icotaf ↔ Gueule Tapée/Pikine est une piste de rapprochement, pas une preuve que l'extrémité correspond à Hôpital Abass Ndao. Il faut une fiche opérateur détaillée de la ligne 31 et/ou un recoupement géographique explicite avec l'hôpital.

Sources :
- Index AFTU : https://aftu-senegal.org/infos-pratiques/
- Moovit sens Gueule Tapée : https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-0
- Moovit sens Pikine : https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-1

## Ligne 41 — horaires disponibles, mais terminus destination non prouvé

Référence AFTU : l'index officiel affiche « Petersen – Étage Madiale ».

Moovit fournit deux fiches horaires :
- Petersen → « Guédiawaye » : 60 arrêts, amplitude semaine 05:30–22:47, week-end 05:50–22:38, départs espacés de 17 min en semaine et environ 28 min le week-end.
- « Rebeuss » → Petersen : 61 arrêts, amplitude semaine 05:20–22:50, week-end 05:40–22:45, départs espacés de 15 min en semaine et 25 min le week-end.

La fiche PDF Moovit donne le détail des deux listes et une durée de 49 min, mais elle contient de nombreux arrêts génériques « Arrêt De Bus ». Le libellé de direction « Rebeuss » est contradictoire avec la séquence de retour qui se termine à Avenue Petersen, 15. Pour le sens aller, la fiche se termine également sur un arrêt générique, sans nom explicite « Étage Madiale ».

Décision : ne pas activer les horaires de la PR #313 dans le catalogue public. Les grilles Moovit constituent une piste horaire documentée, mais le terminus Guédiawaye/Étage Madiale n'est pas démontré et le retour porte une étiquette « Rebeuss » incompatible avec le dernier arrêt Petersen. La PR #313 doit être corrigée ou maintenue hors production tant que les deux terminus ne sont pas prouvés.

Sources :
- Index AFTU : https://aftu-senegal.org/infos-pratiques/
- Moovit ligne 41 : https://moovitapp.com/index/fr/transport_en_commun-line-41-Dakar-5996-1618038-18051450-0
- PDF Moovit ligne 41 : https://appassets.mvtdev.com/map/48/l/5996/18051450.pdf

## Conséquences

- Aucune donnée active modifiée.
- Aucune fréquence ou amplitude Moovit ajoutée à l'application.
- Aucun arrêt générique transformé en nom supposé.
- Les lignes 31 et 41 restent en attente de preuve de terminus et de séquence complète.


## Source de référence prioritaire : TransitRun

TransitRun publie une fiche AFTU 31 Av. Malicky / Route de Niaye → Bvar. Tapée / Av. Diop, 45 arrêts, avec 04:00–23:00 et 6 min en semaine, 04:20–23:00 et 16 min samedi/dimanche. Cette fiche rejoint la piste Moovit du sens Gueule Tapée, mais ne confirme toujours pas le terminus officiel Hôpital Abass Ndao ni le sens retour. La forte différence de fréquence du week-end doit être conservée telle que publiée, non lissée.

TransitRun publie une fiche AFTU 41 Avenue Petersen, 15 → arrêt final générique, 60 arrêts, avec 05:30–22:47 et 17 min en semaine, 05:50–22:38 et 28 min samedi/dimanche. Elle ne confirme pas le terminus officiel Étage Madiale et ne donne pas une fiche retour identifiable.

Pour ces deux lignes, TransitRun devient la source de référence prioritaire de collecte, mais les pages unidirectionnelles et leurs terminus incomplets ne suffisent pas à construire les deux sens publics. Ne pas injecter les horaires ni les séquences sans rapprochement des terminus et validation du retour.

- TransitRun AFTU 31 : https://transitrun.com/fr/public-transit-line_31_226933
- TransitRun AFTU 41 : https://transitrun.com/fr/public-transit-line_41_226929
