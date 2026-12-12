# Audit des directions manquantes et des correspondances d'arrêts DDD/AFTU — 2026-12-06

## Périmètre et protection

Audit documentaire ajouté sur une branche distincte, issue de `main` au commit `bdac1207b5a61687b8729be4bf85fb8b130b9f87` (fusion du PR #302).

Aucun fichier de production n'est modifié : ni catalogue actif, ni itinéraire, ni horaire, ni calcul, ni composant d'affichage, ni style, ni TER/BRT. Le PR #301 reste la référence visuelle. Ce document ne corrige volontairement aucun numéro de ligne : il enregistre les conflits avant toute affectation.

## 1. Découverte bloquante : décalage du catalogue AFTU

L'index public AFTU consulté le 6 décembre 2026 et `AFTU_PUBLIC_LINE_CATALOG` dans `src/domain/publicBusLineCatalog.ts` ne concordent plus sur les numéros à partir de la ligne 45.

Exemples directement vérifiables :

| Corridor | Index AFTU actuel | Catalogue de l'application |
|---|---:|---:|
| SDE Serigne Assane – Lat Dior | 45 | 46 |
| Lat Dior – Almadies | 46 | 47 |
| Cité Serigne Mansour – Lat Dior | 47 | 48 |
| Gadaye – Ngor | 48 | 49 |
| Petersen – Malika Cimetière | 49 | 50 |
| Jaxaay – Gare des Baux Maraîchers | 50 | 51 |
| Bountou Pikine – Keur Massar | 51 | 52 |
| Keur Massar – Sébikotane | 52 | 53 |
| Keur Massar (Cité MTOA) – UCAD | 53 | 54 |
| Rufisque Sonadis – Petersen | 54 | 55 |
| Jaxaay 2 – Petersen | 55 | 56 |
| Liberté 6 – Rufisque | 56 | 57 |
| Sahm – Comico | 57 | 58 |
| Diamalaye – Cité Gendarmerie | 58 | 59 |

Le même décalage se prolonge sur les corridors suivants (ex. Colobane–Bargny : index 59 / application 60 ; Almadies–Keur Massar : index 60 / application 61 ; UCAD–Jaxaay : index 83 / application 84 ; APIX–Dougar : index 89 / application 90 dans la séquence des fiches). La fin de l'index présente en outre une discontinuité de numérotation autour de 90/91 qui doit être vérifiée.

**Conséquence :** un fichier nommé `aftu-57-directions.json` ne prouve pas qu'il concerne la ligne commerciale 57 de l'index courant. Il décrit le corridor Rufisque–Liberté 6, que l'index courant classe ligne 56. Le corridor Sahm–Comico est affiché comme ligne 57 dans l'index. Le fichier `aftu-58-directions.json` décrit Fass Mbao–Sahm, tandis que l'index courant classe la ligne 58 Diamalaye–Cité Gendarmerie. Les grilles existantes 57/58 ne doivent donc pas être déplacées, renommées ou réutilisées avant rapprochement humain et tests.

## 2. Inventaire technique des directions AFTU incomplètes

Lecture du catalogue et des sources directionnelles de `main` :

- Des profils distincts avec grille et séquence dans les deux sens existent déjà pour plusieurs entrées : notamment 30, 57, 58, 62, 64, 65, 67, 68, 71 et 75 ; les fichiers 42 et 60 disposent aussi de fiches hebdomadaires directionnelles séparées. Ces acquis doivent être conservés.
- Les entrées suivantes ne disposent que d'un seul sens exploitable dans le tableau de lignes actuel (l'autre sens n'a pas de séquence appariée dans le registre) : **2, 3, 4, 5, 24, 25, 27, 28, 29, 31, 32, 33, 34, 35, 36, 38, 39, 40, 41, 43, 44, 46, 47, 48, 49, 51, 53, 54, 55, 59, 61, 62, 63, 65, 66, 68, 70, 71, 72, 73, 75, 76, 77 et 78** (numéros tels qu'ils figurent dans le catalogue du dépôt, pas validation de la numérotation commerciale).
- Les entrées **74 et 80** ont explicitement un itinéraire sortant et un retour vide dans `busBoardCatalog.ts`.
- Les entrées **1, 26, 37, 45, 50, 52, 56, 69 et 85** n'ont pas de paire exploitable qui corresponde sans ambiguïté aux terminus du catalogue actuel. Certaines ont un tracé partiel ou un corridor voisin ; cela ne suffit pas à attribuer un compte à rebours.
- Les entrées **86 et 87** ont des listes de points dans leurs fichiers directionnels, mais `busBoardCatalog.ts` les rend indisponibles avec le motif « Variante à confirmer ». Elles ne doivent pas être réactivées par simple ajout d'horaires.
- Le code 85 est exclu du chargement des fichiers directionnels car la fiche porte le statut non attribué `85-unverified`.

Cette liste est une lecture du registre de production actuel. Les numéros 45+ sont affectés par le décalage officiel décrit au §1 ; ils ne doivent pas être communiqués comme des lignes commerciales confirmées avant correction du crosswalk.

## 3. Arrêts retrouvés pour les premiers corridors à recouper

### AFTU 31 — Tally Icotaf / Route des Niayes ↔ Hôpital Abass Ndao

La fiche de référence du dépôt contient 15 repères dans l'ordre publié : Terminus Tally Icotaf × Route des Niayes (Pikine), Tally Icotaf, Sortie Pikine, Khourounar, Cité Lobatt Fall, branche Est de l'autoroute, échangeur Patte d'Oie, pont Stade LSS, avenue Hyacinthe Thiandoum, giratoire Liberté VI, Piste d'envol, route du Collège Sacré-Cœur, boulevard Dial Diop, canal de la Gueule Tapée, terminus Hôpital Abass Ndao.

Moovit expose deux listes directionnelles distinctes :
- Av. Malicky / Route de Niaye → Bvar. Tapée / Av. Diop (45 arrêts).
- Bvar. Tapée / Rue 18 → Av. Malicky / Route de Niaye (46 arrêts).

Les deux sens existent donc comme sources de recherche. Leurs terminus doivent encore être rapprochés précisément des libellés AFTU Tally Icotaf et Hôpital Abass Ndao avant intégration.

### AFTU 38 — Cité des Enseignants ↔ Sahm

La fiche du dépôt contient 13 repères : Cité Enseignants, PAI, Golf Fadia, Case Ba, Police Parcelles, Patte d'Oie, Grand Yoff, Castors, Bourguiba, École Police, Rond-point Fann, UCAD, terminus Sahm.

Moovit fournit deux listes :
- Terminus 38–72 → Bvar. Tapée / Rue 18 (52 arrêts).
- Bvar. Tapée / Av. Diop → Terminus 38–72 (53 arrêts).

Ces deux listes sont des pistes directionnelles, mais les noms de terminus ne sont pas identiques à « Cité des Enseignants » et « Sahm ». Ne pas les attacher avant vérification du corridor et des arrêts intermédiaires.

### AFTU 41 — Petersen ↔ Étage Madiale

La fiche du dépôt contient 21 repères : Petersen, Allées Papa Gueye Fall, avenue Malick Sy, échangeur Cyrnos, Môle 10, rond-point Môle 8, rond-point SCOA, boulevard du Centenaire, CAPA, marché aux poissons, Bountou Pikine, Tally Boumack, Route des Niayes, rue 10 prolongée, Police Guédiawaye, Station Touré, quartier Cheikh Wade, Marché Ndiarème, Baye Laye, Daroukhane, terminus Étage Madiale.

Moovit publie une direction depuis Avenue Petersen, 15 vers un arrêt générique (60 arrêts), et une page opposée doit être contrôlée pour confirmer le retour vers Petersen. L'arrêt terminal générique ne suffit pas à prouver « Étage Madiale ».

### AFTU 45/46 et 51–58 — numéros à ne pas mélanger

Les fiches détaillées du dépôt et les pages cartographiques AFTU conservent plusieurs corridors qui ne sont pas sous le même numéro que l'index courant. Exemples :
- La fiche détaillée intitulée ligne 46 décrit SDE Serigne Assane → Lat Dior ; l'index courant place ce corridor à la ligne 45.
- La fiche détaillée ligne 52 décrit Baux Maraîchers → Bountou Pikine → Route des Niayes → Yeumbeul → Hôpital/Station Keur Massar → Jaxaay ; l'index courant distingue ligne 51 Bountou Pikine–Keur Massar et ligne 52 Keur Massar–Sébikotane.
- La fiche détaillée ligne 53 décrit Keur Massar (Marché) → P11 → Tivaouane Peulh → Niacourab → Niagues → Ndiakhirate → Keur Ndiaye Lo → Hôpital Youssou Mbargane → Dangou → Sonadis → Bargny → Diamniadio → Sébikotane ; l'index courant affiche ce corridor sous 52 et réserve 53 à Keur Massar (Cité MTOA)–UCAD.
- La fiche détaillée ligne 56 décrit Jaxaay 1 → Cité Mame Dior → Shell Keur Massar → Poste Thiaroye → Bountou Pikine → Cambérène → Patte d'Oie → Malick Sy → Petersen ; l'index courant indique Jaxaay 2–Petersen à la ligne 55.
- La fiche détaillée ligne 57 décrit Rufisque Gouye Mouride → Poste courant → boulevard Maurice Guèye → RN1 → Keur Mbaye Fall → Keur Massar → Poste Thiaroye → Bountou Pikine → Cambérène → Pont de l'Émergence → Grand Yoff → Hyacinthe Thiandoum → Liberté 6 ; l'index courant classe Liberté 6–Rufisque à la ligne 56 et Sahm–Comico à la ligne 57.
- La fiche détaillée ligne 58 décrit Fass Mbao (Rail-Ba) → RN1 → Fass Mbao → Sicap Mbao → Diamaguène → Poste Thiaroye → Péage → échangeur Hann → Bourguiba → École Normale → UCAD → Sahm ; l'index courant classe la ligne 58 Diamalaye–Cité Gendarmerie.

Aucune de ces séquences ne doit être déplacée vers un autre numéro sur la seule base du numéro du fichier.

## 4. DDD — arrêts aller/retour retrouvés et réserves

- **217/218 :** la page officielle DDD publie les mêmes 15 repères pour les deux lignes, sous des intitulés commerciaux différents. Les pages Moovit 217/218 consultées annoncent des terminus Rufisque/Stade Municipal ou Rufisque/Aéroport, incompatibles avec les terminus officiels Thiaroye/Ouakam et Thiaroye/Aéroport LSS. Les arrêts Moovit ne sont donc pas rattachés à ces deux lignes.
- **219 :** DDD publie Daroukhane ↔ Ouakam et une séquence de repères entre ces terminus. Moovit publie une direction Gare routière Daroukhane → Rue Okm 282,222 (83 arrêts) et une autre Stade Municipal → Gare routière Daroukhane (80 arrêts). Les deux pages sont utiles, mais le second départ Stade Municipal et la séquence intermédiaire ne concordent pas assez avec la fiche DDD pour remplacer les arrêts officiels. Le retour exact Ouakam → Daroukhane reste à confirmer.
- **228 :** DDD publie Rufisque ↔ Yenne. Moovit expose deux listes de 53 arrêts entre Terminus Rufisque et Toubab Dialaw. Toubab Dialaw peut être un repère de la zone de Yenne, mais l'équivalence de terminus doit être confirmée. La source horaire détaillée disponible précédemment ne fournissait pas deux grilles de départs symétriques ; ne pas inventer l'ancre du retour.

Le dépôt contient par ailleurs des lacunes GTFS historiques sur DDD 311 et 323. Le calendrier historique PassBi expiré en 2023, même projeté en calendrier roulant, ne constitue pas une preuve d'horaires actuels.

## 5. Ordre de traitement sans régression

1. Établir un crosswalk AFTU index actuel ↔ fiches cartographiques ↔ codes du dépôt, en conservant chaque corridor existant dans sa propre source.
2. Pour chaque ligne commerciale, valider séparément les arrêts aller et retour ; une liste inversée automatiquement n'est pas une preuve de retour.
3. Vérifier les heures de départ par sens. Une fréquence seule ne permet pas de fabriquer un compte à rebours exact.
4. Ajouter uniquement les données confirmées dans une couche isolée et des tests de données, sans toucher à l'interface ni aux horaires déjà validés.
5. Contrôler que les comptes à rebours restent fixes, non défilants, avec le rendu du PR #301.
6. Exécuter tous les tests et ne fusionner qu'après succès.

## Sources consultées

- Index AFTU : https://aftu-senegal.org/infos-pratiques/
- Fiches AFTU 52, 53, 56, 57 et 58 : https://aftu-senegal.org/map/dakar-urbain-ligne-52/ ; https://aftu-senegal.org/map/dakar-urbain-ligne-53/ ; https://aftu-senegal.org/map/dakar-urbain-ligne-56/ ; https://aftu-senegal.org/map/dakar-urbain-ligne-57/ ; https://aftu-senegal.org/map/dakar-urbain-ligne-58/
- Moovit 31 aller/retour : https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-31-Dakar-5996-1618038-18051482-1
- Moovit 38 aller/retour : https://moovitapp.com/index/fr/transport_en_commun-line-38-Dakar-5996-1618038-18051523-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-38-Dakar-5996-1618038-18051523-1
- Moovit 41 : https://moovitapp.com/index/fr/transport_en_commun-line-41-Dakar-5996-1618038-18051450-0
- Moovit 46 : https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-1
- Moovit 52 : https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0
- TransitByCity 53 : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/53/
- Moovit 56 : https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-1
- Moovit 69 : https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-0 ; https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1
- DDD officiel : https://demdikk.sn/reseau-urbain-dakar/
- Moovit 217/218/219/228 : pages directionnelles des lignes 217, 218, 219 et 228 sur https://moovitapp.com/

## État de cette passe

- Audit documentaire isolé : oui.
- Données et code de production modifiés : non.
- Affichage, styles, TER/BRT modifiés : non.
- Fusion ou déploiement demandé : non.
- Prochaine passe : terminer le crosswalk des codes AFTU et confirmer les retours direction par direction, puis poursuivre les lignes DDD 217/218/219/228.
