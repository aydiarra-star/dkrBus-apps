# Audit des inversions apparentes AFTU/TATA — lignes 35, 61, 73 et 84

Date : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Révision des catalogues : `946d4574459e6d576b0cc611e22770d0ff7c16d7`  
Périmètre : lecture seule ; aucune donnée de service n'a été modifiée.

## Conclusion

Les quatre cas du croisement terminus ne doivent pas être interprétés comme quatre itinéraires à inverser.

- **35, 61 et 73 :** les champs `origin` / `destination` du catalogue AFTU sont inversés par rapport à l'ordre explicite de la fiche cartographique AFTU. Pour ces trois lignes, les séquences TATA disponibles suivent également le sens décrit par la fiche AFTU. Il s'agit donc d'une incohérence de métadonnées AFTU, pas d'une preuve de sens inverse entre les deux réseaux.
- **84 :** il n'existe pas de séquence d'arrêts AFTU dans le catalogue actif. La fiche historique TATA retrouvée publie des paliers tarifaires aller/retour, pas une séquence complète d'arrêts. Le sens de la ligne ne peut pas être déduit d'un ordre de waypoints.

Aucune correction automatique des champs, aucune inversion de séquence, aucun ajout au calculateur ou à la carte d'exploitation n'est autorisé par ce constat.

## Ligne 35

Catalogue AFTU actif :
- Métadonnées : `Ngor → Pikine Texaco`.
- Waypoints : commencent par `Terminus Pikine Texaco` et se terminent par `Terminus Ngor`.
- Note déjà présente dans le fichier : la fiche détaillée décrit Pikine Texaco vers Ngor, alors que l'intitulé de la liste générale présente les terminus dans l'ordre inverse.

La fiche officielle AFTU consultée affiche explicitement « TERMINUS PIKINE TEXACO » puis les étapes intermédiaires jusqu'au « TERMINUS NGOR » ; elle est datée du 28 juin 2026. La fiche TATA cataloguée donne aussi Pikine Texaco → Ngor et une séquence alignée sur les huit repères internes AFTU.

**Décision :** conserver la séquence détaillée Pikine Texaco → Ngor comme transcription de cette fiche, tout en signalant que les champs généraux AFTU sont incohérents. Ne pas réécrire ces champs sans contrôle de la liste générale AFTU.

Source primaire consultée : https://aftu-senegal.org/map/dakar-urbain-ligne-35/

## Ligne 61

Catalogue AFTU actif :
- Métadonnées : `Almadies → Keur Massar`.
- Waypoints : commencent par `Terminus Keur Massar` et se terminent par `Terminus Almadies`.

La fiche officielle AFTU consultée affiche « TERMINUS KEUR MASSAR » puis Route Nationale 1, Fass Mbao, SICAP Mbao, Poste Thiaroye, Autoroute, Patte d'Oie, Dispensaire Nabil Choucair et Aéroport, jusqu'au « TERMINUS ALMADIES ». La page affiche la date du 7 juillet 2026.

La séquence TATA du catalogue, issue d'un document historique republié par Xibaaru, est également dans le sens Keur Massar → Almadies. Cette source secondaire doit rester datée et non assimilée à une confirmation d'exploitation actuelle.

**Décision :** incohérence de métadonnées AFTU ; séquence détaillée lisible dans le sens Keur Massar → Almadies. Conserver la provenance historique de la séquence TATA et demander confirmation opérateur avant toute activation.

Source primaire consultée : https://aftu-senegal.org/map/dakar-urbain-ligne-61/  
Source secondaire TATA : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/

## Ligne 73

Catalogue AFTU actif :
- Métadonnées : `Lac Rose → Poste Thiaroye`.
- Waypoints : commencent par `Terminus Poste Thiaroye` et se terminent par `Terminus Lac Rose`.

La fiche officielle AFTU consultée affiche « TERMINUS POSTE THIAROYE » puis Yeumbeul, Boune, MTOA, Keur Massar, Cité SAFCO, Niakourab, Darou Thioub, Croisement Niagues et « TERMINUS LAC ROSE ». La page affiche la date du 13 juillet 2026.

La séquence TATA du catalogue est elle aussi dans le sens Poste Thiaroye → Lac Rose, avec les huit repères internes alignés. Elle provient du document historique de tarifs republié par Xibaaru ; ce n'est pas une validation d'exploitation actuelle.

**Décision :** incohérence de métadonnées AFTU ; la fiche détaillée donne Poste Thiaroye → Lac Rose. Ne pas inverser les waypoints. Confirmer l'état opérationnel auprès de l'opérateur avant activation.

Source primaire consultée : https://aftu-senegal.org/map/dakar-urbain-ligne-73/  
Source secondaire TATA : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/

## Ligne 84

Catalogue AFTU actif :
- Métadonnées : `UCAD → Jaxaay`.
- `waypoints` vide et aucune URL de fiche détaillée.

La source historique TATA consultée ne fournit pas d'itinéraire détaillé pour la ligne 84. Elle présente uniquement des sections tarifaires aller et retour entre UCAD, Direction Sonatel, CICES, Nabil Choucair, Bountou Pikine, Poste Thiaroye, Fass Mbao, Keur Mbaye Fall, Cité Assurance et Jaxaay. Ces paliers tarifaires ne constituent pas une séquence exhaustive d'arrêts, ni une preuve de l'ordre des rues ou d'un parcours géographique continu.

La fiche secondaire indique notamment les sections tarifaires UCAD → Jaxaay puis Jaxaay → UCAD. Cela confirme seulement que les deux terminus sont utilisés dans les deux sens de tarification, pas l'ordre d'une séquence de waypoints.

**Décision :** classer le cas comme `NO_DIRECTIONAL_SEQUENCE_EVIDENCE`, et non comme une inversion de parcours. Supprimer toute inférence d'itinéraire tirée de ces seuls paliers ; conserver les paliers dans leur propre domaine tarifaire si leur validité est vérifiée séparément.

Source secondaire consultée : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/ (rubrique Ligne 84, sections tarifaires).

## Corrections de lecture à appliquer aux audits

1. Renommer « 4 terminus inversés » en « 3 incohérences métadonnées / séquence AFTU + 1 cas sans séquence directionnelle ».
2. Pour les lignes 35, 61 et 73, comparer les séquences à partir de la fiche détaillée, sans supposer que les champs généraux `origin` / `destination` sont fiables.
3. Ne pas traiter les paliers tarifaires de la ligne 84 comme des arrêts ou des waypoints.
4. Ne pas corriger les fichiers actifs dans cette étape : il faut une décision de normalisation traçable, avec revue des dépendances et tests.
5. Les quatre cas restent hors calculateur et hors statut LIVE tant que l'identité, les deux sens, les arrêts et la validité opérationnelle ne sont pas prouvés.

## Sources consultées

- AFTU ligne 35 : https://aftu-senegal.org/map/dakar-urbain-ligne-35/
- AFTU ligne 61 : https://aftu-senegal.org/map/dakar-urbain-ligne-61/
- AFTU ligne 73 : https://aftu-senegal.org/map/dakar-urbain-ligne-73/
- Document historique TATA republié : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/

Les sources TATA republiées sont historiques et secondaires. Elles ne démontrent pas que les parcours, arrêts ou tarifs sont encore exploités en décembre 2026.
