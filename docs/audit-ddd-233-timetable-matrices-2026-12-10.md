# Audit des matrices horaires DDD 233 — 2026-12-10

## Statut

`REVIEW_ONLY` — matrices tierces lisibles et dénombrées ; aucune grille n'est transcrite dans `src/data/weekly-cells`, aucune horloge passagers n'est activée.

## Matrices consultées

Les deux pages Moovit exposent des tableaux par arrêt, avec un rang par colonne et une course par ligne. Les plages ci-dessous sont les lignes des tableaux rendues par la consultation web du 2026-12-10 (les en-têtes et séparateurs sont exclus du comptage).

| Sens | Rang d'arrêts | Semaine | Samedi | Dimanche | Total de courses |
|---|---:|---:|---:|---:|---:|
| Gare Baux Maraîchers → Gare Palais | 41 | 88 (lignes 9–96) | 57 (101–157) | 41 (162–202) | **186** |
| Gare Palais → Gare Baux Maraîchers | 39 | 57 (9–65) | 41 (70–110) | 32 (115–146) | **130** |
| **Total** | — | **145** | **98** | **73** | **316** |

### Bornes horaires publiées

| Sens | Semaine | Samedi | Dimanche |
|---|---|---|---|
| Baux Maraîchers → Palais | 06:30–21:00 | 07:00–21:00 | 07:30–20:50 |
| Palais → Baux Maraîchers | 07:00–21:00 | 07:30–20:50 | 08:00–20:55 |

Ces bornes sont les heures opérationnelles annoncées par les pages et ne remplacent pas les cellules par arrêt.

## Références de consultation

- Aller Baux Maraîchers → Palais (41 rangs) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256293-0
- Retour Palais → Baux Maraîchers (39 rangs) : https://moovitapp.com/index/fr/transport_en_commun-time-233-Dakar-5996-1618037-18051486-4256292-0
- Guide CETUD/JOJ 2026 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf

## Accès et limites techniques

- Les deux pages horaires sont consultables via l'index web et exposent leurs matrices complètes dans le rendu consulté.
- Le runner GitHub Actions reçoit HTTP 403 sur les deux URLs, y compris avec des en-têtes de navigateur. Le workflow `Audit DDD 233 timetable source structure` conserve cette indisponibilité dans son artefact `PARTIAL_SOURCE_RESPONSE`.
- Le PDF public Moovit est un plan de ligne et une fiche de plages opérationnelles ; il ne remplace pas les tableaux horaires par arrêt.
- Le guide CETUD/JOJ 2026 classe le corridor Baux Maraîchers–Palais dans le réseau Dem Dikk, mais ne publie pas ces matrices horaires.
- L'archive GTFS PassBi historique déjà auditée présente des divergences de terminus / séquence pour la ligne 233 ; elle ne permet pas de certifier l'identité commerciale actuelle de chaque rang.


### Vérification d'une voie d'accès API

La documentation publique de l'API Moovit confirme qu'un endpoint `GetLineSchedule` existe et retourne un horaire statique de 24 h par groupe de ligne et par jour. Toutefois, l'accès API nécessite une clé publique fournie par Moovit et une signature HMAC utilisant un secret de licence partagé. Aucun identifiant API autorisé n'est disponible dans ce dépôt ; cette voie ne peut donc pas être activée ni testée sans accès contractuel. Il ne faut pas tenter de contourner cette authentification.

Conséquence : l'indexation web permet de consulter les cellules et les dénombrer, mais ne constitue pas un flux d'acquisition automatisable et stable pour la CI. Le HTTP 403 du runner demeure le blocage de l'extraction automatisée.

## Décision de sécurité

Les 316 courses sont **dénombrées mais non transcrites** dans des profils `SourceGrid`. Les heures de chaque rang ne doivent pas être reconstruites à partir des seules bornes, d'une fréquence, d'un autre sens ou d'un ancien GTFS. Aucun fichier partiel ne doit être ajouté au répertoire auto-chargé `src/data/weekly-cells`.

Avant activation :
1. Obtenir une copie stable/exportable des deux matrices ou une méthode d'extraction qui contourne le HTTP 403 sans altérer les cellules.
2. Transcrire intégralement les six groupes jour/sens.
3. Vérifier 41 ou 39 cellules par ligne et les heures de chaque course, puis valider les profils avec `sourceIssue`.
4. Réconcilier les séquences de rangs avec une référence commerciale actuelle, compte tenu des divergences GTFS historiques.
5. Ajouter des tests de concordance rang/course et exiger une CI verte sur le commit final.

Interface passagers : aucune source, citation ou URL externe ne doit être affichée. Les informations de provenance restent dans les documents et données internes du dépôt.

## Cadence générale confirmée par le propriétaire du projet

Le 2026-12-10, le propriétaire a confirmé que la fréquence s'applique aux deux sens :

| Jours | Première heure de service | Dernière heure de service | Fréquence, chaque sens |
|---|---:|---:|---:|
| Lundi–vendredi | 07:00 | 21:00 | 15 min |
| Samedi | 07:30 | 20:50 | 20 min |
| Dimanche | 08:00 | 20:55 | 25 min |

Ces données sont conservées dans `src/data/ddd233ServiceCadence.ts` avec le statut de confirmation du propriétaire. Elles décrivent une cadence de ligne commune aux deux sens, pas une grille de passage à chaque arrêt. Sans phase exacte de départ et sans temps de parcours par rang, elles ne peuvent pas produire un compte à rebours fiable sur les 41/39 rangs. Les deux horloges restent donc désactivées ; aucun arc de compte à rebours ne doit afficher une estimation présentée comme un horaire réel.

## État de cette passe

- Audit documentaire ajouté : oui.
- Données horaires de production modifiées : non.
- Comptes à rebours Aller/Retour activés : non.
- UI, arcs verts, carte, GPS, TER/BRT et autres lignes modifiés : non.
- Fusion ou déploiement : non.
