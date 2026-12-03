# Audit DDD — lignes courtes et divergences entre index et itinéraires publiés (2026-12-03)

## Périmètre et méthode

Contrôle documentaire en lecture seule du site officiel Dakar Dem Dikk :
- Index voyageurs : https://demdikk.sn/info-voyageurs/
- Détail des lignes : https://demdikk.sn/reseau-urbain-dakar/
- Extraction structurée antérieure : artefact CI `ddd-official-published-route-candidates`, récupéré le 2026-11-13.
- Contrôle OSM ciblé des références 217, 218, 219 et 228 : artefact CI du 2026-12-02.

Les libellés sont transcrits comme publiés, sans géocodage ni correction silencieuse. Les pages officielles sont des preuves de publication documentaire, pas une preuve d'exploitation à l'instant T. Toutes les conclusions ci-dessous restent `REVIEW_ONLY`.

## Résultats

### Ligne 208 — cohérence de l'index et du détail

- L'index officiel annonce Bayakh ↔ Rufisque.
- La page détaillée publie sept points dans l'ordre : Gorom 01, Gororm 02, Bambilor, Noflaye, Sangalkam, Keur Ndiaye Lo, Rufisque.
- Le premier point détaillé ne reprend pas littéralement le libellé Bayakh de l'index. Ne pas substituer Bayakh à Gorom 01 sans confirmation de terminus et localisation.
- Pas de second ordre directionnel distinct publié dans la séquence extraite.

Statut : `REVIEW_ONLY`; séquence publiée exploitable comme référence textuelle, pas comme itinéraire géométrique ou horaire.

### Ligne 228 — code relié par l'index, en-tête incomplet dans le détail

- L'index officiel identifie explicitement la ligne 228 : Terminus Rufisque ↔ Yenne.
- Dans la page détaillée, la séquence apparaît sous l'intitulé « TERMINUS RUFISQUE ↔ YENNE », sans numéro de ligne explicite dans cet en-tête.
- Quatre points publiés : Terminus Rufisque, Ville de Rufisque, Bargny, Diamniadio Yenne.
- Le lien entre la séquence et la ligne 228 est donc un recoupement par l'index officiel, pas un numéro directement écrit dans le titre du bloc détaillé.
- Aucun arrêt intermédiaire supplémentaire ni ordre retour n'est déduit.

Statut : `REVIEW_ONLY`; confirmer le terminus exact de Yenne et la couverture réelle de cette liste avant toute intégration.

### Ligne 311 — ne pas transformer une mention de retour en arrêt

- Le détail officiel publie : Lac rose croissement Niague → Croissement Tivaoune Peulh → Terminus keur Massar → Station Keur Massar → Croissement Keur Massar → « Retour vers Lac Rose ».
- Le dernier élément est une instruction/mention de retour, pas un arrêt nommé.
- L'index voyageurs consulté ne donne pas cette ligne dans sa liste des lignes de banlieue, alors que le détail la publie.
- La présence du terme « Retour » n'autorise pas à inverser automatiquement les points précédents ni à créer un horaire circulaire.

Statut : `REVIEW_ONLY`; la direction de desserte et la forme de la boucle restent à confirmer.

### Lignes 217 et 218 — mêmes points publiés, titres différents

- Le titre 217 annonce Thiaroye ↔ Ouakam ; le détail se poursuit après le terminus Ouakam avec route des Mamelles, route des Almadies, Ngor et Terminus Aéroport LSS.
- Le titre 218 annonce Thiaroye ↔ Aéroport LSS et publie la même séquence de points que la ligne 217, y compris Terminus Ouakam avant la continuation vers l'aéroport.
- Cette duplication peut correspondre à un tronc commun, une extension, une page copiée ou une anomalie éditoriale ; les sources consultées ne permettent pas de trancher.
- Ne pas fusionner 217 et 218, ni raccourcir l'une, ni inférer deux parcours opérationnels distincts sans confirmation DDD.

Statut : `REVIEW_ONLY`; demander clarification opérateur / source cartographique géométrique.

### Ligne 501 — divergence explicite entre deux pages officielles

- Index « Info voyageurs » : Gare de Dakar ↔ Palais 2.
- Page « Réseau urbain Dakar » : Palais 2 ↔ Leclerc, avec cinq éléments : Terminus Palais 2, Avenue Nelson Mandela, Avenue Léopold Sédar Senghor, Place de l’Indépendance, Esso Port Embarcadère, Terminus Leclerc.
- Les terminus ne concordent pas. Ne pas considérer les deux libellés comme équivalents, ni corriger l'un à partir de l'autre.

Statut : `REVIEW_ONLY`; divergence officielle à faire confirmer.

### Lignes 502 et 503 — index A/B versus détail générique circulaire

- Index « Info voyageurs » : 502A Colobane ↔ UCAD ; 502B Colobane ↔ Abass Ndao ; 503A Colobane ↔ Mole 8 ; 503B Colobane ↔ Hydrocarbure.
- Page « Réseau urbain Dakar » : un seul bloc 502, intitulé générique « Gare de Gare ↔ Gare de Gare », avec Gare Colobane, Maison du partie, Hampathé Ba, UCAD, Lycée de Lafosse, Police 4em, Rond Point Sham, Gare Colobane.
- Page « Réseau urbain Dakar » : un seul bloc 503, même intitulé générique circulaire, avec Gare de Colobane, Rond Point Bel, Air, Mole 8, Cité Isra, Zone industrielle, Service des mines, Gare de Colobane.
- Les deux pages officielles ne permettent pas d'attribuer sans ambiguïté les points des boucles 502/503 aux sous-lignes A/B ni de confirmer les terminus Abass Ndao et Hydrocarbure dans les listes détaillées.

Statut : `REVIEW_ONLY`; conserver les quatre identifiants 502A/B et 503A/B de l'index sans leur affecter arbitrairement les séquences génériques.

## Contrôle OSM ciblé — références 217, 218, 219 et 228

Artefact `ddd-osm-217-218-219-228`, run CI 46920145188 :
- endpoint Overpass `private.coffee` : timeout ;
- endpoint `maps.mail.ru` : réponse valide, zéro élément et zéro relation pour la requête bornée ;
- résultat brut : `elements: []`.

Ce résultat ne prouve pas l'absence des lignes dans OSM ni dans le réseau commercial. Il indique uniquement qu'aucune relation OSM correspondant à cette requête et à cette emprise n'a été renvoyée.

## Décision de qualité

1. Aucune séquence de ce rapport n'est promue dans le planificateur, le graphe de correspondances, les panneaux horaires ou la carte opérationnelle.
2. Aucun arrêt n'est géocodé par simple ressemblance de nom.
3. Aucun sens retour, fréquence, horaire, tarif ou statut LIVE n'est inventé.
4. Les divergences officielles 501, 502A/B et 503A/B sont bloquantes pour une attribution directionnelle automatique.
5. Les doublons textuels 217/218 restent deux références distinctes jusqu'à arbitrage opérateur.

## Sources consultées le 2026-12-03

- Dakar Dem Dikk, Info voyageurs : https://demdikk.sn/info-voyageurs/
- Dakar Dem Dikk, Réseau urbain Dakar : https://demdikk.sn/reseau-urbain-dakar/
- Artefacts CI attachés au run 46920145188 : `ddd-official-published-route-candidates` et `ddd-osm-217-218-219-228`.

