# Audit documentaire DDD — lignes 217 et 323 — 2026-12-07

## Portée et garde-fous

Audit documentaire uniquement. Aucun horaire, itinéraire actif, compte à rebours, composant d'interface, style, TER, BRT ou donnée déjà validée n'est modifié. Les horaires secondaires restent hors catalogue voyageurs tant que l'identité de la ligne, les deux terminus et l'ordre des arrêts ne sont pas corroborés.

Les fiches Moovit sont des pistes secondaires, même lorsqu'elles exposent une grille complète. Les horaires historiques du GTFS ne prouvent pas l'exploitation actuelle.

## Ligne 217 — contradictions persistantes entre les sources

### Référence DDD publiée

La page réseau DDD consultée décrit la ligne 217 comme « Thiaroye ↔ Ouakam » dans l'index Info voyageurs. La séquence publiée dans le relevé DDD antérieur va de Dépôt Thiaroye à Terminus Aéroport LSS, en passant par Sipses, Bountou Pikine, Patte d'Oie, Foire, VDN, Sipres, Ancienne Piste, Ouakam et Marché Ouakam. Cela laisse une contradiction éditoriale entre le terminus du titre (Ouakam) et celui de la séquence détaillée (Aéroport LSS). La même séquence de quinze repères est également publiée sous la ligne 218 ; les deux numéros ne doivent pas être fusionnés.

La couche ArcGIS DDD de la ligne 217 et celle de la ligne 218 sont distinctes, mais les couches consultées ont une dernière modification au 6 décembre 2017. Elles constituent une trace historique, pas une preuve de parcours actuellement exploité.

### Moovit — deux directions publiées, mais identités incompatibles

Moovit affiche le titre « Thiaroye - Ouakam », mais ses fiches détaillées présentent :
- Direction « Thiaroye » : 125 arrêts, départ « Rue Okm 282, 222 », terminus « Terminus Rufisque ».
- Direction « Ouakam » : 126 arrêts, départ « Terminus Rufisque », terminus « Stade Municipal ».

Les horaires Moovit exposés pour le sens intitulé Thiaroye sont :
- semaine : 06:40–20:00 ;
- samedi : 07:15–20:45 ;
- dimanche : 08:00–21:00.

Pour le sens intitulé Ouakam :
- semaine : 05:45–19:30 ;
- samedi : 06:30–20:00 ;
- dimanche : 07:00–20:00.

Les grilles sont détaillées, mais les terminus observés dans les fiches (Rue Okm / Rufisque / Stade Municipal) ne recoupent pas les terminus DDD attendus Thiaroye / Ouakam / Aéroport LSS. Les listes comprennent aussi de nombreux arrêts génériques. La grille du sens Thiaroye donne des départs depuis Rue Okm 282, 222 ; la grille du sens Ouakam depuis Terminus Rufisque. Ce décalage n'est pas résolu par le seul titre de la ligne.

### GTFS historique et géométrie

L'audit GTFS historique du 2026-12-02 trouvait 192 trips DDD 217, dont 91 en direction_id=0 et 101 en direction_id=1 ; quatre trips du groupe dimanche Thiaroye n'avaient aucun stop_times. Les trips témoins donnaient les terminus « Terminus 7218 219 » ↔ « Terminus Poste Thiaroye », et non les trois libellés attendus dans les pages Moovit. La séquence DDD publiée de quinze repères ne prouve qu'un ordre unique et ne fournit pas un retour indépendant.

### Décision ligne 217

**REVIEW_ONLY — ne pas injecter les horaires ni les 125/126 arrêts Moovit dans le catalogue public.** Ne pas utiliser les grilles Moovit pour compléter le dimanche GTFS incomplet. Ne pas fusionner 217 avec 218, et ne pas assimiler Rue Okm, Rufisque, Stade Municipal, 7218 219, Poste Thiaroye, Ouakam ou Aéroport LSS par supposition.

Pour débloquer l'intégration, il faut une preuve indépendante reliant les terminus de la fiche détaillée au corridor DDD 217 officiel, puis une validation de la séquence ordonnée et des deux sens.

## Ligne 323 — fiches Moovit complètes, mais pas de séquence GTFS exploitable

### Moovit

Moovit publie deux directions sous le titre « Case Ba - Sham » :
- Case Ba : 55 arrêts ; la fiche PDF publiée indique semaine 05:00–21:00, samedi 05:30–20:30, dimanche 06:00–21:00.
- Sham : 53 arrêts ; la fiche de ligne présente une direction circulaire et de nombreux arrêts génériques. Les horaires visibles dans les relevés Moovit indiquent semaine 04:30–20:50, samedi 05:00–20:46, dimanche 05:30–20:23.

Les deux pages affichent des noms de lieux qui peuvent aider au recoupement (par exemple Terrain Acapes, Centre Commercial PA 22, Routes des Niayes, UCAD, Avenue Cheikh Anta Diop), mais de nombreux points restent libellés « Arrêt De Bus ». La fiche Sham est décrite comme circulaire avec départ « Arrêt De Bus » ; son terminus physique ne peut donc pas être certifié sur le seul libellé de la fiche.

### GTFS historique et sources DDD

L'audit du feed GTFS historique du 2026-12-02 recensait 288 trips DDD 323 (144 par direction_id), mais **aucun des 288 trips ne comportait de stop_times**. Le feed ne permet donc pas de reconstruire les horaires par arrêt ni la séquence de l'un ou l'autre sens.

La recherche documentaire actuelle n'a pas trouvé de séquence DDD officielle indépendante suffisamment détaillée qui confirme l'identité de Case Ba et Sham, les deux terminus physiques et l'ordre complet des arrêts. L'absence de cette preuve dans les pages consultées n'est pas une preuve d'absence de ligne.

### Décision ligne 323

**REVIEW_ONLY — conserver les deux fiches Moovit comme pistes documentaires, mais ne pas les injecter dans le catalogue public.** Ne pas convertir leurs heures de début/fin ou fréquences en compte à rebours voyageurs, et ne pas générer les 55/53 arrêts à partir de noms génériques. Le GTFS historique reste inexploitable pour les arrêts tant que ses stop_times ne sont pas disponibles.

Pour débloquer l'intégration, il faut confirmer auprès d'une source DDD indépendante les deux terminus Case Ba et Sham, puis obtenir/valider les séquences ordonnées dans les deux sens et leur grille horaire correspondante.

## Tableau de décision

| Ligne | Données secondaires disponibles | Blocage déterminant | Décision |
|---|---|---|---|
| 217 | Deux grilles Moovit et deux fiches directionnelles ; GTFS historique bidirectionnel mais 4 trips incomplets | Terminus Moovit (Rue Okm/Rufisque/Stade Municipal) en conflit avec le corridor DDD et les terminus GTFS ; séquence DDD publiée ambiguë avec 218 | Ne pas intégrer |
| 323 | Deux fiches Moovit, 55/53 arrêts et horaires hebdomadaires | 288 trips GTFS sans stop_times ; arrêts génériques et absence de recoupement DDD indépendant des terminus | Ne pas intégrer |

## Sources consultées

- DDD, réseau urbain et banlieue : https://demdikk.sn/reseau-urbain-dakar/
- DDD, Info voyageurs : https://demdikk.sn/info-voyageurs/
- DDD, couche ArcGIS ligne 217 (historique) : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Itin%C3%A9raire_ligne_de_Banlieue_Dakar_Dem_Dikk/FeatureServer/3
- DDD, couche ArcGIS ligne 218 (historique) : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Itin%C3%A9raire_ligne_de_Banlieue_Dakar_Dem_Dikk/FeatureServer/2
- Moovit, ligne 217 sens Thiaroye : https://moovitapp.com/index/fr/transport_en_commun-line-217-Dakar-5996-1618037-18051502-1
- Moovit, ligne 217 sens Ouakam : https://moovitapp.com/index/fr/transport_en_commun-line-217-Dakar-5996-1618037-18051502-0
- Moovit, grille 217 sens Thiaroye : https://moovitapp.com/index/fr/transport_en_commun-time-217-Dakar-5996-1618037-18051502-4256324-0
- Moovit, grille 217 sens Ouakam : https://moovitapp.com/index/fr/transport_en_commun-time-217-Dakar-5996-1618037-18051502-4256325-0
- Moovit, ligne 323 sens Case Ba (PDF) : https://appassets.mvtdev.com/map/48/l/5996/18051461.pdf
- Moovit, ligne 323 sens Sham : https://moovitapp.com/index/fr/transport_en_commun-line-323-Dakar-5996-1618037-18051461-1
- Moovit, index des lignes Dakar (titre Case Ba - Sham) : https://moovitapp.com/index/fr/transport_en_commun-linesIndex-Dakar-1-5996
- Guide DDD/CETUD mobilité JOJ 2026 (réseau de bus publié) : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf

## Règles de non-régression

1. Aucun horaire Moovit non corroboré n'est ajouté au catalogue public.
2. Aucun arrêt générique n'est renommé ou géolocalisé par supposition.
3. Aucun sens retour n'est créé par inversion d'une seule séquence.
4. Aucun changement d'interface, de style, de composant, de TER, de BRT ou de donnée déjà validée.
5. Les anomalies de source restent documentées et séparées des données voyageurs.
