# Audit DDD 220, 221, 223, 227 et 228 — GTFS, séquences publiées et OSM

Date de contrôle : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut général : `REVIEW_ONLY` — les comparaisons de terminus et d'ordres ne certifient pas les arrêts locaux.

## Sources et empreintes

- PassBi DDD GTFS source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive GTFS DDD : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Extraction OSM : artifact `15575400194`, run `46818946068`; archive SHA-256 `f5a2c4ef2823ebd2a1b37cbab82ed421a38d2c839613c0148dcb027ee8a2c448`; `dakar-osm-route-candidates.json` SHA-256 `680f9927859dc1f4ca203d53c4d7b235647b2efbde93ac95de977b4ffef97379`.
- Séquences publiées DDD : artifact `15572221720`; JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`; page réseau consultée le 2026-11-13.
- Le feed GTFS est une source horaire historique ; il ne constitue pas une observation temps réel ou une certification de l'exploitation actuelle.

## Méthode

Comptage des trips par route et `direction_id`, contrôle de la présence des `stop_times`, extraction d'un trip témoin par direction, comparaison des terminus GTFS avec les libellés de route et les ordres publiés. Recherche des relations OSM par référence explicite. Aucun arrêt n'est fusionné sur la seule base d'un nom, d'une proximité ou d'une forme de tracé.

## Résultats GTFS

| Ligne | Trips source | direction_id=0 | direction_id=1 | Trips sans stop_times | Stops du trip témoin (0 / 1) |
|---|---:|---:|---:|---:|---:|
| DDD 220 | 156 | 80 | 76 | 0 | 36 / 38 |
| DDD 221 | 159 | 76 | 83 | 0 | 55 / 53 |
| DDD 223 | 129 | 59 | 70 | 0 | 24 / 27 |
| DDD 227 | 181 | 87 | 94 | 0 | 43 / 41 |
| DDD 228 | 113 | 56 | 57 | 0 | 28 / 28 |

### Terminus observés dans les trips témoins

| Ligne | direction_id=0 | direction_id=1 | Lecture |
|---|---|---|---|
| 220 | Superette → Devant la Mairie de Guédiawaye | Devant la Mairie de Guédiawaye → Superette | Les shapes sont nommées Daroukhane/Rufisque, mais les terminus du trip témoin ne portent pas ces noms ; divergence à expliquer. |
| 221 | Rond-Point Garage Ngor → Terminus Gadaye | Terminus Gadaye → Rond-Point Garage Ngor | Le libellé Almadies de la route/shape n'est pas identique au terminus GTFS « Rond-Point Garage Ngor ». |
| 223 | Petersen → Terminus Daroukhane | Terminus Daroukhane → Petersen | Les terminus du GTFS sont cohérents avec les deux pôles du libellé de route. |
| 227 | Terminus Parcelles Assainies → Terminus Keur Massar | Terminus Keur Massar → Terminus Parcelles Assainies | Les deux directions GTFS sont réciproques et concordent avec les pôles de la route. |
| 228 | Terminus → Espi | Espi → Terminus | Les shapes sont nommées Rufisque/Yenne, mais les libellés d'arrêt terminaux ne suffisent pas à certifier l'identité de Rufisque et Yenne. |

Aucun trip de ces cinq lignes n'est dépourvu de `stop_times` dans le GTFS source analysé.

## Confrontation aux séquences publiées DDD

| Ligne | Séquence publiée | Résultat du contrôle |
|---|---|---|
| 220 | Oui — « RUFISQUE GUÉDIAWAYE », 16 waypoints | L'ordre publié va de Terminus Rufisque à Terminus Guédiawaye et concorde au niveau des pôles annoncés par la route. Les terminus GTFS du trip témoin sont toutefois « Superette » et « Devant la Mairie de Guédiawaye » ; l'équivalence de Superette avec Rufisque/Daroukhane n'est pas démontrée. |
| 221 | Oui — « GADAYE ALMADIES », 15 waypoints | L'ordre publié Gadaye → Almadies. Le GTFS démarre au « Terminus Gadaye » dans un sens et termine à « Rond-Point Garage Ngor » ; le pôle Almadies n'est pas un arrêt terminal GTFS nommé à l'identique. |
| 223 | Non dans l'extraction publiée (39 séquences uniques) | Le GTFS fournit les deux sens Petersen ↔ Daroukhane. Aucun ordre public correspondant n'a été retrouvé dans la source examinée. |
| 227 | Oui — « KEUR MASSAR TERMINUS PARCELLES », 16 waypoints | L'ordre publié Keur Massar → Parcelles est cohérent avec le direction_id=1 GTFS ; l'autre sens GTFS existe séparément. Les noms d'arrêts publiés restent des libellés non identifiés aux stop_id GTFS. |
| 228 | Oui — « TERMINUS RUFISQUE YENNE », 4 waypoints | L'ordre publié Rufisque → Ville de Rufisque → Bargny → Diamniadio Yenne est très synthétique. Le GTFS a deux séquences de 28 arrêts, avec terminus « Terminus » et « Espi » ; l'identité exacte de ces terminus avec Rufisque/Yenne reste à prouver. |

Les pages publiées ne fournissent qu'un ordre chacune. Aucun retour n'est reconstitué à partir du sens inverse GTFS.

## Couverture OSM

Aucune relation de l'extraction OSM épinglée n'a de référence explicite égale à 220, 221, 223, 227 ou 228. Résultat :
- zéro relation OSM explicitement attribuée à ces cinq lignes ;
- aucune séquence OSM ni géométrie ajoutée au calculateur ;
- aucune attribution par proximité ou ressemblance de nom ;
- absence de relation dans l'extrait ≠ absence de service.

## Décisions

- **220** : conserver les deux sens GTFS en tant qu'horaires programmés ; demander la preuve de correspondance des terminus avant rapprochement avec les noms publiés.
- **221** : conserver les deux sens ; faire confirmer le rapport entre « Rond-Point Garage Ngor » et le pôle « Almadies ».
- **223** : garder les deux sens GTFS en revue ; séquence publique manquante, donc pas de certification de parcours public.
- **227** : ordre publié compatible à gros grain avec le direction_id=1 ; aucune promotion d'arrêts sans identifiants communs.
- **228** : maintenir les terminus « Terminus » et « Espi » distincts ; ne pas les renommer Rufisque/Yenne sans preuve.
- **Toutes** : aucune fréquence, aucun temps réel, aucune correspondance locale ou donnée LIVE ajoutée à partir de cet audit.

## Conclusion

Les cinq lignes disposent de trips GTFS dans les deux directions et d'arrêts horaires pour tous les trips examinés. Les séquences publiées corroborent certains pôles à gros grain (notamment 220 et 227), mais ne permettent pas de certifier l'identité des arrêts. La ligne 223 est absente de la séquence publique extraite. L'extraction OSM n'apporte aucune relation explicitement référencée pour ces lignes.

**Statut final : `GTFS_SCHEDULE_SOURCE_PRESENT / PUBLISHED_SEQUENCE_PARTIAL / OSM_UNMATCHED / REVIEW_ONLY`.**


## Complément quantitatif — contrôle lexical des noms publiés

Chaque nom d'arrêt du trip témoin a été comparé aux étapes publiées après normalisation Unicode NFKD, suppression des diacritiques, passage en minuscules et suppression de la ponctuation. Une égalité lexicale ne prouve pas l'identité physique d'un arrêt.

| Ligne | direction_id=0 : occurrences / noms uniques | direction_id=1 : occurrences / noms uniques |
|---|---:|---:|
| 220 | 2 / 2 | 3 / 3 |
| 221 | 1 / 1 | 1 / 1 |
| 223 | Sans séquence publiée | Sans séquence publiée |
| 227 | 4 / 3 | 3 / 3 |
| 228 | 0 / 0 | 0 / 0 |

Ce contrôle confirme que les correspondances restent rares, même lorsque les terminus généraux paraissent cohérents. Pour DDD 220, le sens dir 0 est seulement un candidat au regard de l'ordre publié Rufisque → Guédiawaye ; l'arrêt témoin « Superette » n'est pas assimilé à Rufisque. Pour DDD 221, dir 1 est seulement un candidat Gadaye → pôle Ngor/Almadies, sans équivalence démontrée du terminus. Pour DDD 227, dir 1 correspond à l'ordre global Keur Massar → Parcelles, mais les trois noms uniques communs ne suffisent pas à certifier les arrêts. Aucun sens n'est certifié par le seul comptage lexical.
