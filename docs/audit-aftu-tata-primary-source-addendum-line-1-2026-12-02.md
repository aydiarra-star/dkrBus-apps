# Complément AFTU/TATA — contrôle primaire de la ligne 1

Date de consultation de la fiche AFTU : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Périmètre : rapprochement documentaire en lecture seule entre la fiche AFTU officielle et la transcription TATA déjà présente dans `src/data/tata-lines.json`. Aucune donnée opérationnelle, aucun horaire, aucun arrêt cartographique et aucun sens retour n'ont été modifiés.

## Sources

- AFTU officiel, fiche Dakar-Urbain ligne 1, publiée le 18 mai 2026 : https://aftu-senegal.org/map/dakar-urbain-ligne-1/
- Index AFTU des lignes de Dakar : https://aftu-senegal.org/infos-pratiques/
- Transcription TATA déjà présente dans le dépôt : Covoiturage.sn, fiche Lat-Dior → HLM Grand Yoff, consultée le 10 novembre 2026 : https://www.covoiturage.sn/bus-tata-itineraire/ligne/1/lat-dior/hlm-grand-yoff/

## Séquence AFTU publiée

La fiche AFTU publie le sens Lat Dior → Espace HLM Grand Médine, dans l'ordre suivant :

1. Terminus Gare Lat Dior
2. Rue Sandiniéry
3. Rue de la Somme
4. Rue de Reims prolongée
5. Rue des Dardanelles
6. Avenue Blaise Diagne
7. Boulevard de la Gueule Tapée
8. Rue 34
9. Rue 34 (deuxième occurrence explicite dans la source)
10. Rue 9bis
11. Rue 11
12. Rue 9
13. Rue Abébé Bikila (Rue 11 prolongée)
14. Cheikh Sidaty Aidara (Niarytally)
15. Avenue Bourguiba
16. Rond-point Jet d’Eau
17. Giratoire de Liberté VI
18. 2 voies de Liberté VI
19. VDN
20. Route Corniche de HLM Grand Médine
21. Terminus Espace HLM Grand Médine (face autoroute)

## Comparaison TATA existante

La fiche TATA enregistrée dans `tata-lines.json` indique les mêmes terminus (Lat-Dior → HLM Grand Yoff) et les 18 repères intermédiaires suivants :

Rue Sandiniéry → Rue de la Somme → Rue de Reims prolongée → Rue des Dardanelles → Avenue Blaise Diagne → Boulevard de la Gueule Tapée → Rue 34 → Rue 9bis → Rue 11 → Rue 9 → Rue Abébé Bikila → Cheikh Sidaty Aidara → Avenue Bourguiba → Rond-point Jet d’eau → Giratoire de Liberté VI → 2 voies de Liberté VI → VDN → Route Corniche de HLM Grand Médine.

Les 18 repères TATA apparaissent dans le même ordre textuel que dans la séquence AFTU. La transcription TATA ne répète toutefois pas la deuxième occurrence de « Rue 34 » publiée par AFTU. Cette différence est conservée comme une divergence de multiplicité dans les sources, pas corrigée par déduction. Il n'est pas possible de savoir, à partir de ces seules fiches, si la répétition AFTU correspond à deux appels distincts, à une répétition rédactionnelle ou à une boucle locale.

## Conclusion et limites

- Alignement textuel fort : les 18 repères TATA sont retrouvés dans le même ordre dans l'itinéraire AFTU.
- Divergence : AFTU publie deux occurrences successives de « Rue 34 » ; TATA n'en transcrit qu'une.
- Les libellés de terminus ne sont pas strictement identiques : « HLM Grand Yoff » dans l'intitulé TATA contre « Espace HLM Grand Médine (face autoroute) » dans le détail AFTU. Ne pas fusionner ces noms en identifiant d'arrêt sans vérification géographique et opérationnelle.
- La fiche TATA est une source indépendante non officielle, sans date de publication connue dans le dépôt.
- Aucune des deux fiches ne fournit une séquence retour indépendante.
- L'ordre publié ne prouve ni l'exploitation actuelle, ni la géométrie routière exacte, ni les arrêts physiques/quais, ni la complétude de la séquence.

## Décision

Statut maintenu : `REVIEW_ONLY`.

Ne pas promouvoir cette comparaison dans le graphe du calculateur, les correspondances, les horaires, les départs programmés ou la carte opérationnelle. Ne pas fabriquer un sens retour en inversant l'aller. Toute résolution de la répétition « Rue 34 » ou de la différence de terminus exige une preuve terrain ou une source opérateur complémentaire.
