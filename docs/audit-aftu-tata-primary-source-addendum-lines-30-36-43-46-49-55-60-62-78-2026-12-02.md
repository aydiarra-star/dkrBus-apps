# Complément AFTU/TATA — contrôle primaire des lignes 30, 36, 43, 46, 49, 55, 60, 62 et 78

Date de consultation des fiches AFTU : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Périmètre : rapprochement documentaire en lecture seule. Les séquences TATA sont celles déjà transcrites dans `src/data/tata-lines.json`. Elles proviennent de Covoiturage.sn ou, pour certaines lignes, de documents tarifaires historiques republiés par Xibaaru. Elles ne constituent pas une preuve d'exploitation actuelle. Toutes les conclusions restent `REVIEW_ONLY`.

## Résultats par ligne

### Ligne 30 — TATA couvre uniquement le début

AFTU publie 18 repères entre Gadaye et Gare de Colobane : Gadaye, Wakhinane Nimzatt, Marché Ndiarème, Rue Cheikh Wade, Sam Notaire, Stade Amadou Barry, Lycée Canada, Route des Niayes, Cambérène, Route des Niayes prolongée / Police des Parcelles Assainies, Avenue Hyacinthe Thiandoum, Liberté VI, Allées Ababacar Sy, Allées Cheikh Sidaty Aïdara, Rue El Hadj Amadou Malick Gaye, Avenue Cheikh Ahmadou Bamba, Rocade Fann/Bel Air et Gare de Colobane.

La fiche TATA publiée dans le dépôt ne donne que les six premiers repères, jusqu'au Stade Amadou Barry. Les six repères sont alignés dans le même ordre, mais le reste du corridor n'est pas décrit par cette fiche.

Décision : ne pas extrapoler les douze étapes absentes de la fiche TATA ; alignement partiel seulement.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-30/ (page consultée le 2 décembre 2026).

### Ligne 36 — divergence d'ordre et de regroupement confirmée

La fiche AFTU ordonne notamment : Case-Ba → Parcelles Assainies – Église → Caserne Sapeurs-Pompiers → École Dior → Centre aéré de la BCEAO → Yoff Village → Aéroport → Ngor.

La transcription TATA place « Église Caserne » avant Yoff-Village puis Centre Aéré de la BCEAO et Aéroport. Elle regroupe donc deux repères AFTU et place Yoff avant le Centre aéré, contrairement à la séquence AFTU. Le libellé initial « Baye Laye » n'est pas présent dans la liste détaillée AFTU, qui commence par Terminus Marché Ndiarème puis Parc Lambaye.

Décision : garder la divergence d'ordre et les regroupements explicites ; ne pas créer d'alias ni corriger la séquence TATA par déduction.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-36/ (fiche datée du 29 juin 2026, consultée le 2 décembre 2026).

### Ligne 43 — divergence d'ordre confirmée

La fiche AFTU ordonne : Terminus Ouakam → Siège Expresso Ouakam → École Normale → Bourguiba → Rue 10 → Grand Dakar → HLM → Cité des Eaux → Pont Hann → Autoroute → Bountou Pikine → Tally Bou Bess → Police Thiaroye → Tally Diallo → Terminus Thierno Ndiaye.

La fiche TATA transcrite commence par « D.D.D », puis École Normale, Rue 10, Grand Dakar, HLM et Bourguiba. Elle place donc Rue 10 / Grand Dakar / HLM avant Bourguiba, contrairement à AFTU. « D.D.D » n'est pas identifié comme arrêt dans la fiche AFTU. TATA regroupe aussi « Autoroute Bountou Pikine » alors qu'AFTU distingue les deux repères.

Décision : conserver les deux séquences sources et signaler l'ordre non concordant ; ne pas décider arbitrairement quelle séquence décrit l'exploitation réelle.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-43/ (fiche datée du 30 juin 2026, consultée le 2 décembre 2026).

### Ligne 46 — repères précis omis ou généralisés dans TATA

AFTU détaille la partie urbaine : Grand Yoff → Rond-point Liberté 6 → Derklé → Dieuppeul (Sapeurs-Pompiers) → Stade Demba Diop → Avenue Bourguiba → École Normale → Avenue Cheikh Anta Diop → Avenue Blaise Diagne → Lat-Dior.

TATA donne « Liberté » comme waypoint générique et omet explicitement Derklé, Dieuppeul / Sapeurs-Pompiers et Stade Demba Diop. Le reste de la séquence transcrite est compatible en ordre textuel, mais ces trois étapes ne peuvent pas être restituées depuis le libellé générique.

Décision : ne pas transformer « Liberté » en trois arrêts ni injecter les repères AFTU dans le parcours TATA sans corroboration propre à cette desserte.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-46/ (fiche datée du 1er juillet 2026, consultée le 2 décembre 2026).

### Ligne 49 — continuité ordonnée, un repère AFTU non repris

La fiche AFTU détaille la séquence de Gadaye à Ngor, avec notamment Marché Khelcom, Carrefour Serigne Assane, Marché Ndiarème, Deux voies Notaire, Arrêt Dial Mbaye, Stade Amadou Barry, Lycée Canada, Route des Niayes, Tally Icotaf, Marché aux poissons, SERAS, Route de Rufisque, CAPA, **Échangeur de Hann**, Liberté 6, Sacré-Cœur, Mermoz, Ouakam, Mamelles et Rond-point Almadies.

La fiche TATA suit l'ordre des repères communs, mais n'inclut pas « Échangeur de Hann » dans ses waypoints. Il s'agit d'une omission de la transcription TATA, pas d'une preuve que le véhicule ne passe pas par ce secteur.

Décision : alignement textuel partiel ; garder l'Échangeur de Hann comme repère AFTU absent de la transcription TATA.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-49/ (fiche datée du 3 juillet 2026, consultée le 2 décembre 2026).

### Ligne 55 — séquence TATA alignée, terminus à distinguer

AFTU donne : Terminus Rufisque Sonadis → Boulevard Maurice Guèye → Route nationale n° 1 → Keur Mbaye Fall → Croisement Keur Massar → Poste Thiaroye → Bountou Pikine → Croisement Cambérène → Échangeur Patte d’Oie → Autoroute → Avenue Malick Sy → Allées Papa Guèye Fall → Terminus Petersen.

Les onze repères TATA sont alignés dans le même ordre. La fiche TATA ne répète pas les deux terminus dans la liste de waypoints, mais les indique dans ses champs origine/destination. La différence « Route Nationale » / « Route nationale n° 1 » est une variante de libellé, pas une preuve d'un autre axe.

Décision : forte continuité textuelle ordonnée ; ne pas déduire une validation des arrêts physiques ou de l'exploitation actuelle.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-55/ (consultée le 2 décembre 2026).

### Ligne 60 — trois repères intermédiaires absents de la fiche TATA

AFTU donne : Colobane → Autoroute → Route nationale 1 → Diamaguène → Sicap Mbao → Fass Mbao → Croisement Keur Massar → Dioutyba (Rufisque) → Sonadis → Sococim → Bargny.

La fiche TATA reprend Autoroute, Route Nationale, Diamaguène, Dioutyba, Sonadis et Sococim, dans cet ordre. Elle ne mentionne pas explicitement Sicap Mbao, Fass Mbao ni Croisement Keur Massar. Elle ne détaille pas les terminus dans la liste des waypoints.

Décision : conserver les omissions et ne pas compléter la fiche TATA automatiquement à partir de la fiche AFTU.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-60/ (consultée le 2 décembre 2026).

### Ligne 62 — séquence AFTU détaillée, comparaison TATA de source historique

La fiche AFTU du 7 juillet 2026 donne : Arrêt Chérif (Rufisque) → Arafat → Marché Mardi → Poste Courant → Sonadis → Dangou → Fass Rufisque → HLM Rufisque → Dioutyba → Route nationale 1 → Poste Thiaroye → Autoroute à péage → Cité des Eaux → HLM → Colobane → Fass → UCAD → Terminus Penc Mi (Gueule Tapée).

La séquence TATA transcrite dans le dépôt est issue d'un document tarifaire historique republié par Xibaaru, et non d'une fiche opérateur TATA datée. Les 17 repères publiés dans cette transcription s'alignent dans le même ordre que la fiche AFTU, avec les terminus gérés dans les champs dédiés.

Décision : continuité documentaire utile, mais preuve TATA ancienne et non indépendante de l'exploitation actuelle ; maintenir en `REVIEW_ONLY`.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-62/ (fiche datée du 7 juillet 2026, consultée le 2 décembre 2026). Source TATA historique : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/.

### Ligne 78 — ordre concordant, terminus et ancienneté à conserver

La fiche AFTU du 14 juillet 2026 donne : Diamaguène → Croisement Tally Diallo → Tally Diallo → Poste de Police Thiaroye → Lycée Canada → Golf → Corniche Fadia → Case-Ba → Police Parcelles → Pont de l’Émergence → Rond-point Liberté 6 → Terminus Liberté 5.

La transcription TATA historique reprend les dix repères intermédiaires dans le même ordre, mais ne répète pas le terminus initial et final dans sa liste de waypoints. Cette source TATA provient du document tarifaire historique republié par Xibaaru.

Décision : forte continuité textuelle ordonnée, sans certifier que la fiche tarifaire historique décrit encore le service actuel.

Source AFTU : https://aftu-senegal.org/map/dakar-urbain-ligne-78/ (fiche datée du 14 juillet 2026, consultée le 2 décembre 2026). Source TATA historique : https://www.xibaaru.sn/bus-tata-voici-les-nouveaux-tarifs-document/.

## Règles de qualité appliquées

- Aucune liste TATA ne devient une séquence active par simple alignement de texte.
- Les différences d'ordre, omissions, libellés génériques et regroupements restent explicitement traçables.
- Les fiches AFTU datées sont des sources documentaires opérateur, mais ne prouvent pas à elles seules la fréquence, l'exploitation en temps réel, le quai, ni la géométrie exacte.
- Les listes tarifaires historiques ne sont pas assimilées à des horaires ou à une validation de service actuel.
- Aucun changement des données actives, du planner, des horaires, des correspondances ou du statut LIVE.
