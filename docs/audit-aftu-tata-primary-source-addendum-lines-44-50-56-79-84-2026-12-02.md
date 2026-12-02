# Complément de vérification primaire AFTU/TATA — lignes 44, 50, 56, 79 et 84

Date de consultation : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Nature : complément documentaire en lecture seule. Les sources officielles AFTU sont distinguées des transcriptions secondaires TATA. Aucun waypoint actif, horaire, tracé, correspondance ou statut LIVE n'est modifié.

## Résultats vérifiés

### Ligne 44 — Pont de l’Émergence / Pont Sénégal 92

La fiche cartographique officielle AFTU, publiée le 30 juin 2026, donne l'ordre Grand Mbao → Route nationale 1 → Fass Mbao → Sicap Mbao → Diamaguène → Poste Thiaroye → Autoroute → Patte d’Oie → **Pont de l’Émergence** → Foire → Ancienne Piste → Mermoz → Ouakam.

La fiche TATA secondaire transcrite dans `src/data/tata-lines.json` donne Route nationale 1 → Poste Thiaroye → Autoroute → Patte d’Oie → **Pont Sénégal 92** → Foire → Ancienne Piste → Mermoz.

Conclusion : les deux sources concordent sur les repères avant et après le pont, mais divergent sur son nom. Aucune preuve consultée ne démontre que les deux noms désignent le même ouvrage, ni qu'il s'agit de deux passages successifs sur la ligne 44. Conserver la divergence, sans alias ni remplacement automatique, en `REVIEW_ONLY`.

Source primaire : https://aftu-senegal.org/map/dakar-urbain-ligne-44/ (consultée le 2 décembre 2026 ; date affichée sur la fiche : 30 juin 2026).

### Ligne 50 — Malika Cimetière / Malika Plage

La fiche cartographique officielle AFTU, publiée le 4 juillet 2026, décrit une séquence détaillée qui se termine par **Bène Baraque → Malika Cimetière → Terminus Malika Plage**. La page générale « Infos pratiques » présente cependant la ligne 50 comme « Petersen – Malika Cimetière ». La fiche TATA secondaire indique également Petersen → Malika Cimetière et sa liste de waypoints s'arrête à Bène Baraque.

Conclusion : la fiche AFTU détaillée distingue clairement Malika Cimetière comme étape intermédiaire et Malika Plage comme terminus. La page générale AFTU et la fiche TATA ont un libellé de destination plus court. Il ne faut pas écraser cette différence : conserver le terminus détaillé Malika Plage comme contenu de la fiche détaillée AFTU, tout en signalant l'incohérence de catalogue à confirmer auprès de l'opérateur. Aucun changement de terminus dans les données actives.

Source primaire : https://aftu-senegal.org/map/dakar-urbain-ligne-50/ (consultée le 2 décembre 2026 ; date affichée : 4 juillet 2026). Catalogue général : https://aftu-senegal.org/infos-pratiques/.

### Ligne 56 — Jaxaay 1 / Jaxaay 2

La fiche cartographique officielle AFTU de la ligne 56, consultée le 2 décembre 2026, commence par **Terminus Jaxaay 1 → Cité Mame Dior → Rond-point Shell Keur Massar**. Le catalogue général AFTU affiche la ligne 56 comme « Jaxaay 2 – Petersen ». La fiche TATA secondaire indique également « Jaxaay 2 – Petersen » ; sa liste de waypoints commence à Cité Mame Dior et ne donne donc pas de repère de départ permettant de résoudre l'écart.

Conclusion : contradiction de libellé au sein des supports AFTU (fiche détaillée contre catalogue général), avec TATA aligné sur le libellé « Jaxaay 2 ». Ne pas fusionner Jaxaay 1 et Jaxaay 2 ni corriger l'origine sans confirmation opérateur ou vérification géographique du terminus exact.

Source primaire : https://aftu-senegal.org/map/dakar-urbain-ligne-56/ (consultée le 2 décembre 2026). Catalogue général : https://aftu-senegal.org/infos-pratiques/.

### Ligne 79 — fiche TATA partielle après Niacourab

La fiche officielle AFTU de la ligne 79 publie un itinéraire complet de **15 repères**, de Terminus Sangalkam à Terminus Cambérène, incluant Ndiakhirate, Croisement Niagues, Darou Thioub, Niacourab, Croisement Tivaouane Peulh, Station Keur Massar, Malika, VDN 3, Gadaye, Serigne Assane, Marché Boubess, Préfecture Guédiawaye et Cité Nations Unies.

La source historique TATA conservée dans `src/data/tata-lines.json` ne donne que quatre repères : Ndiakhirate, Croisement Niagues, Darou Thioub et Niacourab. Elle s'interrompt donc au début du corridor et ne documente pas la portion après Niacourab.

Conclusion : l'alignement textuel de 4/4 est uniquement un alignement partiel sur le début de la ligne AFTU. Il ne permet ni d'étendre la fiche TATA au reste du trajet, ni de certifier la desserte actuelle. Le statut de cette portion reste `REVIEW_ONLY`.

Source primaire : https://aftu-senegal.org/map/dakar-urbain-ligne-79/ (consultée le 2 décembre 2026).

### Ligne 84 — pas de séquence directionnelle complète vérifiable

Le catalogue général AFTU consulté le 2 décembre 2026 identifie la ligne 84 comme « UCAD – Jaxaay ». La fiche cartographique détaillée AFTU à l'URL https://aftu-senegal.org/map/dakar-urbain-ligne-84/ n'a pas pu être récupérée pendant cette vérification. La fiche historique TATA conservée dans le dépôt indique Jaxaay → UCAD et huit paliers tarifaires (Cité Assurance, Keur Mbaye Fall, Fass Mbao, Poste Thiaroye, Bountou Pikine, Dispensaire Nabil Choucair, CICES, Direction Sonatel), mais précise elle-même que ces paliers ne constituent pas une séquence exhaustive d'arrêts.

Conclusion : le catalogue permet de constater les terminus généraux opposés entre les deux descriptions, mais aucune séquence AFTU ordonnée et aucune séquence TATA exhaustive n'ont été vérifiées. Aucune inversion de waypoints n'est démontrée. Ne pas reconstruire l'itinéraire à partir des paliers tarifaires ni inverser une liste aller.

Source générale AFTU : https://aftu-senegal.org/infos-pratiques/ (consultée le 2 décembre 2026). Fiche détaillée non accessible lors du contrôle : https://aftu-senegal.org/map/dakar-urbain-ligne-84/.

## Décisions transversales

1. Les fiches AFTU détaillées et le catalogue général peuvent présenter des terminus différents (lignes 50 et 56) : conserver les deux observations et tracer leur provenance.
2. Les libellés de pont des lignes 39 et 44 ne sont pas interchangeables. L'observation terrain fournie pour la ligne 39 (Pont de l’Émergence puis Pont Sénégal 92 vers la ville) ne doit pas être extrapolée à la ligne 44.
3. Une fiche TATA partielle ne valide que les repères qu'elle publie ; elle ne complète pas les étapes manquantes.
4. Les paliers tarifaires ne sont pas une liste ordonnée et exhaustive d'arrêts.
5. Tous ces constats restent documentaires et `REVIEW_ONLY`. Aucun changement du réseau actif, du calculateur d'itinéraires, des horaires ou du LIVE n'est autorisé par ce rapport.
