# Projet · La ville de l'année

Ce fichier n'est pas servi aux élèves. C'est la fiche du projet : à lire avant de reprendre le chantier, et à tenir à jour à chaque étape.

**État au 24 décembre 2026** : l'étape A est faite. Elle attend d'être fusionnée (demande n° 51) et essayée par une classe.

---

## 1. L'idée

Transformer Réviser en petit RPG en pixel art, vu du dessus : un croisement entre Duolingo et les jeux Pokémon sur GBA ou DS. On s'inspire de leur lisibilité et de leur ambiance, jamais de leurs personnages ni de leurs images.

| Dans la ville | Dans le cours |
|---|---|
| Un quartier | Un thème du programme |
| Un bâtiment | Un chapitre |
| L'intérieur d'un bâtiment | Les fiches, les notions, les rituels et la progression du chapitre |
| Ta maison | L'espace personnel de l'élève : avatar, boutique, trophées, décoration |

La ville est la porte d'entrée des révisions. Elle ne remplace pas le système de questions de Réviser.

**Règles posées dès le départ :**
- Une seule progression. La ville lit et écrit la sauvegarde du jeu, rien d'autre.
- On n'achète que de l'apparence. Aucun avantage pédagogique ne s'achète avec les ducats.
- On récompense la régularité et les apprentissages, pas le temps passé.
- La carte se construit toute seule à partir des données. Ajouter un chapitre, un thème ou une classe ne demande aucun dessin à la main.
- On avance par étapes : d'abord un univers réussi et jouable, ensuite la personnalisation.

---

## 2. Les décisions prises

| Décision | Pourquoi |
|---|---|
| La ville est un écran de Réviser (`#/ville/<classe>`), pas une application à part | Une seule sauvegarde, une seule progression, rien à recopier |
| Elle reste en essai : professeur, `?demo` ou `?ville` dans l'adresse | Comme l'a été la carte de l'année : on juge avant d'ouvrir à tous |
| Elle se construit sur le modèle de la carte (`modeleMonde`) | Même plan de l'année, mêmes états de chapitres, mêmes étoiles |
| L'intérieur d'un bâtiment propose les outils de Réviser sur place | Le rituel et les cartes écrivent dans la même progression (`reviser-v1`) |
| Le moteur est dans `ville.js`, commun à Réviser et à la maquette | `reviser.html` est déjà très long |
| Les bâtiments sont dessinés au double de leur taille | Sinon un arbre dépasse un monument |
| Le personnage garde l'avatar de l'élève ; seule la « Cotte de chevalier » a un sprite | Une planche de sprites par tenue coûte environ 12 crédits |
| **10 décembre : pas de nouveau chantier coûteux sans l'avis des élèves** | Le bénéfice de la ville n'est pas encore mesuré. Les 5es avaient demandé des quêtes et des séries, pas une ville |

---

## 3. Ce qui existe

**Les fichiers**

| Fichier | Rôle |
|---|---|
| `rituels/ville.js` | Le moteur : la carte, le dessin, la marche, les collisions, les panneaux, la liste des lieux, les intérieurs |
| `rituels/reviser.html` | La ville dans Réviser. Fonctions `vueVille`, `quartiersVille`, `placeVille`, `persoVille`, `interieurChapitre`, `entreeVille`, `lienCarte` |
| `rituels/ville.html` | La maquette, sans sauvegarde. Elle sert de page d'essai |
| `rituels/ville/*.png` | Les images générées avec SpriteCook |
| `rituels/ville/spritecook-assets.json` | Les identifiants SpriteCook des images d'origine |
| `rituels/sw.js` | `ville.js` est gardé hors connexion |

**Ce que fait la ville**
- Un quartier par thème du plan de l'année (`CLASSES`), avec un grand panneau à l'entrée de la rue. Le nom du quartier s'annonce quand on y entre.
- Un bâtiment par chapitre, avec son panneau (numéro, titre, étoiles). Un bâtiment est soit ouvert, soit fermé et estompé tant que le professeur ne l'a pas ouvert, soit « Bientôt » si le chapitre n'a pas encore de fiche. Une flèche marque le chapitre du moment.
- Entrer dans un bâtiment montre où l'on en est, avec « Continuer » (l'étape du moment), la route du chapitre, et ses outils sur place : L'essentiel, cartes mémoire, questions des rituels, quiz, frise, etc.
- Au retour d'un niveau, on retrouve la ville devant la porte. Après un passage par la carte de l'année, les retours mènent à la carte.
- La place réunit la maison (personnage, boutique, badges, musée), le puits des repères, la fontaine des erreurs et le grand défi. Une halte de révision est un puits dans la rue.
- Le bandeau du haut reprend les cœurs, la série, les ducats, les étoiles, les quêtes et l'avatar du jeu.
- Commandes : flèches ou ZQSD, clic sur un lieu, Entrée ; manette et bouton A sur tablette et téléphone ; une liste des lieux pour arriver directement devant une porte.

**Les images SpriteCook** (projet SpriteCook « Cahier de progression — La ville »)

| Image | Contenu |
|---|---|
| `batiments.png` | Les 12 bâtiments de 5e : la maison, Sainte-Sophie (sans minarets, comme au VIᵉ siècle), la Grande Mosquée de Damas, le château fort, le beffroi, la cathédrale de Reims, la caravelle, le dôme de Florence, Chambord, New Delhi, la ville contrastée, un bâtiment générique |
| `decor.png` | Arbre, sapin, buisson, fontaine, panneau, lampadaire, fleurs, banc, puits |
| `sol.png` | Pavés sur herbe, 15 pièces de 16 px qui se raccordent toutes seules |
| `personnage.png` | Le chevalier : de face, de profil et de dos, avec deux pas. Réduit de moitié sur place |
| `interieur.png` | La salle d'étude médiévale, fond des intérieurs |

Crédits SpriteCook restants au 2 décembre : 10. Il en faut 12 pour une planche.

---

## 4. Pour essayer

- Dans Réviser, une fois la demande n° 51 fusionnée : `rituels/reviser.html?demo#/ville/5e` (ou `2nde`, `1ere`). En mode professeur, l'entrée « La ville de l'année » apparaît aussi sur l'accueil de la classe.
- Pour un élève, pendant l'essai : `rituels/reviser.html?ville#/ville/5e`.
- Pour voir le chevalier : choisir la « Cotte de chevalier » dans le vestiaire.

---

## 5. La suite

| Ordre | Étape | Coût | État |
|---|---|---|---|
| 0 | Fusionner la demande n° 51 | 0 | À faire (Loann) |
| 1 | Faire essayer la ville à une classe de 5e, 2 à 3 semaines, avec le lien `?ville` | 0 | À faire |
| 2 | Faire compter L'Arène dans la série et les quêtes (demande des 5es, voir `IDEES.md`) | 0 | À faire |
| 3 | Décider à partir de l'avis des élèves : on continue, ou la ville reste un bonus | — | Après l'étape 1 |
| C | Rendre la progression visible : bâtiments qui brillent une fois finis, quartiers qui s'ouvrent, trophées dans la maison | 0 | Si l'essai est concluant |
| B | Monuments de 2de et de 1re, identité de chaque quartier (port, marché), animations discrètes (eau, drapeaux, passants) | 12 à 60 crédits | Si l'essai est concluant |
| D | Une planche de sprites par tenue de Réviser, puis la maison (façade, toit, meubles, pièces) | 150 crédits et plus | Plus tard |

**Questions à poser aux élèves pendant l'essai**
1. La carte ou la ville : laquelle préfères-tu pour réviser ?
2. Est-ce que la ville te donne envie de revenir ?
3. Qu'est-ce qui t'a gêné (trajet trop long, panneaux, commandes) ?

---

## 6. Garde-fous

- La ville doit rester facultative. La carte de l'année et le bouton « Continuer » donnent toujours un accès direct aux révisions.
- Pas de dépense de crédits ni de gros chantier (tenues, maison) avant l'avis des élèves.
- Ne jamais rendre la ville nécessaire pour accéder à un chapitre.
- Garder la liste des lieux, pour arriver directement devant une porte sans marcher.

---

## 7. À savoir pour reprendre le code

- Le moteur ne connaît ni les cours ni la sauvegarde. L'hôte lui donne les quartiers et les lieux, déjà décrits (textes, états), et reçoit `surEntrer(lieu)`. L'en-tête de `ville.js` décrit cette interface.
- `window.__ville` donne des points d'appui pour les essais automatiques : `points`, `poser`, `aller`, `enChemin`, `proche`, `plan`.
- Le sol suit l'ordre « dual grid » de SpriteCook : chaque tuile dessinée regarde les quatre cases qui l'entourent, décalée d'une demi-tuile (tableau `PIECE`).
- Chaque changement de `ville.js` ou de `reviser.html` demande d'augmenter la version de cache dans `sw.js`.
- Pour générer de nouvelles images, l'environnement doit autoriser `api.spritecook.ai`. Partir des planches existantes comme références de style : leurs identifiants sont dans `ville/spritecook-assets.json`.
- Le personnage a été réduit de moitié avec la « couleur majoritaire » de chaque bloc de 2 × 2 pixels, ce qui garde le contour. La réduction au plus proche abîme le dessin.

---

## 8. Historique

| Date | Étape |
|---|---|
| 1er décembre 2026 | Première maquette de la ville, dessinée dans le code (demande n° 50) |
| 2 décembre 2026 | Images SpriteCook : bâtiments, décor, sol, chevalier, intérieur. Essai d'entrée dans un bâtiment avec les questions du rituel |
| 2 décembre 2026 | Étape A : la ville entre dans Réviser, quartiers du plan de l'année, panneaux, outils dans les bâtiments (demande n° 51) |
| 10 décembre 2026 | Décision : pas de gros chantier avant l'avis des élèves |
| 24 décembre 2026 | Le projet est mis par écrit ; la demande n° 51 est remise à jour avec la branche principale |
