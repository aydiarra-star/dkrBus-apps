# Addendum de recoupement AFTU — lignes 58 et 69 — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun horaire, itinéraire actif, compte à rebours, composant d'interface, style, TER, BRT ou donnée déjà validée n'est modifié. Les horaires Moovit restent hors production tant que le numéro et le corridor ne concordent pas avec les sources opérateur.

## Ligne 58 — trois corridors contradictoires

- Index officiel AFTU « Infos pratiques » : **Sahm – Comico**.
- Fiche cartographique officielle AFTU ligne 58 : **Terminus Fass Mbao (Rail-Ba) – RN1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – terminus Sham**.
- Moovit ligne 58 : **Mbao – Gueule Tapée**. La direction Mbao publie 43 arrêts et une plage 04:40–21:55 en semaine (15 min), 05:10–21:50 le week-end (20 min). La direction Gueule Tapée publie 39 arrêts et une plage 04:30–21:54 en semaine (12 min), 05:00–21:48 le week-end (18 min).
- Les deux fiches Moovit ne concordent ni avec le libellé de l'index AFTU ni avec le corridor de sa fiche détaillée. Les terminus Moovit sont partiellement génériques.

Décision : ne pas intégrer les deux listes ni leurs fréquences à la ligne AFTU 58. L'index et la fiche détaillée AFTU doivent eux-mêmes être réconciliés avant de rattacher une grille tierce.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-58/
- https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1

## Ligne 69 — corridor Moovit différent de la fiche opérateur

- Index officiel AFTU : **Diamalaye – Terminus Tivaouane Peul**.
- Fiche cartographique officielle AFTU ligne 69 : **Terminus Diamalaye – Croisement Dior – Sapeurs-pompiers Parcelles – Croisement 22 – Route des Niayes – Rond-point Cambérène (Case Bi) – Croisement Cambérène – branche est autoroute – Bountou Pikine – Poste Thiaroye – Croisement Keur Massar – rond-point station Shell Keur Massar – terminus P11 Keur Massar – terminus Tivaouane Peulh – terminus Namora**.
- Moovit ligne 69 : **Tivaouane Peul – Parcelles Assainies**, 56 arrêts dans un sens et 57 dans l'autre. Les fiches donnent 04:50–22:49 en semaine (13 min), 05:00–22:51 le week-end (17 min) pour Parcelles Assainies ; 04:55–22:47 en semaine (16 min), 05:05–22:56 le week-end (21 min) pour Tivaouane Peul.
- Les terminus et le corridor Moovit ne démontrent pas le parcours officiel Diamalaye–Tivaouane Peulh–Namora. Les listes comprennent de nombreux libellés « Arrêt De Bus ».

Décision : ne pas intégrer les horaires ni les séquences Moovit comme données de la ligne officielle 69. Elles restent une piste de recherche distincte jusqu'à preuve de correspondance des terminus et de l'ordre des arrêts.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-69/
- https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-0
- https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1

## Décisions

1. Aucune fréquence ou amplitude Moovit des lignes 58 et 69 n'est injectée dans le catalogue voyageurs.
2. La ligne 58 nécessite une réconciliation entre index et fiche détaillée AFTU.
3. La ligne 69 nécessite une fiche directionnelle indépendante qui confirme le corridor officiel et ses deux sens.
4. Aucun arrêt générique n'est renommé ou géolocalisé par supposition.
5. Les données existantes et l'interface restent inchangées.


## Source de référence prioritaire : TransitRun

La recherche TransitRun pour AFTU 58 n'a pas fait ressortir de fiche Dakar 58 vérifiable dans les résultats consultés. Cela ne prouve pas l'absence de page ; le statut reste « fiche TransitRun non retrouvée », sans remplacer l'index AFTU ni les sources cartographiques officielles.

Pour la **69**, TransitRun publie une fiche « Arrêt De Bus → Terminus 39 - 69 », 56 arrêts ; semaine 04:50–22:49 / 13 min ; samedi et dimanche 05:00–22:51 / 17 min. Les deux extrémités affichées ne correspondent pas explicitement aux terminus officiels Diamalaye et Tivaouane Peulh. Les nombreux arrêts génériques et l'absence de fiche retour raccordée empêchent l'intégration.

- TransitRun AFTU 69 : https://transitrun.com/fr/public-transit-line_69_226970

TransitRun devient la source de référence prioritaire pour la collecte AFTU ; en l'absence de fiche trouvée pour 58, aucune donnée ne doit être extrapolée.


## Mise à jour du 8 décembre 2026 — conflit d'identité de la ligne 58 confirmé

Le recoupement élargi des sources fait apparaître une contradiction explicite qui interdit d'activer la fiche secondaire sous le numéro 58 :

- **Index officiel AFTU** : ligne 58 = **SAHM – COMICO**. La page AFTU affiche aussi une archive intitulée « Dakar-Urbain ligne 58 » datée du 7 juillet 2026.
- **Guide officiel de mobilité JOJ Dakar 2026** : ligne 58 = **COMICO YEUMBEUL – SAHM**, cohérent avec les deux pôles de l'index opérateur.
- **Moovit** : fiche 58 = **Mbao – Gueule Tapée**. Elle fournit deux directions (39 et 43 arrêts), avec des horaires publiés : Gueule Tapée 04:30–21:54 en semaine et 05:00–21:48 le week-end ; Mbao 04:40–21:55 en semaine et 05:10–21:50 le week-end. La fiche de grille affiche aussi de nombreux arrêts génériques.
- **Index TransitRun AFTU** : entrée 58 = **Mbao – Gueule Tapée**, en désaccord avec l'index officiel AFTU et le guide JOJ. Aucune fiche TransitRun individuelle 58 n'a été retrouvée dans la recherche effectuée.

Le fichier de couverture de l'audit contient bien deux séquences Moovit de 39 et 43 arrêts et deux grilles horaires, mais cela ne résout pas le conflit d'identité. Le croisement de noms avec les données DDD ne constitue pas une preuve de géolocalisation : l'audit relève 0 waypoint géolocalisé pour les sources AFTU détaillées et 19 libellés génériques pour cette fiche 58.

**Décision renforcée : maintenir la fiche Moovit Mbao–Gueule Tapée hors du catalogue public de la ligne AFTU 58. Ne pas injecter ses horaires, ses arrêts ou ses deux directions sous le numéro 58. Conserver le corridor officiel SAHM–COMICO et son tracé existant sans le modifier.** Une fiche opérateur détaillée ou une confirmation formelle est nécessaire pour réconcilier la discordance.

Sources consultées :
- Index officiel AFTU : https://aftu-senegal.org/infos-pratiques/
- Archive officielle AFTU ligne 58 : https://aftu-senegal.org/collection/ligne-58/
- Guide officiel de mobilité JOJ Dakar 2026 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- Index TransitRun AFTU : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit fiche ligne 58 Mbao : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- Moovit fiche ligne 58 Gueule Tapée : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit grille horaire ligne 58 : https://moovitapp.com/index/fr/transport_en_commun-time-58-Dakar-5996-1618038-18051519-4256359-0


### Complément de vérification — carte officielle AFTU ligne 58

L'ouverture de l'article officiel AFTU « Dakar-Urbain ligne 58 », daté du 7 juillet 2026, apporte une troisième description : **Terminus Fass Mbao (Rail-Ba) – Route nationale 1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – Terminus SHAM**.

Cette carte officielle ne reprend donc pas littéralement le libellé de l'index AFTU **SAHM – COMICO**, ni celui du guide JOJ **COMICO YEUMBEUL – SAHM**. Elle partage certains pôles avec la fiche Moovit « Mbao – Gueule Tapée » (secteur Mbao et UCAD), mais ses extrémités et son corridor publié ne suffisent pas à démontrer que les deux fiches décrivent exactement le même service.

**Conclusion corrigée :** la ligne 58 présente une discordance interne entre les sources officielles elles-mêmes (index et guide JOJ d'un côté, carte officielle détaillée de l'autre), à laquelle s'ajoutent les libellés différents de TransitRun et Moovit. Ne pas privilégier automatiquement un seul intitulé ni remplacer le tracé existant. Garder les grilles secondaires hors catalogue public jusqu'à confirmation opérateur de l'identité, des terminus et du parcours exact.

Source cartographique officielle : https://aftu-senegal.org/map/dakar-urbain-ligne-58/

### Confirmation terrain utilisateur — ligne AFTU 58 (8 décembre 2026)

L'utilisateur confirme explicitement que la ligne 58 **quitte SAHM, situé à Gueule Tapée, pour aller à COMICO Yeumbeul**. Cette précision rattache le libellé « SAHM » de l'index AFTU au pôle de Gueule Tapée et confirme COMICO Yeumbeul comme destination de ce trajet.

Cette confirmation terrain résout l'ambiguïté de localisation du nom SAHM, mais ne valide pas à elle seule les 39/43 arrêts Moovit, leurs horaires, leur ordre, ni le tracé cartographique détaillé publié sous le numéro 58. Elle ne prouve pas non plus que le libellé « Mbao » de la fiche Moovit est strictement équivalent à « COMICO Yeumbeul ».

**Décision mise à jour :** enregistrer SAHM (Gueule Tapée) → COMICO Yeumbeul comme paire de terminus confirmée par l'utilisateur. Conserver les listes et horaires Moovit hors catalogue public tant que la correspondance de leurs arrêts et de leur sens avec ces deux terminus n'est pas établie. Ne pas modifier le tracé cartographique officiel ni fabriquer un retour par inversion.



### Nouvel élément transmis — retour AFTU 58, 49 arrêts, fréquence 9 min

L'utilisateur transmet une nouvelle séquence directionnelle qu'il attribue au CETUD, intitulée ici **SAHM Terminus 38/45/58 → Terminus 43 Yeumbeul Nord**. La séquence comporte 49 rangs, dans l'ordre suivant :

1. Sham Terminus 38 45 58
2. Sham
3. Sham
4. Eglise Saint Joseph
5. Face École Manguiers II
6. Tapis Rouge
7. Paroisse Saint Dominique
8. Pharmacie Ndoss
9. Porte Camp Geremy Face UCAD
10. En Face Grande Porte Hôpital Fann
11. Fann Après Croisement
12. Lycée Seidou Nourou Tall
13. FASTEF
14. Résidence Sérigne Abass Sall Alkhayria
15. Face IPAM
16. Atlantis Group Siège Office
17. BICIS
18. Casino à côté de Agence Free
19. En Face Stade Demba Diop
20. Rond-point Jet d'Eau en face CBAO
21. Terrain Niarry Tally
22. Biscuiterie
23. Face Coris Bank
24. IMTECH
25. À côté de la SENELEC (Bourguiba)
26. Auchan Castor
27. En Face Dépôt SOBOA
28. Cité des Eaux devant Sen'Eau
29. Pont Hann près de la Maison du Saint Coran
30. Devant Pharmacie Diamalaye
31. Devant Tableau Tivaouane – Cimetière militaire
32. En Face Diacksao Poste de Santé El Hadji Moustapha Gaïndé
33. Diamaguène devant Station Shell
34. Baye Fall de Diamaguène
35. Rond-point Sicap
36. En Face Camp LGI Mbao près de la Station Total
37. Devant Ola Energie en face LGI Mbao
38. Devant Lobou Gaz Mbao
39. Fass Mbao Route de Yeumbeul, arrêt clando près de la Gendarmerie
40. Fass Mbao en face Pharmacie LGI Mbao
41. Fass Mbao devant Opéra Voyage
42. Fass Mbao devant Salon de coiffure Sope Serigne Fallou près du pont
43. Fass Mbao Tally Mame Diarra près du rond-point en face Charbonnerie
44. Boune Tally Bou Bess Marché Bara Gaye en face Boutique Al Amine
45. Boune Tally Bou Bess devant Sope Dabakh Couture
46. Garage Comico
47. Comico
48. Diouma Dji
49. Terminus 43 Yeumbeul Nord

**Fréquence annoncée : 9 minutes. Source attribuée par l'utilisateur : CETUD.**

#### Statut de preuve et décision

- Cette liste est conservée comme **transcription fournie par l'utilisateur et attribuée au CETUD**. Le document, lien ou scan CETUD original n'a pas encore été joint à cet audit ; l'attribution n'est donc pas vérifiée indépendamment dans ce commit.
- Elle constitue une troisième séquence distincte des deux directions Moovit déjà examinées (39 arrêts Gueule Tapée et 43 arrêts Mbao). Elle ne doit ni les remplacer ni être fusionnée avec elles.
- Les libellés de départ « SAHM Terminus 38/45/58 » et d'arrivée « Terminus 43 Yeumbeul Nord » sont compatibles avec une piste de retour vers Yeumbeul, mais leur correspondance exacte avec la paire de terminus officielle et le sens à publier doit être confirmée à partir du document source.
- La fréquence de 9 minutes est enregistrée comme valeur annoncée, sans en déduire une amplitude journalière, des heures de premier/dernier départ, des heures de passage à chaque arrêt ou une fréquence valable tous les jours.
- **Aucune injection dans le catalogue public à ce stade.** Ne pas modifier le tracé officiel, l'aller, les grilles Moovit, les horaires existants ni l'interface. Ne pas géocoder les arrêts génériques « Sham » par supposition.
- Prochaine preuve requise avant activation : le lien, PDF, photo ou extrait original CETUD permettant de contrôler la date, le numéro de ligne, le sens, les terminus, l'ordre des arrêts et la fréquence.



### Précision utilisateur et capture — deux sens de la ligne 58

L'utilisateur précise que la séquence de **49 arrêts** transmise précédemment correspond au **retour** (et non à un parcours aller-retour combiné). Une capture d'écran fournie ensuite montre l'autre fiche directionnelle : **Terminus 43 Yeumbeul Nord → Sham Terminus 38/45/58**, annoncée avec **41 arrêts**, une fréquence de **9 minutes** et une longueur de **21,3 km**. Les premiers arrêts visibles sont Terminus 43 Yeumbeul Nord, Tally Boubess, Boune Tally Bou Bess en face Les Délices de Mbao, puis plusieurs arrêts de Fass Mbao.

La différence 49/41 doit donc être lue comme deux comptages directionnels distincts, et non comme une erreur de total à additionner ou corriger. La capture confirme le libellé et les indicateurs affichés pour cette direction, mais ne permet pas de reconstituer les 41 arrêts complets ni de vérifier indépendamment la source CETUD. La séquence de 49 arrêts reste enregistrée dans son sens de retour tel que précisé par l'utilisateur ; la capture de 41 arrêts est conservée comme preuve partielle de l'autre sens. Fréquence annoncée : 9 min dans les deux éléments transmis. Aucun arrêt ni horaire supplémentaire n'est extrapolé et aucune donnée n'est encore injectée dans le catalogue public.


#### Lecture directionnelle consolidée

En prenant comme sens aller celui explicitement affiché sur la capture (**Terminus 43 Yeumbeul Nord → Sham Terminus 38/45/58**), la liste de 49 arrêts qui commence à SAHM/Sham et se termine à Terminus 43 Yeumbeul Nord correspond au **retour** (**Sham → Yeumbeul Nord**), conformément à la précision de l'utilisateur. La fiche de 41 arrêts est donc l'aller, et la séquence de 49 arrêts est le retour. Les deux comptages ne doivent pas être fusionnés. Le fournisseur de la capture n'étant pas identifiable dans l'image seule, ses indicateurs (41 arrêts, 21,3 km, 9 min) sont consignés comme éléments visibles transmis par l'utilisateur, et non comme certification CETUD indépendante. Le nombre complet des 41 arrêts reste inconnu ; seuls les premiers arrêts visibles sont transcrits.


### Correction de correspondance des terminus — confirmation utilisateur

L'utilisateur confirme que, pour cette ligne 58, **Mbao correspond à COMICO Yeumbeul** et **Gueule Tapée correspond à SAHM/Sham**. Il s'agit des mêmes pôles désignés par des noms de secteur/terminus différents, et non de deux corridors distincts. La fiche Moovit « Mbao – Gueule Tapée » correspond donc bien, au niveau des terminus, à la liaison **COMICO Yeumbeul – SAHM** publiée dans l'index AFTU et le guide de mobilité JOJ.

Conséquences pour la lecture des deux sens :
- Moovit **Mbao → Gueule Tapée** = **COMICO Yeumbeul → SAHM** = capture utilisateur **Terminus 43 Yeumbeul Nord → Sham Terminus 38/45/58** (41 arrêts annoncés).
- Moovit **Gueule Tapée → Mbao** = **SAHM/Sham → COMICO Yeumbeul** = séquence utilisateur de retour (49 arrêts retranscrits).

Cette confirmation corrige les réserves précédentes portant uniquement sur l'équivalence des noms de terminus. Elle renforce le rapprochement d'identité de la ligne 58 entre Moovit, l'index AFTU et le guide JOJ. Elle ne prouve toutefois pas à elle seule que chaque arrêt des fiches Moovit est identique à chaque arrêt des listes transmises, ni que l'ordre complet, la longueur ou les horaires ont été certifiés par l'opérateur. Les listes directionnelles restent séparées : 41 arrêts annoncés pour COMICO → SAHM et 49 arrêts retranscrits pour SAHM → COMICO ; fréquence annoncée de 9 minutes dans les éléments utilisateur. Ne pas additionner les deux nombres ni fabriquer les arrêts manquants du sens à 41 arrêts.

La contradiction avec la fiche cartographique AFTU détaillée (axe publié Fass Mbao–UCAD–Sham) reste à documenter séparément : l'équivalence des terminus est maintenant confirmée par l'utilisateur, mais elle ne suffit pas à valider tous les repères intermédiaires de cette carte. Aucune modification du catalogue public n'est effectuée par cette correction documentaire.


### Recoupement directionnel des arrêts Moovit — 8 décembre 2026

Les deux pages Moovit et leur PDF de ligne ont été rouverts et comparés aux éléments directionnels transmis par l'utilisateur. En appliquant la correspondance des terminus confirmée par l'utilisateur (Mbao = COMICO Yeumbeul ; Gueule Tapée = SAHM/Sham), les directions sont lues ainsi :

| Sens réel | Fiche Moovit (libellé de destination) | Nombre Moovit | Élément utilisateur |
|---|---|---:|---|
| COMICO Yeumbeul → SAHM | Gueule Tapée | 39 | Capture « Terminus 43 Yeumbeul Nord → Sham Terminus 38/45/58 » : 41 arrêts annoncés |
| SAHM/Sham → COMICO Yeumbeul | Mbao | 43 | Liste retranscrite : 49 arrêts |

**Repères effectivement communs ou rapprochables dans le sens SAHM → COMICO :** Moovit cite notamment Paroisse Saint Dominique, Terrain Niary Tally, CBAO, UCAD / Université Dakar, plusieurs points du boulevard du Président Habib Bourguiba, Usine des Eaux, Collège Mariama Niasse, N1, SIPS, Poste de Santé Gueye, École Alioune Gaye, Centre de Santé, Brigade de Gendarmerie et Carrefour Mbao. La liste utilisateur comporte notamment Paroisse Saint Dominique, Terrain Niarry Tally, SENELEC Bourguiba, Auchan Castor, Cité des Eaux, Diamalaye, Diacksao, Diamaguène, Sicap, Camp LGI Mbao, Ola Energie, Lobou Gaz, plusieurs arrêts de Fass Mbao, Boune Tally Bou Bess, Garage Comico, Comico et Diouma Dji.

Cette comparaison montre un **recoupement de corridor et de repères**, en particulier sur l'axe Gueule Tapée/UCAD – Bourguiba – Niarry Tally – secteur Mbao. Elle ne permet pas de faire une correspondance rang par rang : plusieurs libellés Moovit sont des adresses, des points d'intérêt ou « Arrêt De Bus », tandis que la liste utilisateur est plus détaillée dans les secteurs Fass Mbao / Boune / Comico. Les extraits Moovit consultés ne prouvent pas que chacun de ces arrêts correspond à une occurrence unique de la liste de 49.

**Sens COMICO → SAHM :** la capture utilisateur confirme le départ Terminus 43 Yeumbeul Nord et l'arrivée Sham Terminus 38/45/58, annonce 41 arrêts, 21,3 km et 9 min. Les premiers arrêts visibles (Tally Boubess, Boune Tally Bou Bess, puis Fass Mbao) sont cohérents avec un départ du secteur Yeumbeul/Comico et la progression vers Mbao. La fiche Moovit « Gueule Tapée » compte 39 arrêts et commence par deux libellés génériques, puis Rue DSM 775, Brigade de Gendarmerie, Centre de Santé, École Alioune Gaye et Poste de Santé Gueye ; le PDF confirme 39 arrêts et une durée de trajet de 51 min. Les seuls éléments visibles de la capture ne suffisent pas à vérifier l'ordre complet des 41 arrêts.

#### Horaires et fréquence : valeurs non interchangeables

- Moovit, direction Gueule Tapée : semaine 04:30–21:54, intervalle 12 min ; samedi/dimanche 05:00–21:48, intervalle 18 min.
- Moovit, direction Mbao : semaine 04:40–21:55, intervalle 15 min ; samedi/dimanche 05:10–21:50, intervalle 20 min.
- Éléments utilisateur : fréquence annoncée 9 min sur les deux fiches directionnelles ; la capture aller affiche également 21,3 km.

La fréquence de 9 min ne concorde donc pas avec les fréquences Moovit publiées (12/18 et 15/20 min). Elle doit rester une donnée utilisateur distincte, non fusionnée avec les grilles Moovit, tant que la date et le document source CETUD ou l'opérateur ne sont pas disponibles. Les amplitudes Moovit ne doivent pas être attribuées à la grille annoncée à 9 min.

#### Décision d'intégration

1. L'identité de la liaison et des deux terminus est désormais considérée comme rapprochée sur confirmation utilisateur : COMICO Yeumbeul ↔ SAHM/Gueule Tapée.
2. Les deux sens sont conservés séparément avec leurs comptages respectifs : 41 arrêts annoncés par la capture utilisateur pour COMICO → SAHM ; 49 arrêts retranscrits par l'utilisateur pour SAHM → COMICO ; 39/43 occurrences dans les fiches Moovit correspondantes.
3. Le recoupement des repères confirme un corridor commun, mais pas une correspondance complète de chaque arrêt ni une équivalence des fréquences.
4. Ne pas compléter les 41 arrêts à partir de suppositions, ne pas supprimer les 49 arrêts détaillés et ne pas réduire les listes Moovit en raison de leurs libellés génériques.
5. Aucune grille horaire par arrêt ne doit être injectée sur la seule base de la fréquence de 9 min : aucun premier/dernier départ fiable n'a été fourni pour cette grille et les horaires Moovit sont différents.
6. Maintenir cette PR en audit documentaire ; aucune modification du catalogue voyageurs, du tracé officiel, des horaires ou de l'interface dans ce commit.

Sources rouvertes :
- Moovit, sens « Gueule Tapée » (39 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit, sens « Mbao » (43 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- PDF Moovit ligne 58, 4 pages, deux directions : https://appassets.mvtdev.com/map/48/l/5996/18051519.pdf



### Vérification web complémentaire des fiches directionnelles AFTU 58 — 8 décembre 2026

Les deux pages Moovit directionnelles ont été rouvertes le 8 décembre 2026, ainsi que la fiche cartographique officielle AFTU ligne 58.

- Moovit, direction **Gueule Tapée** : la page affiche 39 arrêts, départ « Arrêt De Bus », arrivée « Bvar. Tapée / Rue 18 », durée annoncée d'environ 51 min. Amplitude publiée : 04:30–21:54 en semaine, intervalle 12 min ; 05:00–21:48 le week-end, intervalle 18 min.
- Moovit, direction **Mbao** : la page affiche 43 arrêts, départ « Bvar. Tapée / Av. Diop », arrivée « Arrêt De Bus », durée annoncée d'environ 52 min. Amplitude publiée : 04:40–21:55 en semaine, intervalle 15 min ; 05:10–21:50 le week-end, intervalle 20 min.
- La fiche officielle AFTU ligne 58, datée du 7 juillet 2026, publie le corridor : « Terminus Fass Mbao (Rail-Ba) – Route nationale 1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – Terminus Sham ».

#### Résultat de comparaison

La correspondance de terminus confirmée par l'utilisateur permet de relier les libellés Mbao/COMICO Yeumbeul et Gueule Tapée/SAHM-Sham. Les pages Moovit confirment donc l'existence de deux directions sur cette liaison, mais leurs fiches ne concordent pas en nombre d'arrêts avec les éléments utilisateur : 39 contre 41 dans le sens COMICO → SAHM ; 43 contre 49 dans le sens SAHM → COMICO.

Les listes Moovit contiennent plusieurs arrêts génériques et adresses, tandis que la liste de 49 fournie par l'utilisateur nomme précisément plusieurs points de Fass Mbao, Boune et Comico. Les repères communs (Paroisse Saint Dominique, Terrain Niary Tally, UCAD, boulevard Bourguiba, Usine des Eaux, secteur Mbao) confortent le rapprochement de corridor, mais ne permettent pas une équivalence rang par rang. La page officielle AFTU confirme les grands axes vers Sham, mais ne publie pas une liste exhaustive des arrêts et ne suffit pas à valider les 41/49 occurrences.

#### Décision maintenue

1. Conserver séparément les deux listes utilisateur : 41 arrêts annoncés COMICO → SAHM (capture partielle) et 49 arrêts retranscrits SAHM → COMICO.
2. Conserver les deux fiches Moovit comme références secondaires distinctes : 39 et 43 arrêts. Ne pas remplacer les listes utilisateur par Moovit et ne pas fusionner les comptages.
3. Ne pas importer les amplitudes/fréquences Moovit comme grille CETUD/AFTU : elles diffèrent de la fréquence de 9 min annoncée par l'utilisateur.
4. La fréquence de 9 min reste une information transmise par l'utilisateur pour les deux sens, sans amplitude ni heures de départ certifiées.
5. Le corridor officiel AFTU reste inchangé. Pas de modification de données voyageurs, d'horaires, de tracé, d'interface ou de compte à rebours dans cette PR documentaire.

Sources consultées le 8 décembre 2026 :
- Moovit, direction Gueule Tapée (39 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit, direction Mbao (43 arrêts) : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- AFTU, fiche officielle ligne 58 : https://aftu-senegal.org/map/dakar-urbain-ligne-58/


### Sources publiques complémentaires — identité et corridor de la ligne 58 — 8 décembre 2026

Une vérification complémentaire de sources publiques a été effectuée après la confirmation utilisateur des équivalences Mbao/COMICO Yeumbeul et Gueule Tapée/SAHM :

- L'index officiel AFTU actuellement publié libelle explicitement la **ligne 58 : SAHM – COMICO**. Il confirme donc directement la paire de terminus retenue dans cet audit.
- Le guide officiel de mobilité JOJ 2026 (CETUD) répertorie la **ligne 58 : COMICO YEUMBEUL – SAHM**, ce qui confirme indépendamment la même liaison et l'ordre inverse de présentation.
- La carte publique Topatoma du réseau de mobilité Dakar 2026 indique **58 FassMbao (Rail-ba) → SAHM**. Elle corrobore le grand axe de la fiche cartographique AFTU, mais son contenu se présente comme une carte de réseau basée sur le guide et ne constitue pas un relevé opérateur de chaque arrêt.
- Une publication de presse reproduisant une grille tarifaire Tata/AFTU décrit l'itinéraire **Fass Mbao (Rail-ba) – RN1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – SHAM**. Cette source secondaire ancienne recoupe les principaux repères du corridor officiel, mais n'établit pas l'actualité des arrêts ni des fréquences.

#### Conclusion affinée

L'identité de la liaison **AFTU 58 SAHM ↔ COMICO Yeumbeul** est désormais corroborée par l'index AFTU et le guide de mobilité JOJ 2026, en plus de la confirmation utilisateur. Le grand corridor Fass Mbao/Rail-Ba – Sicap Mbao – Diamaguène – Poste Thiaroye – Hann – Bourguiba – École normale – UCAD – SAHM est également recoupé par plusieurs représentations publiques.

Cela renforce l'identité de la ligne et du corridor, mais ne résout pas l'écart de comptage des fiches directionnelles (41/49 éléments utilisateur contre 39/43 occurrences Moovit) ni la divergence de fréquence (9 min annoncées par l'utilisateur contre 12/18 et 15/20 min publiées par Moovit). Les sources publiques consultées ne donnent pas les 41 arrêts complets ni une grille CETUD détaillée de 49 arrêts. Aucun arrêt intermédiaire ne doit être fabriqué ou fusionné rang par rang.

**Décision :** conserver la ligne 58 comme liaison identifiée SAHM–COMICO et maintenir les listes directionnelles séparées dans l'audit. Pas d'activation de grilles horaires publiques à 9 min et pas de remplacement des horaires Moovit sans une source de départ/fin de service et un contrôle de la liste complète. Le tracé voyageurs existant demeure inchangé.

Sources consultées :
- Index officiel AFTU (ligne 58 SAHM–COMICO) : https://aftu-senegal.org/infos-pratiques/
- Guide officiel de mobilité JOJ 2026, CETUD (ligne 58 COMICO YEUMBEUL–SAHM) : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- Carte publique Topatoma, réseau de mobilité Dakar 2026 : https://topatoma.saccessa.com/reseau
- Itinéraire et tarifs ligne 58 reproduits par Xibaaru : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/


### Validation utilisateur explicite des 49 arrêts — 8 décembre 2026

L'utilisateur valide explicitement la séquence complète de **49 arrêts** du sens **SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43 Yeumbeul Nord**. Cette validation confirme le contenu et l'ordre des 49 arrêts retranscrits dans la section « Nouvel élément transmis — retour AFTU 58 » ci-dessus. Elle remplace le statut antérieur « liste en attente de validation utilisateur » : la séquence est désormais **validée par l'utilisateur** pour ce sens.

La distinction avec l'autre direction est maintenue :
- **SAHM → COMICO Yeumbeul : 49 arrêts**, liste complète retranscrite et maintenant validée par l'utilisateur.
- **COMICO Yeumbeul → SAHM : 41 arrêts annoncés**, capture partielle ; la liste complète des 41 arrêts n'est pas encore disponible ni validée rang par rang.

La fréquence de 9 minutes est conservée comme fréquence annoncée dans les éléments transmis ; cette validation des 49 arrêts ne vaut pas validation indépendante de la fréquence, des amplitudes journalières ou des heures de premier/dernier départ. Les grilles Moovit (39/43 arrêts et fréquences distinctes) restent des éléments secondaires de comparaison et ne remplacent pas les deux séquences utilisateur.

**Décision de données :** considérer les 49 arrêts et leur ordre comme validés par l'utilisateur pour le sens SAHM → COMICO. Ne pas les déduire du sens opposé, ne pas les fusionner avec les 43 arrêts Moovit et ne pas compléter les 41 arrêts du sens COMICO → SAHM par supposition. Le tracé cartographique officiel, les horaires existants, les autres lignes et l'interface restent inchangés. L'intégration technique dans le catalogue voyageurs fera l'objet d'une modification ciblée et de tests dédiés, séparée de cet audit documentaire.
