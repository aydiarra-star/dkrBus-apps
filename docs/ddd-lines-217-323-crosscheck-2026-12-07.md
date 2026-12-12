# Recoupement DDD — lignes 217 et 323 — 2026-12-07

## Portée et règle de publication

Audit documentaire uniquement. Aucun horaire, itinéraire actif, compte à rebours, composant d'interface, style, TER, BRT ou donnée déjà validée n'est modifié. Les horaires et arrêts tiers restent hors du catalogue voyageurs tant que l'identité du corridor, les deux terminus et l'ordre des arrêts ne sont pas corroborés.

## Ligne 217 — grilles détaillées, rattachement incomplet

### Référence de ligne

Le catalogue DDD du projet identifie la ligne **217 : Thiaroye – Ouakam** via la page officielle d'information voyageurs DDD. Un guide de transport touristique indépendant décrit également le corridor Thiaroye ↔ Ouakam (Dépôt Thiaroye, Route des Niayes, Pikine, Parcelles Assainies, Yoff, aéroport, Ngor, Almadies, Mamelles, marché Ouakam, terminus Ouakam).

### Données Moovit disponibles

- Fiche « Thiaroye » : 125 arrêts, départ Rue Okm 282, 222 et arrivée Terminus Rufisque.
  - Semaine : 06:40–20:00 ; 28 départs, cadence variable.
  - Samedi : 07:15–20:45.
  - Dimanche : 08:00–21:00 ; 28 départs.
- Fiche « Ouakam » : 126 arrêts, départ Terminus Rufisque et arrivée Stade Municipal.
  - Semaine : 05:45–19:30 ; 28 départs.
  - Samedi : 06:30–20:00.
  - Dimanche : 07:00–20:00 ; 28 départs.
- Les séquences Moovit comportent de nombreux « Arrêt De Bus » génériques. La fiche dite « Ouakam » démarre à Rufisque et se termine au Stade Municipal ; elle ne permet pas de confirmer la direction officielle Ouakam ni de rattacher sans ambiguïté les arrêts au corridor Thiaroye–Ouakam.

### Décision

Ne pas injecter les grilles Moovit dans les tableaux publics de la ligne 217. Conserver les horaires comme éléments de recherche et demander une preuve d'opérateur / une fiche directionnelle qui raccorde explicitement Thiaroye et Ouakam aux deux séquences. Ne pas remplacer le tracé officiel existant.

Sources :
- Catalogue officiel DDD : https://demdikk.sn/info-voyageurs/
- Page officielle DDD sur l'application et la carte des lignes : https://demdikk.sn/v2appmobile/
- Moovit, direction Thiaroye : https://moovitapp.com/index/fr/transport_en_commun-line-217-Dakar-5996-1618037-18051502-1
- Moovit, horaires Thiaroye : https://moovitapp.com/index/fr/transport_en_commun-time-217-Dakar-5996-1618037-18051502-4256324-0
- Moovit, direction Ouakam : https://moovitapp.com/index/fr/transport_en_commun-line-217-Dakar-5996-1618037-18051502-0
- Moovit, horaires Ouakam : https://moovitapp.com/index/fr/transport_en_commun-time-217-Dakar-5996-1618037-18051502-4256325-0
- Guide de transport touristique (corroboration historique du corridor, pas une grille actuelle) : https://www.visitezlesenegal.com/explorer/transport/

## Ligne 323 — deux fiches Moovit, pas de validation opérateur retrouvée

### Données Moovit disponibles

- Intitulé de corridor : **Case Ba – Sham**.
- Fiche direction « Case Ba » : 55 arrêts ; départ affiché générique « Arrêt De Bus ».
  - Semaine : 05:00–21:00.
  - Samedi : 05:30–20:30.
  - Dimanche : 06:00–21:00.
- Fiche direction « Sham » : 53 arrêts ; départ également affiché générique.
  - Semaine : 04:30–20:50, fréquence publiée 28 min.
  - Samedi : 05:00–20:46, fréquence publiée 43 min.
  - Dimanche : 05:30–20:23, fréquence publiée 47 min.
- Les listes comportent de nombreux arrêts génériques. Les fiches décrivent Case Ba ↔ Sham, mais aucun élément officiel DDD retrouvé dans ce recoupement ne confirme le numéro 323, son corridor, ni l'ordre complet des arrêts.
- La page CETUD consultée décrit DDD comme un réseau de 38 lignes et renvoie vers un téléchargement de lignes et horaires ; elle ne confirme pas ici la 323.

### Décision

Ne pas créer une nouvelle ligne publique 323 et ne pas injecter les horaires/arrêts Moovit au catalogue DDD tant qu'une source opérateur ne confirme pas l'existence de la ligne et son rattachement au réseau DDD. Garder les fiches comme pistes documentaires distinctes.

Sources :
- Moovit, direction Sham : https://moovitapp.com/index/fr/transport_en_commun-line-323-Dakar-5996-1618037-18051461-1
- Moovit, PDF direction Case Ba : https://appassets.mvtdev.com/map/48/l/5996/18051461.pdf
- Moovit, horaires ponctuels Case Ba : https://moovitapp.com/index/fr/transport_en_commun-Arr%C3%AAt_De_Bus-Dakar-stop_37704279-5996
- Moovit, horaires ponctuels Sham : https://moovitapp.com/index/fr/transport_en_commun-Arr%C3%AAt_De_Bus-Dakar-stop_37704276-5996
- CETUD, réseau DDD : https://cetud.sn/reseaux-de-transport/ddd/

## Décisions de protection des données

1. Aucun horaire ou arrêt non confirmé des lignes 217 et 323 n'est ajouté au catalogue public.
2. Les données existantes de la ligne 217 restent intactes.
3. La ligne 323 ne doit pas être créée sur la seule base de Moovit.
4. Les arrêts génériques ne sont ni renommés ni géolocalisés par supposition.
5. Les futures intégrations nécessitent la preuve du corridor, des deux sens et du rattachement opérateur.


## Source de référence prioritaire : TransitRun

### Ligne 217

La fiche TransitRun consultée décrit Terminus Rufisque → Stade Municipal avec 126 arrêts. Calendrier publié : semaine 05:45–19:30, fréquence 25 min ; samedi 06:30–20:00, fréquence 20 min ; dimanche 07:00–20:00, fréquence 25 min. Cette séquence confirme une longue fiche directionnelle partant de Rufisque, mais ne raccorde pas le terminus de départ au corridor DDD Thiaroye–Ouakam identifié dans le catalogue. La fiche retour n'a pas été retrouvée dans le contenu consulté. Ne pas injecter cette séquence ni déduire le retour.

TransitRun, DDD 217 : https://transitrun.com/fr/public-transit-line_217_226897

### Ligne 323

La fiche TransitRun présente une boucle de 55 arrêts, avec de nombreux libellés génériques. Calendrier publié : semaine 05:00–21:00, fréquence 30 min ; samedi 05:30–20:30, fréquence 45 min ; dimanche 06:00–21:00, fréquence 50 min. Cette fiche circulaire ne correspond pas à deux directions Case Ba ↔ Sham explicitement identifiées dans les fiches Moovit. Elle ne confirme pas à elle seule le corridor opérateur Case Ba–Sham ni le rattachement commercial des 55 arrêts. Ne pas créer ou alimenter une ligne publique 323 à partir de cette seule fiche.

TransitRun, DDD 323 : https://transitrun.com/fr/public-transit-line_323_226863

TransitRun devient la source de référence prioritaire pour les collectes de lignes DDD. Les fiches ci-dessus restent toutefois des candidats documentaires : aucun arrêt générique ne doit être renommé, géolocalisé ou transformé en passage horaire sans preuve explicite.
