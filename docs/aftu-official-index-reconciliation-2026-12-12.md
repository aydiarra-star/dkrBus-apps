# Audit de réconciliation de l’index AFTU — correction du 12 décembre 2026

## Correction importante

Une nouvelle lecture directe de la page officielle AFTU « Infos pratiques » a révélé une erreur dans la version précédente de cet audit : **le bloc 77–89 n’est pas décalé d’un numéro dans le manifeste**. Les identifiants 77 à 89 sont alignés avec les libellés de l’index officiel. La fiche détaillée de la ligne 81 confirme le sens Tivaouane Peul → Gare des Baux Maraîchers, déjà porté dans le manifeste.

La version précédente affirmait à tort que l’index officiel affichait 84 Banoba–Liberté 5 et 89 APIX–Dougar. La page officielle consultée indique bien :
- 84 : UCAD – Jaxaay ;
- 85 : Banoba – Liberté 5 ;
- 86 : Tournalou Boune – Toubab Dialaw ;
- 87 : Bambilor – Mosquée Massalikou Djinnane ;
- 88 : MTOA – Liberté 5 ;
- 89 : Bargny – Croisement Niague (Cité SICAP) ;
- 91 : APIX – Dougar.

Il ne faut donc **ni renuméroter ni décaler les entrées AFTU 77–89**.

## Périmètre et méthode

Comparaison en lecture seule de l’index public AFTU « Infos pratiques », des entrées AFTU de `src/data/mobility-lines.json` et de fiches détaillées disponibles le 12/12/2026.

**Aucune ligne, séquence, fréquence, fiche validée ou donnée voyageur n’est modifiée par cet audit.** Les libellés d’index prouvent l’identité affichée par l’opérateur, mais ne suffisent pas à certifier les arrêts, le sens retour, la géométrie ou les horaires.

Sources :
- AFTU, index « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche détaillée ligne 1 : https://aftu-senegal.org/map/dakar-urbain-ligne-1/
- AFTU, fiche détaillée ligne 24 : https://aftu-senegal.org/map/dakar-urbain-ligne-24/
- AFTU, fiche détaillée ligne 58 : https://aftu-senegal.org/map/dakar-urbain-ligne-58/
- AFTU, fiche détaillée ligne 81 : https://aftu-senegal.org/map/dakar-urbain-ligne-81/
- AFTU, fiche détaillée ligne 83 : https://aftu-senegal.org/map/dakar-urbain-ligne-83/
- TransitRun, index AFTU : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- TransitRun, fiche 84 : https://transitrun.com/fr/public-transit-line_84_226922

## Rapprochement vérifié des lignes AFTU 77–91

| Code AFTU | Index officiel | Entrée du manifeste | Résultat |
|---:|---|---|---|
| 77 | Rufisque – Liberté 5 | Rufisque → Liberté 5 | Identité concordante |
| 78 | Diamaguène – Liberté 5 | Diamaguène → Liberté 5 | Identité concordante |
| 79 | Sangalkam – Cambérène | Sangalkam → Cambérène | Identité concordante |
| 80 | Diamalaye – Darou Thioub | Diamalaye → Darou Thioub | Identité concordante |
| 81 | Beaux Maraîchers – Tivaouane Peul | Tivaouane Peul → Baux Maraîchers | Fiche détaillée confirme Tivaouane Peul → Baux Maraîchers ; l’ordre du libellé d’index n’est pas le sens de circulation |
| 82 | Lat Dior – Comico Yeumbeul | Lat Dior → Comico Yeumbeul | Identité concordante |
| 83 | Rufisque Arafat – Zone de Captage | Rufisque Arafat → Zone de Captage | Identité concordante |
| 84 | UCAD – Jaxaay | UCAD → Jaxaay | Identité concordante |
| 85 | Banoba – Liberté 5 | Banoba → Liberté 5 | Identité concordante |
| 86 | Tournalou Boune – Toubab Dialaw | Tournalou Boune → Toubab Dialaw | Identité concordante |
| 87 | Bambilor – Mosquée Massalikou Djinnane | Bambilor → Mosquée Massalikou Djinane | Identité concordante ; variante orthographique |
| 88 | MTOA – Liberté 5 | MTOA → Liberté 5 | Identité concordante |
| 89 | Bargny – Croisement Niague (Cité SICAP) | Bargny → Croisement Niague (Cité SICAP) | Identité concordante |
| 90 | Aucun code 90 affiché dans l’index consulté | Entrée 90 conservée dans le manifeste | Absence dans l’index à investiguer ; ne pas supprimer |
| 91 | APIX – Dougar | APIX → Dougar | Identité concordante |

### Ligne 81 — orientation établie par la fiche détaillée

La page d’index affiche le libellé « Beaux Maraîchers – Tivaouane Peul », mais la fiche détaillée AFTU du 14 juillet 2026 ordonne explicitement le parcours de « Terminus Tawfeex » à « Terminus Gare des Baux Maraîchers ». Le manifeste porte Tivaouane Peul (Cité Tawfeex) → Baux Maraîchers et les 16 repères de cette fiche dans le même ordre. Le sens de la fiche détaillée et du manifeste concorde. Ne pas inverser les waypoints sur la seule base de l’ordre des terminus dans le libellé général.

### Ligne 84 — divergence secondaire TransitRun

L’index AFTU et le manifeste concordent sur UCAD–Jaxaay. TransitRun décrit toutefois une autre identité pour son code 84 (index Grand Yoff–Jaxaay, fiche détaillée « Terminus Jaxaay – Terminus », 86 arrêts). Cette divergence concerne TransitRun ; elle ne remet pas en cause la concordance AFTU/manifeste. Ne pas importer les 86 arrêts TransitRun dans la ligne 84.

### Disponibilité des fiches détaillées 84–89 et 91

Dans la page AFTU « Infos pratiques » consultée, les lignes 84 à 89 et 91 sont affichées avec leur libellé, mais les mentions « Voir itinéraire » correspondantes ne sont pas des liens vers des fiches détaillées accessibles depuis cette page. La fiche de la ligne 83 est, elle, accessible. Cela explique pourquoi le manifeste conserve les identités de ces lignes sans importer une séquence de stops non consultable depuis l’index. Il faut chercher une fiche officielle distincte ou une publication opérateur avant de compléter les arrêts.

### Ligne 90 et ligne 91

L’index AFTU consulté saute le code 90 et affiche APIX–Dougar sous 91. Le manifeste conserve une entrée 90 sans séquence détaillée et une entrée 91 APIX–Dougar. L’absence du code 90 dans cet index n’est pas une preuve d’invalidité de l’entrée 90 ; ne pas supprimer ni renuméroter.

## Autres divergences documentaires à préserver

### Ligne 24 — sens de la séquence

- L’index général AFTU affiche « UCAD – Notaire Guédiawaye ».
- La fiche détaillée AFTU du 21 mai 2026 décrit textuellement un itinéraire qui commence à « Terminus Notaire (Guédiawaye) » et se termine à « Terminus Université Cheikh Anta Diop ».
- Dans le dépôt, les champs `origin`/`destination` indiquent UCAD → Notaire, alors que les 14 `waypoints` sont ordonnés Notaire → UCAD.

Conclusion : conserver l’ordre publié de la fiche détaillée et signaler le désaccord de direction entre l’index/champs et la séquence. Ne pas inverser automatiquement les arrêts ni fabriquer une séquence retour.

### Ligne 58 — index et fiche détaillée

- L’index général AFTU affiche « SAHM – COMICO ».
- La fiche détaillée AFTU du 7 juillet 2026 décrit « Terminus Fass Mbao (Rail-Ba) » jusqu’à « Terminus SHAM », avec des repères intermédiaires.
- L’entrée actuelle du dépôt porte « Fass Mbao → Gueule Taupée », avec 12 points de passage ; les champs terminaux et la provenance déclarée nécessitent une réconciliation.
- Une fiche directionnelle distincte SAHM/Gueule Tapée → COMICO Yeumbeul, à 49 arrêts, a été portée dans le travail récent ; elle ne doit pas être fusionnée avec cette fiche de 12 repères.

Conclusion : conserver séparément l’identité de l’index SAHM–COMICO, la fiche détaillée Fass Mbao–SHAM et la fiche directionnelle SAHM–COMICO à 49 arrêts. Le fait que des repères se ressemblent ne prouve pas une identité de service, un sens inverse ou un remplacement. Aucun horaire ni fréquence n’est inféré.

### Ligne 1 — terminus index/détail

La page générale AFTU affiche « Lat Dior – HLM Grand Yoff », tandis que la fiche détaillée AFTU du 18 mai 2026 décrit un parcours se terminant à « Espace HLM Grand Médine (face autoroute) ». Le dépôt conserve déjà les 21 repères de la fiche détaillée et une note de contradiction.

Décision : garder la note ; ne pas corriger le terminus sans confirmation de l’opérateur.

## Suites nécessaires

1. Ne pas renuméroter les lignes AFTU 77–89 : leurs identités sont alignées sur l’index officiel consulté.
2. Conserver la ligne 81 dans le sens attesté par sa fiche détaillée : Tivaouane Peul → Baux Maraîchers.
3. Garder la ligne 90 séparée et investiguer son absence dans l’index public, sans supprimer la fiche existante.
4. Garder la ligne 91 APIX–Dougar distincte.
5. Pour les lignes 1, 24 et 58, préserver les divergences index/détail tant que l’identité et le sens ne sont pas réconciliés.
6. Conserver TransitRun comme contrôle secondaire ; ne pas importer ses arrêts de ligne 84 en contradiction avec la fiche AFTU.
7. Ajouter des tests de non-régression si une correction de codes est ensuite proposée ; ne jamais déplacer silencieusement les séquences, arrêts, fréquences ou sens.
8. Maintenir les horaires et fréquences hors du calculateur tant que chaque sens et sa source ne sont pas indépendamment validés.

## Traçabilité de la correction

Cette version remplace explicitement les conclusions erronées sur le prétendu décalage 77–89. Elle est établie après lecture directe de la page AFTU « Infos pratiques » et de la fiche détaillée ligne 81. Les données passagers du manifeste ne sont pas modifiées.
