# Recherche de séquences Aller/Retour et de grilles horaires — 2026-12-09

## Périmètre

Cette passe reprend l'inventaire des fiches sans liste d'arrêts dans les deux sens et recherche des séquences et grilles horaires distinctes. Elle ne modifie aucun horaire de production, aucun itinéraire actif, aucun compte à rebours, aucun composant, ni TER/BRT.

Règles :
- Une fiche horaire tierce n'est exploitable que si le numéro, les deux terminus et le corridor correspondent à la ligne commerciale.
- Les deux directions sont enregistrées séparément ; aucune inversion automatique.
- Les libellés « Arrêt De Bus » restent génériques et ne sont ni renommés ni géolocalisés par supposition.
- Une amplitude de service ou une fréquence seule ne devient pas un prochain départ exact sans ancrage horaire.
- Les données trouvées ici restent REVIEW_ONLY tant que les contradictions ne sont pas levées.

## Inventaire de départ

L'audit des panneaux recense zéro liste d'arrêts active dans chacun des deux sens pour les lignes AFTU 1, 26, 37, 45, 50, 52, 56 et 69. La ligne AFTU 85 reste non raccordée au catalogue, malgré des séquences conservées dans des travaux antérieurs. La fiche TATA 84 ne possède pas non plus de séquence d'arrêts dans les deux sens.

## AFTU 26 — deux grilles détaillées trouvées, identité de corridor non résolue

### Référence de la ligne

- Index AFTU public : Parcelles Assainies — Poste Thiaroye.
- Le référentiel applicatif conserve une fiche cartographique AFTU ligne 26 avec le corridor Parcelles Assainies — Guédiawaye.
- Les fiches Moovit et TransitRun trouvées sous le numéro 26 décrivent un autre axe : Dépôt Thiaroye — Terminus Parcelles Assainies.

### Données secondaires observées

Deux pages horaires Moovit distinctes présentent des tableaux par rang et deux séquences différentes :

- **Parcelles Assainies** : 36 rangs, Dépôt Thiaroye → Terminus Parcelles Assainies ; durée annoncée 27 min.
- **Thiaroye** : 38 rangs, Terminus Parcelles Assainies → Dépôt Thiaroye ; durée annoncée 28 min.

Plages affichées :
- sens Dépôt Thiaroye → Parcelles : lun–ven 04:40–22:00 ; samedi et dimanche 05:00–22:00 ;
- sens Parcelles → Dépôt Thiaroye : lun–ven 05:00–21:56 ; samedi et dimanche 05:20–21:54.

TransitRun publie aussi la fiche Dépôt Thiaroye → Parcelles avec 36 arrêts et une fréquence affichée de 10 min en semaine et 15 min le week-end. Cette fréquence ne prouve pas une grille de départ actuelle ni le rattachement au corridor officiel.

### Décision

**REVIEW_ONLY — ne pas brancher ces horaires ni ces listes dans le catalogue public AFTU 26.**

La fiche secondaire fournit bien deux directions et des tableaux horaires par rang, mais ses terminus ne concordent pas avec les deux références AFTU disponibles (Poste Thiaroye dans l'index, Guédiawaye dans la fiche cartographique conservée). Il faut obtenir une confirmation AFTU/CETUD ou une preuve géographique directe que Dépôt Thiaroye correspond au terminus commercial de la ligne 26. Ne pas remplacer le tracé existant par la séquence Moovit.

Références de recherche :
- AFTU, index général : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 26 référencée dans le dépôt : https://aftu-senegal.org/map/dakar-urbain-ligne-26/
- Moovit, grille Dépôt Thiaroye → Parcelles : https://moovitapp.com/index/fr/transport_en_commun-time-26-Dakar-5996-1618038-18051462-4256244-0
- Moovit, grille Parcelles → Dépôt Thiaroye : https://moovitapp.com/index/fr/transport_en_commun-time-26-Dakar-5996-1618038-18051462-4256245-0
- Moovit, PDF des deux directions : https://appassets.mvtdev.com/map/48/l/5996/18051462.pdf
- TransitRun, fiche AFTU 26 : https://transitrun.com/fr/public-transit-line_26_226955

## DDD 228 — deux séquences de 53 rangs, horaires de service distincts

### Concordance du corridor

- La ligne DDD 228 est publiée comme Rufisque — Yenne.
- Le PDF Moovit trouvé porte le même titre et expose deux itinéraires de 53 rangs chacun, avec une durée annoncée de 63 min.
- Les listes comportent toutefois beaucoup de rangs « Arrêt De Bus » ; les noms génériques doivent rester tels quels.

### Plages de service visibles

- Direction Rufisque : lun–ven 05:50–20:30 ; samedi 06:00–20:30 ; dimanche 07:30–21:00.
- Direction Yenne : lun–ven 06:00–21:00 ; samedi 07:00–21:00 ; dimanche 07:30–21:00.

Une page Moovit séparée expose une grille de départs à partir de « Terminus Rufisque », mais son libellé de direction et son sens de circulation ne sont pas assez clairs pour l'associer automatiquement à l'une des deux séquences. Une source de mobilité sénégalaise secondaire donne seulement des bornes générales de départ et ne remplace pas une grille par arrêt.

### Décision

**CANDIDAT PRIORITAIRE À COMPLÉTER — pas encore de compte à rebours par arrêt.**

La concordance du numéro et des terminus est meilleure que pour AFTU 26. Les deux séquences de 53 rangs et les plages par jour sont identifiées. Il reste à obtenir les tableaux de départs horodatés dans les deux sens et à vérifier le sens exact de la grille séparée avant tout calcul. Ne pas transformer les bornes de service en fréquence régulière ni en passages intermédiaires.

Références de recherche :
- DDD, réseau publié : https://demdikk.sn/reseau-urbain-dakar/
- Moovit, PDF 228 Rufisque — Yenne : https://appassets.mvtdev.com/map/48/l/5996/18051444.pdf
- Moovit, grille distincte 228 : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4730608-0
- Destination Sénégal, repères de départ : https://www.visitezlesenegal.com/explorer/transport/

## Suite de recherche

1. Priorité DDD 228 : obtenir les grilles de départs par rang et par sens, puis contrôler le sens de chaque table avant d'activer le compte à rebours.
2. Priorité AFTU 26 : résoudre le conflit Poste Thiaroye / Guédiawaye / Dépôt Thiaroye avant toute intégration.
3. Poursuivre la recherche ligne par ligne sur AFTU 1, 37, 45, 50, 52, 56 et 69 ; aucun horaire ne doit être rattaché par numéro seul.
4. Traiter séparément les lignes 217 et 323 DDD déjà en revue documentaire, ainsi que l'AFTU 58 avec les 49 arrêts validés par l'utilisateur ; ne pas mélanger ces chantiers avec les sources secondaires contradictoires.
5. Conserver l'affichage existant des comptes à rebours et des arcs verts. Aucun changement visuel n'est nécessaire tant que les données ne sont pas validées.

## État de cette passe

- Inventaire des lignes sans liste dans les deux sens : relu.
- Deux candidats horaires détaillés examinés : AFTU 26 et DDD 228.
- Données voyageurs modifiées : non.
- Comptes à rebours ajoutés : non, faute de concordance complète pour AFTU 26 et faute de grilles directionnelles sûres pour DDD 228.
- TER/BRT : inchangés.
