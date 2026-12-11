# État GPS — sources publiques uniquement

**Mise à jour : 10 décembre 2026**  
**Périmètre actif :** sites publics, cartes publiques, API documentées sans authentification, catalogues ouverts et applications accessibles.  
**Règle absolue :** aucune sollicitation d'opérateur, aucun courrier, appel, formulaire ou demande de données. Aucun accès privé, contournement d'authentification, extraction de jeton ou neutralisation de protection.

## Conclusion

À cette date, **aucun flux public et réutilisable de positions GPS des bus DDD, AFTU, TATA ou BRT, ni des trains TER, n'a été vérifié**. Les pages officielles confirment des systèmes de supervision ou des informations voyageurs en temps réel, mais pas un endpoint public de positions de véhicules.

Les cartes et données de réseau ne sont pas du GPS live. Les horaires, alertes et prochains départs ne sont pas des coordonnées de véhicule. La géolocalisation du téléphone du voyageur n'est jamais utilisée comme position d'un bus.

## DDD

- Site/app officiels : carte des lignes et arrêts, géolocalisation des arrêts proches, annonces et informations voyageurs en temps réel : https://demdikk.sn/v2appmobile/
- La newsletter DDD de 2025 présentait la géolocalisation des bus comme une fonctionnalité attendue de la future version ; la fiche de la version 2025 effectivement publiée décrit la carte des lignes, la géolocalisation des arrêts et les informations voyageurs, sans documenter un flux public de positions des bus.
- Services ArcGIS publics : couches de points et d'itinéraires urbains, banlieue et interurbains. Les extractions réalisées dans le chantier sont des données cartographiques historiques/candidates, pas des observations GPS.
- CCO/SAEIV : existence et capacité de supervision en temps réel décrites publiquement, mais aucune URL de flux public, documentation GTFS-RT/SIRI, identifiant véhicule/course ou licence d'export n'a été vérifiée.

**Statut :** carte et informations voyageurs publiques ; positions GPS publiques non confirmées.

## BRT / Dakar Mobilité

- Carte interactive officielle : https://www.sunubrt.sn/cartes-et-itineraires/carte-interactive/
- Guide et application : itinéraires, horaires, prochains passages, carte et géolocalisation de l'usager.
- Aucune position de bus, identifiant de véhicule ou API publique AVL/GTFS-Realtime n'a été exposé dans les pages accessibles.

**Statut :** cartographie et information trafic ; GPS véhicule public non confirmé.

## AFTU / CAPTRANS

- Le CETUD décrit les données d'exploitation AFTU/DDD et les systèmes de supervision, notamment CAPTRANS.
- Les pages publiques de CAPTRANS décrivent le suivi d'activité et de rotations, mais aucun flux anonyme de coordonnées de véhicules, identifiant de course ou documentation d'API AVL n'a été vérifié.
- Les lignes et séquences accessibles sur les sites et plateformes de mobilité restent des données de réseau et d'horaires, pas des positions live.

**Statut :** données d'exploitation et de réseau documentées ; flux GPS public non confirmé.

## TATA

- Les données ouvertes de lignes, secteurs, arrêts et itinéraires peuvent aider à la couverture du réseau.
- Aucun flux public de positions de véhicules, MMSI/identifiant de flotte ou API AVL n'a été vérifié.

**Statut :** GPS public non confirmé.

## TER

- Site SENTER : https://sentersa.sn/
- Application TER INFOS : informations trafic, annonces et prochains départs.
- Application CETUD Mobilités : lignes, arrêts, horaires et itinéraires multimodaux.
- Aucune position GPS de train exposée par une API publique anonyme n'a été vérifiée.

**Statut :** information voyageurs et trafic ; position train publique non confirmée.

## Maritime Dakar–Gorée

### API AIS publique — test effectué
- Documentation : https://api-docs.facha.dev/
- Endpoint public testé : recherche de navires dans un rayon de 30 km autour du port de Dakar.
- Résultat du 10/12/2026 : HTTP 429 « Too many requests ». Aucune position n'a été récupérée. Le runner conserve la réponse, le statut et les en-têtes de quota/Retry-After ; aucune relance automatique n'est effectuée.
- Un nouveau test ne doit intervenir qu'après expiration du délai de quota.

### Navires de la liaison
- La fiche publique de COUMBA CASTEL (IMO 9099121) indique qu'aucune donnée de position AIS n'est disponible : https://www.shipspotting.com/photos/3496531
- Aucun MMSI exploitable n'a été confirmé pour les chaloupes de la liaison. Un navire visible dans le port ne doit jamais être assimilé automatiquement à une chaloupe Dakar–Gorée.
- VisiteGorée annonce un suivi en direct : https://gaalgoree.sn/ ; la page /live n'a pas encore livré un flux public vérifiable, un identifiant de navire et un horodatage.
- Les horaires du Port Autonome de Dakar restent des horaires de rotation, pas du GPS : https://www.portdakar.sn/nos-services/trafic-passager/dakar-goree

**Statut :** AIS portuaire candidat, mais aucune chaloupe suivie en direct n'est identifiée et validée.

## Sources tierces à ne pas traiter comme flux GPS sans preuve

- Dakar Transit affiche actuellement « 0 bus en direct » sur la page publique : https://dakartransit.online/
- Les annonces marketing de suivi GPS ne suffisent pas : il faut une position réelle, un identifiant stable, un horodatage récent et une provenance documentée.
- Les fiches d'applications qui parlent de « temps réel » peuvent désigner les alertes, horaires ou informations voyageurs, pas nécessairement les positions de véhicules.

## Règles d'intégration et tests

Chaque observation candidate doit contenir au minimum :
- identifiant stable du véhicule ou du navire ;
- latitude et longitude WGS84 ;
- horodatage de mesure et heure de réception ;
- réseau, ligne, variante, sens et course lorsqu'ils existent ;
- type de source, conditions de réutilisation et date de dernière observation.

Contrôles obligatoires :
1. coordonnées valides et dans la zone de service ;
2. horodatage récent et non futur ;
3. vitesse et déplacement plausibles ;
4. association non ambiguë au véhicule et au service ;
5. progression compatible avec un tracé et un sens validés ;
6. mesure de latence, taux de données manquantes et disponibilité.

Une donnée périmée devient indisponible. Une estimation basée sur un horaire reste explicitement une estimation. Aucun point ne sera extrapolé, simulé ou présenté comme GPS réel.

## Suite du chantier public-only

1. Terminer le rapprochement des lignes et arrêts DDD/AFTU/TATA à partir des extractions ArcGIS, OSM et du jeu ODbL Dakar Bus Network.
2. Tester les pages publiques de suivi maritime et les API AIS sans clé, en respectant les quotas.
3. Rechercher les flux publics GTFS-Realtime/SIRI explicitement documentés et les informations trafic officielles.
4. Si aucun flux public ne satisfait les critères, conserver un statut « GPS réel indisponible » plutôt que d'afficher une fausse position.

**Aucun opérateur ne sera contacté et aucune demande de données ne sera envoyée.**
