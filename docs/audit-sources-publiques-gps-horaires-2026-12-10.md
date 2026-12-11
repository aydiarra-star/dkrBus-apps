# Inventaire des sources publiques de données — Dakar Bus

**Date de recherche :** 10 décembre 2026  
**Périmètre :** récupération exclusivement depuis les sites, services cartographiques, catalogues et applications publiquement documentés.  
**Règle impérative :** aucune demande, aucun courriel, aucun appel ni sollicitation d'un opérateur. Ne pas demander à l'utilisateur de contacter qui que ce soit.

## Résultat exécutif

La recherche confirme plusieurs sources publiques exploitables pour les données statiques de réseau et les informations voyageurs. Elle n'a pas encore confirmé de flux public, anonyme et réutilisable de positions GPS de véhicules pour les réseaux terrestres de Dakar.

Les découvertes les plus concrètes :
- Des FeatureServer ArcGIS publics publiés sur le domaine Esri Sénégal décrivent des couches d'arrêts et d'itinéraires Dakar Dem Dikk, y compris des lignes de banlieue et interurbaines.
- Les sites et applications officiels SunuBRT, Dem Dikk, CETUD Mobilités et TER INFOS publient des cartes, horaires, informations voyageurs et alertes ; leurs descriptions ne prouvent pas à elles seules la disponibilité d'un flux de positions GPS de véhicules.
- VisiteGorée annonce un suivi en direct de la chaloupe, mais la page de suivi dédiée n'a pas pu être inspectée par le lecteur web. Le suivi doit donc rester un candidat non validé.
- Des services AIS publics couvrent les navires à Dakar, mais l'identification des chaloupes de la liaison Dakar–Gorée et leur couverture AIS n'ont pas été établies.
- Les sites tiers Dakar Transit affichent « 0 bus en direct » sur la page inspectée. D'autres pages marketing annoncent le GPS live sans fournir de preuve publique vérifiable du flux ni de sa provenance. Ces annonces ne sont pas une source de positions.

## 1. Sources géographiques publiques — DDD

### DDD urbain
Service ArcGIS REST public :
- `https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Dem_dikk_mise_a_jour/FeatureServer`
- Couches annoncées : `Arrets_Ligne_Dakar_Dem_Dikk` (0) et `Itinéraire_lignes_Dakar_Dem_Dikk` (1).
- Format de requête annoncé : JSON ; géométrie projetée EPSG:32628 ; maximum 1 000 enregistrements par réponse.
- Description du service : itinéraires des bus Dakar Dem Dikk.

### DDD banlieue
Service ArcGIS REST public :
- `https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Itin%C3%A9raire_ligne_de_Banlieue_Dakar_Dem_Dikk/FeatureServer`
- Les couches indexées comprennent notamment les itinéraires 227, 219, 218, 217, 2, 16A, 16B, 232, 5, 11 et 228.
- Format JSON annoncé ; géométrie Web Mercator (EPSG:3857).

### DDD interurbain
Service ArcGIS REST public :
- `https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Ligne_inter_urbain/FeatureServer`
- Couches indexées : points d'arrêts et itinéraires de plusieurs lignes DDD (notamment 1, 4, 6, 7, 8, 9, 10, 13, 18, 20, 23 et 121).
- La couche 0 est documentée comme une couche de points d'arrêt avec champ `Nom_Arret`, des champs d'itinéraire/ligne et une géométrie ponctuelle.

**Traitement autorisé à préparer :** extraction read-only en JSON/GeoJSON, conservation de la réponse brute, date d'extraction, identifiants d'objets, géométrie et attributs ; comparaison avec les séquences DDD existantes par nom, distance, sens et ordre. Les géométries restent des candidates tant que le sens et l'ordre des arrêts ne sont pas établis. Ne pas remplacer les tracés déjà intégrés.

**Extraction effectivement réalisée :** le workflow GitHub Actions en lecture seule a interrogé les couches publiques et archivé les réponses JSON et GeoJSON dans l'artefact `ddd-arcgis-2024-source-extract` du run 48527094130. Résultat :
- 777/777 entités d'arrêts récupérées ; 775 ont une géométrie, 2 n'en ont pas.
- 25/25 entités d'itinéraire récupérées ; 24 ont une géométrie, 1 n'en a pas.
- Le dernier changement des données d'arrêts est daté du 24 septembre 2024 ; celui des géométries d'itinéraire du 11 janvier 2019.
- Le rapprochement géométrique strict a retenu 18 groupes et 593 arrêts candidats ; 6 groupes ont été exclus pour ambiguïté ou défaut géométrique.
- Comparaison de noms et d'ordre avec les séquences officielles : 14/18 compatibles avec un ordre avant, 4 non résolues. **Aucune direction commerciale n'est certifiée.**
- Les 593 candidats sont triés le long des géométries ArcGIS ; cela ne prouve ni le sens d'exploitation ni la validité actuelle.

L'artefact complet (réponses brutes, GeoJSON, métadonnées, séquences candidates, cross-check officiel et rapports de distance) est disponible dans le run GitHub Actions, sous le nom `ddd-arcgis-2024-source-extract`, avec les autres artefacts d'audit associés. Il a aussi été regroupé en archive de travail pour inspection.

### TER — couche cartographique candidate
Le répertoire public ArcGIS Esri Sénégal indexe également un service nommé `Itinéraire_TER`. Son existence est confirmée dans l'index du répertoire, mais les couches et attributs de ce service n'ont pas encore été inspectés. Statut : **candidat à qualifier**, pas encore une source de gares ou de géométrie validée.

### BRT — couche cartographique candidate
Le répertoire ArcGIS indexe `Dakar_BRT_(projet)` et une vue `Dakar_BRT_(projet)_1`. Le résultat de recherche consultable ne donne pas encore les couches détaillées. Statut : **candidat de projet**, à distinguer du tracé BRT actuellement validé dans l'application.

### Résultat de l'extraction DDD — statut de publication
Les 593 arrêts candidats et les 18 géométries candidates restent dans un lot de recherche séparé. Les 14 comparaisons compatibles ne sont pas des validations de direction : les séquences commerciales et horaires existants ne sont pas modifiés, et aucune nouvelle séquence n'est injectée dans l'application. Les six groupes exclus restent en revue.

## 2. BRT, TER et informations voyageurs officielles

### SunuBRT
- Site officiel : `https://www.sunubrt.sn/cartes-et-itineraires/carte-interactive/`
- La page officielle confirme l'existence d'une carte interactive et d'un calculateur d'itinéraire.
- Le guide officiel annonce la diffusion d'informations voyageurs en temps réel sur le site et l'application.
- Aucune position de bus, identifiant de véhicule ni URL de flux public n'a été vérifié dans les pages accessibles.

### Dakar Dem Dikk
- Page officielle de l'application : `https://demdikk.sn/v2appmobile/`
- Confirme une carte interactive des lignes et arrêts urbains, des informations voyageurs et annonces en temps réel, et la géolocalisation des arrêts proches.
- La fiche Google Play confirme des alertes de perturbation et de l'information voyageurs en temps réel.
- Cela ne prouve pas un suivi GPS public des bus.

### CETUD Mobilités
- Fiche officielle : application du CETUD, lignes, arrêts, horaires, itinéraires multimodaux et notifications sur les lignes/arrêts suivis.
- La consultation du réseau et le calcul d'itinéraires sont annoncés sans compte sur iOS ; la fiche Android décrit AFTU, DDD, BRT, TER et taxi agréé.
- Aucun flux public GTFS-RT/SIRI ou endpoint de positions de véhicules n'est documenté dans les fiches consultées.

### TER INFOS
- Fiches officielles App Store / Google Play de SENTER.
- Confirment l'information trafic en temps réel, notifications ponctuelles, actualités et informations des gares, calcul d'itinéraire et prochains départs.
- Aucune position GPS de train exposée dans une API publique n'a été confirmée.

## 3. Données de référence ouvertes et catalogues

### CETUD
Le CETUD décrit publiquement :
- les systèmes SAE comme sources de suivi opérationnel en temps réel ;
- les données d'exploitation hors SAE pour AFTU/DDD comme provenant notamment de plateformes dédiées (CAPTRANS) et/ou d'enquêtes ;
- les fichiers GTFS comme support des lignes, arrêts, horaires, itinéraires et services, avec une intention d'ouverture des données.

Cette description établit l'existence de systèmes et de catégories de données, pas un droit d'accès à leurs flux privés. Aucun accès CAPTRANS non public ne doit être tenté.

### Jeu de données géographiques tiers
Le catalogue 221 expose des exports CSV/JSON/Parquet de gares TER et lignes BRT, mais annonce une couverture partielle, une licence non précisée et des sources mixtes. Utilisation uniquement comme piste de comparaison, jamais comme source de référence ou donnée de production sans vérification de chaque enregistrement et des droits.

## 4. Maritime Dakar–Gorée

### Sources officielles
- Port Autonome de Dakar : page officielle Dakar–Gorée avec horaires par sens et jours. C'est une grille de rotations, pas un flux GPS.
- `https://gaalgoree.sn/` annonce explicitement « suivre la chaloupe Dakar ⇄ Gorée en temps réel » et propose un lien de suivi en direct vers `https://gaalgoree.sn/live`.
- La route `/live` n'a pas pu être ouverte par le lecteur web. Aucune coordonnée, horodatage, MMSI ou preuve de rafraîchissement n'a été observée. Statut : **candidat à vérifier, non validé**.
- `https://dakargoree.sn/nos-trajets` décrit les lignes et départs disponibles ; les « horaires en temps réel » de recherche de traversées ne doivent pas être interprétés comme une position GPS.

### AIS public
Des cartes AIS publiques recensent les navires et positions reçues à Dakar. Il reste à identifier formellement les chaloupes de la liaison, vérifier leurs MMSI, la réception locale, la fréquence d'actualisation et les conditions de réutilisation. Une position AIS d'un navire quelconque dans le port ne doit jamais être assimilée à une chaloupe Dakar–Gorée.

### Résultat de collecte AIS publique exécutée le 10 décembre 2026 à 11:21 UTC
L'exécution GitHub Actions `48534479152` a interrogé les endpoints publics VesselTrack (HTTP 200) et Voydar (HTTP 404 sur les deux profils testés). Les réponses JSON complètes sont conservées dans l'artefact `public-gps-ais-evidence`.
- État du collecteur VesselTrack : `live`, dernière position mondiale reçue à 11:20 UTC environ. Le flux mondial était donc actif.
- Carte VesselTrack dans la boîte géographique de Dakar : **0 navire**.
- Filtre de destination « Dakar » : 1 navire retourné, BERRIZ SAN FRANCISCO, position 28.14645 N / -15.42410 W (îles Canaries), donc pas une position dans la liaison Dakar–Gorée.
- Recherche des chaloupes : aucun résultat pour COUMBA CASTEL, IMO 9099121, B. JOSEPH NDIAYE ou MMSI 663334000. La recherche « BEER » retourne des navires sans correspondance exacte avec la chaloupe.
- Recherche « Dakar » : DJILOR (MMSI 663191000) est un cargo sénégalais dont la dernière position enregistrée le 7 décembre était près de Praia, au Cap-Vert ; COSAMA le classe dans sa flotte de fret, pas parmi les navires de transport passagers. Il ne doit pas être associé à la navette Gorée.
- La fiche publique de B. JOSEPH NDIAYE (MMSI indiqué 663334000) rapporte une dernière position du 4 novembre 2026 près de Dakar. Cette position a plus d'un mois au relevé du 10 décembre ; elle n'est pas exploitable comme GPS en direct. La fiche comporte une incohérence entre le champ IMO/MMSI.
- La fiche de COUMBA CASTEL (IMO 9099121) n'a pas été retrouvée sur les profils Voydar consultés ; aucun signal actuel n'est démontré.
- Conclusion : **0 position AIS fraîche et vérifiée pour les chaloupes**, malgré un flux mondial actif. Cela suggère une absence de réception AIS publique des chaloupes, une absence d'équipement AIS, ou une identité différente — sans permettre de choisir entre ces hypothèses.

### Sources publiques de contrôle opérationnel — résultats et limites
- Le site officiel de Dakar Dem Dikk indique que son CCO inauguré le 6 juillet 2026 permet de voir la position exacte des bus en temps réel. Le site public de l'application décrit une carte de lignes/arrêts, des annonces et la géolocalisation des arrêts proches, pas une carte publique de positions véhicules : https://demdikk.sn/dakar-dem-dikk-inaugure-son-centre-de-controle-operationnel/ et https://demdikk.sn/v2appmobile/
- Le FeatureServer ArcGIS DDD public ne contient que les couches d'arrêts et d'itinéraires ; ce n'est pas un flux de positions.
- Le site public CAPTRANS présente le centre d'appui et ses missions, mais ne publie ni endpoint GPS ni tableau public de véhicules : https://captrans.sn/index.php/captrans/ et https://captrans.sn/index.php/aftu/
- Le CETUD indique que les données d'exploitation des réseaux classiques AFTU/DDD proviennent de CAPTRANS et/ou d'enquêtes ; il ne publie pas d'URL de flux de positions dans cette page : https://cetud.sn/observatoire/systeme-de-donnees/
- Le BRT dispose d'un suivi GPS opérationnel NAVINEO au PCC, mais aucune API publique ou carte publique de véhicules n'a été identifiée dans les sources examinées : https://systrans.com/fr/le-saeiv-navineo-de-systrans-au-coeur-du-pilotage-du-brt-de-dakar/
- L'application TER INFOS annonce l'information trafic en temps réel, les alertes, horaires et informations de gare, sans annoncer le suivi de position GPS des rames : https://play.google.com/store/apps/details?id=sn.seter.terdakar
- L'application officielle CETUD Mobilités décrit les lignes, horaires, itinéraires et géolocalisation de l'usager ; elle ne revendique pas un suivi GPS public des véhicules : https://apps.apple.com/fr/app/cetud-mobilit%C3%A9s/id6814449080
- E-TAKHAWAL-MaaS annonce une future agrégation de données dynamiques et une architecture IoT, mais affiche un prototype TRL 5–6 et une expérimentation par phases ; aucun flux de production public n'est démontré : https://www.etakhawal.com/
- Conclusion réseaux terrestres : GPS opérationnel confirmé pour BRT et DDD, données SAE centralisées/privées ; aucun flux public de positions bus ou TER n'a été confirmé. Pour AFTU, CAPTRANS est le système de centralisation documenté, sans flux public GPS démontré. Pour TATA, aucun flux public GPS vérifié n'a été identifié.

### VesselTrack — API AIS publique documentée, interrogation ciblée ajoutée au CI
La documentation VesselTrack publiée en novembre 2026 décrit deux points d'accès anonymes : recherche par nom/MMSI/IMO et carte des positions AIS, avec filtre géographique. Les réponses sont publiques, mises en cache et limitées en fréquence ; un statut global de flux indique si la collecte est fraîche ou en retard.
- Documentation API : https://www.vesseltrack.net/api-docs
- Présentation des données : https://www.vesseltrack.net/about
- Conditions : https://www.vesseltrack.net/terms
- Origine annoncée : messages AIS relayés par AISstream.io depuis des récepteurs terrestres. La couverture dépend donc des récepteurs côtiers et les petites embarcations sans AIS ne sont pas visibles.
- Les conditions interdisent l'usage pour la navigation, la sécurité critique, les urgences ou la conformité réglementaire. Les données ne sont donc qu'un indice informatif et ne peuvent pas servir à un affichage de sécurité.
- Un script CI effectue un nombre limité de requêtes publiques : état du flux, carte dans une petite boîte autour de Dakar, et recherches ciblées « COUMBA CASTEL », « BEER » et « BOUBACAR JOSEPH NDIAYE ». Il respecte les réponses 429 et n'utilise ni compte, ni cookie, ni clé, ni endpoint privé.
- Critère strict : aucune position n'est qualifiée de fraîche pour une chaloupe si l'identité exacte, le MMSI, les coordonnées valides et l'horodatage propre au navire (moins de 15 minutes) ne sont pas tous présents. Un flux global marqué « fresh » ne suffit pas à valider un navire individuel.
- Les réponses brutes sont conservées comme pièces d'audit CI uniquement. Aucune donnée n'est automatiquement publiée dans Dakar Bus. L'identité d'un navire par son nom AIS ne prouve pas qu'il assure la rotation Dakar–Gorée.

### Autres cartes AIS publiques testées
- AIS-catcher expose une page publique du port de Dakar avec navires, type, vitesse et dernière réception AIS (« vu il y a quelques minutes ») : https://www.aiscatcher.org/port/SNDKR. Les premières entrées observées sont principalement des remorqueurs, cargos, pétroliers et navires de pêche ; aucune chaloupe Dakar–Gorée n'a été identifiée dans l'aperçu. Le service précise que ses observations proviennent de récepteurs communautaires, donc l'absence d'un navire n'est pas une preuve d'absence de signal.
- Voydar publie aussi une page du port et précise que la couverture dépend de la réception AIS locale : https://www.voydar.com/port/sndkr-dakar. Son relevé du 9 décembre 2026 à 23:06 UTC affichait zéro navire détecté dans le port au cours des trois derniers jours, ce qui diverge de l'activité affichée par AIS-catcher. Ces écarts montrent qu'une seule carte communautaire ne suffit pas à valider un état de flotte.
- Wingo Marine expose un annuaire public de navires sous pavillon sénégalais et une page de port Dakar avec dernière réception et arrivées attendues : https://wingo-marine.com/fr/ships/flag/sn et https://wingo-marine.com/port/dakar-20714. L'annuaire est consultable sans compte, mais l'API complète et les fonctions de flotte nécessitent une clé/compte. Seules les pages publiques consultables sont retenues ; aucune clé ni authentification ne sera contournée.

### Vérification d'identité des chaloupes et évolution de la flotte
- La mairie de Gorée a confirmé en octobre 2025 que les chaloupes alors discutées pour la desserte comprenaient Coumba Castel, Beer et Boubacar Joseph Ndiaye : https://www.iledegoree.sn/visite-du-commandant-boucar-faye-nouvel-administrateur-de-la-liaison-maritime-dakar-goree-lmdg-a-la-mairie-de-goreee/
- Une publication du 17 juillet 2025 rapporte que l'ANAM prévoyait l'acquisition de deux navires et la reconversion de Coumba Castel et Beer au transport de marchandises, avec livraison du projet annoncée pour fin 2027 : https://lesoleil.sn/actualites/economie/lanam-lance-un-projet-de-modernisation-de-la-liaison-maritime-dakar-goree/
- Une fiche AIS publique de B. JOSEPH NDIAYE affiche un dernier signal ancien (4 novembre 2026) et « No recent signal » ; elle comporte en outre une incohérence entre l'identifiant affiché dans l'URL comme MMSI et le champ IMO dans sa fiche. C'est un candidat à investiguer, pas un identifiant AIS validé : https://www.marineradar.com/vessel/mmsi-663334000/b-joseph-ndiaye
- Les fiches AIS consultées pour COUMBA CASTEL (IMO 9099121) affichent MMSI « 1 », valeur manifestement non exploitable, et aucune position récente horodatée sur la page inspectée.
- Conclusion : l'identité des navires réellement affectés aux rotations en décembre 2026 doit être recoupée avec les observations AIS récentes avant d'associer une position à la ligne. Les noms historiques seuls ne suffisent pas.


## 4 bis. Résultats des extractions publiques du 10 décembre

### Catalogue 221 — téléchargement et contrôle croisé
Le runner public a téléchargé les deux exports CSV et JSON du catalogue 221 (HTTP 200), puis archivé le CSV et son checksum. Le CSV contient 51 lignes :
- 14 lignes TER (1 ligne de réseau et 13 gares) ;
- 5 lignes BRT (3 lignes B1/B2/B3 et 2 stations) ;
- 10 lignes urbaines DDD et 21 lignes interurbaines DDD ;
- 1 entrée AIBD séparée.

La page du jeu indique une licence non précisée, une couverture partielle, et des références Wikipédia pour certaines lignes/stations. Le jeu reste donc un indice de comparaison, pas une base publiable.

Contrôle TER : le jeu 221 répertorie 13 gares, mais deux noms ne correspondent pas à la liste des 13 gares en service publiée par SENTER : il contient Keur Massar et Mbao là où la liste SENTER présente Dalifort et Keur Mbaye Fall. Les 13 gares opérationnelles ne sont donc pas validées par simple comptage. Le projet AIBD reste une entrée distincte et ne doit pas être ajouté aux gares en service.

Contrôle BRT : les trois lignes B1/B2/B3 sont annoncées, mais seulement deux stations figurent dans le fichier ; la provenance de B3 et d'une station est Wikipédia. Ce n'est pas suffisant pour remplacer ni compléter le référentiel BRT à 23 stations.

### Dakar Bus Network — téléchargement et contrôle structurel
Les quatre CSV publics de `PythonMindset/dakar-bus-network` ont été téléchargés séparément sous licence déclarée ODbL-1.0 :
- `lignes_dakar.csv` : 112 lignes (40 DDD, 72 regroupées sous Tata/AFTU) ;
- `itineraires_dakar.csv` : 1 151 occurrences d'arrêts ;
- `arrets_geo.csv` : 560 noms d'arrêts ;
- `lieux_geo.csv` : 293 repères géographiques.

Le contrôle manuel de la copie archivée trouve 112 séquences de ligne, 2 à 35 rangs par séquence, aucun doublon de rang et des rangs continus de 1 à n. Dans `arrets_geo.csv`, 415 coordonnées sont valides dans l'emprise du Sénégal et 145 sont absentes ; aucune coordonnée non vide n'est hors de l'emprise testée. Les niveaux de confiance sont 303 « bonne », 84 « estimée », 28 « douteuse » et 145 « introuvable ».

Les 145 valeurs vides sont des coordonnées manquantes, pas des coordonnées géographiques erronées. Les séquences restent des candidats ODbL : elles doivent être rapprochées ligne par ligne et arrêt par arrêt avec l'inventaire local avant toute utilisation. Les fichiers ne contiennent ni horaires par arrêt ni GPS de véhicules.

### GPS AIS — résultat du premier test automatisé
Le runner a interrogé une seule fois l'API publique AIS sans clé autour du port de Dakar (rayon de 30 km). Le fournisseur a répondu HTTP 429 « Too many requests » ; aucune position n'a été récupérée. Le script archive désormais le statut, les en-têtes de quota et l'éventuel `Retry-After`, sans relance automatique.

Un résultat 429 est un échec d'accès temporaire, pas une absence de navires. Il faut attendre le délai indiqué avant une nouvelle tentative et ne pas multiplier les requêtes.

### Chaloupes Dakar–Gorée — identité et réception AIS
La documentation publique confirme plusieurs noms de chaloupes (Coumba Castel, Beer, Boubacar Joseph Ndiaye, et selon les périodes d'autres navires). La fiche publique de Coumba Castel (IMO 9099121) indique explicitement qu'aucune donnée de position AIS n'est disponible sur la fiche consultée. Aucun MMSI exploitable n'a été confirmé pour les chaloupes de la liaison. Une position de navire dans le port ne doit donc pas être attribuée à la ligne Dakar–Gorée.

Le suivi VisiteGorée (`/live`) reste une piste annoncée par son site, mais sa page de suivi n'a pas encore livré un flux public vérifiable. Elle ne doit pas alimenter le panneau maritime avant validation d'une position, d'un identifiant de navire et d'un horodatage récent.

## 4 ter. Qualification supplémentaire des systèmes GPS opérationnels

### BRT — preuve de GPS opérationnel, pas de flux public
L'éditeur Systrans décrit explicitement le SAEIV NAVINEO utilisé au Poste de Commande Centralisé de Dakar Mobilité : le système assure la géolocalisation GPS en temps réel de chaque bus BRT et sert à la régulation opérationnelle.
- Source éditeur : https://systrans.com/fr/le-saeiv-navineo-de-systrans-au-coeur-du-pilotage-du-brt-de-dakar/
- Conclusion : **l'existence d'un système GPS BRT est confirmée** ; en revanche, aucune URL de flux public, API anonyme, export GTFS-RT/SIRI ou carte publique de positions véhicules n'a été identifiée dans les ressources consultées.
- Statut : GPS opérationnel côté PCC confirmé ; accès public réutilisable non confirmé. Ne pas tenter d'extraire des sessions ou secrets du SAEIV.

### CETUD, ArcGIS DDD et E-TAKHAWAL — distinction entre SAE, données réseau et projet
- La page officielle CETUD « Système de données » confirme que les SAE produisent des données opérationnelles en temps réel, mais distingue les réseaux classiques AFTU/DDD (plateformes CAPTRANS et/ou enquêtes) des fichiers GTFS destinés aux horaires, arrêts, itinéraires et services : https://cetud.sn/observatoire/systeme-de-donnees/
- Le FeatureServer public ArcGIS « Dem_dikk_mise_a_jour » ne publie que deux couches identifiées : arrêts de lignes et itinéraires de lignes. Il s'agit de géométrie réseau, pas de positions GPS de véhicules : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Dem_dikk_mise_a_jour/FeatureServer
- Le second FeatureServer public des lignes de banlieue expose également des couches d'itinéraires statiques, pas de points véhicules : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Itin%C3%A9raire_ligne_de_Banlieue_Dakar_Dem_Dikk/FeatureServer
- E-TAKHAWAL-MaaS décrit un projet d'agrégation de données statiques et dynamiques GTFS/NeTEx et une architecture IoT pour Dakar. Son site annonce un prototype TRL 5–6 et un déroulement en phases jusqu'à l'expérimentation pilote ; aucune API publique de positions véhicules ni preuve de déploiement opérationnel n'a été trouvée : https://www.etakhawal.com/
- Conclusion : les systèmes SAE existent bien, mais les endpoints ArcGIS publics actuellement identifiés ne sont pas des flux de positions. E-TAKHAWAL est une piste de projet/architecture, pas une source de GPS en production démontrée.

### DDD — GPS réel confirmé dans le Centre de Contrôle Opérationnel, flux public non confirmé
Le Ministère des Transports terrestres et aériens indique que le CCO de Dakar Dem Dikk, inauguré le 6 juillet 2026, est équipé d'un SAEIV qui géolocalise les bus en temps réel. Le communiqué précise que le centre est conçu pour être interopérable avec le TER et le BRT sous la coordination du CETUD.
- Source ministérielle : https://fr.linkedin.com/posts/ministere-des-transports-terrestres-aeriens_modernisation-du-transport-public-dakar-activity-7480955024219672577-ux-U
- La page officielle de l'application confirme une carte des lignes/arrêts, la géolocalisation des arrêts proches et les annonces voyageurs, mais ne documente pas d'API publique de positions véhicules : https://demdikk.sn/v2appmobile/
- Conclusion : **GPS opérationnel DDD confirmé au CCO** ; flux public anonyme de positions de bus non trouvé. Les annonces et alertes voyageurs ne doivent pas être présentées comme des coordonnées GPS.

### CETUD Mobilités — information multimodale, pas GPS véhicule prouvé
La fiche de l'application CETUD Mobilités mise à jour le 24 novembre 2026 décrit les lignes, horaires, taxis agréés, itinéraires et notifications. Elle ne revendique pas le suivi GPS des véhicules.
- Fiche : https://play.google.com/store/apps/details?id=sn.cetud.move
- Conclusion : source publique utile pour réseau et information voyageurs ; pas de flux GPS de véhicules démontré.

### TER — positions GPS publiques non établies
Les applications TER INFOS et CETUD publient des informations trafic, gares, horaires et notifications. Les recherches effectuées n'ont identifié aucun flux public de positions GPS de rames TER Dakar. Les positions estimées à partir d'horaires et d'incidents, si elles sont calculées plus tard, devront être explicitement étiquetées comme estimations et non comme GPS.

### Maritime — identité du Coumba Castel à ne pas surinterpréter
VesselFinder référence COUMBA CASTEL sous IMO 9099121 et indique que les positions historiques/courantes de sa fiche proviennent de l'AIS, mais la page inspectée n'expose aucune position ni horodatage exploitable. Les fiches de certains autres annuaires renvoient un MMSI égal à « 1 », valeur non exploitable pour identifier un flux AIS de façon fiable.
- Fiche navire : https://www.vesselfinder.com/vessels/details/9099121
- Conclusion : IMO connu, mais aucun MMSI exploitable ni observation AIS horodatée confirmée. Ne pas associer un point AIS du port à la ligne Dakar–Gorée sans correspondance navire/rotation vérifiée.

## 5. Applications et pages tierces — preuve insuffisante

- Dakar Transit (`https://dakartransit.online/`) : la page consultée expose les réseaux, la carte et un compteur « 0 bus en direct ». Cela ne constitue pas un flux de positions.
- Dakar Transit Sénégal (`https://dakartransitsenegal.online/`) : la page marketing revendique une carte GPS et des horaires temps réel, mais aucune provenance, observation de véhicule, date de position ou documentation d'API n'a été vérifiée.
- ARIIVVE : la fiche App Store revendique le suivi des bus et trains sur carte, les prochains passages et alertes ; une connexion par numéro de téléphone est requise à l'ouverture. Sans accès public anonyme ni flux documenté, ne pas intégrer ou tenter de contourner l'authentification.
- Les descriptions d'applications ne sont pas des preuves de données réutilisables.

## 6. Statut de récupération par réseau

| Réseau | Source publique trouvée | Nature prouvée | GPS véhicule vérifié |
|---|---|---|---|
| DDD urbain | ArcGIS FeatureServer + site/app officiel | Arrêts, itinéraires, informations voyageurs | Non |
| DDD banlieue/interurbain | ArcGIS FeatureServer | Itinéraires et arrêts de plusieurs lignes | Non |
| AFTU | GTFS statique CETUD déjà archivé en staging ; app CETUD | Lignes, arrêts, horaires statiques | Non |
| BRT | Site/app SunuBRT, app CETUD, couches de projet ArcGIS à approfondir | Carte, stations, itinéraires, info trafic | Non |
| TER | TER INFOS, app CETUD, données GTFS statiques déjà archivées en staging | Gares, horaires, info trafic | Non |
| TATA | Sources publiques dispersées à poursuivre | Arrêts/secteurs et informations partielles | Non |
| Maritime | Port Dakar, VisiteGorée, cartes AIS | Horaires officiels ; annonce d'un suivi live non inspecté ; AIS générique | Non, chaloupe non identifiée |

## 7. Prochaines extractions techniques — sans sollicitation externe

1. Interroger les trois services ArcGIS DDD en lecture seule, en paginant les résultats JSON/GeoJSON et en archivant les réponses brutes avec checksum.
2. Chercher dans les catalogues ArcGIS publics les couches BRT et TER, puis confronter leurs attributs aux arrêts officiels déjà présents.
3. Vérifier les fichiers GTFS statiques publics déjà acquis et leur fraîcheur, sans publier les feeds privés de staging.
4. Inspecter uniquement les pages publiques de suivi maritime et les cartes AIS publiques ; identifier les chaloupes avant toute utilisation.
5. Pour chaque application, n'utiliser que les endpoints explicitement publics et non authentifiés. Ne pas extraire de jetons, secrets, cookies, clés d'application privées ou données derrière une connexion.
6. Classer chaque observation comme **GPS réel**, **info trafic**, **horaire statique**, **estimation** ou **donnée cartographique**. Le front voyageur doit conserver cette distinction.

## 8. Garde-fous de non-régression

- Aucun fichier d'horaires, de grilles hebdomadaires, de séquences de référence, de correspondances ou de composants voyageurs existants ne doit être modifié dans ce chantier de collecte.
- Les données extraites sont des artefacts candidats séparés, datés et traçables.
- Aucun tracé/arrêt ArcGIS n'est publié avant rapprochement et validation des sens.
- Aucune position simulée, aucune position de téléphone voyageur utilisée comme GPS de bus, aucune donnée périmée présentée comme live.
- Les sources et liens restent dans la documentation interne ; ne pas les afficher dans l'interface publique Dakar Bus.
- Les anciennes fiches de préparation de courriers sont archivées et ne doivent pas être envoyées ni proposées.

## Références publiques vérifiées pendant la recherche

- CETUD — système de données : https://cetud.sn/observatoire/systeme-de-donnees/
- SunuBRT — carte interactive : https://www.sunubrt.sn/cartes-et-itineraires/carte-interactive/
- Dem Dikk — application : https://demdikk.sn/v2appmobile/
- CETUD Mobilités — fiche iOS : https://apps.apple.com/fr/app/cetud-mobilit%C3%A9s/id6814449080
- TER INFOS — fiche Google Play : https://play.google.com/store/apps/details?id=sn.seter.terdakar
- Port Autonome de Dakar — Dakar–Gorée : https://www.portdakar.sn/nos-services/trafic-passager/dakar-goree
- VisiteGorée — suivi annoncé : https://gaalgoree.sn/
- Dakar Transit : https://dakartransit.online/
- ARIIVVE — fiche iOS : https://apps.apple.com/fr/app/ariivve/id6815480532
- DDD ArcGIS urbain : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Dem_dikk_mise_a_jour/FeatureServer
- DDD ArcGIS banlieue : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Itin%C3%A9raire_ligne_de_Banlieue_Dakar_Dem_Dikk/FeatureServer
- DDD ArcGIS interurbain : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services/Ligne_inter_urbain/FeatureServer
- Répertoire ArcGIS Esri Sénégal (indexe aussi Itinéraire_TER et Dakar_BRT_(projet)) : https://services1.arcgis.com/tKMirJrirprCZbnf/ArcGIS/rest/services


## 9. Complément de vérification — CETUD Mobilités et catalogues publics (10 décembre 2026)

### Application officielle CETUD Mobilités
La fiche officielle Google Play, mise à jour le 24 novembre 2026, confirme une application couvrant AFTU, Dakar Dem Dikk, BRT, TER et taxi agréé. Elle annonce la consultation des lignes, arrêts, horaires de passage, calcul d'itinéraires et notifications. La consultation du réseau et le calcul d'itinéraires sont indiqués comme accessibles sans compte. La fiche ne documente pas de carte des véhicules, de position GPS de flotte, ni de flux GTFS-Realtime/SIRI.
- Fiche publique : https://play.google.com/store/apps/details?id=sn.cetud.move
- Fiche App Store : https://apps.apple.com/sn/app/cetud-mobilit%C3%A9s/id6814449080
- Conclusion : exploiter les fonctions publiques sans compte pour vérifier le référentiel voyageurs (lignes, arrêts, horaires, perturbations), mais ne pas les qualifier de GPS de véhicules.

### Confirmation du cloisonnement des données CETUD
La page officielle de l'observatoire décrit distinctement :
- les systèmes SAE qui assurent le suivi opérationnel en temps réel ;
- les données d'exploitation hors SAE pour AFTU/DDD, provenant de plateformes dédiées CAPTRANS et/ou d'enquêtes ;
- les fichiers GTFS qui diffusent les horaires, arrêts, itinéraires, trajets, tarifs et services dans une logique d'open data.
Cette distinction confirme que le GTFS statique déjà archivé ne doit pas être présenté comme un flux GPS et que l'existence d'un SAE n'établit pas à elle seule une API publique.
- https://cetud.sn/observatoire/systeme-de-donnees/
- https://cetud.sn/observatoire/

### Sources à ne pas confondre avec un flux dakarois
- Traaf annonce un endpoint public GTFS-RT et une démonstration de positions, mais son site indique explicitement un pilote à Abidjan (Côte d'Ivoire). Ce n'est pas une source Dakar et aucun véhicule de Dakar ne doit être inféré depuis cette démo : https://traaf.app/
- Le jeu de données 221 « Réseaux de transport du Sénégal » est un export statique de gares TER et lignes BRT, couverture partielle, sans API associée ni positions GPS : https://221.orvlabs.com/donnees/transport
- Le dépôt communautaire « senegal-open-api » se présente comme une API de démonstration, pas comme un flux GTFS officiel ou temps réel. Il ne constitue pas une source d'observations GPS : https://github.com/AMETH2004/senegal-open-api

### Suite opérationnelle sans contournement
1. Poursuivre les contrôles de consultation publique sans compte dans CETUD Mobilités et comparer uniquement les horaires/arrêts aux référentiels déjà présents.
2. Pour toute API nécessitant une clé ou une connexion, ne travailler qu'avec un accès accordé au projet et des permissions documentées ; ne pas extraire de jetons, cookies, secrets d'application ou sessions d'autres utilisateurs.
3. Ne pas traiter les notifications d'incident, les horaires théoriques ou les estimations de retard comme des positions GPS.
4. Archiver les réponses brutes publiques, leur horodatage, leur provenance et leur licence dans les artefacts de recherche ; maintenir l'interface voyageur et les grilles horaires existantes inchangées.
