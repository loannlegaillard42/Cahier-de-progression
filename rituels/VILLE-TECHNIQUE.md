# La ville de l'année · note technique

Pour un développeur qui reprend la ville, notamment pour la rendre jouable à plusieurs. Ce fichier n'est pas servi aux élèves. Le projet lui-même (idée, décisions, étapes) est décrit dans `VILLE.md`.

---

## 1. Le cadre

- **Hébergement** : GitHub Pages, sur le dépôt `loannlegaillard42/Cahier-de-progression`. L'application des élèves est dans `rituels/`.
- **Aucune étape de compilation**, aucun serveur à nous, aucune dépendance installée. JavaScript « à l'ancienne » (`var`, `function`, pas de modules), dans des fichiers HTML autonomes. Bibliothèques recopiées dans `vendor/` : QR codes, React (pour l'application du professeur, `index.html` à la racine) et three.js (pour `rituels/passage-3d.html`).
- **Hors connexion** : `rituels/sw.js`. Les pages et les `.js`/`.json` passent d'abord par le réseau, les images d'abord par le cache. **Il faut augmenter `CACHE` (`reviser-vNN`) à chaque changement** de `reviser.html` ou de `ville.js`.
- **Tout est en français** : code, commentaires, messages de commit, demandes de fusion. Une demande de fusion par chantier. Loann fusionne lui-même.

| Fichier | Rôle |
|---|---|
| `rituels/reviser.html` | Réviser, l'application des élèves (environ 12 400 lignes) : boîte à outils, mode aventure, carte de l'année, ville, défi de classe, direct |
| `rituels/ville.js` | Le moteur de la ville (voir §4) |
| `rituels/ville-perso.js` | Le dessin des personnages et des compagnons, en pixels (`VillePerso`), à charger avant `ville.js` |
| `rituels/ville-batiments.js`, `rituels/ville-ambiances.js` | Les bâtiments dessinés par le code (`VilleBatiments`) et l'ambiance de chaque classe (`VilleAmbiances`), à charger avant `ville.js`, dans cet ordre |
| `rituels/ville-salles.js` | La salle de chaque chapitre, dessinée par le code (`VilleSalles`), à charger après `ville-batiments.js` |
| `rituels/ville-habitants.js` | Les textes des hôtes et des passants (`VILLE_HOTES`, `VILLE_PASSANTS`, `VILLE_PAROLES`) |
| `rituels/ville-recit.js` | L'histoire de l'année : `VILLE_RECIT[classe]`, `VILLE_TRACES[fiche]` (la phrase du livre), `VILLE_ANECDOTES`, `VILLE_HERODOTE` |
| `rituels/serveur-ville.js` | L'adresse du serveur de la ville ensemble |
| `rituels/ville-base.js` | La ville ensemble par la base Firebase du professeur (`VilleBase`), ses règles de sécurité (`VilleBase.REGLES`) et les noms proposés aux élèves (voir §6) |
| `serveur/` | Ce serveur (Node, pour Railway) |
| `rituels/ville.html` | La maquette de la ville, sans sauvegarde |
| `rituels/arene.html` | L'Arène : un tournoi de révision en classe, sur la même base en direct |
| `rituels/cours.js` | `CLASSES` (le plan de l'année de chaque classe) et `COURS` (une fiche par chapitre) |
| `rituels/questions.js` | `BANQUE` : les questions des rituels de début d'heure |
| `rituels/reperes.js`, `methode.js`, `cartes.js` | Repères fondamentaux, fiches et ateliers de méthode, fonds de carte |
| `rituels/activation.json` | Ce que le professeur a ouvert aux élèves (voir §2) |
| `rituels/ville/` | Les images de la ville (SpriteCook) et `spritecook-assets.json` |

---

## 2. Les données des cours

- **`CLASSES`** : pour chaque classe (`5e`, `2nde`, `1ere`), `annee` = la liste des thèmes `{ d, theme, chapitres: [{ num, titre, fiche }] }`. Un chapitre sans `fiche` n'a pas encore de contenu : la ville l'affiche « Bientôt ».
- **`COURS`** : une fiche par chapitre, repérée par `id` (`5e-h1-c2`). Champs utiles à la ville : `n` (classe), `d` (`histoire`/`geo`), `num`, `titre`, `theme`, `rituel` (le thème de ses questions dans `BANQUE`), `monument: { type, nom }`, `notions`, `reperes`, `personnages`, `parties`.
- **`questionsDoc`** (dans une fiche ou un point de passage) : les questions posées sur un document, décrites en tête de `cours.js`. `poolDocuments` les transforme en questions ordinaires qui portent en plus `surDoc` (l'id du document) et `docu` (le document trouvé par `trouverDocument`) ; `composerDocuments` en met environ 40 % dans une étape. `poserDocument` affiche le panneau, `ajusterPlace` le réduit s'il manque de place, `loupe` l'agrandit. Le découpage des étapes ignore ces questions : les clés de sauvegarde ne bougent pas. `arene.html` et `passage-3d.html` ne lisent que `questions`, donc jamais une question sans son document.
- **Compétence et raison de l'erreur** : `s` (`observer`, `prelever`, `interpreter`) devient l'étiquette posée par `afficherSavoir` ; une mauvaise réponse écrite `["réponse", "pourquoi ce n'est pas ça"]` remplit `q.pourquoi`, que `raisonErreur` affiche dans la fiche de correction. Les deux sont facultatifs : une question d'avant marche sans eux.
- **Écran très bas** (téléphone couché) : `ajusterPlace` raccourcit d'abord la légende, puis l'explication ; s'il manque encore de la place, la fiche de correction se fait défiler (`court`, `defile`) et « Continuer » reste en vue.
- **Sans toucher au chemin** : un document, un croquis ou une frise de chapitre qui n'est cité dans aucune `partie`, et un graphique marqué `aPart: true`, n'ajoutent pas d'étape. Avant de publier, comparer les clés du chemin de tous les chapitres avec la version en ligne : une clé qui change, c'est une étape à refaire pour l'élève.
- **Corriger une question déjà en ligne** : une question ratée est gardée en entier sur l'appareil de l'élève (`av.erreurs`). Ajouter le texte faux à `TEXTES_CORRIGES` (`reviser.html`), sinon l'ancienne version revient.
- **`BANQUE`** : `{ n, d, t, k, q, r }`. On rattache une question à un chapitre par `q.n === ch.n && q.t === ch.rituel`.
- **`activation.json`** : `visibles` (les fiches ouvertes aux élèves), `aventure` (les classes où le mode aventure est ouvert), `parties`, `ville` (la ville de la classe, voir §5). Le professeur le publie depuis l'Espace professeur de Réviser, par l'API GitHub, avec un jeton personnel gardé sur son seul appareil (`reviser-prof-v1`).

---

## 3. Réviser : adresses et sauvegarde

**Les adresses** (`routeActuelle()` puis `rendre()`, à chaque `hashchange`) :

| Adresse | Écran |
|---|---|
| `#/niveau/<classe>` | Accueil d'une classe |
| `#/c/<chapitre>[/<outil>]` | Un chapitre et ses outils (`OUTILS` : essentiel, cartes, quiz, frise, rituel…) |
| `#/aventure/<chapitre>[/jeu/<i>]` | La route d'un chapitre ; `jeu/<i>` lance l'étape `i` |
| `#/monde/<classe>` | La carte de l'année |
| `#/aventure/<chapitre>/porte` | Ce qu'il y a derrière la porte maintenant : redirige vers la bonne étape (`vuePorte`) |
| `#/ville/<classe>[/<chapitre>[/<outil>]]` | La ville (essai : professeur, `?demo` ou `?ville`) ; avec un chapitre, elle s'ouvre sur son cours |
| `#/maison/<classe>`, `#/boutique/<classe>` | La maison de l'élève et la boutique (mêmes conditions que la ville) |
| `#/ensemble[/<code>[/<hôte>[/classe]]]` | Entrer dans la ville à plusieurs : la classe (sans hôte, celui d'`activation.json`), ou des collègues (avec l'hôte) |
| `#/ville-regles` | Pour les élèves et les familles : les règles de la ville de la classe et ce qui passe par internet |
| `#/defi/<classe>`, `#/direct/<code>/<hôte>` | Défi de classe ; un élève qui rejoint une partie en direct |
| `#/sauvegarde/<code>` | Retrouver sa progression avec un code |

**La sauvegarde est sur l'appareil, sans compte ni serveur** (`localStorage`) :

| Clé | Contenu |
|---|---|
| `reviser-v1` (`prog`) | Progression des cartes : `cartes[id] = { b, t }`, avec `b` la boîte (0 à 5, revue après `[0,1,2,4,8,16]` jours, maîtrisée à 3) et `t` la date ; plus `quiz`, `point`, `carte`, `docs`, `niveau` |
| `reviser-aventure-v1` (`av`) | Le jeu : `perso` (peau, coiffure, cheveux, barbe, tenue, couleur, chapeau, objet, compagnon), `possede`, `xp`, `ducats`, `niveaux[clé] = { e, t }` (étoiles par étape), `coffres`, `badges`, `musee`, `erreurs` (chacune avec sa classe `n` : elle ne revient que dans cette classe, voir `erreursDues(n)`), `serie` (`n` : les jours de révision, additionnés, qui ne redescendent jamais ; `jour` : le dernier), `jour` (les quêtes : `date`, `quetes`, `compte`, `recues`), `coeurs`, `stats` (`serieMax` suit `serie.n`), `ici`, `villeVue` (la première visite a eu lieu), `recit` (`v[classe]` : ce qui a été entendu, `debut`, `fin` ou la clé d'un quartier ; `non` : l'histoire est coupée) |
| `reviser-aventure-v1`, `maison` | `a` { objet : nombre acheté }, `s` [chapitres dont on a le souvenir], `neufs` [souvenirs pas encore vus], `p` { pièce : { `m` mur, `s` sol, `o` [[objet, colonne, rangée, 1 si retourné]] } }. Un objet : son nom dans `MAISON_RAYONS`, `s:<chapitre>` ou `m:<chapitre>|<document>` |
| `reviser-serveur-v1` | La clé du professeur pour ouvrir la ville à la classe, et le dernier pseudo |
| `reviser-ensemble-v1` (dans `sessionStorage`) | La séance en cours : son code et le jeton de l'élève |
| `reviser-direct-v1` | L'adresse de la base en direct (voir §5) ; sur l'appareil du professeur, `cle` : l'empreinte de sa clé, et `sur` : la date de la dernière vérification |
| `reviser-ville-base-v1` | (appareil du professeur) Les séances ouvertes par Firebase et leur secret, pour les reprendre ou les effacer (voir §6) |
| `reviser-nom-v1` | Le nom tiré au sort sur cet appareil, repris dans la ville d'une séance, le jeu en direct et L'Arène |
| `reviser-carte-v1` | La carte de la ville de l'année : `{ carte (14 signes), nom, n, h }`. Elle passe avant `reviser-nom-v1` |
| `reviser-inscription-v1` | Une inscription envoyée dont la réponse n'est pas revenue : la suivante reprend la même place |
| `reviser-ville-classes-v1` | La copie de `ville` dans `activation.json` : `{ classes, hote, conditions }` |
| `reviser-ville-gains-v1` (dans `sessionStorage`) | Les étoiles de la classe pas encore comptées par la base |
| `reviser-ville-v1` (dans `sessionStorage`) | La classe, la place du personnage, `b` : le chapitre dont on a franchi la porte, `ev` : son éveil à ce moment-là |

Le **code de sauvegarde** (`A1…` compressé, ou `A0…`) contient le personnage, les possessions, les étoiles, les coffres, les ducats, les badges, les jours de révision et la maison (`h`, vérifiée par `nettoyerMaison` ; un ancien code sans `h` laisse la maison de l'appareil). Il sert à changer d'appareil sans compte.

**Les récompenses** (le pourquoi est dans `VILLE.md`, §3 quater) :
- `gainEtape(valeur, étoiles, ancien)` est la seule règle des ducats d'une étape : tout la première fois, puis les étoiles en plus et `GAIN_REVISION` (autre jour) ou `GAIN_REJOUER` (même jour). Le défi, le passage et les séances de contrôle y passent aussi.
- `reglesDucats()` écrit ces règles pour l'élève, au panneau des quêtes et à la boutique : changer un gain, c'est aussi changer cette liste.
- `retrouverJours()`, au chargement, rend à une ancienne sauvegarde le plus grand nombre de jours qu'elle contient. Aucun champ nouveau : l'ancienne version relit les nouvelles sauvegardes, et l'inverse.
- `journee()` garde les quêtes commencées ; `modalQuetes(ch)` est le panneau ; `seancesManquees(plan)` et `#/controle/<classe>/seance/<rang>` servent à rattraper une séance.

Fonctions du jeu que la ville réutilise : `modeleMonde(n)` (les lieux de l'année dans l'ordre du plan), `etatChapitre(ch)`, `chapitreDuMoment(m)`, `suiteChapitre(ch, e)`, `routeAventure(ch)`, `noeudFait`, `noeudOuvert`, `maitriseChapitre(ch)`, `vueCartes`, `OUTILS`.

---

## 4. La ville

**Partage des rôles.** `ville.js` ne connaît ni les cours ni la sauvegarde. L'hôte (Réviser) lui donne une ville déjà décrite et reçoit les entrées :

```
VilleMoteur.creer({
  racine, base: "ville/", bandeau, hautPx,
  ambiance: VilleAmbiances.pour(classe),
  quartiers: [{ nom, sur, d, panneau: { bulle },
                lieux: [{ id, monument, etat: "ouvert" | "ferme" | "chantier", ici, bulle, entrable, plaque: { sur, titre, bas, cls }, ref, eveil: 0 à 1, gens: [{ nom, perso, marque }] }],
                haltes: [{ apres, id, bulle, entrable, plaque, href }] }],
  place: { maison, gauche, droite, defi, gens, boutique: { …, image } },
  perso: { peau, cheveux, coiffure, barbe, tenue, chapeau, c, c2, compagnon, sprite },
  passants: [{ nom, perso, marque }], bruit(sorte), heure, mois, ouverture, retour,
  depart: { x, y } | { lieu: id },
  objectif: { lieu: id, texte },
  surEntrer(lieu), surPosition({ x, y })
})
→ { franchir(suite), interieur({ titre, sur, contenu, surFermer }), dialogue({ nom, qui, portrait, pages, choix }), reveiller(lieu, de, vers), dire(qui, texte), marquer(qui, "!"), pos(), detruire(), … }
```

Dans `reviser.html` : `quartiersVille` et `placeVille` construisent cette description à partir de `modeleMonde`. `vueVille` crée la ville. Franchir une porte note le chapitre (`b`) et ouvre `…/porte` ; `vueNiveau` joue alors le niveau habituel, habillé en salle (`dansBatiment(ch)`, classe `.bat`), et ses sorties ramènent à la ville. Le moteur de questions n'est pas dupliqué. `interieurChapitre` affiche le cours, derrière le panneau (`lieu.cours`). `lienCarte` décide si les retours mènent à la ville ou à la carte.

**La carte** se construit à chaque ouverture, sans rien enregistrer :
- tuiles de 16 px ; une rue par quartier, tous les 10 rangs (`RUE0 = 9`, `PAS_RUE = 10`) ;
- une case de bâtiment fait 7 tuiles de large (`CASE`), et il y a 3 tuiles entre deux cases (`ECART`) ;
- les bâtiments sont dessinés au double (`GRAND = 2`) ; un bâtiment ne bloque que les tuiles que son dessin couvre ;
- grille `carte[y][x]` : `h` herbe, `d` pavé, `b` bâtiment, `T` obstacle, `m` lisière. Une grille `paves` à part garde le sol pavé sous les objets ;
- points d'intérêt (`POI`) : ce qu'on ouvre ou lit, avec la tuile où l'on se tient devant.

**L'ambiance et les bâtiments** (le pourquoi est dans `VILLE.md`, §3 quinquies) :
- `ville-batiments.js` (`VilleBatiments`), puis `ville-ambiances.js` (`VilleAmbiances`), sont chargés **avant** `ville.js`. Tout y est dessiné par le code, une seule fois par dessin, puis gardé dans un canevas ;
- **ajouter un bâtiment** : une ligne dans `DESSINS` de `ville-batiments.js` (`{ l, h, d: function (c, v) }`, la porte au milieu du bas). Le contour, le grain et le ton commun sont posés par `contourer`. Le nom de la ligne devient un `type` valable dans `cours.js` ; `"immeuble:2"` désigne la variante 2 ;
- **changer une ambiance** : `AMBIANCES` de `ville-ambiances.js`. Un `decor` remplace un dessin de `decor.png` au même endroit (`DECO` dans le moteur) ; les `curiosites` prennent la place d'un arbre sur deux au fond des rues ; `sol` recolore `sol.png` et y pose un motif de 16 px qui se raccorde ;
- **choisir le bâtiment d'un chapitre** : `VilleAmbiances.batiment(…)`, appelée par `quartiersVille` et par `ville.html`. Dans l'ordre : le `monument` de la fiche, `A_VENIR` (seulement sans fiche), une maison du pays ;
- un chapitre `chantier` est dessiné par `VilleBatiments.chantier` (l'échafaudage) ; un chapitre `ferme` reste estompé ;
- un dessin très haut dépasse sur la rue de derrière sans la barrer (`zone.y0` est borné). Les cases des rues et des portes ne dépendent jamais du dessin ;
- une position gardée peut tomber dans un nouveau mur : `creer` fait alors repartir l'élève de sa maison.

**Les salles** (`ville-salles.js`, le pourquoi est dans `VILLE.md`, §3 sexies) :
- `VilleSalles.pour(ch, debout)` rend `{ nom, image }` ; `image` est une adresse `data:` à donner à `background-image`. Une salle se dessine une fois, puis reste en mémoire (`faite(ch, debout)` dit si c'est déjà le cas) ;
- **choisir la salle d'un chapitre** : une ligne dans `CHAPITRES`, ou un champ `salle` dans la fiche, qui passe avant. Un nom inconnu ou absent retombe sur `PAR_DEFAUT` (classe et discipline) ;
- **ajouter une salle** : une ligne dans `SALLES` (matières du mur, du sol et du plafond, puis `fond`, `gauche`, `droite`, `devant`). L'en-tête du fichier décrit les matières, et les meubles prêts à poser suivent. `"bureau:defense"` est la salle `bureau` avec la variante `defense`. Le haut au milieu et les côtés se voient ; le milieu est caché par la question ;
- la version en hauteur (téléphone tenu droit) est tirée de la même description : rien à dessiner en plus ;
- dans `reviser.html`, `habillerSalle(ecran, ch)` habille les trois écrans « .av.bat » (question, plus de cœurs, porte) et le panneau du cours. Une salle nouvelle attend que la question soit affichée. Le voile est `.av.bat::before` : ne pas l'éclaircir sans mesurer à nouveau le contraste de `.jeu-lieu`.

**Le dessin** se fait dans un canevas, avec un agrandissement entier selon l'écran :
- le sol est dessiné une fois dans un canevas hors écran ;
- les objets qui se dressent sont triés par leur base, pour que le personnage passe derrière un arbre quand il est au-dessus de son pied ;
- les panneaux sont en HTML, au-dessus du canevas, et suivent la caméra ;
- **`ranger` donne sa place à chaque étiquette**, à chaque image : les boutons (`BOUTONS`) passent d'abord, puis le panneau devant soi (`et.pres`), les autres panneaux, les bulles, les noms. Une étiquette sans place reçoit la classe `cache`. Un nouveau bouton posé sur la ville doit être ajouté à `BOUTONS` ;
- `vue` calcule la caméra : elle peut dépasser la carte de la hauteur des boutons (`margeH`, `margeB`), et `lisiere` y prolonge la forêt et la haie ;
- la hauteur du bandeau est mesurée (`bandeau`), et donnée à la page par la variable `--vl-haut` ;
- deux polices, déclarées par la page hôte (`@font-face` dans `reviser.html` et `ville.html`) : `Panneaux` (pixels, titres courts seulement) et `Lecture` (tout le reste) ; les fichiers `ville/*.woff2` et leurs licences sont dans le site, et dans `BASE` de `sw.js` pour marcher hors connexion ;
- le sol suit l'ordre « dual grid » de SpriteCook (tableau `PIECE`) : chaque tuile dessinée regarde ses quatre cases voisines, avec un décalage d'une demi-tuile.

**L'immersion** (le pourquoi est dans `VILLE.md`, §3 bis) :
- **L'éveil** : `eveilDe(e)` le calcule à partir de `etatChapitre(ch)`. Le moteur retire les couleurs du bâtiment avec des modes de fusion (`terne`, treize niveaux gardés en mémoire), pas avec `ctx.filter`, que Safari ne connaît pas partout. Au retour d'un niveau, `vueVille` compare l'éveil à celui noté en entrant et appelle `reveiller`.
- **L'histoire** (`etatRecit`, `parlerGuide`, `ouvrirLivre`, `habitantsVille`) se calcule à chaque visite, à partir de `modeleMonde(n)`. Un quartier du récit est repéré par `<d> <numéro du thème>` (`histoire 1`, `0` pour l'introduction). `x.fini` : tous ses chapitres sont ouverts et finis ; `x.vie` (0 à 1) règle les lampes, les fanions, les oiseaux et les habitants. Elle n'écrit que dans `av.recit`.
- **Une page de dialogue** est une phrase, ou `{ t, nom, qui, portrait }` quand un autre prend la parole. `passer: "fermer"` : le bouton « Passer » ferme au lieu de mener aux choix.
- **Parler à quelqu'un** appelle `surEntrer({ parler: lui })` ; `parlerHote`, `parlerAccueil`, `parlerGuide` et `parlerPassant` répondent avec `ville.dialogue(…)`. La question d'un passant vient des mêmes réserves que les niveaux (`questionPassant`, `versPlateformes`).
- **La lumière** (`eclairer`) : un voile de nuit dans un petit canevas à part, percé par chaque lumière. L'heure vient de l'appareil, ou de `?heure=` et `?mois=` dans l'adresse.
- **Dans un bâtiment** : `sceneBatiment` place l'hôte et l'élève autour de la question (grand écran), ou leurs têtes au-dessus (téléphone).
- **Mouvement réduit** (`prefers-reduced-motion`) : ni particules, ni cercle, ni texte qui s'écrit.

**La maison et la boutique** (le pourquoi est dans `VILLE.md`, §3 ter) :
- `ville-maison.js` (`MaisonMoteur`) dessine et fait vivre une pièce de 12 × 8 cases ; comme `ville.js`, il ne connaît ni les cours ni la sauvegarde. Son en-tête décrit ce que l'hôte lui donne. `ville-decors.js` contient les données.
- Dans `reviser.html` : `vueMaison`, `vueBoutique`, `noterSouvenirs` (appelé à la fin d'un défi et en entrant en ville), `stockMaison` (ce que l'élève possède), `visibleMaison` (jamais une classe supérieure).
- Ce qui est à poser = ce qu'on possède moins ce qui est déjà posé. Rien n'est compté deux fois.
- Au chargement, un objet qui ne tient plus à sa place va juste à côté ; l'armoire et le bureau reviennent toujours.
- L'étal de la place est un canevas donné au moteur de la ville (`place.boutique.image`).
- `window.__maison` : `etat()`, `ecran(x, y)`, `decorer(rayon, objet)`, `passer(pièce)`, `fermerFiche()`.

**Les commandes** : clavier, clic (recherche de chemin case par case), manette tactile, bouton A, liste des lieux.

**Pour les essais automatiques**, `window.__ville` expose `points`, `poser(x, y)`, `aller(x, y)`, `enChemin()`, `proche()`, `dedans()`, `gens()`, `parler(nom)`, `eveil(id)`, `lumiere()`, `plan(eveille)` (toute la ville en image ; `true` : tous les bâtiments réveillés).

**Pour essayer** : `python3 -m http.server` à la racine du dépôt, puis ouvrir `/rituels/reviser.html?demo#/ville/5e` (ou `2nde`, `1ere`). Une partie `?demo` a toutes les étapes ouvertes et des cœurs illimités, mais il faut d'abord créer un personnage. Chromium et Playwright suffisent pour tout vérifier : entrée dans un bâtiment, rituel enregistré dans `reviser-v1`, retour devant la porte, tous les lieux atteignables.

---

## 5. Le jeu en direct qui existe déjà

C'est la base qu'utilisent le Défi de classe (mode « En direct ») et L'Arène. Le professeur l'a créée une fois et l'a branchée dans l'Espace professeur de Réviser.

- **Firebase Realtime Database**, sur le compte Google du professeur, hébergée en Belgique (`europe-west1`).
- **Ni bibliothèque Firebase, ni clé.** On écrit avec l'API REST (`PUT`, `PATCH`, `DELETE` sur `https://<hôte>/parties/<CODE>/….json`), et on écoute avec `EventSource` sur `…/parties/<CODE>.json` (évènements `put` et `patch`). Voir `canalDirect(hote, code)` dans `reviser.html`.
- **Une partie** a un code de 6 caractères (`codePartie()`), qu'on rejoint par QR code. Elle contient `/joueurs/<id>` (pseudo et personnage), `/q` (la question), `/rep/<id>` (les réponses) et `/res` (les résultats). Elle est effacée quand le professeur la ferme.
- **Un mode `local`** (`localStorage` et `BroadcastChannel`) permet d'essayer à plusieurs onglets d'un même navigateur, sans base.
- **Ce qui vient des téléphones est nettoyé** : `pseudoSur` (16 caractères, sans balises), `persoSur` (seulement des valeurs connues, puisque le personnage passe dans du SVG).
- **Les règles actuelles sont ouvertes** : quiconque connaît l'adresse de la base peut lire et écrire n'importe quelle partie (`parties/$code` avec `.read` et `.write` à `true`, code de 6 caractères). C'est acceptable pour un quiz éphémère, sans donnée personnelle. La ville a ses propres règles, strictes (§6).

---

## 6. Jouer ensemble : comment s'y prendre

Trois étapes, de la moins risquée à la plus engageante. Le détail des choix est dans `VILLE.md`.

**Étape 1 · La ville en direct, sans compte : faite.**
- **Le serveur** : `serveur/serveur.js` (Node, une seule dépendance, `ws`). Séances en mémoire, aucune base, aucun pseudo dans les journaux. Messages et réglages décrits dans `serveur/LISEZMOI.md`. Essais : `cd serveur && npm install && npm test`.
- **Son adresse** : `rituels/serveur-ville.js` (`SERVEUR_VILLE`). Vide, rien ne s'affiche de plus dans la ville.
- **Le client** : dans `reviser.html`, bloc « La ville ensemble ». `ens` garde la connexion d'un écran à l'autre ; `recevoirVille` traite les messages ; `connecterVille` gère l'entrée et les reconnexions ; `panneauEnsemble` est la fenêtre du professeur. L'élève arrive par `#/ensemble/<code>`.
- **Le moteur** : `autre`, `oter`, `reagir`, `allumer`, `classe` (voir l'en-tête de `ville.js`). Il ne connaît pas le réseau.
- **Pour essayer sur son ordinateur** : lancer le serveur (`CLE_PROF=une-cle-assez-longue ORIGINES=http://localhost:8000 npm start`) et le site (`python3 -m http.server 8000`), puis dans la console du navigateur : `localStorage.setItem("reviser-serveur-essai", "localhost:8080")`.
- **Une limite à connaître** : les étoiles envoyées viennent du navigateur de l'élève. C'est sans enjeu pour rallumer un bâtiment ; ce ne le serait pas pour noter.

**Par Firebase** (`ville-base.js`), quand `SERVEUR_VILLE` est vide et qu'une base est enregistrée sur l'appareil du professeur. Trois modes : `classe` et `collegues` pour une séance, `annee` pour la ville ouverte toute l'année (`ens.annee`).
- **Le principe** : `VilleBase.ouvrir(hote)` rend un objet qui se tient comme un `WebSocket` et parle la langue de `serveur/serveur.js`. Le reste de `reviser.html` ne voit presque pas la différence ; `entreCollegues(e)` adapte les textes.
- **Les données** : `villes/<CODE>`, avec une partie lisible (`v`) et une partie que personne ne peut lire (`s`). Le détail est dans l'en-tête du fichier.
- **Les règles** (`ecrireRegles()`, une seule source, affichée dans l'Espace professeur) :

| Ce qu'elles garantissent | Comment |
|---|---|
| Seul le professeur ouvre une séance | `s/cle` doit être égale à `/cle`, l'empreinte SHA-256 de sa phrase. Posée une fois, illisible. Oubliée : supprimer la ligne `cle` dans la console |
| Chacun n'écrit que sa fiche | Une place (`prof`, `e01` à `e45`) appartient à qui y dépose un secret (`s/k/<place>/c`). Chaque envoi porte une valeur nouvelle qui commence par ce secret (`m`) et l'heure (`t = now`) ; les autres règles vérifient que cette heure vient de changer |
| Pas de texte libre | Tous les champs sont bornés. En mode `classe`, le nom doit venir de `ANIMAUX` et `QUALITES` |
| Pas de fausses étoiles en masse | De 1 à 3 à la fois, 8 s entre deux gains, 99 au plus par élève et par chapitre |
| Pas de ville sans adulte | En mode `classe`, plus aucune écriture d'élève si `v/vu` a plus de 15 minutes. Toute séance s'arrête après 12 h. La ville de l'année fait exception, aux heures choisies |

- **Changer une règle ou une liste de noms** oblige à recoller les règles dans Firebase, et à le dire à Loann. Changer alors aussi le repère `regles-ville-2`, que `verifier()` lit pour reconnaître les anciennes règles.
- **Lire** : un seul flux (`EventSource`) sur `v`, une copie locale, et `comparer()` qui transforme les différences en messages. Tout ce qui arrive est encore vérifié et borné.
- **Écrire** : un seul envoi à la fois, qui emporte tout ce qui a changé. Les pas sont groupés, d'autant plus qu'on est nombreux. Ce sont des `POST` avec `x-http-method-override`, pour éviter la demande préalable du navigateur et partir même quand la page se ferme.
- **Les étoiles** : `VilleBase.gagner` les met en file (`reviser-ville-gains-v1`). `vise` est le total attendu dans la base : après une coupure, on sait si l'envoi était arrivé, et il ne compte pas deux fois.
- **Les départs** : pas de `onDisconnect` en REST. Un signe de vie toutes les 25 s ; sans nouvelles depuis 90 s, on n'est plus montré. L'au revoir est envoyé à part (`trace`), parce que le navigateur coupe le flux avant d'annoncer que la page se ferme.
- **L'effacement** : « Terminer » pose `v/fin`, puis efface la séance. Une séance oubliée est effacée à la visite suivante du professeur (20 minutes pour une classe, 12 heures entre collègues). `enCours()` permet de reprendre une séance après avoir fermé l'onglet.
- **L'ouverture aux élèves** : `activation.json` porte `ville: { classes, hote, conditions }`. Sans la classe dans cette liste, un élève n'entre pas.
- **La limite à connaître** : les étoiles viennent du navigateur de l'élève. Sans enjeu pour rallumer un bâtiment ; jamais pour noter. Et le jeu en direct (`parties`) garde ses règles ouvertes.
- **Pour essayer sans toucher à la vraie base** : l'émulateur de Firebase (`firebase emulators:start --only database`, avec `VilleBase.REGLES`), derrière un relais https au nom d'une fausse base (`essai.europe-west1.firebasedatabase.app`).

**Étape 2 · La ville de l'année** (faite le 27 décembre, dans `ville-base.js`), sans serveur et sans nom réel.
- **Adresses** : `#/ma-classe/<CODE>` (le QR code de la classe), `#/ma-carte/<14 signes>`, et pour le professeur `#/villes`, `#/villes/qr`, `#/villes/<CODE>`, `#/villes/<CODE>/qr`, `#/villes/<CODE>/<place>[/carte]`.
- **S'inscrire** (`VilleBase.inscrire`) : l'appareil choisit un nom libre et envoie d'un coup `s/i/<place>` (sa clé, illisible) et `v/pris/<place>`. La base refuse si le nom est pris, si `v/ins` est retiré ou si la ville est en pause.
- **La carte** : code de la ville (6), numéro (2), clé (6). Le secret de la place (`s/k/<place>/c`) doit être cette clé, et le nom doit être celui de `v/c/<place>`. Une carte refaite par le professeur va dans `coffre/<empreinte>/<CODE>/c/<place>` : elle passe avant celle de l'inscription, et l'ancienne s'arrête aussitôt.
- **Le coffre** ne se lit qu'avec l'empreinte de la clé du professeur : il retrouve ses villes sur tous ses appareils. S'il change de clé, il doit les recréer.
- **Les heures** : la base ne connaît que l'heure universelle ; la règle accepte les deux décalages de Paris (+1 h, +2 h), la page applique l'heure exacte.
- **Les limites** : 45 noms par ville, onze mois, 99 étoiles par élève et par chapitre. Page cachée depuis deux minutes : la connexion est rendue, puis reprise au retour (`endormirEns`).

**Étape 3 · Les comptes.** Chaque élève retrouve son personnage et sa maison sur tous ses appareils, et peut visiter ses camarades.
- Ce sont des données personnelles d'élèves mineurs, conservées sur un serveur. **Rien avant l'accord du chef d'établissement et l'avis du délégué à la protection des données de l'académie.**
- Pistes à étudier avec eux : des identifiants distribués par le professeur (sans adresse électronique), ou l'ENT de l'établissement.
- La progression synchronisée doit reprendre la sauvegarde existante (`reviser-v1`, `reviser-aventure-v1`) au lieu d'en créer une autre, et Réviser doit continuer à marcher sans connexion.

---

## 7. Ce qui ne se négocie pas

- **Une seule progression** : la sauvegarde de Réviser. Pas de second système de points ou d'étoiles.
- **Rien d'achetable qui aide à réussir.** Les ducats n'achètent que de l'apparence.
- **La ville reste facultative.** La carte de l'année et « Continuer » mènent toujours directement aux révisions.
- **Réviser marche sans connexion** pour l'élève qui révise seul.
- **Pas de données personnelles d'élèves** sans l'accord de l'établissement. Pas de messagerie libre entre élèves.
- **Les images sont originales.** On s'inspire de l'ambiance des RPG classiques sans reprendre leurs personnages, leurs images ni leurs musiques.
