# Avancement des trois chantiers — 10 décembre 2026, 13:10 UTC

**Branche :** `research/accelerate-network-coverage-schedules-gps-2026-12-10`  
**Référence de code :** `16c4a7959dda354a816081228662d67c4906678f`  
**Statut :** recherche et staging uniquement. Aucun changement dans les données voyageurs.

## Règles non négociables

- Les horaires, séquences d'arrêts, tracés, directions, compte-à-rebours, couleurs et écrans existants restent intacts.
- Les nouveaux éléments sont des candidats isolés, avec source, date, licence, empreinte et rapport de validation.
- Aucun déploiement, aucune fusion et aucune publication automatique.
- Aucune sollicitation d'opérateur. Le document historique de demandes est archivé et marqué « NE PAS ENVOYER ».
- Aucune authentification, session privée, clé, protection technique ou restriction d'accès ne sera contournée.
- Une absence de données reste une absence ; aucun GPS simulé, horaire extrapolé ou arrêt inventé.

## Chantier 1 — couverture des lignes, variantes et arrêts

### Nouveau jeu ODbL de réseau Dakar

Source publique : `PythonMindset/dakar-bus-network` sur Hugging Face. Les fichiers ont été récupérés par GET anonyme le 10 décembre 2026 ; la carte de données annonce ODbL-1.0. Le commit exact doit être épinglé avant toute réutilisation durable.

| Élément | Résultat du snapshot |
|---|---:|
| Lignes publiées | 112 |
| Groupes de séquences | 112 |
| Occurrences d'arrêts ordonnées | 1 151 |
| Lignes avec une séquence | 112/112 |
| Ordres continus et uniques | 112/112 |
| Enregistrements d'arrêts géographiques | 560 |
| Coordonnées sénégalaises valides | 415 |
| Coordonnées de confiance « bonne » | 303 |
| Coordonnées estimées | 84 |
| Coordonnées douteuses | 28 |
| Coordonnées absentes | 145 |

Le rapprochement de noms/terminus avec l'inventaire actuel donne :
- 112 codes de ligne ayant au moins un candidat d'inventaire ;
- 92 correspondances de terminus directes et inverses, 5 directes, 15 limitées au code ;
- seulement 2 séquences ordonnées exactement identiques ;
- taux moyen de correspondance des noms d'arrêts : 59,9 %.

**Décision :** utile pour repérer les variantes et les noms manquants, mais pas pour remplacer une seule séquence. Le taux de correspondance exact des séquences est faible. Les 84 points estimés, 28 douteux et 145 absents sont exclus des rapprochements forts. Les obligations ODbL et l'attribution doivent être conservées si une base dérivée est un jour produite.

Un rapprochement spatial exploratoire entre les 303 points « bonne » et les arrêts ponctuels DDD ArcGIS trouve 53 noms avec au moins un point DDD dans un rayon de 100 m. Le rapport reproductible retient 2 candidats physiques forts (Marché Tilène et Hôtel de Ville), 2 zones ambiguës (UCAD et Palais 1) et 49 rapprochements à examiner manuellement. Cela reste une preuve de lieu physique, pas une preuve d'appartenance à une ligne ni d'identité d'arrêt : les points DDD sont dupliqués par ligne et plusieurs arrêts proches peuvent être distincts.

### Jeu 221 — TER et BRT

Snapshot public du jeu « Réseaux de transport » :
- 51 enregistrements de lignes/gares ;
- 8 colonnes ;
- couverture explicitement partielle ;
- 81,9 % des cellules renseignées ;
- sources mixtes, dont Wikipédia pour certains éléments ;
- licence de réutilisation non précisée.

**Décision :** conserver comme index de pistes seulement. Aucune donnée ne doit entrer dans l'application tant que la licence et chaque ligne ne sont pas validées.

### DDD — géométrie ArcGIS

Extraction publique read-only :
- 777 entités d'arrêts, dont 775 avec géométrie ;
- 25 entités d'itinéraires, dont 24 avec géométrie ;
- 718 points d'arrêt à 25 m ou moins d'une géométrie de route candidate ;
- 52 points à plus de 100 m de leur géométrie candidate ; 6 sans correspondance nommée exploitable.

Cas à garder en quarantaine :
- **Ligne 218 :** 103 lignes sources, 70 positions uniques, 33 positions dupliquées ; parmi ces positions dupliquées, 26 sont à plus de 100 m de la géométrie 218 et 7 sont proches à la fois des géométries 218 et 219. Le groupe 218 contient donc vraisemblablement un mélange de preuves, mais aucune réaffectation automatique vers 219 n'est autorisée.
- **Ligne 217 :** 29/30 points dans les 25 m, un point à 62,2 m ; candidat géométrique fort, sens et ordre à valider.
- **Ligne 228 :** 4 arrêts sources ; 3 à moins de 25 m de la géométrie candidate, 1 à 85,5 m.
- **Ligne 13 :** deux groupes de source distincts, 22 et 23 points ; ne pas les fusionner sans preuve de variante.
- Les lignes 4, 23, 18, 13, 121, 10, 1, 9, 8, 7, 6, 5, 232, 227, 2, 16B, 16A, 12 et 11 ont des proximités géométriques fortes dans le rapport, mais la géométrie seule ne certifie pas le service commercial actuel, le sens ou l'ordre.

**Prochaine validation :** comparer chaque candidat aux séquences publiées DDD et aux arrêts officiels, par nom, ordre et sens. Toute discordance reste isolée.

### État du chantier 1

Le nouveau jeu ODbL ajoute une piste de 112 lignes, tandis que l'ArcGIS DDD fournit des géométries utiles. Aucun de ces lots ne passe encore le seuil d'intégration automatique. Le prochain gain réel vient de la résolution des variantes et des séquences qui ont une correspondance terminus/nom suffisamment forte, pas d'un ajout massif non vérifié.

## Chantier 2 — horaires par arrêt

### AFTU 71

La page officielle AFTU du 13 juillet 2026 décrit le corridor **Terminus Keur Massar Extension – Station Keur Massar – Croisement Keur Massar – Petit Mbao – Fass Mbao – Poste Thiaroye – Bountou Pikine – Croisement Cambérène – Castors – HLM – Garage Guédiawaye – Bène Tally – Niary Tally – Grand Dakar – Rue 10 – Poste Fann – Université – Terminus Claudel**.

Le dépôt contient déjà deux séquences ordonnées (54 et 55 rangs). Les deux pages Moovit correspondantes affichent des matrices par arrêt en semaine :
- Terminus 71 → Bvard Canal 4 / Rue Fn-32 : 54 colonnes ;
- Rocade Bel Air / Route de Fann → Terminus 71 : 55 colonnes.

Les plages publiées sont respectivement 05:20–22:30 (semaine) et 05:30–22:30 (week-end), puis 05:25–22:25 (semaine) et 05:35–22:18 (week-end). Une des pages est datée du 7 décembre 2026. La page officielle confirme le corridor général, mais les libellés de terminus Moovit ne sont pas strictement identiques aux terminus officiels.

**Décision :** candidat prioritaire pour vérification de grilles en staging. Aucun horaire détaillé n'est recopié ni intégré ; les droits de réutilisation des matrices tierces ne sont pas établis. Le week-end reste un simple résumé de service, pas une grille par arrêt.

### AFTU 62

La page officielle AFTU du 7 juillet 2026 confirme le corridor **Arrêt Cherif (Rufisque) – Arafat – Marché Mardi – Poste Courant – Sonadis – Dangou – Fass Rufisque – HLM Rufisque – Dioutyba – Route Nationale 1 – Poste Thiaroye – Autoroute à péage – Cité des Eaux – HLM – Colobane – Fass – UCAD – Terminus Penc Mi (Gueule Tapée)**.

TransitRun expose une séquence tierce de 68 arrêts dans le sens inverse apparent (Gueule Tapée vers Rufisque), avec plusieurs repères compatibles, mais se termine par un libellé générique « Arrêt de Bus ». Le résumé horaire est 04:20–21:50 / 15 min en semaine et 04:40–22:10 / 25 min le week-end. Il s'agit d'un résumé de service, pas d'une grille horaire complète par arrêt.

**Décision :** bonne piste de correspondance de corridor pour un sens inversé, mais terminus final non identifié et aucune nouvelle grille par arrêt. Ne pas modifier le résumé déjà présent.

### AFTU 64

Le catalogue officiel AFTU liste « Guédiawaye – Rufisque ». La page officielle détaillée indexée sous « ligne 64 » décrit cependant un itinéraire Diamniadio – Bargny – Thiawlène – … – Terminus Notaire. TransitByCity décrit encore Espi – Arrêt de Bus. Les trois descriptions ne sont pas réconciliées.

**Décision :** quarantaine complète. Ne pas rattacher les résumés tiers ni les séquences à la ligne commerciale 64 avant résolution de l'identité de la ligne.

### AFTU 67

Le catalogue officiel AFTU donne **Ouakam – Thiawlène Rufisque**. Moovit publie deux services « Ouakam » et « Rufisque » avec départs Espi → Poste de Santé et École 6 → Espi. Ces libellés ne démontrent pas à eux seuls que les terminus et le parcours correspondent au corridor officiel. TransitByCity décrit également Espi → Poste de Santé.

**Décision :** garder les séquences et résumés déjà dans le dépôt en l'état, mais ne pas les étendre ni les relier à la ligne officielle 67 sur cette seule preuve. Les tableaux horaires par arrêt ne sont pas établis par la page consultée ; les départs publiés ne suffisent pas à créer des horaires intermédiaires.

### DDD 6 et 7

- DDD 6 : compléter uniquement les départs après les curseurs déjà enregistrés, dans les deux sens, en staging ; ne jamais écraser les profils existants. Les tableaux consultés sont semaine seulement.
- DDD 7 : les deux grilles semaine sont déjà transcrites dans le dépôt ; le vrai manque reste la grille week-end complète par arrêt.

### État du chantier 2

Aucune nouvelle cellule d'horaire n'a été ajoutée aux fichiers voyageurs. AFTU 71 est le candidat le plus intéressant pour une prochaine validation rang par rang, mais reste soumis à la vérification des droits de réutilisation. AFTU 62 n'apporte qu'un résumé de service dans un sens inversé. AFTU 64 et 67 restent bloquées par des conflits d'identité/corridor.

## Chantier 3 — GPS / SAE / AIS

### Résultat de CI

Le workflow du commit `16c4a7959dda354a816081228662d67c4906678f` est vert :
- `Public GPS and AIS source checks` : succès ;
- `Build, tests and dependency audit` : succès ;
- vérifications de la fonction d'ingestion GTFS et de la migration de base : succès ;
- audit OSM facultatif : succès avec diagnostic de source indisponible pour les relations 217/218/219/228.

Les tests de validation passent, mais les appels réseau réels ont été **ignorés** dans cette exécution parce qu'elle était déclenchée par `pull_request`. Ils ne s'exécutent que sur un push de cette branche. Il faut donc distinguer ce CI vert d'une nouvelle collecte live.

### Sources à rafraîchir au prochain push

- Open Waters AIS : snapshot de la zone de Dakar et profils publics candidats, avec identité, position, horodatage, fraîcheur et attribution.
- Mobility Database : catalogue public des flux sénégalais GTFS/GTFS-Realtime.
- VesselTrack et Voydar : profils/positions publiques documentées, sans clé ni session.
- VisiteGorée : inspection de la page publique et test de permission anonyme, sans télécharger les lignes GPS de personnes.

Les résultats antérieurs ont trouvé des navires AIS dans la zone de Dakar, mais pas de chaloupe de Gorée identifiée avec certitude. Les données AIS ne seront pas assimilées à un flux de position de bus. L'accès personnel Open Waters ne donne pas un droit de redistribution commerciale ; chaque source AIS garde ses propres conditions.

### Réseau terrestre

BRT et DDD disposent de systèmes internes de suivi opérationnel confirmés, mais aucun flux public anonyme et réutilisable de positions de véhicules n'a été confirmé. Les catalogues GTFS-RT publics consultés n'ont pas fourni de flux sénégalais de positions de véhicules.

### Critères pour déclarer un GPS exploitable

1. identité véhicule/navire indépendante et vérifiée ;
2. coordonnées valides et zone cohérente ;
3. horodatage de mesure et de réception, fraîcheur contrôlée ;
4. source et droits compatibles avec l'usage prévu ;
5. correspondance ligne, sens et course ;
6. progression cohérente sur le tracé et tests de fraîcheur/non-régression.

Aucun affichage « en direct » ne sera activé sur la base d'un point AIS quelconque, d'un horaire théorique ou d'une animation simulée.

## Résumé décisionnel

| Chantier | Avancée mesurée | Blocage restant | État production |
|---|---|---|---|
| Couverture | 112 séquences ODbL candidates ; 777 points DDD ArcGIS analysés ; croisements spatiaux/nominatifs quantifiés | Résoudre variantes, terminus, séquences et licences | Aucun changement |
| Horaires | AFTU 71 confirmé comme meilleur candidat de staging ; 62 corridor partiellement corroboré ; 64/67 en conflit | Extraction complète autorisée, séquences identiques et tests cellule par cellule | Aucun changement |
| GPS | Tests automatiques verts ; collecte réelle documentée dans les exécutions push antérieures | Nouvelle collecte push et flux autorisé, frais, associé à une course | Aucun changement |

**Prochaine exécution :** pousser cet addendum de recherche pour déclencher les collectes publiques GPS, puis archiver les nouveaux résultats et vérifier les étapes réseau réellement exécutées. Le PR 350 reste ouvert, en brouillon et non fusionné.


## Addendum de validation — 10 décembre 2026, 12:25 UTC

### Couverture — précisions officielles TER et BRT

**TER — deux pages officielles SENTER divergent.**
- La page « Gares et Haltes » énumère 10 haltes : Colobane, Hann, Dalifort, Baux Maraîchers, Pikine, Thiaroye, Yeumbeul, KMF, PNR et Bargny. Elle décrit aussi les gares de Dakar et Rufisque.
- La page « Schéma de la ligne » indique 13 gares et haltes entre Dakar et Diamniadio, mais cite Keur Massar à la place de Dalifort et ne cite pas KMF sous ce nom.
- La page SENTER « Phase II » décrit le prolongement Diamniadio–AIBD comme deuxième phase. AIBD ne doit donc pas être compté dans les 13 points de la phase 1.
- Le référentiel actuel du dépôt contient 13 points phase 1 et AIBD en quatorzième point. Il reprend Dalifort et KMF, en cohérence avec la page « Gares et Haltes », mais la divergence officielle avec « Schéma de la ligne » doit rester signalée.
- Le jeu 221 de 51 lignes reproduit la liste du « Schéma de la ligne » (Keur Massar, sans Dalifort) et n'est pas une source indépendante. Sa licence est non précisée.

**Décision TER :** aucune gare/halte existante n'est déplacée, renommée ou supprimée. Les deux listes SENTER sont conservées comme variantes de source à arbitrer ; AIBD reste identifié phase 2 dans l'audit.

**BRT — les services sont distincts et le sous-ensemble codé est celui de B3.**
- SunuBRT indique B1 à 23 stations à terme, mais sa page de service actuelle indique 21 stations desservies. La fréquence B1 publiée est 6 min du lundi au samedi, 10 min le dimanche/jour férié de 6h à 11h, puis 7 min de 11h à 21h.
- SunuBRT décrit B2 comme semi-express sur 7 stations, du lundi au samedi, 6h–21h, avec 6 min de fréquence.
- SunuBRT décrit B3 comme un autre semi-express de 7 stations, sans Grand Médine, en semaine aux heures de pointe.
- La présentation CETUD/ITDP d'octobre 2025 fournit la liste de stations par ligne. Le sous-ensemble actuellement encodé dans `expressStopIds` correspond à B3 : Petersen, Place de la Nation, Khar Yalla, Croisement 22, Parcelles, Gueule Tapée, Préfecture de Guédiawaye.
- Le sous-ensemble B2 de 7 stations indiqué par le schéma CETUD est : Petersen/Papa Gueye Fall, Place de la Nation, Grand Dakar, Sacré Cœur, Grand Médine, Dalal Jam, Préfecture de Guédiawaye.

**Décision BRT :** aucun identifiant ni écran n'est modifié dans ce chantier. Le dépôt possède bien le corridor B1 à 23 stations, mais son sous-ensemble express actuel est B3 et ne doit pas être présenté comme B2. Le B2 est conservé comme candidat de correction distinct à valider avant toute modification.

### Horaires — état exact des grilles par arrêt

- AFTU 71 : le fichier `aftu-71-directions.json` contient 54 et 55 rangs, et des résumés de service. Aucun fichier `weekly-cells/aftu-71-*.json` n'existe. Les tableaux par arrêt visibles chez Moovit ne sont donc pas intégrés dans le panneau voyageur ; la licence de réutilisation n'est pas confirmée.
- AFTU 62 : le fichier directionnel contient 72 et 68 rangs, mais aucun fichier hebdomadaire par arrêt n'existe. Le résumé tiers 15 min semaine / 25 min week-end ne remplace pas une grille de passages.
- AFTU 64 et 67 restent en quarantaine à cause des conflits de terminus/corridor décrits dans le présent audit.
- DDD 6 et 7 gardent leurs données semaine existantes ; les grilles week-end par arrêt restent manquantes.

Aucune cellule de grille horaire n'a été ajoutée au référentiel voyageur.

### GPS/AIS — collecte push réelle et contrôles de page

Exécution push `48543882203`, commit `1c7f2e387a1edf14dbdf42b55cf88d44ed5c0df8` :
- job `Public GPS and AIS source checks` : succès ;
- job de tests/build et smoke Chromium : succès ;
- migrations et fonction d'ingestion GTFS privées : succès ;
- inspection du suivi public Gorée dans Chromium, géolocalisation refusée, aucun bouton GPS activé.

**Open Waters AIS** (snapshot 2026-12-10 12:16 UTC) :
- 76 entités AIS dans la boîte Dakar/Gorée ;
- quatre entités de type AIS 60–69, mais aucune position utilisable pour la ligne Gorée ;
- `IB ATLANTIC III`, MMSI 341926001, destination AIS Lomé, position fraîche : pas une navette Gorée ;
- `PELICAN PRIDE`, MMSI 572741220, destination AIS Dakar–Sangomar, position fraîche ; les fiches navire l'identifient comme PSV/service pétrolier, pas comme ferry public Gorée ;
- `AGUENE`, MMSI 663096000, identifié COSAMA/Dakar–Ziguinchor, dernière position environ 38 minutes avant le contrôle : trop ancienne pour le seuil de 15 minutes et mauvais itinéraire ;
- `ALINE SITOE DIATTA`, MMSI 663036000, Dakar–Ziguinchor, dernière position environ 88 minutes avant le contrôle ;
- `B. JOSEPH NDIAYE`, MMSI candidat 663334000 : profil 404.
- La position AIS brute n'est pas conservée dans le rapport. La provenance AISHub et l'absence de licence de redistribution sont enregistrées ; aucune position ne va dans l'application.

**VesselTrack** :
- flux global déclaré actif ;
- carte de la boîte de Dakar : zéro navire ;
- recherche « GOREE » : zéro résultat ;
- recherche exacte « COUMBA CASTEL » et « B. JOSEPH NDIAYE » : zéro correspondance ;
- recherche « BEER » : 19 résultats homonymes sans identité exacte ;
- le filtre destination=Dakar a retourné un faux positif géographique (BERRIZ SAN FRANCISCO vers 28,15°N / 15,42°W), hors Sénégal. Ce résultat est exclu.

**VisiteGorée / gaalgoree.sn** :
- page publique `/live` HTTP 200 ;
- table `positions_gps` lisible en anonyme mais vide (0 ligne) ;
- les requêtes de page vers `positions_gps` et `departs` ont retourné 0 ligne dans ce rendu ;
- l'écran montre 0 position, sans erreur console ni requête échouée ; aucune géolocalisation du navigateur n'a été autorisée.
- Le contrôle HEAD antérieur comptait 158 lignes dans la table `departs`, mais aucune de ces lignes n'est une position GPS.

**Mobility Database** :
- CSV public téléchargé anonymement : 8 137 lignes de catalogue ;
- aucun flux sénégalais GTFS-Realtime avec entités de position véhicule ;
- l'ancienne recherche ne classait que le temps réel ; l'audit suivant étend le parseur aux flux GTFS statiques, sans les télécharger avant contrôle de licence.

**BRT / DDD** :
- les systèmes SAEIV internes BRT (NAVINEO) et DDD (centre de contrôle DDD) sont documentés ;
- les conditions d'utilisation SunuBRT indiquent Navitia pour le calculateur d'itinéraires, mais ne publient pas d'API anonyme de positions de véhicules ;
- aucune source publique consultée ne fournit encore un flux de positions GPS de bus ou de trains réutilisable.

**Conclusion GPS :** aucune position fraîche, identifiée et autorisée n'est disponible pour les chaloupes de Gorée, les bus BRT/DDD/AFTU/TATA ou les trains TER. Les navires AIS proches ne sont pas assimilés à la flotte Gorée.

### Tests et intégrité

- 6 tests dédiés du rapprochement géospatial HF/ArcGIS : succès.
- Les tests GPS/AIS valident fraîcheur, coordonnées, identité et exclusion des navires hors itinéraire.
- Smoke Chromium : succès sur 70 choix de référence, couches cartographiques, arrêts et panneaux.
- Contrôles de page Gorée : succès, sans partage de géolocalisation.
- Aucun changement des horaires, arrêts, tracés, compte-à-rebours, couleurs ou interface voyageur.
- PR 350 reste brouillon, ouverte et non fusionnée.
