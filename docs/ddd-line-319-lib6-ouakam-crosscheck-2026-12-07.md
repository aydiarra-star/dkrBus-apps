# Recoupement DDD 319 — Liberté 6 ↔ Ouakam — 2026-12-07

## Portée et règle de publication

Audit documentaire uniquement. Aucun horaire, arrêt, tracé, catalogue public, composant d'interface, style, réseau TER ou BRT n'est modifié. Les horaires Moovit sont conservés comme indices secondaires, pas comme horaires d'exploitation certifiés.

## Données déjà présentes dans le dépôt

L'audit GTFS historique du 2 décembre relève 288 trajets, répartis en 144 par direction, avec des séquences de 23 et 24 arrêts. Le GTFS nomme les terminus témoins :
- Rond-Point Liberté 6 → Terminus 7218 219 ;
- Terminus 7218 219 → Rond-Point Liberté 6.

Le même audit trouve une séquence publique intitulée « LIBERTÉ 6 OUAKAM » comportant 17 waypoints et terminant à « Terminus Ouakam ». Il précise que « Terminus 7218 219 » ne doit pas être assimilé à « Terminus Ouakam » sans preuve de correspondance. L'extraction OSM de référence ne contient pas de relation explicitement identifiée par le numéro 319.

Le catalogue actuel comporte déjà un traitement spécifique de la ligne 319 et des profils d'horaires/arrêts. Ce dossier ne modifie ni ne remplace ces données.

## Deux fiches Moovit directionnelles

### Liberté 6

- 26 arrêts ; le premier et le dernier sont libellés « Arrêt De Bus ».
- Semaine : 06:50–21:51 ; fréquence publiée : 17 min.
- Samedi et dimanche : 07:00–21:51 ; fréquence publiée : 27 min.
- Plusieurs appels sont génériques ; la séquence traverse notamment Stade Municipal, École 6, École des Officiers, Avenue Cheikh Anta Diop et Quartier Geille.
- Moovit décrit cette direction comme une ligne circulaire, ce qui ne suffit pas à valider une boucle officielle.

### Ouakam

- 27 arrêts ; départ « Route des Niayes / Av. Abdel Aziz », arrivée « Arrêt De Bus ».
- Semaine : 06:55–21:48 ; fréquence publiée : 19 min.
- Samedi et dimanche : 07:05–21:35 ; fréquence publiée : 29 min.
- Plusieurs appels sont génériques ; la séquence comporte notamment Hôpital Militaire, Lycée Mermoz, École des Officiers et Poste de Santé.

Les deux fiches partagent des repères géographiques dans un ordre opposé, mais les arrêts terminaux sont génériques sur les pages Moovit. Leurs amplitudes et fréquences diffèrent selon le sens.

## Contrôle de concordance

- Le couple de noms Liberté 6 ↔ Ouakam est corroboré par les deux fiches Moovit.
- La séquence Moovit « Ouakam » démarre à Route des Niayes / Av. Abdel Aziz et finit sur « Arrêt De Bus » ; elle ne permet pas de confirmer que cet arrêt terminal correspond au « Terminus 7218 219 » du GTFS.
- La séquence publique du dépôt et le GTFS ont des terminus nommés différemment (Terminus Ouakam vs Terminus 7218 219). Aucun identifiant d'arrêt commun ni preuve opérateur consultée ne ferme cette divergence.
- Les séquences ont des longueurs différentes : GTFS 23/24, Moovit 27/26, séquence publique 17 waypoints. Ces comptes peuvent compter des objets différents ; ils ne doivent pas être forcés à correspondre.
- Le site officiel DDD consulté expose une page d'information voyageurs, mais aucune grille ou fiche officielle 319 indépendante n'a été retrouvée dans ce contrôle.
- Le guide officiel de mobilité JOJ 2026 consulté présente une sélection de lignes DDD (01, 06, 07, 08, 09, 11, 23, 121) et ne fournit pas de validation exploitable de la ligne 319. Cette absence dans une sélection ne prouve pas l'absence de la ligne.

## Décision

Statut : TWO_SECONDARY_DIRECTIONS_FOUND / CORRIDOR_LABELS_COMPATIBLE / TERMINUS_UNMATCHED / NO_CURRENT_OPERATOR_TIMETABLE.

- Garder les fiches Moovit dans la documentation de recoupement seulement.
- Ne pas injecter leurs plages horaires ou fréquences dans le catalogue public.
- Ne pas remplacer le terminus GTFS « 7218 219 » par « Ouakam » sans identifiant d'arrêt ou confirmation DDD.
- Ne pas remodeler les 17 waypoints publics à partir des 26/27 arrêts Moovit.
- Conserver les données 319 déjà présentes dans le dépôt sans les toucher.
- Reprendre l'arbitrage seulement avec une grille DDD actuelle et une preuve d'identité du terminus.

## Sources

- Moovit, direction Liberté 6 : https://moovitapp.com/index/fr/transport_en_commun-line-319-Dakar-5996-1618037-18051463-0
- Moovit, direction Ouakam : https://moovitapp.com/index/fr/transport_en_commun-line-319-Dakar-5996-1618037-18051463-1
- Site officiel Dakar Dem Dikk : https://demdikk.sn/info-voyageurs/
- Guide officiel mobilité JOJ Dakar 2026 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- Audit GTFS et séquences historiques : docs/audit-ddd-lines-301-305-308-311-315-319-323-source-crosscheck-2026-12-02.md
