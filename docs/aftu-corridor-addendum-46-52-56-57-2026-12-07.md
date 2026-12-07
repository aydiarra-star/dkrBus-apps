# Addendum de recoupement AFTU — lignes 46, 52, 56 et 57 — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun horaire, itinéraire actif, compte à rebours, composant d'interface, style, TER ou BRT n'est modifié. Les horaires Moovit restent des horaires tiers tant que l'identité du corridor n'est pas établie.

## Ligne 46 — non intégrable

- Index AFTU : SDE Serigne Assane – Lat Dior.
- Guide officiel CETUD JOJ 2026 : Guédiawaye – Lat Dior.
- Moovit publie deux fiches : Guédiawaye (71 arrêts, départ Avenue Pl 52, 122, 04:40–22:00 en semaine, intervalle 20 min ; week-end 05:00–22:00, 30 min) et Rebeuss (66 arrêts, départ générique, 04:50–21:50 en semaine, 17 min ; week-end 05:10–21:58, 28 min).
- La destination Moovit Rebeuss ne correspond pas à Lat Dior. Les deux sens ont aussi des plages/fréquences différentes.

Décision : garder les deux pages comme pistes distinctes, ne pas créer un modèle AFTU 46 à partir de ces données sans preuve que Rebeuss/Lat Dior désignent un même terminus ou qu'il existe une variante de ligne.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-0
- https://moovitapp.com/index/fr/transport_en_commun-line-46-Dakar-5996-1618038-18051430-1

## Ligne 52 — corridor non concordant

- Index AFTU : Bountou Pikine – Keur Massar.
- Moovit : Gare Baux Maraîchers – Garage Keur Massar, 49 arrêts, 05:50–21:00 en semaine (13 min), 06:00–20:44 le week-end (17 min).
- La fiche Moovit démarre à Gare Baux Maraîchers, et non à Bountou Pikine. Le recoupement des arrêts précédemment noté (Tally Boumack et secteur Keur Massar) ne suffit pas à prouver que les deux fiches décrivent la même variante.

Décision : ne pas intégrer la fréquence ni la séquence Moovit comme données de la ligne officielle 52. Rechercher une fiche Moovit directionnelle distincte ou une trace opérateur reliant explicitement Bountou Pikine au terminus Keur Massar.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://moovitapp.com/index/fr/transport_en_commun-line-52-Dakar-5996-1618038-18051438-0

## Ligne 56 — identité du terminus de départ à clarifier

- Index AFTU : Jaxaay 2 – Petersen.
- Fiche cartographique AFTU détaillée : Jaxaay 1 – Cité Mame Dior – … – Petersen.
- Moovit : Petersen → arrêt final générique, 44 arrêts ; retour : arrêt de départ générique → Petersen, 43 arrêts. Horaires du sens Petersen → Keur Massar : 05:20–21:50 en semaine (15 min), 05:40–22:00 week-end (20 min). L'autre sens a une fiche séparée.
- La divergence Jaxaay 1 / Jaxaay 2 est déjà présente entre les deux pages AFTU ; les arrêts génériques Moovit empêchent de confirmer le terminus et le corridor complet.

Décision : ne pas intégrer les horaires Moovit en production. La fiche officielle détaillée donne cependant une séquence de corridor exploitable comme référence d'enquête, sans être une liste exhaustive de quais.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-56/
- https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-0
- https://moovitapp.com/index/fr/transport_en_commun-line-56-Dakar-5996-1618038-18051483-1

## Ligne 57 — meilleur rapprochement de corridor, mais fiche Moovit encore à corriger

- Index AFTU : Liberté 6 – Rufisque.
- Fiche détaillée AFTU : Rufisque Gouye Mouride – Marché Colobane Rufisque – Poste courant – Bd Maurice Guèye – RN1 – Keur Mbaye Fall – Croisement Keur Massar – Poste Thiaroye – Bountou Pikine – Croisement Cambérène – Pont de l'Émergence – Grand Yoff – avenue Hyacinthe Thiandoum – terminus Rond-point Liberté 6.
- Les séquences Moovit actuellement présentes dans `src/data/aftu-57-directions.json` ont des repères communs (Rufisque, Keur Mbaye, Keur Massar, Pikine, Grand Yoff), mais le dernier arrêt affiché est « Route des Niayes / Av. Abdel Aziz », pas le terminus officiel Rond-point Liberté 6. Les deux listes comportent également de nombreux arrêts génériques.
- Le retour Moovit ne peut pas être traité comme simple inversion : il a sa propre liste, mais ne confirme pas le terminus officiel avec un libellé exploitable.

Décision : conserver les données existantes en quarantaine logique ; ne pas les supprimer ni les remplacer dans cette PR documentaire. La fiche AFTU permet désormais de comparer la succession officielle des grands repères, mais il manque une preuve que le terminus Moovit « Route des Niayes / Av. Abdel Aziz » est bien le Rond-point Liberté 6 et une validation de l'ordre des arrêts.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-57/
- https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-0
- https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-1

## Décisions globales

1. Aucun horaire tiers n'est ajouté au catalogue public sur la seule base de ce rapprochement.
2. La ligne 57 est prioritaire pour une vérification cartographique de la continuité des grands repères et du terminus.
3. Les lignes 46 et 52 nécessitent une preuve d'identité de corridor avant réutilisation des horaires Moovit.
4. La ligne 56 nécessite l'arbitrage Jaxaay 1 / Jaxaay 2 et une correspondance des arrêts génériques.
5. Les données existantes et les composants d'affichage restent inchangés.
