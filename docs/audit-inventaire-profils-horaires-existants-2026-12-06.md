# Inventaire accéléré des données horaires déjà présentes — 2026-12-06

## Périmètre

Contrôle effectué sur la branche `audit/missing-ddd-aftu-countdown-sources-2026-12-06`, issue de la base visuelle PR #301. Cette vérification ne modifie aucun fichier de production, aucun affichage, aucun style, aucun itinéraire TER/BRT et aucun horaire.

## Résultat vérifié : ligne AFTU 57

Trois fichiers existent déjà et contiennent des données horaires détaillées pour les deux sens :

- `src/data/aftu-57-directions.json`
- `src/data/weekly-cells/aftu-57-inbound.json`
- `src/data/weekly-cells/aftu-57-outbound.json`

Le fichier de directions conserve des horaires tiers Moovit :
- Liberté 6 → Rufisque : semaine 04:50–20:52, intervalle affiché 13 min ; samedi/dimanche 05:00–21:00, intervalle 16 min.
- Rufisque → Liberté 6 : semaine 04:40–21:00, intervalle affiché 10 min ; samedi/dimanche 05:10–20:55, intervalle 15 min.

Les fichiers weekly-cells contiennent des profils d'horaires et des temps écoulés par rang :
- Sens Liberté 6 → Rufisque : 75 ancrages de départ en semaine et 61 le week-end ; 57 rangs d'arrêts.
- Sens Rufisque → Liberté 6 : 99 ancrages de départ en semaine et 64 le week-end ; 56 rangs d'arrêts.

Les deux sources sont explicitement des pages Moovit. La concordance des terminus avec l'index AFTU et la fiche détaillée AFTU 57 est forte, mais cela ne transforme pas les horaires Moovit en grille officielle AFTU. Le dernier arrêt du profil sortant est libellé « Route des Niayes / Av. Abdel Aziz », à rapprocher précisément du rond-point Liberté 6 avant d'utiliser les temps d'arrêt comme référence finale.

## Conséquence immédiate pour le chantier

1. Ne pas recréer ni recopier les horaires de la ligne 57 : des profils détaillés pour les deux sens existent déjà.
2. La prochaine tâche technique prioritaire est de vérifier le branchement de ces deux fichiers dans le registre/générateur réellement utilisé par l'affichage du compte à rebours, puis d'exécuter les tests ciblés. Il faut déterminer si l'absence de compte à rebours vient d'une donnée non enregistrée, d'une clé de direction, d'un mapping de ligne ou d'un test manquant.
3. Ne pas réutiliser les horaires 57 pour une autre ligne.
4. Ne pas modifier le composant visuel ni le style validés dans PR #301.

## Vérification de l'index AFTU et anomalie de catalogue à surveiller

L'index général AFTU consulté le 6 décembre 2026 indique :
- 57 : Liberté 6 – Rufisque ;
- 58 : Sahm – Comico.

Le catalogue `src/data/mobility-lines.json` contient une entrée 58 « Fass Mbao → Gueule Taupée » avec une source Moovit. Cette entrée ne correspond pas à l'intitulé actuellement publié par l'index général AFTU. Ne pas la corriger automatiquement ni l'utiliser pour attribuer des horaires : elle doit être isolée comme divergence de numéro/corridor et vérifiée avant tout changement.

## Limites de cette passe

Les fichiers de données ont été confirmés par lecture directe. Les recherches sur les chemins conventionnels `weekly-cells/aftu-{31,38,41,46,52,53,56}-{inbound,outbound}.json` et `weekly-cells/ddd-217-{inbound,outbound}.json` ont renvoyé 404 sur cette branche. Cela ne prouve pas l'absence de toutes données équivalentes ailleurs dans le dépôt ; le registre et les autres formats doivent être examinés avant toute conclusion.

## État

- Audit documentaire ajouté : oui.
- Données horaires de production modifiées : non.
- Code de calcul ou de rendu modifié : non.
- Tests exécutés : non, cette passe a uniquement lu des fichiers et ajouté ce constat documentaire.
- TER/BRT et affichage validé : inchangés.

## Sources

- Index général AFTU : https://aftu-senegal.org/infos-pratiques/
- Fiche détaillée AFTU 57 : https://aftu-senegal.org/map/dakar-urbain-ligne-57/
- Moovit 57, Liberté 6 → Rufisque : https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-1
- Moovit 57, Rufisque → Liberté 6 : https://moovitapp.com/index/fr/transport_en_commun-line-57-Dakar-5996-1618038-18051459-0
