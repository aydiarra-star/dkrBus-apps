# Déblocage du build PassBi — 12 décembre 2026

## Cause observée et correction

Le téléchargement direct du premier flux épinglé échoue dans cet environnement avec `urllib.error.URLError` dont la cause est `ssl.SSLZeroReturnError: TLS/SSL connection has been closed (EOF)` pendant le handshake de `raw.githubusercontent.com`. Ce n’est pas un rejet du contenu ni une erreur de checksum. Le dépôt de données se trouve sur GitHub; l’archive de commit est accessible via `codeload.github.com`.

Le générateur conserve la source directe comme premier choix. Si l’accès réseau échoue, il télécharge l’archive tar.gz du commit immuable `7a2b99824699cb10daf69852c8fbecb746200d77`. Le repli borne l’archive à 32 MiB compressés et 128 MiB décompressés, à 10 000 membres et 64 MiB cumulés de tailles de membres. Il n’accepte que le chemin exact `<racine>/gtfs_folder/<nom-du-flux>` (une seule racine pour les quatre fichiers : `passbi_core` ou `impactsolutionsas-passbi_core-7a2b998`, préfixe réellement reçu de `legacy.tar.gz` pour le commit épinglé), rejette les doublons, puis valide chaque ZIP par taille et SHA-256. Les quatre fichiers sont conservés en mémoire et ne sont écrits dans le cache qu’après validation complète de l’archive, afin qu’un échec tardif ne laisse aucun cache partiel. La lecture tar est en flux afin d’appliquer la limite décompressée pendant le parcours, et non après extraction complète. La validation aval du générateur reste inchangée. Aucune vérification n’a été désactivée et aucun asset n’a été synthétisé.

## Caches et intégrité contrôlée

Aucun cache n’était présent dans `.cache/passbi` au premier examen. Les ZIP ont été extraits de l’archive GitHub épinglée puis validés :

| Flux | Taille attendue/obtenue | SHA-256 attendu/obtenu |
|---|---:|---|
| TER | 109 650 octets | `09cb31f4291b28aae072b9b053dc31d06154a7eeb8c212b4bc08825823197408` |
| BRT | 520 189 octets | `f5e27b7ee446d52a6c32961db3684637cb0ebb319bb80883c82bcc47104e46c4` |
| DDD | 2 635 299 octets | `578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159` |
| AFTU | 10 693 791 octets | `7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428` |

Le test de repli couvre l’extraction et l’admission par hash sans dépendre du réseau. Un essai réel depuis un cache froid a également déclenché le repli et produit les quatre flux avec ces mêmes tailles et empreintes.

## Vérifications

- `npm run build:passbi-boards` : réussi; projections produites à partir des archives validées. Les sources sont historiques, datées dans leur manifeste; leur génération ne constitue pas une validation des services actuels.
- `npm run build` : réussi, compilation, smoke bundle et smoke runtime complets.
- `npm run test:all` : réussi après ajout du test; 389 tests Python (1 ignoré), et toutes les suites Vitest/Node réussies.
- `git diff --check` : réussi.
- CI GitHub : exécution PR requise après les derniers commits de durcissement.

Cette correction concerne la disponibilité reproductible des assets du build seulement. Elle ne promeut aucun flux PassBi en itinéraire routable et ne modifie ni la couverture AFTU/TATA/DDD ni les correspondances passagers.
