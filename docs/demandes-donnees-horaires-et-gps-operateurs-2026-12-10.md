> **ARCHIVÉ — NE PAS ENVOYER.** Depuis la consigne du 10 décembre 2026, toute sollicitation d'opérateur est interdite pour ce chantier : aucun courrier, e-mail, appel, formulaire ou demande de données ne doit être préparé, envoyé ou proposé. La collecte doit exclusivement utiliser les sites, services cartographiques, catalogues et flux déjà publiquement accessibles. Ce document est conservé uniquement comme historique interne et ne constitue plus une action à effectuer.

---

# Dossiers de collecte auprès des opérateurs — horaires et GPS

**Version :** 10 décembre 2026  
**Usage :** préparation des demandes de données. Aucun courrier n'est envoyé par ce document. Les coordonnées des destinataires doivent être confirmées avant envoi.

## 1. Demande de données horaires et de parcours

**Objet : Demande de données de transport pour compléter les horaires et les arrêts de Dakar Bus**

Madame, Monsieur,

Dans le cadre de l'amélioration de Dakar Bus, nous souhaitons compléter les informations de parcours et d'horaires afin de présenter aux voyageurs des arrêts et des heures de passage vérifiables.

Nous sollicitons, pour les lignes et services relevant de votre exploitation, les éléments suivants :

1. La liste officielle des lignes, variantes et terminus actuellement exploités.
2. Pour chaque sens, la liste ordonnée des arrêts effectivement desservis, avec identifiants et coordonnées géographiques si disponibles.
3. Les grilles horaires complètes par course et par arrêt, avec les jours de circulation, calendriers, exceptions, premiers et derniers départs.
4. Les temps de parcours ou temps de passage par arrêt lorsqu'ils sont disponibles.
5. Les dates de validité, les changements récents et les modalités de mise à jour.
6. Le format de livraison disponible : GTFS, GTFS statique, CSV, Excel, PDF, API ou autre export.
7. Les conditions de réutilisation, d'attribution, de conservation et de mise à jour des données.

Nous souhaitons conserver les données existantes de notre application et intégrer uniquement des versions complémentaires après vérification de leur provenance, de leur période de validité et de leur cohérence.

Une transmission en plusieurs lots ou un export anonymisé est possible si cela facilite la démarche.

Nous vous remercions de nous indiquer le service technique compétent et les modalités d'accès aux données.

Cordialement,  
L'équipe Dakar Bus

## 2. Demande de flux de localisation des véhicules

**Objet : Demande d'accès technique à un flux de localisation des véhicules pour un pilote Dakar Bus**

Madame, Monsieur,

Nous préparons un pilote technique visant à afficher, dans Dakar Bus, les positions réelles des véhicules et à calculer les prochains passages aux arrêts lorsque les données disponibles le permettent.

Nous souhaitons savoir si votre système d'exploitation ou de suivi de flotte peut fournir un flux de localisation autorisé, en lecture seule, pour un périmètre pilote.

Nous sollicitons les précisions suivantes :

- Système utilisé et service technique responsable ;
- protocole ou format disponible : GTFS-Realtime, SIRI, API HTTP, webhook, MQTT, export périodique ou autre ;
- fréquence de mise à jour et latence habituelle ;
- identifiants stables du véhicule, de la ligne, de la variante, du sens et de la course ;
- coordonnées, horodatage de mesure, horodatage de transmission et précision GPS ;
- état du véhicule ou de la course, lorsque disponible ;
- mécanisme d'authentification, limites d'accès et environnement de test ;
- licence, droits de réutilisation, durée de conservation et règles de sécurité ;
- possibilité de démarrer avec un petit nombre de véhicules avant extension.

Nous ne cherchons pas à suivre les téléphones des voyageurs. Le dispositif concerne exclusivement les véhicules et les données de flotte que votre organisation est autorisée à partager.

Les positions reçues seront contrôlées avant affichage : fraîcheur, cohérence géographique, association à une ligne et à un sens, et progression sur le parcours. Une donnée périmée ou non identifiable ne sera pas présentée comme une position temps réel.

Nous sommes disponibles pour définir un pilote limité, avec des critères mesurables de disponibilité, de latence et de précision.

Cordialement,  
L'équipe Dakar Bus

## 3. Fiche technique à compléter pour chaque partenaire

| Champ | Valeur à obtenir |
|---|---|
| Réseau / opérateur | À confirmer |
| Contact technique et responsable des données | À confirmer |
| Lignes / flotte concernées | Périmètre pilote à définir |
| Données de parcours | Séquences officielles, variantes et arrêts |
| Données horaires | Courses, stop_times, calendriers et validité |
| Flux temps réel | Protocole et documentation |
| Identifiants | Vehicle ID, route ID, trip ID, direction ID, stop ID |
| Fréquence et latence | Valeurs mesurées / garanties |
| Authentification | Clé, OAuth, IP allowlist ou autre |
| Environnement de test | URL / sandbox / compte technique |
| Licence et droits | Autorisation écrite et périmètre de réutilisation |
| Conservation et sécurité | Durée, accès, chiffrement et suppression |
| État | Non contacté / contacté / réponse reçue / pilote / validé |

## 4. Périmètre de demandes par réseau

| Réseau | Demande horaire et arrêts | Demande GPS / exploitation |
|---|---|---|
| TER | GTFS valide, arrêts, horaires par course, calendrier et exceptions | Flux de position des trains, identifiant de circulation, horodatages et état |
| BRT | GTFS valide, stations, courses, calendriers et sens | Flux SAE/AVL des bus, véhicule, course, ligne, sens et position |
| DDD | Grilles officielles complètes par ligne, variante, sens et jour | Système de suivi de flotte, API ou pilote de balises |
| AFTU | Données par GIE, ligne, variante, sens et calendrier | CAPTRANS si accessible et autorisé, sinon pilote avec GIE volontaires |
| TATA | Fiches officielles de chaque GIE, séquences aller/retour et horaires complets | Pilote de balises sur véhicules identifiés et autorisés |
| Maritime | Rotations, quais, horaires et calendriers par sens | AIS/GPS autorisé, identifiant du navire et état de rotation |

## 5. Règles d'intégration après réception

1. Archiver le fichier ou la réponse originale, sa date, son expéditeur, ses conditions d'usage et son empreinte SHA-256.
2. Ne jamais écraser une grille existante : créer une nouvelle version candidate.
3. Associer explicitement chaque ligne, variante, sens, arrêt et course ; tout conflit reste en revue.
4. Exécuter les validateurs et tests de cohérence ; produire un différentiel avec la référence actuelle.
5. Faire approuver séparément l'exactitude métier et les droits de publication.
6. Pour le GPS, séparer stockage brut et données normalisées ; rejeter les positions périmées, impossibles ou non associées.
7. N'activer une nouvelle donnée qu'après validation et livraison dédiée. L'absence de réponse d'un opérateur ne doit jamais être compensée par une simulation.

## 6. Confidentialité de l'interface voyageur

Les références, documents, coordonnées de contact, liens externes et justificatifs restent dans le registre interne de gouvernance. L'interface publique Dakar Bus ne doit pas afficher les sources ni les liens externes, conformément à la règle produit. Les statuts voyageurs doivent seulement décrire le service et la fiabilité des données, sans exposer les pièces internes.
