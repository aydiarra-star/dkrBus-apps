# Audit des quatre inversions apparentes AFTU/TATA — 2026-12-02

## Périmètre

Relecture des quatre paires dont les champs de terminus sont inversés entre AFTU et TATA dans les fichiers actifs au commit `d313ebd301954906d1d02d085861e1cfd2b8e4e9` :

- `src/data/mobility-lines.json`
- `src/data/tata-lines.json`

Cet audit distingue impérativement les champs `origin/destination` de la séquence `waypoints`. Une fiche détaillée peut publier un parcours dans le sens opposé à l'ordre des terminus de la liste générale. Les documents historiques ou indépendants ne sont pas une preuve d'exploitation actuelle.

## Résultats

### Ligne 35

- Champs AFTU : Ngor → Pikine Texaco.
- Séquence détaillée AFTU : commence à « Terminus Pikine Texaco » et se termine à « Terminus Ngor ».
- Note AFTU déjà présente : la fiche détaillée décrit Pikine Texaco → Ngor, contrairement à l'ordre de la liste générale.
- Champs TATA : Pikine Texaco → Ngor.
- Waypoints TATA : Tally Boumack, Khourounar, Cité Lobatt Fall, Route Nationale, Croisement Cambérène, Patte d'Oie, Yoff, Aéroport ; même sens apparent que la séquence détaillée AFTU.

**Qualification :** inversion dans les champs généraux AFTU par rapport à la fiche détaillée ; les séquences AFTU détaillée et TATA sont cohérentes entre elles dans le sens Pikine Texaco → Ngor. Ne pas inverser les waypoints ; demander confirmation AFTU sur l'ordre des terminus de la liste générale.

### Ligne 61

- Champs AFTU : Almadies → Keur Massar.
- Séquence détaillée AFTU : commence à « Terminus Keur Massar » et se termine à « Terminus Almadies ».
- Champs TATA : Keur Massar → Almadies.
- Waypoints TATA : Route Nationale 1, Fass Mbao, SICAP Mbao, Poste Thiaroye, Autoroute, Patte d'Oie, Dispensaire Nabil Choucair, Aéroport, Almadies ; même sens apparent que la séquence détaillée AFTU.
- La source TATA est un document historique republié par Xibaaru.

**Qualification :** les champs généraux AFTU sont inversés par rapport à sa séquence détaillée et aux champs TATA. Le sens Keur Massar → Almadies est celui soutenu par les deux séquences de waypoints, mais la source TATA historique doit être reconfirmée. Ne pas retourner automatiquement les données.

### Ligne 73

- Champs AFTU : Lac Rose → Poste Thiaroye.
- Séquence détaillée AFTU : commence à « Terminus Poste Thiaroye » et se termine à « Terminus Lac Rose ».
- Champs TATA : Poste Thiaroye → Lac Rose.
- Waypoints TATA : Yeumbeul, Boune, MTOA, Keur Massar, Cité SAFCO, Niakourab, Darou Thioub, Croisement Niagues ; même sens apparent que la séquence détaillée AFTU.
- La source TATA est un document historique republié par Xibaaru.

**Qualification :** les champs généraux AFTU sont inversés par rapport à la séquence détaillée et aux champs TATA. Le sens Poste Thiaroye → Lac Rose est celui soutenu par les deux séquences de waypoints, mais la source TATA historique doit être reconfirmée. Ne pas retourner automatiquement les données.

### Ligne 84

- Champs AFTU : UCAD → Jaxaay.
- Waypoints AFTU : aucun.
- Champs TATA : Jaxaay → UCAD.
- La note TATA indique explicitement que la source historique ne fournit pas une liste complète d'arrêts, mais uniquement des paliers tarifaires. Les huit repères cités ne sont pas une séquence exhaustive d'arrêts.

**Qualification :** inversion apparente des champs, sans séquence directionnelle AFTU permettant de vérifier le sens. La séquence TATA n'est pas exploitable comme itinéraire complet ni comme preuve directionnelle. Ne pas conclure sur le sens ni construire de géométrie à partir de ces paliers.

## Conclusion

- Lignes 35, 61 et 73 : les séquences détaillées AFTU et TATA convergent vers un sens opposé à l'ordre des champs AFTU `origin/destination`. Cela signale une incohérence de métadonnées AFTU à faire confirmer, et non une raison de renverser les waypoints.
- Ligne 84 : sens non résolu faute de séquence AFTU et parce que la liste TATA est une liste de paliers tarifaires incomplète.
- Aucune correction de données n'est effectuée dans cet audit.
- Ces quatre lignes restent exclues de toute activation planner fondée sur ce seul recoupement.
