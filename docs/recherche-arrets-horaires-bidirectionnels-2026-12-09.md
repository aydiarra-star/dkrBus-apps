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

## DDD 233 — candidat prioritaire pour intégration

### Concordance du corridor

- Le guide CETUD des mobilités JOJ répertorie explicitement la ligne DDD 233 comme **Baux Maraîchers — Palais**.
- Le référentiel applicatif utilise le même couple de terminus, mais porte encore une note de conflit parce que le détail de la page DDD consultée semblait dupliquer la ligne 232.
- Les deux fiches Moovit 233 présentent bien un parcours dédié Baux Maraîchers ↔ Palais, avec deux séquences distinctes :
  - Gare Baux Maraîchers → Gare Palais : 41 arrêts (fiche « Palais »).
  - Gare Palais → Gare Baux Maraîchers : 39 arrêts (fiche « Baux Maraîchers »).
- TransitRun recense aussi 39 arrêts entre Gare Palais et Gare Baux Maraîchers et une fréquence affichée de 15 min en semaine, 20 min le samedi et 25 min le dimanche.

### Grilles horaires disponibles

Les deux pages Moovit de temps fournissent des tableaux de passage horodatés par arrêt, avec des jours ouvrés, samedi et dimanche distincts.

- **Baux Maraîchers → Palais** (page Moovit « Palais Prévu », départ depuis Gare Baux Maraîchers) : lun–ven 06:30–21:00 ; samedi 07:00–21:00 ; dimanche 07:30–20:50.
- **Palais → Baux Maraîchers** (page Moovit « Baux Maraichers Prévu », départ depuis Gare Palais) : lun–ven 07:00–21:00 ; samedi 07:30–20:50 ; dimanche 08:00–20:55.

Les tables sont disponibles dans les pages de temps, et non uniquement sous forme d'amplitude ou de fréquence. Elles constituent la meilleure base trouvée pour reconstruire les horaires par rang et produire un compte à rebours directionnel.

### Décision

**PRIORITÉ 1 — préparer l'intégration DDD 233.**

Le guide CETUD confirme le couple de terminus et les fiches Moovit distinguent les deux séquences ainsi que les deux grilles. Avant activation :
1. recopier séparément les 41 rangs et la grille de l'aller Baux Maraîchers → Palais ;
2. recopier séparément les 39 rangs et la grille du retour Palais → Baux Maraîchers ;
3. vérifier automatiquement que chaque colonne horaire correspond au rang d'arrêt et au départ de la même course ;
4. conserver les libellés génériques « Arrêt De Bus » sans les transformer en noms ou coordonnées ;
5. exécuter les validateurs de séquences et de grilles puis les tests de rendu des deux arcs verts.

Références de recherche :
- Guide CETUD / mobilité JOJ, page réseau AFTU et DDD : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- Moovit, grille Palais (Gare Baux Maraîchers → Gare Palais) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256293-0
- Moovit, grille Baux Maraîchers (Gare Palais → Gare Baux Maraîchers) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256292-0
- Moovit, séquence Palais : https://moovitapp.com/index/fr/transport_en_commun-line-233-Dakar-5996-1618037-18051486-1
- Moovit, séquence Baux Maraîchers : https://moovitapp.com/index/fr/transport_en_commun-line-233-Dakar-5996-1618037-18051486-0
- TransitRun, fiche 233 : https://transitrun.com/fr/public-transit-line_233_226860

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



## AFTU 56 — une grille détaillée confirmée, retour à récupérer

### Séquences

- La fiche Moovit « Keur Massar » décrit 44 rangs, depuis Avenue Petersen, 15 vers Arrêt de Bus / Keur Massar.
- La fiche « Rebeuss » décrit le sens opposé avec 43 rangs, depuis Arrêt De Bus vers Avenue Petersen, 15.
- Les deux directions sont distinctes et ne doivent pas être forcées à avoir le même nombre de rangs.

### Grille horaire exploitable

La page horaire détaillée du sens Avenue Petersen → Keur Massar expose une matrice complète par rang, avec une succession de courses espacées de 15 minutes en semaine dans les colonnes affichées, et les plages annoncées : lun–ven 05:20–21:50 ; samedi et dimanche 05:40–22:00. La page affiche les 44 colonnes d'arrêts et les horaires de passage par course ; il s'agit d'une vraie grille par rang, pas seulement d'une fréquence générique.

Pour le sens retour Keur Massar → Avenue Petersen, la fiche d'itinéraire confirme 43 rangs et une amplitude de service 05:00–22:00 en semaine, 05:20–21:50 le week-end, avec fréquence annoncée 10 min en semaine et 15 min le week-end. Le lien vers la grille complète est identifié, mais la page horaire correspondante n'a pas pu être ouverte lors de cette passe. L'amplitude et la fréquence ne remplacent pas cette grille.

### Décision

**REVIEW_ONLY — ne pas activer encore les comptes à rebours bidirectionnels AFTU 56.**

Le sens Avenue Petersen → Keur Massar est candidat à transcription à partir de la grille détaillée. Le sens inverse reste incomplet tant que sa table par rang n'est pas récupérée et alignée sur les 43 arrêts. Conserver les noms génériques et vérifier l'ordre de la séquence avant d'ajouter la donnée.

Références de recherche :
- Moovit, itinéraire Keur Massar (44 rangs) : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-0
- Moovit, grille Keur Massar (44 rangs) : https://moovitapp.com/index/fr/transport_en_commun-time-56-Dakar-5996-1618038-18051483-4256286-0
- Moovit, itinéraire Rebeuss (43 rangs) : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-1
- Moovit, grille Rebeuss identifiée mais non accessible pendant cette passe : https://moovitapp.com/index/fr/transport_en_commun-time-56-Dakar-5996-1618038-18051483-4256287-0



## Complément DDD 228 — clarification des deux grilles

La récupération des pages horaires permet de préciser le statut documentaire :

- **Terminus Rufisque → Toubab Dialaw (direction Yenne)** : la page « Yenne Prévu » fournit une matrice horaire par rang d'arrêt et par course, avec tableaux distincts en semaine, samedi et dimanche. L'origine affichée est Terminus Rufisque ; les 53 rangs de la séquence Moovit sont dans le même sens. Cette direction est donc candidate à transcription complète, après contrôle rang par rang.
- **Toubab Dialaw → Terminus Rufisque (direction Rufisque)** : la page « Rufisque Prévu » fournit les départs à l'origine Toubab Dialaw, avec listes distinctes semaine/samedi/dimanche, mais pas la matrice des passages aux 53 arrêts. Cela ne permet pas de calculer des comptes à rebours intermédiaires fiables.

Décision inchangée : **REVIEW_ONLY** pour l'activation bidirectionnelle. Il faut récupérer la grille par arrêt du sens Toubab Dialaw → Rufisque ; on peut préparer séparément la transcription de la grille Yenne sans publier un seul sens prématurément.

Références :
- Grille détaillée Yenne, Terminus Rufisque → Toubab Dialaw : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4730608-0
- Départs à l'origine Rufisque (Toubab Dialaw → Terminus Rufisque) : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4256209-0
- Séquence Toubab Dialaw → Terminus Rufisque, 53 arrêts : https://moovitapp.com/index/fr/transport_en_commun-line-228-Dakar-5996-1618037-18051444-0
- Séquence Terminus Rufisque → Toubab Dialaw, 53 arrêts : https://moovitapp.com/index/fr/transport_en_commun-line-228-Dakar-5996-1618037-18051444-1

## AFTU 37 — deux séquences identifiées, pas de grille horaire par rang

Moovit expose deux directions distinctes de 53 arrêts : Avenue Petersen, 15 → Arrêt De Bus (Guédiawaye), et Arrêt De Bus → Avenue Petersen, 15 (Rebeuss). Les horaires publics actuellement récupérés sont des plages de service et des fréquences, qui diffèrent selon le sens et le jour : Guédiawaye 04:50–21:57 en semaine (13 min affichées), 05:00–21:52 le week-end (23 min) ; Rebeuss 04:45–21:55 en semaine (10 min), 05:10–21:57 le week-end (19 min).

Ces données confirment les deux séquences et les amplitudes, mais ne constituent pas une grille de passage par arrêt. **REVIEW_ONLY** : ne pas transformer ces fréquences en horaires précis pour les 53 arrêts.

Références :
- Séquence Guédiawaye : https://moovitapp.com/index/fr/transport_en_commun-line-37-Dakar-5996-1618038-18051492-0
- Séquence Rebeuss : https://moovitapp.com/index/fr/transport_en_commun-line-37-Dakar-5996-1618038-18051492-1



## AFTU 50 — horaires de départ aux terminus retrouvés dans les deux sens

Deux pages horaires distinctes sont maintenant récupérées :

- **Avenue Petersen, 15 → Malika** : départs au terminus publiés en semaine à partir de 03:50, puis le week-end à partir de 04:05 ; séquence Moovit de 42 arrêts.
- **Malika / Arrêt De Bus → Avenue Petersen, 15 (Rebeuss)** : départs au terminus publiés en semaine à partir de 03:45, puis le week-end à partir de 04:00.

Les pages contiennent des listes de départs au terminus, pas une matrice de passage pour chacun des 42 rangs. Le parcours retour exact et son nombre de rangs doivent aussi être relus sur la fiche directionnelle avant raccordement au catalogue. **REVIEW_ONLY** : ces horaires peuvent documenter les départs terminus, mais ils ne permettent pas de calculer des comptes à rebours pour tous les arrêts.

Références :
- Horaires terminus Avenue Petersen → Malika : https://moovitapp.com/index/fr/transport_en_commun-time-50-Dakar-5996-1618038-18051480-4256281-0
- Horaires terminus Malika → Avenue Petersen : https://moovitapp.com/index/fr/transport_en_commun-time-50-Dakar-5996-1618038-18051480-4256280-0
- Séquence Malika : https://moovitapp.com/index/fr/transport_en_commun-line-50-Dakar-5996-1618038-18051480-0



## AFTU 69 — grille complète dans un sens, départs terminus dans l'autre

La fiche de ligne identifie 57 arrêts pour Terminus 39–69 → Arrêt De Bus (direction Tivaouane Peul). La page « Tivaouane Peul Prévu » fournit une matrice de passage par rang, avec colonnes de courses et horaires de semaine/week-end : c'est une vraie grille exploitable pour transcription de ce sens.

La direction inverse (Arrêt De Bus → Terminus 39–69, Parcelles Assainies) possède une page d'horaires, mais celle-ci ne publie que les départs au terminus, pas les horaires intermédiaires des 57 arrêts. Le nombre et l'ordre des arrêts du retour doivent être vérifiés sur sa fiche de direction avant tout raccordement.

**REVIEW_ONLY** pour l'activation bidirectionnelle. Le sens Tivaouane Peul est candidat à transcription ; le retour exige une matrice par arrêt.

Références :
- Grille Tivaouane Peul (passages par rang) : https://moovitapp.com/index/fr/transport_en_commun-time-69-Dakar-5996-1618038-18051442-4256205-0
- Départs au terminus Arrêt De Bus, direction Parcelles Assainies : https://moovitapp.com/index/fr/transport_en_commun-time-69-Dakar-5996-1618038-18051442-4256204-0
- Séquence Tivaouane Peul, 57 arrêts : https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1



## Passe accélérée — contrôle des grilles et corrections de périmètre

### DDD 233 — grille aller directement lisible, retour à recontrôler

La page Moovit « Palais Prévu » a été rouverte et son tableau expose les 41 colonnes de la séquence Gare Baux Maraîchers → Gare Palais, ainsi que des lignes de courses successives en semaine. Les horaires de service sont 06:30–21:00 en semaine, 07:00–21:00 le samedi et 07:30–20:50 le dimanche. Cette page constitue une vraie matrice par rang et par course pour l'aller. La page inverse identifiée précédemment n'a pas pu être ouverte pendant cette passe : ne pas considérer la paire de grilles comme techniquement relue tant que cette page n'est pas récupérée.

Conséquence technique : les offsets de première course actuellement codés ne sont pas la grille complète. Les valeurs des rangs changent entre certaines courses ; il ne faut donc pas reconstruire toutes les courses en ajoutant simplement 10 minutes à la première. Il faut transcrire les colonnes de chaque course dans les profils horaires, ou garder l'intégration inactive.

Référence de contrôle : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256293-0

### AFTU 56 — le retour a bien 43 arrêts et une cadence différente

La fiche directionnelle actuellement indexée confirme : Avenue Petersen, 15 → Arrêt De Bus : 44 arrêts, 05:20–21:50 en semaine à 15 min, 05:40–22:00 le week-end à 20 min ; Arrêt De Bus → Avenue Petersen, 15 : 43 arrêts, 05:00–22:00 en semaine à 10 min, 05:20–21:50 le week-end à 15 min. La page horaire par rang du retour reste inaccessible. Ces plages et fréquences ne sont pas une matrice de passage par arrêt.

Références :
- Aller : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-0
- Retour : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-1

### AFTU 52 — séquence aller identifiée, pas de grille par rang

La fiche Keur Massar présente 49 arrêts depuis Gare Baux Maraîchers jusqu'à Garage Keur Massar. Elle donne une fréquence de 13 min en semaine et 17 min le week-end, avec amplitudes 05:50–21:00 et 06:00–20:44. Ces données ne sont pas des horaires horodatés à chaque arrêt. La séquence et la grille de la direction Rufisque doivent être récupérées et vérifiées avant d'ajouter un aller-retour.

Référence : https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0

### AFTU 69 — corriger le compte des arrêts par sens

La fiche Tivaouane Peul confirme 57 arrêts depuis Terminus 39–69 vers Arrêt De Bus, amplitude 04:55–22:47 en semaine (16 min) et 05:05–22:56 le week-end (21 min). La fiche Parcelles Assainies inverse confirme 56 arrêts depuis Arrêt De Bus vers Terminus 39–69, amplitude 04:50–22:49 en semaine (13 min) et 05:00–22:51 le week-end (17 min). Les amplitudes/fréquences des fiches de ligne ne remplacent pas les grilles horaires détaillées. La grille par rang précédemment identifiée pour le sens Tivaouane Peul est à transcrire ; aucune grille retour par rang n'est encore confirmée.

Références :
- Tivaouane Peul : https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1
- Parcelles Assainies : https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-0



## Contrôle croisé prioritaire — index officiel AFTU vs numéros Moovit

La comparaison systématique avec l'index officiel AFTU montre que plusieurs résultats Moovit précédemment rangés sous un même numéro ne correspondent pas au corridor commercial AFTU. Ces données doivent être sorties de la file d'intégration AFTU tant qu'un identifiant d'opérateur ou une concordance géographique indépendante n'est pas prouvée.

| Numéro | Corridor publié par AFTU | Corridor du résultat Moovit utilisé dans la recherche | Décision |
|---|---|---|---|
| 37 | Cité des Enseignants — Sham | Guédiawaye — Rebeuss | CONFLICTING — ne pas rattacher |
| 45 | SDE Serigne Assane — Lat Dior | Résultat Moovit 45 : Mbao — Palais, opérateur Dakar Dem Dikk | CONFLICTING — autre réseau |
| 50 | Jaxaay — Gare des Baux Maraîchers | Avenue Petersen — Malika | CONFLICTING — ne pas rattacher |
| 52 | Keur Massar — Sébikotane | Garage Keur Massar — Rufisque | CONFLICTING — ne pas rattacher |
| 56 | Liberté 6 — Rufisque | Keur Massar — Rebeuss | CONFLICTING — ne pas rattacher |
| 69 | Daroukhane — Jaxaay 2 | Terminus 39–69 — Tivaouane Peul / Parcelles Assainies | CONFLICTING — ne pas rattacher |

Le numéro seul n'est pas une clé de jointure entre opérateurs. Les horaires et séquences des résultats Moovit 37/45/50/52/56/69 ne doivent pas être intégrés à l'AFTU sous ces numéros sans une fiche qui prouve le même exploitant et les mêmes terminus. La ligne 45 Moovit trouvée est explicitement Dakar Dem Dikk, ce qui exclut son usage comme ligne AFTU 45.

La ligne 26 AFTU reste elle aussi en conflit : l'index AFTU indique Parcelles Assainies — Poste Thiaroye, tandis que le résultat Moovit 26 consulté indique Dépôt Thiaroye — Terminus Parcelles Assainies. Le fait qu'un terminus soit proche ne suffit pas à valider l'identité.

Conséquence d'accélération : suspendre l'analyse des fréquences Moovit par numéro pour les lignes AFTU listées ci-dessus et consacrer la recherche aux itinéraires officiels AFTU (liens « Voir itinéraire » de l'index) ou à des fiches de corridor qui concordent exactement. Cela évite de perdre du temps à transcrire des tableaux inutilisables pour le réseau demandé.

Référence de l'index officiel AFTU (corridors lignes 1 à 91) : https://aftu-senegal.org/infos-pratiques/
Référence du résultat Moovit 45 (opérateur DDD) : https://moovitapp.com/index/fr/transport_en_commun-line-45-Dakar-5996-1618037-18051512-0
Référence du résultat Moovit 52 : https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0


## DDD 228 — avancée vérifiée sur la matrice du sens Yenne

La page « Yenne Prévu » est maintenant ouverte jusqu'aux lignes de fin du tableau. Elle fournit une matrice par arrêt pour le sens Terminus Rufisque → Toubab Dialaw : rangs 1 à 53, avec 33 départs en semaine, 43 le samedi et 35 le dimanche. Les horaires ne sont pas une simple cadence : les départs varient, notamment autour des plages de pointe. Les colonnes de semaine, samedi et dimanche sont bien présentes. Cette direction passe de « grille non récupérée » à « matrice consultable à transcrire ».

Page de la grille Yenne : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4730608-0
Page d'itinéraire Yenne (53 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-228-Dakar-5996-1618037-18051444-1

Le sens Toubab Dialaw → Terminus Rufisque reste limité à une liste de départs du terminus (semaine, samedi, dimanche), sans tableau par arrêt. Il ne faut donc pas activer les deux sens dans l'application pour le moment. La séquence du sens Rufisque → Yenne est établie sur 53 arrêts, mais le retour reste à compléter avec sa propre matrice.

Page des départs terminus Toubab Dialaw : https://moovitapp.com/index/fr/transport_en_commun-time-228-Dakar-5996-1618037-18051444-4256209-0

**Action accélérée suivante :** transcrire la matrice complète de 53 arrêts du sens Yenne dans une source versionnée, avec profils séparés semaine/samedi/dimanche et courses individuelles ; puis rechercher une vraie matrice par rang pour le sens Toubab Dialaw → Rufisque. Ne pas convertir la seule liste de départs du terminus en horaires intermédiaires.

## Nouveau candidat DDD 210 — deux matrices horaires disponibles, identité à rattacher au catalogue

Une recherche parallèle a trouvé deux pages horaires distinctes pour la ligne 210 de Dakar Dem Dikk :

- **Tivaouane Peul** : 54 arrêts, départ Gare Baux Maraîchers, matrice horaire par arrêt avec 31 départs en semaine et 27 le week-end ; service annoncé 05:25–21:55 en semaine et 05:35–21:37 le week-end.
- **Baux Maraîchers** : 51 arrêts, départ Arrêt De Bus, matrice horaire par arrêt avec 34 départs en semaine et 29 le week-end ; service annoncé 05:20–21:50 en semaine et 05:30–21:50 le week-end.

Les deux pages présentent des horaires individualisés par rang et des colonnes distinctes selon les jours. Il s'agit donc d'un candidat plus avancé que les lignes dont on ne possède qu'une amplitude ou une fréquence. Les nombres d'arrêts diffèrent entre les deux sens (54 contre 51) : ne pas inverser artificiellement la séquence et ne pas supposer une correspondance rang à rang.

Sources horaires :
- Tivaouane Peul : https://moovitapp.com/index/fr/transport_en_commun-time-210-Dakar-5996-1618037-18051469-4256259-0
- Baux Maraîchers : https://moovitapp.com/index/fr/transport_en_commun-time-210-Dakar-5996-1618037-18051469-4256258-0
- Fiche Tivaouane Peul (54 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-210-Dakar-5996-1618037-18051469-1
- Fiche Baux Maraîchers (51 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-210-Dakar-5996-1618037-18051469-0

**Statut : CANDIDAT À TRANSCRIRE / RATTACHEMENT À CONFIRMER.** La ligne 210 n'est pas présente dans le catalogue mobility-lines.json actuel de l'application. Avant intégration, vérifier que ce service DDD 210 est bien dans le périmètre commercial de Dakar Bus et récupérer les séquences ordonnées complètes des deux sens. La matrice seule ne suffit pas à construire les 54 et 51 points sans associer chaque ligne horaire au bon arrêt.


## Rectification après ouverture des pages complètes — DDD 210 et DDD 233

Cette section remplace toute formulation antérieure qui laissait entendre que les deux directions DDD 210 disposent déjà de matrices par arrêt complètes.

### DDD 233 — matrices consultables dans les deux sens

Les deux pages horaires ont maintenant été ouvertes sur leurs tableaux détaillés :
- **Gare Baux Maraîchers → Gare Palais** : matrice par arrêt de 41 colonnes, avec les horaires de semaine, samedi et dimanche.
- **Gare Palais → Gare Baux Maraîchers** : matrice par arrêt de 39 colonnes, avec les horaires de semaine, samedi et dimanche.

Les pages comprennent des courses individualisées. Les horaires ne doivent pas être reconstruits par cadence ou par simple décalage d'une première course. Les deux sens peuvent passer à la phase de transcription structurée, sous réserve d'un contrôle des 41/39 rangs avec les séquences correspondantes et d'un contrôle automatique des cellules manquantes/duplicatives.

Pages détaillées :
- Palais (41 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256293-0
- Baux Maraîchers (39 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256292-0

### DDD 210 — une seule matrice détaillée confirmée à ce stade

Rectification :
- **Arrêt De Bus → Gare Baux Maraîchers** (51 arrêts) : la page ouverte contient bien une matrice par rang et 34 départs en semaine. Les horaires du week-end sont à contrôler dans les sections complètes de la page avant transcription.
- **Gare Baux Maraîchers → Tivaouane Peul** (54 arrêts) : la page ouverte expose une liste de départs au terminus (31 départs en semaine et 27 le week-end), mais pas la matrice complète par rang dans la version accessible. La présence d'un extrait indexé avec quelques colonnes/arrêts ne suffit pas à valider les 54 rangs.

Pages détaillées :
- Tivaouane Peul : https://moovitapp.com/index/fr/transport_en_commun-time-210-Dakar-5996-1618037-18051469-4256259-0
- Baux Maraîchers : https://moovitapp.com/index/fr/transport_en_commun-time-210-Dakar-5996-1618037-18051469-4256258-0

Statuts opérationnels :
- DDD 233 : **TRANSCRIPTION BIDIRECTIONNELLE À FAIRE** (matrices consultables, séquences 41/39 à aligner).
- DDD 210 : **TRANSCRIPTION PARTIELLE SEULEMENT** (matrice 51 arrêts disponible ; sens 54 arrêts limité à la liste de départs terminus).
Aucun horaire n'est activé tant que la transcription, les validations de séquence et les tests de cohérence n'ont pas réussi.


## Accélération : piste prioritaire GTFS officiel CETUD

La page officielle « Système de données » du CETUD confirme l'existence de fichiers GTFS pour le réseau de transport collectif de Dakar. Le CETUD indique que ces fichiers contiennent notamment les arrêts, itinéraires, trajets, horaires et services. La page précise aussi que les données d'exploitation hors SAE pour DDD/AFTU proviennent de plateformes dédiées (CAPTRANS) et/ou d'enquêtes auprès des opérateurs.

- Page institutionnelle : https://cetud.sn/observatoire/systeme-de-donnees/
- Contact de l'Observatoire indiqué sur cette page : observatoire@cetud.sn
- Téléphone indiqué : +221 33 859 47 20


Complément d'identification : le guide officiel CETUD de mobilité JOJ 2026 répertorie explicitement la ligne **233 — Baux Maraîchers–Palais** dans le réseau DDD. Cela confirme le rattachement général du corridor 233 au réseau DDD ; cela ne valide pas à lui seul chaque arrêt ni chaque heure de la page Moovit.
Référence de contrôle : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf#page=23

**Action accélératrice :** obtenir auprès du CETUD la version GTFS exploitable et sa date de validité, puis filtrer directement les trips de la ligne 233, comparer les deux stop_sequences et extraire les heures d'arrivée/départ par rang. Cela peut remplacer une transcription manuelle de plusieurs centaines de cellules.

**Limite actuelle :** la page publique confirme l'existence du GTFS, mais ne fournit pas sur cette page de lien de téléchargement direct ni de version téléchargeable vérifiée. Le GTFS n'est donc pas considéré comme acquis ou intégré. Tant qu'un fichier n'est pas obtenu et validé, les pages horaires détaillées Moovit restent une preuve secondaire de transcription, et aucune donnée n'est activée par simple supposition.

La documentation API publique de Moovit confirme également l'existence d'API de consultation des arrêts et horaires statiques, mais leur authentification exige une clé API et une signature HMAC partagée. Cette API n'est pas un raccourci public utilisable sans identifiants autorisés ; ne pas tenter de contourner cette authentification.


## Vérification directe du bouton officiel « Je télécharge » — 9 décembre 2026

Le bouton « Télécharger les lignes et horaires » de la fiche DDD du CETUD a été suivi directement. **Il renvoie actuellement vers une image JPEG de la carte du réseau**, et non vers un fichier d'horaires, un ZIP GTFS ou un PDF de grilles. Il ne faut donc pas le présenter comme un téléchargement GTFS disponible.

- Page DDD CETUD : https://cetud.sn/reseaux-de-transport/ddd/
- Cible effective du bouton : https://cetud.sn/wp-content/uploads/2024/11/plan-lignes-ddd.jpeg
- La page « Système de données » confirme l'existence de fichiers GTFS, mais aucune URL de téléchargement direct n'a été trouvée dans la page consultée.

### Accélération concrète retenue
1. Utiliser immédiatement les deux pages horaires détaillées DDD 233, qui exposent les lignes de tableaux par arrêt dans leur contenu textuel consultable (41 rangs et 39 rangs).
2. Extraire les tableaux par lots de courses et conserver chaque cellule telle que publiée ; ne jamais déduire les courses suivantes par cadence.
3. Vérifier automatiquement, pour chaque course, le nombre de cellules égal au nombre de rangs, l'ordre chronologique, les heures manquantes et les répétitions d'arrêts.
4. Comparer les noms/rangs avec les séquences des deux pages itinéraires et le guide CETUD ; garder les arrêts génériques distincts tant que leur identité géographique n'est pas résolue.
5. Garder l'intégration désactivée tant que les deux directions et les jours de service ne passent pas les contrôles.

Cette passe confirme que l'accès public direct au GTFS reste le blocage externe. La transcription secondaire de la 233 peut toutefois avancer sans attendre ce fichier, à condition de préserver son statut de source secondaire et de contrôler toutes les cellules.

## Suite de recherche

1. Priorité DDD 233 : intégrer les deux séquences et les deux grilles par rang dans des fichiers directionnels distincts, puis valider automatiquement les tableaux avant activation.
2. Priorité DDD 228 : obtenir les grilles de départs par rang et par sens, puis contrôler le sens de chaque table avant d'activer le compte à rebours.
3. Priorité AFTU 26 : résoudre le conflit Poste Thiaroye / Guédiawaye / Dépôt Thiaroye avant toute intégration.
4. Poursuivre la recherche ligne par ligne sur AFTU 1, 37, 45, 50, 52, 56 et 69 ; aucun horaire ne doit être rattaché par numéro seul.
5. Traiter séparément les lignes 217 et 323 DDD déjà en revue documentaire, ainsi que l'AFTU 58 avec les 49 arrêts validés par l'utilisateur ; ne pas mélanger ces chantiers avec les sources secondaires contradictoires.
6. Conserver l'affichage existant des comptes à rebours et des arcs verts. Aucun changement visuel n'est nécessaire tant que les données ne sont pas validées.

## État de cette passe

- Inventaire des lignes sans liste dans les deux sens : relu.
- Trois candidats horaires détaillés examinés : AFTU 26, DDD 233 et DDD 228 ; une grille directionnelle AFTU 56 récupérée. Compléments : DDD 228 dispose d'une grille par arrêt dans le sens Yenne et seulement des départs d'origine dans le sens Rufisque ; AFTU 37 dispose de deux séquences et de fréquences, sans grille par rang ; AFTU 50 dispose de départs terminus dans les deux sens, sans matrice de passages intermédiaires ; AFTU 69 possède une grille par rang pour Tivaouane Peul et seulement les départs terminus pour Parcelles Assainies.
- Données voyageurs modifiées : non.
- Comptes à rebours ajoutés : non ; les matrices directionnelles complètes ne sont pas encore transcrites et testées.
- TER/BRT : inchangés.
