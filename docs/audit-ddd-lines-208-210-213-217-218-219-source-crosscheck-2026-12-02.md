# Audit DDD 208, 210, 213, 217, 218 et 219 — GTFS, séquences publiées et OSM

Date de contrôle : 2026-12-02  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut général : `REVIEW_ONLY` — aucune correspondance OSM, aucun sens et aucun arrêt n'est promu automatiquement.

## Sources et empreintes

- PassBi DDD GTFS source épinglée : `impactsolutionsas/passbi_core@7a2b99824699cb10daf69852c8fbecb746200d77`.
- Archive GTFS DDD : SHA-256 `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159`.
- Extraction OSM : artifact `15575400194`, run `46818946068`; archive SHA-256 `f5a2c4ef2823ebd2a1b37cbab82ed421a38d2c839613c0148dcb027ee8a2c448`; `dakar-osm-route-candidates.json` SHA-256 `680f9927859dc1f4ca203d53c4d7b235647b2efbde93ac95de977b4ffef97379`.
- Séquences publiées DDD : artifact `15572221720`; JSON SHA-256 `075f3873ea3f88628131720b3b6a1629d69b78332d749e4dedb02c460d01c198`; page réseau consultée le 2026-11-13.
- GTFS PassBi historique : il documente des horaires et séquences source, pas l'exploitation actuelle ni le passage réel d'un véhicule.

## Méthode

1. Comptage des trips par route et `direction_id` dans le GTFS source.
2. Contrôle des trips avec `stop_times` et extraction d'un trip représentatif par direction, sans extrapoler une séquence manquante.
3. Comparaison des terminus GTFS avec les libellés de route et l'ordre publié. Les noms proches ne sont pas assimilés à un même arrêt sans identifiant source commun.
4. Recherche de relations OSM par référence explicite de ligne parmi les relations de l'extraction. L'absence de relation explicitement référencée n'est pas interprétée comme preuve d'absence de service.
5. Les séquences publiées sont considérées comme un seul ordre tant qu'un retour indépendant n'est pas fourni.

## Résultats GTFS

| Ligne | Trips source | direction_id=0 | direction_id=1 | Trips sans stop_times | Stops du trip témoin (0 / 1) |
|---|---:|---:|---:|---:|---:|
| DDD 208 | 170 | 85 | 85 | 0 | 33 / 32 |
| DDD 210 | 161 | 76 | 85 | 0 | 36 / 33 |
| DDD 213 | 161 | 76 | 85 | 0 | 48 / 48 |
| DDD 217 | 192 | 91 | 101 | 4 | 63 / 63 |
| DDD 218 | 153 | 66 | 87 | 0 | 35 / 34 |
| DDD 219 | 188 | 91 | 97 | 0 | 60 / 59 |

Les quatre trips DDD 217 sans `stop_times` sont `DDD_217_THIAROYE_DIMANCHE_27` à `DDD_217_THIAROYE_DIMANCHE_30`. Ils restent exclus des dérivés horaires, sans suppression ni correction de la source.

### Terminus observés dans les trips témoins

| Ligne | direction_id=0 | direction_id=1 | Lecture |
|---|---|---|---|
| 208 | Terminus Rufisque P15 → Bayakh | Bayakh → Terminus Rufisque P15 | Retour GTFS symétrique sur les terminus |
| 210 | Gare des Baux Maraîchers → Tivaouane Peulh | Tivaouane Peulh → Gare des Baux Maraîchers | Retour GTFS symétrique sur les terminus |
| 213 | Terminus Liberté 5 → Gare de Rufisque | Gare de Rufisque → Terminus Liberté 5 | Le terminus Dieuppeul du libellé publié ne correspond pas au terminus GTFS observé |
| 217 | Terminus 7218 219 → Terminus Poste Thiaroye | Terminus Poste Thiaroye → Terminus 7218 219 | Les noms de shape indiquent Ouakam/Thiaroye, mais le terminus source est libellé « 7218 219 » |
| 218 | Terminus 7218 219 → Terminus Poste Thiaroye | Terminus Poste Thiaroye → Terminus 7218 219 | Le libellé Airport LSS de la route/shape n'est pas confirmé par les terminus du trip témoin |
| 219 | Terminus 7218 219 → Terminus Daroukhane | Terminus Daroukhane → Terminus 7218 219 | Le libellé Ouakam n'est pas démontré comme équivalent du terminus « 7218 219 » |

Les noms de stops du tableau proviennent des identifiants GTFS du trip témoin ; aucun rapprochement avec un arrêt OSM n'est implicite.

## Confrontation aux séquences publiées DDD

| Ligne | Présence de séquence publiée | Résultat du contrôle |
|---|---|---|
| 208 | Oui — « BAYAKH RUFISQUE », 7 waypoints | L'ordre publié Gorom 01 → Rufisque est compatible à gros grain avec le sens GTFS Bayakh → Rufisque. Le libellé « Gororm 02 » et les arrêts intermédiaires ne sont pas des identifiants GTFS ; couverture partielle seulement. |
| 210 | Non dans l'extraction publiée (39 séquences uniques) | GTFS bidirectionnel présent ; aucune séquence publique correspondante dans la source examinée. Ne pas fabriquer l'ordre publié. |
| 213 | Oui — « RUFISQUE DIEUPPEUL », 17 waypoints | L'ordre publié Gare de Rufisque → Terminus Dieuppeul diverge du terminus GTFS observé (Liberté 5). Ne pas assimiler Liberté 5 et Dieuppeul. |
| 217 | Oui — « THIAROYE OUAKAM », 15 waypoints | La séquence publiée inclut « Terminus aéroport LSS » et partage exactement le même ordre de 15 libellés que la page de la ligne 218. Elle ne prouve pas le retour et ne correspond pas clairement aux terminus GTFS 217. |
| 218 | Oui — « THIAROYE AÉROPORT LSS », 15 waypoints | L'ordre publié est identique à celui de la ligne 217, tandis que le GTFS 218 expose 35/34 stops et des terminus « 7218 219 » ↔ « Poste Thiaroye ». Contradiction de source à faire arbitrer. |
| 219 | Oui — « DAROUKHANE OUAKAM », 19 waypoints | L'ordre publié Daroukhane → Terminus Ouakam est partiellement compatible avec un sens GTFS partant de Daroukhane, mais le terminus GTFS opposé est « 7218 219 », non démontré comme Terminus Ouakam. |

Aucune séquence inverse n'a été déduite des pages publiées. Les pages source ont été récupérées le 2026-11-13 et doivent être revérifiées avant une éventuelle certification opérationnelle.

## Couverture OSM

Dans l'extraction OSM épinglée, aucune relation n'a une référence explicite égale à 208, 210, 213, 217, 218 ou 219. En conséquence :
- zéro relation OSM attribuée à ces six lignes dans cet audit ;
- aucun ordre d'arrêts OSM utilisable pour confirmer les directions ;
- aucune géométrie OSM ajoutée au calculateur ou à la carte produit ;
- aucune absence de relation interprétée comme absence de ligne.

Les traces géométriques éventuelles sans référence explicite ne sont pas attribuées par ressemblance spatiale ou par nom.

## Décisions et actions bloquées

- **208** : conserver les deux sens GTFS comme horaires programmés ; séquence publique partielle, pas de correspondance d'arrêt certifiée.
- **210** : conserver les deux sens GTFS ; demander une séquence publiée source avant toute certification d'arrêts.
- **213** : bloquer la certification de la séquence publique tant que l'écart « Dieuppeul » / « Liberté 5 » n'est pas expliqué par une source autorisée.
- **217/218** : ouvrir une anomalie de cohérence éditoriale entre les deux pages publiques et les terminus GTFS ; ne pas corriger les routes à partir d'une hypothèse.
- **219** : garder « 7218 219 » comme libellé GTFS distinct ; ne pas le renommer Ouakam sans preuve d'identité.
- Pour les six lignes : ne pas injecter de correspondance OSM, d'arrêt local, de fréquence, de temps réel ou de service actif sur la base de cet audit.

## Conclusion

Le GTFS apporte deux directions et des séquences d'arrêts pour les six lignes, sous réserve de la provenance historique du feed et des quatre trips DDD 217 sans horaires. Les pages publiques n'apportent qu'un ordre chacune ; la ligne 210 est absente, 213 présente un terminus divergent et 217/218 partagent un ordre publié identique malgré des identités GTFS différentes. L'OSM extrait ne fournit aucune relation explicitement référencée pour ces six lignes.

**Statut final : `GTFS_SCHEDULE_SOURCE_PRESENT / PUBLISHED_SEQUENCE_PARTIAL_OR_CONFLICTING / OSM_UNMATCHED / REVIEW_ONLY`.**


## Complément quantitatif — correspondances exactes de noms

Un second contrôle a comparé chaque nom d'arrêt du trip témoin à chaque étape publiée après normalisation Unicode (NFKD), retrait des diacritiques, passage en minuscules et suppression de la ponctuation. Ce contrôle est strictement lexical : une correspondance de nom ne prouve pas l'identité physique d'un arrêt.

| Ligne | direction_id=0 : occurrences / noms uniques | direction_id=1 : occurrences / noms uniques |
|---|---:|---:|
| 208 | 0 / 0 | 0 / 0 |
| 210 | Sans séquence publiée | Sans séquence publiée |
| 213 | 3 / 3 | 4 / 4 |
| 217 | 0 / 0 | 0 / 0 |
| 218 | 1 / 1 | 1 / 1 |
| 219 | 3 / 2 | 4 / 4 |

Ces chiffres confirment que les rapprochements des lignes 213 et 219 restent partiels. Pour la ligne 208, l'orientation générale Bayakh → Rufisque est cohérente au niveau des terminus avec la page publiée, mais aucun nom d'arrêt du trip témoin ne correspond exactement aux sept libellés publiés après normalisation. La ligne 218 ne possède qu'une seule correspondance lexicale par sens ; cela ne suffit pas à valider sa séquence.

Les noms complets observés dans les trips témoins et les nombres de stops par direction sont conservés dans le tableau de terminus et le tableau GTFS ci-dessus. Aucun seuil lexical n'est utilisé pour créer une correspondance ou certifier un sens.
