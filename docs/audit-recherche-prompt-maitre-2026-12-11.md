# Audit de recherche du prompt maître — 2026-12-11

## Conclusion

Le prompt maître original n’a pas été retrouvé au terme des recherches documentées ci-dessous. Aucune formulation candidate n’est présentée comme l’original. Le document `docs/memoire-maitre-2026-10-10.md` est un mémoire interne du dépôt, pas une preuve que le prompt source complet y figure.

## Périmètre et recherches effectuées

- Recherche GitHub des issues sur « prompt maître » et « consignes maîtresses » : les deux requêtes API ont répondu HTTP 404; elles n’ont donc pas fourni de résultats exploitables.
- Recherche dans les métadonnées des demandes de fusion de tous états, puis recherche de phrases relatives au prompt dans les 358 PR examinées et leurs revues : aucune correspondance trouvée. Aucun appel correspondant n’a signalé d’erreur API.
- Lecture des commentaires et revues des PR #154, #350 et #356 : aucun prompt maître identifié. Cette vérification n’a apporté aucune autorisation de modifier ces PR; aucune n’a été modifiée.
- Recherche dans README, fichiers de workflows `.github`, et historique Git local : seul `docs/memoire-maitre-2026-10-10.md` a correspondu à la recherche historique; ce fichier est un document de mémoire, pas le prompt original.
- Vérification complémentaire des révisions distantes et artefacts résumée dans `docs/audit-exhaustif-lignes-incompletes-ddd-aftu-tata-2026-12-11.md` : les deux artefacts de phase qui manquaient au début étaient des fichiers de travail non suivis, non retrouvés dans les arbres distants inspectés. Cela ne démontre pas que le prompt n’existe nulle part hors des espaces recherchés.

## Limites

Cette recherche couvre le dépôt, les révisions GitHub et les objets GitHub examinés pendant cette passe. Elle ne couvre pas les messages privés, conversations externes, disques ou espaces de stockage non connectés, ni des archives inaccessibles. L’absence de résultat n’est donc pas une preuve d’inexistence absolue.

## Suite recommandée

Demander au responsable du projet le lien, le fichier ou le contexte de transmission d’origine. En attendant, conserver les règles de travail explicites déjà fournies pour cet audit comme contraintes actives; ne pas reconstituer ni attribuer un texte hypothétique au prompt maître.
