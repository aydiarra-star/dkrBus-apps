# Audit détaillé des divergences AFTU/TATA — 12 paires — 2026-12-02

## Périmètre et méthode

Audit en lecture seule des fichiers actifs au commit `bcc946d08360971b4d791798e5e67b3d082e41f8` :

- `src/data/mobility-lines.json` — blob `a4556e1b1c17d6b4a0a4b997299594d042037624`
- `src/data/tata-lines.json` — blob `d0ba9f6840a8336e9a71cc9b93e7684b5252e7a9`

Les douze paires examinées sont celles qui avaient une concordance de terminus et au moins un écart de séquence au précédent calcul : 1, 30, 36, 39, 43, 44, 46, 49, 55, 60, 62 et 78.

La comparaison est textuelle et ordonnée. Elle tolère les différences de casse, d’accents et de ponctuation pour repérer les rapprochements, mais ne fusionne pas automatiquement des lieux simplement proches ou de nom ressemblant. Une étape absente d'une liste n'est pas considérée comme inexistante sur le terrain. Les fiches TATA de Covoiturage.sn sont des sources indépendantes non officielles ; le document Xibaaru utilisé pour les lignes 62 et 78 est historique. La séquence AFTU est reprise des fiches cartographiques AFTU lorsque le lien détaillé est présent.

Cet audit ne certifie ni l'exploitation actuelle, ni l'identité des arrêts, ni les rues empruntées, ni le sens de circulation. Aucun tracé, horaire, arrêt ou lien planner n'est modifié.

## Résultats par ligne

| Ligne | Constat textuel | Qualification | Suite requise |
|---|---|---|---|
| 1 | Les deux listes partagent l'essentiel de la séquence urbaine. Variantes d'écriture (Sandiniéry, Rue 9bis, Abébé Bikila, Cheikh Sidaty, Jet d'eau) et doublon AFTU « Rue 34 ». AFTU ajoute les terminus et la route corniche. La liste générale AFTU annonce HLM Grand Yoff tandis que sa fiche détaillée se termine à Espace HLM Grand Médine. | Forte concordance partielle, avec anomalie de terminus AFTU non résolue. | Confirmer le terminus exact auprès d'AFTU ; ne pas corriger le doublon sans retour à la source. |
| 30 | La fiche TATA ne donne que les six premières étapes jusqu'à Stade Amadou Barry ; AFTU en donne dix-huit jusqu'à Colobane. Les six étapes communes suivent le même ordre, avec « SAM Notaire » / « Sam Notaire ». | Fiche TATA manifestement tronquée ou partielle ; pas de contradiction démontrée sur le segment commun. | Obtenir la suite de la fiche TATA ou une confirmation opérateur avant de conclure sur l'axe complet. |
| 36 | Les listes concordent sur une grande partie du corridor. TATA mentionne « Baye Laye », absent de la liste AFTU ; AFTU distingue Église, Caserne, École Dior et Centre aéré BCEAO. TATA compacte « Église Caserne », place Yoff-Village avant Centre aéré BCEAO, alors que l'ordre AFTU place Centre aéré avant Yoff-Village. Les étapes terminales ne sont pas toutes identiques dans les listes. | Concordance importante mais écarts de libellé, d'agrégation et un désaccord d'ordre à vérifier. | Vérifier les étapes autour de Église/Caserne/École Dior/BCEAO/Yoff auprès des deux sources. |
| 39 | Le corridor est largement commun. TATA compacte « Gueule Tapée Claudel » là où AFTU distingue plusieurs repères. « Pont Sénégal 92 » côté TATA n'est pas assimilé automatiquement à « Pont de l'Émergence » côté AFTU. Les terminus ne figurent pas dans la séquence TATA. | Concordance partielle ; une équivalence de pont reste non démontrée. | Identifier le pont par preuve cartographique ou opérateur ; garder les deux libellés distincts d'ici là. |
| 43 | Les deux sources partagent plusieurs repères, mais l'ordre autour de Bourguiba, Rue 10, Grand Dakar et HLM n'est pas identique. TATA mentionne « D.D.D » sans équivalent explicite dans la séquence AFTU ; AFTU mentionne le siège Expresso Ouakam absent de TATA. | Divergence d'ordre réelle dans les listes et repères non rapprochés. | Revue directionnelle et confirmation opérateur nécessaires ; ne pas fusionner les séquences. |
| 44 | TATA commence à Route Nationale 1 et omet plusieurs étapes listées par AFTU entre Grand Mbao et Poste Thiaroye (dont Fass Mbao, Sicap Mbao et Diamaguène). À partir de Poste Thiaroye, les étapes restantes sont largement concordantes, avec « Pont Sénégal 92 » / « Pont de l'Émergence ». | Liste TATA partielle ; pas de preuve suffisante d'un itinéraire différent sur le segment commun. | Obtenir le segment amont complet et vérifier l'équivalence du pont. |
| 46 | Les listes concordent sur l'axe général et plusieurs étapes. TATA omet les terminus et certains repères AFTU (notamment Derklé, Dieuppeul/Sapeurs-Pompiers et Stade Demba Diop) ; « Liberté » est moins précis que « Rond-point Liberté 6 ». | Concordance partielle avec omissions et granularité différente. | Compléter la source TATA et conserver les repères plus précis AFTU sans les déduire de la fiche TATA. |
| 49 | Les deux listes suivent le même axe et partagent la plupart des repères. TATA omet les terminus et l'Échangeur de Hann présent dans la liste AFTU entre CAPA et Liberté 6. | Concordance élevée mais séquence TATA incomplète ; omission intermédiaire à vérifier. | Confirmer si l'Échangeur de Hann est une étape desservie ou seulement un repère de passage. |
| 55 | Les étapes intermédiaires sont concordantes et dans le même ordre. Les deux sources omettent les terminus dans la liste des waypoints (mais les champs origin/destination concordent). | Concordance textuelle élevée. | Aucune correction de séquence justifiée ; statut opérationnel et sens restent à confirmer indépendamment. |
| 60 | Les deux sources ont maintenant Colobane → Bargny comme terminus. La liste TATA omet notamment Sicap Mbao, Fass Mbao et Croisement Keur Massar présents dans AFTU ; « Route Nationale » correspond en libellé général à « Route nationale 1 », sans validation indépendante de l'identité exacte. | Concordance partielle ; la paire n'est pas inversée dans les fichiers actifs actuels. | Conserver la correction du rapport courant par rapport à l'ancien audit ; vérifier l'origine de l'ancienne inversion et compléter les étapes manquantes. |
| 62 | Les deux listes sont presque identiques et dans le même ordre. Variantes de casse (« SONADIS ») et de libellé (« Route nationale 1 » / « Route Nationale 1 »). Les terminus sont cohérents. | Concordance textuelle très élevée. | Pas de correction de séquence justifiée ; la source TATA reste historique et doit être reconfirmée. |
| 78 | Les étapes intermédiaires sont concordantes et ordonnées de la même façon. « Poste de police Thiaroye » côté AFTU et « Poste Thiaroye » côté TATA sont proches mais ne sont pas fusionnés automatiquement ; les terminus sont absents des waypoints TATA. | Concordance textuelle élevée avec variante de libellé. | Confirmer l'identité du point « Poste Thiaroye » avant normalisation ; source TATA historique. |

## Conclusion opérationnelle

- **Concordance textuelle élevée :** 55, 62, 78 (avec réserves de provenance et d'identité des lieux).
- **Concordance importante mais incomplète :** 1, 36, 39, 49, 60.
- **Fiches TATA partielles ou omissions importantes :** 30, 44, 46.
- **Divergence d'ordre à examiner en priorité :** 43.
- La ligne 1 conserve une incohérence AFTU entre la liste générale et la fiche détaillée sur le terminus.
- La ligne 60 est Colobane → Bargny dans les deux fichiers actifs examinés ; l'ancienne qualification « inversée » n'est donc pas valable pour cette version des données.

## Garde-fous

1. Ne pas compléter les séquences TATA tronquées par copie automatique des étapes AFTU.
2. Ne pas considérer une concordance de noms comme preuve que deux arrêts physiques sont identiques.
3. Ne pas convertir ces listes en géométrie certifiée, ni les utiliser pour le calculateur ou le planner.
4. Ne pas activer les lignes AFTU/TATA tant que direction, arrêts, provenance et statut d'exploitation ne sont pas revus.
5. Conserver les sources et leurs limites dans les métadonnées internes ; ne pas présenter une source historique comme preuve d'exploitation actuelle.
