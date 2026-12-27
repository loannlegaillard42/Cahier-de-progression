# Projet · La ville de l'année

Ce fichier n'est pas servi aux élèves. C'est la fiche du projet : à lire avant de reprendre le chantier, et à tenir à jour à chaque étape. La note technique, pour un développeur, est dans `VILLE-TECHNIQUE.md`.

**État au 26 décembre 2026** : la ville est en ligne, en essai. Loann l'a essayée à plusieurs avec des collègues, par sa base Firebase. La ville de la classe (§5) est écrite et essayée ; elle reste fermée aux élèves tant que l'établissement n'a pas validé la fiche « sécurité et données » (`VILLE-FICHE-SECURITE.docx`).

---

## 1. L'idée

Transformer Réviser en petit RPG en pixel art, vu du dessus : un croisement entre Duolingo et les jeux Pokémon sur GBA ou DS. On s'inspire de leur lisibilité et de leur ambiance, jamais de leurs personnages ni de leurs images.

| Dans la ville | Dans le cours |
|---|---|
| Un quartier | Un thème du programme |
| Un bâtiment | Un chapitre |
| Franchir la porte d'un bâtiment | Répondre aux questions du chapitre (celles du mode aventure de Réviser) |
| Le panneau devant le bâtiment | Le cours : l'essentiel, les cartes mémoire, les rituels, la progression |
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
| **La porte lance aussitôt les questions ; le panneau ouvre le cours** | Demande de Loann : entrer dans un bâtiment, c'est répondre aux questions du Duolingo. Aucun menu entre les deux |
| Les outils du cours s'ouvrent sur place, derrière le panneau | Le rituel et les cartes écrivent dans la même progression (`reviser-v1`) |
| Le moteur est dans `ville.js`, commun à Réviser et à la maquette | `reviser.html` est déjà très long |
| Les bâtiments sont dessinés au double de leur taille | Sinon un arbre dépasse un monument |
| Le personnage a la tenue, le chapeau, la coiffure et le compagnon de l'avatar, dessinés en pixels par le code (`ville-perso.js`) ; seule la « Cotte de chevalier » avec son casque garde le sprite SpriteCook | Une planche de sprites par tenue coûterait environ 12 crédits |
| **10 décembre : pas de nouveau chantier coûteux sans l'avis des élèves** | Le bénéfice de la ville n'est pas encore mesuré. Les 5es avaient demandé des quêtes et des séries, pas une ville |
| **24 décembre : un vrai serveur, sur Railway, et aucun compte à créer** | Demande de Loann et de son frère. Un code, un pseudo, et l'élève est dans la ville. Le serveur vérifie tout et ne garde rien ; la progression reste sur l'appareil de l'élève |
| **24 décembre : une véritable immersion, sans dépenser de crédit** | Demande de Loann. La ville est endormie ; les étapes réussies la réveillent ; les personnages du cours l'habitent et posent les questions |
| Les personnages ne disent que ce qui est dans `cours.js` | Un élève retient ce qu'un personnage lui dit : cela doit être juste, et au programme |
| **On ne met en scène ni Mahomet, ni ses compagnons** ; le chapitre sur l'islam est tenu par un savant de Bagdad | Respect des élèves et des familles. Tout personnage inventé porte la mention « Personnage imaginaire » |
| **25 décembre : l'élève a sa maison, à décorer, et une boutique dans la ville** | Demande de Loann. Dessinées par le code, sans dépenser de crédit |
| Une seule monnaie : les ducats déjà gagnés en révisant. Jamais d'argent réel, aucun avantage pour les questions | Le travail paie ; acheter ne remplace pas réviser |
| **Un souvenir de chapitre se gagne, il ne s'achète pas** | La maison montre ce que l'élève a appris, pas seulement ce qu'il a dépensé |
| **26 décembre : l'histoire suit les révisions, jamais l'inverse** | Demande de Loann : donner une âme à la ville, sans en faire un jeu d'aventure. Elle ne donne rien, n'ouvre rien, ne ferme rien, et se coupe d'un bouton |
| **Un personnage historique ne raconte jamais l'intrigue** | Hérodote ne dit que des choses vraies, avec ses mots. L'intrigue est racontée par un guide marqué « Personnage imaginaire » |

---

## 3. Ce qui existe

**Les fichiers**

| Fichier | Rôle |
|---|---|
| `rituels/ville.js` | Le moteur : la carte, le dessin, la marche, les collisions, les panneaux, la liste des lieux, les intérieurs |
| `rituels/reviser.html` | La ville dans Réviser. Fonctions `vueVille`, `quartiersVille`, `placeVille`, `persoVille`, `interieurChapitre`, `entreeVille`, `lienCarte` |
| `rituels/ville-habitants.js` | **Ce que disent les personnages.** À relire et à corriger comme une fiche de cours : un hôte par chapitre, les passants |
| `rituels/ville-recit.js` | **L'histoire de l'année, dans les trois villes.** À relire et à corriger comme une fiche de cours (§3 septies) |
| `rituels/ville-perso.js` | Le dessin des personnages et de leurs compagnons, en pixels |
| `rituels/ville-decors.js` | **La boutique et la maison : noms, prix, textes des objets, souvenirs des chapitres.** À relire et à corriger comme une fiche de cours |
| `rituels/ville-maison.js` | Le dessin des meubles et des souvenirs, la pièce où l'on marche, l'atelier de décoration |
| `rituels/ville-ambiances.js` | **L'ambiance de chaque classe, et le bâtiment prévu pour chaque chapitre pas encore écrit** (§3 quinquies) |
| `rituels/ville-salles.js` | **La salle de chaque chapitre** : le décor derrière les questions et le panneau du cours (§3 sexies) |
| `rituels/ville-base.js` | **La ville de la classe** par la base Firebase, sans serveur : la connexion, les noms tirés au sort, **les règles de sécurité à coller dans Firebase** (§5) |
| `rituels/VILLE-FICHE-SECURITE.docx` | La fiche à faire valider par le chef d'établissement avant la première séance |
| `rituels/ville-batiments.js` | Le dessin des monuments de 2de et de 1re, et de ceux des chapitres à venir |
| `rituels/ville.html` | La maquette, sans sauvegarde. Elle sert de page d'essai |
| `rituels/ville/*.png` | Les images générées avec SpriteCook |
| `rituels/ville/spritecook-assets.json` | Les identifiants SpriteCook des images d'origine |
| `rituels/sw.js` | Les fichiers de la ville sont gardés hors connexion |

**Ce que fait la ville**
- Un quartier par thème du plan de l'année (`CLASSES`), avec un grand panneau à l'entrée de la rue. Le nom du quartier s'annonce quand on y entre.
- Un bâtiment par chapitre, avec son panneau (numéro, titre, étoiles). Un bâtiment est soit ouvert, soit fermé et estompé tant que le professeur ne l'a pas ouvert, soit « Bientôt », derrière un échafaudage, si le chapitre n'a pas encore de fiche. Une flèche marque le chapitre du moment.
- **La porte = les questions.** On entre, et la première question de l'étape du moment s'affiche dans la salle du bâtiment, avec les cœurs, les étoiles et les ducats du jeu. Seules exceptions : le coffre, et un temps d'arrêt avant le bilan. Un chapitre fini fait revoir l'étape la moins bien sue.
- **Des questions sur documents** (étape 3 de la charte) : carte, photographie, tableau, frise, graphique, croquis ou texte. Le document reste à l'écran pendant toute la question et pendant la correction ; une loupe permet de le regarder de près, la question toujours écrite dessous. Elles occupent un peu moins de la moitié d'une étape, et se jouent avec les formats déjà connus. Une question ratée revient avec son document. Le nombre d'étapes, les étoiles et les cœurs ne changent pas.
- **La compétence et la raison de l'erreur** (étape 4 de la charte) : une étiquette dit ce que la question fait travailler, **J'observe**, **Je prélève** ou **J'interprète**. Si l'élève se trompe, la correction donne la bonne réponse, dit pourquoi *sa* réponse ne va pas, puis explique. Sur un même document, les questions vont de l'observation à l'interprétation.
- **D'où viennent les documents** : cartes, frises et graphiques sont dessinés par l'application à partir du cours et de sources citées ; les œuvres et les photographies sont libres de droits, avec leur source et leur auteur. Chaque question est relue par Loann avant d'être mise en ligne.
- À la fin, « À retenir » rappelle ce qu'on a raté, puis on enchaîne sur l'étape suivante ou on sort devant la porte.
- **Le panneau = le cours** : où l'on en est, L'essentiel, cartes mémoire, questions des rituels, quiz, frise, etc.
- Le bouton jaune en haut à gauche mène droit au chapitre du moment et y entre : un seul geste pour réviser.
- Au retour d'un niveau, on retrouve la ville devant la porte. Après un passage par la carte de l'année, les retours mènent à la carte.
- La place réunit la maison de l'élève, la boutique du colporteur (§3 ter), le puits des repères, la fontaine des erreurs et le grand défi. Une halte de révision est un puits dans la rue.
- Le bandeau du haut reprend les cœurs, les jours de révision (la flamme), les ducats, les étoiles, les quêtes et l'avatar du jeu. Le bouton des quêtes ouvre aussi « Ce que j'ai gagné » (§3 quater).
- Commandes : flèches ou ZQSD (Maj pour courir). On entre en avançant vers une porte, en cliquant un bâtiment, ou avec Entrée. Sur tablette et téléphone : manette au pouce gauche, bouton A, ou un simple toucher sur un bâtiment. Une liste des lieux amène directement devant une porte.

**Les images SpriteCook** (projet SpriteCook « Cahier de progression — La ville »)

| Image | Contenu |
|---|---|
| `batiments.png` | Les 12 premiers bâtiments, surtout pour la 5e : la maison, Sainte-Sophie (sans minarets, comme au VIᵉ siècle), la Grande Mosquée de Damas, le château fort, le beffroi, la cathédrale de Reims, la caravelle, le dôme de Florence, Chambord, New Delhi, la ville contrastée, un bâtiment générique |
| `decor.png` | Arbre, sapin, buisson, fontaine, panneau, lampadaire, fleurs, banc, puits |
| `sol.png` | Pavés sur herbe, 15 pièces de 16 px qui se raccordent toutes seules |
| `personnage.png` | Le chevalier : de face, de profil et de dos, avec deux pas. Réduit de moitié sur place |
| `interieur.png` | La salle d'étude médiévale : le fond des futurs chapitres d'histoire de 5e, et le secours si `ville-salles.js` manque |

**Deux polices, deux rôles** (étape 2 de la charte). Les deux sont libres et gardées dans le site.

| Police | Où | Pourquoi |
|---|---|---|
| `Panneaux` (`ville/panneaux.woff2`, « Jersey 15 »), lettres en pixels | Seulement les titres courts et décoratifs : « Chapitre 1 », « Quartier 1 · Histoire · Thème 1 », le nom de celui qui parle, le colporteur, le titre d'un souvenir | L'identité pixel art. Le C y est plus ouvert que dans l'original, pour ne plus ressembler au O |
| `Lecture` (`ville/lecture.woff2`, « Atkinson Hyperlegible Next ») | Tout ce qui se lit : titres des chapitres sur les panneaux, noms, dialogues, questions, explications, cours, maison, boutique | Dessinée pour les lecteurs en difficulté : C et O, I et l, 0 et O ne se confondent pas |

Règles : pas de phrase en lettres de pixels ; 15 px au moins pour une phrase, 13 px pour une étiquette ; pas de longues majuscules ; un mot n'est jamais coupé, un « ? » ou un « » » jamais seul sur sa ligne. Les couleurs n'ont pas changé. Les autres pages de Réviser restent en Inter.

Crédits SpriteCook restants au 24 décembre : 2. Il en faut 12 pour une planche.

---

## 3 bis. L'immersion

| Ce que voit l'élève | Ce que cela veut dire |
|---|---|
| Un bâtiment gris, dans la brume, avec des « z » | Le chapitre n'est pas commencé |
| Ses couleurs reviennent, sous ses yeux, quand il ressort | Il vient de réussir une étape |
| Le bâtiment a toutes ses couleurs, et son hôte remercie | Le chapitre est fini |
| « ! » au-dessus d'un personnage | C'est le chapitre du moment |
| « ? » au-dessus d'un passant | Il a une question à poser |

- **Hérodote**, sur la place, dit où aller. Si on lui parle encore, il explique ce qu'est une enquête. L'histoire de l'année est racontée par un autre personnage (§3 septies).
- **Un hôte devant chaque bâtiment** (Justinien et Charlemagne, Jeanne d'Arc, Louis XIV, Olympe de Gouges…). La première fois, il se présente ; ensuite, une anecdote du cours à chaque visite. On peut toujours entrer sans lui parler.
- **À l'intérieur, c'est lui qui interroge.** Il est debout d'un côté de la question, l'élève de l'autre. Il s'écarte pour « Qui suis-je ? », car il donnerait la réponse.
- **Des passants** font réviser ce qu'on a déjà vu : d'abord une question ratée, sinon une question d'une étape réussie, **toujours de la classe de l'élève**. Bonne réponse : 5 XP. Mauvaise : l'explication, et la question va à la fontaine des erreurs. Aucun cœur perdu. Chacun attend dix minutes avant d'en poser une autre.
- **Le jour et la nuit** suivent l'heure réelle, le soleil de France et la saison (neige, pétales, lucioles, feuilles). La nuit, les bâtiments réveillés éclairent la rue.
- **Les bruits** (pas, porte, voix, réveil, oiseaux) suivent le réglage du son de Réviser. Ils se taisent quand toute la classe joue ensemble.
- **Presque rien n'est enregistré** : l'éveil et l'histoire se déduisent des étapes faites. On garde seulement ce qui a déjà été entendu.

Pour voir la ville la nuit ou en hiver : ajouter `&heure=22&mois=12` après `?demo` dans l'adresse.

### Sur un téléphone

Seul l'affichage change : la carte, les déplacements et les révisions sont les mêmes partout.

- Les boutons restent toujours entiers à l'écran, même avec une encoche ou le téléphone couché. Le bouton A s'éclaircit quand il n'y a rien à ouvrir.
- Une étiquette ne passe jamais sous un bouton ni sous une autre : la moins utile s'efface, le temps de quelques pas.
- Le panneau devant lequel on se tient se lit en entier, au-dessus de la tête de l'élève.
- La place et la dernière rue ne sont plus coincées sous les boutons : la forêt et la haie continuent au-delà de la carte.
- Pendant une conversation, la vue remonte pour montrer ceux qui se parlent.

---

## 3 ter. La maison et la boutique

| Où | Ce qu'on y fait |
|---|---|
| **Ta maison**, sur la place | Deux pièces où l'on marche : la chambre et le cabinet de curiosités. Le compagnon suit, ou dort dans son panier |
| L'armoire | Mène à « Mon personnage » |
| Le bureau | Mène aux cartes à revoir et aux erreurs de la classe |
| **Décorer** | On pose, on glisse, on tourne, on range. Murs et sols changent aussi |
| Un souvenir | On le touche : ce qu'il rappelle, « Une question là-dessus », « Relire ce chapitre » |
| **La boutique**, l'étal rouge sur la place | Meubles, décors, tapis, murs, sols, tenues, chapeaux, objets, compagnons. Chaque meuble a une phrase d'histoire |

- **Les souvenirs** : un par chapitre (la couronne impériale pour Byzance et les Carolingiens, l'amphore pour la Méditerranée antique…). Il arrive quand le défi du chapitre est gagné. Un chapitre sans texte dans `ville-decors.js` donne un trophée.
- **Le musée** : les documents trouvés dans les coffres s'accrochent au mur.
- **Chaque classe chez elle** : dans la maison de 5e, on ne voit ni souvenir, ni document, ni question d'une classe supérieure. Ils restent gardés.
- **Prix** : de 10 à 80 ducats. Ce qui en rapporte : §3 quater. Les tenues gardent leur prix (30 à 80).
- **Pour essayer en professeur** : tous les souvenirs des chapitres ouverts sont disponibles, et la boutique a un bouton « + 500 ducats ».

## 3 quater. Les récompenses

Une seule monnaie, les ducats. Deux principes : **rien de gagné ne se perd**, et **la grosse récompense ne se donne qu'une fois**.

| Ce que fait l'élève | Ducats |
|---|---|
| Réussir une étape, la première fois | 8 à 21 (un défi : 30 à 40 ; le passage : 10 à 16) |
| La refaire avec une étoile de plus | Seulement la différence, plus la part ci-dessous |
| La revoir **un autre jour** | 6 |
| La rejouer **le même jour** | 3 |
| Corriger une ancienne erreur | 3 |
| Une quête, un coffre, un badge | 10 à 20, 15, 20 |

| Si l'élève manque un jour, ou trois semaines | |
|---|---|
| **La flamme** | Elle compte tous les jours de révision, même espacés. Elle ne redescend jamais |
| **Les quêtes** | Une quête commencée garde son avancée. De nouvelles arrivent le jour où il revient |
| **Le plan du contrôle** | Une séance manquée est « à rattraper », jusqu'à la veille |
| **Ducats, étoiles, badges, souvenirs, bâtiments réveillés** | Rien ne bouge |

- **Le panneau « Mes quêtes »** réunit les quêtes, les jours de révision, les badges, les souvenirs, les étapes de la ville et la règle des ducats. Les mêmes règles s'affichent à la boutique.
- **Ce qu'on ne fait pas** : ni classement, ni cadeau de connexion, ni récompense limitée dans le temps, ni message pour faire revenir.

---

## 3 quinquies. Trois villes, une ambiance chacune

Le plan, les rues, les panneaux, les personnages et le trait des dessins sont les mêmes partout. Seul le décor change.

| | 5e · bourg médiéval | 2de · Méditerranée et Europe moderne | 1re · grande ville, du XIXᵉ siècle à aujourd'hui |
|---|---|---|---|
| **Sol** | Herbe vive, terre battue | Herbe sèche, dalles claires | Herbe sombre, petits pavés gris |
| **Arbres** | Chênes et sapins | Oliviers, pins, cyprès, lavande | Platanes, marronniers, buis taillé |
| **Rues** | Torches, charrettes de foin, tonneaux, bannières | Lanternes de pierre, colonne et amphore, sphère armillaire, buste | Réverbères, colonnes d'affiches, kiosques à journaux, horloges de rue |
| **Maison de l'élève** | À colombages | Tuiles, volets bleus, treille | Brique et toit de zinc |

**Les bâtiments des chapitres écrits** viennent du `monument` de leur fiche, dans `cours.js`. **Ceux des chapitres à venir** sont une proposition, à corriger dans `A_VENIR` (`ville-ambiances.js`) :

| Classe | Histoire | Géographie |
|---|---|---|
| **5e** | (tous les chapitres ont leur fiche) | Énergie et eau : un barrage · Alimentation : une ferme · Changement global : des maisons sur pilotis · Risques industriels : un site industriel |
| **2de** | Lumières et sciences : un observatoire · Société d'ordres : le moulin du seigneur | Démographie : la ville dense · Développement et inégalités : la ville contrastée · Population française : un quartier d'immeubles et de pavillons · Migrations : un aéroport · Tourisme : une station balnéaire · Transports en France : une gare · Afrique australe : une mine |
| **1re** | Industrialisation : une usine · Nouveaux États : la porte de Brandebourg · Projet républicain : une école · Société jusqu'en 1914 : la tour Eiffel · Métropole et colonies : un vapeur · 1914-1918 : un abri de tranchée, une usine d'armement, un monument aux morts | Espaces de production : un site industriel · Littoralisation : un port de commerce · Systèmes productifs français : un hall d'avions · Espaces ruraux : une ferme, des éoliennes, un village · Chine : Shanghai |

- **Ajouter un chapitre** ne demande aucun dessin : sans monument, il reçoit une maison du pays (en pierre en 5e, ocre en 2de, un immeuble en 1re). Pour lui en donner un, écrire dans sa fiche `monument: { type: "usine", nom: "Une filature du Nord" }`.
- **Dessins originaux**, faits dans le code : ni image à charger, ni crédit SpriteCook. Aucun élément repris d'un jeu.
- **L'Antiquité** est en 2de (chapitre 1) : le programme d'histoire de 5e commence au VIᵉ siècle.

---

## 3 sexies. Une salle par chapitre

Quand l'élève franchit une porte, le décor derrière les questions (et derrière le panneau du cours) est une salle de l'époque ou de l'espace étudié. **Première proposition, à corriger par Loann.** La salle reste un décor : sous un voile sombre, derrière la question, jamais dessus.

| Classe | Chapitre | Salle | Ce qui la fait reconnaître |
|---|---|---|---|
| **5e** | Histoire 1 | Palais à Constantinople | Mosaïque dorée, colonnes, rideaux pourpres, la mer |
| | Histoire 2 | Bibliothèque de savants à Bagdad | Livres posés à plat, rouleaux, astrolabe, tapis |
| | Histoire 3 | Grande salle d'un château | Cheminée, écus, fenêtres étroites, table à tréteaux |
| | Histoire 4 | Boutique d'un drapier | Étoffes, balance, volets sur la rue |
| | Histoire 5 | Nef d'une cathédrale, jour de sacre | Vitraux, fleurs de lys, siège royal |
| | Histoire 6 | Cabine de capitaine | Carte marine, fenêtres sur la mer, sablier |
| | Histoire 7 | Atelier d'artiste à Florence | Chevalet, maquette de coupole, pigments |
| | Histoire 8 | Salle du château de Chambord | Grande cheminée, plafond à caissons, lys |
| | Géographie 1 et 2 | Maison de quartier d'aujourd'hui | Planisphère, graphique, la ville dense ou contrastée |
| **2de** | Introduction | La tour du temps | Grand cadran, engrenages, archives en quatre couleurs |
| | Histoire 1 | Portique à Athènes | Colonnes doriques, amphores, rouleaux |
| | Histoire 2 | Comptoir de marchands à Venise | Ballots, épices, balance, carte de la Méditerranée |
| | Histoire 3 | Cabine de capitaine (la même qu'en 5e) | |
| | Histoire 4 | Atelier d'un imprimeur | Presse, casses de caractères, feuilles qui sèchent |
| | Histoire 5 | Galerie de Versailles | Miroirs, lustres, parquet |
| | Histoire 6 | Chambre des communes à Londres | Bancs verts, fauteuil du président, masse |
| | Géographie, milieux | Station scientifique en Amazonie | Forêt, microscope, carte du bassin |
| | Géographie, France | Maison d'un parc national | Montagne, relief en maquette, jumelles |
| **1re** | Histoire 1 | Assemblée de la Révolution | Tribune, gradins, drapeaux, deux tables de texte |
| | Histoire 2 | Salon du congrès de Vienne | Carte de l'Europe, tapis vert, lustres |
| | Histoire 3 | Bureau de vote en 1848 | Urne, registre, buste, trois couleurs |
| | Géographie, métropoles et La Défense | Bureau d'urbanistes dans une tour | Gratte-ciel ou Grande Arche, maquette de ville |

- **Changer la salle d'un chapitre** : une ligne dans `CHAPITRES` (`ville-salles.js`). Une même salle peut servir à plusieurs chapitres.
- **Ajouter un chapitre** ne demande rien : il reçoit la salle de sa classe (5e : la salle d'étude du Moyen Âge, ou la maison de quartier en géographie ; 2de : le cabinet d'un savant des Lumières ; 1re : une salle de lecture du XIXᵉ siècle ; géographie au lycée : le bureau d'urbanistes).
- **Lisibilité** : le nom du bâtiment et de l'étape, seuls textes posés sur le décor, gardent un contraste d'au moins 4,5 dans toutes les salles et à toutes les tailles essayées.
- **Vitesse** : aucune image à charger. La salle se dessine une seule fois, après l'affichage de la question.
- **Respect** : la bibliothèque de Bagdad montre le savoir, sans mise en scène religieuse ; ni Mahomet ni ses compagnons ne sont représentés. Les villes d'aujourd'hui sont montrées sans misérabilisme.
- **Téléphone tenu droit** : chaque salle a une version en hauteur.

---

## 3 septies. L'histoire de l'année

La mémoire de la ville s'est effacée. Un grand livre a perdu ses pages, une par quartier. En révisant, l'élève les fait revenir, et découvre qui les effaçait.

| | 5e | 2de | 1re |
|---|---|---|---|
| **Le livre** | Un manuscrit, sur un lutrin | Un livre, sous la presse | Un journal, en pile |
| **Le guide** (imaginaire) | Le copiste | L'apprentie imprimeuse | La crieuse de journaux |
| **L'enquête** | Qui efface l'encre ? | Pourquoi les pages sortent-elles blanches ? | Qui efface les unes ? |
| **La réponse** | L'oubli : relire, c'est retenir | Une seule voix y parlait : il faut plusieurs témoins | Personne : on avait cessé de le lire |

| Ce que fait l'élève | Ce que raconte la ville |
|---|---|
| Il arrive pour la première fois | Trois écrans : le guide, puis Hérodote. « Passer » ferme tout |
| Il finit un chapitre | Une phrase du cours s'écrit dans le livre, avec une anecdote de l'hôte |
| Il avance dans un quartier | Les lampes éclairent mieux, un habitant revient |
| Il finit un quartier | Fanions, fleurs, oiseaux, deux habitants ; « ! » au-dessus du guide : la page, et un indice |
| Il finit tout ce qui est ouvert, en juin ou en juillet | La fin de l'histoire |

- **Pour l'ignorer** : ne pas parler au guide, « Passer », ou « Couper l'histoire » en bas du livre. Rien ne s'ouvre tout seul, sauf la première visite.
- **L'ordre des chapitres est libre** : les indices suivent l'ordre dans lequel l'élève termine les quartiers.
- **Un chapitre fermé ou pas encore écrit** laisse la page incomplète : « à venir dans l'année ».
- **À plusieurs**, le guide n'appelle personne et les habitants ne sont pas dans les rues.
- **Pour tout relire** : ouvrir le livre en professeur, puis « Professeur : tout lire ».
- **Pour corriger une phrase** : `ville-recit.js`. Pas plus de 150 signes, pas plus de trois écrans à la suite.
- **Quand une nouvelle fiche de cours est écrite** : ajouter sa phrase dans `VILLE_TRACES`. Sans elle, le livre écrit le titre du chapitre.

Pour voir la fin sans attendre : `?demo&mois=6` dans l'adresse, avec les chapitres ouverts terminés.

Sources d'Hérodote : *Histoires*, I, prologue, et VII, 152, traduction de Larcher (1850) ; « historia », enquête, en grec (TLFi).

---

## 4. Pour essayer

- Dans Réviser : `rituels/reviser.html?demo#/ville/5e` (ou `2nde`, `1ere`). En mode professeur, l'entrée « La ville de l'année » apparaît aussi sur l'accueil de la classe.
- La maison : `rituels/reviser.html?demo#/maison/5e` ; la boutique : `rituels/reviser.html?demo#/boutique/5e`.
- Pour un élève, pendant l'essai : `rituels/reviser.html?ville#/ville/5e`.
- Pour voir le chevalier : choisir la « Cotte de chevalier » et le casque dans le vestiaire.

---

## 5. Jouer ensemble

L'idée du frère de Loann (24 décembre) : que les élèves se voient dans la ville. On construit un véritable univers, toujours autour des cours d'histoire-géographie.

**La ville de la classe (étape 8 de la charte, 26 décembre).** Elle passe par la base Firebase de Loann, celle du jeu en direct : pas de serveur à payer, pas de compte.

| | Le professeur | L'élève |
|---|---|---|
| Ouvrir, entrer | Dans la ville : « Jouer ensemble », « Ma classe ». Un code et un QR code s'affichent | Il scanne, ou tape le code dans « La ville de ma classe », sur l'accueil de sa classe |
| Le nom | « Le professeur » | Tiré au sort (« Renard agile ») ; il peut en tirer un autre. Rien à écrire |
| Pendant | Il ferme les entrées, retire un élève | Il voit les autres marcher, leur nom, combien révisent derrière chaque porte. Quatre réactions, aucun message |
| Les étoiles | Celles de tous s'additionnent et rallument les bâtiments : deux par élève présent, entre 4 et 40 | Il garde les siennes, comme en jouant seul. Ni monnaie ni score en plus |
| La fin | « Terminer la séance » efface tout de la base. S'il part, la ville s'arrête en un quart d'heure | Sa progression reste sur son appareil |

**La ville de l'année (27 décembre).** La même ville, ouverte sans le professeur : les élèves y reviennent quand ils veulent, aux heures choisies (7 h à 21 h, ou d'autres). Espace professeur, « Villes de l'année » (`#/villes`).

| | Le professeur | L'élève |
|---|---|---|
| Au départ | Il crée une ville par classe, puis imprime son QR code : une affiche, une étiquette par élève pour les cahiers (36 par feuille), une feuille « qui a quel nom ? » à remplir à la main | Il scanne une seule fois et reçoit un nom tiré au sort, le même toute l'année |
| Ensuite | Quand la classe est complète, il ferme les inscriptions | Il touche « La ville de ma classe ». Sur un autre appareil, il tape le code de sa carte |
| Un dérapage | Pause : l'élève sort aussitôt. Inscriptions fermées, il ne revient pas sous un autre nom | Il peut toujours réviser seul |
| Un appareil perdu | « Donner une carte » : même nom, l'ancienne carte ne marche plus | Il scanne sa nouvelle carte |
| Les étoiles | Elles s'additionnent toute l'année : deux par nom de la classe, entre 4 et 90, pour rallumer un bâtiment | Il garde les siennes |
| La fin | « Fermer pour de bon » efface tout. Sinon, la ville s'arrête au bout de onze mois | Sa progression reste sur son appareil |

**Plus aucun pseudo à écrire** (27 décembre, demande de Loann : « J'ai peur des conneries et des dérapages des élèves »). Dans la ville, le jeu en direct et L'Arène, les noms viennent d'une liste de 520. Si un élève bricole le sien, le tableau affiche un nom de la liste à la place. Entre collègues, le pseudo reste libre.

**Avant la première entrée : quatre points à cocher dans l'Espace professeur**, bloc « La ville de la classe ».
1. La base est branchée (déjà fait).
2. **La protection** : coller les nouvelles règles dans Firebase, puis choisir une clé. Le bouton met la base à l'épreuve : elle doit refuser une ouverture sans la clé et une écriture sans preuve.
3. **Les conditions d'utilisation** : l'établissement a validé la fiche ; les familles ont la page « Ce qu'il faut savoir » (`#/ville-regles`).
4. Les classes qui peuvent entrer, puis « Publier ». Avant cela, aucun élève n'entre, même avec un code. Décocher le point 3 referme toutes les classes.

**Ce que la base refuse, quoi que fasse un élève sur son appareil** : ouvrir une séance, la fermer, retirer quelqu'un, bouger ou renommer un autre, écrire un nom ou un message à lui, ajouter plus de trois étoiles à la fois. Ce qui reste possible : dire qu'on a réussi une étape sans l'avoir faite. C'est sans enjeu pour rallumer un bâtiment ; ces étoiles ne servent jamais à noter.

**Entre collègues.** Le même bouton, « Des collègues » : un lien à envoyer, toutes les étapes ouvertes (`?demo`), un pseudo libre.

**Mesuré** (les classes de Loann ont au moins 35 élèves) : 35 élèves qui scannent en même temps ont chacun leur nom et sont dans la ville en trois secondes ; 45 aussi. Environ 300 Mo par heure à 35, et 430 Mo à 45, s'ils marchent sans arrêt ; l'offre gratuite donne 10 Go par mois et cent appareils à la fois, toutes classes confondues. Donc **deux classes entières en même temps, pas trois** : l'élève de trop garde son nom, lit qu'il y a trop de monde et peut réviser seul ; ceux qui sont déjà là restent. Un onglet oublié rend sa place au bout de deux minutes. Une place est prévue pour 45 élèves au plus.

**Le serveur Railway** (`serveur/`, écrit le 24 décembre) n'est plus nécessaire. Il reste disponible : dès que `serveur-ville.js` porte une adresse, c'est lui qui sert.

| Étape | Ce qu'on voit | Comptes ? | Base |
|---|---|---|---|
| 1. La ville en direct | Le professeur lance une séance ; les élèves rejoignent avec le QR code et voient les personnages des autres. Objectif commun : la classe rallume chaque bâtiment en réussissant son rituel | Non : pseudo et personnage, rien n'est gardé | **Fait** : la base Firebase de Loann (ou le serveur Railway) |
| 2. La ville de l'année | Une ville par classe, qui dure : les bâtiments rallumés le restent. Pas encore de quêtes collectives | Non : un QR code par classe, un nom tiré au sort | **Fait** : la même base Firebase |
| 3. Les comptes | Chaque élève retrouve son personnage et sa maison sur tous ses appareils et visite ses camarades | Oui | Seulement avec l'accord de l'établissement |

**Trois points à régler avant d'aller loin :**
- **Les données d'élèves mineurs.** Des comptes, c'est stocker des données personnelles sur un serveur : il faut l'accord du chef d'établissement et l'avis du délégué à la protection des données de l'académie.
- **Le cadre.** Pas de messagerie libre ; seulement des réactions prévues à l'avance (« Bravo ! », « On y va ? »), des pseudos, une classe à la fois. Le professeur ouvre et ferme : une séance s'arrête sans lui ; la ville de l'année suit les heures qu'il a choisies, et il peut la mettre en pause ou mettre un élève en pause.
- **Les rôles.** Le frère de Loann prend la technique (connexion, base, synchronisation), Loann le contenu et la pédagogie. Réviser continue à marcher sans connexion pour l'élève qui révise seul.

---

## 6. La suite

| Ordre | Étape | Coût | État |
|---|---|---|---|
| 0 | Fusionner la demande n° 51 | 0 | Fait |
| 1 | Faire valider la **nouvelle** fiche « sécurité et données » (elle prévoit l'ouverture sans le professeur), coller les nouvelles règles, puis essayer la ville avec une classe de 5e, sur le réseau de l'établissement | 0 | À faire (Loann) |
| 2 | Faire compter L'Arène dans les jours de révision et les quêtes (demande des 5es, voir `IDEES.md`) | 0 | À faire |
| 3 | Décider à partir de l'avis des élèves : on continue, ou la ville reste un bonus | — | Après l'étape 1 |
| C | Rendre la progression visible : bâtiments qui se réveillent (**fait**), souvenirs des chapitres dans la maison (**fait**), quartiers qui s'ouvrent | 0 | En partie fait |
| B | Passants, oiseaux, saisons, nuit (**fait**) ; monuments de 2de et de 1re, une ambiance par classe (**fait**, §3 quinquies) ; un intérieur par époque (**fait**, §3 sexies) | 0 | Fait |
| 4 | La ville de l'année, une par classe (§5) | 0 | **Fait**, à ouvrir après le point 1 |
| D | Une planche de sprites par tenue de Réviser, puis la façade et le toit de la maison (l'intérieur est **fait**, §3 ter) | 150 crédits et plus | Plus tard |
| 5 | Les comptes (§5, étape 3) | — | Seulement avec l'accord de l'établissement |

**Questions à poser aux élèves pendant l'essai**
1. La carte ou la ville : laquelle préfères-tu pour réviser ?
2. Est-ce que la ville te donne envie de revenir ?
3. Qu'est-ce qui t'a gêné (trajet trop long, panneaux, commandes) ?
4. As-tu parlé aux personnages ? Cite une chose que l'un d'eux t'a apprise.
5. La maison t'a-t-elle fait réviser davantage, ou y as-tu surtout passé du temps à décorer ?

---

## 7. Garde-fous

- La ville doit rester facultative. La carte de l'année et le bouton « Continuer » donnent toujours un accès direct aux révisions.
- Pas de dépense de crédits ni de gros chantier d'images (tenues, façades) avant l'avis des élèves.
- Aucun achat avec de l'argent réel, aucune offre limitée dans le temps, aucun tirage au sort. Un achat n'aide jamais à répondre.
- Ne jamais rendre la ville nécessaire pour accéder à un chapitre.
- Garder la liste des lieux, pour arriver directement devant une porte sans marcher.
- Pas de données personnelles d'élèves sans l'accord de l'établissement, et pas de messagerie libre entre élèves.
- Réviser doit continuer à marcher sans connexion.

---

## 8. À savoir pour reprendre le code

- Le détail est dans `VILLE-TECHNIQUE.md` ; l'essentiel ci-dessous.
- Le moteur ne connaît ni les cours ni la sauvegarde. L'hôte lui donne les quartiers et les lieux, déjà décrits (textes, états), et reçoit `surEntrer(lieu)`. L'en-tête de `ville.js` décrit cette interface.
- `window.__ville` donne des points d'appui pour les essais automatiques : `points`, `poser`, `aller`, `enChemin`, `proche`, `plan`.
- Le sol suit l'ordre « dual grid » de SpriteCook : chaque tuile dessinée regarde les quatre cases qui l'entourent, décalée d'une demi-tuile (tableau `PIECE`).
- Chaque changement de `ville.js`, `ville-batiments.js`, `ville-ambiances.js`, `ville-salles.js`, `ville-perso.js`, `ville-habitants.js`, `ville-maison.js`, `ville-decors.js`, `ville-base.js` ou `reviser.html` demande d'augmenter la version de cache dans `sw.js`.
- Pour générer de nouvelles images, l'environnement doit autoriser `api.spritecook.ai`. Partir des planches existantes comme références de style : leurs identifiants sont dans `ville/spritecook-assets.json`.
- Le personnage a été réduit de moitié avec la « couleur majoritaire » de chaque bloc de 2 × 2 pixels, ce qui garde le contour. La réduction au plus proche abîme le dessin.

---

## 9. Historique

| Date | Étape |
|---|---|
| 1er décembre 2026 | Première maquette de la ville, dessinée dans le code (demande n° 50) |
| 2 décembre 2026 | Images SpriteCook : bâtiments, décor, sol, chevalier, intérieur. Essai d'entrée dans un bâtiment avec les questions du rituel |
| 2 décembre 2026 | Étape A : la ville entre dans Réviser, quartiers du plan de l'année, panneaux, outils dans les bâtiments (demande n° 51) |
| 10 décembre 2026 | Décision : pas de gros chantier avant l'avis des élèves |
| 24 décembre 2026 | Le projet est mis par écrit ; la demande n° 51 est remise à jour avec la branche principale |
| 24 décembre 2026 | Nouvelle piste avec le frère de Loann : jouer ensemble dans la ville (§5). Note technique `VILLE-TECHNIQUE.md` |
| 24 décembre 2026 | La porte lance directement les questions du chapitre, dans le décor du bâtiment ; le panneau ouvre le cours ; commandes simplifiées |
| 24 décembre 2026 | La ville ensemble : le serveur (sans compte, rien n'est gardé), les autres élèves dans la ville, les bâtiments rallumés par la classe |
| 24 décembre 2026 | L'immersion : la ville endormie qui se réveille, les personnages du cours, les passants, le jour et la nuit, les saisons, les bruits (§3 bis) |
| 24 décembre 2026 | Correction signalée par Loann : les passants, la fontaine et la préparation du contrôle ne reprennent plus les questions ratées dans une autre classe |
| 25 décembre 2026 | La maison de l'élève et la boutique (§3 ter) : deux pièces à décorer, un souvenir par chapitre terminé, tout s'achète en ducats |
| 25 décembre 2026 | Une police plus lisible sur les panneaux, gardée dans le site : elle marche aussi sans connexion |
| 25 décembre 2026 | Étape 1 de la charte : le confort sur téléphone (boutons, panneaux, étiquettes, téléphone couché, encoche) |
| 25 décembre 2026 | Étape 2 de la charte : la typographie. Une police de lecture pour tout ce qui se lit, les lettres en pixels gardées pour les titres décoratifs, textes plus grands |
| 25 décembre 2026 | Étape 3 de la charte : questions sur documents. Le document reste affiché pendant la question et la correction, avec une loupe. Trois chapitres pilotes, relus par Loann |
| 25 décembre 2026 | Étape 4 de la charte : premier lot de documents et de questions pour les neuf autres chapitres ouverts, compétence affichée, correction qui explique l'erreur |
| 26 décembre 2026 | Étape 5 de la charte : les récompenses (§3 quater). Un jour manqué ne fait rien perdre, la récompense entière d'une étape ne se donne qu'une fois, tout se voit au même endroit |
| 26 décembre 2026 | Étape 6 de la charte : une ambiance par classe et un bâtiment reconnaissable par chapitre (§3 quinquies) |
| 26 décembre 2026 | Étape 7 de la charte : une salle par chapitre, à l'époque ou dans l'espace étudié (§3 sexies) |
| 26 décembre 2026 | Essai : la ville à plusieurs entre collègues, par la base Firebase, sans serveur (§5) |
| 26 décembre 2026 | Loann et des collègues se voient dans la ville. Leur remarque : les pseudos. Ils restent maintenant affichés, même dans une foule |
| 26 décembre 2026 | Étape 8 de la charte : la ville de la classe (§5). Règles de sécurité dans la base, noms tirés au sort, interrupteur après validation de l'établissement |
| 26 décembre 2026 | Étape 9 de la charte : l'histoire de l'année (§3 septies). Un livre à retrouver, un guide imaginaire par ville, des rues qui reprennent vie. Textes proposés, à relire par Loann |
| 27 décembre 2026 | La ville de l'année (§5) : une ville et un QR code par classe, ouverte sans le professeur aux heures choisies. Plus aucun pseudo à écrire, ni dans la ville, ni dans le jeu en direct, ni dans L'Arène |
