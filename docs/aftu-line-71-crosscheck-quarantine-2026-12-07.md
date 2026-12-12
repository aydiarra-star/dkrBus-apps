# AFTU 71 — recoupement TransitRun / Moovit / fiche opérateur

Consultation : 7 décembre 2026.

## Fiche officielle AFTU

La fiche cartographique AFTU publiée le 13 juillet 2026 décrit le corridor Terminus Keur Massar Extension → Station Keur Massar → Croisement Keur Massar → Petit Mbao → Fass Mbao → Poste Thiaroye → Bountou Pikine → Croisement Cambérène → Castors → HLM → Garage Guédiawaye → Bène Tally → Niary Tally → Grand Dakar → Rue 10 → Poste Fann → Université → Terminus Claudel (18 repères).

Source : https://aftu-senegal.org/map/dakar-urbain-ligne-71/

Le guide officiel de mobilité JO 2026 cite également la ligne 71 Keur Massar–Claudel.

## TransitRun — source prioritaire

La fiche TransitRun AFTU 71 donne 54 arrêts de Terminus 71 à « Bvard. Canal 4 / Rue Fn-32 », avec :
- semaine : 05:20–22:30, fréquence 10 min ;
- samedi et dimanche : 05:30–22:30, fréquence 15 min.

Source : https://transitrun.com/fr/public-transit-line_71_226938

Le parcours inclut des repères de Keur Massar, Mbao, UCAD et le secteur Fann. Mais le terminus affiché « Bvard. Canal 4 / Rue Fn-32 » n'est pas explicitement identifié comme le « Terminus Claudel » de la fiche opérateur.

## Moovit — deux directions non équivalentes

La fiche Moovit « Fann Hock » décrit 54 arrêts depuis Terminus 71 et des amplitudes/fréquences identiques à TransitRun (05:20–22:30 / 10 min en semaine ; 05:30–22:30 / 15 min le week-end). Le nombre de rangs et la cadence concordent, mais le terminus affiché ne permet pas de confirmer formellement l'identité avec Claudel.

La fiche Moovit « Keur Massar » décrit 55 arrêts dans le sens opposé, depuis Rocade Bel Air / Route de Fann vers Terminus 71, avec 05:25–22:25 / 12 min en semaine et 05:35–22:18 / 17 min le week-end. TransitRun ne fournit pas de fiche retour équivalente et cette cadence diffère de la fiche de sens opposé.

Sources :
- https://moovitapp.com/index/fr/transport_en_commun-line-71-Dakar-5996-1618038-18051517-1
- https://moovitapp.com/index/fr/transport_en_commun-time-71-Dakar-5996-1618038-18051517-0
- https://moovitapp.com/index/fr/transport_en_commun-time-71-Dakar-5996-1618038-18051517-1
- https://appassets.mvtdev.com/map/48/l/5996/18051517.pdf

## Décision de publication

- Ne pas publier les deux fiches Moovit comme directions validées : l'une a un terminus différent de la fiche AFTU et l'autre n'a pas de confirmation indépendante par TransitRun.
- Conserver le seul corridor officiel AFTU de 18 repères, sans horloge.
- Ne pas inventer le sens retour ni convertir les fréquences en passages individuels par arrêt.
- Conserver les deux transcriptions secondaires dans les données d'audit, mises en quarantaine.
- Aucun changement UI, style, TER/BRT ou horaires validés des autres lignes.

## Tests attendus

Le catalogue public ne doit plus consommer les deux fiches Moovit de 54/55 arrêts. Il conserve le tracé officiel AFTU de 18 repères sans horloge et laisse le retour non confirmé.
