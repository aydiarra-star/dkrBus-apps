# AFTU / TATA — revue ordonnée des 26 corridors à terminus concordants

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Méthode : recalcul en lecture seule depuis les deux fichiers actifs du SHA `afb43f200bc641ea7be152e32b32e83aa29a8800`. Aucun parcours, arrêt, horaire ou statut n'a été modifié.

## Sources et méthode

- Catalogue des corridors AFTU : `src/data/mobility-lines.json`, blob Git `a4556e1b1c17d6b4a0a4b997299594d042037624`.
- Fiches secondaires TATA : `src/data/tata-lines.json`, blob Git `d0ba9f6840a8336e9a71cc9b93e7684b5252e7a9`.
- La comparaison porte sur les 26 codes dont les origines et destinations normalisées concordent : 1, 4, 30, 33, 34, 36, 39, 40, 41, 43, 44, 45, 46, 48, 49, 50, 51, 55, 56, 62, 66, 76, 78, 79, 80 et 83.
- Normalisation : Unicode NFD, retrait des diacritiques, minuscules, ponctuation convertie en espaces et espaces compactés. Les libellés de terminus ne sont pas supprimés.
- Alignement : plus longue sous-séquence commune (LCS) des listes ordonnées. Le score est LCS / longueur maximale. Une LCS égale à la longueur TATA signifie seulement que tous les repères TATA apparaissent dans le même ordre dans la liste AFTU ; cela ne prouve ni complétude, ni identité de quai, ni actualité.
- Les fiches TATA ne fournissent qu'un sens. Les listes AFTU du catalogue officiel sont des corridors publiés, pas des preuves d'exploitation actuelle ni une paire de listes opérateur aller/retour.

## Résultat global

- 26/26 paires ont des terminus concordants après normalisation.
- 15/26 ont tous les repères TATA alignés dans le même ordre dans la séquence AFTU.
- 11/26 ont au moins un repère TATA absent ou non alignable dans l'ordre AFTU.
- Aucune des 26 fiches TATA ne fournit un retour indépendant.
- Aucun rapprochement n'est promu au routage.

### Tableau recalculé

| Code | Repères TATA | Repères AFTU | LCS | Score | Tous les repères TATA alignés |
|---:|---:|---:|---:|---:|---|
| 66 | 21 | 23 | 21 | 0,913 | Oui |
| 45 | 31 | 34 | 31 | 0,912 | Oui |
| 33 | 16 | 18 | 16 | 0,889 | Oui |
| 62 | 17 | 18 | 16 | 0,889 | Non |
| 80 | 15 | 17 | 15 | 0,882 | Oui |
| 41 | 18 | 21 | 18 | 0,857 | Oui |
| 83 | 12 | 14 | 12 | 0,857 | Oui |
| 50 | 17 | 20 | 17 | 0,850 | Oui |
| 56 | 10 | 12 | 10 | 0,833 | Oui |
| 76 | 10 | 12 | 10 | 0,833 | Oui |
| 40 | 9 | 11 | 9 | 0,818 | Oui |
| 49 | 19 | 22 | 18 | 0,818 | Non |
| 4 | 8 | 10 | 8 | 0,800 | Oui |
| 55 | 11 | 13 | 10 | 0,769 | Non |
| 48 | 9 | 12 | 9 | 0,750 | Oui |
| 78 | 10 | 12 | 9 | 0,750 | Non |
| 51 | 7 | 10 | 7 | 0,700 | Oui |
| 34 | 7 | 10 | 7 | 0,700 | Oui |
| 46 | 15 | 20 | 13 | 0,650 | Non |
| 1 | 18 | 21 | 12 | 0,571 | Non |
| 36 | 14 | 18 | 10 | 0,556 | Non |
| 44 | 8 | 13 | 7 | 0,538 | Non |
| 39 | 11 | 15 | 8 | 0,533 | Non |
| 43 | 12 | 15 | 8 | 0,533 | Non |
| 30 | 6 | 18 | 5 | 0,278 | Non |
| 79 | 4 | 15 | 4 | 0,267 | Oui |

## Détail des onze séquences avec repères TATA non alignés

Les positions sont les rangs dans la liste source, à partir de 1. Les libellés ci-dessous sont reproduits tels que présents dans les fichiers.

| Code | Repères TATA non alignés | Repères AFTU non retenus dans l'alignement LCS |
|---:|---|---|
| 1 | 8 Rue 9bis ; 11 Rue Abébé Bikila ; 12 Cheikh Sidaty Aidara ; 15 Giratoire de Liberté VI ; 16 2 voies de Liberté VI ; 18 Route Corniche de HLM Grand Médine | 1 Gare Lat Dior ; 8 Rue 34 ; 10 Rue 9 bis ; 13 Rue Abebebikila (Rue 11 prolongée) ; 14 Cheikh Sidatyaidara (Niary Tally) ; 17 Giratoire Liberté VI ; 18 Deux voies de Liberté VI ; 20 Route corniche HLM Grand Médine ; 21 Terminus Espace HLM Grand Médine (face autoroute) |
| 30 | 1 Gadaye (Guédiawaye) | 1 Terminus Gadaye (Guédiawaye) ; 7 Lycée Canada ; 8 Route des Niayes ; 9 Rond-point de Cambérène (Casebi) ; 10 Route des Niayes prolongée (Police des Parcelles Assainies) ; 11 Avenue Hyacinthe Thiandoum ; 12 Giratoire Liberté 6 ; 13 Allées Ababacar Sy (Dieuppeul/Derklé) ; 14 Allées Cheikh Sidaty Aïdara (Niaritally) ; 15 Rue El Hadj Amadou Malick Gaye (Bopp) ; 16 Avenue Cheikh Ahmadou Bamba (Cité Port) ; 17 Rocade Fann / Bel Air ; 18 Terminus Gare de Colobane |
| 36 | 1 Baye Laye ; 5 Cité des Enseignants ; 11 Église Caserne ; 13 Centre Aéré de la BCEAO | 1 Terminus Marché Ndiarème ; 2 Parc Lambaye ; 6 Cité Enseignants ; 12 Église ; 13 Caserne Sapeurs-Pompiers ; 14 École Dior ; 15 Centre aéré de la BCEAO ; 18 Terminus Ngor |
| 39 | 2 Gueule Tapée Claudel ; 6 Liberté VI ; 8 Pont Sénégal 92 | 1 Terminus Lat-Dior ; 2 Poste Médine ; 4 Gueule Tapée ; 5 Claudel ; 9 Liberté 6 ; 11 Pont de l’Émergence ; 15 Terminus Diamalaye |
| 43 | 1 D.D.D ; 6 Bourguiba ; 9 Autoroute Bountou Pikine ; 10 Tally Boubess | 1 Terminus Ouakam ; 2 Siège Expresso Ouakam ; 4 Bourguiba ; 10 Autoroute ; 11 Bountou Pikine ; 12 Tally Bou Bess ; 15 Terminus Thierno Ndiaye |
| 44 | 5 Pont Sénégal 92 | 1 Terminus Grand Mbao ; 3 Fass Mbao ; 4 Sicap Mbao ; 5 Diamaguène ; 9 Pont de l’Émergence ; 13 Terminus Ouakam |
| 46 | 2 Lycée Limamoulaye ; 11 Liberté | 1 Terminus SDE Serigne Assane ; 3 Lycée Limamou Laye ; 12 Rond-point Liberté 6 ; 13 Derklé ; 14 Dieuppeul (Sapeurs-Pompiers) ; 15 Stade Demba Diop ; 20 Terminus Lat-Dior |
| 49 | 4 2 voies Notaire | 1 Terminus Gadaye ; 5 Deux voies Notaire ; 15 Échangeur de Hann ; 22 Terminus Ngor |
| 55 | 2 Route Nationale 1 | 1 Terminus Rufisque Sonadis ; 3 Route nationale n° 1 ; 13 Terminus Petersen |
| 62 | 17 Penc Mi | 1 Terminus Arrêt Chérif (Rufisque) ; 18 Terminus Penc Mi (Gueule Tapée) |
| 78 | 3 Poste Thiaroye | 1 Terminus Diamaguène ; 4 Poste de police Thiaroye ; 12 Terminus Liberté 5 |

## Les quinze listes TATA intégralement alignées — mais pas complètes

Pour les codes 4, 33, 34, 40, 41, 45, 48, 50, 51, 56, 66, 76, 79, 80 et 83, tous les noms TATA apparaissent dans le même ordre dans la liste AFTU. Les longueurs différentes montrent cependant que les fiches TATA ne reprennent qu'une partie des repères AFTU, ou que les libellés de terminus diffèrent.

Le code 79 est un cas particulièrement important : les quatre repères TATA sont alignés, mais la fiche AFTU comporte 15 repères. Ce résultat ne valide donc pas un parcours complet TATA ; il indique seulement une inclusion ordonnée très partielle.

Les codes 45 et 66 ont les meilleurs recouvrements (31/34 et 21/23). Même dans ces cas, trois et deux repères AFTU respectivement restent hors alignement, et la source TATA demeure unidirectionnelle et secondaire.

## Doublons et libellés ambigus

- Dans la séquence AFTU de la ligne 1, le libellé normalisé « rue 34 » apparaît deux fois. Les deux occurrences sont conservées ; elles peuvent désigner deux passages ou points distincts. Aucune déduplication n'est effectuée.
- Aucun doublon exact normalisé n'a été détecté dans les 26 séquences TATA comparées.
- Les libellés génériques ou de type rue/axe ne doivent pas être convertis en coordonnées ni assimilés à un quai sans identifiant ou preuve de terrain.
- La normalisation neutralise accents et ponctuation, mais ne fusionne pas automatiquement les noms sémantiquement proches (« Liberté VI » et « Liberté 6 », par exemple). Les rapprochements sémantiques nécessitent une revue séparée.

## Cinq codes historiquement signalés — contrôle séparé

Ces cinq codes ne font pas partie des 26 paires concordantes de la revue historique. Le contrôle direct des champs actifs révèle toutefois que le code 60 n'a plus de terminus inversés dans les deux fichiers comparés : il affiche Colobane → Bargny des deux côtés. Les quatre autres codes (35, 61, 73 et 84) restent inversés dans les métadonnées. Le code 60 doit donc être traité comme une divergence entre l'ancien rapport et les fichiers actifs, sans présumer si l'ancien rapport ou la fiche actuelle est correcte. Les listes ne se comportent pas comme de simples inversions :

| Code | Origine / destination AFTU | Origine / destination TATA | Repères TATA / AFTU | LCS même ordre | LCS après inversion AFTU |
|---:|---|---|---:|---:|---:|
| 35 | Ngor → Pikine Texaco | Pikine Texaco → Ngor | 8 / 10 | 8 | 1 |
| 60 | Colobane → Bargny | Colobane → Bargny | 6 / 11 | 4 | 1 (comparaison historique) |
| 61 | Almadies → Keur Massar | Keur Massar → Almadies | 9 / 10 | 8 | 1 |
| 73 | Lac Rose → Poste Thiaroye | Poste Thiaroye → Lac Rose | 8 / 10 | 8 | 1 |
| 84 | UCAD → Jaxaay | Jaxaay → UCAD | 8 / 0 | 0 | 0 |

Pour 35, 61 et 73, les repères communs sont davantage alignés dans le même ordre que dans l'ordre inversé. Le code 60 est classé parmi les cinq conflits historiques, mais les deux fichiers actifs affichent maintenant les mêmes terminus Colobane → Bargny ; cette divergence de version doit être résolue à la source. Pour le code 84, aucune liste de points AFTU n'est disponible dans le catalogue comparé.

**Décision :** conserver ces cinq cas dans la file de revue historique ; confirmer l'écart de version du code 60 et résoudre les quatre inversions restantes. Ne retourner aucune liste et ne créer aucun retour.

## Correction d'une conclusion du rapport antérieur

Le document `docs/tata-aftu-network-scope-review-2026-11-14.md` indiquait que 17 lignes sur 26 avaient tous les repères TATA alignés dans le même ordre. Le recalcul sur les fichiers actifs et les mêmes longueurs/LCS du tableau donne **15 lignes**, et non 17. Les valeurs LCS et les scores du tableau historique sont par ailleurs reproduits. La différence vient de l'interprétation de la colonne LCS : un score élevé n'est pas équivalent à « tous les repères TATA alignés ». Les codes 62, 49 et 55 ont chacun un repère TATA non aligné malgré un score supérieur ou égal à 0,769.

## Décisions et prochaines preuves

1. Maintenir les 26 liens de terminus comme rapprochements de revue, pas comme identité de ligne validée.
2. Examiner manuellement les onze divergences, en priorité les codes 1, 30, 36, 39, 43 et 44.
3. Pour les quinze inclusions ordonnées, demander confirmation de la date, de la variante et de la complétude de la fiche TATA.
4. Traiter séparément les quatre inversions encore visibles dans les champs actifs (35, 61, 73 et 84) et l'écart historique du code 60, avec une preuve opérateur.
5. Obtenir les séquences TATA retour indépendantes, avec provenance et date, avant toute activation bidirectionnelle.
6. Ne pas injecter de coordonnées DDD/OSM issues d'une égalité de nom ; les 18 candidats DDD et les objets OSM restent `REVIEW_ONLY`.
7. Ne modifier ni les séquences AFTU, ni les horaires, ni les données de calculateur sur la base de cette comparaison.

Aucune base active, aucun secret, déploiement, publication ou archive source n'a été touché.
