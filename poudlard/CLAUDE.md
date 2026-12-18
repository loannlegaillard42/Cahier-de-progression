# « Les Reliques des Fondateurs » — jeu de quêtes Poudlard (6e)

Carte 3D du domaine de Poudlard, 16 étapes (4 chapitres × 4 lieux), 4 héros (Capucine, Léo, Silas, Iris), sabliers des 4 maisons. Deux classes de 6e jouent en parallèle (une partie par classe, sauvegardée dans le navigateur).

## Trois versions, une seule source
Tout se modifie dans `source/`, puis on reconstruit :

```bash
cd poudlard/source
python3 build.py ../index.html <chemin>/fragments-du-temps.html
```

| Fichier produit | Rôle | Bibliothèques |
|---|---|---|
| `poudlard/index.html` | version en ligne | three.js par CDN (cdnjs / jsdelivr) |
| `<chemin>/fragments-du-temps.html` | fragment publié comme artifact | CDN |
| `poudlard/hors-ligne.html` | fichier unique, marche sans Internet | intégrées depuis `source/vendor/` |
| `poudlard/app/` (`index.html`, `sw.js`, `manifest.webmanifest`, `icones/`) | application installable (PWA) | intégrées ; le cache de `sw.js` change de nom à chaque version |

- **Artifact (version en ligne partagée)** : https://claude.ai/artifact/8DZkRVjHp3kE59tr9DznSJ. Le republier depuis le fragment, avec `url` = ce lien ; les capacités `db` et `downloads` sont conservées.
- **GitHub Pages** : `…github.io/Cahier-de-progression/poudlard/app/` ne marche que si Pages sert cette branche (réglage à faire par l'utilisateur : Settings › Pages) ou si la branche est fusionnée dans `main`. Aujourd'hui Pages sert `main`, donc l'adresse renvoie 404.

## Architecture (`source/`)
- JavaScript sans framework, **three.js r128** (objet global `THREE`), avec OrbitControls, Sky, Water et GLTFLoader, plus **canvas-confetti 1.9.4** (licence ISC) pour les confettis de `etincelles()` dans `ui.js` (`vendor/`).
- `build.py` assemble, dans cet ordre : `QUETES` (`quetes.json`), `IMAGES` (`images/*.webp` en data URI), `MODELES` (`modeles/*.glb` en base64), `data.js`, `scene/*.js` (concaténés par ordre de nom dans une seule IIFE `Scene3D`), `editeur.js`, `musique.js`, `ui.js`. Puis `body.html` et `style.css`.
- `scene/` :
  - `00-monde.js` : état partagé `S`, variables globales ;
  - `05-tex.js` : textures peintes au canvas ;
  - `10-init.js` : rendu, qualité (haute / moyenne / basse, allègement automatique), préférences `P`, `lineariser()` ;
  - `20-terrain.js` : terrain et lac ;
  - `30-materiaux.js` : matériaux `MAT`, `fusion()`, `lot()`, `ombres()` ;
  - `40-chateau.js` : le château ;
  - `50-domaine.js` : cabane, enclos, saule, hippogriffe procédural ;
  - `52-buck-glb.js` : Buck en modèle GLB ;
  - `60-vegetation.js` : arbres et végétation ;
  - `65-noel.js` : décor de Noël ;
  - `68-plateau.js` : essai de style plateau, **désactivé** ;
  - `70-chemin.js` : chemin, marqueurs, héros ;
  - `72-ambiance.js` : brume sur le lac, feuilles d'automne qui tombent (pas à Noël), poussière dorée autour des étapes (coupé en qualité basse et en style plateau) ;
  - `75-etat.js` : affichage de l'état de la partie ;
  - `80-gare.js` : la gare et le train ;
  - `82-lac.js` : le lac ;
  - `85-cinema.js` : scènes cinématiques ;
  - `90-boucle.js` : boucle d'animation et points d'accroche des tests (`__vue`, `__aller`, `__scene`, `__info`).
- `editeur.js` : mode éditeur des énigmes (Réglages › Modifier les énigmes). Les énigmes d'origine (`QUETES`) ne changent jamais ; `quete(n)` renvoie le remplacement du professeur s'il existe (`Enigmes.de`). Remplacements : un seul document pour toutes les classes (`jeu/enigmes` en ligne, sinon `localStorage` `reliques-v2-enigmes`), export/import en fichier `.json`. Entrée protégée par un code à 4 chiffres (empreinte stockée dans le document).
- `musique.js` : musique d'ambiance originale en WebAudio, sans fichier audio ni bibliothèque. 13 morceaux (grille d'accords + cellules rythmiques, mélodie tirée une fois pour toutes à partir du titre ; la Valse est écrite à la main). Playlist mélangée en boucle, orchestration différente à chaque tour (environ 28 min par tour). Bouton note dans le HUD (`fenetreMusique` dans `ui.js`), préférences `musique` et `volMusique` ; démarre au premier clic si elle était activée. `Musique.rendre(i, tour)` fait un rendu hors temps réel pour les aperçus.
- Robustesse (phase 1, déc. 2026) : sans three.js (CDN bloqué), `Scene3D` est un objet inerte (`ok: false`, `sansBiblio: true`) et le jeu passe en carte 2D ; `completer()` répare les parties incomplètes (points, maîtrise) ; au retour du réseau (`online`, retour au premier plan) `Store.reprise()` renvoie les écritures en échec et rebranche la sauvegarde en ligne ; `S.calme` (prefers-reduced-motion) fige l'orbite, les travellings et les petites animations décoratives ; `integrer.py` refuse d'écrire s'il manque des étapes et copie l'ancien `quetes.json` dans `source/copies-quetes/`.
- Couleurs : `lineariser(scene)` convertit les couleurs sRGB en linéaire, sauf les matériaux marqués `userData.lin = true`. Tout matériau créé après coup (chargement asynchrone) doit être déjà linéaire et marqué.
- Préférences, stockées dans `localStorage` sous `reliques-fondateurs-v1-prefs` :
  - `qualite`, `noel`, `muet`, `prep` ;
  - `style: "plateau"` pour l'essai de style plateau ;
  - `hippo: "procedural"` pour l'ancien hippogriffe en formes simples, `hippo: "nouveau"` pour l'hippogriffe de l'essai plateau.

### Buck (modèle GLB)
- Fichier : `source/modeles/buck_hippogriffe.glb`. Export trimesh : 129 pièces nommées, 16 couleurs, sans normales ni animations. Allégé avec meshoptimizer (`gltfpack -si 0.3 -kn -km -noq`) : environ 26 000 triangles au lieu de 86 000 (14/12/2026).
- `buckGLB(hippogriffe())` affiche d'abord l'ancien modèle (affichage provisoire, et secours si le chargement échoue), puis le remplace.
  - `S.buckEtat` vaut `formes`, `chargement`, `glb` ou `echec`.
- Le modèle est ramené à 2,6 de haut et regarde vers +X.
- Les pièces sont regroupées par nom : tête (mouvement de tête), poitrine (respiration), aile −1 / +1 (pivots à l'épaule), reste du corps.
- Les couleurs de l'export sont des valeurs sRGB : on les convertit en linéaire.
- Les ailes obéissent à `ailesHippo(angle, ouverture)` de `85-cinema.js` grâce à `userData.regler` ; la pose de repos correspond à (−0,9 ; 0,35).

## Tests (`poudlard/tests/`)
Chromium sans écran (Playwright déjà installé dans l'environnement cloud). Le banc de test `commun.js` sert le dossier `poudlard/` en local ; les captures vont dans `tests/captures/`, qui est ignoré par git.

```bash
cd poudlard/tests
bash tout.sh                                    # TOUT : syntaxe + tous les tests, verdict final (« rapide » : sans les tests longs)
node syntaxe.js                                 # syntaxe JavaScript des 3 versions générées et des tests
node t-sans-3d.js                               # CDN bloqué / pas de WebGL → carte 2D, sans plantage
node t-calme.js                                 # réglage système « réduire les animations » respecté par la 3D
node t-sauvegarde.js [hors-ligne.html|app/index.html]  # sauvegarde, restauration, fichier, code, coupure réseau simulée
node t-heros.js [page] [suffixe]                # gros plans des 4 héros (captures)
node t-flux-noel.js                             # parcours de Noël (7 vérifications)
node t-portraits.js                             # portraits et blasons
node t-editeur.js [hors-ligne.html|app/index.html]  # éditeur des énigmes (15 vérifications)
node t-buck.js index.html en-ligne              # Buck : version en ligne (SCENE=1 pour filmer l'envol)
node t-buck.js hors-ligne.html hors-ligne
node t-buck.js app/index.html pwa
node t-musique.js [hors-ligne.html]             # musique d'ambiance (12 vérifications)
node t-buck-echec.js                            # modèle abîmé → l'ancien hippogriffe reste
node t-confettis.js                             # confettis (canvas-confetti) : fin de chapitre et fin de partie
node t-scene.js moyenne hippogriffe 1,5,8,14    # captures d'une scène cinématique
python3 -I examen_glb.py modele.glb             # contenu d'un fichier .glb
```

Le seul message attendu dans la console est `Failed to load resource` : ce sont les polices Google, bloquées exprès par le banc de test.

## Décisions en attente (à reprendre avec l'utilisateur)
- **Style « plateau »** (inspiré de *For the King*) : prototype dans `68-plateau.js`, désactivé. Pour aller plus loin dans le réalisme, il faut de vrais modèles GLB ou des images SpriteCook.
- **GitHub Pages** : faire servir cette branche ou fusionner dans `main` (voir plus haut).
- **Buck** : allégé à 26 000 triangles (fait). Si les postes ralentissent encore, regarder le reste de la scène (environ 280 000 triangles).
