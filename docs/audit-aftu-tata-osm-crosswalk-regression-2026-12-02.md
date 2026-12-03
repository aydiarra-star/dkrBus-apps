# AFTU / TATA — contrôle de non-régression du crosswalk OSM du 2 décembre

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Statut : contrôle en lecture seule — aucun candidat promu

## Artefact vérifié

- Run GitHub Actions : `46818946068` — audit OSM read-only, terminé avec succès.
- Artefact : `aftu-tata-osm-stop-crosswalk`, ID `15574224378`.
- Archive ZIP SHA-256 : `4a8384747bd08ec19fba4e617653af78188168033398da8bb8653be1b11f1d28`.
- `osm-stop-crosswalk.json` SHA-256 : `0a8f87100c8b9ef4355ca04171600b9a8cda6d6550ed352621350806c684353f`.
- `osm-stop-crosswalk-summary.json` SHA-256 : `2be9a34d25087943f859f61b6e48c488052051db1971addb5489f1dd42c97485`.
- Génération de l'artefact : `2026-12-02T05:41:39.894Z`.

## Résultat mesuré

| Mesure | Valeur |
|---|---:|
| Noms de waypoints uniques | 1 404 |
| Occurrences AFTU/TATA | 5 311 |
| Lignes AFTU dans le catalogue officiel | 72 |
| Fichiers AFTU directionnels détaillés | 28 |
| Lignes TATA dans le catalogue | 62 |
| Objets d'arrêt OSM nommés dans l'emprise | 458 |
| Candidats OSM explicitement attribués AFTU/TATA et uniques | **0** |
| Références inter-réseaux uniquement | 15 |
| Groupes de plusieurs objets dans une même zone | 11 |
| Groupes de plusieurs localisations | 13 |
| Noms sans correspondance OSM exacte | 1 362 |
| Libellés génériques | 3 |

Le dernier artefact confirme les mêmes décomptes de couverture déjà documentés le 1er décembre. Ce contrôle confirme la stabilité des mesures de recherche, pas la validité opérationnelle des réseaux.

## Interprétation et règles conservées

- Aucun des 458 objets OSM nommés n'est explicitement attribuable à AFTU/TATA comme candidat unique dans ce crosswalk.
- Les 15 références inter-réseaux ne sont pas des arrêts AFTU/TATA : un nom partagé avec DDD ou BRT ne prouve ni l'identité du quai ni la desserte.
- Les 11 groupes multi-objets dans une zone et les 13 groupes multi-localisations restent ambigus.
- Les 1 362 noms sans correspondance exacte ne sont pas géocodés par approximation.
- Les 3 libellés génériques ne sont pas transformés en coordonnées.
- Les coordonnées DDD/OSM ne sont pas copiées dans les données AFTU/TATA.
- Les horaires AFTU incomplets, la ligne 85-unverified et les lignes TATA sans séquence retour restent non activés.

## Conséquence pour le calculateur

Aucun arrêt AFTU/TATA ne peut être considéré comme géolocalisé de manière probante par ce crosswalk. Les données restent en revue seulement et hors de toute activation automatique dans le calculateur. Aucun retour TATA n'est généré, aucune direction AFTU manquante n'est inversée et aucun horaire n'est extrapolé.

## Suite nécessaire

La preuve à obtenir est une liste opérateur datée, par ligne et par sens, avec identifiants stables et positions de quai. Les ambiguïtés de Diamalaye et les homonymes DDD/OSM doivent être résolus avec l'opérateur ou une vérification terrain.

Aucune archive source n'a été modifiée. Aucune base active, aucun secret, déploiement ou donnée publique n'a été touché.
