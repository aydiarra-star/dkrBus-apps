# Addendum de recoupement AFTU — lignes 58 et 69 — 2026-12-07

## Portée

Audit documentaire uniquement. Aucun horaire, itinéraire actif, compte à rebours, composant d'interface, style, TER, BRT ou donnée déjà validée n'est modifié. Les horaires Moovit restent hors production tant que le numéro et le corridor ne concordent pas avec les sources opérateur.

## Ligne 58 — trois corridors contradictoires

- Index officiel AFTU « Infos pratiques » : **Sahm – Comico**.
- Fiche cartographique officielle AFTU ligne 58 : **Terminus Fass Mbao (Rail-Ba) – RN1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – terminus Sham**.
- Moovit ligne 58 : **Mbao – Gueule Tapée**. La direction Mbao publie 43 arrêts et une plage 04:40–21:55 en semaine (15 min), 05:10–21:50 le week-end (20 min). La direction Gueule Tapée publie 39 arrêts et une plage 04:30–21:54 en semaine (12 min), 05:00–21:48 le week-end (18 min).
- Les deux fiches Moovit ne concordent ni avec le libellé de l'index AFTU ni avec le corridor de sa fiche détaillée. Les terminus Moovit sont partiellement génériques.

Décision : ne pas intégrer les deux listes ni leurs fréquences à la ligne AFTU 58. L'index et la fiche détaillée AFTU doivent eux-mêmes être réconciliés avant de rattacher une grille tierce.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-58/
- https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1

## Ligne 69 — corridor Moovit différent de la fiche opérateur

- Index officiel AFTU : **Diamalaye – Terminus Tivaouane Peul**.
- Fiche cartographique officielle AFTU ligne 69 : **Terminus Diamalaye – Croisement Dior – Sapeurs-pompiers Parcelles – Croisement 22 – Route des Niayes – Rond-point Cambérène (Case Bi) – Croisement Cambérène – branche est autoroute – Bountou Pikine – Poste Thiaroye – Croisement Keur Massar – rond-point station Shell Keur Massar – terminus P11 Keur Massar – terminus Tivaouane Peulh – terminus Namora**.
- Moovit ligne 69 : **Tivaouane Peul – Parcelles Assainies**, 56 arrêts dans un sens et 57 dans l'autre. Les fiches donnent 04:50–22:49 en semaine (13 min), 05:00–22:51 le week-end (17 min) pour Parcelles Assainies ; 04:55–22:47 en semaine (16 min), 05:05–22:56 le week-end (21 min) pour Tivaouane Peul.
- Les terminus et le corridor Moovit ne démontrent pas le parcours officiel Diamalaye–Tivaouane Peulh–Namora. Les listes comprennent de nombreux libellés « Arrêt De Bus ».

Décision : ne pas intégrer les horaires ni les séquences Moovit comme données de la ligne officielle 69. Elles restent une piste de recherche distincte jusqu'à preuve de correspondance des terminus et de l'ordre des arrêts.

Sources :
- https://aftu-senegal.org/infos-pratiques/
- https://aftu-senegal.org/map/dakar-urbain-ligne-69/
- https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-0
- https://moovitapp.com/index/fr/transport_en_commun-line-69-Dakar-5996-1618038-18051442-1

## Décisions

1. Aucune fréquence ou amplitude Moovit des lignes 58 et 69 n'est injectée dans le catalogue voyageurs.
2. La ligne 58 nécessite une réconciliation entre index et fiche détaillée AFTU.
3. La ligne 69 nécessite une fiche directionnelle indépendante qui confirme le corridor officiel et ses deux sens.
4. Aucun arrêt générique n'est renommé ou géolocalisé par supposition.
5. Les données existantes et l'interface restent inchangées.


## Source de référence prioritaire : TransitRun

La recherche TransitRun pour AFTU 58 n'a pas fait ressortir de fiche Dakar 58 vérifiable dans les résultats consultés. Cela ne prouve pas l'absence de page ; le statut reste « fiche TransitRun non retrouvée », sans remplacer l'index AFTU ni les sources cartographiques officielles.

Pour la **69**, TransitRun publie une fiche « Arrêt De Bus → Terminus 39 - 69 », 56 arrêts ; semaine 04:50–22:49 / 13 min ; samedi et dimanche 05:00–22:51 / 17 min. Les deux extrémités affichées ne correspondent pas explicitement aux terminus officiels Diamalaye et Tivaouane Peulh. Les nombreux arrêts génériques et l'absence de fiche retour raccordée empêchent l'intégration.

- TransitRun AFTU 69 : https://transitrun.com/fr/public-transit-line_69_226970

TransitRun devient la source de référence prioritaire pour la collecte AFTU ; en l'absence de fiche trouvée pour 58, aucune donnée ne doit être extrapolée.


## Mise à jour du 8 décembre 2026 — conflit d'identité de la ligne 58 confirmé

Le recoupement élargi des sources fait apparaître une contradiction explicite qui interdit d'activer la fiche secondaire sous le numéro 58 :

- **Index officiel AFTU** : ligne 58 = **SAHM – COMICO**. La page AFTU affiche aussi une archive intitulée « Dakar-Urbain ligne 58 » datée du 7 juillet 2026.
- **Guide officiel de mobilité JOJ Dakar 2026** : ligne 58 = **COMICO YEUMBEUL – SAHM**, cohérent avec les deux pôles de l'index opérateur.
- **Moovit** : fiche 58 = **Mbao – Gueule Tapée**. Elle fournit deux directions (39 et 43 arrêts), avec des horaires publiés : Gueule Tapée 04:30–21:54 en semaine et 05:00–21:48 le week-end ; Mbao 04:40–21:55 en semaine et 05:10–21:50 le week-end. La fiche de grille affiche aussi de nombreux arrêts génériques.
- **Index TransitRun AFTU** : entrée 58 = **Mbao – Gueule Tapée**, en désaccord avec l'index officiel AFTU et le guide JOJ. Aucune fiche TransitRun individuelle 58 n'a été retrouvée dans la recherche effectuée.

Le fichier de couverture de l'audit contient bien deux séquences Moovit de 39 et 43 arrêts et deux grilles horaires, mais cela ne résout pas le conflit d'identité. Le croisement de noms avec les données DDD ne constitue pas une preuve de géolocalisation : l'audit relève 0 waypoint géolocalisé pour les sources AFTU détaillées et 19 libellés génériques pour cette fiche 58.

**Décision renforcée : maintenir la fiche Moovit Mbao–Gueule Tapée hors du catalogue public de la ligne AFTU 58. Ne pas injecter ses horaires, ses arrêts ou ses deux directions sous le numéro 58. Conserver le corridor officiel SAHM–COMICO et son tracé existant sans le modifier.** Une fiche opérateur détaillée ou une confirmation formelle est nécessaire pour réconcilier la discordance.

Sources consultées :
- Index officiel AFTU : https://aftu-senegal.org/infos-pratiques/
- Archive officielle AFTU ligne 58 : https://aftu-senegal.org/collection/ligne-58/
- Guide officiel de mobilité JOJ Dakar 2026 : https://www.vie-publique.sn/docs/270ed4e5-ab8f-47b6-9e77-cfd6ed491f02/guide-mobilite-dakar-joj-2026.pdf
- Index TransitRun AFTU : https://transitrun.com/fr/public-transit-lines_AFTU_12223
- Moovit fiche ligne 58 Mbao : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-1
- Moovit fiche ligne 58 Gueule Tapée : https://moovitapp.com/index/fr/transport_en_commun-line-58-Dakar-5996-1618038-18051519-0
- Moovit grille horaire ligne 58 : https://moovitapp.com/index/fr/transport_en_commun-time-58-Dakar-5996-1618038-18051519-4256359-0


### Complément de vérification — carte officielle AFTU ligne 58

L'ouverture de l'article officiel AFTU « Dakar-Urbain ligne 58 », daté du 7 juillet 2026, apporte une troisième description : **Terminus Fass Mbao (Rail-Ba) – Route nationale 1 – Fass Mbao – Sicap Mbao – Diamaguène – Poste Thiaroye – Péage – Échangeur Hann – avenue Bourguiba – École normale – UCAD – Terminus SHAM**.

Cette carte officielle ne reprend donc pas littéralement le libellé de l'index AFTU **SAHM – COMICO**, ni celui du guide JOJ **COMICO YEUMBEUL – SAHM**. Elle partage certains pôles avec la fiche Moovit « Mbao – Gueule Tapée » (secteur Mbao et UCAD), mais ses extrémités et son corridor publié ne suffisent pas à démontrer que les deux fiches décrivent exactement le même service.

**Conclusion corrigée :** la ligne 58 présente une discordance interne entre les sources officielles elles-mêmes (index et guide JOJ d'un côté, carte officielle détaillée de l'autre), à laquelle s'ajoutent les libellés différents de TransitRun et Moovit. Ne pas privilégier automatiquement un seul intitulé ni remplacer le tracé existant. Garder les grilles secondaires hors catalogue public jusqu'à confirmation opérateur de l'identité, des terminus et du parcours exact.

Source cartographique officielle : https://aftu-senegal.org/map/dakar-urbain-ligne-58/

### Confirmation terrain utilisateur — ligne AFTU 58 (8 décembre 2026)

L'utilisateur confirme explicitement que la ligne 58 **quitte SAHM, situé à Gueule Tapée, pour aller à COMICO Yeumbeul**. Cette précision rattache le libellé « SAHM » de l'index AFTU au pôle de Gueule Tapée et confirme COMICO Yeumbeul comme destination de ce trajet.

Cette confirmation terrain résout l'ambiguïté de localisation du nom SAHM, mais ne valide pas à elle seule les 39/43 arrêts Moovit, leurs horaires, leur ordre, ni le tracé cartographique détaillé publié sous le numéro 58. Elle ne prouve pas non plus que le libellé « Mbao » de la fiche Moovit est strictement équivalent à « COMICO Yeumbeul ».

**Décision mise à jour :** enregistrer SAHM (Gueule Tapée) → COMICO Yeumbeul comme paire de terminus confirmée par l'utilisateur. Conserver les listes et horaires Moovit hors catalogue public tant que la correspondance de leurs arrêts et de leur sens avec ces deux terminus n'est pas établie. Ne pas modifier le tracé cartographique officiel ni fabriquer un retour par inversion.
