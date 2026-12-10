# État de préparation GPS / SAE — preuves publiques et accès à obtenir

**Date de vérification :** 10 décembre 2026  
**Portée :** recherche documentaire publique. Aucun accès technique opérateur n'a été accordé, aucun flux n'a été consommé et aucune position de véhicule n'est intégrée à Dakar Bus.

## Résultat principal

Le chantier GPS a désormais des pistes concrètes et vérifiables. Le point le plus avancé est **DDD** : l'opérateur a officiellement décrit son Centre de Contrôle Opérationnel (CCO), son SAEIV et la visualisation de la position exacte des bus en temps réel. Pour **AFTU**, le CETUD confirme que CAPTRANS centralise des données d'exploitation et constitue un interlocuteur pour le réseau. La documentation publique historique décrit notamment l'enregistrement des départs/arrivées aux terminus et le suivi de l'activité des contrôleurs ; elle ne prouve pas une géolocalisation GPS continue des véhicules. CAPTRANS est donc une piste d'accès aux données d'exploitation, pas une preuve de flux AVL/GPS.

Le CETUD décrit également les systèmes SAE comme producteurs de données d'exploitation en temps réel et confirme avoir numérisé les réseaux en GTFS. Cela donne une voie de demande centralisée pour le BRT, le TER et les réseaux classiques. **Aucune URL d'API publique, spécification, clé, sandbox ni licence de diffusion de positions véhicules n'a été trouvée dans les pages examinées.**

## Matrice de maturité des preuves

| Réseau | Preuve publique vérifiée | Ce qui reste non démontré | Priorité d'accès |
|---|---|---|---|
| DDD | CCO inauguré le 6 juillet 2026 ; DDD affirme pouvoir visualiser la position exacte des bus et l'état du trafic, communiquer avec les conducteurs et réajuster les lignes. SAEIV mentionné. | API, protocole, export, fréquence, identifiants véhicule/course, autorisation de réutilisation. | **P0 — demander au DSI/CCO un flux lecture seule ou export pilote.** |
| AFTU / CAPTRANS | CETUD confirme la centralisation des données AFTU ; le site actuel de CAPTRANS décrit le suivi en temps réel des rotations, horaires et trafic ainsi que la supervision du parc. | Coordonnées GPS continues, API/AVL, identifiants véhicule/course et droit d'accès : non démontrés. | **P0 — demander à CAPTRANS et à un GIE si un flux GPS existe réellement ; sinon proposer un pilote matériel autorisé.** |
| BRT / Dakar Mobilité | Le CETUD indique que les systèmes SAE suivent l'exploitation des bus en temps réel ; Dakar Mobilité est le concessionnaire du BRT. | Confirmation d'un flux d'AVL exportable pour l'extérieur, documentation technique et accès autorisé. | **P1 — demande conjointe CETUD + Dakar Mobilité.** |
| TER / SENTER / exploitant | Le site officiel TER expose une rubrique Info trafic et des informations voyageurs ; le CETUD identifie TER parmi les réseaux pour lesquels les données d'exploitation sont organisées. | Localisation train en direct, API publique/privée, fréquence, identifiant de circulation et licence. | **P1 — demander un flux circulation/position et l'environnement de test.** |
| TATA | Aucun dispositif GPS partagé ou système de flotte exploitable n'a été confirmé par les pages consultées. | Opérateur/GIE volontaire, identifiant véhicule, équipement embarqué, fréquence et autorisation. | **P2 — pilote matériel limité avec un GIE volontaire.** |
| Maritime | Aucune source AIS/GPS opérationnelle et réutilisable n'a été confirmée dans cette recherche. | Accès AIS/GPS autorisé, identifiant navire, rotation, horodatage, licence. | **P2 — demander à l'autorité/à l'exploitant maritime.** |

## Contacts publics de routage identifiés

Ces coordonnées sont des points de contact institutionnels publiés, pas des contacts techniques confirmés. Elles servent à demander le bon service et ne constituent pas une autorisation d'accès.

| Organisation | Contact publié | Usage proposé |
|---|---|---|
| CETUD — Observatoire | observatoire@cetud.sn · +221 33 859 47 20 | Demander la direction responsable des données SAE/GTFS et la procédure d'accès aux données d'exploitation. |
| CETUD — contact général | cetud@cetud.sn · +221 33 859 47 20 | Escalade si l'Observatoire ne traite pas les flux techniques. |
| Dakar Dem Dikk | info@demdikk.sn · contact@demdikk.sn · +221 33 824 10 10 | Contacts généraux publiés ; demander le transfert vers le DSI/CCO/SAEIV pour un pilote lecture seule. |
| Dakar Mobilité / SunuBRT | serviceclient@sunubrt.sn · 818 55 55 55 | Demander le responsable exploitation/SAE du BRT et le protocole d'accès externe. |
| CAPTRANS | Site officiel / formulaire de contact · +221 33 877 60 38 | Demander le responsable exploitation/systèmes et les possibilités d'export des rotations et positions. |

**Aucun message n'a été envoyé.** Les demandes préparées dans `docs/demandes-donnees-horaires-et-gps-operateurs-2026-12-10.md` restent des brouillons.

## Ordre de raccordement recommandé

1. **DDD CCO** : obtenir un export de quelques véhicules et les champs d'identification. C'est le meilleur premier pilote car l'existence du suivi temps réel est explicitement confirmée par l'opérateur.
2. **CAPTRANS / AFTU** : vérifier d'abord si les données centralisées dépassent les événements de terminus et incluent réellement des coordonnées GPS continues. Si ce n'est pas le cas, proposer un pilote de traceurs avec un GIE volontaire et autorisation écrite.
3. **CETUD / BRT** : demander le flux SAE/AVL au concessionnaire via le CETUD, sans supposer que le GTFS statique contient les positions.
4. **TER** : demander un flux de circulation et une documentation de position auprès de l'exploitant et du CETUD.
5. **TATA et Maritime** : pilotes spécifiques uniquement après identification d'un partenaire et d'une source autorisée.

## Contrat minimal du flux à exiger

Chaque observation doit comporter, ou pouvoir être associée de manière fiable à :

- identifiant stable du véhicule ;
- réseau, ligne, variante, sens et course ;
- latitude, longitude et précision ;
- heure de mesure et heure de réception ;
- état du véhicule/de la course si disponible ;
- fréquence de mise à jour et mécanisme d'authentification ;
- autorisation écrite, licence et durée de conservation.

Les tests d'acceptation devront mesurer : taux de messages valides, fraîcheur p50/p95, latence, coordonnées hors zone, sauts impossibles, doublons, association correcte véhicule/ligne/sens/course et continuité de progression sur le tracé validé. Une position expirée ou sans association restera indisponible côté voyageur. Aucun faux véhicule ni position simulée ne sera injecté.

## Sources publiques consultées

- CETUD, « Système de données » : https://cetud.sn/observatoire/systeme-de-donnees/ — décrit les SAE et les données hors SAE AFTU/DDD via CAPTRANS ou enquêtes opérateurs ; décrit aussi la création des fichiers GTFS.
- Dakar Dem Dikk, « Inauguration du Centre de contrôle opérationnel », 6 juillet 2026 : https://demdikk.sn/dakar-dem-dikk-inaugure-son-centre-de-controle-operationnel/ — confirme la visualisation de la position exacte des bus et le pilotage en temps réel.
- Dakar Dem Dikk, « Nouvelle version de l’application mobile » : https://demdikk.sn/v2appmobile/ — confirme une carte de lignes/arrêts et de l'information voyageurs en temps réel, mais pas un flux public de positions bus.
- CETUD, « plateforme de centralisation CAPTRANS » : https://cetud.sn/mobilite-urbaine-a-l-ere-du-numerique-le-cetud-lance-une-plateforme-de-centralisation-des-donnees-pour-un-meilleur-suivi-de-l-exploitation-des-transports-en-commun-par-minibus/ — décrit la centralisation des données AFTU, l'enregistrement des départs/arrivées aux terminus et le suivi des contrôleurs ; ne démontre pas un flux GPS continu.
- CAPTRANS : https://captrans.sn/ — décrit le suivi des rotations, horaires, trafic et du parc, mais ne publie pas de coordonnées GPS ni de documentation d'API AVL exploitable ; contact téléphonique publié : +221 33 877 60 38.
- TER Dakar : https://www.terdakar.sn/ — présente une rubrique Info trafic, sans documentation publique de positions train en direct dans les éléments consultés.
- CETUD, réseau BRT : https://cetud.sn/reseaux-de-transport/bus-regional-transit-brt/ — identifie Dakar Mobilité comme concessionnaire du BRT et publie le contact serviceclient@sunubrt.sn / 818 55 55 55.

## Décision de validation

- Existence d'un système de suivi opérationnel DDD : **confirmée publiquement**.
- Existence d'un dispositif de supervision opérationnelle CAPTRANS/AFTU : **confirmée publiquement**.
- Disponibilité d'un flux GPS externe réutilisable pour Dakar Bus : **non confirmée**.
- Autorisation d'accès ou de republication : **non obtenue**.
- Intégration dans l'application : **aucune**.
