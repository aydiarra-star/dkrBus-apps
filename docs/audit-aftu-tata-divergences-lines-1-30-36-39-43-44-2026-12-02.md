# Audit ordonné AFTU/TATA — lignes 1, 30, 36, 39, 43 et 44

Date de l'audit : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Révision des fichiers : `ffb4093bfafd116b63f33ffffa47aae639da5cb8`  
Fichiers examinés :
- `src/data/mobility-lines.json` — blob `a4556e1b1c17d6b4a0a4b997299594d042037624`
- `src/data/tata-lines.json` — fichier relu sur la même révision.

## Méthode et limites

Comparaison des listes ordonnées AFTU et TATA, après normalisation Unicode (minuscules, accents et ponctuation neutralisés) et calcul d'une plus longue sous-séquence commune (LCS). La LCS indique seulement les libellés qui peuvent être alignés dans le même ordre. Elle ne prouve ni l'identité physique des arrêts, ni l'emprunt de la même rue, ni la complétude d'un itinéraire, ni l'exploitation actuelle.

Les fiches AFTU sont la source cartographique officielle référencée dans les données. Les fiches TATA examinées sont des transcriptions de Covoiturage.sn, explicitement qualifiées de source indépendante non officielle. Les dates de consultation dans les fichiers sont les 9–10 novembre 2026 ; les fiches TATA n'ont pas de date de publication exploitable. Aucune validation indépendante de terrain ou d'exploitation n'est établie par ce rapprochement.

## Résultats

| Ligne | AFTU | TATA | LCS | Observation |
|---|---:|---:|---:|---|
| 1 | 21 | 18 | 12 | Tronc commun fort mais non complet ; terminus détaillé AFTU à confirmer et doublon « Rue 34 » dans la séquence AFTU. |
| 30 | 18 | 6 | 5 | La fiche TATA ne couvre que le début du parcours ; aucun alignement ne prouve le reste jusqu'à Colobane. |
| 36 | 18 | 14 | 10 | Libellés partagés, mais différences d'ordre autour de Yoff / Centre aéré et étapes omises ou regroupées. |
| 39 | 15 | 11 | 8 | Étapes communes mais TATA regroupe « Gueule Tapée Claudel » et donne « Pont Sénégal 92 » là où AFTU indique « Pont de l’Émergence ». |
| 43 | 15 | 12 | 8 | Ordre différent autour de Bourguiba / Rue 10 / Grand Dakar / HLM ; TATA contient aussi le libellé générique « D.D.D ». |
| 44 | 13 | 8 | 7 | Tronc commun ordonné sur une partie du parcours ; « Pont Sénégal 92 » ne doit pas être assimilé automatiquement au « Pont de l’Émergence ». |

### Ligne 1

- AFTU et TATA ont les mêmes terminus dans leurs champs généraux (Lat Dior → HLM Grand Yoff).
- La fiche détaillée AFTU commence par « Gare Lat Dior » et se termine par « Terminus Espace HLM Grand Médine (face autoroute) ». La note AFTU signale déjà l'écart entre la liste générale et la fiche détaillée : terminus à confirmer.
- TATA omet le point initial et le terminus final dans sa liste de waypoints.
- Les libellés « Rue 9 bis » / « Rue 9bis », « Rue Abebebikila » / « Rue Abébé Bikila », « Cheikh Sidatyaidara » / « Cheikh Sidaty Aidara », « Giratoire Liberté VI » et « 2 voies de Liberté VI » présentent des variantes textuelles. Elles ne sont pas fusionnées automatiquement.
- AFTU contient deux occurrences successives de « Rue 34 » ; TATA n'en contient qu'une. Ne pas supprimer le doublon de source sans preuve qu'il s'agit d'une erreur.

### Ligne 30

- Les deux fiches annoncent Gadaye (Guédiawaye) → Gare de Colobane.
- TATA ne publie que six waypoints, jusqu'au Stade Amadou Barry ; AFTU en publie dix-huit, dont Lycée Canada, Route des Niayes, Cambérène, Liberté 6, Dieuppeul/Derklé, Bopp et Cité Port avant Colobane.
- Les cinq libellés internes alignés sont dans le même ordre, mais cela ne documente que le début du parcours. Les treize étapes AFTU restantes ne sont pas confirmées par cette fiche TATA.

### Ligne 36

- Les terminus généraux concordent : Marché Ndiarème → Ngor.
- La TATA commence par « Baye Laye », alors que l'AFTU commence par « Terminus Marché Ndiarème » puis « Parc Lambaye ». Ne pas traiter « Baye Laye » comme un alias sans preuve.
- « Cité des Enseignants » / « Cité Enseignants » est une variante textuelle plausible, à confirmer.
- AFTU place « École Dior » avant « Centre aéré de la BCEAO », puis « Yoff Village » et « Aéroport ». TATA regroupe « Église Caserne », omet plusieurs étapes, et place « Yoff-Village » avant « Centre Aéré de la BCEAO », puis « Aéroport ». Cette différence d'ordre doit rester signalée.
- La fiche TATA ne nomme pas explicitement le terminus Ngor dans ses waypoints.

### Ligne 39

- Les terminus généraux concordent : Lat-Dior → Diamalaye.
- TATA regroupe « Gueule Tapée Claudel » en un seul waypoint, tandis qu'AFTU distingue « Gueule Tapée » et « Claudel ».
- AFTU indique « Pont de l’Émergence » ; TATA indique « Pont Sénégal 92 ». Aucune équivalence géographique n'est prouvée ici.
- Les terminus et plusieurs étapes intermédiaires ne figurent pas dans la liste TATA.

### Ligne 43

- Les terminus généraux concordent : Ouakam → Thierno Ndiaye.
- AFTU place « Bourguiba » avant « Rue 10 », « Grand Dakar » et « HLM ». TATA place « Rue 10 », « Grand Dakar » et « HLM » avant « Bourguiba ». C'est une divergence d'ordre réelle dans les listes transcrites ; ne pas choisir arbitrairement une séquence.
- TATA utilise « D.D.D » en premier waypoint alors que la séquence AFTU commence par le terminus Ouakam et le Siège Expresso Ouakam. « D.D.D » n'est pas un arrêt identifié.
- TATA fusionne « Autoroute Bountou Pikine » alors qu'AFTU distingue « Autoroute » et « Bountou Pikine ».
- La fiche AFTU ne fournit pas de séquence distincte vérifiée pour le retour.

### Ligne 44

- Les terminus généraux concordent : Grand Mbao → Ouakam.
- Les libellés Route nationale 1, Poste Thiaroye, Autoroute, Patte d’Oie, Foire, Ancienne Piste et Mermoz sont alignés dans le même ordre.
- AFTU inclut aussi Fass Mbao, Sicap Mbao, Diamaguène et « Pont de l’Émergence ». TATA indique « Pont Sénégal 92 » ; aucune équivalence n'est établie.
- TATA ne nomme pas explicitement les terminus dans ses waypoints.

## Décision de qualité

1. Garder les six rapprochements en `REVIEW_ONLY` ; aucun ne devient une preuve de route complète.
2. Ne pas compléter les étapes absentes à partir d'une autre ligne ou d'une proximité de nom.
3. Ne pas fusionner « Pont Sénégal 92 » et « Pont de l’Émergence », ni « Baye Laye » et « Parc Lambaye », sans source géographique indépendante.
4. Ne pas corriger les ordres divergents des lignes 36 et 43 sans preuve primaire supplémentaire.
5. Conserver les doublons et variantes de libellés dans les transcriptions sources ; toute correction doit être traçable.
6. Aucun changement de route active, de graphe de routage, d'horaire, de correspondance ou de statut LIVE n'est autorisé par cet audit.

## Suite recommandée

Chercher une preuve primaire supplémentaire pour les lignes 30, 36, 39 et 43, en priorité les séquences complètes et les différences de direction. Les lignes 1 et 44 nécessitent notamment la vérification des terminus détaillés et du libellé de pont. À défaut de preuve, conserver les écarts comme non résolus.


## Complément de terrain — ligne 39 (2 décembre 2026)

Le responsable du projet précise le parcours de la ligne 39 vers la ville : **Pont de l’Émergence, puis Pont Sénégal 92**. Cette indication est enregistrée comme observation de terrain communiquée directement par le responsable du projet ; elle complète la transcription existante, mais ne constitue pas une source opérateur publiée ni une validation géographique indépendante.

Conséquences pour l'audit :
- La fiche AFTU transcrite dans le dépôt nomme « Pont de l’Émergence ».
- La fiche TATA secondaire transcrite dans le dépôt nomme « Pont Sénégal 92 ».
- La précision de terrain indique que les deux repères sont successifs sur le parcours concerné, et non deux libellés interchangeables pour un même point.
- Il ne faut donc ni fusionner les deux noms, ni remplacer l'un par l'autre, ni réécrire silencieusement les waypoints source.
- À la prochaine mise à jour des données, conserver les deux étapes dans cet ordre uniquement dans une couche d'évidence annotée comme « observation utilisateur / terrain à corroborer », sans l'injecter dans le graphe actif ni dans le planner avant vérification indépendante.

Cette précision lève l'ambiguïté d'interprétation du projet, mais la séquence reste REVIEW_ONLY jusqu'à corroboration par une fiche opérateur, une trace de parcours vérifiée ou un contrôle terrain documenté.

### Corroboration documentaire disponible

La fiche cartographique officielle AFTU de la ligne 39, publiée le 29 juin 2026, énumère « Pont de l’Émergence » puis « Police Parcelles », sans mentionner « Pont Sénégal 92 » dans sa séquence publiée. La fiche TATA secondaire, elle, nomme « Pont Sénégal 92 » sans l'étape Pont de l’Émergence. La précision terrain du responsable du projet complète donc ces deux transcriptions, mais le passage successif par les deux ponts n'est pas encore corroboré par la source AFTU publiée. Référence : https://aftu-senegal.org/map/dakar-urbain-ligne-39/ (consultation du 2 décembre 2026).
