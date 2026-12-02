# Audit DDD 231, 232, 233 et 234 — GTFS, séquences publiées et OSM

Date de contrôle : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut général : `REVIEW_ONLY`.

## Sources et empreintes

- PassBi DDD GTFS source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive GTFS DDD : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Extraction OSM : artifact `15575400194`, run `46818946068`; archive SHA-256 `f5a2c4ef2823ebd2a1b37cbab82ed421a38d2c839613c0148dcb027ee8a2c448`; `dakar-osm-route-candidates.json` SHA-256 `680f9927859dc1f4ca203d53c4d7b235647b2efbde93ac95de977b4ffef97379`.
- Séquences publiées DDD : artifact `15572221720`; JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`; pages récupérées le 2026-11-13.
- Le feed GTFS historique ne certifie pas l'exploitation actuelle ni le temps réel.

## Méthode

Comptage des trips par route et `direction_id`, contrôle de la présence des `stop_times`, extraction d'un trip témoin par direction, comparaison des terminus GTFS avec les libellés de route et les séquences publiées, puis recherche des relations OSM par référence explicite. Aucun arrêt n'est fusionné sur le seul nom ou la proximité.

## Résultats GTFS

| Ligne | Trips source | direction_id=0 | direction_id=1 | Trips sans stop_times | Stops du trip témoin (0 / 1) |
|---|---:|---:|---:|---:|---:|
| DDD 231 | 161 | 76 | 85 | 0 | 38 / 35 |
| DDD 232 | 136 | 63 | 73 | 0 | 36 / 36 |
| DDD 233 | 129 | 59 | 70 | 0 | 40 / 40 |
| DDD 234 | 138 | 62 | 76 | 0 | 34 / 35 |

### Terminus observés dans les trips témoins

| Ligne | direction_id=0 | direction_id=1 | Lecture |
|---|---|---|---|
| 231 | Gare des Baux Maraîchers → Terminus La Linguère | Terminus La Linguère → Gare des Baux Maraîchers | Les shapes sont nommées Baux-Maraîchers/Jaxaay, mais les terminus observés ne nomment pas Jaxaay. |
| 232 | Aéroport Léopold Sédar Senghor → Gare des Baux Maraîchers | Gare des Baux Maraîchers → Aéroport Léopold Sédar Senghor | Les deux sens GTFS sont réciproques ; le nom de l'aéroport est explicite dans les arrêts. |
| 233 | Terminus Palais 1 → Gare des Baux Maraîchers | Gare des Baux Maraîchers → Terminus Palais 1 | Le GTFS est cohérent avec le pôle Palais 1, non avec l'aéroport LSS mentionné dans la séquence publiée. |
| 234 | Terminus Leclerc → Terminus La Linguère | Terminus La Linguère → Terminus Leclerc | Le libellé de shape indique Jaxaay/Leclerc, mais l'arrêt terminal GTFS est « La Linguère », pas « Jaxaay ». |

Tous les trips des quatre lignes ont des `stop_times` dans le GTFS source analysé.

## Confrontation aux séquences publiées DDD

| Ligne | Séquence publiée | Résultat du contrôle |
|---|---|---|
| 231 | Absente de l'extraction publiée (39 séquences uniques) | Le GTFS donne Baux Maraîchers ↔ La Linguère ; pas d'ordre public correspondant dans la source examinée. |
| 232 | Oui — « BAUX MARAICHERS AEROPORT LSS », 15 waypoints | L'ordre publié Baux Maraîchers → Aéroport LSS est compatible à gros grain avec le GTFS. Le nom GTFS est « Aéroport Léopold Sédar Senghor » ; aucune correspondance d'identifiants d'arrêts n'est établie. |
| 233 | Oui — « BAUX MARAICHERS PALAIS 1 », 15 waypoints | La page indique un itinéraire Baux Maraîchers → Palais 1 dans son titre, mais sa liste publiée se termine par « Terminus Aéroport LSS ». Le GTFS indique Palais 1 ↔ Baux Maraîchers. Contradiction interne de la source publiée à résoudre. |
| 234 | Oui — « JAXAAY LECLERC », 13 waypoints | L'ordre publié Jaxaay → Leclerc. Le GTFS fournit Leclerc ↔ La Linguère ; l'équivalence entre « Jaxaay » et « Terminus La Linguère » n'est pas prouvée. |

Les pages publiées ne fournissent qu'un ordre chacune. Aucun retour n'est reconstitué artificiellement.

## Couverture OSM

Aucune relation de l'extraction OSM épinglée n'a de référence explicite égale à 231, 232, 233 ou 234. Aucune géométrie ni séquence OSM n'est donc attribuée à ces lignes. Cette absence dans l'extrait ne prouve pas l'absence de service.

## Décisions

- **231** : conserver les deux sens GTFS en revue ; attendre une séquence publiée et la clarification du terminus La Linguère/Jaxaay.
- **232** : conserver les deux sens ; compatibilité publiée à gros grain seulement, sans fusion de stop_id.
- **233** : bloquer la certification de la page publiée tant que son titre Palais 1 et sa liste terminée par Aéroport LSS ne sont pas harmonisés par une source autorisée.
- **234** : garder Leclerc et La Linguère comme terminus GTFS distincts ; ne pas substituer Jaxaay à La Linguère.
- **Toutes** : aucune correspondance OSM, fréquence, temps réel ou donnée LIVE ajoutée à partir de cet audit.

## Conclusion

Les quatre lignes disposent de trips dans les deux directions et d'arrêts horaires pour tous les trips examinés. La ligne 232 est compatible à gros grain avec sa séquence publique. La ligne 233 présente une contradiction entre le titre de sa page et le dernier waypoint publié. Les lignes 231 et 234 ont des divergences de couverture ou de terminus qui empêchent la certification. L'extraction OSM n'apporte aucune relation explicitement référencée pour ces quatre lignes.

**Statut final : `GTFS_SCHEDULE_SOURCE_PRESENT / PUBLISHED_SEQUENCE_PARTIAL_OR_CONFLICTING / OSM_UNMATCHED / REVIEW_ONLY`.**


## Complément quantitatif — contrôle lexical des noms publiés

Les noms du trip témoin de chaque direction ont été comparés aux étapes publiées après normalisation Unicode NFKD, suppression des diacritiques, passage en minuscules et suppression de la ponctuation. Une égalité de texte n'établit pas l'identité d'un arrêt.

| Ligne | direction_id=0 : occurrences / noms uniques | direction_id=1 : occurrences / noms uniques |
|---|---:|---:|
| 231 | Sans séquence publiée | Sans séquence publiée |
| 232 | 2 / 2 | 0 / 0 |
| 233 | 0 / 0 | 0 / 0 |
| 234 | 0 / 0 | 0 / 0 |

Pour DDD 232, l'orientation Baux Maraîchers → Aéroport LSS reste une compatibilité de terminus et d'intitulé, non une correspondance lexicale des arrêts. Pour DDD 233, la liste publiée de la ligne 233 est identique à la liste de la ligne 232 dans l'extraction consultée, y compris les derniers libellés « Foire », « Yoff », « Terminus Aéroport LSS », alors que son titre annonce Palais 1 et que le GTFS termine à « Terminus Palais 1 ». Il s'agit d'un signal supplémentaire de réutilisation ou d'erreur éditoriale ; aucune étape n'est attribuée à la ligne 233. DDD 234 ne présente aucune égalité exacte de noms dans le trip témoin malgré la cohérence générale des pôles annoncés par son titre.
