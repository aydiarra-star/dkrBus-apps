# Audit de réconciliation de l’index AFTU — 12 décembre 2026

## Périmètre et décision

Comparaison en lecture seule de l’index public AFTU « Infos pratiques » avec les entrées AFTU de `src/data/mobility-lines.json` et les pages TransitRun accessibles le 12/12/2026.

**Aucune ligne, séquence, fréquence, fiche validée ou donnée voyageur n’est modifiée par cet audit.** Les libellés de l’index officiel sont consignés comme preuves de nomenclature ; ils ne suffisent pas à certifier les arrêts, le sens retour ou les horaires.

Sources consultées :
- AFTU, index « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche détaillée ligne 1 : https://aftu-senegal.org/map/dakar-urbain-ligne-1/
- AFTU, fiche détaillée ligne 24 : https://aftu-senegal.org/map/dakar-urbain-ligne-24/
- AFTU, fiche détaillée ligne 58 : https://aftu-senegal.org/map/dakar-urbain-ligne-58/
- TransitRun, index AFTU : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- TransitRun, fiche 84 : https://transitrun.com/fr/public-transit-line_84_226922

## Constat principal : décalage d’identifiant dans le bloc 78–89

L’index AFTU consulté associe les libellés suivants aux numéros officiels :

| Numéro affiché par AFTU | Libellé de l’index officiel |
|---:|---|
| 77 | Rufisque – Liberté 5 |
| 78 | Diamaguène – Liberté 5 |
| 79 | Sangalkam – Cambérène |
| 80 | Diamalaye – Darou Thioub |
| 81 | Beaux Maraîchers – Tivaouane Peul |
| 82 | Lat Dior – Comico Yeumbeul |
| 83 | Rufisque Arafat – Zone de Captage |
| 84 | Banoba – Liberté 5 |
| 85 | Tournalou Boune – Toubab Dialaw |
| 86 | Bambilor – Mosquée Massalikou Djinnane |
| 87 | MTOA – Liberté 5 |
| 88 | Bargny – Croisement Niague (Cité SICAP) |
| 89 | APIX – Dougar |
| 91 | APIX – Dougar |

Dans le fichier du dépôt, les entrées 78 à 89 portent actuellement, dans le même ordre, les libellés ci-dessus avec un numéro supérieur de 1 :
- dépôt 78 = Diamaguène–Liberté 5 (index AFTU 77) ;
- dépôt 79 = Sangalkam–Cambérène (index AFTU 78) ;
- dépôt 80 = Diamalaye–Darou Thioub (index AFTU 79) ;
- dépôt 81 = Beaux Maraîchers–Tivaouane Peul (index AFTU 80) ;
- dépôt 82 = Lat Dior–Comico Yeumbeul (index AFTU 81) ;
- dépôt 83 = Rufisque Arafat–Zone de Captage (index AFTU 82) ;
- dépôt 84 = UCAD–Jaxaay (index AFTU 83) ;
- dépôt 85 = Banoba–Liberté 5 (index AFTU 84) ;
- dépôt 86 = Tournalou Boune–Toubab Dialaw (index AFTU 85) ;
- dépôt 87 = Bambilor–Mosquée Massalikou Djinnane (index AFTU 86) ;
- dépôt 88 = MTOA–Liberté 5 (index AFTU 87) ;
- dépôt 89 = Bargny–Croisement Niague (index AFTU 88).

Cette observation est une correspondance de libellés ordonnés entre deux publications, **pas une autorisation de renuméroter automatiquement les fiches**. Il faut préserver les identifiants internes, les fiches directionnelles déjà validées et les conflits jusqu’à réconciliation explicite du registre.

## Cas à ne pas fusionner

### Ligne 24 — sens de la séquence

- L’index général AFTU affiche « UCAD – Notaire Guédiawaye ».
- La fiche détaillée AFTU du 21 mai 2026 décrit textuellement un itinéraire qui commence à « Terminus Notaire (Guédiawaye) » et se termine à « Terminus Université Cheikh Anta Diop ».
- Dans le dépôt, les champs `origin`/`destination` indiquent UCAD → Notaire, alors que les 14 `waypoints` sont ordonnés Notaire → UCAD.

Conclusion : conserver l’ordre publié de la fiche détaillée et signaler le désaccord de direction entre les champs et la séquence. Ne pas inverser automatiquement les arrêts ni fabriquer une séquence retour.

### Ligne 58 — trois identités documentaires distinctes

- L’index général AFTU affiche « SAHM – COMICO ».
- La fiche détaillée AFTU du 7 juillet 2026 décrit « Terminus Fass Mbao (Rail-Ba) » jusqu’à « Terminus SHAM », avec des repères intermédiaires.
- L’entrée actuelle du dépôt porte « Fass Mbao → Gueule Taupée », avec 12 points de passage et une URL de détail TransitRun/Moovit ; les repères textuels concordent largement avec la fiche AFTU, mais les champs terminaux et la provenance déclarée ne sont pas alignés.
- Une fiche directionnelle distincte SAHM/Gueule Tapée → COMICO Yeumbeul, à 49 arrêts, a été portée dans le travail récent ; elle ne doit pas être fusionnée avec cette fiche de 12 repères.

Conclusion : conserver séparément la fiche AFTU Fass Mbao–SHAM, la fiche index SAHM–COMICO et la fiche directionnelle SAHM–COMICO à 49 arrêts. Le fait qu’une partie des repères se ressemble ne prouve pas une identité de service, un sens inverse ou un remplacement. Aucun horaire ni fréquence n’est inféré.

### Ligne 84

- AFTU affiche actuellement **84 — Banoba–Liberté 5**.
- Le dépôt porte actuellement **84 — UCAD–Jaxaay**, libellé de l’index AFTU pour la ligne 83.
- TransitRun ne corrobore pas l’index officiel : son index AFTU décrit la ligne 84 comme « Grand Yoff – Jaxaay », tandis que sa fiche détaillée 84 indique « Terminus Jaxaay – Terminus » et 86 arrêts.

Conclusion : conserver ces trois observations séparées. Ne pas importer les 86 arrêts TransitRun dans la ligne 84 et ne pas déplacer automatiquement la séquence UCAD–Jaxaay.

### Ligne 90

L’index AFTU consulté ne présente pas de ligne 90 entre 89 et 91. Le dépôt possède néanmoins une entrée 90 documentée comme une fiche directionnelle de 82 arrêts aller et 82 arrêts retour, avec terminus « Terminus 90 (Départ) » et « Deni Birame Ndao Nord (Terminus) ».

Conclusion : l’absence du code 90 dans l’index public consulté est un écart de nomenclature à investiguer, pas une preuve d’invalidité de la fiche directionnelle déjà conservée. Ne pas supprimer ni renuméroter cette fiche.

### Ligne 91

AFTU affiche également « APIX – Dougar » sous le numéro 91, alors que le même libellé figure sous le numéro 89. Le dépôt porte APIX–Dougar sous le code 91. Les deux numéros officiels apparents doivent rester distincts tant que l’opérateur n’a pas expliqué cette répétition.

## Autre contradiction confirmée : ligne 1

La page générale AFTU affiche « Lat Dior – HLM Grand Yoff », tandis que la fiche détaillée AFTU du 18 mai 2026 décrit un parcours se terminant à « Espace HLM Grand Médine (face autoroute) ». Le dépôt conserve déjà les 21 repères de la fiche détaillée et une note de contradiction.

Décision : garder la note ; ne pas corriger le terminus sans confirmation de l’opérateur.

## Suites nécessaires

1. Refaire le rapprochement des identifiants AFTU du bloc 77–91 dans un registre de correspondance explicite, sans écraser les fiches directionnelles historiques.
2. Examiner les fiches officielles accessibles pour les lignes 77–89 ; distinguer la page d’index de chaque fiche détaillée.
3. Conserver TransitRun comme contrôle secondaire seulement ; ses divergences sur la ligne 84 interdisent toute promotion automatique.
4. Garder la ligne 90 et la ligne 91 séparées ; demander une preuve documentaire supplémentaire avant toute résolution de la répétition APIX–Dougar.
5. Pour les lignes 1, 24 et 58, préserver les divergences index/détail et les séquences existantes tant que l’identité et le sens ne sont pas réconciliés.
6. Ajouter des tests de non-régression si une correction de codes est ensuite proposée ; ne jamais déplacer silencieusement les séquences, arrêts, fréquences ou sens.
7. Maintenir les horaires et fréquences hors du calculateur tant que chaque sens et sa source ne sont pas indépendamment validés.
