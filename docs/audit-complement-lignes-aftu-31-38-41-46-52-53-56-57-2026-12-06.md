# Complément de recherche — lignes AFTU 31, 38, 41, 46, 52, 53, 56 et 57 — 2026-12-06

## Périmètre

Complément documentaire au dossier `audit-horaires-manquants-ddd-aftu-2026-12-06.md`.
Aucune donnée de production, aucun affichage, aucun style, aucun compte à rebours et aucune donnée TER/BRT n'ont été modifiés.

## Inventaire des séquences déjà présentes dans le dépôt

Le fichier `src/data/mobility-lines.json` contient déjà une séquence de référence issue des fiches cartographiques AFTU pour chacune des huit lignes demandées :

| Ligne | Origine → destination actuellement enregistrées | Repères/waypoints | Source détaillée | Retour distinct validé dans ce catalogue |
|---|---|---:|---|---|
| 31 | Tally Icotaf x Route des Niayes → Hôpital Abass Ndao | 15 | https://aftu-senegal.org/map/dakar-urbain-ligne-31/ | Non |
| 38 | Cité des Enseignants → Sahm | 13 | https://aftu-senegal.org/map/dakar-urbain-ligne-38/ | Non |
| 41 | Petersen → Étage Madiale | 21 | https://aftu-senegal.org/map/dakar-urbain-ligne-41/ | Non |
| 46 | SDE Serigne Assane → Lat Dior | 20 | https://aftu-senegal.org/map/dakar-urbain-ligne-46/ | Non |
| 52 | Bountou Pikine → Keur Massar | 13 | https://aftu-senegal.org/map/dakar-urbain-ligne-52/ | Non |
| 53 | Keur Massar → Sébikotane | 16 | https://aftu-senegal.org/map/dakar-urbain-ligne-53/ | Non |
| 56 | Jaxaay 2 → Petersen | 12 | https://aftu-senegal.org/map/dakar-urbain-ligne-56/ | Non |
| 57 | Rufisque Gouye Mouride → Rond-point Liberté 6 | 14 | https://aftu-senegal.org/map/dakar-urbain-ligne-57/ | Non |

Attention : ces waypoints sont des séquences de corridors publiés, pas nécessairement des listes exhaustives de tous les quais. Pour la ligne 53, le catalogue signale déjà un conflit entre l'index AFTU (Keur Massar/Cité MTOA–UCAD) et la fiche détaillée (Keur Massar–Sébikotane). Pour la ligne 56, le catalogue conserve la différence Jaxaay 2 dans l'index général contre Jaxaay 1 dans la fiche détaillée.

## Horaires tiers trouvés mais non intégrables en l'état

Des pages Moovit/TransitByCity/TransitRun publient des horaires ou fréquences pour plusieurs numéros. Le rapprochement avec le corridor AFTU officiel n'est pas suffisamment établi :

- **31** : Moovit décrit Gueule Tapée–Pikine (45/46 arrêts), alors que l'index AFTU courant publie SAHM–Serigne Assane. La fiche ne peut pas être rattachée sans preuve de changement de numérotation/corridor.
- **38** : Moovit décrit Terminus 38–72–Gueule Tapée (52 arrêts), alors que l'index AFTU publie Lat-Dior–Diamalaye et le catalogue détaillé AFTU Cité des Enseignants–Sahm. Incompatibilité de terminus.
- **41** : Moovit/TransitByCity décrivent une fiche commençant à Avenue Petersen et allant vers Guédiawaye/Gadaye ; l'index AFTU publie Gadaye–Ouakam Baye. La correspondance n'est pas démontrée.
- **46** : Moovit décrit Guédiawaye–Rebeuss, alors que l'index AFTU publie Lat-Dior–Almadies. La fiche de fréquence 20 min en semaine / 30 min le week-end ne doit pas être utilisée pour la ligne officielle 46 sans preuve d'identité.
- **52** : les pistes tierces décrivent Baux Maraîchers–Keur Massar, alors que l'index AFTU publie Keur Massar–Sébikotane. Terminus différents.
- **53** : TransitByCity décrit Terminus 53–315–Sébikotane, tandis que l'index AFTU courant indique Keur Massar (Cité MTOA)–UCAD. Le conflit de corridor déjà signalé demeure ouvert.
- **56** : Moovit décrit Avenue Petersen–Keur Massar/Rebeuss, alors que l'index AFTU publie Liberté 6–Rufisque. Ne pas rattacher les horaires de 05:20–21:50 / 15 min à la ligne AFTU 56 officielle sans résolution.
- **57** : le dépôt possède déjà `src/data/aftu-57-directions.json` et deux jeux `weekly-cells/aftu-57-inbound.json` / `aftu-57-outbound.json`, construits depuis des pages Moovit Rufisque–Liberté 6. L'index AFTU courant publie toutefois SAHM–COMICO, tandis que le catalogue de détail du dépôt donne Rufisque Gouye Mouride–Rond-point Liberté 6. Cette contradiction est critique : les profils horaires et les séquences 57 existants ne doivent pas être considérés comme validés pour la ligne 57 tant que le bon corridor n'est pas identifié.

## Sources web relevées le 6 décembre 2026

- Index AFTU officiel, lignes 31/38/41/46/52/53/56/57 : https://aftu-senegal.org/infos-pratiques/
- Moovit ligne 31, Gueule Tapée–Pikine : https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-1
- Moovit ligne 38, Terminus 38–72–Gueule Tapée : https://moovitapp.com/index/fr/transport_en_commun-line-38-Dakar-5996-1618038-18051523-0
- TransitRun ligne 38 : https://transitrun.com/fr/public-transit-line_38_226932
- TransitByCity ligne 41 : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/41/
- Moovit ligne 41 : https://moovitapp.com/index/fr/transport_en_commun-time-41-Dakar-5996-1618038-18051450-4256220-0
- TransitByCity ligne 46 : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/46/
- Moovit ligne 46 : https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-0
- TransitByCity ligne 53 : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/53/
- Moovit ligne 56 : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-0
- Moovit ligne 57 : https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-0

## Décisions et besoins utilisateur

1. Ne pas demander à l'utilisateur de retranscrire les huit lignes depuis zéro : le dépôt contient déjà un premier corridor pour chacune.
2. Les données existantes de la ligne 57 doivent être mises en quarantaine logique dans les recherches futures tant que SAHM–COMICO vs Rufisque–Liberté 6 n'est pas résolu. Ne pas modifier le fichier actif sans procédure de données isolée et tests.
3. Les horaires Moovit/TransitByCity/TransitRun dont les terminus ne correspondent pas aux corridors AFTU publiés restent des pistes, pas des horaires confirmés.
4. Le complément utilisateur le plus utile est la liste des arrêts réellement desservis dans le sens retour pour les lignes 31, 38, 41, 46, 52, 53, 56 et 57, ainsi que toute différence d'itinéraire entre aller et retour.
5. Pour les horaires, rechercher en priorité une grille horaire par terminus et par sens, ou des départs d'ancrage observés/documentés. Une fréquence seule permet d'indiquer un intervalle, mais ne permet pas de déduire une heure de départ exacte.
6. Toute future intégration devra se limiter aux données, être isolée dans une branche/PR et passer les tests de non-régression de l'affichage actuel.

## État

- Audit complémentaire uniquement.
- Code d'affichage modifié : non.
- Données horaires de production modifiées : non.
- Horaires tiers intégrés : non.
- TER/BRT modifiés : non.
