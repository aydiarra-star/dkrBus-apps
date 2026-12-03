# Audit AFTU/TATA — lignes 45 et 48 : alignement ordonné fort

Date : 2 décembre 2026  
Révision des catalogues comparés : `src/data/mobility-lines.json` blob `a4556e1b1c17d6b4a0a4b997299594d042037624`, `src/data/tata-lines.json` blob `d0ba9f6840a8336e9a71cc9b93e7684b5252e7a9`.

## Méthode

Comparaison textuelle des séquences AFTU et TATA, après normalisation Unicode (minuscules, accents et ponctuation neutralisés), par plus longue sous-séquence commune (LCS). La LCS établit uniquement l'ordre des libellés correspondants. Elle ne démontre ni l'identité géographique des arrêts, ni l'utilisation de la même voie, ni l'actualité de la desserte. Les fiches TATA Covoiturage.sn sont secondaires et non officielles.

## Résumé

| Ligne | Direction annoncée | AFTU | TATA | LCS | Résultat |
|---:|---|---:|---:|---:|---|
| 45 | Kounoune Ngalam → Parcelles Église | 34 | 31 | 31 | Tous les repères TATA s'alignent dans l'ordre AFTU ; TATA omet le terminus initial et les deux derniers repères AFTU. |
| 48 | Cité Serigne Mansour → Lat Dior | 12 | 9 | 9 | Tous les repères TATA s'alignent dans l'ordre AFTU ; TATA omet les terminus et HLM Rufisque. |

## Ligne 45

La fiche officielle AFTU, publiée le 1er juillet 2026, énumère la séquence de Terminus Kounoune Ngalam à Terminus 63, via ZAC 3 bis Kounoune, Kounoune Cité Assurance, Marine Française, Cité Yacine Diop, Shell Sedima, Lycée Jaxaay, Rond-point Cité Pénitence, Auchan Keur Massar, Rond-point Keur Massar, Virage gauche Torino, Darou Missel, Tenn Bi, Mbedou Fass, Tournal Boune, Croisement Yeumbeul, Station Yeumbeul, Cité Asecna, Terminus 49, Serigne Assane, Marché Boubess, Lycée Limamoulaye, Hôpital Roi Baudouin, Préfecture Guédiawaye, Arrêt Dial Mbaye, Cité des Enseignants, Croisement Béthio, Pharmacie Golf, Fadia, Case-Ba, Croisement 22, Caserne Sapeurs-Pompiers Parcelles, Parcelles Église et Terminus 63.

La fiche TATA reprend 31 repères intermédiaires dans le même ordre, depuis ZAC 3 bis Kounoune jusqu'à Caserne Sapeurs-Pompiers Parcelles. Elle ne répète pas Terminus Kounoune Ngalam au début et ne donne pas Parcelles Église ni Terminus 63 à la fin. Les 31 repères TATA ont une correspondance textuelle ordonnée dans la liste AFTU (LCS 31/31).

Sources :
- AFTU, fiche détaillée ligne 45, publiée le 1er juillet 2026 : https://aftu-senegal.org/map/dakar-urbain-ligne-45/
- TATA, fiche secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/45/kounoune-ngalam/parcelles-eglise/

## Ligne 48

La fiche officielle AFTU, publiée le 2 juillet 2026, décrit : Terminus Cité Serigne Mansour → HLM Rufisque → Dioutyba → Route nationale 1 → SIPS → Bountou Pikine → Autoroute → Patte d’Oie → Colobane → RTS → Poste Médine → Terminus Lat-Dior.

La fiche TATA reprend Dioutyba, Route Nationale 1, SIPS, Bountou Pikine, Autoroute, Patte d’Oie, Colobane, RTS et Poste Médine, dans le même ordre (LCS 9/9). Elle omet HLM Rufisque et les deux terminus dans ses waypoints. La variante de graphie « Route nationale 1 » / « Route Nationale 1 » est neutralisée uniquement pour la comparaison textuelle.

Sources :
- AFTU, fiche détaillée ligne 48, publiée le 2 juillet 2026 : https://aftu-senegal.org/map/dakar-urbain-ligne-48/
- TATA, fiche secondaire : https://www.covoiturage.sn/bus-tata-itineraire/ligne/48/cite-serigne-mansour/lat-dior/

## Décision

1. Les lignes 45 et 48 présentent un alignement textuel ordonné complet de tous les waypoints TATA dans la séquence AFTU.
2. Cela ne prouve pas que les deux fiches décrivent une exploitation actuelle identique, ni que les points textuels correspondent à des arrêts physiques précis.
3. Les repères omis par TATA restent des absences de documentation, pas des arrêts à ajouter à la fiche TATA par inférence.
4. Les deux lignes restent `REVIEW_ONLY` pour toute fusion de données, validation de géométrie ou activation planner.
5. Les fiches ne publient pas une séquence de retour distincte ; aucun retour ne doit être fabriqué par inversion.
6. Aucun changement de données actives, de graphe, d'horaires, de correspondances ou de statut LIVE n'est effectué.

## Suite

Les 27 rapprochements directionnels du croisement ont maintenant été examinés par lots. Les prochains travaux doivent porter sur les cas directionnels sans séquence détaillée (ligne 84), les divergences résiduelles et les confirmations de terrain, sans transformer un alignement textuel en validation d'exploitation.
