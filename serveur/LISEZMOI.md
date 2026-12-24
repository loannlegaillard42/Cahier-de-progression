# Le serveur de la ville

Il permet aux élèves d'une classe de se voir dans la ville de l'année (Réviser). **Aucun compte, aucune base de données** : tout est en mémoire et disparaît à la fin de la séance. La progression de chaque élève reste sur son appareil.

## Le mettre sur Railway

1. Sur [railway.com](https://railway.com), se connecter avec GitHub, créer un projet, et choisir le dépôt `loannlegaillard42/Cahier-de-progression`.
2. Dans les réglages du service (**Settings**) :
   - **Root Directory** : `/serveur`
   - **Railway Config File** : `/serveur/railway.json`
   - **Region** : EU West (Amsterdam)
   - **Networking** : créer une adresse publique (**Generate Domain**)
   - une seule instance : les séances sont en mémoire, deux instances ne se verraient pas.
3. Dans **Variables**, ajouter `CLE_PROF` : une phrase secrète d'au moins 12 caractères. C'est elle qui permet d'ouvrir une séance. Elle ne va **jamais** dans le dépôt, qui est public.
4. Ouvrir l'adresse dans un navigateur : elle doit répondre « Le serveur de la ville fonctionne. »
5. Écrire cette adresse dans `rituels/serveur-ville.js`, par exemple `var SERVEUR_VILLE = "ville-hg.up.railway.app";`, et augmenter la version de cache dans `rituels/sw.js`.

Le bouton « Jouer ensemble » apparaît alors dans la ville du professeur.

## Les réglages

| Variable | Rôle | Par défaut |
|---|---|---|
| `CLE_PROF` | La clé pour ouvrir une séance | aucune : personne ne peut ouvrir |
| `ORIGINES` | Les sites autorisés à se connecter, séparés par des virgules | `https://loannlegaillard42.github.io` |
| `PORT` | Le port d'écoute | donné par Railway |

## Ce qu'il fait des données

- **Il reçoit** : un pseudo, l'apparence du personnage, sa place dans la ville, le chapitre où l'élève révise, les étoiles gagnées pendant la séance.
- **Il ne garde rien** : ni fichier, ni base, ni pseudo dans les journaux. Une séance s'efface quand le professeur la termine, dix minutes après le départ du dernier, ou au bout de douze heures. Un redémarrage efface tout.
- Comme pour tout site, l'hébergeur (Railway) voit passer les adresses IP.

## Ce qu'il refuse

Les connexions d'un autre site, une séance sans la clé (cinq essais, puis la connexion est coupée), un message mal formé, trop gros (2 Ko) ou trop fréquent (30 par seconde), plus de 45 personnes par séance. Aucun texte libre ne circule entre élèves, hormis le pseudo (16 caractères, nettoyé).

## Les messages

Du JSON, dans une connexion WebSocket : `{ "t": "type", … }`.

| Du navigateur | Contenu |
|---|---|
| `ouvrir` | `cle`, `n` (la classe), `pseudo`, `perso` : le professeur ouvre une séance |
| `entrer` | `code`, `pseudo`, `perso`, ou `code` et `jeton` pour reprendre sa place |
| `pos` | `x`, `y`, `d` (le sens) : au plus cinq fois par seconde, quand on bouge |
| `dedans` | `b` : le chapitre où l'on entre, ou `null` quand on ressort |
| `reaction` | `k`, de 0 à 3 |
| `reussi` | `c` (le chapitre), `e` (1 à 3 étoiles) |
| `perso`, `partir` | Changer d'apparence, quitter |
| `verrou`, `ecarter`, `fermer` | Réservés au professeur |

| Du serveur | Contenu |
|---|---|
| `entre` | `code`, `n`, `id`, `jeton`, `joueurs`, `ville` |
| `arrive`, `part`, `perso`, `dedans`, `reaction` | Ce que font les autres |
| `pos` | `l` : `[[id, x, y, d], …]`, groupées cinq fois par seconde |
| `chapitre` | Les étoiles de la classe : `c`, `e`, `allume`, `objectif` |
| `refus`, `ecarte`, `fermee`, `ailleurs` | Pourquoi l'on n'entre pas, ou plus |

## L'essayer

```bash
npm install
npm test
```
