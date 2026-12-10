# Recherche accélérée des lignes sans aller/retour ou horaires — 2026-12-10

## Règles

Ce relevé est une couche de recherche. Les pages d'agrégateurs ne deviennent pas des horaires opérateur certifiés. Une séquence ne peut être rattachée à une ligne commerciale que si les terminus et le corridor concordent. Les libellés génériques « Arrêt De Bus » sont conservés comme occurrences, jamais renommés par supposition.

Aucun composant, style, réseau TER/BRT ou donnée de production n'est modifié par ce relevé.

## Résultats qui peuvent être réutilisés

### AFTU 57 — déjà couvert dans le dépôt

- Fiche AFTU : Rufisque Gouye Mouride / Marché Colobane Rufisque → Rond-point Liberté 6.
- Moovit documente les deux sens : 56 arrêts Terminus 57 → Route des Niayes / Av. Abdel Aziz et 57 arrêts en retour.
- Les deux fichiers de séquences et les deux transcriptions horaires existent déjà dans le dépôt :
  - `src/data/aftu-57-directions.json`
  - `src/data/weekly-cells/aftu-57-outbound.json`
  - `src/data/weekly-cells/aftu-57-inbound.json`
- Grilles transcrites : départs semaine 04:40–21:00, fréquence annoncée 10 min ; week-end 05:10–20:55, 15 min à l'aller. Retour : plage 04:50–20:52 en semaine, 13 min ; 05:00–21:00 le week-end, 16 min.
- Décision : ne pas recréer les données. Contrôler leur présence effective dans le tableau et garder distinctes les fréquences et les heures exactes.
- Recoupement technique complémentaire : la fiche AFTU et un relevé indépendant récent confirment le corridor Rufisque Gouye Mouride ↔ Liberté 6. Les deux séquences du dépôt correspondent exactement aux signatures FNV-1a des grilles (`3022445929` aller, `745781015` retour) : 56 et 57 arrêts, avec 30/21 profils aller (semaine/week-end) et 22/20 profils retour. Chaque profil contient autant de temps écoulés que d'arrêts ; les grilles sont donc raccordées à la bonne séquence et ne doivent pas être dupliquées.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-57/ ; https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-1 ; grilles Moovit time-57 correspondantes.

### AFTU 41 — séquences et horaires trouvés, mais déjà en quarantaine

- Fiche AFTU : Petersen → Étage Madiale.
- Moovit documente deux séquences distinctes : 60 arrêts Petersen → « Arrêt De Bus » et 61 arrêts retour. Les pages horaires fournissent les départs et les profils par arrêt.
- Horaires de départ publiés par Moovit :
  - Petersen → Guédiawaye : semaine 05:30–22:47, intervalle affiché 17 min ; week-end 05:50–22:38, 28 min.
  - Guédiawaye → Petersen : semaine 05:20–22:50, 15 min ; week-end 05:40–22:45, 25 min.
- Le fichier `src/data/aftu-41-directions.json` existe déjà et porte `sourceStatus: unverified-terminal-crosswalk`. Il ne doit pas être activé tant que le dernier arrêt générique n'est pas raccordé sans ambiguïté à Étage Madiale.
- Décision : conserver en quarantaine ; ne pas refaire la transcription. Une confirmation du terminus permettrait de passer rapidement à l'intégration.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-41/ ; https://moovitapp.com/index/fr/transport_en_commun-line-41-Dakar-5996-1618038-18051450-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-41-Dakar-5996-1618038-18051450-1 ; horaires https://moovitapp.com/index/fr/transport_en_commun-time-41-Dakar-5996-1618038-18051450-4256220-0 et https://moovitapp.com/index/fr/transport_en_commun-time-41-Dakar-5996-1618038-18051450-4256221-0.

## Lignes avec parcours tiers trouvés mais non rattachables sans correction

### AFTU 31

- Fiche AFTU : Tally Icotaf × Route des Niayes → Hôpital Abass Ndao.
- Moovit décrit une autre fiche 31 Gueule-Tapée/Pikine, avec 46 arrêts dans un sens et 45 dans l'autre. Le corridor et les terminus ne concordent pas avec la fiche AFTU.
- Décision : ne pas injecter la séquence Moovit ni ses horaires dans la ligne 31. Rechercher un relevé des arrêts correspondant au corridor Tally Icotaf–Abass Ndao.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-31/ ; https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-1 ; https://moovitapp.com/index/fr/transport_en_commun-map-31-Dakar-5996-1618038-18051482-0.

### AFTU 46

- Fiche AFTU : SDE Serigne Assane → Lat Dior.
- Moovit documente Guédiawaye ↔ Rebeuss, avec 71 arrêts dans un sens et 66 dans l'autre et des horaires de départ distincts. Il s'agit d'un corridor différent.
- Décision : ne pas rattacher les grilles Moovit à la ligne commerciale AFTU 46 tant que le conflit de terminus n'est pas résolu.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-46/ ; https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-1.

### AFTU 52

- Fiche AFTU : terminus Beaux Maraîchers → Jaxaay (fiche détaillée) ; l'index d'information voyageurs présente aussi Bountou Pikine → Keur Massar.
- Moovit décrit Gare Baux Maraîchers → Garage Keur Massar, 49 arrêts, avec 05:50–21:00 et 13 min en semaine, 06:00–20:44 et 17 min le week-end.
- Les terminus ne sont pas strictement identiques à la fiche détaillée AFTU. La grille Moovit est une piste de rapprochement, pas une autorisation d'affichage.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-52/ ; https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0.

### AFTU 53

- Fiche AFTU : Keur Massar (Marché) → Sébikotane.
- Moovit propose Lac Rose → Sébikotane, avec 96 arrêts et une grille de départs détaillée ; départs affichés 06:00–21:52, 14 min en semaine et 06:10–22:00, 19 min le week-end.
- Le terminus de départ Moovit (Lac Rose) ne correspond pas au terminus AFTU (Keur Massar Marché). Ne pas rattacher les heures ou séquences avant réconciliation du corridor.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-53/ ; https://moovitapp.com/index/fr/transport_en_commun-line-53-Dakar-5996-1618038-18051484-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-53-Dakar-5996-1618038-18051484-1 ; horaires https://moovitapp.com/index/fr/transport_en_commun-time-53-Dakar-5996-1618038-18051484-4256289-0.

### AFTU 69

- Fiche AFTU : Diamalaye → Namora via Parcelles, Camberène, Bountou Pikine, Poste Thiaroye et Keur Massar.
- Moovit documente deux listes distinctes : 56 arrêts vers « Parcelles Assainies » et 57 vers « Tivaouane Peul », avec horaires de service par sens :
  - vers Parcelles : semaine 04:50–22:49, 13 min ; week-end 05:00–22:51, 17 min.
  - vers Tivaouane Peul : semaine 04:55–22:47, 16 min ; week-end 05:05–22:56, 21 min.
- Les itinéraires parcourent des secteurs compatibles avec la fiche AFTU, mais Moovit donne des terminus « Arrêt De Bus » / « Terminus 39 - 69 » qui ne sont pas raccordés formellement à Diamalaye / Namora. Les deux sens sont donc des candidats, pas des données activables.
- Sources : https://aftu-senegal.org/map/dakar-urbain-ligne-69/ ; https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1 ; https://transitrun.com/fr/public-transit-line_69_226970.

## DDD — pistes nouvelles

### DDD 311

- Moovit publie deux itinéraires directionnels du même service circulaire Lac Rose ↔ Route Nationale 1, chacun avec 42 arrêts, et des plages de départ différentes :
  - Lac Rose : semaine 07:00–20:00, 30 min ; samedi 07:30–19:30, 45 min ; dimanche non opérationnel.
  - RN1 : semaine 06:30–20:00, 30 min ; samedi 07:00–19:45, 45 min ; dimanche non opérationnel.
- Cette piste peut compléter l'audit GTFS où une direction n'avait pas de courses valides, mais les arrêts restent principalement génériques et doivent être rapprochés des fiches de la ligne 311 avant intégration.
- Sources : https://moovitapp.com/index/fr/transport_en_commun-line-311-Dakar-5996-1618037-18051435-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-311-Dakar-5996-1618037-18051435-1 ; https://moovitapp.com/index/fr/transport_en_commun-time-311-Dakar-5996-1618037-18051435-4256191-0.

### DDD 323

- Moovit documente un circuit « Case Ba – Sham » de 53 arrêts, annoncé circulaire, avec 04:30–20:50 et 28 min en semaine, 05:00–20:46 et 43 min le samedi, 05:30–20:23 et 47 min le dimanche.
- Une boucle circulaire ne doit pas être artificiellement découpée en Aller/Retour. La liste contient de nombreux arrêts génériques. La grille horaire complète et le raccordement au catalogue DDD restent à confirmer.
- Source : https://moovitapp.com/index/fr/transport_en_commun-line-323-Dakar-5996-1618037-18051461-1.

## Ordre de traitement accéléré

1. **Contrôle d'intégration 57** : les deux sens et leurs transcriptions sont déjà présents ; vérifier leur exposition réelle dans le tableau.
2. **Résoudre le terminus 41** : toutes les listes et les horaires sont déjà réunis dans le fichier existant ; c'est le candidat le plus proche d'une activation.
3. **Réconcilier 69** : deux listes et deux profils horaires trouvés, mais terminus Moovit à confirmer face à Diamalaye/Namora.
4. **Récupérer le corridor exact 31 et 46** : les fiches AFTU officielles contredisent les fiches Moovit trouvées.
5. **Arbitrer 52 et 53** : terminus divergents entre fiches officielles et agrégateurs.
6. **DDD 311/323** : utiliser les nouveaux itinéraires comme pistes, sans activer de compteurs avant confirmation des arrêts et de la structure circulaire.

## Garde-fous

- Aucun retour fabriqué en inversant une liste aller.
- Aucun horaire exact déduit d'une fréquence seule.
- Aucune source ou URL externe ne doit être affichée aux voyageurs ; les URLs ci-dessus restent dans la documentation interne du dépôt.
- Aucune donnée incertaine ne doit alimenter le routeur ou le tableau voyageurs.
