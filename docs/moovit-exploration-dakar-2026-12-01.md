# Exploration Moovit — Dakar — 1er décembre 2026

## Décision de périmètre

Cette exploration est menée **sans CETUD** : aucune donnée, aucun fichier, aucun accès et aucune dépendance CETUD ne sont nécessaires à ce chantier. Les référentiels déjà présents dans Dakar Bus sont conservés comme base de comparaison.

Objectif : comprendre les informations publiquement visibles dans l'index Moovit de Dakar, repérer les identifiants candidats et définir les vérifications techniques possibles. Cette note ne constitue ni une extraction automatisée de la WebApp, ni une preuve d'accès à l'API temps réel.

## Sources Moovit examinées

- Index des lignes de Dakar : https://moovitapp.com/index/en/public_transit-linesIndex-Dakar-1-5996
- Ligne DDD 1A : https://moovitapp.com/index/en/public_transit-line-1a-Dakar-5996-1618037-18051514-0
- Ligne AFTU 1B : https://moovitapp.com/index/en/public_transit-line-1b-Dakar-5996-1618038-18051466-0
- Ligne TER : https://moovitapp.com/index/en/public_transit-line-ter-Dakar-5996-1618040-18051509-0
- Documentation API officielle : https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html

Les pages publiques indiquent que l'index de Dakar couvre notamment Bus TATA Thiés, Dakar Dem Dikk, AFTU, SN/TER, Petit Train de Banlieue et SONAPAD. L'index contient de nombreuses lignes DDD et AFTU, ainsi que TER et ferries.

## Observations concrètes

### DDD — ligne 1A

La page publique indique :
- itinéraire : Terminus Parcelles-Assainies → Gare Leclerc ;
- 48 arrêts dans le sens affiché ;
- amplitude publiée : 05:50–20:30 en semaine, avec des horaires différents le samedi et le dimanche ;
- fréquence affichée : 14–20 min en semaine, 15–20 min le samedi, 20–30 min le dimanche ;
- durée totale indicative : environ 50 min.

La page présente aussi des boutons « Upcoming Arrivals » et des mentions de suivi en temps réel. Cela ne prouve pas qu'une arrivée temps réel est effectivement disponible pour chaque arrêt au moment de la consultation. Les fréquences et amplitudes visibles sont des informations de service publiées, pas des départs datés à chaque arrêt.

Identifiants numériques candidats visibles dans l'URL :
- ville / zone : 5996 ;
- segment intermédiaire : 1618037 ;
- dernier identifiant de ligne : 18051514.

Ces nombres sont seulement relevés dans l'URL publique. Leur signification exacte dans les schémas API (agencyId, lineId, routeId ou autre) n'est pas encore confirmée. Ne pas les utiliser en production avant validation.

### AFTU — ligne 1B

La page publique indique :
- itinéraire : Sud Foire → Rebeuss ;
- 42 arrêts dans le sens affiché ;
- amplitude publiée : 03:40–21:52 du lundi au vendredi, 03:50–21:58 le week-end ;
- fréquence affichée : 13 min en semaine, 16 min le week-end ;
- durée totale indicative : environ 30 min.

Identifiants numériques candidats visibles dans l'URL :
- ville / zone : 5996 ;
- segment intermédiaire : 1618038 ;
- dernier identifiant de ligne : 18051466.

Même réserve : ces valeurs d'URL ne sont pas encore des identifiants API validés.

### TER

La page publique Moovit présente une ligne Dakar → Aéroport international Blaise-Diagne et annonce 13 stations :
Dakar, HLM V, Hann, Yarakh, Baux Maraîchers, Pikine Ouest, Thiaroye, Quartier Demba Seck, Fass Mbao, Rufisque, Bargny, Diamniadio, Aéroport international Blaise-Diagne.

Elle affiche des fréquences globales de 10–20 min du lundi au vendredi, 15–38 min le samedi et 15–40 min le dimanche. Ces plages sont trop générales pour être utilisées comme horaires de mission ou comme fréquences uniformes sur tous les tronçons.

**Écart majeur à résoudre avant toute intégration :** cette liste publique de 13 stations ne correspond pas au référentiel de 13 gares Dakar–Diamniadio actuellement présent dans Dakar Bus, qui comprend notamment Colobane, Dalifort, Yeumbeul, Keur Mbaye Fall et PNR Rufisque. La page Moovit semble résumer un autre périmètre ou une version de réseau différente. Aucune gare ne doit être ajoutée, supprimée ou renommée sur cette seule base.

## Ce que la documentation API officielle permet de cibler

La documentation Moovit décrit notamment :
- Get Stop Arrivals et Get Multi Stops Arrivals : arrivées par arrêt ;
- Get Line Stop Arrivals Ex et Get Line Arrivals : arrivées par ligne / arrêt ;
- RT GTFS : mises à jour de courses et, avec `vehiclePositions=1`, positions de véhicules ;
- flux d'alertes de service.

La documentation précise que :
- l'API utilise un contexte de zone métropolitaine (`MOOVIT_METRO_ID`) ou une localisation utilisateur ;
- les requêtes API nécessitent une `API_KEY` et un en-tête `Authorization` signé selon HMAC-SHA256 ;
- les réponses comportent des informations de cache à respecter ;
- les exemples GTFS-RT utilisent un `metroId` et peuvent filtrer par agence ou type de transport.

La présence de ces endpoints dans la documentation ne signifie pas que Dakar est couvert par chaque flux, ni que les identifiants publics des URL sont directement réutilisables dans l'API.

## Méthode de poursuite — sans scraping

1. Continuer l'inventaire manuel et ciblé des pages publiques indexées pour identifier les lignes et arrêts prioritaires.
2. Examiner les PDF et cartes liés depuis les pages publiques uniquement comme éléments de vérification ponctuelle, sans collecte massive ni constitution automatisée d'une base issue de la WebApp.
3. Vérifier les schémas, champs, formats et exemples de l'API officielle.
4. Construire un banc d'essai isolé qui ne contient aucun secret et qui accepte des identifiants de test explicitement fournis.
5. Tant qu'aucun accès API valide n'est disponible, ne pas prétendre avoir testé les arrivées API ou les flux GTFS-RT.
6. Si un accès API est disponible ultérieurement, tester un petit échantillon de lignes et d'arrêts, puis contrôler les identifiants, horodatages, fraîcheur, sens et cohérence avant toute intégration.
7. Ne jamais présenter une fréquence publiée, une projection ou une mention marketing « live tracker » comme une position véhicule ou une arrivée temps réel confirmée.

## Conséquences pour Dakar Bus

- Aucun horaire existant n'est remplacé par les valeurs Moovit observées ici.
- Les amplitudes et fréquences des lignes 1A et 1B sont des références secondaires à contrôler, non des horaires de passage par arrêt.
- Les identifiants numériques extraits des URL restent des candidats non qualifiés.
- L'écart sur le TER est bloquant pour toute synchronisation automatique.
- Les données temps réel ne pourront être activées qu'après réception d'une réponse API authentifiée, horodatée et vérifiable.

## Sources et références

- Moovit — index public Dakar : https://moovitapp.com/index/en/public_transit-linesIndex-Dakar-1-5996
- Moovit — DDD 1A : https://moovitapp.com/index/en/public_transit-line-1a-Dakar-5996-1618037-18051514-0
- Moovit — AFTU 1B : https://moovitapp.com/index/en/public_transit-line-1b-Dakar-5996-1618038-18051466-0
- Moovit — TER : https://moovitapp.com/index/en/public_transit-line-ter-Dakar-5996-1618040-18051509-0
- Moovit — documentation API : https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html
