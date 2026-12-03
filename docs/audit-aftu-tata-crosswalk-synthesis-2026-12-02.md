# Synthèse de clôture — rapprochement des lignes AFTU/TATA

Date : 2 décembre 2026  
Branche : `audit/ddd-passbi-gtfs-batch-01-2026-12-01`  
Périmètre : 27 rapprochements de lignes ayant des terminus catalogués dans le même sens, plus les quatre cas historiquement signalés comme inversions apparentes (35, 61, 73 et 84). Audit documentaire et textuel uniquement. Aucun changement de réseau actif.

## Résultat général

Les 27 rapprochements directionnels du croisement initial ont désormais fait l'objet d'une revue par ligne. La comparaison porte sur les waypoints des fichiers actifs AFTU et TATA, avec normalisation Unicode et calcul d'une plus longue sous-séquence commune (LCS).

- 15 des 27 fiches TATA ont tous leurs libellés de waypoint alignés dans le même ordre dans la liste AFTU.
- 12 fiches TATA ont au moins un waypoint absent ou non aligné dans la séquence AFTU.
- Parmi les 15 alignements complets côté TATA, la ligne 79 reste un cas de couverture très partielle : ses quatre points TATA correspondent au début de la séquence AFTU, qui comporte quinze points. Un alignement complet de la courte fiche TATA ne prouve donc pas la couverture de tout le corridor.
- Les fiches TATA restent des sources secondaires unidirectionnelles ; elles ne certifient ni l'exploitation actuelle, ni une séquence retour.

La LCS est un outil d'alignement textuel ordonné, pas une preuve d'identité d'arrêt, de géométrie, de chaussée, de quai, de complétude ou d'exploitation.

## Tableau consolidé des 27 rapprochements

| Ligne | AFTU points | TATA points | LCS | Conclusion consolidée |
|---:|---:|---:|---:|---|
| 1 | 21 | 18 | 12 | Divergences importantes ; doublon Rue 34 et terminus AFTU incohérent entre catalogue et fiche détaillée. |
| 4 | 10 | 8 | 8 | Tous les points TATA alignés ; terminus non répétés par TATA. |
| 30 | 18 | 6 | 5 | Fiche TATA ne couvre que le début du parcours AFTU. |
| 33 | 18 | 16 | 16 | Tous les points TATA alignés ; terminus non répétés. |
| 34 | 10 | 7 | 7 | Points TATA alignés ; AFTU continue après Poste Médina vers Lat-Dior. |
| 36 | 18 | 14 | 10 | Divergences d'ordre et de regroupement autour de Yoff / Centre aéré BCEAO. |
| 39 | 15 | 11 | 8 | Divergence de séquence à compléter : observation terrain indique Pont de l’Émergence puis Pont Sénégal 92 vers la ville. |
| 40 | 11 | 9 | 9 | Tous les points TATA alignés ; terminus non répétés. |
| 41 | 21 | 18 | 18 | Tous les points TATA alignés ; Bountou Pikine absent de la fiche TATA. |
| 43 | 15 | 12 | 8 | Ordre divergent autour de Bourguiba / Rue 10 / Grand Dakar / HLM. |
| 44 | 13 | 8 | 7 | Alignement partiel ; Pont Sénégal 92 / Pont de l’Émergence non assimilés. |
| 45 | 34 | 31 | 31 | Tous les points TATA alignés ; TATA omet le terminus initial et les deux derniers repères AFTU. |
| 46 | 20 | 15 | 13 | Écarts autour de Derklé, Dieuppeul et Stade Demba Diop ; libellé « Liberté » générique. |
| 48 | 12 | 9 | 9 | Tous les points TATA alignés ; TATA omet HLM Rufisque et les terminus. |
| 49 | 22 | 19 | 18 | Échangeur de Hann absent de TATA ; terminus non répétés. |
| 50 | 20 | 17 | 17 | Points TATA alignés ; champ destination TATA et fin AFTU Malika Cimetière / Malika Plage à vérifier. |
| 51 | 10 | 7 | 7 | Points TATA alignés jusqu'à Tally Icotaf ; Bountou Pikine et terminus non documentés dans TATA. |
| 55 | 13 | 11 | 10 | Séquence proche ; terminus non répétés et normalisation Route nationale n°1 à améliorer. |
| 56 | 12 | 10 | 10 | Points TATA alignés ; divergence interne AFTU Jaxaay 1 / Jaxaay 2 à confirmer. |
| 60 | 11 | 6 | 4 | Séquence TATA abrégée ; ordre actuel Colobane → Bargny, pas d'inversion démontrée. |
| 62 | 18 | 17 | 16 | Forte continuité ordonnée ; terminus non répétés. |
| 66 | 23 | 21 | 21 | Tous les points TATA alignés ; variantes orthographiques à contrôler géographiquement. |
| 76 | 12 | 10 | 10 | Tous les points TATA alignés ; terminus non répétés. |
| 78 | 12 | 10 | 9 | Forte continuité ; Poste Thiaroye abrégé dans TATA. |
| 79 | 15 | 4 | 4 | Les quatre points TATA correspondent au début AFTU ; couverture TATA très partielle. |
| 80 | 17 | 15 | 15 | Tous les points TATA alignés ; terminus non répétés. |
| 83 | 14 | 12 | 12 | Tous les points TATA alignés ; terminus non répétés. |

## Correction terrain — ligne 39

Le responsable du projet précise le sens vers la ville : **Pont de l’Émergence, puis Pont Sénégal 92**. Cette séquence est enregistrée comme observation terrain utilisateur. La fiche AFTU publiée le 29 juin 2026 cite Pont de l’Émergence puis Police Parcelles ; la fiche TATA secondaire cite Pont Sénégal 92 puis Police Parcelles. Les deux sources prises séparément ne documentent pas le passage successif par les deux ponts. La précision terrain complète donc les transcriptions, sans être transformée en preuve opérateur indépendante.

À préserver :
- ne pas fusionner Pont de l’Émergence et Pont Sénégal 92 ;
- conserver les deux repères dans cet ordre dans la couche d'évidence annotée ;
- ne pas modifier silencieusement les waypoints AFTU/TATA ;
- maintenir cette précision `REVIEW_ONLY` jusqu'à corroboration terrain indépendante ou confirmation opérateur.

## Requalification des quatre inversions apparentes

| Ligne | Ancienne apparence | Vérification de la fiche détaillée AFTU | Décision |
|---:|---|---|---|
| 35 | AFTU Ngor → Pikine Texaco / TATA Pikine Texaco → Ngor | Fiche AFTU : Pikine Texaco → Ngor | Incohérence de métadonnées AFTU, pas inversion des waypoints. |
| 61 | AFTU Almadies → Keur Massar / TATA Keur Massar → Almadies | Fiche AFTU : Keur Massar → Almadies | Incohérence de métadonnées AFTU, pas inversion des waypoints. |
| 73 | AFTU Lac Rose → Poste Thiaroye / TATA Poste Thiaroye → Lac Rose | Fiche AFTU : Poste Thiaroye → Lac Rose | Incohérence de métadonnées AFTU, pas inversion des waypoints. |
| 84 | AFTU UCAD → Jaxaay / TATA Jaxaay → UCAD | AFTU sans séquence de waypoints ; source historique TATA sans séquence ordonnée complète | Aucune inversion directionnelle démontrée. |

Ne pas retourner automatiquement les listes de points sur la base des seuls champs généraux de terminus.

## Rapports détaillés liés

- `docs/audit-aftu-tata-current-active-crosswalk-2026-12-02.md` — croisement initial des 72 lignes AFTU et 62 fiches TATA.
- `docs/audit-aftu-tata-divergences-lines-1-30-36-39-43-44-2026-12-02.md` — première partie des divergences, dont la précision de terrain ligne 39.
- `docs/audit-aftu-tata-divergences-lines-4-33-34-40-41-50-51-56-66-76-79-80-83-2026-12-02.md` — treize lignes supplémentaires.
- `docs/audit-aftu-tata-divergences-lines-46-49-55-60-62-78-2026-12-02.md` — six autres lignes divergentes.
- `docs/audit-aftu-tata-strong-alignment-lines-45-48-2026-12-02.md` — lignes 45 et 48.
- `docs/audit-aftu-tata-apparent-inversions-35-61-73-84-2026-12-02.md` — requalification des quatre inversions apparentes.

## Portes de validation restantes

1. **Aucune promotion automatique.** Toutes les correspondances restent `REVIEW_ONLY` pour la fusion de données, la géométrie, le planner et le suivi LIVE.
2. **Ligne 39.** Obtenir une corroboration de la succession Pont de l’Émergence → Pont Sénégal 92.
3. **Ligne 44.** Vérifier sur le terrain ou auprès de l'opérateur la distinction Pont Sénégal 92 / Pont de l’Émergence.
4. **Ligne 50.** Confirmer la fin réelle du parcours et la différence Malika Cimetière / Malika Plage.
5. **Ligne 56.** Résoudre l'origine Jaxaay 1 / Jaxaay 2 avec une source primaire.
6. **Lignes 1, 30, 36, 43, 46, 49, 55, 60, 62 et 78.** Les étapes non alignées, libellés génériques ou absents nécessitent une source indépendante avant rapprochement géographique.
7. **Ligne 79.** Obtenir une fiche TATA complète ou une autre source de parcours pour la portion située après Niacourab.
8. **Ligne 84.** Obtenir une séquence AFTU ordonnée et une source directionnelle TATA vérifiable si l'on souhaite poursuivre le rapprochement.
9. **Sens retour.** Aucune fiche TATA de ce lot ne fournit un retour indépendant complet. Ne jamais fabriquer le retour en inversant l'aller.

## Décision de clôture de cette phase

La phase de rapprochement documentaire des 27 paires de même sens et de requalification des quatre inversions apparentes est achevée. Elle clôt le tri textuel, pas la validation terrain ou opérationnelle. Les données actives, les horaires, le graphe, les correspondances et les statuts LIVE restent inchangés.
