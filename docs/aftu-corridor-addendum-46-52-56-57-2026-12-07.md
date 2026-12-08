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


## Source de référence prioritaire : TransitRun

Les fiches TransitRun AFTU consultées donnent les éléments suivants, à conserver par direction sans fabriquer de retour :

- **46** : Avenue Pl 52, 122 → arrêt générique, 71 arrêts ; semaine 04:40–22:00 / 20 min ; samedi et dimanche 05:00–22:00 / 30 min. Le terminus générique ne confirme pas Lat Dior.
- **52** : Gare Baux Maraîchers → Garage Keur Massar, 49 arrêts ; semaine 05:50–21:00 / 13 min ; samedi et dimanche 06:00–20:44 / 17 min. Le départ ne correspond pas au libellé officiel Bountou Pikine.
- **56** : Avenue Petersen, 15 → arrêt générique, 44 arrêts ; semaine 05:20–21:50 / 15 min ; samedi et dimanche 05:40–22:00 / 20 min. Cette fiche ne confirme pas l'origine officielle Jaxaay 2.
- **57** : Terminus 57 → Route des Niayes / Av. Abdel Aziz, 56 arrêts ; semaine 04:40–21:00 / 10 min ; samedi et dimanche 05:10–20:55 / 15 min. Elle recoupe une partie de l'axe Rufisque–Grand Yoff mais ne prouve pas l'arrivée au Rond-point Liberté 6.
- **53** : Terminus 53 - 315 → arrêt générique, 96 arrêts ; semaine 05:50–21:59 / 17 min ; samedi et dimanche 06:05–21:51 / 22 min. Le terminus final n'est pas nommé Sébikotane/Keur Massar et le corridor officiel ne peut pas être certifié par cette page seule.

Ces fiches TransitRun sont la base prioritaire pour la collecte, mais elles ne donnent pas ici les retours raccordés. Les terminus incomplets et les différences avec les libellés officiels interdisent toute injection immédiate.

- TransitRun AFTU 46 : https://transitrun.com/fr/public-transit-line_46_226930
- TransitRun AFTU 52 : https://transitrun.com/fr/public-transit-line_52_226941
- TransitRun AFTU 56 : https://transitrun.com/fr/public-transit-line_56_226940
- TransitRun AFTU 57 : https://transitrun.com/fr/public-transit-line_57_226964
- TransitRun AFTU 53 : https://transitrun.com/fr/public-transit-line_53_226943


## Alerte de rapprochement — AFTU 52/53 et DDD 315 : conflit d'index et contamination probable de fiche

Une nouvelle comparaison directe entre l'index AFTU officiel, l'index TransitRun et les fiches TransitRun 315 DDD / 53 AFTU fait apparaître une contradiction majeure :

- L'index officiel AFTU consulté le 7 décembre affiche **ligne 52 : Bountou Pikine – Keur Massar** et **ligne 53 : Keur Massar – Sébikotane**. L'index TransitRun AFTU associe, lui, la ligne 52 à « Keur Massar – Rufisque » et la ligne 53 à « Lac Rose – Sébikhotane ».
- La fiche TransitRun intitulée **AFTU 53** (96 arrêts) commence par la même séquence de repères et dans le même ordre que la fiche **DDD 315** : Terminus 53 - 315, Marché de Sébikhotane, Gendarmerie, Hôpital de Diamniadio, Hôtel de Ville, N1, Cimetière de Bargny, CCBM Industrie, ESPI, Commissariat, Jardin public. Ce préfixe correspond à la fiche DDD 315 de 29 arrêts, puis la fiche AFTU 53 prolonge vers Pompiers de Rufisque, Stade Diouf, Jaxaay, Keur Massar et Niaga.
- Les calendriers affichés diffèrent : DDD 315 semaine 06:00–21:00 / 20 min ; TransitRun AFTU 53 semaine 05:50–21:59 / 17 min. Cette différence ne suffit pas à démontrer qu'il s'agit d'une ligne AFTU distincte ; au contraire, le préfixe d'arrêts identique suggère une association erronée, une fusion de données ou une variante non documentée.
- La page officielle AFTU et l'index TransitRun ne concordent donc ni sur les libellés des lignes 52/53, ni sur leurs corridors. Il ne faut pas attribuer à la ligne AFTU 53 les 96 arrêts ou les horaires de cette fiche tant que l'opérateur n'a pas confirmé son identité.

**Décision : QUARANTAINE RENFORCÉE.** Ne pas importer la fiche TransitRun AFTU 53 dans le catalogue. Ne pas modifier la ligne DDD 315 ni ses arrêts. Ne pas déduire que les lignes 52 et 53 ont simplement été décalées d'un numéro : les libellés officiels actuellement publiés doivent être conservés tels quels, et la contradiction doit être résolue par une preuve de l'opérateur.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index AFTU Dakar : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- TransitRun, fiche AFTU 53 (96 arrêts) : https://transitrun.com/fr/public-transit-line_53_226943
- TransitRun, fiche DDD 315 (29 arrêts) : https://transitrun.com/fr/public-transit-line_315_226895


## AFTU 60 — corridor confirmé, grilles secondaires non intégrées

La fiche officielle AFTU publiée le 7 juillet 2026 décrit le corridor **Terminus Colobane – autoroute – RN1 – Diamaguène – Sicap Mbao – Fass Mbao – Croisement Keur Massar – Dioutyba (Rufisque) – Sonadis – Sococim – Terminus Bargny**. L'index officiel « Infos pratiques » donne également **Colobane – Bargny**. L'identité générale et les grands repères du corridor sont donc cohérents.

TransitRun décrit un seul sens, **Gare de Colobane → Terminus 60**, avec 50 occurrences, dont plusieurs arrêts génériques. Sa page affiche semaine 04:40–21:55 / 15 min et samedi-dimanche 05:00–22:00 / 20 min. Son pied de page indique © 2023–2025 : cette fiche est utile comme base de collecte prioritaire, mais ne constitue pas une confirmation récente de la grille opérateur.

Moovit présente le même sens Colobane → Bargny avec les mêmes 50 occurrences et les mêmes amplitudes/fréquences. Il fournit aussi un sens retour distinct de 48 arrêts, avec semaine 04:20–22:00 et week-end 04:30–22:00. Les heures de début ne sont donc pas symétriques et les deux listes ne sont pas strictement inverses. Les nombreux arrêts génériques ne permettent pas de certifier la correspondance de chaque occurrence avec les seuls grands repères de la fiche officielle AFTU.

**Décision : ne pas injecter les 50/48 occurrences ni les grilles Moovit dans le catalogue public à ce stade.** Conserver le corridor officiel existant. Ne pas fabriquer le retour en inversant le sens TransitRun. Les amplitudes et fréquences restent des références secondaires, pas des heures de passage opérateur certifiées par arrêt.

Sources directes :
- AFTU, fiche officielle ligne 60 (publiée le 7 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-60/
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- TransitRun, fiche AFTU 60 (50 arrêts, un sens) : https://transitrun.com/fr/public-transit-line_60_226911
- Moovit, direction Bargny (50 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-60-Dakar-5996-1618038-18051498-0
- Moovit, PDF ligne 60, sens retour et amplitudes : https://appassets.mvtdev.com/map/48/l/5996/18051498.pdf



## AFTU 74 — corridor officiel et fiches secondaires non raccordés

L'index officiel AFTU consulté le 7 décembre affiche **Terminus Bargny (gare ferroviaire) – Tivaouane Peul** pour la ligne 74. La fiche cartographique AFTU publiée le 13 juillet 2026 décrit un axe plus détaillé : **Terminus Bargny (gare ferroviaire) – Colobane Rufisque – Poste courant – RN1 – boulevard Maurice Guèye – rond-point Djouti Ba Rufisque – route des HLM Rufisque – échangeur Rufisque-Ouest – route de Jaxaay – rond-point station Shell Keur Massar – terminus Keur Massar – Tivaouane Peul – Cité SOCABEG – terminus Cité COCEHAS**. La fiche officielle donne des repères de corridor, mais pas de grille horaire ni d'heures de passage par arrêt.

TransitRun ne fournit pas, dans l'index AFTU consulté, de fiche directionnelle détaillée identifiable pour la 74 ; son index affiche seulement **Tivaouane Peul – Rufisque**. Ce libellé ne correspond pas exactement aux deux terminus de l'index officiel et ne suffit pas à rattacher une séquence de 51 arrêts.

Moovit publie deux fiches sous l'intitulé **Tivaouane Peul – Rufisque**, chacune avec 51 occurrences et beaucoup de libellés génériques « Arrêt De Bus ». La fiche Tivaouane Peul indique semaine 05:35–21:44 / 17 min et samedi-dimanche 05:45–21:51 / 23 min ; la fiche Rufisque indique semaine 05:40–21:48 / 22 min et samedi-dimanche 05:50–21:40 / 25 min. Les horaires de départ publiés sur ces fiches ne constituent pas une grille de passage validée par l'opérateur. Surtout, les extrémités « Tivaouane Peul / Rufisque » ne prouvent pas le raccordement au corridor officiel Bargny–Cité COCEHAS, et les listes génériques ne permettent pas d'aligner les 51 occurrences sur les repères AFTU.

**Décision : aucune injection des listes ou des grilles Moovit de la 74.** Conserver les repères officiels AFTU déjà présents sans les remplacer. Ne pas convertir l'index TransitRun « Tivaouane Peul–Rufisque » en terminus de service officiel, ne pas fabriquer de retour en inversant une fiche et ne pas assimiler les horaires Moovit à des passages par arrêt. La ligne 74 reste à rapprocher avec une fiche directionnelle opérateur ou une preuve cartographique indépendante des deux sens.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 74 (publication du 13 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-74/
- TransitRun, index AFTU Dakar (entrée 74 « Tivaouane Peul – Rufisque » ; aucune fiche détaillée 74 retrouvée dans la recherche) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, fiche direction Tivaouane Peul : https://moovitapp.com/index/fr/transport_en_commun-line-74-Dakar-5996-1618038-18051487-1
- Moovit, horaire Tivaouane Peul : https://moovitapp.com/index/fr/transport_en_commun-time-74-Dakar-5996-1618038-18051487-4256295-0
- Moovit, fiche direction Rufisque : https://moovitapp.com/index/fr/transport_en_commun-line-74-Dakar-5996-1618038-18051487-0


## AFTU 75 — corridor officiel confirmé, raccordement des listes secondaires incomplet

L'index officiel AFTU et la fiche cartographique publiée le **13 juillet 2026** identifient la ligne 75 comme **Terminus Malika (Cité Sonatel) – Terminus Gare routière Colobane**. La fiche cartographique précise le corridor : Terminus Malika (Cité Sonatel) – Yeumbeul – Tally Diallo – Police Thiaroye – Poste Thiaroye – RN1 – Bountou Pikine – Croisement Cambérène – Maristes – échangeur Hann – route du Front de Terre – Castors – avenue Cheikh Ahmadou Bamba (rue 13 des HLM) – rond-point Caisse de Sécurité sociale – Terminus Gare routière Colobane.

TransitRun publie une seule direction sous le libellé **Marché – Gare de Colobane**, avec 52 occurrences. La séquence comprend École Yeumbeul, Mosquée de Yeumbeul, Route de Malika / Avenue Ndiaye, Route de Malika / Route de Niaye, Centre commercial de Thiaroye, École Camp Thiaroye, CEM Thiaroye, SIPS, N1, Route des Maristes, Usine des Eaux, avenue Abdel Aziz / Bourguiba, plusieurs rues des HLM, puis Gare de Colobane. La fiche affiche semaine 03:50–22:58 / 7 min et samedi-dimanche 04:00–22:51 / 13 min.

Moovit reprend le même sens **Marché – Gare de Colobane** avec 52 arrêts et la même grille, et publie le sens retour **Gare de Colobane – Yeumbeul** avec 51 arrêts ; sa grille retour indique semaine 03:55–22:58 et samedi-dimanche 04:05–22:50. La correspondance globale entre les secteurs Yeumbeul, Thiaroye, RN1, Maristes et Colobane est plausible au regard du corridor officiel, mais le premier terminus secondaire « Marché » n'est pas identifié comme étant le terminus officiel « Malika (Cité Sonatel) ». Les listes contiennent en outre de nombreuses occurrences « Arrêt de Bus » et ne permettent pas de vérifier chaque point ni l'alignement complet des repères intermédiaires. Le retour Moovit ne doit pas être considéré comme un itinéraire opérateur confirmé uniquement parce qu'il est présenté comme le sens opposé.

**Décision : conserver le corridor officiel AFTU 75, sans importer les 52/51 occurrences ni les grilles secondaires dans le catalogue public.** Ne pas remplacer « Malika (Cité Sonatel) » par « Marché » sans preuve de correspondance. Ne pas créer un retour en inversant la fiche TransitRun. Les amplitudes et fréquences relevées restent des données secondaires, pas des horaires de passage opérateur certifiés par arrêt.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 75 (publication du 13 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-75/
- TransitRun, fiche AFTU 75 (52 arrêts, Marché → Gare de Colobane) : https://transitrun.com/fr/public-transit-line_75_226973
- Moovit, direction Colobane (52 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-75-Dakar-5996-1618038-18051476-0
- Moovit, PDF ligne 75 (direction Yeumbeul, 51 arrêts et grille retour) : https://appassets.mvtdev.com/map/48/l/5996/18051476.pdf


## AFTU 76 — conflit de numérotation entre l'index opérateur et la fiche cartographique

L'index officiel AFTU consulté le 7 décembre identifie la **ligne 76 comme Rufisque – Liberté 5**. Mais la fiche cartographique AFTU intitulée « Dakar-Urbain ligne 76 », publiée en juillet 2026, décrit un autre corridor : **Terminus SIPRES – rond-point Liberté 6 – marché Grand Yoff – Patte d’Oie – croisement Cambérène – Bountou Pikine – Poste Thiaroye – Fass Mbao – Mbedou Fass – MTOA – station Keur Massar – Terminus Cité Assurance**. Ce parcours ressemble au libellé SIPRES – Cité Assurance que l'index officiel attribue à la ligne 75, et non au corridor Rufisque – Liberté 5 attribué à la 76.

TransitRun publie une fiche **AFTU 76** distincte : Voie de Dégagement Nord, 44 → Terminus 76, 71 occurrences. La séquence passe par Liberté 6, Grand Yoff, N1, SIPS, Carrefour Mbao, Boune et l’hôpital de Keur Massar. Elle ne confirme ni le terminus Rufisque ni le terminus Liberté 5 de l'index officiel, et ne correspond pas au corridor SIPRES – Cité Assurance de la fiche cartographique AFTU. La fiche TransitRun affiche semaine 04:55–21:52 / 9 min et samedi-dimanche 05:05–21:53 / 14 min.

Moovit associe également le numéro 76 à la direction « Camille Bassé » dans les passages d'arrêt publiés, ce qui ne résout pas l'identité des terminus. Une autre source de reprise de données reproduit les 71 occurrences et les mêmes horaires TransitRun ; ce n'est pas une corroboration indépendante du corridor opérateur.

**Décision : quarantaine documentaire renforcée.** Ne pas fusionner ces trois variantes sous le seul numéro 76, ne pas déplacer la fiche cartographique vers la ligne 75 sans preuve de l'opérateur, et ne pas importer les 71 arrêts ni les horaires TransitRun/Moovit. Conserver les tracés officiels déjà présents et attendre une confirmation explicite de la correspondance entre numéros, terminus et cartes.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique intitulée ligne 76 : https://aftu-senegal.org/map/dakar-urbain-ligne-76/
- TransitRun, fiche AFTU 76 : https://transitrun.com/fr/public-transit-line_76_226914
- Moovit, passages AFTU 76 à Liberté 6 (direction « Camille Bassé », mise à jour 21 novembre 2026) : https://moovitapp.com/index/fr/transport_en_commun-Libert%C3%A9_6-Dakar-stop_37703158-5996
- TransitByCity, reprise de la fiche 76 TransitRun : https://transitbycity.com/fr/senegal/dakar/operators/aftu/routes/76/


## AFTU 77 — corridor de retour plausible, terminus Rufisque à harmoniser

L'index officiel AFTU consulté le 7 décembre nomme la ligne 77 **Diamaguène – Liberté 5**. La fiche cartographique officielle « Dakar-Urbain ligne 77 », publiée le **14 juillet 2026**, décrit **Terminus Rufisque Cité Tacco – Pont Dangou – Sonadis Rufisque – boulevard Maurice Guèye – rond-point Djouti Ba Rufisque – RN1 – Keur Mbaye Fall – croisement Keur Massar – Poste Thiaroye – Bountou Pikine – croisement Cambérène – échangeur Hann – route du Front de Terre – Terminus Liberté 5**. L'index et la carte ne donnent donc pas le même nom de terminus de départ.

TransitRun publie une direction **Terminus Liberté 5 → Arrêt de Bus**, avec 48 occurrences, qui passe par la route du Front de Terre, l'avenue Abdel Aziz / Bourguiba, N1, SIPS, Carrefour Mbao, Keur Mbaye Fall et Gare routière de Rufisque avant plusieurs arrêts génériques. La grille indiquée est semaine 05:15–22:15 / 15 min et samedi-dimanche 05:30–22:30 / 20 min.

Moovit publie deux directions de 48 occurrences : Terminus Liberté 5 → « Cité Sofa » et Terminus 77 → Liberté 5. Les repères de la direction Rufisque comprennent les mêmes secteurs que la fiche officielle, mais le terminus « Cité Sofa » n'est pas explicitement relié à « Cité Tacco » ou à « Diamaguène ». Les horaires Moovit sont proches mais non identiques à ceux de TransitRun : semaine 05:20–22:20 / 12 min, week-end 05:25–22:13 / 18 min. La proximité des séquences est un indice de corridor, pas une preuve d'identité du terminus.

**Décision : conserver le corridor cartographique officiel Rufisque Cité Tacco – Liberté 5, mais ne pas importer les 48 arrêts ni les horaires TransitRun/Moovit.** Ne pas remplacer Cité Tacco par Cité Sofa ou Diamaguène sans preuve de correspondance. Le sens inverse Moovit ne vaut pas validation opérateur indépendante.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 77 (publication du 14 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-77/
- TransitRun, fiche AFTU 77 : https://transitrun.com/fr/public-transit-line_77_226916
- Moovit, direction Liberté 5 : https://moovitapp.com/index/fr/transport_en_commun-line-77-Dakar-5996-1618038-18051440-1
- Moovit, direction Cité Sofa : https://moovitapp.com/index/fr/transport_en_commun-line-77-Dakar-5996-1618038-18051440-0


## AFTU 78 — divergence de terminus entre l’index et la carte officielle

L’index « Infos pratiques » AFTU consulté le 7 décembre affiche **Sangalkam – Cambérène** pour la ligne 78. La fiche cartographique officielle « Dakar-Urbain ligne 78 », publiée le 14 juillet 2026, décrit au contraire **Terminus Diamaguène – croisement Tally Diallo – poste de police Thiaroye – lycée Canada – Golf – Corniche Fadia – Case Ba – Police Parcelles – Pont de l’Émergence – rond-point Liberté 6 – Terminus Liberté 5**.

TransitRun publie une seule fiche sous le numéro 78, avec 53 occurrences, intitulée **Arrêt de Bus – Terminus Liberté 5**. Moovit présente également une direction de 53 arrêts vers Liberté 5, mais l’intitule **Thiaroye – Liberté 5**. Les deux sources secondaires donnent une grille proche (semaine 04:55–22:55 / 12 min ; samedi-dimanche 05:05–23:05 / 18 min). Leur origine n’est donc pas harmonisée avec le terminus officiel Diamaguène, et l’index officiel affiche encore un troisième axe, Sangalkam–Cambérène. Les nombreux arrêts génériques ne permettent pas de raccorder les occurrences aux repères cartographiques.

**Décision : conserver les références officielles existantes, sans importer les 53 arrêts ni les grilles secondaires.** Ne pas choisir entre Diamaguène, Thiaroye et Sangalkam sur la seule base du numéro 78.

Sources directes :
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 78 : https://aftu-senegal.org/map/dakar-urbain-ligne-78/
- TransitRun, fiche AFTU 78 : https://transitrun.com/fr/public-transit-line_78_226968
- Moovit, direction Liberté 5 (53 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-78-Dakar-5996-1618038-18051445-0


## AFTU 79 — la carte officielle confirme Sangalkam–Cambérène, mais pas les deux terminus secondaires

L’index officiel AFTU « Infos pratiques » consulté le 7 décembre affiche **Diamalaye – Darou Thioub** pour la ligne 79. La fiche cartographique officielle publiée le 14 juillet 2026 sous le numéro 79 décrit un autre corridor, très précisément **Terminus Sangalkam – Ndiakhirate – croisement Niagues – Darou Thioub – Niacourab – croisement Tivaouane Peulh – station Keur Massar – Malika – VDN 3 – Gadaye – Serigne Assane – marché Boubess – préfecture Guédiawaye – Cité Nations Unies – Terminus Cambérène**. Cette fiche officielle concorde avec le libellé **Cambérène – Sangalkam** de l’index TransitRun et de la fiche Moovit, mais pas avec le libellé Diamalaye–Darou Thioub de l’index AFTU.

La fiche détaillée TransitRun compte 92 occurrences et s’intitule **Arrêt de Bus – Terminus 6 - 79** ; elle comprend notamment Route de Bambilor / Route de Keur Massar, Route de Keur Massar / Route du Lac Rose, Marché de Sotrac, École Ainoumady, Lycée de Keur Massar, Garage Keur Massar, École Boune, Route de Malika / Avenue Ndiaye, École Lansar 6, Stade Amadou, Poste de Santé et Marché Sahm. Moovit affiche 93 arrêts sous le libellé Cambérène–Sangalkam, dans le sens Terminus 6 - 79 → Arrêt de Bus. Les terminus « Terminus 6 - 79 » et « Arrêt de Bus » ne sont pas explicitement raccordés aux deux terminus officiels Sangalkam et Cambérène. Les amplitudes et cadences secondaires diffèrent aussi : TransitRun annonce 06:20–22:20 / 20 min en semaine et 06:30–22:30 / 40 min le week-end ; Moovit publie une grille distincte autour de 06:25–22:08 en semaine et 06:35–21:59 le week-end.

**Décision : le corridor officiel cartographique Sangalkam–Cambérène est conservé comme référence prioritaire, mais aucune des 92/93 occurrences ni aucune grille secondaire n’est injectée.** Ne pas assimiler « Terminus 6 - 79 » à Sangalkam ni l’arrêt générique à Cambérène sans preuve de correspondance. L’écart entre l’index officiel et sa propre carte reste explicitement signalé.

Sources directes :
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 79 : https://aftu-senegal.org/map/dakar-urbain-ligne-79/
- TransitRun, fiche AFTU 79 : https://transitrun.com/fr/public-transit-line_79_226913
- TransitRun, index AFTU Dakar : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, direction Sangalkam (93 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-79-Dakar-5996-1618038-18051434-1
- Moovit, grille direction Sangalkam : https://moovitapp.com/index/fr/transport_en_commun-time-79-Dakar-5996-1618038-18051434-4256188-0


## AFTU 80 — corridor officiel Diamalaye–Darou Thioub non raccordé aux fiches secondaires

L’index officiel AFTU consulté le 7 décembre nomme la ligne 80 **Beaux Maraîchers – Tivaouane Peul**. La fiche cartographique officielle publiée le 14 juillet 2026 sous le numéro 80 décrit pourtant **Terminus Diamalaye – Unité 15 – Église Parcelles – croisement 22 – Case Ba – Cambérène – Pharmacie Golf – PAI – Pikine Texaco – Tally Diallo – Yeumbeul – Malika – station Keur Massar – Terminus Keur Massar – croisement Tivaouane Peulh – Niacourab – Terminus Darou Thioub**. Le corridor cartographique ne reprend donc pas les terminus de l’index.

TransitRun publie une fiche AFTU 80 de 98 occurrences, **Bvar. Tapée / Rue 08 – Arrêt de Bus**. La séquence passe par Terminus Liberté 5, avenue Abdel Aziz / Bourguiba, Usine des Eaux, CEM de Hann, Route de Rufisque, SIPS, Thiaroye, Diamaguène, Carrefour Mbao, Keur Massar, Zac Mbao, Gare routière de Rufisque, Jardin public, Commissariat, ESPI, CCBM Industrie et Cimetière de Bargny. Moovit présente également la ligne comme **Diamniadio – Medina**, tout en listant les mêmes 98 occurrences depuis Bvar. Tapée / Rue 08 ; sa grille affichée est 04:50–20:40 / 25 min en semaine et 05:00–21:00 / 30 min le week-end. Le parcours secondaire décrit un axe vers Rufisque/Bargny, et non le corridor officiel Diamalaye–Darou Thioub ni les terminus de l’index Beaux Maraîchers–Tivaouane Peul.

**Décision : aucune injection des 98 occurrences ou de leurs grilles.** Les trois descriptions de corridor (index officiel, carte officielle, fiches secondaires) ne sont pas raccordées. Conserver les données officielles déjà présentes sans leur substituer le parcours secondaire.

Sources directes :
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 80 : https://aftu-senegal.org/map/dakar-urbain-ligne-80/
- TransitRun, fiche AFTU 80 : https://transitrun.com/fr/public-transit-line_80_226919
- TransitRun, index AFTU Dakar : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, fiche direction Diamniadio : https://moovitapp.com/index/fr/transport_en_commun-line-80-Dakar-5996-1618038-18051453-0


## AFTU 81 — séquence secondaire proche de la carte, mais index et terminus à résoudre

L’index officiel AFTU consulté le 7 décembre affiche **Lat Dior – Comico Yeumbeul** pour la ligne 81. La fiche cartographique officielle publiée le 14 juillet 2026 décrit au contraire **Terminus Tawfeex – Cité SOCABEG – Tivaouane Peulh – croisement Tivaouane Peulh – Terminus P11 – Keur Massar – MTOA – Malika – station Yeumbeul – Tournal Boune – Mbédou Fass – Fass Mbao – Diamaguène – Poste Thiaroye – SIPS – Terminus Gare des Baux Maraîchers**.

TransitRun publie une fiche AFTU 81 de 71 occurrences, **Mosquée Faye – Gare Baux Maraîchers**. La séquence intermédiaire traverse effectivement Keur Massar, Malika, Yeumbeul, Boune, Mbédou Fass, Fass Mbao, Diamaguène, Thiaroye et SIPS, ce qui est largement compatible avec les repères de la carte officielle. Moovit titre sa fiche **Baux Maraîchers – Cité Tawfekh**, mais la direction détaillée affichée est Mosquée Faye → Gare Baux Maraîchers, avec 71 arrêts. TransitRun et Moovit indiquent 05:30–22:00 / 18 min en semaine et 05:40–21:46 / 23 min le week-end. La proximité des repères ne prouve toutefois pas que « Mosquée Faye » correspond exactement au « Terminus Tawfeex » de la carte, et l’index officiel continue de présenter un autre corridor (Lat Dior–Comico Yeumbeul).

**Décision : ne pas importer les 71 occurrences ni les grilles secondaires pour l’instant.** Conserver la séquence cartographique officielle et ouvrir le raccordement des terminus comme point de vérification ; ne pas assimiler automatiquement Mosquée Faye à Terminus Tawfeex ni la fiche secondaire à l’index officiel.

Sources directes :
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 81 : https://aftu-senegal.org/map/dakar-urbain-ligne-81/
- TransitRun, fiche AFTU 81 : https://transitrun.com/fr/public-transit-line_81_226912
- Moovit, fiche direction Baux Maraîchers : https://moovitapp.com/index/fr/transport_en_commun-line-81-Dakar-5996-1618038-18051489-0


## AFTU 82 — conflit de numéro et de corridor entre les sources

L'index officiel AFTU consulté le 7 décembre affiche **82 : Rufisque Arafat – Zone de Captage**. La fiche cartographique officielle AFTU publiée le **14 juillet 2026** sous le numéro 82 décrit pourtant un autre corridor : **Terminus COMICO – Mbedou Fass – Fass Mbao – Poste Thiaroye – autoroute à péage – Colobane – Lycée Kennedy – Place de l'Obélisque – rue 37 – rue 22 – Marché Tilène – avenue Blaise Diagne – Service d'Hygiène – Terminus Lat Dior**. Le guide officiel de mobilité JOJ 2026 cite également **82 – COMICO Yeumbeul – Lat Dior**, ce qui rapproche le guide de la fiche cartographique, mais contredit l'index AFTU actuel.

TransitRun publie une fiche **AFTU 82** de 49 arrêts, **Marché → Avenue Pl 52, 122**, semaine 05:20–22:08 / 16 min et samedi-dimanche 05:30–22:10 / 20 min. Moovit expose deux directions sous l'intitulé **Yeumbeul – Rebeuss** : une fiche Yeumbeul de 51 arrêts, Avenue Pl 52, 122 → arrêt générique, semaine 05:25–22:05 / 20 min et week-end 05:35–22:15 / 25 min ; une fiche Rebeuss de 49 arrêts, Marché → Avenue Pl 52, 122, semaine 05:20–22:08 / 16 min et week-end 05:30–22:10 / 20 min. La fiche TransitRun et la direction Moovit Rebeuss partagent le même axe et le même nombre d'arrêts, mais ne raccordent pas les terminus officiels COMICO / Lat Dior. Plusieurs appels Moovit sont génériques. La séquence publiée par TransitRun ressemble aussi à un axe Yeumbeul–Colobane, et ne constitue pas une confirmation du corridor cartographique officiel.

Une ancienne grille tarifaire AFTU reproduite en ligne associe **Rufisque Arafat – Zone de Captage** à la ligne 83, et non à la 82. Cette pièce historique ne permet pas de trancher la numérotation actuelle ; elle renforce toutefois le risque de décalage entre les numéros affichés dans les index.

**Décision : aucune injection des 49/51 arrêts ni des horaires secondaires de la 82.** Conserver séparément le corridor officiel cartographique COMICO–Lat Dior et les libellés de l'index officiel tels qu'ils sont publiés, sans les fusionner. Ne pas réattribuer le corridor Rufisque Arafat–Zone de Captage à la 83 ni corriger le numéro par hypothèse. Ne pas générer de retour en inversant une fiche et ne pas convertir les fréquences en heures de passage individuelles. La contradiction doit être résolue par une preuve opérateur actuelle.

Sources directes :
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 82 (publication du 14 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-82/
- AFTU, archive des fiches cartographiques Dakar : https://aftu-senegal.org/collection/dakar-lignes-urbaines/
- Guide officiel de mobilité JOJ Dakar 2026, page 24 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- TransitRun, fiche AFTU 82 : https://transitrun.com/fr/public-transit-line_82_226974
- Moovit, direction Yeumbeul : https://moovitapp.com/index/fr/transport_en_commun-line-82-Dakar-5996-1618038-18051521-1
- Moovit, direction Rebeuss : https://moovitapp.com/index/en/public_transit-line-82-Dakar-5996-1618038-18051521-0
- Ancienne grille tarifaire AFTU reproduite en ligne, ligne 83 : https://cafeactu.com/wp-content/uploads/2020/07/TARIFICATION-DES-LIGNES.pdf#page=65


## AFTU 83 — tracé cartographique confirmé, index de ligne contradictoire, pas de grille horaire secondaire exploitable

La fiche cartographique officielle AFTU publiée le **14 juillet 2026** identifie la ligne **83 : Terminus Rufisque Arafat – HLM Rufisque – SEDIMA – Station Keur Massar – Malika Plage – VDN 3 – Rond-point Malibu – Cité Nations Unies – Case-Ba – Pont de l’Émergence – Grand-Yoff – Route de Front de Terre – CTO – Terminus Zone de Captage**. Cette séquence est cohérente, à l'échelle des principaux pôles, avec les deux directions déjà conservées dans le dépôt et validées par le responsable du projet : Rufisque/Sonadis vers Zone de Captage, et retour vers Rufisque. Elle ne justifie pas de réécrire les listes détaillées existantes ni de fusionner les libellés de terminus.

L'index officiel AFTU consulté le 7 décembre affiche toutefois **83 : UCAD – Jaxaay**, alors que la fiche cartographique 83 du 14 juillet décrit **Rufisque Arafat – Zone de Captage**. Le guide officiel de mobilité JOJ 2026 ne répertorie pas la ligne 83 dans sa liste des lignes AFTU retenues pour les sites JOJ. L'absence du guide ne réfute pas l'existence de la fiche cartographique, mais ne résout pas la contradiction de numérotation.

TransitRun publie une liste AFTU de 64 lignes où la ligne 83 est absente (les numéros 82 et 84 sont présents). La recherche Moovit n'a pas fourni de fiche 83 avec grille de départs exploitable ; les résultats trouvés pour la ligne 84 ne doivent pas être réattribués à la 83. Aucun horaire détaillé par direction ne peut donc être recoupé ici.

**Décision : conserver sans modification les deux séquences AFTU 83 déjà validées dans le dépôt et la fréquence de 11 minutes déjà déclarée/validée par le responsable du projet.** Ne pas ajouter de grille horaire Moovit/TransitRun, ne pas inventer des départs individuels, et ne pas remplacer le tracé par UCAD–Jaxaay. Les comptes à rebours peuvent continuer à reposer sur la fréquence de 11 minutes déjà enregistrée, mais ils ne doivent pas être présentés comme des heures de passage officielles publiées. La contradiction d'index reste signalée jusqu'à obtention d'une confirmation opérateur.

Sources :
- AFTU, fiche cartographique ligne 83 (14 juillet 2026) : https://aftu-senegal.org/map/dakar-urbain-ligne-83/
- AFTU, index officiel des lignes, entrée 83 « UCAD – Jaxaay » : https://aftu-senegal.org/infos-pratiques/
- AFTU, archives cartographiques ligne 83 : https://aftu-senegal.org/collection/ligne-83/
- TransitRun, index des lignes AFTU (83 absent entre 82 et 84) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Guide officiel de mobilité JOJ Dakar 2026, page 24 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf

## AFTU 84 — grille secondaire détaillée, mais corridor officiel contradictoire

L'index officiel AFTU consulté le 7 décembre affiche **ligne 84 : Banoba – Liberté 5**. Le guide officiel de mobilité JOJ 2026 inclut bien la ligne 84 dans la carte du réseau AFTU, mais ne donne pas dans sa liste textuelle les deux terminus de cette ligne. Aucun raccordement officiel trouvé ne confirme que « Banoba – Liberté 5 » correspond à l'axe Jaxaay – Grand Yoff décrit par les sources secondaires.

TransitRun publie une fiche AFTU 84 à **86 arrêts**, dans un seul sens **Terminus Jaxaay → Terminus**, avec une grille de service semaine **03:50–21:48 / 14 min** et week-end **04:00–22:00 / 18 min**. La séquence comprend des repères comme Route de Diakhaye / Route de Keur Massar, Hôpital de Keur Massar, École Boune, Mosquée de Yeumbeul, Centre commercial de Thiaroye, CEM Thiaroye, SIPS, N1, Pikine, Yoff et Marché de Yoff ; de nombreuses occurrences restent toutefois « Arrêt De Bus ».

Moovit décrit deux directions sous l'intitulé **Grand Yoff – Jaxaay** : **Grand Yoff**, 86 arrêts, Terminus Jaxaay → Terminus, semaine 03:50–21:48 et week-end 04:00–22:00 ; **Jaxaay**, 87 arrêts, Terminus → Terminus Jaxaay, semaine 03:55–21:46. La direction Grand Yoff recoupe exactement l'amplitude et la fréquence publiées par TransitRun pour le sens Jaxaay → Terminus. La direction retour existe séparément dans Moovit, mais n'est pas fournie par la fiche TransitRun consultée.

**Décision : ne pas injecter la grille ni les 86/87 occurrences dans le catalogue public AFTU 84.** Le recoupement TransitRun–Moovit confirme une grille secondaire cohérente pour l'axe Jaxaay–Grand Yoff, mais l'index officiel AFTU annonce Banoba–Liberté 5, sans preuve que les corridors sont identiques. Les nombreux arrêts génériques interdisent également de géolocaliser chaque occurrence par supposition. Conserver les tracés officiels existants et poursuivre la recherche d'une fiche cartographique AFTU 84 ou d'une confirmation opérateur reliant explicitement les deux intitulés. Aucun retour n'est fabriqué à partir de la fiche TransitRun à sens unique.

Sources :
- AFTU, index officiel, entrée 84 « Banoba – Liberté 5 » : https://aftu-senegal.org/infos-pratiques/
- Guide officiel de mobilité JOJ Dakar 2026, page 24 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- TransitRun, fiche AFTU 84 (86 arrêts, Terminus Jaxaay → Terminus) : https://transitrun.com/fr/public-transit-line_84_226922
- Moovit, direction Grand Yoff (86 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-84-Dakar-5996-1618038-18051515-0
- Moovit, direction Jaxaay (87 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-84-Dakar-5996-1618038-18051515-1
- Moovit, PDF des deux directions et grilles : https://appassets.mvtdev.com/map/48/l/5996/18051515.pdf

## AFTU 85 — terminus officiels identifiés, fiche horaire absente

L'index officiel AFTU consulté le 8 décembre 2026 affiche **ligne 85 : Tournalou Boune – Toubab Dialaw**. Cette entrée établit l'identité et les deux pôles annoncés par l'opérateur, mais la page consultée ne fournit pas de séquence d'arrêts, de grille de départs ni d'amplitude exploitable pour la ligne 85.

L'index TransitRun AFTU consulté le même jour annonce 64 itinéraires et passe de la ligne 84 (Grand Yoff – Jaxaay) à la ligne suivante sans répertorier la 85. La recherche Moovit n'a pas fait ressortir de fiche AFTU 85 à Dakar ni de grille directionnelle vérifiable. Il n'existe donc pas, dans ce recoupement, de deuxième source indépendante permettant de reconstituer le trajet entre Tournalou Boune et Toubab Dialaw.

Le dépôt contient déjà un fichier `src/data/aftu-85-directions.json` avec deux longues séquences attribuées à tort à la ligne 85 (Terminus de la ligne 73 – Liberté 5), et une note de désattribution ; ses métadonnées indiquent déjà `sourceStatus: unassigned-route-reference`. Ces données ne correspondent pas aux terminus publiés par l'index AFTU actuel. À distinguer de l'entrée locale `mobility-lines.json` numéro 86, dont les terminus Tournalou Boune – Toubab Dialaw correspondent au libellé officiel de la 85 : cette correspondance est recensée dans la matrice 83–89, mais aucun changement de numéro ni déplacement de données n'est effectué ici. **Décision : conserver ce statut de référence non attribuée et ne pas injecter ces arrêts, horaires ou fréquences dans le catalogue public AFTU 85.** Ne pas renommer les terminus existants ni créer un retour par inversion. Il faut obtenir une fiche cartographique AFTU 85, une fiche Moovit/TransitRun fiable ou une grille opérateur avant toute intégration.

Sources :
- AFTU, index officiel, entrée 85 « Tournalou Boune – Toubab Dialaw » : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index des lignes AFTU (ligne 85 absente de la liste de 64 itinéraires) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Guide officiel de mobilité JOJ Dakar 2026 (la ligne 85 n'est pas listée parmi les lignes retenues pour les sites JOJ) : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf

## AFTU 86 — corridor officiel différent des listes d'arrêts locales

L'index officiel AFTU consulté le **8 décembre 2026** affiche **ligne 86 : Bambilor – Mosquée Massalikou Djinane**. L'entrée confirme les deux pôles mais ne fournit pas de fiche cartographique ni de grille horaire exploitable sur la page consultée.

Le catalogue local `src/data/mobility-lines.json` associe actuellement le numéro **86** à **Tournalou Boune – Toubab Dialaw**. Le fichier `src/data/aftu-86-directions.json` contient, lui, une séquence de **68 arrêts aller** et **64 arrêts retour** entre **Yeumbeul** et **Terminus 86 / Touba Ngayame**, issue de captures transmises par l'utilisateur. Ces trois identités ne concordent pas. Le même fichier marque explicitement les heures transcrites comme `invalid-unverified` ; elles ne sont pas utilisées dans les calculs ni publiées.

Le catalogue local porte aussi le numéro 87 pour Bambilor – Mosquée Massalikou Djinane, ce qui correspond au libellé de la ligne 86 dans l'index opérateur actuel. De même, le libellé officiel actuel de la 85 (Tournalou Boune – Toubab Dialaw) correspond au corridor actuellement numéroté 86 dans le dépôt. Cette répétition suggère un décalage d'un numéro dans la tranche locale 85–87, mais l'index officiel lui-même comporte une contradiction antérieure entre la fiche cartographique 83 et son index. Il ne faut donc pas renuméroter les lignes automatiquement.

TransitRun et Moovit indiquent chacun 64 lignes dans leurs index AFTU consultés ; aucune fiche 86 correspondant à Bambilor – Mosquée Massalikou Djinane, ni grille de départs exploitable, n'a été retrouvée. Ces absences ne prouvent pas l'inexistence du service, mais elles ne permettent pas de corroborer le corridor ou les horaires.

**Décision : aucune injection ni renumérotation.** Garder les 68/64 arrêts et les heures invalidées hors de tout calcul voyageur ; ne pas déplacer automatiquement le corridor du numéro local 87 vers 86 ; conserver le tracé officiel déjà présent sans le réécrire tant que l'opérateur n'a pas confirmé la correspondance. Aucun compte à rebours de départ ne doit être fabriqué à partir de ces données.

Sources :
- AFTU, index officiel, entrée 86 « Bambilor – Mosquée Massalikou Djinane » : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index AFTU (64 itinéraires, sans fiche 86) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, index AFTU (64 lignes) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618038
- CETUD, présentation AFTU : https://cetud.sn/reseaux-de-transport/aftu/

## AFTU 86 — terminus contradictoires, horaires non validés

L'index officiel AFTU consulté le 8 décembre 2026 annonce **ligne 86 : Bambilor – Mosquée Massalikou Djinnane**. Le fichier existant du dépôt `src/data/aftu-86-directions.json` contient toutefois deux séquences provenant des références transmises par le responsable du projet : **Yeumbeul → Terminus 86 / Touba Ngayame** (68 occurrences) et **Terminus 86 → Yeumbeul** (64 occurrences). Les deux terminus ne correspondent pas aux deux pôles affichés par l'index officiel. Le fichier précise par ailleurs que les heures de la transcription initiale sont invalidées et ne doivent pas servir aux calculs ; le retour ne comporte pas d'horaires validés.

L'index TransitRun AFTU actuellement accessible répertorie 64 lignes et s'arrête à la 84 dans sa liste ; la ligne 86 n'y est pas documentée. La page Moovit AFTU consultée annonce également 64 lignes et ne fournit pas de fiche publique 86 exploitable dans les résultats consultés. Aucun horaire directionnel détaillé ni raccordement des terminus n'a été recoupé.

**Décision : conserver les deux séquences existantes comme références transmises, sans les réattribuer ni les publier comme ligne 86 officielle ; garder les heures transcrites invalidées hors affichage et hors calculs.** Aucune amplitude, fréquence ou heure de départ n'est ajoutée. Il faut une fiche opérateur/carte AFTU reliant explicitement Yeumbeul–Touba Ngayame à Bambilor–Mosquée Massalikou Djinnane, puis une grille vérifiable pour chaque sens.

## AFTU 87 — itinéraires transmis non raccordés aux terminus officiels

L'index officiel AFTU consulté le 8 décembre 2026 annonce **ligne 87 : MTOA – Liberté 5**. Le fichier existant `src/data/aftu-87-directions.json` conserve deux séquences issues de captures CETUD transmises par le responsable du projet : **Terminus 79 87 → Maristes Terminus 87** (68 occurrences) et le retour **Maristes Terminus 87 → Terminus 79 87** (71 occurrences). Les terminus ne correspondent pas à ceux de l'index officiel. Le fichier précise qu'aucun horaire de passage ni fréquence précise n'a été communiqué. Les départs théoriques 06:30 et 06:35 et la plage de fréquence 5–15 minutes en pointe ne constituent pas une grille horaire garantie ni des passages publiés par arrêt.

Comme pour la ligne 86, l'index TransitRun AFTU répertorie 64 lignes et ne documente pas la 87 ; la page d'index Moovit consultée annonce 64 lignes et aucune fiche publique 87 exploitable n'a été retrouvée dans les recherches effectuées. Aucun recoupement indépendant ne permet de raccorder les séquences Maristes–Terminus 79 87 aux terminus MTOA–Liberté 5.

**Décision : conserver les deux séquences transmises sans les renommer ni les attribuer au catalogue public de la ligne 87 tant que le raccordement des terminus n'est pas confirmé.** Ne pas convertir les départs théoriques ou la plage de pointe en horaires de passage ; ne pas inventer de grille, d'amplitude ou de fréquence hors pointe.

Sources :
- AFTU, index officiel, ligne 86 « Bambilor – Mosquée Massalikou Djinnane » et ligne 87 « MTOA – Liberté 5 » : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index AFTU (64 itinéraires, ligne 86/87 non répertoriée) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, index AFTU (64 lignes) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618038

### Correspondance constatée dans la tranche 83–89

Pour éviter de réduire le problème à la seule ligne 86, voici la comparaison des libellés de l'index AFTU consulté le 8 décembre avec les entrées locales actuelles de `src/data/mobility-lines.json` :

| Index officiel AFTU | Libellé de l'index | Entrée locale actuelle | Libellé local |
|---:|---|---:|---|
| 83 | UCAD – Jaxaay | 83 | Rufisque Arafat – Zone de Captage (fiche cartographique officielle 83 consultée précédemment) |
| 83 | UCAD – Jaxaay | 84 | UCAD – Jaxaay |
| 84 | Banoba – Liberté 5 | 85 | Banoba – Liberté 5 |
| 85 | Tournalou Boune – Toubab Dialaw | 86 | Tournalou Boune – Toubab Dialaw |
| 86 | Bambilor – Mosquée Massalikou Djinane | 87 | Bambilor – Mosquée Massalikou Djinane |
| 87 | MTOA – Liberté 5 | 88 | MTOA – Liberté 5 |
| 88 | Bargny – Croisement Niague (Cité SICAP) | 89 | Bargny – Croisement Niague (Cité SICAP) |
| 89 | APIX – Dougar | 91 | APIX – Dougar |

Cette comparaison met en évidence des libellés identiques mais portés par des numéros locaux supérieurs d'une unité, de 83 à 88, puis par le numéro 91 pour l'index 89. Elle coexiste avec la fiche cartographique officielle 83 Rufisque Arafat – Zone de Captage. **Il s'agit d'une anomalie de numérotation/correspondance entre l'index, la fiche cartographique et le catalogue local ; ce tableau n'est pas une instruction de renumérotation.** Les lignes publiques restent inchangées tant qu'une confirmation de l'opérateur ou une source cartographique officielle cohérente ne permet pas de trancher.

## AFTU 88 et 89 — parcours conservés, aucune grille publique recoupable

L'index officiel AFTU consulté le 8 décembre 2026 affiche **88 : Bargny – Croisement Niague (Cité SICAP)** et **89 : APIX – Dougar**. Le dépôt contient déjà deux séquences aller/retour distinctes pour chacune de ces lignes dans `src/data/aftu-88-directions.json` et `src/data/aftu-89-directions.json` ; leurs notes indiquent qu'elles ont été validées par le responsable du projet et qu'aucune fréquence, coordonnée ni heure n'a été ajoutée. Ces séquences ne sont donc pas réécrites dans cet audit.

Les index TransitRun et Moovit AFTU consultés annoncent chacun 64 lignes et ne fournissent pas de fiche publique 88 ou 89 exploitable dans les recherches ciblées. Aucune grille détaillée, amplitude ou fréquence propre à ces deux lignes n'a été recoupée dans les sources consultées. La présence des deux libellés dans l'index opérateur confirme leur identité générale, mais ne permet pas de déduire les heures de passage ni une cadence.

**Décision : conserver sans modification les deux sens déjà validés pour les lignes 88 et 89 ; ne pas créer de grille horaire, d'amplitude ou de fréquence par extrapolation.** Les comptes à rebours propres à ces lignes ne doivent pas être activés sur la base de suppositions. Toute future intégration horaire nécessitera une grille AFTU, Moovit ou TransitRun attribuable sans ambiguïté au bon corridor et à chaque direction.

Sources :
- AFTU, index officiel, lignes 88 « Bargny – Croisement Niague (Cité SICAP) » et 89 « APIX – Dougar » : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index AFTU (64 itinéraires, lignes 88/89 absentes de la liste) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, index AFTU (64 lignes, sans fiche 88/89 retrouvée dans les recherches ciblées) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618038

## AFTU 90 — séquences validées, numéro absent de l'index opérateur

L'index officiel AFTU consulté le 8 décembre 2026 passe de la ligne **89 : APIX – Dougar** à la ligne **91 : APIX – Dougar** et ne présente aucune entrée 90. Les recherches ciblées dans les index TransitRun et Moovit n'ont pas fourni de fiche AFTU 90 exploitable ni de grille horaire vérifiable.

Le dépôt conserve dans `src/data/aftu-90-directions.json` deux séquences de 82 occurrences validées par le responsable du projet : **Terminus 90 → Deni Birame Ndao Nord** et le retour. Ces deux séquences sont distinctes de la fiche officielle AFTU 91 APIX–Dougar et ne doivent pas être fusionnées avec elle. Aucune fréquence, coordonnée ou heure n'est renseignée.

**Décision : conserver les séquences 90 comme données validées du projet, mais ne pas les présenter comme une ligne 90 confirmée par l'index AFTU et ne pas leur attribuer de grille horaire.** Il faut une confirmation opérateur du numéro et du corridor avant publication sous ce numéro.

## AFTU 91 — corridor APIX–Dougar cohérent, sans horaires recoupés

L'index officiel AFTU consulté le 8 décembre 2026 affiche **ligne 91 : APIX – Dougar**. Les deux séquences de 70 occurrences de `src/data/aftu-91-directions.json` sont validées par le responsable du projet et relient **Losso / Dougar** au secteur **Cité APIX / Terminus 91**, puis reviennent vers Losso. Les principaux pôles correspondent donc au corridor APIX–Dougar de l'index opérateur, sans que cela autorise à modifier les libellés ou l'ordre déjà validés.

Les index TransitRun et Moovit consultés ne fournissent pas de fiche 91 ni de grille de départs exploitable. Le guide officiel de mobilité JOJ 2026 ne cite pas la ligne 91 parmi les lignes retenues pour les sites JOJ ; cette absence ne réfute pas l'entrée de l'index AFTU. Aucune heure de passage, amplitude ou fréquence n'a pu être recoupée pour l'un ou l'autre sens.

**Décision : conserver les deux séquences 91 déjà validées sans modification, mais ne pas créer de grille horaire ni de cadence par extrapolation.** Les comptes à rebours devront attendre une source horaire attribuable à la ligne 91 et à chaque direction.

Sources :
- AFTU, index officiel, ligne 89 « APIX – DOUGAR » et ligne 91 « APIX – DOUGAR » (ligne 90 absente) : https://aftu-senegal.org/infos-pratiques/
- TransitRun, index AFTU (64 itinéraires, sans fiche 90/91) : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit, index AFTU (64 lignes, sans fiche 90/91 retrouvée) : https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618038
- Guide officiel de mobilité JOJ Dakar 2026, page 24 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf


## Confirmation du numéro AFTU 84 — Banoba–Liberté 5 — 2026-12-08

Le responsable du projet confirme explicitement que **la ligne AFTU 84 est bien Banoba – Liberté 5**, conformément au libellé de l'index officiel AFTU. Cette confirmation lève le doute sur l'identité du corridor à retenir pour le numéro 84.

Le catalogue local présente actuellement le même libellé sous le numéro **85**. Il s'agit donc d'une discordance de numérotation locale, et non d'une incertitude sur le libellé officiel de la ligne 84. La ligne 84 doit être documentée comme **Banoba – Liberté 5**. Cette confirmation ne valide toutefois pas à elle seule une séquence détaillée d'arrêts, les deux directions, une fréquence ou des horaires : aucune donnée de ce type ne doit être déplacée ou publiée par simple déduction. Ne pas renuméroter automatiquement les autres lignes de la tranche 83–89 ; conserver les tracés et séquences existants jusqu'à vérification ligne par ligne.

Référence de l'index officiel AFTU : https://aftu-senegal.org/infos-pratiques/ (entrée « BANOBA – LIBERTE 5 », ligne 84).


### Vérification croisée complémentaire — ligne AFTU 58 — 8 décembre 2026

La confirmation terrain du responsable du projet (départ **SAHM, Gueule Tapée**, destination **COMICO Yeumbeul**) est cohérente avec deux références qui identifient la ligne 58 comme COMICO–SAHM, mais une divergence de numérotation subsiste dans l'index opérateur actuellement en ligne.

- **Guide officiel de mobilité JOJ Dakar 2026 (MITTA/CETUD), page 24** : ligne **58 – COMICO YEUMBEUL – SAHM**. C'est une confirmation officielle des deux pôles sous le numéro 58 ; le guide ne fournit pas la séquence des arrêts ni les horaires.
- **AFTU, index « Infos pratiques » actuellement consulté** : l'entrée **57** est « SAHM – COMICO », tandis que l'entrée **58** est « DIAMALAYE – CITÉ GENDARMERIE (Jaxaay) ». Cette page contredit donc le guide JOJ sur le numéro, même si le libellé de la ligne 57 reprend les deux terminus confirmés sur le terrain.
- **MoMove**, index tiers : ligne 58 « Comico to Sahm ». Cela recoupe le guide JOJ et la confirmation terrain, mais reste une source secondaire et ne donne pas ici de fiche d'arrêts/horaire.
- **Moovit**, fiche AFTU 58 : conserve l'intitulé « Mbao – Gueule Tapée », avec 43 arrêts dans le sens Mbao et 39 dans le sens Gueule Tapée. La grille consultée affiche pour Mbao 04:40–21:55 en semaine, intervalle 15 min, et 05:10–21:50 le week-end, intervalle 20 min ; pour Gueule Tapée, la fiche de ligne affiche 39 arrêts, tandis que la grille directionnelle consultée indique 04:30–21:54 en semaine et 05:00–21:48 le week-end. Les libellés de départ/arrivée ne prouvent pas que « Mbao » est exactement « COMICO Yeumbeul » ; les arrêts génériques et les écarts entre fiches interdisent d'injecter ces séquences ou horaires.
- **TransitRun**, index AFTU consulté : ligne 58 « Mbao – Gueule Tapée », mais aucune fiche directionnelle détaillée 58 n'a été retrouvée dans la recherche ciblée. Cette entrée confirme l'étiquette utilisée par Moovit, pas le raccordement à COMICO.
- **Document CODESRIA transmis précédemment** : il avait été cité comme référence documentaire complémentaire dans l'audit initial. Son fichier ou son URL n'a pas été retrouvé dans la bibliothèque disponible lors de cette vérification ; son contenu n'est donc pas revalidé ici et ne doit pas être présenté comme une corroboration nouvellement vérifiée.

La carte détaillée AFTU ligne 58 déjà archivée dans l'audit décrit un corridor Fass Mbao (Rail-Ba) – UCAD – terminus SHAM. Elle reste en contradiction avec le couple COMICO–SAHM du guide JOJ et avec l'index AFTU qui attribue actuellement « SAHM–COMICO » au numéro 57. La carte et la liste officielle doivent être traitées comme des publications divergentes, pas fusionnées par supposition.

**Conclusion opérationnelle :** enregistrer **SAHM (Gueule Tapée) → COMICO Yeumbeul** comme paire de terminus confirmée par le responsable du projet et corroborée par le guide officiel JOJ pour la ligne 58. Conserver une alerte de conflit de numérotation entre l'index AFTU actuel (ligne 57) et le guide JOJ (ligne 58), ainsi qu'un conflit de corridor avec la carte AFTU détaillée. Garder les 39/43 arrêts et les horaires Moovit hors catalogue public ; ne pas réattribuer les données du numéro 57 ou 58, ne pas renuméroter et ne pas modifier le tracé existant sans arbitrage explicite.

Sources consultées le 8 décembre 2026 :
- AFTU, index officiel : https://aftu-senegal.org/infos-pratiques/
- Guide officiel MITTA/CETUD, page 24 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- MoMove, index transport Dakar : https://www.momove.app/guide
- Moovit, fiche ligne 58 Gueule Tapée : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit, fiche ligne 58 Mbao : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- Moovit, grille directionnelle : https://moovitapp.com/index/fr/transport_en_commun-time-58-Dakar-5996-1618038-18051519-4256359-0
- TransitRun, index AFTU : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Carte détaillée AFTU ligne 58 : https://aftu-senegal.org/map/dakar-urbain-ligne-58/


### Complément source détaillé transmis — AFTU 58, direction Gueule Tapée — 2026-12-08

Le responsable du projet a transmis une liste ordonnée de 39 arrêts, depuis deux occurrences génériques « Arrêt De Bus » jusqu'à **Bvar. Tapée / Rue 18**, ainsi que le calendrier suivant : lundi–vendredi 04:30–21:54, fréquence 12 min ; samedi–dimanche 05:00–21:48, fréquence 18 min.

**Correspondance vérifiée :** la séquence transmise correspond exactement, dans le même ordre, aux 39 arrêts publiés par la fiche Moovit « AFTU 58 — direction Gueule Tapée ». Les noms singuliers et l'ordre concordent : Rue Dsm 775, 16 ; Brigade de Gendarmerie ; Centre de Santé ; École Alioune Gaye ; Poste de Santé Gueye ; Sips ; N1, 2632 ; Pikine Rue 10, 1858 ; N1, 1798 ; Collège Mariama Niasse ; Usine des Eaux ; Rue Dd 06, 7 ; puis les repères du boulevard Habib Bourguiba, Université Dakar, Université de l'Atlantique, CBAO, UCAD et Avenue Cheikh Anta Diop, jusqu'à Bvar. Tapée / Rue 18. Moovit affiche bien 39 arrêts et environ 51 minutes pour cette direction.

**Calendrier recoupé :** la fiche Moovit ouverte affiche explicitement les fréquences 12 min du lundi au vendredi (04:30–21:54) et 18 min le samedi et le dimanche (05:00–21:48). Ces valeurs correspondent exactement au calendrier transmis. Il s'agit d'une grille Moovit, pas d'un horaire certifié directement par l'opérateur AFTU.

**Sens inverse distinct :** Moovit publie séparément une direction « Mbao » de 43 arrêts, avec 04:40–21:55 et fréquence 15 min du lundi au vendredi, puis 05:10–21:50 et fréquence 20 min le week-end. La liste de ce sens n'est pas le simple inverse de la séquence 39 arrêts ; elle contient des arrêts et repères différents. Garder les deux séquences distinctes.

**Conflit d'identité des terminus à maintenir :** la fiche Moovit appelle le corridor « Mbao – Gueule Tapée » et termine cette séquence de 39 arrêts à Bvar. Tapée / Rue 18. Le responsable du projet confirme sur le terrain que la ligne 58 relie **SAHM (Gueule Tapée) à COMICO Yeumbeul** ; le guide officiel JOJ 2026 indique également COMICO Yeumbeul – SAHM. Les fiches Moovit détaillées ici ne démontrent pas à elles seules que leur terminus Mbao correspond précisément à COMICO Yeumbeul, ni que leur origine générique côté Mbao correspond au point SAHM. Le libellé de la fiche Moovit et le couple de terminus confirmé doivent rester deux éléments de preuve séparés jusqu'à raccordement géographique et opérateur.

**Décision de publication :** cette nouvelle pièce valide la transcription de la grille secondaire Moovit 39 arrêts et ses fréquences dans le sens Gueule Tapée, ainsi que l'existence d'une séquence distincte de 43 arrêts au retour. Elle ne résout pas la divergence de numérotation AFTU 57/58, ni le raccordement des terminus Moovit aux terminus SAHM–COMICO confirmés. Ne pas remplacer le tracé officiel, ne pas renommer les terminus dans le catalogue et ne pas fusionner ces séquences au catalogue public avant vérification de leur géographie et arbitrage de numérotation. Les données restent des pièces secondaires documentées.

Sources consultées :
- Moovit, fiche direction Gueule Tapée, 39 arrêts et calendrier détaillé : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit, fiche direction Mbao, 43 arrêts : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- Moovit, PDF de la ligne 58, deux séquences directionnelles : https://appassets.mvtdev.com/map/48/l/5996/18051519.pdf
