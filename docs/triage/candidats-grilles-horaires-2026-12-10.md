# Candidats de grilles horaires — contrôle documentaire du 10 décembre 2026

**Règle :** ce relevé ajoute des pistes de recherche uniquement. Aucun horaire ni séquence existant n'est modifié. Les grilles complètes ne seront intégrées qu'après extraction intégrale, correspondance rang par rang et tests automatisés.

## DDD 7 — grille semaine déjà présente, ne pas refaire

Le dépôt contient déjà deux fiches horaires DDD 7 dans `src/data/bus-sheets/` :
- `ddd-7-outbound.json` : 27 rangs, `weekdays.nextUntranscribedOrigin = null` ;
- `ddd-7-inbound.json` : 29 rangs, `weekdays.nextUntranscribedOrigin = null`.

Les deux fiches portent les mêmes URL de tableaux horaires par arrêt que les pages Moovit consultées. Les grilles de semaine sont donc déjà transcrites jusqu'au bout dans le dépôt et prises en charge par le catalogue de fiches horaires. Elles ne doivent pas être recopiées ni remplacées. Aucun bloc `weekend` n'est présent dans ces fiches : les samedis et dimanches restent à obtenir/valider par arrêt.

**Décision : semaine déjà couverte dans le dépôt ; chantier restant = grille week-end.**

## DDD 6 — deux grilles de semaine à compléter, source complète disponible

Le dépôt contient déjà `src/data/weekly-cells/ddd-6-outbound.json` (69 rangs) et `ddd-6-inbound.json` (71 rangs). Ces fichiers indiquent encore des départs non transcrits :
- outbound : `nextUntranscribedOrigin = 04:50` ;
- inbound : `nextUntranscribedOrigin = 05:40`.

Les deux pages Moovit exposent les tableaux par arrêt en semaine :
- Terminus 6 - 79 → Gare Palais : https://moovitapp.com/index/fr/transport_en_commun-time-6-Dakar-5996-1618037-18051421-4256164-0
- Gare Palais → Terminus 6 - 79 : https://moovitapp.com/index/fr/transport_en_commun-time-6-Dakar-5996-1618037-18051421-4256165-0

Les pages donnent aussi des plages de service distinctes selon les jours. Elles ne fournissent toutefois, dans les tableaux consultés, que les heures par arrêt de semaine ; les horaires de service du samedi et du dimanche ne sont pas des grilles par arrêt.

**Décision : priorité immédiate de complétion en staging.** Il faut compléter uniquement les départs après les curseurs déjà enregistrés, garder les profils existants inchangés, puis valider les 69/71 cellules par course et les bornes. Ne jamais écraser les profils déjà présents. Le week-end reste séparé.

## AFTU 67 — candidat prioritaire le plus complet à ce stade

Le dépôt contient déjà `src/data/aftu-67-directions.json` avec deux séquences ordonnées de 71 rangs :
- sens Espi → Poste De Sante, correspondant à la page « Ouakam » ;
- sens École 6 → Espi, correspondant à la page « Rufisque ».

Deux tableaux horaires par arrêt sont publiés pour les jours de semaine :
- Espi → Poste De Sante : https://moovitapp.com/index/fr/transport_en_commun-time-67-Dakar-5996-1618038-18051510-4256341-0
- École 6 → Espi : https://moovitapp.com/index/fr/transport_en_commun-time-67-Dakar-5996-1618038-18051510-4256340-0

Les plages indiquées par les pages correspondent aux résumés déjà enregistrés dans le JSON du dépôt :
- Espi → Poste De Sante : semaine 05:10–22:52 ; week-end 05:20–22:45 ;
- École 6 → Espi : semaine 05:20–22:56 ; week-end 05:30–22:44.

Les deux pages affichent des matrices par arrêt en semaine et indiquent une dernière mise à jour au **31 août 2026**. La consultation n'a pas établi de tableau complet de samedi et dimanche, seulement les plages opérationnelles week-end.

**Décision : meilleur candidat pour une extraction de grilles complètes par arrêt, semaine, dans les deux sens. Pas encore intégré.**

**Réserve de réutilisation :** les tableaux sont consultables publiquement, mais les droits de copie et de republication des horaires détaillés n'ont pas été établis. Aucun tableau complet n'est recopié dans le dépôt ni dans l'application. Il faut obtenir une autorisation/licence ou une grille opérateur équivalente avant toute transcription destinée à être redistribuée. Les vérifications actuelles portent sur l'existence des matrices, les sens, les bornes publiées et le nombre de rangs, pas sur une autorisation de réutilisation. Les 71 colonnes de chaque course doivent être extraites intégralement, puis comparées à la séquence locale rang par rang. Chaque course doit passer les contrôles de format, cellules, ordre monotone et bornes horaires. Les jours de week-end restent en attente d'une grille source complète.

## AFTU 71 — candidat fort pour les heures par arrêt en semaine

Le dépôt contient déjà `src/data/aftu-71-directions.json` avec deux séquences ordonnées :
- 54 rangs dans le sens Terminus 71 → Bvard. Canal 4 / Rue Fn-32 ;
- 55 rangs dans le sens Rocade Bel Air / Route De Fann → Terminus 71.

Les pages horaires Moovit consultées affichent deux tableaux par arrêt, avec les mêmes listes et le même ordre de rangs que les deux séquences du dépôt :
- sens Terminus 71 → Bvard. Canal 4 / Rue Fn-32 : https://moovitapp.com/index/fr/transport_en_commun-time-71-Dakar-5996-1618038-18051517-4256354-0
- sens Rocade Bel Air / Route De Fann → Terminus 71 : https://moovitapp.com/index/fr/transport_en_commun-time-71-Dakar-5996-1618038-18051517-4256355-0

Les pages indiquent respectivement les plages opérationnelles suivantes :
- premier sens : semaine 05:20–22:30 ; week-end 05:30–22:30 ;
- second sens : semaine 05:25–22:25 ; week-end 05:35–22:18.

La page horaire du sens Fann Hock affiche une mise à jour au **7 décembre 2026** ; celle du sens Keur Massar au **31 août 2026**. Les deux tableaux donnent des heures par arrêt en semaine. En revanche, la consultation effectuée n'a pas établi une grille complète samedi et dimanche, seulement les plages opérationnelles du week-end. Les fréquences déjà enregistrées dans le JSON du dépôt ne doivent pas être remplacées par une interprétation du tableau.

**Décision : candidat prioritaire pour transcription en staging, semaine uniquement. Pas encore validé pour intégration.** Il faut extraire les deux tableaux complets sans perte, contrôler les 54 et 55 colonnes à chaque départ, l'ordre monotone, les premiers/derniers départs, les jours applicables et les empreintes des séquences. Le week-end reste incomplet.

## AFTU 62 — résumé de service confirmé, mais pas de nouvelle grille par arrêt

La page TransitByCity consultée décrit une direction de 68 arrêts, avec 04:20–21:50 et 15 min en semaine, 04:40–22:10 et 25 min le week-end :
https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/62/

Ce résumé concorde avec le résumé de service déjà présent dans `src/data/aftu-62-directions.json` pour l'un des sens. La page consultée ne fournit pas de matrice horaire par arrêt. Elle ne justifie donc aucun nouvel horaire à chaque rang. L'autre sens et les différences de terminus doivent être recoupés séparément.

**Décision : corroboration d'une cadence déjà enregistrée, pas de nouveau jeu de données stop_times.**

## AFTU 64 — résumé de service et séquence, mais pas de nouvelle grille par arrêt

La page TransitByCity décrit 61 arrêts, une direction Espi → Arrêt De Bus, et les plages 04:20–21:50 / 15 min en semaine, 04:30–21:50 / 20 min le week-end :
https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/64/

La page Moovit de l'autre direction affiche également 61 arrêts et une plage 04:20–21:50 / 15 min en semaine, 04:30–21:50 / 20 min le week-end :
https://moovitapp.com/index/fr/transport_en_commun-line-64-Dakar-5996-1618038-18051467-0

Ces pages exposent des horaires de service et des fréquences, pas une grille complète par arrêt. De plus, l'association des noms de terminus aux identifiants de sens du catalogue demande un contrôle rang par rang. Les résumés ne doivent pas être injectés comme des heures d'arrêt.

**Décision : piste de corroboration des cadences, pas de grille horaire complète à intégrer.**

## Contrôles et limites

- AFTU 71 : 54 + 55 rangs ; tableaux horaires par arrêt repérés dans les deux sens ; transcription complète non encore réalisée ; week-end par arrêt non documenté dans les pages ouvertes.
- AFTU 62 : 68 arrêts sur la page consultée ; résumé de service seulement.
- AFTU 64 : 61 arrêts par direction dans les pages consultées ; résumé de service seulement.
- Aucune donnée candidate n'a été ajoutée aux fichiers `weekly-cells` ou aux panneaux voyageurs.
- Aucune donnée de production n'a été modifiée.

## Ordre de traitement suivant

1. Extraire intégralement les deux tableaux AFTU 71 dans un fichier de staging sans toucher au JSON actuel.
2. Exécuter un validateur indépendant : nombre de rangs par sens, nombre de cellules par course, absence de trous, format HH:MM, monotonie par rang, monotonie des départs, bornes temporelles, jours et exceptions.
3. Comparer les signatures de séquence à `aftu-71-directions.json` et bloquer la candidate si une seule position diffère.
4. Chercher une grille week-end complète ou obtenir la grille opérateur ; ne pas extrapoler depuis la fréquence.
5. Étendre ensuite le même processus aux lignes 62 et 64, après clarification des correspondances de terminus et de sens.
