# AFTU/TATA — contrôle de cohérence des fichiers directionnels actifs

Date : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Périmètre : inventaire statique des fichiers `src/data/aftu-*-directions.json`, de l'adaptateur `src/admin/aftuRouteEvidence.ts`, des fiches TATA secondaires et des tests de garde. Aucun horaire ni arrêt n'a été modifié.

## Décision synthétique

Le contrôle confirme que le dépôt contient 28 références AFTU directionnelles. Vingt-six possèdent deux listes d'arrêts distinctes. Les lignes 74 et 80 n'ont qu'une séquence publiée ; chacune possède en plus un objet `unconfirmedReturn` qui est une inversion de la liste aller et ne doit pas être présentée comme une séquence retour observée. Le code de l'adaptateur ne les expose pas comme séquence inbound, ce qui est le comportement attendu.

Les 62 fiches TATA restent des descriptions secondaires à sens unique. Elles ne constituent pas un second réseau opérateur à additionner à AFTU et ne fournissent aucune séquence retour indépendante.

## Inventaire AFTU observé sur le SHA de départ

Les longueurs ci-dessous sont celles des listes que l'adaptateur peut lire comme séquences documentées (`directions.outbound/inbound`, ou `waypoints/inboundWaypoints`). Pour les lignes 74 et 80, la colonne inbound est volontairement zéro : le retour miroir est conservé dans `unconfirmedReturn`, pas dans `inboundWaypoints`.

| Ligne | Aller | Retour documenté | Observation |
|---:|---:|---:|---|
| 30 | 77 | 74 | Libellés anonymes répétés ; deux listes distinctes |
| 57 | 56 | 57 | Libellés anonymes répétés |
| 58 | 39 | 43 | Listes distinctes |
| 62 | 72 | 68 | Listes distinctes |
| 64 | 61 | 61 | Listes distinctes |
| 65 | 57 | 56 | Listes distinctes |
| 66 | 77 | 77 | Fichier de retour séparé, deux sources directionnelles |
| 67 | 71 | 71 | Listes distinctes |
| 68 | 50 | 50 | Listes distinctes |
| 70 | 58 | 57 | Feuilles directionnelles secondaires numérotées ; arrêts anonymes |
| 71 | 54 | 55 | Listes distinctes |
| 72 | 78 | 78 | Feuilles directionnelles secondaires numérotées |
| 73 | 75 | 75 | Feuilles directionnelles secondaires numérotées |
| 74 | 14 | **0** | Retour miroir stocké séparément comme non confirmé |
| 75 | 52 | 51 | Listes distinctes |
| 79 | 92 | 93 | Feuilles directionnelles secondaires numérotées |
| 80 | 17 | **0** | Retour miroir stocké séparément comme non confirmé |
| 81 | 71 | 71 | Feuilles directionnelles secondaires numérotées |
| 82 | 51 | 49 | Listes distinctes |
| 83 | 93 | 90 | Séquences CETUD validées par le responsable du projet ; fréquence transmise 11 min |
| 84 | 73 | 73 | Référence CETUD transmise ; fréquence 14 min ; heures disponibles uniquement au retour |
| 85-unverified | 89 | 95 | Référence non attribuée ; non validée |
| 86 | 68 | 64 | Référence CETUD transmise ; horaires transcrits non validés |
| 87 | 68 | 71 | Référence CETUD transmise ; départs théoriques seulement |
| 88 | 78 | 81 | Séquences complètes validées par le responsable du projet |
| 89 | 55 | 53 | Séquences complètes validées par le responsable du projet |
| 90 | 82 | 82 | Séquences directionnelles validées ; settings de durée séparés |
| 91 | 70 | 70 | Séquences CETUD validées par le responsable du projet |

### Comptage des horaires

- 17 des 28 références ont des paramètres de grille pour les deux sens dans `outboundSchedule` et `inboundSchedule` : 30, 57, 58, 62, 64, 65, 66, 67, 68, 70, 71, 72, 73, 75, 79, 81 et 82.
- Les 11 autres références (74, 80, 83, 84, 85-unverified, 86, 87, 88, 89, 90 et 91) n'ont pas deux grilles de service ligne/sens exploitables dans ces propriétés. Les horaires du corridor Rufisque–Tivaouane Peulh présents sous `otherCorridor` dans le fichier 74 ne sont pas ceux de la variante Bargny–Cité COCEHAS et ne sont pas attribués à cette ligne.
- La ligne 84 possède 73 heures au retour, une pour chaque point, mais aucune heure Aller. Le code d'évidence expose ce déséquilibre sans compléter l'Aller.
- La ligne 86 conserve des heures transcrites avec le statut non validé ; elles ne sont pas traitées comme des horaires de passage certifiés.
- La fréquence 17,5 min de la référence 85 est le milieu des plages communiquées 10–15 min en pointe et 15–25 min hors pointe ; la ligne reste `unassigned-route-reference` et cette valeur ne peut pas fonder un compte à rebours passager.
- Les paramètres CETUD réseau généraux (fenêtre 05:30–22:00, pointe 10–15 min, hors pointe 25–40 min) sont des settings de référence réseau. Ils ne constituent pas un horaire individuel garanti pour chaque ligne.
- Les paramètres de durée 75–90 min et 82 arrêts par sens de la ligne 90 restent des paramètres distincts de ses listes de points ; ils ne donnent pas les heures de passage à chaque arrêt.

## Cas de retours à ne pas promouvoir

### Ligne 74

La page AFTU donne un seul ordre, de Bargny gare ferroviaire à Cité COCEHAS, en 14 étapes. Le fichier contient un tableau `unconfirmedReturn.waypoints` de 14 points inversés, mais précise lui-même que la page ne publie pas cet ordre retour. Les horaires Moovit enregistrés sous `otherCorridor` décrivent Rufisque–Tivaouane Peulh, pas la variante Bargny–COCEHAS. Il faut donc laisser inbound vide dans l'adaptateur.

### Ligne 80

La page AFTU donne un seul ordre, de Diamalaye à Darou Thioub, en 17 étapes. Le fichier contient un tableau `unconfirmedReturn.waypoints` de 17 points inversés, explicitement décrit comme une inversion non observée. Il ne faut pas le présenter comme retour confirmé.

## Statuts de validation à garder distincts

- Confirmés par validation du responsable du projet : 83, 88, 89 et 91.
- Source utilisateur/CETUD transmise, sans drapeau `validatedByProjectOwner=true` dans le fichier : 84, 86 et 87. Ne pas assimiler « fourni » à « validé ».
- Référence non attribuée : 85-unverified.
- 90 : statut `user-validated-directional-sequences`, mais sans booléen `validatedByProjectOwner` explicite ; ne pas réécrire sa provenance.
- Les fiches AFTU officielles sont souvent des corridors d'un seul sens ; l'index officiel n'est pas une liste exhaustive d'arrêts ordonnés. Seules les variantes locales de rues des lignes 2 et 5 décrivent explicitement certains détours de retour, pas un itinéraire retour complet.

## TATA — statut de la source secondaire

- `tata-lines.json` contient 62 fiches secondaires Covoiturage.sn, chacune avec une seule description directionnelle.
- Les fiches secondaires TATA sont traitées comme des sources de comparaison du réseau AFTU (les minibus AFTU étant couramment appelés « Tata »), pas comme 62 lignes supplémentaires à additionner.
- Le dépôt contient seulement deux fiches candidates dans `tataPublishedRouteCandidates.ts` (lignes 1 et 2), explicitement `NEEDS_HUMAN_REVIEW`.
- `TATA_UNTIMED_STAGES` dans `tataBoardReview.ts` représente des colonnes de sections tarifaires sans heures ; ce ne sont pas des horaires ni nécessairement des appels d'arrêt exhaustifs. Ne pas les utiliser pour remplir un retour manquant.
- L'audit comparatif antérieur a identifié 26 paires AFTU/TATA à terminus concordants et cinq paires à terminus inversés. Même lorsque les repères TATA apparaissent dans le même ordre dans une séquence AFTU, cela ne valide ni la complétude, ni la date d'exploitation, ni l'identité des quais. Aucun retour TATA indépendant n'est disponible.

## Couche cartographique AFTU/TATA

Le fichier `src/data/aftuTataMapRoutes.ts` contient 11 lignes schématiques avec 2 à 7 points chacune. Le test `aftuTataMapRoutes.test.ts` vérifie les bornes géographiques générales, la présence de certains noms et l'unicité des identifiants ; il ne valide pas individuellement chaque coordonnée, quai, côté de rue ou tracé opérateur. Les commentaires du fichier indiquent que les segments routiers OSRM sont destinés à la carte seulement et ne constituent pas une trace GPS ou une donnée du planner. `TransitMap.tsx` ne l'importe pas directement. Ces points restent donc une couche de repères cartographiques, pas des arrêts AFTU/TATA certifiés.

## Garde-fous et action effectuée

Un nouveau test `src/admin/aftuRouteEvidence.integrity.test.ts` a été ajouté pour verrouiller quatre frontières de source :
1. les retours 74 et 80 non confirmés ne sont pas exposés comme inbound documenté ;
2. la référence 85 reste non attribuée et non validée ;
3. les 73 heures du retour 84 ne sont pas copiées vers l'aller ;
4. les statuts de validation 83/88/89/91 restent distincts des références fournies 86/87.

Le test n'ajoute aucun arrêt ni horaire. Il protège l'adaptateur de lecture seule contre une promotion accidentelle des preuves incomplètes.

## Limites et suite

- Les pages de corridor AFTU, les captures CETUD transmises et les fiches TATA secondaires ont des niveaux de preuve différents ; ne pas les fusionner.
- Obtenir les séquences de retour indépendantes des lignes 74 et 80 avant tout affichage bidirectionnel confirmé.
- Clarifier la source et l'attribution de 85 avant toute publication.
- Obtenir une preuve indépendante des horaires de passage de la ligne 84 pour le sens Aller et valider les transcriptions 86.
- Maintenir les 62 fiches TATA en `NEEDS_HUMAN_REVIEW` et sans retour généré.
- Aucun géocodage, fusion de quai, horaire synthétique, activation planner, écriture base de données ou publication LIVE n'a été effectué.

Statut global : `DOCUMENTED / PARTIAL / REVIEW_ONLY`.


## Écarts avec l'inventaire structurel du 13 novembre

L'ancien tableau de `aftu-directional-dataset-structural-audit-2026-11-13.md` indiquait 14/14 points pour la ligne 70, 14/14 pour la ligne 74 et 17/17 pour la ligne 80. Les fichiers actuellement présents ne doivent pas être comparés comme s'il s'agissait nécessairement des mêmes pièces sources :

- **Ligne 70 :** le fichier actuel annonce explicitement `secondary-numbered-directional-sheets` et contient 58/57 occurrences. La provenance et le format ne sont pas identiques à un simple corridor de 14 points ; aucune fusion ni continuité de version n'est présumée.
- **Ligne 74 :** le fichier courant conserve 14 points publiés et 14 points inversés sous `unconfirmedReturn`. Le nombre 14/14 de l'ancien tableau ne rend pas le retour indépendant ni confirmé.
- **Ligne 80 :** le fichier courant conserve 17 points publiés et 17 points inversés sous `unconfirmedReturn`. Même réserve : le second tableau n'est pas une preuve d'observation du retour.

Ces écarts sont signalés pour traçabilité, pas corrigés automatiquement. Une comparaison de versions nécessite de retrouver les archives exactes utilisées pour le rapport du 13 novembre et de confirmer la provenance de chaque feuille.
