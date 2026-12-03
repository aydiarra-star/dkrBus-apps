# DDD 102, 103, 105 et 111 — couverture des sources et limites de certification

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : audit en lecture seule — `REVIEW_ONLY`

## Sources et empreintes

- PassBi source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- GTFS DDD `gtfs_Dem_Dikk.zip` SHA-256 : `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- OSM, artefact `dakar-osm-route-candidates` ID `15575400194`, run `46818946068` : JSON SHA-256 `680f9927859dc1f4ca203d53c4d7b235647b2efbde93ac95de977b4ffef97379`.
- Séquences publiées DDD, artefact `ddd-official-published-route-candidates` ID `15572221720` : JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`, page récupérée le 13 novembre 2026.

La source GTFS est historique (2022–2023) et ne certifie pas l'exploitation actuelle. Les heures sont programmées. Les séquences ci-dessous sont des trips représentatifs complets.

## Inventaire PassBi

| Ligne | Trips (dir0 / dir1) | Trip dir0 représentatif | Trip dir1 représentatif |
|---|---:|---|---|
| 102 | 225 (108 / 117) | Terrain Colobane → Terminus Canberene 2, 37 arrêts | Terminus Canberene 2 → Terrain Colobane, 34 arrêts |
| 103 | 225 (108 / 117) | Terrain Colobane → Aéroport LSS, 32 arrêts | Aéroport LSS → Terrain Colobane, 35 arrêts |
| 105 | 225 (108 / 117) | Ecole Papa Gueye Fall → Terminus Canberene 2, 25 arrêts | Terminus Canberene 2 → Grande Mosquée de Dakar, 28 arrêts |
| 111 | 225 (108 / 117) | Terminus Leclerc → Terminus Diamalaye, 29 arrêts | Terminus Diamalaye → Terminus Leclerc, 31 arrêts |

## Recherche dans les séquences DDD publiées

L'artefact de séquences publiées contient 39 services, mais aucune entrée de ligne `102`, `103`, `105` ou `111`. Cette absence concerne uniquement la page et l'extraction consultées le 13 novembre 2026 ; elle ne permet pas de conclure que les lignes ne sont pas publiées ailleurs ou qu'elles n'existent pas en exploitation.

Sans séquence publique identifiable dans la source collectée, les terminus et l'ordre GTFS ne peuvent pas être contrôlés contre une publication DDD indépendante.

## Recherche dans les relations OSM

Dans les 7 198 éléments de l'instantané OSM, aucune relation bus ne possède une référence explicite `102`, `103`, `105` ou `111`, et aucune relation dont le nom contient explicitement ces numéros n'a été identifiée.

Cette observation est un `OSM_COVERAGE_GAP` dans l'instantané. Elle ne signifie pas que les lignes n'existent pas dans OSM hors de l'extraction ni que leurs tracés sont absents de la réalité. Aucune relation voisine ou géométrie non attribuée n'est réutilisée comme substitut.

## Décisions par ligne

- **DDD 102** : deux directions GTFS présentes et deux séquences complètes ; pas de séquence DDD publiée ni de relation OSM explicitement attribuable dans les sources examinées. `GTFS_ONLY_REVIEW`.
- **DDD 103** : deux directions GTFS présentes ; les terminus Aéroport LSS / Terrain Colobane sont documentés dans le feed, sans validation externe de l'ordre ou du service actuel. `GTFS_ONLY_REVIEW`.
- **DDD 105** : deux directions GTFS présentes ; les terminus et les noms de stops représentatifs ne suffisent pas à certifier la desserte actuelle. `GTFS_ONLY_REVIEW`.
- **DDD 111** : deux directions GTFS présentes ; terminus Diamalaye / Leclerc dans le feed, mais aucune séquence publiée ni relation OSM attribuable identifiée. `GTFS_ONLY_REVIEW`.

## Actions nécessaires

1. Obtenir auprès de DDD une liste actuelle des lignes et leurs séquences directionnelles publiées pour 102, 103, 105 et 111.
2. Confirmer les terminus et les arrêts des deux sens, notamment « Terrain Colobane », « Grande Mosquée de Dakar » et « Terminus Diamalaye ».
3. Rechercher une relation OSM seulement à partir d'une référence d'opérateur ou d'une séquence de plateformes vérifiable ; ne pas déduire le numéro de ligne d'une proximité géographique.
4. Garder les séquences GTFS hors de toute certification opérationnelle jusqu'à validation de fraîcheur et de correspondance.

Aucun arrêt n'est fusionné ; aucun tracé n'est promu `REVIEWED_GTFS_SHAPE`; aucun horaire n'est extrapolé. Aucune donnée n'est injectée dans le calculateur, aucune base active ou secret n'est modifié et aucun déploiement n'est effectué.
