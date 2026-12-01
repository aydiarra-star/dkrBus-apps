# Audit DDD — quatre séquences ArcGIS non résolues

Date : 2026-12-01
Périmètre : artefacts de l'audit ArcGIS DDD en lecture seule, comparés aux séquences DDD publiées extraites pour le lot 1.

## Conclusion

Quatre lignes restent explicitement ORDER_UNRESOLVED : lignes 2, 5, 11 et 16A. Le croisement automatique trouve seulement deux ancres lexicales dans le sens direct pour chacune, contre une dans le sens inverse. Ce signal est insuffisant pour certifier un sens commercial ou un ordre d'exploitation. La certification directionnelle reste NONE pour les 18 lignes comparées.

Les séquences ArcGIS sont construites par projection des arrêts sur la géométrie de ligne puis tri par chainage croissant. C'est un ordre géométrique de candidat, pas une preuve de circulation, de desserte actuelle, de fréquence, d'horaire ni de direction opérateur. Les géométries de lignes datent de 2019 et les points d'arrêts de 2024 selon les métadonnées de la source.

## Détail des cas à revoir

| Ligne | Arrêts ArcGIS / séquence publiée | Ancres directes | Éléments observés |
|---|---:|---:|---|
| 2 | 32 / 35 | 2 | Ancres « Terminus Daroukhane » et « Corniche ». Plusieurs noms de points sont vides ou génériques (« Arret ») ; 24 des 32 noms ne permettent pas un recoupement lexical exploitable si l'on exclut les libellés nommés. |
| 5 | 18 / 15 | 2 | Ancres « Guédiawaye » et « Palais 1 ». Plusieurs arrêts consécutifs partagent le même libellé (« Guédiawaye », « Golf Nord », « Route des Ndiayes », « Avenue George Pompidou ») : les seuls noms ne suffisent pas à établir les correspondances point à point. |
| 11 | 23 / 16 | 2 | Ancres « Keur Massar » et « Blaise Diagne ». Les libellés intermédiaires sont répétitifs par avenue ; le premier segment géométrique projeté entre les deux premiers points représente environ 12,0 km de chainage. Ce constat est à contrôler avec la géométrie et les sources de terrain, sans le corriger automatiquement. |
| 16A | 13 / 19 | 2 | Ancres « Malika » et « Palais 1 ». Les points intermédiaires sont peu nombreux et plusieurs libellés sont génériques ou répétés (« Pikine », « Technopole ») ; l'écart de six points avec la séquence publiée empêche un alignement robuste. |

Les scores du rapport de croisement sont respectivement de 1,82 / 1,00 (ligne 2), 1,82 / 1,00 (ligne 5), 2,00 / 1,00 (ligne 11) et 2,00 / 1,00 (ligne 16A), direct / inverse. Ils décrivent uniquement la similarité lexicale utilisée par le script ; ils ne sont pas des probabilités ni des scores de confiance métier.

## Décision de traitement

- Conserver les quatre lignes comme candidats de recherche, avec directionStatus=UNVERIFIED et serviceStatus=HISTORICAL_CANDIDATE.
- Ne pas injecter ces séquences dans le calculateur d'itinéraires ou la carte opérationnelle.
- Ne pas renommer les arrêts, compléter les libellés vides, ajouter/supprimer des arrêts, inverser les séquences ni déduire une direction à partir des terminus sans preuve indépendante.
- Pour lever les blocages : obtenir une source DDD datée et attribuable avec l'ordre des arrêts, puis contrôler les points litigieux sur le terrain ou par une source officielle actuelle ; documenter chaque correspondance avec son identifiant source.
- Réexécuter le croisement après apport de preuves, en gardant les sources brutes et les artefacts antérieurs intacts.

## Provenance et limites

Constats issus des fichiers ddd-arcgis-candidate-sequences.json et official-sequence-crosscheck.json de l'artefact CI « ddd-arcgis-ordered-candidate-sequences », ainsi que de la séquence officielle extraite pour le lot 1. L'export ArcGIS contient 777 entités d'arrêts et 25 entités de lignes ; le constructeur a retenu 18 groupes candidats (593 arrêts) et exclu six groupes ambigus.

Cet audit est documentaire et en lecture seule. Aucun ZIP source n'est modifié ; aucune donnée n'est supprimée ou activée ; aucun horaire, itinéraire, arrêt ou sens n'est reconstruit.