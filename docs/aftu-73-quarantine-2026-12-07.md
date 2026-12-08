# AFTU 73 — grilles directionnelles recoupées et réactivées

Date de contrôle : 8 décembre 2026.

## Identité du corridor

La fiche cartographique officielle AFTU de la ligne 73, publiée le 13 juillet 2026, décrit le corridor **Terminus Poste Thiaroye – Yeumbeul – Boune – MTOA – Keur Massar – Cité SAFCO – Niakourab – Darou Thioub – Croisement Niagues – Terminus Lac Rose**.

La fiche TransitRun AFTU 73 et les deux fiches Moovit AFTU 73 décrivent le même axe général sous les intitulés **Dépôt Thiaroye – Terminus 73** et **Lac Rose – Thiaroye**. Les deux directions Moovit comptent chacune 75 rangs. Les principaux repères publiés se recoupent avec le corridor officiel : Thiaroye, Yeumbeul, Boune, MTOA, Keur Massar et le secteur Lac Rose/Niaga. Les arrêts génériques restent des occurrences ordonnées non géolocalisées ; ils ne sont pas transformés en coordonnées ni fusionnés avec les dix repères officiels.

Une incohérence demeure sur la page AFTU « Infos pratiques » : le texte associé au numéro 73 affiche **Terminus Bargny – Tivaouane Peul**, alors que le lien cartographique de la ligne 73 ouvre bien la fiche officielle Poste Thiaroye – Lac Rose. La fiche cartographique 74 décrit, elle, le corridor Bargny – Tivaouane Peul. Les libellés de l'index et les fiches cartographiques présentent donc un décalage d'association à partir de cette tranche. Le recoupement de la fiche cartographique 73 avec TransitRun et Moovit permet néanmoins d'identifier le corridor des grilles secondaires 73 ; la divergence d'index reste documentée et ne doit pas entraîner une renumérotation des autres lignes.

## Horaires et comptes à rebours

- **Thiaroye → Lac Rose** : Moovit et TransitRun concordent sur les départs de service **05:50–22:55**, toutes les **25 min** en semaine, et **06:00–22:55**, toutes les **35 min** le samedi et le dimanche.
- **Lac Rose → Thiaroye** : Moovit publie **05:55–22:43**, toutes les **28 min** en semaine, et **06:05–22:33**, toutes les **38 min** le samedi et le dimanche. TransitRun ne confirme pas cette cadence inverse.
- Les fichiers `weekly-cells/aftu-73-outbound.json` et `weekly-cells/aftu-73-inbound.json` conservent les heures d'origine et les temps écoulés par rang issus des grilles Moovit détaillées du 16 novembre 2026. Les comptes à rebours s'appuient sur ces cellules directionnelles, et non sur une fréquence appliquée à tous les arrêts ou une inversion artificielle du trajet.
- Ces grilles secondaires ne sont pas présentées comme des horaires opérateur AFTU. La concordance TransitRun concerne le sens Thiaroye → Lac Rose ; le sens inverse repose sur la grille Moovit détaillée.
- Les heures de service et fréquences sont des données de grille ; elles ne constituent pas une garantie de circulation en temps réel.

## Décision de publication

- Réactiver les deux grilles directionnelles de 75 rangs, avec leurs cellules horaires propres et leur provenance technique.
- Conserver sans modification le tracé cartographique officiel AFTU de dix repères dans `mobility-lines.json`.
- Ne pas remplacer le tracé officiel par les 75 rangs secondaires ; les panneaux horaires et le référentiel cartographique gardent chacun leur rôle.
- Ne pas géolocaliser les occurrences génériques « Arrêt De Bus » par supposition.
- Ne pas attribuer les données à un autre numéro AFTU pour corriger l'incohérence de l'index.

## Sources consultées

- AFTU, fiche cartographique officielle ligne 73 : https://aftu-senegal.org/map/dakar-urbain-ligne-73/
- AFTU, index officiel « Infos pratiques » : https://aftu-senegal.org/infos-pratiques/
- AFTU, fiche cartographique ligne 74 (corridor Bargny – Tivaouane Peul) : https://aftu-senegal.org/map/dakar-urbain-ligne-74/
- TransitRun, fiche AFTU 73 (75 arrêts ; Thiaroye → Terminus 73 ; grille 05:50–22:55 / 25 min et 06:00–22:55 / 35 min) : https://transitrun.com/fr/public-transit-line_73_226944
- Moovit, fiche AFTU 73 Thiaroye (75 arrêts ; 05:55–22:43 / 28 min, week-end 06:05–22:33 / 38 min) : https://moovitapp.com/index/fr/transport_en_commun-line-73-Dakar-5996-1618038-18051511-1
- Moovit, fiche AFTU 73 Lac Rose (75 arrêts ; 05:50–22:55 / 25 min, week-end 06:00–22:55 / 35 min) : https://moovitapp.com/index/fr/transport_en_commun-line-73-Dakar-5996-1618038-18051511-0
