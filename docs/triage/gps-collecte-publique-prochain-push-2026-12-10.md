# Reprise de collecte GPS publique — 10 décembre 2026

## Point de contrôle CI

La dernière exécution de validation du commit `6ff67193afd50a82a5da2be688aa4a4dd174d196` est verte :
- les cinq jobs du workflow sont terminés avec succès ;
- les tests unitaires des validateurs AIS, GTFS-RT et du suivi public Gorée passent ;
- la collecte réseau réelle a été ignorée parce que cette exécution était déclenchée par `pull_request`. Les étapes de collecte sont volontairement limitées aux événements `push` sur cette branche de recherche.

Il ne faut donc pas présenter cette exécution de tests comme une nouvelle collecte de positions.

## Collecte à exécuter sur le prochain push de cette branche

Le workflow déclenchera une collecte à faible volume et sans authentification :
- snapshot Open Waters AIS dans la zone de Dakar, observations limitées à 15 minutes ;
- vérification des profils publics de navires candidats, sans assimiler un navire quelconque à une chaloupe de Gorée ;
- catalogue public Mobility Database et recherche de flux GTFS-Realtime sénégalais de positions de véhicules ;
- pages publiques VisiteGorée et permission de lecture anonyme des seules tables GPS, sans télécharger les lignes GPS d'utilisateurs.

Les résultats sont conservés dans l'artefact GitHub Actions `public-gps-ais-evidence`. Une réponse 404, 401/403, une table vide, un flux absent ou un point périmé doit rester un résultat négatif explicite, jamais être transformé en GPS actif.

## Conditions d'acceptation

Une position maritime ou terrestre ne sera considérée comme exploitable qu'avec :
1. identifiant de véhicule/navire recoupé avec une source indépendante ;
2. coordonnées valides et dans la zone attendue ;
3. horodatage de mesure et fraîcheur contrôlée ;
4. source et conditions de réutilisation compatibles ;
5. correspondance avec le réseau, la ligne, le sens et la course ;
6. tests de non-régression et tests de fraîcheur réussis.

Open Waters documente un accès anonyme gratuit pour usage personnel/non commercial. Cette permission ne vaut pas autorisation commerciale de réutilisation dans l'application. Les positions restent des éléments de recherche tant que les droits adaptés ne sont pas établis.

## Préservation

- Aucun horaire, arrêt, séquence, tracé, calcul de passage ou écran voyageur existant n'est modifié.
- Aucun déploiement, fusion ou publication automatique.
- Aucune sollicitation des opérateurs.
- Aucune authentification, protection technique, session privée, secret ou restriction d'accès ne sera contourné.
- Les sources, URL et preuves restent dans le dossier technique interne, jamais dans l'interface voyageur.
