# Accélération des trois chantiers — couverture, horaires, temps réel

**Date : 10 décembre 2026**  
**Branche de travail :** `research/accelerate-network-coverage-schedules-gps-2026-12-10`  
**Référence protégée :** branche `main` au démarrage de ce chantier.  
**Portée de cette première livraison :** cadrage opérationnel et inventaire à partir des audits existants. Aucun horaire, fichier de production, composant voyageur, tracé ou paramètre de service n'est modifié.

## Règle de non-régression — obligatoire

Ce chantier est additif. Il ne doit jamais :
- supprimer, remplacer, renommer ou recalculer une grille horaire déjà présente ;
- modifier les horaires déjà affichés aux voyageurs ;
- réordonner une séquence existante pour la faire correspondre à une source différente ;
- activer automatiquement une archive GTFS simplement parce qu'elle passe le validateur ;
- substituer une estimation ou une position simulée à une donnée réelle.

Les nouvelles pièces sont collectées dans des espaces de travail séparés. Toute future intégration devra être additive, identifiée par réseau/ligne/variante/sens/date de validité, testée contre la référence protégée et livrée par PR. Les données existantes doivent rester inchangées octet pour octet lorsqu'une PR ne les concerne pas.

## État de départ mesuré

### Horaires déjà présents — à conserver

Le relevé `docs/panneaux/README.md` donne, sur son catalogue de recette :
- DDD : 1 402 occurrences d'arrêts, 305 couvertes, 447 partielles, 650 sans heure ;
- AFTU : 3 584 occurrences d'arrêts, 487 couvertes, 688 partielles, 2 409 sans heure ;
- TATA : aucune occurrence classée comme arrêt dans cette matrice ; 1 458 repères/secteurs sont séparés et ne doivent pas être promus en arrêts.

Total : 4 986 occurrences classées comme arrêts, dont 792 couvertes, 1 135 partielles et 3 059 non documentées. Ces nombres décrivent le catalogue et la date de recette du rapport, pas tous les arrêts physiques du territoire. Ils servent de référence de comparaison, pas d'autorisation de modifier les grilles.

### Archives GTFS déjà examinées — ne pas publier automatiquement

Le rapport `docs/audit-passbi-four-gtfs-feeds-validation-2026-12-01.md` a validé structurellement quatre archives en staging :
- AFTU : 73 routes, 2 401 arrêts, 9 941 trajets normalisés, 643 602 stop_times ;
- BRT : 2 routes, 79 arrêts, 4 036 trajets, 58 674 stop_times ;
- DDD : 53 routes, 1 277 arrêts, 9 196 trajets, 314 029 stop_times ;
- TER : 6 routes, 26 arrêts, 571 trajets, 7 319 stop_times.

Le rapport compte 382 avertissements et des trajets exclus pendant la normalisation. Il ne certifie ni l'actualité, ni les droits, ni la licence de réutilisation, ni l'exploitation effective. Les archives et leurs dates sources restent en staging/quarantaine jusqu'à revue et autorisation distinctes.

### GPS

La matrice des panneaux indique zéro observation de véhicule et zéro course datée pour les jeux de recette bus examinés. L'architecture GTFS publique existante précise que le site GitHub Pages est statique et qu'aucun flux temps réel n'est activé. Le GPS du téléphone du voyageur ne constitue pas une position du véhicule.

## Chantier A — compléter le catalogue de lignes, variantes et arrêts

**Objectif :** disposer d'un registre exhaustif, sans confondre code commercial, variante, sens, circuit et source.

Actions :
1. Réconcilier le catalogue applicatif, les listes ordonnées, les documents publics, les archives GTFS déjà disponibles en staging et les éléments cartographiques.
2. Construire une clé stable par famille + identifiant de service + variante + sens + version de source.
3. Distinguer strictement arrêt d'embarquement, repère de parcours, secteur, terminus et point de correspondance.
4. Isoler les conflits de numérotation et de terminus ; ne pas choisir arbitrairement une source.
5. Pour chaque sens, produire une fiche de couverture avec nombre d'arrêts, séquence, coordonnées, preuve, date et décision.
6. Conserver les circuits circulaires comme circuits : ne pas fabriquer un aller et un retour artificiels.

**Livrable :** registre de couverture séparé, avec les états `confirmed`, `partial`, `conflict`, `missing`, `not_applicable_loop`. Aucun changement au catalogue voyageur tant qu'une ligne n'a pas passé la validation.

**Critères d'acceptation :** aucun doublon de clé ; aucune inversion automatique ; chaque arrêt possède un identifiant source et une position contrôlée ou un statut de géolocalisation manquante ; les variantes contradictoires restent distinctes ; tests de non-régression sur toutes les séquences et grilles déjà en production.

## Chantier B — horaires fiables à chaque arrêt

**Objectif :** compléter les rangs manquants sans toucher aux horaires déjà publiés.

Actions :
1. Réutiliser uniquement les grilles publiquement accessibles et les GTFS dont la licence ou les conditions de réutilisation, la période de validité et le statut opérationnel sont vérifiés.
2. Comparer les tables `routes`, `trips`, `stop_times`, `stops`, `calendar` et `calendar_dates` ; établir la correspondance explicite entre identifiants de source et variantes applicatives.
3. Exploiter les avertissements et exclusions des quatre archives en staging ; les arrêts orphelins et trajets exclus deviennent des dossiers de revue, jamais des corrections automatiques.
4. Pour les lignes sans GTFS fiable, rechercher les grilles complètes publiées sur les sites et documents accessibles au public, par sens et par jour de service, puis les transcrire en staging avec double contrôle. Aucune demande ne sera envoyée aux opérateurs.
5. Contrôler chaque course : ordre des arrêts, heures monotones, heures après minuit, jours, exceptions, premier et dernier départ, absence de trous et concordance des terminus.
6. Produire un différentiel avant/après. Une nouvelle grille est ajoutée comme nouvelle version ; une grille existante n'est jamais écrasée.

**Livrable :** nouvelles grilles candidates dans un espace isolé, avec provenance, validité, empreinte, état de revue et rapport de tests. La publication voyageur reste séparée.

**Critères d'acceptation :** 100 % des rangs d'une grille candidate ont une heure ou une absence de service explicitement documentée ; aucun trou silencieux ; toutes les courses et tous les jours sont testés ; les horaires préexistants sont identiques avant/après.

## Chantier C — temps réel GPS sur les réseaux

**Objectif :** raccorder les positions réelles des véhicules et calculer des arrivées seulement lorsque le flux est fiable.

### Sources publiques à exploiter par réseau
- TER : pages et applications publiques d'information trafic, prochains départs et éventuels flux de positions explicitement ouverts.
- BRT : carte interactive officielle, Info Trafic et éventuels endpoints publics non authentifiés.
- DDD : carte et informations voyageurs officielles, services cartographiques ArcGIS publics et tout flux de positions explicitement ouvert.
- AFTU : GTFS et données de réseau publiquement accessibles, pages de lignes et éventuels flux publics documentés.
- TATA : bases de lignes, arrêts et itinéraires publiques ; aucune position de véhicule ne sera déduite des seules coordonnées d'arrêts.
- Maritime : API AIS publique, cartes AIS ouvertes, pages de suivi accessibles sans compte et rotations officielles ; identifier chaque chaloupe avant d'associer une position.

Un système SAE ou une application d'information voyageurs ne prouve pas l'existence d'un flux GPS public. Ne consommer que les endpoints accessibles publiquement sans authentification et dont les conditions permettent l'usage ; aucune connexion privée, extraction de jeton ou neutralisation de protection.

### Collecte indépendante
- Créer un adaptateur par source publique/protocole documenté, sans dépendance du GPS du passager.
- Interroger uniquement les API publiques et non authentifiées, en respectant quotas, conditions, cache et en-têtes Retry-After ; conserver les réponses brutes et les empreintes.
- Conserver véhicule, réseau, ligne, variante, sens, course, latitude, longitude, heure de mesure, heure de réception, précision et identifiant de source.
- Valider coordonnées, fraîcheur, vitesse plausible, progression sur le tracé et correspondance à la course.
- Détecter données périmées, doublons, sauts GPS, véhicule hors ligne et changement de ligne incohérent.
- Calculer l'arrivée à l'arrêt à partir de la position réelle et d'un trajet validé ; afficher la fraîcheur et basculer proprement en indisponible lorsque le flux est périmé.

### Déploiement progressif
1. Recenser les endpoints, applications et cartes publiquement accessibles par réseau.
2. Tester une seule requête contrôlée par source, respecter les quotas et archiver le statut HTTP.
3. Vérifier l'identifiant du véhicule, la position, l'horodatage, la fraîcheur et la couverture géographique.
4. Comparer les trajectoires observées aux lignes et sens validés ; rejeter les navires ou véhicules non identifiés.
5. Répéter les tests à différents moments sans contourner les limites d'accès. Si aucun flux public fiable n'existe, marquer le réseau indisponible en GPS réel.

**Livrable :** service de collecte isolé, stockage temps réel séparé des horaires statiques, tableau de santé des flux et tests de fraîcheur. Aucune position fictive ni animation simulée.

## Architecture de protection

- **Référence statique :** horaires et séquences actuels, lecture seule pendant les chantiers.
- **Staging couverture :** nouveaux itinéraires, arrêts, coordonnées et preuves.
- **Staging horaires :** nouvelles versions de grilles et rapports de validation.
- **Collecte temps réel :** flux bruts et normalisés avec rétention et contrôles dédiés.
- **Publication :** étape distincte, approuvée et réversible ; aucune activation automatique par CI.

## Tableau de suivi

| Chantier | État au démarrage | Prochaine action concrète | Condition de raccordement |
|---|---|---|---|
| Lignes et arrêts | Inventaires existants, lacunes et conflits documentés | Réconcilier toutes les variantes et compléter les séquences manquantes | Séquence, terminus, sens et arrêts validés |
| Horaires par arrêt | Grilles existantes à protéger ; 3 059 rangs non documentés et 1 135 partiels dans la matrice de recette | Traiter les archives GTFS en staging et rechercher les grilles publiées manquantes | Grille complète, valide, datée et contrôlée |
| GPS temps réel | Aucun flux temps réel activé dans le dépôt | Tester les API et cartes publiques, puis confirmer la fraîcheur et l'identité des positions | Flux autorisé, frais, associé à une course et testé |

## Règle finale

Le succès du chantier se mesure au nombre de lignes, arrêts, grilles et flux **réellement validés**, pas au nombre de lignes affichées comme complètes. L'application actuelle continue de fonctionner avec ses données existantes pendant toute la collecte.
