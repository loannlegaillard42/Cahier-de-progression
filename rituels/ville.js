/* La ville de l'année : le moteur (la carte, le dessin, la marche, les commandes, les panneaux, la liste des lieux,
   l'intérieur des bâtiments). Il sert à Réviser (reviser.html, #/ville/<classe>) et à la maquette (ville.html).

   L'hôte décrit la ville, déjà prête à afficher ; le moteur ne connaît ni les cours, ni la sauvegarde :
     VilleMoteur.creer({
       racine: un élément plein écran, base: "ville/",
       ambiance: VilleAmbiances.pour(classe),                             // facultatif : le sol, les arbres, le mobilier et la maison de la classe
       quartiers: [{ nom, sur, d: "histoire" | "geo",                    // un quartier par thème du programme
                     panneau: { bulle },                                  // le panneau à l'entrée de la rue
                     lieux: [{ id, monument, etat: "ouvert" | "ferme" | "chantier", ici, bulle, entrable,
                               plaque: { sur, titre, bas, cls },
                               cours: { id, bulle, entrable } }],         // un bâtiment par chapitre ; cours : ce qu'ouvre son panneau
                     haltes: [{ apres, id, bulle, entrable, plaque }] }],  // un puits de révision après le lieu n° apres
       place: { maison, gauche, droite, defi, boutique: { …, image } },    // la place : la maison, le puits, la fontaine, le défi, l'étal (image : un canvas)
       perso: { peau, cheveux, c, c2, sprite }, depart: { x, y } | { lieu: id },
       objectif: { lieu: id, texte },                                     // un bouton qui mène droit au lieu, et l'ouvre
       surEntrer(lieu), surPosition({ x, y }), hautPx: la hauteur du bandeau de l'hôte (ou bandeau: l'élément lui-même, mesuré),
       // l'immersion, tout est facultatif :
       //   lieu.eveil : de 0 (le bâtiment dort, sans couleurs) à 1 (réveillé) ; lieu.gens : [{ nom, perso, marque }], ses hôtes
       //   place.gens : ceux de la place (deux au plus) ; passants : [{ nom, perso, marque, q }], ils se promènent dans les rues (q : le rang de leur quartier)
       //   quartier.vie : de 0 (la rue est déserte, ses lampes faibles) à 1 (fanions, fleurs, oiseaux) ; place.livre : { …, image }, le livre de l'année
       //   retour : on ressort d'un bâtiment, le quartier ne s'annonce pas ; ouverture : l'écran s'ouvre en cercle ; heure, mois : à la place de l'heure et du mois réels ; bruit(sorte) : "pas", "voix", "porte", "reveil", "oiseau", "grillon"
       //   parler à quelqu'un appelle surEntrer({ parler: lui }), et l'hôte répond avec dialogue(…)
       ensemble: { surBouge(x, y, dir), surReaction(k), reactions: [{ icone, texte }] }   // la ville partagée (voir plus bas)
     })
   À plusieurs, l'hôte annonce ce que font les autres : autre(id, { pseudo, perso, x, y, d, b, prof }), oter(id), reagir(id, k),
   allumer(lieu, oui) et classe(lieu, texte). Le moteur ne connaît pas le réseau.
   Il offre aussi dialogue({ nom, qui, portrait, pages, choix: [{ texte, action }] }), entrer(lieu), reveiller(lieu, de, vers).
   Une page est une phrase, ou { t, nom, qui, portrait } quand un autre prend la parole ; « Passer » mène aux choix, ou ferme (passer: "fermer").
   Les personnages sont dessinés par ville-perso.js, les bâtiments absents de batiments.png par ville-batiments.js : à charger avant.
   Images (ville/*.png) dessinées avec SpriteCook : voir ville/spritecook-assets.json. */
(function () {
"use strict";

// ---------- les images : [x, y, largeur, hauteur] dans chaque planche ----------
var BAT = {
  maison: [0, 0, 40, 44], basilique: [42, 0, 58, 52], mosquee: [102, 0, 56, 61], chateau: [160, 0, 46, 55],
  beffroi: [0, 63, 46, 60], cathedrale: [48, 63, 42, 62], caravelle: [92, 63, 48, 55], coupole: [142, 63, 46, 65],
  palais: [0, 130, 52, 62], villedense: [54, 130, 50, 60], contrastes: [106, 130, 45, 64], generique: [153, 130, 34, 56]
};
var DEC = {
  arbre: [0, 0, 51, 56], sapin: [53, 0, 38, 60], buisson: [93, 0, 27, 27],
  fontaine: [0, 62, 49, 41], panneau: [51, 62, 24, 33], lampadaire: [77, 62, 15, 51],
  fleurs: [0, 115, 27, 21], banc: [29, 115, 44, 29], puits: [75, 115, 38, 48]
};
var PCASE = { l: 18, h: 30 };                 // personnage.png : 3 rangées (face, profil droit, dos) × 3 images
var PIECE = [-1, 15, 8, 9, 0, 11, 14, 7, 13, 4, 1, 10, 3, 2, 5, 6];   // sol.png : l'ordre « dual grid » de SpriteCook
var TUILE = 16, GRAND = 2, CASE = 7, ECART = 3, RUE0 = 9, PAS_RUE = 10;
var MARCHE = 5.2, COURSE = 8.5;               // tuiles par seconde : à pied ; en courant (Maj, ou en route vers un lieu choisi)

var CSS = [
  ".vl-racine{position:absolute;inset:0;overflow:hidden;background:#10122B;color:#fff;font-family:Lecture,Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;--vl-t:48px;--vl-f:12px;--vl-l:150px}",
  ".vl-racine button{font:inherit;color:inherit;cursor:pointer}",
  ".vl-toile{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none}",
  ".vl-etiquettes{position:absolute;inset:0;pointer-events:none;overflow:hidden}",
  ".vl-etiquettes>div{position:absolute;left:0;top:0;will-change:transform;transition:opacity .12s}",
  // une étiquette que cacherait un bouton, ou une autre étiquette, s'efface tout entière (voir ranger)
  ".vl-etiquettes>.cache{opacity:0!important}",
  ".vl-etiquettes>.cache,.vl-etiquettes>.cache *{pointer-events:none!important}",
  ".vl-panneau.leve .vl-poteaux{visibility:hidden}",
  // de près, un panneau montre son titre en entier
  ".vl-panneau.pres{--vl-n:9}",
  ".vl-planche.cliquable,.vl-plaque.cliquable{pointer-events:auto;cursor:pointer}",
  // les marges de l'écran : au moins 12 px, et davantage quand le téléphone couché a une encoche
  ".vl-racine{--vl-g:max(12px,env(safe-area-inset-left));--vl-dr:max(12px,env(safe-area-inset-right));--vl-b:env(safe-area-inset-bottom)}",
  // l'objectif : un geste, et le personnage y va
  ".vl-objectif{position:absolute;left:var(--vl-g);top:calc(var(--vl-haut) + 10px);max-width:calc(100% - 150px);border:0;border-radius:12px;padding:8px 13px;background:#FFD34D;color:#1C1F4A;font-weight:800;font-size:15px;",
  "text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 0 #B88A00;z-index:2}",
  ".vl-racine button.vl-objectif{color:#1C1F4A}",
  ".vl-racine.a-objectif .vl-ou,.vl-racine.a-objectif .vl-annonce{top:calc(var(--vl-haut) + 54px)}",
  // le passage d'une porte
  ".vl-fondu{position:absolute;inset:0;background:#0B0A14;z-index:30;animation:vl-ferme .26s ease-in both}",
  "@keyframes vl-ferme{from{opacity:0}}",
  // les panneaux : planche de bois, deux poteaux ; le numéro en pixels, et ce qui se lit dans la police claire
  ".vl-panneau{display:flex;flex-direction:column;align-items:center}",
  ".vl-planche{text-wrap:balance;max-width:var(--vl-l);min-width:min-content;padding:4px 8px 5px;background:#EBD3A2;color:#3A2414;border:3px solid #6B4423;border-radius:5px;text-align:center;",
  "box-shadow:inset 0 -3px 0 rgba(107,68,35,.25),0 3px 0 rgba(0,0,0,.35);font:600 var(--vl-f)/1.22 Lecture,Inter,system-ui,sans-serif}",
  ".vl-planche small{display:block;font:600 1.16em/1.15 Panneaux,Inter,system-ui,sans-serif;letter-spacing:.02em}",
  ".vl-planche b{display:-webkit-box;-webkit-line-clamp:var(--vl-n,3);-webkit-box-orient:vertical;overflow:hidden;font-weight:700}",
  ".vl-planche em{display:block;font-style:normal;font-weight:700;margin-top:2px;color:#8A5A12}",
  ".vl-poteaux{position:relative;width:46%;height:calc(var(--vl-t)*.42);border:solid #5A3A1E;border-width:0 4px}",
  ".vl-poteaux::after{content:'';position:absolute;left:-4px;right:-4px;top:100%;height:var(--vl-p,0px);border:solid #5A3A1E;border-width:0 4px}",
  ".vl-panneau.quartier .vl-planche{max-width:calc(var(--vl-l)*1.45);font-size:calc(var(--vl-f)*1.06);border-top-width:7px;border-top-color:#9C3B2B}",
  // de près, sur un petit écran, il s'élargit : mieux vaut trois lignes longues que six courtes
  ".vl-panneau.pres .vl-planche{max-width:var(--vl-lp,var(--vl-l))}.vl-panneau.quartier.pres .vl-planche{max-width:calc(var(--vl-lp,calc(var(--vl-l)*1.32))*1.1)}",
  ".vl-panneau.quartier .vl-planche small{font-size:1.06em}",
  ".vl-panneau.quartier.geo .vl-planche{border-top-color:#22738F}",
  ".vl-panneau.fini .vl-planche{background:#F6E2A6;border-color:#9C6B12}",
  ".vl-panneau.fini .vl-planche em{color:#2E7D4F}",
  ".vl-panneau.ferme .vl-planche,.vl-panneau.chantier .vl-planche{background:#D9CDB6;color:#5A4A3A}",
  ".vl-panneau.ici .vl-planche{border-color:#F5B82E;box-shadow:0 0 0 3px rgba(245,184,46,.55),0 3px 0 rgba(0,0,0,.35)}",
  // sur un petit écran, un panneau loin du personnage ne montre que son numéro
  ".vl-panneau.loin .vl-planche b,.vl-panneau.loin .vl-planche em{display:none}",
  ".vl-panneau.loin .vl-planche{max-width:calc(var(--vl-t)*6.8)}",
  ".vl-plaque{padding:3px 8px;border-radius:999px;background:rgba(28,31,74,.88);color:#fff;font:700 var(--vl-f)/1.25 Lecture,Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.35)}",
  ".vl-plaque.du{background:#C2414C}.vl-plaque.neuf{background:#FFD34D;color:#1C1F4A}.vl-plaque.enseigne{background:#FFF3D0;color:#7A1F29}",
  // l'annonce du quartier, la position, la bulle, la liste
  ".vl-annonce{position:absolute;left:var(--vl-g);top:calc(var(--vl-haut) + 10px);max-width:min(460px,calc(100% - 24px));background:#EBD3A2;color:#3A2414;border:4px solid #6B4423;border-radius:8px;",
  "padding:8px 14px 10px;box-shadow:0 5px 0 rgba(0,0,0,.4);animation:vl-glisse 2.9s ease forwards;pointer-events:none;z-index:3}",
  ".vl-annonce small{display:block;font:600 17px/1.2 Panneaux,Inter,system-ui,sans-serif;margin-bottom:2px}",
  ".vl-annonce b{display:block;font-size:19px;line-height:1.22}",
  "@keyframes vl-glisse{0%{transform:translateX(-110%)}9%{transform:none}85%{transform:none;opacity:1}100%{transform:translateX(-110%);opacity:0}}",
  ".vl-ou{position:absolute;left:var(--vl-g);top:calc(var(--vl-haut) + 10px);max-width:calc(100% - 150px);background:rgba(20,23,63,.86);border-radius:12px;padding:6px 12px;font-weight:700;font-size:15px;",
  "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:2}",
  ".vl-ou small{font-size:14px;color:#B9B6D9;font-weight:700;margin-right:6px}",
  ".vl-lieux{position:absolute;right:var(--vl-dr);top:calc(var(--vl-haut) + 10px);border:0;background:rgba(20,23,63,.9);border-radius:12px;padding:7px 12px;font-weight:800;font-size:15px;box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:2}",
  ".vl-invite{position:absolute;left:50%;bottom:calc(126px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:#FFD34D;color:#1C1F4A;font-weight:800;padding:9px 18px;",
  "border-radius:999px;box-shadow:0 4px 0 #B88A00;font-size:17px;text-align:center;animation:vl-monte .18s ease-out;cursor:pointer;z-index:2}",
  ".vl-invite.gris{background:#E4DFD3;box-shadow:0 4px 0 #9C968B;cursor:default}",
  "@keyframes vl-monte{from{transform:translate(-50%,8px);opacity:0}}",
  ".vl-aide{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);color:#B9B6D9;font-weight:700;font-size:15px;background:rgba(20,23,63,.8);padding:6px 14px;border-radius:999px;white-space:nowrap;z-index:1}",
  ".vl-liste{position:absolute;inset:0;background:rgba(10,12,32,.92);z-index:10;overflow:auto;padding:18px;padding-top:calc(var(--vl-haut) + 12px)}",
  ".vl-liste .dedans{max-width:560px;margin:0 auto}",
  ".vl-liste h2{font-size:22px;margin:0 0 4px}",
  ".vl-liste p.sous{color:#B9B6D9;font-weight:600;margin:0 0 14px}",
  ".vl-liste h3{font-size:16px;line-height:1.3;color:#B9B6D9;margin:16px 0 6px}",
  ".vl-liste button.lieu{display:block;width:100%;text-align:left;border:2px solid #3E4384;background:#2A2E68;border-radius:14px;padding:10px 14px;margin:0 0 8px;font-weight:700;font-size:17px;line-height:1.35}",
  ".vl-liste button.lieu b{display:block;font-size:14.5px;color:#B9B6D9;font-weight:700}",
  ".vl-liste button.lieu em{display:block;font-style:normal;color:#FFD34D;font-size:15px;margin-top:2px}",
  ".vl-liste button.lieu.eteint{opacity:.8}",
  ".vl-liste .fermer{display:block;width:100%;border:0;border-radius:14px;padding:12px;font-weight:800;background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4;margin-top:10px}",
  // à plusieurs : les pseudos, les réactions, les élèves dans un bâtiment
  ".vl-nom{padding:1px 6px;border-radius:7px;background:rgba(20,23,63,.78);color:#fff;font:700 13px/1.35 Lecture,Inter,system-ui,sans-serif;white-space:nowrap}",
  ".vl-nom.gens{background:#F4F2FF;color:#1C1F4A;border-radius:7px}",
  ".vl-nom.prof{background:#FFD34D;color:#1C1F4A}",
  ".vl-nom.moi{background:#6C4CF1}",
  // un pseudo qui a dû s'écarter garde un trait jusqu'à son personnage
  ".vl-nom::after{content:'';position:absolute;left:calc(50% + var(--vl-fx,0px));top:100%;width:2px;margin-left:-1px;height:var(--vl-f,0px);background:rgba(20,23,63,.6)}",
  ".vl-nom.prof::after{background:#FFD34D}.vl-nom.moi::after{background:#6C4CF1}",
  ".vl-reaction{z-index:1;padding:3px 9px;border-radius:12px;background:#fff;color:#1C1F4A;font:800 14.5px/1.3 Lecture,Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.3)}",
  ".vl-dedans-nb{padding:2px 9px;border-radius:999px;background:#2E9E6A;color:#fff;font:800 14px/1.4 Lecture,Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.35)}",
  ".vl-planche u{display:block;text-decoration:none;font-weight:700;margin-top:1px;color:#22738F}",
  ".vl-panneau.loin .vl-planche u{display:none}",
  ".vl-panneau.allume .vl-planche{background:#FFE9A8;border-color:#D89A17}",
  ".vl-reagir{position:absolute;right:16px;bottom:16px;z-index:3;display:flex;flex-direction:column;align-items:flex-end;gap:8px}",
  ".vl-reagir>button{border:0;border-radius:14px;padding:9px 13px;background:rgba(20,23,63,.92);font-weight:800;font-size:15px;box-shadow:0 3px 0 rgba(0,0,0,.35)}",
  ".vl-reagir.ferme .choix{display:none}",
  "@media not all and (hover:hover) and (pointer:fine){.vl-reagir{right:20px;bottom:calc(136px + env(safe-area-inset-bottom))}.vl-racine.a-plusieurs .vl-invite{max-width:calc(100% - 140px);left:var(--vl-g);transform:none;animation:none}}",
  // la conversation
  ".vl-dial{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,calc(100% - 20px));z-index:12;display:flex;align-items:flex-end;gap:0;cursor:pointer;animation:vl-parle .22s ease-out}",
  "@keyframes vl-parle{from{opacity:0;transform:translate(-50%,18px)}}",
  ".vl-dial-port{flex:none;width:118px;margin:0 -10px -2px 0;position:relative;z-index:1;pointer-events:none}",
  ".vl-dial-port svg{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}",
  ".vl-dial-boite{flex:1;min-width:0;position:relative;background:#1C1F4A;border:4px solid #F4F2FF;border-radius:18px;padding:20px 20px 14px;box-shadow:0 7px 0 rgba(0,0,0,.4);min-height:128px;box-sizing:border-box;display:flex;flex-direction:column}",
  ".vl-dial-nom{position:absolute;left:14px;top:-19px;background:#FFD34D;color:#1C1F4A;border-radius:10px;padding:3px 13px;font:700 20.5px/1.3 Panneaux,Inter,system-ui,sans-serif;box-shadow:0 3px 0 #B88A00;max-width:calc(100% - 40px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".vl-dial-qui{display:block;font-size:14.5px;line-height:1.35;font-weight:600;color:#B9B6D9;margin-bottom:3px}",
  ".vl-dial-texte{margin:0;font-size:19px;line-height:1.5;font-weight:500;flex:1}",
  ".vl-dial-texte i{visibility:hidden;font-style:normal}",
  ".vl-dial.bien .vl-dial-boite{border-color:#58D39A}.vl-dial.mal .vl-dial-boite{border-color:#FF9A7A}",
  ".vl-dial-suite{align-self:flex-end;font-size:15px;font-weight:800;color:#FFD34D;animation:vl-saute .7s infinite alternate steps(2)}",
  "@keyframes vl-saute{to{transform:translateY(3px)}}",
  ".vl-dial-bas{display:flex;justify-content:space-between;align-items:flex-end;min-height:20px}.vl-dial-bas .vl-dial-suite{margin-left:auto}",
  ".vl-dial-passer{border:0;background:none;color:#CFCCEA!important;font-weight:700;font-size:16px;padding:12px 16px 10px 0;margin:-4px 0 -8px;text-decoration:underline;text-underline-offset:3px}",
  ".vl-dial-passer:focus-visible{outline:3px solid #FFD34D;outline-offset:-4px;border-radius:8px}",
  ".vl-dial-choix{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
  ".vl-dial-choix button{flex:1 1 170px;min-height:46px;border:0;border-radius:13px;padding:9px 14px;font-weight:800;font-size:17px;background:#343A7D;box-shadow:0 4px 0 #171A40;text-align:center}",
  ".vl-dial-choix button.principal{background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4}",
  ".vl-dial-choix button:focus-visible{outline:3px solid #FFD34D;outline-offset:2px}",
  ".vl-racine.parle .vl-invite,.vl-racine.parle .vl-aide,.vl-racine.parle .vl-a,.vl-racine.parle .vl-joy,.vl-racine.parle .vl-reagir,.vl-racine.parle .vl-annonce{display:none}",
  "@media (max-width:560px){.vl-dial-port{position:absolute;right:6px;bottom:calc(100% - 26px);width:92px;margin:0}.vl-dial-boite{padding:18px 15px 12px}.vl-dial-texte{font-size:18px}.vl-dial-nom{max-width:calc(100% - 125px)}.vl-dial-choix button{flex-basis:130px}}",
  // une porte : le regard se ferme et s'ouvre en cercle
  ".vl-iris{position:absolute;inset:0;z-index:30;overflow:hidden;pointer-events:none}",
  ".vl-iris i{position:absolute;width:260vmax;height:260vmax;margin:-130vmax 0 0 -130vmax;border-radius:50%;box-shadow:0 0 0 200vmax #0B0A14;animation:vl-iris-ferme .42s cubic-bezier(.5,0,.8,.4) both}",
  ".vl-iris.ouvre i{animation:vl-iris-ouvre .6s cubic-bezier(.2,.6,.4,1) both}",
  "@keyframes vl-iris-ferme{to{transform:scale(0)}}",
  "@keyframes vl-iris-ouvre{from{transform:scale(0)}}",
  // la manette tactile
  ".vl-joy{position:absolute;left:0;bottom:0;width:46%;height:42%;touch-action:none;z-index:3}",
  ".vl-joy i{position:absolute;opacity:0;transition:opacity .12s;width:104px;height:104px;border-radius:50%;border:3px solid rgba(255,255,255,.3);background:rgba(20,23,63,.4);transform:translate(-50%,-50%);pointer-events:none}",
  ".vl-joy.actif i{opacity:1}",
  ".vl-joy i::after{content:'';position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.75);transform:translate(var(--dx,0px),var(--dy,0px))}",
  ".vl-a{position:absolute;right:20px;bottom:calc(26px + env(safe-area-inset-bottom));width:92px;height:92px;border:0;border-radius:50%;background:#E2434F;box-shadow:0 6px 0 #A8242F;font-weight:800;font-size:17px;z-index:2}",
  ".vl-a:active{transform:translateY(3px);box-shadow:0 3px 0 #A8242F}",
  "@media (hover:hover) and (pointer:fine){.vl-joy,.vl-a{display:none}}",
  "@media (hover:none){.vl-aide{display:none}}",
  // l'intérieur d'un bâtiment
  ".vl-dedans{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:calc(64px + env(safe-area-inset-top)) var(--vl-dr) calc(16px + env(safe-area-inset-bottom)) var(--vl-g);",
  "background:#1A1410 center/cover no-repeat;image-rendering:pixelated;animation:vl-entre .45s ease-out}",
  ".vl-dedans::before{content:'';position:absolute;inset:0;background:linear-gradient(rgba(12,10,24,.1) 35%,rgba(12,10,24,.62));pointer-events:none}",
  ".vl-dedans>*{image-rendering:auto}",
  ".vl-dedans.sortie{animation:vl-sort .25s ease-in forwards}",
  "@keyframes vl-entre{from{opacity:0;transform:scale(1.08)}}",
  "@keyframes vl-sort{to{opacity:0}}",
  ".vl-dedans-titre{position:absolute;left:var(--vl-g);top:calc(12px + env(safe-area-inset-top));max-width:calc(100% - 130px);background:rgba(20,23,63,.92);border-radius:14px;padding:7px 14px;font-weight:800;font-size:16px;line-height:1.3;box-shadow:0 3px 0 rgba(0,0,0,.3)}",
  ".vl-dedans-titre small{display:block;font-size:14px;color:#B9B6D9}",
  ".vl-dedans-sortir{position:absolute;right:var(--vl-dr);top:calc(12px + env(safe-area-inset-top));min-height:42px;border:0;border-radius:12px;padding:9px 14px;font-weight:800;background:rgba(20,23,63,.92);box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:1}",
  ".vl-dedans-corps{position:relative;width:min(680px,100%);max-height:100%;display:flex;flex-direction:column}",
  ".vl-carte{background:#1C1F4A;border:4px solid #fff;border-radius:18px;padding:14px 18px 16px;box-shadow:0 8px 0 rgba(0,0,0,.4);overflow:auto;max-height:100%}",
  ".vl-carte small.sur{display:block;font-size:15px;font-weight:700;color:#FFD34D}",
  ".vl-carte h2{margin:4px 0 6px;font-size:22px;line-height:1.2}",
  ".vl-carte p{margin:4px 0 0;font-size:16px;line-height:1.45;color:#B9B6D9;font-weight:500}",
  ".vl-carte .rangee{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}",
  ".vl-bouton{flex:1 1 150px;min-height:48px;border:0;border-radius:14px;padding:11px 16px;font-weight:800;font-size:16px;background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4;color:#fff;text-align:center;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}",
  ".vl-bouton.gris{background:#2A2E68;box-shadow:0 4px 0 #141734}",
  ".vl-bouton.ok{background:#2E9E6A;box-shadow:0 4px 0 #1D6B47}",
  ".vl-bouton.ko{background:#C2414C;box-shadow:0 4px 0 #8A2731}",
  ".vl-bouton:active{transform:translateY(2px);box-shadow:none}",
  // au doigt : des boutons d'au moins 44 px ; le bouton A s'éclaircit tant qu'il n'y a rien à ouvrir
  "@media (hover:none){.vl-lieux,.vl-objectif{min-height:44px}.vl-racine:not(.a-ouvrir) .vl-a{opacity:.5}.vl-reagir>button{min-height:44px}.vl-racine.a-objectif .vl-ou,.vl-racine.a-objectif .vl-annonce{top:calc(var(--vl-haut) + 62px)}}",
  // un téléphone, debout ou couché : tout se serre en haut et en bas, la ville garde le milieu
  "@media (max-width:480px),(max-height:480px){.vl-ou{display:none}.vl-racine .vl-objectif,.vl-racine .vl-lieux{font-weight:800;font-size:15px;line-height:1.22}",
  ".vl-a{right:calc(var(--vl-dr) + 2px);bottom:calc(18px + var(--vl-b));width:72px;height:72px}",
  ".vl-invite{font-size:15.5px;line-height:1.28;padding:7px 14px;text-wrap:balance;bottom:calc(106px + var(--vl-b))}",
  ".vl-annonce{padding:5px 11px 7px;border-width:3px;box-shadow:0 4px 0 rgba(0,0,0,.4)}.vl-annonce small{font-size:16px}.vl-annonce b{font-size:16.5px}",
  ".vl-racine .vl-reagir{right:calc(var(--vl-dr) + 2px);bottom:calc(104px + var(--vl-b))}}",
  // debout : l'objectif tient sur deux lignes, à côté de « Les lieux »
  "@media (max-width:480px){.vl-racine .vl-objectif{max-width:calc(100% - 134px);padding:5px 11px;white-space:normal}",
  ".vl-objectif span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
  ".vl-racine.a-objectif .vl-annonce{top:calc(var(--vl-haut) + 62px)}}",
  // l'intérieur : le nom du lieu tient sur deux lignes, sans passer derrière la carte (son chapitre est écrit dessus)
  "@media (max-width:480px){.vl-dedans-titre{padding:4px 12px 5px;font-size:15.5px;line-height:1.22}.vl-dedans-titre small{display:none}.vl-dedans-titre span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}",
  // pendant une conversation sur un téléphone, on ne voit plus que ceux qui se parlent
  "@media (max-width:480px),(max-height:480px){.vl-racine.parle .vl-objectif,.vl-racine.parle .vl-lieux{visibility:hidden}.vl-dial-nom{font-size:18.5px}}",
  "@media (max-width:360px){.vl-dial-port{width:78px}.vl-dial-nom{font-size:17px;padding:3px 10px;max-width:calc(100% - 96px)}}",
  "@media (max-width:340px){.vl-lieux span{display:none}.vl-racine .vl-lieux{width:44px;padding:0;font-size:18px}.vl-racine .vl-objectif{max-width:calc(100% - 76px)}}",
  // couché : la phrase de la porte descend entre les deux pouces
  "@media (max-height:480px) and (min-width:481px){.vl-objectif,.vl-lieux,.vl-annonce{top:calc(var(--vl-haut) + 7px)}.vl-objectif{max-width:calc(100% - 290px)}",
  ".vl-racine.a-objectif .vl-annonce{top:calc(var(--vl-haut) + 58px)}.vl-annonce{max-width:300px}",
  ".vl-invite{bottom:calc(14px + var(--vl-b));max-width:calc(100% - 230px)}.vl-reagir{flex-flow:row wrap;justify-content:flex-end;max-width:310px}}",
  "@media (prefers-reduced-motion:reduce){.vl-dial,.vl-dial-suite,.vl-iris i{animation:none}.vl-iris{display:none}}",
  "@media (prefers-reduced-motion:reduce){.vl-annonce,.vl-dedans,.vl-invite,.vl-fondu{animation:none}}"
].join("\n");
function styles() {
  if (document.getElementById("vl-styles")) return;
  var s = document.createElement("style"); s.id = "vl-styles"; s.textContent = CSS;
  document.head.appendChild(s);
}
function el(t, a, enfants) {
  var n = document.createElement(t);
  Object.keys(a || {}).forEach(function (k) {
    var v = a[k];
    if (v === null || v === undefined) return;
    if (k === "text") n.textContent = v;
    else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  (enfants || []).forEach(function (e) { if (e) n.appendChild(typeof e === "string" ? document.createTextNode(e) : e); });
  return n;
}
// un bâtiment de ville-batiments.js ; « immeuble:2 » : la variante 2
function dessinBatiment(type) { var t = String(type || "").split(":"); return window.VilleBatiments ? window.VilleBatiments.image(t[0], Number(t[1]) || 0) : null; }
function alea(x, y, n) { var h = (x * 73856093) ^ (y * 19349663); h = (h ^ (h >> 13)) >>> 0; return h % n; }

function creer(o) {
  styles();
  var base = o.base || "ville/", Q = o.quartiers || [], place = o.place || {};
  var racine = el("div", { class: "vl-racine" });
  o.racine.appendChild(racine);
  var hautPx = 0;                                     // la hauteur du bandeau, mesurée : elle change avec l'encoche et le sens du téléphone

  // ---------- les images ----------
  var attente = 0, IMG = {};
  function charger(nom) {
    var i = new Image(); attente++;
    i.onload = function () { i.ok = true; pret(); };
    i.onerror = pret;
    i.src = base + nom + ".png";
    return i;
  }
  function pret() { if (--attente === 0 && vivant) dessinerSol(); }
  ["batiments", "decor", "sol", "personnage"].forEach(function (n) { IMG[n] = charger(n); });

  // ---------- la carte : une rue par quartier, une case de bâtiment par lieu ----------
  var maxN = Q.reduce(function (m, q) { return Math.max(m, q.lieux.length); }, 3);
  var LARG = Math.max(42, maxN * CASE + (maxN - 1) * ECART + 14);
  var HAUT = RUE0 + PAS_RUE * Q.length + 4;
  var carte = [], paves = [], poiA = [];
  for (var y0 = 0; y0 < HAUT; y0++) { carte.push(new Array(LARG).fill("h")); paves.push(new Array(LARG).fill(false)); poiA.push(new Array(LARG).fill(-1)); }
  function mettre(x, y, t) { if (y >= 0 && y < HAUT && x >= 0 && x < LARG) { carte[y][x] = t; if (t === "d") paves[y][x] = true; } }
  function tuile(x, y) { return (y >= 0 && y < HAUT && x >= 0 && x < LARG) ? carte[y][x] : "m"; }
  function solide(x, y) { return "mbT".indexOf(tuile(x, y)) >= 0; }
  function pave(x, y) { return y >= 0 && y < HAUT && x >= 0 && x < LARG && paves[y][x]; }

  // ce qui se dresse, dessiné de l'arrière vers l'avant ; e : l'agrandissement
  var OBJETS = [];
  function objet(img, r, cx, base_, e, alpha, lieu) {
    e = e || 1;
    OBJETS.push({ img: img, r: r, w: r[2] * e, h: r[3] * e, x: Math.round(cx - r[2] * e / 2), y: base_ - r[3] * e, base: base_, alpha: alpha || 1, lieu: lieu || null });
  }
  // l'ambiance de la classe (ville-ambiances.js) : d'autres dessins pour les mêmes objets, aux mêmes endroits
  var AMB = o.ambiance || {}, DECO = {}, curieux = 0;
  Object.keys(DEC).concat("bord", "haie").forEach(function (k) {
    var c = (AMB.decor || {})[k];
    DECO[k] = c ? { img: c, r: [0, 0, c.width, c.height] } : { img: "decor", r: DEC[k === "bord" ? "sapin" : k === "haie" ? "buisson" : k] };
  });
  function deco(sorte, cx, base_) { objet(DECO[sorte].img, DECO[sorte].r, cx, base_); OBJETS[OBJETS.length - 1].sorte = sorte; }
  // un objet de l'époque, à la place d'un arbre
  function curiosite(x, y) {
    var c = AMB.curiosites[curieux++ % AMB.curiosites.length];
    mettre(x, y, "T");
    objet(c, [0, 0, c.width, c.height], (x + .5) * TUILE, (y + 1) * TUILE);
  }
  function poser(sorte, x, y, l, h) {
    for (var j = 0; j < h; j++) for (var i = 0; i < l; i++) mettre(x + i, y + j, "T");
    deco(sorte, (x + l / 2) * TUILE, (y + h) * TUILE);
  }
  // les points d'intérêt : ce qu'on peut lire ou ouvrir ; on s'y arrête devant (la tuile du dessous)
  var POI = [];
  function pointInteret(lieu, sorte, tuiles, devant, zone) {
    var p = { lieu: lieu, sorte: sorte, devant: devant, zone: zone };
    tuiles.forEach(function (t) { if (t[1] >= 0 && t[1] < HAUT && t[0] >= 0 && t[0] < LARG) poiA[t[1]][t[0]] = POI.length; });
    POI.push(p);
    return p;
  }
  // les étiquettes : posées sur la carte, en HTML pour rester nettes
  var ETIQ = [];
  function etiquette(noeud, wx, wy) { ETIQ.push({ el: noeud, x: wx, y: wy, ex: 0, ey: 0, panneau: !!noeud && noeud.classList.contains("vl-panneau") }); return noeud; }
  function cliquable(noeud, p) { noeud.classList.add("cliquable"); noeud.addEventListener("click", function () { allerOuvrir(p); }); return noeud; }
  // « : », « ? », « ! » et les guillemets ne se retrouvent jamais seuls au début ou à la fin d'une ligne
  function insecable(t) { return String(t || "").replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); }
  function panneauHTML(pl, cls) {
    if (!pl) return null;
    return el("div", { class: "vl-panneau " + (cls || "") + " " + (pl.cls || "") }, [
      el("div", { class: "vl-planche" }, [pl.sur ? el("small", { text: pl.sur }) : null, el("b", { text: insecable(pl.titre) }), pl.bas ? el("em", { text: pl.bas }) : null]),
      el("i", { class: "vl-poteaux" })]);
  }

  // quelqu'un à qui parler : il occupe sa tuile, on lui parle depuis celle du dessous (ou d'à côté)
  var GENS = [];
  // « Parler à un paysan », « au copiste », « à la crieuse »
  function aNom(nom) { return /^Le /.test(nom) ? "au " + nom.slice(3) : "à " + nom.replace(/^(Une? |La |L')/, function (m) { return m.toLowerCase(); }); }
  function habitant(f, x, y, lieu) {
    mettre(x, y, "T");
    var g = { f: f, x: x + .5, y: y + .62, dir: 0, A: apparence(f.perso), marque: f.marque || null, lieu: lieu || null, nom: el("div", { class: "vl-nom gens", text: f.nom }), bulle: null, finBulle: 0 };
    g.poi = pointInteret({ parler: f, entrable: true, bulle: "Parler " + aNom(f.nom) }, "gens", [[x, y]], { x: x, y: y + 1 }, { x0: x, y0: y - 1, x1: x, y1: y });
    g.poi.gens = g;
    GENS.push(g);
    return g;
  }
  // la lisière : des arbres en haut et sur les côtés, une haie en bas
  for (var x1 = 0; x1 < LARG; x1++) { mettre(x1, 0, "m"); mettre(x1, 1, "m"); mettre(x1, HAUT - 1, "m"); }
  for (var y1 = 0; y1 < HAUT; y1++) { mettre(0, y1, "m"); mettre(1, y1, "m"); mettre(LARG - 2, y1, "m"); mettre(LARG - 1, y1, "m"); }
  for (var x2 = 0; x2 < LARG; x2 += 2) { deco("bord", (x2 + 1.5) * TUILE, TUILE); deco("bord", (x2 + .5) * TUILE, 2 * TUILE); }
  for (var y2 = 3; y2 < HAUT - 1; y2 += 2) { deco("bord", .5 * TUILE, (y2 + 1) * TUILE); deco("bord", (LARG - .5) * TUILE, (y2 + 1) * TUILE); }
  for (var x3 = 0; x3 < LARG; x3++) deco("haie", (x3 + .5) * TUILE, HAUT * TUILE + 3);
  // deux boulevards relient toutes les rues
  for (var y3 = 2; y3 < HAUT - 2; y3++) { mettre(2, y3, "d"); mettre(3, y3, "d"); mettre(LARG - 4, y3, "d"); mettre(LARG - 3, y3, "d"); }
  function rueHorizontale(ry) { for (var x = 2; x < LARG - 2; x++) { mettre(x, ry, "d"); mettre(x, ry + 1, "d"); } }

  // un bâtiment : sa porte sur la tuile (px, rue - 1), son dessin centré sur elle et posé au bord de la rue ;
  // il ne bloque que ce que son dessin couvre
  var BATIMENTS = [];
  function poserBatiment(px, rue, lieu, type, e) {
    // dessiné par le code (ville-batiments.js), ou découpé dans batiments.png
    var dc = BAT[type] ? null : dessinBatiment(type), r = dc ? [0, 0, dc.width, dc.height] : BAT[type] || BAT.generique, w = r[2] * e, h = r[3] * e, cx = (px + .5) * TUILE, g = cx - w / 2, d = cx + w / 2;
    // un dessin très haut dépasse sur la rue de derrière sans la barrer
    var zone = { x0: Math.floor(g / TUILE), x1: Math.floor((d - 1) / TUILE), y0: Math.max(rue - PAS_RUE + 2, rue - Math.ceil((h - 6) / TUILE)), y1: rue - 1 };
    for (var y = zone.y0; y <= zone.y1; y++) for (var x = zone.x0; x <= zone.x1; x++)
      if (Math.min((x + 1) * TUILE, d - 4) - Math.max(x * TUILE, g + 4) >= 6) mettre(x, y, "b");
    var echafaude = lieu.etat === "chantier" && !!window.VilleBatiments, eteint = lieu.etat === "ferme" || (lieu.etat === "chantier" && !echafaude);
    objet(dc || "bat", r, cx, rue * TUILE, e, eteint ? .5 : 1, lieu);
    var ob = OBJETS[OBJETS.length - 1];
    ob.type = type; ob.echafaude = echafaude;
    var p = ob.b = pointInteret(lieu, "batiment", [[px, rue - 1]], { x: px, y: rue }, zone);
    p.haut = rue * TUILE - h; p.cx = cx;
    p.eveil = lieu.etat === "ouvert" && typeof lieu.eveil === "number" ? Math.max(0, Math.min(1, lieu.eveil)) : 1;
    p.suivi = typeof lieu.eveil === "number" && lieu.etat === "ouvert";      // ce bâtiment peut dormir
    BATIMENTS.push(p);
    return p;
  }

  // ----- la place : la maison au centre ; à gauche le puits, à droite la fontaine ; le défi au bout -----
  rueHorizontale(RUE0);
  var hx = Math.floor(LARG / 2) - 1;
  var MAISON = poserBatiment(hx, RUE0, place.maison || { bulle: "Ta maison", entrable: false }, AMB.maison || "maison", GRAND);
  if (MAISON.lieu.plaque) etiquette(cliquable(el("div", { class: "vl-plaque " + (MAISON.lieu.plaque.cls || ""), text: MAISON.lieu.plaque.titre }), MAISON), MAISON.cx, MAISON.haut - 2);
  for (var y4 = RUE0 - 3; y4 < RUE0; y4++) for (var x4 = hx - 10; x4 < hx + 11; x4++) if (tuile(x4, y4) === "h") mettre(x4, y4, "d");
  // le livre de l'année, à droite de la maison ; sinon un banc
  if (place.livre) {
    var L0 = place.livre, li = L0.image;
    mettre(hx + 4, RUE0 - 1, "T"); mettre(hx + 5, RUE0 - 1, "T");
    objet(li, [0, 0, li.width, li.height], (hx + 5) * TUILE, RUE0 * TUILE);
    var pl0 = pointInteret(L0, "livre", [[hx + 4, RUE0 - 1], [hx + 5, RUE0 - 1]], { x: hx + 4, y: RUE0 }, { x0: hx + 4, y0: RUE0 - 3, x1: hx + 5, y1: RUE0 - 1 });
    if (L0.plaque) etiquette(cliquable(el("div", { class: "vl-plaque " + (L0.plaque.cls || ""), text: L0.plaque.titre }), pl0), (hx + 5) * TUILE, RUE0 * TUILE - li.height - 2);
  } else poser("banc", hx + 4, RUE0 - 2, 2, 1);
  // la boutique, si l'hôte en a une : son étal (image : un canvas déjà dessiné) ; sinon un banc
  if (place.boutique) {
    var B0 = place.boutique, bi = B0.image, bqx = hx - 6;
    for (var i5 = 0; i5 < 3; i5++) { mettre(bqx + i5, RUE0 - 1, "T"); mettre(bqx + i5, RUE0 - 2, "T"); }
    objet(bi, [0, 0, bi.width, bi.height], (bqx + 1.5) * TUILE, RUE0 * TUILE);
    var pb = pointInteret(B0, "boutique", [[bqx, RUE0 - 1], [bqx + 1, RUE0 - 1], [bqx + 2, RUE0 - 1]], { x: bqx + 1, y: RUE0 }, { x0: bqx, y0: RUE0 - 4, x1: bqx + 2, y1: RUE0 - 1 });
    if (B0.plaque) etiquette(cliquable(el("div", { class: "vl-plaque " + (B0.plaque.cls || ""), text: B0.plaque.titre }), pb), (bqx + 1.5) * TUILE, RUE0 * TUILE);
  } else poser("banc", hx - 5, RUE0 - 2, 2, 1);
  function objetPlace(lieu, sorte, x, y, l, h) {
    poser(sorte, x, y, l, h);
    var tu = []; for (var i = 0; i < l; i++) tu.push([x + i, y + h - 1]);
    var po = pointInteret(lieu, sorte, tu, { x: x + (l > 1 ? 1 : 0), y: y + h }, { x0: x, y0: y - 1, x1: x + l - 1, y1: y + h - 1 });
    if (lieu.plaque) etiquette(cliquable(el("div", { class: "vl-plaque " + (lieu.plaque.cls || ""), text: lieu.plaque.titre }), po), (x + l / 2) * TUILE, (y + h) * TUILE - DECO[sorte].r[3] - 2);
  }
  (place.gens || []).slice(0, 2).forEach(function (f, j) { habitant(f, hx + (j ? 6 : 2), RUE0, null); });
  if (place.droite) objetPlace(place.droite, "fontaine", hx + 8, RUE0 - 3, 2, 2); else poser("fontaine", hx + 8, RUE0 - 3, 2, 2);
  if (place.gauche) objetPlace(place.gauche, "puits", hx - 9, RUE0 - 2, 2, 1); else poser("puits", hx - 9, RUE0 - 2, 2, 1);
  poser("arbre", hx + 12, RUE0 - 1, 2, 1); poser("arbre", hx - 13, RUE0 - 1, 2, 1);
  if (place.defi) {
    var dx = LARG - 6;
    mettre(dx, RUE0 - 1, "T");
    var pd = pointInteret(place.defi, "defi", [[dx, RUE0 - 1]], { x: dx, y: RUE0 }, { x0: dx, y0: RUE0 - 2, x1: dx, y1: RUE0 - 1 });
    var pdh = panneauHTML(place.defi.plaque, "defi");
    if (pdh) cliquable(pdh.firstChild, pd);
    etiquette(pdh, (dx + .5) * TUILE, RUE0 * TUILE - 2);
  }

  // ----- un quartier par thème : sa rue, son panneau, ses bâtiments, ses puits de révision -----
  var ZONES = [];                                   // les rangs de chaque quartier, pour l'annonce
  Q.forEach(function (q, k) {
    var ry = RUE0 + PAS_RUE * (k + 1), n = q.lieux.length;
    rueHorizontale(ry);
    ZONES.push({ q: q, y0: ry - PAS_RUE + 2, y1: ry + 1 });
    var large = Math.max(1, n) * CASE + Math.max(0, n - 1) * ECART, bx = Math.round((LARG - large) / 2);
    // le panneau du quartier, sur la chaussée, à l'entrée de la rue
    var sx = bx - 3;
    mettre(sx, ry, "T");
    pointInteret({ bulle: (q.panneau && q.panneau.bulle) || q.nom, entrable: false, quartier: q }, "panneau", [[sx, ry]], { x: sx, y: ry + 1 }, { x0: sx, y0: ry - 1, x1: sx, y1: ry });
    etiquette(panneauHTML({ sur: q.sur, titre: q.nom }, "quartier " + (q.d === "geo" ? "geo" : "")), (sx + .5) * TUILE, (ry + 1) * TUILE - 2);
    poser("lampadaire", bx - 2, ry - 1, 1, 1); poser("lampadaire", bx + large + 1, ry - 1, 1, 1);
    // le quartier a retrouvé sa vie : des fleurs au pied des lampes
    if (q.vie === 1) [bx - .6, bx + large + .6].forEach(function (x) { deco("fleurs", x * TUILE, ry * TUILE - 1); });
    var haltes = q.haltes || [];
    q.lieux.forEach(function (lieu, i) {
      var px = bx + i * (CASE + ECART) + 3;
      var b = poserBatiment(px, ry, lieu, lieu.monument || "generique", GRAND);
      b.quartier = q;
      // le panneau du chapitre : sur la chaussée, trois tuiles à droite de la porte (loin du panneau du quartier).
      // La porte mène aux questions ; le panneau, au cours. Sans cours, le lire revient à frapper à la porte
      mettre(px + 3, ry, "T");
      var pan = panneauHTML(lieu.plaque, "chapitre"), cible = b;
      if (lieu.cours) cible = pointInteret(lieu.cours, "cours", [[px + 3, ry]], { x: px + 3, y: ry + 1 }, null);
      else poiA[ry][px + 3] = POI.indexOf(b);
      if (pan) cliquable(pan.firstChild, cible);
      b.pan = pan;
      etiquette(pan, (px + 3.5) * TUILE, (ry + 1) * TUILE - 2);
      (lieu.gens || []).slice(0, 2).forEach(function (f, j) { if (j) habitant(f, px - 4, ry + 1, b); else habitant(f, px - 2, ry, b); });
    });
    // entre deux bâtiments : un arbre devant (ou le puits d'une halte de révision), un autre au fond
    for (var i = 0; i < n - 1; i++) {
      var gx = bx + i * (CASE + ECART) + CASE + 1, sorte = alea(gx, ry, 3) ? "arbre" : "sapin";
      var h = haltes.filter(function (x) { return x.apres === i; })[0];
      if (h) objetPlace(h, "puits", gx, ry - 1, 1, 1); else poser(sorte, gx, ry - 1, 1, 1);
      if (AMB.curiosites && AMB.curiosites.length && (i + k) % 2 === 0) curiosite(gx, ry - 5); else poser(sorte === "arbre" ? "sapin" : "arbre", gx, ry - 5, 1, 1);
    }
    // une halte après le dernier lieu du quartier : au bout de la rue
    haltes.filter(function (x) { return x.apres >= n - 1; }).forEach(function (h, j) { objetPlace(h, "puits", Math.min(bx + large + 2 + j, LARG - 5), ry - 1, 1, 1); });
  });
  OBJETS.sort(function (a, b) { return a.base - b.base || a.x - b.x; });

  // ---------- le dessin ----------
  var toile = el("canvas", { class: "vl-toile" }), ctx = toile.getContext("2d");
  var calque = el("div", { class: "vl-etiquettes", "aria-hidden": "true" });
  racine.appendChild(toile); racine.appendChild(calque);
  ETIQ.forEach(function (e) { if (e.el) calque.appendChild(e.el); });
  var monde = document.createElement("canvas"), mc = monde.getContext("2d");
  monde.width = LARG * TUILE; monde.height = HAUT * TUILE;
  function dessinerSol() {
    var s = AMB.peindreSol && IMG.sol.ok ? AMB.peindreSol(IMG.sol) : IMG.sol;
    mc.clearRect(0, 0, monde.width, monde.height);
    for (var y = 0; y < HAUT; y++) for (var x = 0; x < LARG; x++) {
      if (s.ok) mc.drawImage(s, 0, 48, TUILE, TUILE, x * TUILE, y * TUILE, TUILE, TUILE);
      else { mc.fillStyle = pave(x, y) ? "#D9C8A4" : "#5DAA3C"; mc.fillRect(x * TUILE, y * TUILE, TUILE, TUILE); }
    }
    if (s.ok) for (var y2 = 0; y2 <= HAUT; y2++) for (var x2 = 0; x2 <= LARG; x2++) {
      var m = (pave(x2 - 1, y2 - 1) ? 1 : 0) | (pave(x2, y2 - 1) ? 2 : 0) | (pave(x2 - 1, y2) ? 4 : 0) | (pave(x2, y2) ? 8 : 0), f = PIECE[m];
      if (f >= 0) mc.drawImage(s, (f % 4) * TUILE, (f >> 2) * TUILE, TUILE, TUILE, x2 * TUILE - 8, y2 * TUILE - 8, TUILE, TUILE);
    }
    if (IMG.decor.ok) for (var y3 = 3; y3 < HAUT - 2; y3++) for (var x3 = 4; x3 < LARG - 4; x3++) {
      if (alea(x3, y3, 19) || tuile(x3, y3) !== "h" || tuile(x3 + 1, y3) !== "h" || tuile(x3, y3 + 1) !== "h" || tuile(x3, y3 - 1) !== "h") continue;
      var F = DECO.fleurs, r = F.r;
      mc.drawImage(F.img === "decor" ? IMG.decor : F.img, r[0], r[1], r[2], r[3], x3 * TUILE + 2, y3 * TUILE - 4, r[2], r[3]);
    }
  }
  // un bâtiment qui dort : le même dessin, ses couleurs retirées (k de 0, tout gris, à 12, tout en couleurs)
  var TERNES = {};
  function terne(im, r, type, k) {
    var cle = type + "|" + k;
    if (TERNES[cle]) return TERNES[cle];
    var c = document.createElement("canvas"), g = c.getContext("2d"), f = 1 - k / 12;
    c.width = r[2]; c.height = r[3];
    function image() { g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); }
    image();
    g.globalCompositeOperation = "saturation"; g.globalAlpha = f * .92; g.fillStyle = "#808080"; g.fillRect(0, 0, r[2], r[3]);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = f * .8; g.fillStyle = "#8F9AC4"; g.fillRect(0, 0, r[2], r[3]);
    g.globalCompositeOperation = "destination-in"; g.globalAlpha = 1; image();
    return TERNES[cle] = c;
  }
  function imageDe(ob) { return ob.img === "bat" ? IMG.batiments : ob.img === "decor" ? IMG.decor : ob.img; }
  function dessinerObjet(ob, ox, oy, vw, vh) {
    if (ob.x > ox + vw || ob.x + ob.w < ox || ob.y > oy + vh || ob.base < oy) return;
    tracer(ctx, ob);
  }
  function tracer(x, ob) {
    var r = ob.r, im = imageDe(ob);
    if (ob.alpha < 1) x.globalAlpha = ob.alpha;
    if (im.ok && ob.echafaude) x.drawImage(window.VilleBatiments.chantier(im, r, ob.type), ob.x, ob.y, ob.w, ob.h);
    else if (im.ok && ob.b && ob.b.eveil < 1) x.drawImage(terne(im, r, ob.type, Math.floor(ob.b.eveil * 12)), ob.x, ob.y, ob.w, ob.h);
    else if (im.ok) x.drawImage(im, r[0], r[1], r[2], r[3], ob.x, ob.y, ob.w, ob.h);
    else { x.fillStyle = ob.img === "bat" ? "#B9A88A" : "#3E8A4A"; x.fillRect(ob.x, ob.y, ob.w, ob.h); }
    x.globalAlpha = 1;
  }
  // la flèche au-dessus du bâtiment du moment, qui sautille
  function fleche(cx, haut, t) {
    var y = Math.round(haut - 14 + Math.sin(t / 220) * 3), x = Math.round(cx);
    ctx.fillStyle = "#3A2414";
    for (var i = 0; i < 6; i++) ctx.fillRect(x - 6 + i, y + i, 13 - 2 * i, 1);
    ctx.fillRect(x - 3, y - 6, 7, 6);
    ctx.fillStyle = "#FFD34D";
    for (var j = 1; j < 5; j++) ctx.fillRect(x - 5 + j, y + j, 11 - 2 * j, 1);
    ctx.fillRect(x - 2, y - 5, 5, 6);
  }

  // ---------- les personnages : moi, et les autres ----------
  function apparence(P) { var A = window.VillePerso.apparence(P); A.animal = window.VillePerso.ANIMAUX[(P || {}).compagnon] ? P.compagnon : null; return A; }
  function personnage(c, A, px, pied, dir, pas) {
    px = Math.round(px); pied = Math.round(pied);
    c.fillStyle = "rgba(20,30,20,.3)";
    c.fillRect(px - 4, pied - 1, 8, 1); c.fillRect(px - 5, pied, 10, 1); c.fillRect(px - 4, pied + 1, 8, 1);
    if (A.sprite === "chevalier" && IMG.personnage.ok) {
      var rang = dir === 0 ? 0 : dir === 3 ? 2 : 1, col = pas === 1 ? 1 : pas === 3 ? 2 : 0;
      var x = px - PCASE.l / 2, y = pied + 1 - PCASE.h, sx = col * PCASE.l, sy = rang * PCASE.h;
      if (dir === 1) { c.save(); c.scale(-1, 1); c.drawImage(IMG.personnage, sx, sy, PCASE.l, PCASE.h, -x - PCASE.l, y, PCASE.l, PCASE.h); c.restore(); }
      else c.drawImage(IMG.personnage, sx, sy, PCASE.l, PCASE.h, x, y, PCASE.l, PCASE.h);
    } else c.drawImage(window.VillePerso.dessin(A, dir, pas), px - 13, pied - window.VillePerso.PIED);
  }
  var MOI = apparence(o.perso);
  // le compagnon trotte derrière son maître
  function suivreMaitre(a, x, y, dir, dt) {
    var c = a.animal || (a.animal = { x: x - .7, y: y + .1, d: 2, marche: 0 });
    var ex = x + (dir === 1 ? .85 : dir === 2 ? -.85 : -.6) - c.x, ey = y + (dir === 0 ? -.55 : dir === 3 ? .5 : .08) - c.y, d = Math.hypot(ex, ey);
    if (d > 6) { c.x = x - .7; c.y = y; return c; }
    if (d > .12) { var v = Math.min(d, Math.max(1.2, d * 4.6) * dt); c.x += ex / d * v; c.y += ey / d * v; c.marche += dt * 9; if (Math.abs(ex) > .1) c.d = ex > 0 ? 2 : 1; } else c.marche = 0;
    return c;
  }

  // ---------- le joueur, la caméra ----------
  var RAYON = .32;
  var moi = { x: MAISON.devant.x + .5, y: MAISON.devant.y + 1.5, dir: 0, pas: 0, marche: 0 };
  if (o.depart && typeof o.depart.x === "number" && typeof o.depart.y === "number" && o.depart.x > 1 && o.depart.y > 1 && o.depart.x < LARG - 1 && o.depart.y < HAUT - 1) { moi.x = o.depart.x; moi.y = o.depart.y; }
  else if (o.depart && o.depart.lieu) {
    var dl = POI.filter(function (p) { return p.lieu && p.lieu.id === o.depart.lieu; })[0];
    if (dl) { moi.x = dl.devant.x + .5; moi.y = dl.devant.y + .5; moi.dir = 3; }
  }
  // la ville a pu changer depuis la dernière visite : dans un mur, ou au ras d'un mur, on repart de la maison
  if (bloque(moi.x, moi.y)) { moi.x = MAISON.devant.x + .5; moi.y = MAISON.devant.y + 1.5; }
  var cam = { x: moi.x, y: moi.y }, zoom = 3, dpr = 1;
  var touches = {}, joy = { x: 0, y: 0 }, chemin = null, proche = null, pause = false, vivant = true, zoneIci = -1;
  var arrivee = null, poussee = 0, passage = false;   // le lieu à ouvrir en arrivant ; le temps passé à pousser une porte ; une porte se franchit

  function bloque(x, y) {
    for (var cy = Math.floor(y - RAYON); cy <= Math.floor(y + RAYON); cy++)
      for (var cx = Math.floor(x - RAYON); cx <= Math.floor(x + RAYON); cx++) if (solide(cx, cy)) return true;
    return false;
  }
  function glisser(dx, dy) {
    if (dx) { var nx = moi.x + dx; if (!bloque(nx, moi.y)) moi.x = nx; }
    if (dy) { var ny = moi.y + dy; if (!bloque(moi.x, ny)) moi.y = ny; }
  }
  function chercherChemin(dx, dy) {
    var depart = Math.floor(moi.x) + "," + Math.floor(moi.y), vus = {}, file = [[Math.floor(moi.x), Math.floor(moi.y)]];
    vus[depart] = null;
    while (file.length) {
      var n = file.shift(), cle = n[0] + "," + n[1];
      if (n[0] === dx && n[1] === dy) {
        var out = [];
        for (var c = cle; c; c = vus[c]) { var p = c.split(","); out.unshift([+p[0] + .5, +p[1] + .5]); }
        out.shift();
        return out.length ? out : null;
      }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var x = n[0] + d[0], y = n[1] + d[1], k = x + "," + y;
        if (vus[k] === undefined && !solide(x, y) && x > 0 && y > 0 && x < LARG && y < HAUT) { vus[k] = cle; file.push([x, y]); }
      });
    }
    return null;
  }
  // un clic : sur un lieu, on y va et on l'ouvre ; ailleurs, on y marche si c'est libre
  function allerVers(cx, cy) {
    var l = POI.filter(function (p) { var z = p.zone; return z && cx >= z.x0 && cx <= z.x1 && cy >= z.y0 && cy <= z.y1; });
    var p = l.filter(function (x) { return x.gens; })[0] || l[0];
    if (p) { allerOuvrir(p); return; }
    arrivee = null;
    if (solide(cx, cy)) return;
    var c = chercherChemin(cx, cy);
    if (c) chemin = c;
  }
  function allerOuvrir(p) {
    if (enModal()) return;
    arrivee = null;
    if (Math.floor(moi.x) === p.devant.x && Math.floor(moi.y) === p.devant.y) { chemin = null; regarder(p); proche = p; majInvite(); ouvrir(); return; }
    var c = chercherChemin(p.devant.x, p.devant.y);
    if (c) { chemin = c; arrivee = p; }
  }
  function regarder(p) {
    var g = p.gens;
    if (!g) { moi.dir = 3; return; }
    var ex = g.x - moi.x, ey = g.y - moi.y;
    moi.dir = Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 2 : 1) : ey > 0 ? 0 : 3;
    g.dir = [3, 2, 1, 0][moi.dir];
  }
  function deposer(p) { moi.x = p.devant.x + .5; moi.y = p.devant.y + .5; cam.x = moi.x; cam.y = moi.y; moi.dir = 3; chemin = null; }

  // ---------- la ville partagée : les autres personnages ----------
  var ENS = o.ensemble || null, AUTRES = {}, envoi = 0, dernierEnvoi = "";
  if (ENS) racine.classList.add("a-plusieurs");
  // mon pseudo, comme les autres le voient
  var monNom = ENS && ENS.pseudo ? el("div", { class: "vl-nom" + (ENS.prof ? " prof" : " moi"), text: ENS.pseudo }) : null;
  if (monNom) { monNom.joueur = true; calque.appendChild(monNom); }
  function horsCarte(v, max) { return typeof v !== "number" || !isFinite(v) || v < 0 || v > max; }
  function autre(id, f) {
    var a = AUTRES[id];
    if (!a) {
      a = AUTRES[id] = { x: null, y: null, tx: null, ty: null, d: 0, b: null, marche: 0, A: apparence(f.perso), nom: el("div", { class: "vl-nom" }), bulle: null, finBulle: 0 };
      a.nom.joueur = true; calque.appendChild(a.nom);
    }
    if (f.pseudo !== undefined) { a.nom.textContent = f.pseudo; a.nom.className = "vl-nom" + (f.prof ? " prof" : ""); }
    if (f.perso) a.A = apparence(f.perso);
    if (f.x !== undefined && !horsCarte(f.x, LARG) && !horsCarte(f.y, HAUT)) {
      a.tx = f.x; a.ty = f.y;
      if (a.x === null || Math.hypot(a.x - f.x, a.y - f.y) > 7) { a.x = f.x; a.y = f.y; }      // trop loin : il a pris un raccourci
    }
    if (f.d !== undefined) a.d = f.d;
    if (f.b !== undefined) { a.b = f.b; compterDedans(); }
  }
  function oter(id) { var a = AUTRES[id]; if (!a) return; a.nom.remove(); if (a.bulle) a.bulle.remove(); delete AUTRES[id]; compterDedans(); }
  // au-dessus d'une porte : combien d'élèves révisent dedans
  function compterDedans() {
    var n = {};
    Object.keys(AUTRES).forEach(function (id) { var b = AUTRES[id].b; if (b) n[b] = (n[b] || 0) + 1; });
    BATIMENTS.forEach(function (b) {
      var k = n[b.lieu.id] || 0;
      if (k && !b.nb) { b.nb = el("div", { class: "vl-dedans-nb" }); calque.appendChild(b.nb); ETIQ.push({ el: b.nb, x: b.cx, y: b.devant.y * TUILE - 34, ex: 0, ey: 0 }); camPrec = null; }
      if (b.nb) { b.nb.textContent = "📖 " + k + (k > 1 ? " élèves révisent" : " élève révise"); b.nb.style.visibility = k ? "" : "hidden"; }
    });
  }
  function bulleReaction(a, k) {
    var r = ENS && ENS.reactions[k];
    if (!r) return;
    if (!a.bulle) { a.bulle = el("div", { class: "vl-reaction" }); calque.appendChild(a.bulle); }
    a.bulle.textContent = r.icone + " " + r.texte; a.finBulle = performance.now() + 3200;
  }
  var maBulle = { bulle: null, finBulle: 0 };
  function batimentDe(id) { return BATIMENTS.filter(function (b) { return b.lieu.id === id; })[0] || null; }
  function allumer(id, oui) { var b = batimentDe(id); if (!b) return; b.allume = !!oui; if (b.pan) b.pan.classList.toggle("allume", !!oui); }
  function classe(id, t) {
    var b = batimentDe(id), pl = b && b.pan && b.pan.firstChild;
    if (!pl) return;
    var u = pl.querySelector("u"); if (!u) { u = el("u"); pl.appendChild(u); }
    u.textContent = t; tailles++;
  }
  function animerAutres(dt) {
    Object.keys(AUTRES).forEach(function (id) {
      var a = AUTRES[id];
      if (a.x === null) return;
      if (a.A.animal) suivreMaitre(a, a.x, a.y, a.d, dt);
      var ex = a.tx - a.x, ey = a.ty - a.y, d = Math.hypot(ex, ey), v = Math.min(d, Math.max(MARCHE, d * 5) * dt);
      if (d > .03) { a.x += ex / d * v; a.y += ey / d * v; a.marche += dt * 8; } else { a.x = a.tx; a.y = a.ty; a.marche = 0; }
    });
  }
  // une bulle ou un pseudo suit son personnage
  function placer(noeud, x, y, ox, oy, e, visible) {
    if (noeud.montre !== visible) { noeud.montre = visible; noeud.style.display = visible ? "" : "none"; }
    noeud.ici = visible ? [Math.round((x * TUILE - ox) * e), Math.round((y - oy) * e)] : null;
    if (visible) noeud.style.transform = "translate(" + noeud.ici[0] + "px," + noeud.ici[1] + "px) translate(-50%,-100%)";
  }
  function etiqueterAutres(ox, oy, e, L, H, t) {
    function bulle(a, x, y, voir) { if (!a.bulle) return; if (t > a.finBulle) { a.bulle.remove(); a.bulle = null; return; } placer(a.bulle, x, y, ox, oy, e, voir); }
    Object.keys(AUTRES).forEach(function (id) {
      var a = AUTRES[id], voir = a.x !== null && !a.b, haut = a.y * TUILE - 31;
      if (voir) { var sx = (a.x * TUILE - ox) * e, sy = (haut - oy) * e; voir = sx > -80 && sx < L + 80 && sy > -20 && sy < H + 60; }
      placer(a.nom, a.x, haut, ox, oy, e, voir); bulle(a, a.x, haut - 16 / e, voir);
    });
    bulle(maBulle, moi.x, moi.y * TUILE - 32, true);
    if (monNom) placer(monNom, moi.x, moi.y * TUILE - 32, ox, oy, e, !dialogueOuvert);
  }
  // là où peut aller un pseudo : au-dessus de la tête, puis plus haut, sous les pieds, un peu de côté (en largeurs, en rangs)
  var PLACES_NOM = [[0, 0], [0, 1], [0, -1], [.6, 0], [-.6, 0], [0, 2], [.6, 1], [-.6, 1], [.6, -1], [-.6, -1], [0, 3], [.6, 2], [-.6, 2], [0, -2], [.6, -2], [-.6, -2], [.6, 3], [-.6, 3], [0, 4], [0, 5]];
  // un bâtiment rallumé par la classe : un halo chaud, et des étincelles
  function halo(b, t) {
    var h = b.devant.y * TUILE - b.haut, cy = b.haut + h * .55, r = Math.max(h, 90) * (.86 + Math.sin(t / 600) * .03);
    var g = ctx.createRadialGradient(b.cx, cy, 8, b.cx, cy, r);
    g.addColorStop(0, "rgba(255,226,120,.85)"); g.addColorStop(.55, "rgba(255,205,80,.42)"); g.addColorStop(1, "rgba(255,200,70,0)");
    ctx.fillStyle = g; ctx.fillRect(b.cx - r, cy - r, r * 2, r * 2);
  }
  function etincelles(b, t) {
    var h = b.devant.y * TUILE - b.haut;
    for (var i = 0; i < 9; i++) {
      var p = ((t / 2600) + i / 9) % 1, x = Math.round(b.cx + Math.sin(i * 2.4 + p * 2) * (22 + i * 4)), y = Math.round(b.devant.y * TUILE - 8 - p * (h + 10));
      ctx.fillStyle = i % 2 ? "#FFF3B8" : "#FFD34D"; ctx.globalAlpha = Math.sin(p * Math.PI);
      ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- les passants : ils vont et viennent dans leur rue, et s'arrêtent quand on s'approche ----------
  var PASSANTS = [];
  if (ZONES.length) (o.passants || []).forEach(function (f, i) {
    var z = ZONES[f.q >= 0 ? f.q % ZONES.length : i % ZONES.length], y = z.y1 + .55, x = 6 + (i * 11 + alea(i + 3, z.y1, 5)) % (LARG - 12) + .5;
    while (solide(Math.floor(x), Math.floor(y)) && x < LARG - 5) x += 1;
    var g = { f: f, x: x, y: y, but: x, dir: 0, marche: 0, attend: 1 + i, A: apparence(f.perso), marque: f.marque || null, nom: el("div", { class: "vl-nom gens", text: f.nom }), bulle: null, finBulle: 0, passant: true };
    g.poi = { lieu: { parler: f, entrable: true, bulle: "Parler " + aNom(f.nom) }, sorte: "passant", devant: { x: 0, y: 0 }, zone: null, gens: g };
    PASSANTS.push(g);
  });
  GENS.concat(PASSANTS).forEach(function (g) { calque.appendChild(g.nom); });
  function passantDevant() {
    var m = null, dm = 1.45;
    PASSANTS.forEach(function (g) {
      var ex = g.x - moi.x, ey = g.y - moi.y, d = Math.hypot(ex, ey), v = [[0, 1], [-1, 0], [1, 0], [0, -1]][moi.dir];
      if (d < dm && (d < .5 || (ex * v[0] + ey * v[1]) / d > .45)) { dm = d; m = g; }
    });
    return m;
  }
  function vivre(dt) {
    PASSANTS.forEach(function (g) {
      var d = Math.hypot(g.x - moi.x, g.y - moi.y);
      if (d < 1.7 || g.appele > performance.now()) { g.marche = 0; if (d < 2.2) g.dir = Math.abs(moi.x - g.x) > Math.abs(moi.y - g.y) ? (moi.x > g.x ? 2 : 1) : moi.y > g.y ? 0 : 3; return; }
      if (g.attend > 0) { g.attend -= dt; g.marche = 0; if (g.attend <= 0) g.but = 5 + Math.random() * (LARG - 10); return; }
      var s = g.but > g.x ? 1 : -1, nx = g.x + s * 1.7 * dt;
      if (Math.abs(g.but - g.x) < .1 || solide(Math.floor(nx + s * .4), Math.floor(g.y))) { g.attend = 1.5 + Math.random() * 4; g.dir = 0; return; }
      g.x = nx; g.dir = s > 0 ? 2 : 1; g.marche += dt * 6;
    });
    // un hôte se tourne vers qui s'approche
    GENS.forEach(function (g) {
      var ex = moi.x - g.x, ey = moi.y - g.y, d = Math.hypot(ex, ey);
      g.dir = d > 3.2 ? 0 : Math.abs(ex) > Math.abs(ey) * 1.3 ? (ex > 0 ? 2 : 1) : ey < 0 ? 3 : 0;
    });
    BATIMENTS.forEach(function (b) {
      if (!b.reveil) return;
      var t = Math.max(0, Math.min(1, (performance.now() - b.reveil.t0) / 1800));
      b.eveil = b.reveil.de + (b.reveil.vers - b.reveil.de) * t;
      if (t >= 1) b.reveil = null;
    });
  }
  // une étape réussie : sous nos yeux, le bâtiment retrouve un peu de ses couleurs
  function reveiller(id, de, vers) {
    var b = batimentDe(id);
    if (!b || !b.suivi) return;
    if (!CALME) leveLesYeux = performance.now() + 3400;
    b.eveil = de; b.reveil = { t0: performance.now() + 550, de: de, vers: vers }; b.fete = performance.now() + 4200;
    bruit("reveil");
  }
  function bruit(sorte) { if (o.bruit) try { o.bruit(sorte); } catch (e) {} }

  // ----- la lumière : l'heure qu'il est vraiment (ou o.heure) ; le soleil de France, mois par mois -----
  var LEVER = [8.6, 7.9, 7, 7.1, 6.2, 5.8, 6.1, 6.7, 7.4, 8.1, 7.8, 8.5], COUCHER = [17.4, 18.1, 18.9, 20.5, 21.2, 21.8, 21.7, 21, 20, 19, 17.3, 16.9];
  var MOIS = typeof o.mois === "number" ? o.mois : new Date().getMonth(), CALME = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches);
  var nuit = 0, aurore = 0, prochaineHeure = 0;
  function lireHeure(t) {
    if (t < prochaineHeure) return;
    prochaineHeure = t + 20000;
    var d = new Date(), h = typeof o.heure === "number" ? o.heure : d.getHours() + d.getMinutes() / 60, l = LEVER[MOIS], c = COUCHER[MOIS];
    function rampe(x) { return Math.max(0, Math.min(1, x)); }
    nuit = Math.max(rampe((l + .3 - h) / 1.2), rampe((h - c + .2) / 1.2));
    aurore = Math.max(rampe(1 - Math.abs(h - l - .2) / 1.1), rampe(1 - Math.abs(h - c + .3) / 1.3));
  }
  function rondLumiere(couleurs) {
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 128;
    var d = g.createRadialGradient(64, 64, 2, 64, 64, 64); couleurs.forEach(function (x) { d.addColorStop(x[0], x[1]); });
    g.fillStyle = d; g.fillRect(0, 0, 128, 128); return c;
  }
  var TROU = rondLumiere([[0, "rgba(0,0,0,1)"], [.35, "rgba(0,0,0,.75)"], [1, "rgba(0,0,0,0)"]]), LUEUR = rondLumiere([[0, "rgba(255,196,96,.55)"], [.4, "rgba(255,170,70,.22)"], [1, "rgba(255,160,60,0)"]]);
  var LUMIERES = [];
  var FANIONS = [];
  function vieDe(k) { var v = Q[k] && Q[k].vie; return typeof v === "number" ? Math.max(0, Math.min(1, v)) : null; }
  OBJETS.forEach(function (ob) {
    if (ob.sorte !== "lampadaire") return;
    var v = vieDe(Math.round((ob.base / TUILE - RUE0) / PAS_RUE) - 1), x = ob.x + ob.w / 2;
    LUMIERES.push({ x: x, y: ob.y + 9, r: v === null ? 66 : 42 + 26 * v, f: v === null ? .9 : .4 + .5 * v });
    if (v === 1) FANIONS.push({ x: Math.round(x), y: Math.round(ob.y) + 17 });
  });
  // un quartier terminé : deux fanions à chaque lampe, aux couleurs de la ville
  function fanions(ox, oy, vw, vh, t) {
    var C = AMB.fanions || ["#D8433A", "#F2C53D"];
    FANIONS.forEach(function (f, i) {
      if (f.x + 14 < ox || f.x - 14 > ox + vw || f.y + 14 < oy || f.y > oy + vh) return;
      [-1, 1].forEach(function (s, j) {
        ctx.fillStyle = "#3A2414"; ctx.fillRect(s > 0 ? f.x + 1 : f.x - 10, f.y, 9, 1);
        for (var k = 0; k < 8; k++) { var h = 9 - k, o = CALME ? 0 : Math.round(Math.sin(t / 260 + k / 2 + i + j)); ctx.fillStyle = C[(j + (k > 3 ? 1 : 0)) % C.length]; ctx.fillRect(s > 0 ? f.x + 2 + k : f.x - 3 - k, f.y + 1, 1, h + o); }
      });
    });
  }
  var ombre = document.createElement("canvas"), oc = ombre.getContext("2d");
  function eclairer(ox, oy, vw, vh, t) {
    if (aurore > .02 && nuit < 1) { ctx.fillStyle = "rgba(255,140,60," + (.17 * aurore * (1 - nuit)).toFixed(3) + ")"; ctx.fillRect(ox, oy, vw, vh); }
    if (nuit < .02) return;
    var L = Math.ceil(vw), H = Math.ceil(vh);
    if (ombre.width !== L || ombre.height !== H) { ombre.width = L; ombre.height = H; }
    oc.globalCompositeOperation = "source-over"; oc.globalAlpha = 1; oc.clearRect(0, 0, L, H);
    oc.fillStyle = "rgba(13,16,58," + (.62 * nuit).toFixed(3) + ")"; oc.fillRect(0, 0, L, H);
    oc.globalCompositeOperation = "destination-out";
    var l = LUMIERES.concat([{ x: moi.x * TUILE, y: moi.y * TUILE - 8, r: 44, f: .55, sans: true }]);
    BATIMENTS.forEach(function (b) {
      var e = b === MAISON ? 1 : b.suivi ? b.eveil : 0;
      if (e > .05) l.push({ x: b.cx, y: b.devant.y * TUILE - 14, r: 40 + 46 * e, f: .35 + .6 * e });
    });
    l.forEach(function (x, i) {
      if (x.x + x.r < ox || x.x - x.r > ox + vw || x.y + x.r < oy || x.y - x.r > oy + vh) return;
      var r = x.r * (CALME ? 1 : 1 + Math.sin(t / 260 + i * 2.1) * .025);
      oc.globalAlpha = x.f || .9; oc.drawImage(TROU, x.x - ox - r, x.y - oy - r, 2 * r, 2 * r); x.rv = r;
    });
    ctx.drawImage(ombre, ox, oy);
    l.forEach(function (x) { if (!x.rv || x.sans) return; ctx.globalAlpha = nuit * (x.f || .9); ctx.drawImage(LUEUR, x.x - x.rv, x.y - x.rv, 2 * x.rv, 2 * x.rv); });
    ctx.globalAlpha = 1;
  }

  // ----- l'air du temps : la neige, les pétales, les lucioles, les feuilles ; la fumée ; la brume et les « z » de qui dort -----
  var SAISON = MOIS === 11 || MOIS < 2 ? "hiver" : MOIS < 5 ? "printemps" : MOIS < 8 ? "ete" : "automne";
  function saison(ox, oy, vw, vh, t) {
    if (CALME) return;
    var n = SAISON === "hiver" ? 46 : SAISON === "ete" ? 14 : 16;
    for (var i = 0; i < n; i++) {
      var v = .7 + (i % 5) * .12, x = (i * 97.3 + t * (SAISON === "ete" ? .004 : .012) * v + Math.sin(t / 900 + i) * 9 - ox * .9) % (vw + 20), y = (i * 53.7 + t * (SAISON === "ete" ? 0 : .017) * v + (SAISON === "ete" ? Math.sin(t / 1300 + i * 3) * 14 : 0) - oy * .9) % (vh + 20);
      if (x < 0) x += vw + 20; if (y < 0) y += vh + 20;
      x = Math.round(ox + x - 10); y = Math.round(oy + y - 10);
      if (SAISON === "hiver") { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
      else if (SAISON === "ete") { if (nuit < .4) continue; ctx.globalAlpha = Math.max(0, Math.sin(t / 420 + i * 1.7)); ctx.fillStyle = "#E9FF8A"; ctx.fillRect(x, y, 1, 1); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = SAISON === "printemps" ? (i % 2 ? "#FFD7E4" : "#FFF1F5") : ["#C9702B", "#D9A02E", "#A6482A"][i % 3]; ctx.fillRect(x, y, 2, Math.sin(t / 200 + i) > 0 ? 1 : 2); }
    }
  }
  function fumee(x, y, t) {
    if (CALME) return;
    for (var i = 0; i < 4; i++) { var p = ((t / 3400) + i / 4) % 1, r = 2 + Math.round(p * 3); ctx.globalAlpha = .42 * (1 - p); ctx.fillStyle = "#F2EFEA"; ctx.fillRect(Math.round(x + Math.sin(p * 5 + i) * 3 + p * 7), Math.round(y - p * 26), r, r); }
    ctx.globalAlpha = 1;
  }
  function lettreZ(x, y, k) { ctx.fillRect(x, y, k, 1); ctx.fillRect(x, y + k - 1, k, 1); for (var i = 1; i < k - 1; i++) ctx.fillRect(x + k - 1 - i, y + i, 1, 1); }
  function sommeil(b, t) {
    if (!b.suivi || b.eveil > .02) return;
    var sol = b.devant.y * TUILE, l = (b.zone.x1 - b.zone.x0 + 1) * TUILE;
    // la brume au pied des murs
    for (var i = 0; i < 6; i++) {
      var x = b.cx - l / 2 + ((i * 41 + (CALME ? 0 : t * .006)) % (l + 30)) - 15, w = 26 + (i % 3) * 8;
      ctx.globalAlpha = .2; ctx.fillStyle = "#DCE3F5"; ctx.fillRect(Math.round(x - w / 2), sol - 9 - (i % 3) * 5, w, 3); ctx.fillRect(Math.round(x - w / 2 + 4), sol - 11 - (i % 3) * 5, w - 8, 7);
    }
    for (var j = 0; j < 3; j++) {
      var p = CALME ? .3 + j * .25 : ((t / 3600) + j / 3) % 1;
      ctx.globalAlpha = Math.sin(p * Math.PI); ctx.fillStyle = "#1C1F4A"; lettreZ(Math.round(b.cx + 14 + p * 16 + Math.sin(p * 7) * 3) + 1, Math.round(b.haut + 14 - p * 24) + 1, 4 + j);
      ctx.fillStyle = "#EAF0FF"; lettreZ(Math.round(b.cx + 14 + p * 16 + Math.sin(p * 7) * 3), Math.round(b.haut + 14 - p * 24), 4 + j);
    }
    ctx.globalAlpha = 1;
  }
  // au-dessus d'une tête : « ! » (à voir), « ? » (une question), « … »
  function marque(g, t) {
    if (!g.marque) return;
    var x = Math.round(g.x * TUILE), y = Math.round(g.y * TUILE - 40 + (CALME ? 0 : Math.sin(t / 260 + g.x) * 1.5));
    ctx.fillStyle = "#241C2C"; ctx.fillRect(x - 5, y - 6, 10, 11); ctx.fillRect(x - 4, y - 7, 8, 13); ctx.fillRect(x - 1, y + 6, 3, 2);
    ctx.fillStyle = g.marque === "!" ? "#FFD34D" : "#FFFFFF"; ctx.fillRect(x - 4, y - 6, 8, 11); ctx.fillRect(x, y + 5, 1, 2);
    ctx.fillStyle = "#1C1F4A";
    if (g.marque === "!") { ctx.fillRect(x - 1, y - 4, 2, 5); ctx.fillRect(x - 1, y + 2, 2, 2); }
    else { ctx.fillRect(x - 2, y - 4, 4, 1); ctx.fillRect(x + 1, y - 3, 1, 2); ctx.fillRect(x - 1, y - 1, 2, 2); ctx.fillRect(x - 1, y + 2, 2, 1); }
  }
  // les oiseaux de la place : ils picorent, et s'envolent quand on approche
  var OISEAUX = [];
  for (var io = 0; io < 5; io++) OISEAUX.push({ x: hx - 7 + io * 1.3 + (io > 2 ? 9 : 0), y: RUE0 + .6 + (io % 3) * .5, vol: 0, d: io % 2 ? 1 : -1 });
  Q.forEach(function (q, k) { if (vieDe(k) === 1) for (var j = 0; j < 3; j++) OISEAUX.push({ x: 7 + alea(k * 5 + j, 11, LARG - 14) + j * .7, y: ZONES[k].y1 + .1 + j * .3, vol: 0, d: j % 2 ? 1 : -1 }); });
  function oiseaux(t, dt) {
    if (nuit > .5) return;
    OISEAUX.forEach(function (v, i) {
      if (!v.vol && Math.hypot(v.x - moi.x, v.y - moi.y) < 1.9) { v.vol = .01; v.sens = v.x > moi.x ? 1 : -1; bruit("oiseau"); }
      if (v.vol) { v.vol += dt; if (v.vol > 14 && Math.hypot(v.x - moi.x, v.y - moi.y) > 5) v.vol = 0; if (v.vol > 2.2) return; }
      var x = Math.round((v.x + (v.vol ? v.sens * v.vol * 5 : 0)) * TUILE), y = Math.round((v.y - (v.vol ? v.vol * 4.4 : 0)) * TUILE), bec = !v.vol && Math.sin(t / 340 + i * 2) > .55, d = v.vol ? v.sens : v.d;
      ctx.fillStyle = "#4B4658"; ctx.fillRect(x - 2, y - 3, 5, 3); ctx.fillRect(x + (d > 0 ? 2 : -3), y - (bec ? 2 : 5), 2, 2);
      ctx.fillStyle = "#E8B04A"; ctx.fillRect(x + (d > 0 ? 4 : -4), y - (bec ? 1 : 4), 1, 1);
      ctx.fillStyle = "#8D87A0"; if (v.vol) { var h = Math.sin(t / 45 + i) > 0; ctx.fillRect(x - 3, y - (h ? 6 : 1), 6, 2); } else ctx.fillRect(x - 1, y - 2, 3, 1);
    });
  }
  function etiqueterGens(ox, oy, e, t) {
    GENS.concat(PASSANTS).forEach(function (g) {
      var haut = g.y * TUILE - (g.marque ? 50 : 32), d = Math.hypot(g.x - moi.x, g.y - moi.y);
      placer(g.nom, g.x, haut, ox, oy, e, d < 3.4 && !dialogueOuvert && !g.bulle);
      if (g.bulle) { if (t > g.finBulle) { g.bulle.remove(); g.bulle = null; } else placer(g.bulle, g.x, haut - 15 / e, ox, oy, e, !dialogueOuvert); }
    });
  }
  // chacun sa place : les boutons d'abord, puis le panneau devant soi, les autres panneaux, les noms du plus proche
  // au plus loin. Ce qui passerait dessous s'efface ; le panneau qu'on a devant soi monte au-dessus des têtes.
  var BOUTONS = ".vl-objectif,.vl-lieux,.vl-son,.vl-ensemble,.vl-ou,.vl-a,.vl-invite,.vl-aide,.vl-annonce,.vl-reagir>button,.vl-dial-boite,.vl-dial-port";
  function ranger(e, L, t) {
    if (!cadre || t > cadre.fin) {
      var b0 = racine.getBoundingClientRect();
      cadre = { fin: t + 140, r: [[-9, -9, L + 9, hautPx]] };
      [].forEach.call(o.racine.querySelectorAll(BOUTONS), function (n) {
        var b = n.getBoundingClientRect();
        if (b.width && getComputedStyle(n).visibility !== "hidden") cadre.r.push([b.left - b0.left, b.top - b0.top, b.right - b0.left, b.bottom - b0.top]);
      });
    }
    var pris = cadre.r.slice(), file = [], devant = [moi].concat(proche && proche.gens ? [proche.gens] : []), v = vue(), mx = (moi.x * TUILE - v.ox) * e, my = (moi.y * TUILE - v.oy) * e;
    // la taille d'une étiquette ne se relit que si elle a changé : relire la page à chaque image coûterait cher à un petit téléphone
    function ajouter(n, x, y, rang, et) {
      var cle = tailles + (et && et.panneau ? (et.pres ? "p" : "l") : n.textContent);
      if (n.cleTaille !== cle) { n.demi = n.offsetWidth / 2; n.haute = n.offsetHeight; n.cleTaille = n.demi ? cle : null; }
      file.push({ n: n, x: x, y: y, w: n.demi, h: n.haute, et: et, rang: rang * 1e4 + Math.hypot(x - mx, y - my) });
    }
    ETIQ.forEach(function (et) { if (et.el && et.vu) ajouter(et.el, et.sx, et.sy, et.pres ? 0 : et.panneau ? 1 : 2, et); });
    function nom(n, rang) { if (n && n.ici) ajouter(n, n.ici[0], n.ici[1], rang); }
    GENS.concat(PASSANTS).forEach(function (g) { nom(g.nom, 4); nom(g.bulle, 3); });
    Object.keys(AUTRES).forEach(function (id) { nom(AUTRES[id].nom, 4); nom(AUTRES[id].bulle, 3); });
    nom(maBulle.bulle, 3); nom(monNom, 2);
    file.sort(function (a, b) { return a.rang - b.rang; });
    function croise(p, b) { return Math.min(b[2], p[2]) - Math.max(b[0], p[0]) > 2 && Math.min(b[3], p[3]) - Math.max(b[1], p[1]) > 2; }
    function occupe(b) { return pris.some(function (p) { return croise(p, b); }); }
    // ceux qu'une étiquette ne doit pas cacher : l'élève, celui à qui il parle, et les hôtes, qui ne bougent pas
    var corps = devant.concat(GENS).map(function (g) { var x = (g.x * TUILE - v.ox) * e, y = (g.y * TUILE - v.oy) * e; return [x - 9 * e, y - 31 * e, x + 9 * e, y]; });
    function couvre(b) { return corps.some(function (c) { return croise(c, b); }); }
    file.forEach(function (f) {
      var et = f.et, x = f.x, y = f.y, libre = true;
      function boite(x, y) { return [x - f.w, y - f.h, x + f.w, y]; }
      function bonne(p) { var b = boite(p[0], p[1]); return !occupe(b) && !couvre(b); }
      if (et) {
        // entière à l'écran tant que son pied y est ; sinon elle attend qu'on approche
        if (x < -8 || x > L + 8) libre = false;
        else x = f.w * 2 > L - 12 ? L / 2 : Math.max(6 + f.w, Math.min(L - 6 - f.w, x));
        if (libre && et.panneau && !bonne([x, y])) {
          // le panneau devant soi se lit toujours : au-dessus des têtes, sinon un peu plus bas, sinon à côté de l'élève
          var tete = y;
          for (var i = 0; i < 3; i++) corps.forEach(function (c) { if (croise(c, boite(x, tete))) tete = c[1]; });
          var cote = [corps[0][2] + f.w + 2, corps[0][0] - f.w - 2].filter(function (c) { return c - f.w > 4 && c + f.w < L - 4; }), essais = [[x, tete]];
          var bas = function (c) { return cadre.r.reduce(function (m, p) { return p[3] < y && p[2] > c - f.w && p[0] < c + f.w ? Math.max(m, p[3] + 4 + f.h) : m; }, y); };
          if (et.pres) essais = essais.concat([[x, bas(x)]], cote.map(function (c) { return [c, y]; }), cote.map(function (c) { return [c, bas(c)]; }));
          var pres = essais.filter(function (p) { return Math.abs(p[1] - y) < 48 * e && !occupe(boite(p[0], p[1])); });
          // faute de mieux, devant un hôte : jamais devant l'élève, ni devant celui à qui il parle
          var place = pres.filter(bonne)[0] || (et.pres && pres.filter(function (p) { return !corps.slice(0, devant.length).some(function (c) { return croise(c, boite(p[0], p[1])); }); })[0]);
          if (place) { x = place[0]; y = place[1]; } else libre = false;
        } else if (libre) libre = bonne([x, y]);
        // il s'y rend en glissant
        var ex = x - f.x, ey = y - f.y;
        if (CALME || !et.vuAvant || Math.abs(ex - et.ex) + Math.abs(ey - et.ey) < 1) { et.ex = ex; et.ey = ey; } else { et.ex += (ex - et.ex) * .3; et.ey += (ey - et.ey) * .3; }
        et.vuAvant = libre;
        var tf = "translate(" + Math.round(f.x + et.ex) + "px," + Math.round(f.y + et.ey) + "px) translate(-50%,-100%)";
        if (tf !== et.tf) { et.tf = tf; f.n.style.transform = tf; }
        if (et.panneau) {
          // ses poteaux s'allongent, sauf s'ils passaient sur l'élève
          var porte = ey <= 0 && Math.abs(ex) < f.w * .4 && !croise(corps[0], [x - f.w, y, x + f.w, f.y]), p = porte ? Math.round(-ey) : 0;
          f.n.classList.toggle("leve", !porte);
          if (p !== et.p) { et.p = p; f.n.style.setProperty("--vl-p", p + "px"); }
        }
      } else if (f.n.joueur) {
        // le pseudo d'un joueur ne s'efface pas : il s'écarte. Il garde sa place tant qu'elle est libre, et n'en cherche une meilleure que de temps en temps
        var n = f.n, R = f.h + 2, garde = n.place, place2 = -1;
        var ou = function (k) { var p = PLACES_NOM[k], cx = Math.max(f.w + 3, Math.min(L - f.w - 3, x + p[0] * f.w * 2)); return [cx, p[1] >= 0 ? y - p[1] * R : y + 32 * e - p[1] * R + 1]; };
        var va = function (k) { var p = ou(k), b = boite(p[0], p[1]); return !occupe(b) && !(n !== monNom && croise(corps[0], b)); };
        if (x < -f.w || x > L + f.w || t < n.absent) libre = false;                // trop de monde ici : il attend un peu avant de revenir, sinon il clignoterait
        else {
          if (garde > 0 && t < n.revoir && va(garde)) place2 = garde;
          else { n.revoir = t + 900; for (var q = 0; q < PLACES_NOM.length; q++) if (va(q)) { place2 = q; break; } }
          libre = place2 >= 0;
          if (!libre) n.absent = t + 1400;
        }
        if (libre) {
          var o2 = ou(place2), dx = o2[0] - x, dy = o2[1] - y; n.place = place2;
          if (CALME || !n.pose) { n.dx = dx; n.dy = dy; } else { n.dx += (dx - n.dx) * .18; n.dy += (dy - n.dy) * .18; }
          if (Math.abs(n.dx - dx) + Math.abs(n.dy - dy) < 1) { n.dx = dx; n.dy = dy; }
          n.style.transform = "translate(" + Math.round(x + n.dx) + "px," + Math.round(y + n.dy) + "px) translate(-50%,-100%)";
          var fil = n.dy < -6 ? Math.round(-n.dy) : 0, fx = Math.round(Math.max(4 - f.w, Math.min(f.w - 4, -n.dx)));
          if (fil !== n.fil || (fil && fx !== n.fx)) { n.fil = fil; n.fx = fx; n.style.setProperty("--vl-f", fil + "px"); n.style.setProperty("--vl-fx", fx + "px"); }
          x = o2[0]; y = o2[1];
        }
        n.pose = libre;
      } else if (f.rang >= 4e4) libre = !occupe(boite(x, y));          // un nom s'efface ; une bulle, elle, se pose au-dessus de la précédente
      else {
        for (var k = 0; k < 5 && occupe(boite(x, y - k * (f.h + 3))); k++);
        if (k && k < 5) { y -= k * (f.h + 3); f.n.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-100%)"; }
      }
      if (libre) pris.push(boite(x, y));
      // pour ne pas clignoter en marchant, elle ne revient qu'une fois sa place libre pour de bon
      if (!libre) f.n.depuis = t; else if (f.n.depuis && t - f.n.depuis < 220) libre = false;
      f.n.classList.toggle("cache", !libre);
    });
  }
  function dire(qui, texte) {
    var g = GENS.concat(PASSANTS).filter(function (x) { return x.f === qui; })[0];
    if (!g) return;
    if (!g.bulle) { g.bulle = el("div", { class: "vl-reaction" }); calque.appendChild(g.bulle); }
    g.bulle.textContent = texte; g.finBulle = performance.now() + 5200;
  }

  function redimensionner() {
    var b = racine.getBoundingClientRect(), w = Math.max(1, b.width), h = Math.max(1, b.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    toile.width = Math.round(w * dpr); toile.height = Math.round(h * dpr);
    var cible = w < 620 ? 13 : 20;
    zoom = Math.max(1, Math.min(8, Math.floor(Math.min(toile.width / (cible * TUILE), toile.height / (9 * TUILE)))));
    // la taille des panneaux suit celle d'une tuile à l'écran, dans des bornes lisibles
    var t = TUILE * zoom / dpr;
    racine.style.setProperty("--vl-t", t + "px");
    racine.style.setProperty("--vl-f", (w < 340 ? 13 : Math.max(14, Math.min(15.5, t * .36))) + "px");
    racine.style.setProperty("--vl-l", Math.max(150, Math.min(200, t * 4.4)) + "px");
    // ce que les boutons prennent en haut et en bas : la carte peut glisser d'autant, et rien ne reste coincé dessous
    hautPx = (o.bandeau && o.bandeau.offsetHeight) || o.hautPx || 0;
    o.racine.style.setProperty("--vl-haut", hautPx + "px");
    petit = t < 40;
    if (petit) racine.style.setProperty("--vl-l", (w < 340 ? 138 : Math.round(Math.max(150, Math.min(176, w * .44)))) + "px");
    if (petit && h > w && w >= 340) racine.style.setProperty("--vl-lp", Math.round(Math.min(230, w * .64)) + "px"); else racine.style.removeProperty("--vl-lp");
    margeH = 0;
    [".vl-objectif", ".vl-lieux"].forEach(function (q) { var n = racine.querySelector(q); if (n) margeH = Math.max(margeH, n.offsetTop + n.offsetHeight + 6); });
    margeB = h > 480 && boutonA.offsetWidth ? (petit ? 142 : 116) : 60;
    camPrec = null; cadre = null; tailles++;
  }
  // la vue : la caméra suit le personnage, au milieu de ce que les boutons laissent libre
  var petit = false, margeH = 0, margeB = 0, cadre = null, bas = null, tailles = 1;
  function vue() {
    var vw = toile.width / zoom, vh = toile.height / zoom, e = zoom / dpr, mi = Math.max(0, margeH - 60) / 2, b = bas === null ? mi : bas, mh = margeH / e, mb = (margeB + Math.max(0, mi - b)) / e;
    var ox = monde.width < vw ? (monde.width - vw) / 2 : Math.max(0, Math.min(monde.width - vw, cam.x * TUILE - vw / 2));
    var oy = monde.height + mh + mb < vh ? (monde.height + mb - mh - vh) / 2 : Math.max(-mh, Math.min(monde.height + mb - vh, cam.y * TUILE - vh / 2 - b / e));
    return { ox: Math.round(ox), oy: Math.round(oy), vw: vw, vh: vh, e: e };
  }
  // au-delà de la carte : la forêt continue en haut, la haie en bas
  function lisiere(sorte, y, fin, pas, ox, vw) {
    var r = DECO[sorte].r, im = DECO[sorte].img === "decor" ? IMG.decor : DECO[sorte].img;
    if (im.ok) for (var k = 0; y < fin; y += pas, k++) for (var x = k % 2 ? 0 : -16; x < monde.width; x += sorte === "bord" ? 32 : 16)
      if (x + r[2] > ox && x < ox + vw) ctx.drawImage(im, r[0], r[1], r[2], r[3], x, y - r[3], r[2], r[3]);
  }
  var dernier = 0, camPrec = null, dernierePos = 0, prochainCri = 0, dernierPas = 0, dernierDt = 0, leveLesYeux = 0;
  function boucle(t) {
    if (!vivant) return;
    if (!racine.isConnected) { detruire(); return; }
    requestAnimationFrame(boucle);
    var dt = Math.min(.05, (t - dernier) / 1000); dernier = t; dernierDt = dt;
    lireHeure(t);
    avancer(dt); vivre(dt);
    if (MOI.animal) suivreMaitre(moi, moi.x, moi.y, moi.dir, dt);
    if (o.bruit && t > prochainCri) { if (prochainCri) bruit(nuit > .5 ? "grillon" : "oiseau"); prochainCri = t + 5000 + Math.random() * 9000; }
    if (ENS) {
      animerAutres(dt);
      var cleP = moi.x.toFixed(2) + "," + moi.y.toFixed(2) + "," + moi.dir;
      if (t - envoi > 190 && cleP !== dernierEnvoi) { envoi = t; dernierEnvoi = cleP; ENS.surBouge(+moi.x.toFixed(2), +moi.y.toFixed(2), moi.dir); }
    }
    dessiner(t);
    if (o.surPosition && !passage && t - dernierePos > 600) { dernierePos = t; o.surPosition(api.pos()); }
  }
  // ce qu'on a devant soi : au-dessus de sa tuile, sinon la façade qu'on longe, sinon un panneau à côté
  function poiEn(x, y) { return y >= 0 && y < HAUT && x >= 0 && x < LARG && poiA[y][x] >= 0 ? POI[poiA[y][x]] : null; }
  function facadeEn(cx, cy, marge) { return BATIMENTS.filter(function (b) { return cy === b.devant.y && (marge === undefined ? cx >= b.zone.x0 && cx <= b.zone.x1 : Math.abs(cx - b.devant.x) <= marge); })[0] || null; }
  function devantMoi() {
    var cx = Math.floor(moi.x), cy = Math.floor(moi.y);
    var face = poiEn(cx + (moi.dir === 1 ? -1 : moi.dir === 2 ? 1 : 0), cy + (moi.dir === 3 ? -1 : moi.dir === 0 ? 1 : 0));
    if (face && face.gens) return face;
    var pp = passantDevant();
    if (pp) return pp.poi;
    return poiEn(cx, cy - 1) || facadeEn(cx, cy) || poiEn(cx - 1, cy) || poiEn(cx + 1, cy);
  }
  function porteDevant() { var b = facadeEn(Math.floor(moi.x), Math.floor(moi.y), 1); return b && b.lieu.entrable ? b : null; }
  function enModal() { return pause || !!dialogueOuvert || passage || !!document.querySelector(".av-modal") || !!racine.querySelector(".vl-liste"); }
  function avancer(dt) {
    var dx = 0, dy = 0;
    if (enModal()) { chemin = null; }
    else if (chemin && chemin.length) {
      var but = chemin[0], ex = but[0] - moi.x, ey = but[1] - moi.y, d = Math.hypot(ex, ey);
      if (d < .16) {
        chemin.shift();
        if (!chemin.length) {
          chemin = null;
          if (arrivee) { var pa = arrivee; arrivee = null; regarder(pa); proche = pa; majInvite(); if (pa.lieu.entrable) { ouvrir(); return; } }
        }
      }
      else { dx = ex / d; dy = ey / d; }
    } else {
      if (touches.gauche) dx -= 1; if (touches.droite) dx += 1;
      if (touches.haut) dy -= 1; if (touches.bas) dy += 1;
      if (joy.x || joy.y) { dx = joy.x; dy = joy.y; }
      var n = Math.hypot(dx, dy); if (n > 1) { dx /= n; dy /= n; }
      if (dx || dy) { chemin = null; arrivee = null; }
    }
    if (dx || dy) {
      var vit = arrivee || touches.course ? COURSE : MARCHE, y0m = moi.y;
      glisser(dx * vit * dt, 0); glisser(0, dy * vit * dt);
      moi.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
      moi.marche += dt * (vit > MARCHE ? 10 : 7);
      // comme dans les vieux RPG : on pousse vers la porte, et l'on entre (à une tuile près)
      if (!chemin && dy < -.5 && moi.y === y0m && porteDevant()) poussee += dt; else poussee = 0;
      if (poussee > .12) { poussee = 0; proche = porteDevant(); majInvite(); ouvrir(); return; }
    } else { if (!passage) moi.marche = 0; poussee = 0; }
    if (passage && passage.porte) { moi.dir = 3; moi.y -= dt * 3.4; moi.marche += dt * 9; }
    moi.pas = moi.marche ? Math.floor(moi.marche) % 4 : 0;
    if (moi.pas % 2 && moi.pas !== dernierPas) bruit(pave(Math.floor(moi.x), Math.floor(moi.y)) ? "pas" : "herbe");
    dernierPas = moi.pas;
    // la caméra : un peu plus bas que le milieu (les boutons sont en haut) ; et pendant une conversation, au-dessus de la boîte
    var mi = Math.max(0, margeH - 60) / 2;
    if (dialogueOuvert) mi = Math.min(mi, dialogueOuvert.boite.getBoundingClientRect().top - racine.getBoundingClientRect().top - 30 - toile.height / dpr / 2);
    bas = bas === null || CALME ? mi : bas + (mi - bas) * Math.min(1, dt * 7);
    var haussee = performance.now() < leveLesYeux;                 // un bâtiment se réveille : le regard monte vers lui
    cam.x += (moi.x - cam.x) * Math.min(1, dt * 7); cam.y += (moi.y - (haussee ? 2.7 : 0) - cam.y) * Math.min(1, dt * (haussee ? 2.6 : 7));
    var p = devantMoi();
    if (p !== proche) { proche = p; majInvite(); }
    // le quartier où l'on se trouve
    var z = -1;
    ZONES.forEach(function (zz, i) { if (moi.y >= zz.y0 && moi.y < zz.y1 + 1) z = i; });
    if (z !== zoneIci) { zoneIci = z; majQuartier(); }
  }
  function dessiner(t) {
    var v = vue(), ox = v.ox, oy = v.oy, vw = v.vw, vh = v.vh;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#10122B"; ctx.fillRect(0, 0, toile.width, toile.height);
    ctx.setTransform(zoom, 0, 0, zoom, -ox * zoom, -oy * zoom);
    ctx.drawImage(monde, 0, 0);
    if (oy < 0) lisiere("bord", 16 * Math.floor(oy / 16), 17, 16, ox, vw);
    BATIMENTS.forEach(function (b) { if (b.allume || (b.fete && t < b.fete)) halo(b, t); });
    oiseaux(t, dernierDt);
    // tout le monde, du plus au fond au plus devant
    var gens = [{ y: moi.y, x: moi.x, A: MOI, d: moi.dir, pas: moi.pas }], k = 0;
    function bete(a, A) { if (A.animal && a.animal) gens.push({ y: a.animal.y, x: a.animal.x, bete: A.animal, d: a.animal.d, pas: a.animal.marche ? Math.floor(a.animal.marche) % 2 : 0 }); }
    bete(moi, MOI);
    GENS.concat(PASSANTS).forEach(function (g) { gens.push({ y: g.y, x: g.x, A: g.A, d: g.dir, pas: g.marche ? Math.floor(g.marche) % 4 : 0 }); });
    Object.keys(AUTRES).forEach(function (id) { var a = AUTRES[id]; if (a.x !== null && !a.b) { gens.push({ y: a.y, x: a.x, A: a.A, d: a.d, pas: a.marche ? Math.floor(a.marche) % 4 : 0 }); bete(a, a.A); } });
    gens.sort(function (a, b) { return a.y - b.y; });
    gens.forEach(function (g) {
      for (; k < OBJETS.length && OBJETS[k].base <= g.y * TUILE + 5; k++) dessinerObjet(OBJETS[k], ox, oy, vw, vh);
      if (g.bete) window.VillePerso.ANIMAUX[g.bete](ctx, Math.round(g.x * TUILE), Math.round(g.y * TUILE + 6), g.d === 1 ? -1 : 1, g.pas, t);
      else personnage(ctx, g.A, g.x * TUILE, g.y * TUILE + 6, g.d, g.pas);
    });
    for (; k < OBJETS.length; k++) dessinerObjet(OBJETS[k], ox, oy, vw, vh);
    if (oy + vh > monde.height) lisiere("haie", monde.height + 13, oy + vh + 27, 10, ox, vw);
    fanions(ox, oy, vw, vh, t);
    fumee(MAISON.cx + 13, MAISON.haut + 12, t);
    BATIMENTS.forEach(function (b) { sommeil(b, t); });
    saison(ox, oy, vw, vh, t);
    eclairer(ox, oy, vw, vh, t);
    BATIMENTS.forEach(function (b) { if (b.allume || (b.fete && t < b.fete)) etincelles(b, t); });
    GENS.concat(PASSANTS).forEach(function (g) { if (g.marque) marque(g, t); });
    BATIMENTS.forEach(function (b) { if (b.lieu.ici) fleche(b.cx, b.haut, t); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // les étiquettes suivent la caméra
    etiqueterGens(ox, oy, zoom / dpr, t);
    if (ENS) etiqueterAutres(ox, oy, zoom / dpr, toile.width / dpr, toile.height / dpr, t);
    var cle = ox + "," + oy + "," + zoom + "," + Math.round(moi.x * 2) + "," + Math.round(moi.y * 2);
    if (cle !== camPrec) {
      camPrec = cle;
      var e = v.e, L = toile.width / dpr, H = toile.height / dpr;
      var mx = moi.x * TUILE, my = moi.y * TUILE;
      ETIQ.forEach(function (et) {
        if (!et.el) return;
        var sx = (et.x - ox) * e, sy = (et.y - oy) * e;
        et.vu = sx > -260 && sx < L + 260 && sy > -40 && sy < H + 260;
        et.el.style.display = et.vu ? "" : "none";
        if (!et.vu) return;
        et.sx = Math.round(sx); et.sy = Math.round(sy);
        // petit écran : le panneau se déplie quand on s'en approche (même rue, quelques pas)
        et.pres = et.panneau && Math.abs(mx - et.x) < 4.5 * TUILE && my - et.y > -2 * TUILE && my - et.y < 2.5 * TUILE;
        if (et.panneau) { et.el.classList.toggle("loin", petit && !et.pres); et.el.classList.toggle("pres", et.pres); }
      });
    }
    ranger(v.e, toile.width / dpr, t);
  }

  // ---------- l'interface : la bulle, le quartier, la liste ----------
  var invite = null;
  function majInvite() {
    if (invite) { invite.remove(); invite = null; }
    cadre = null;
    racine.classList.toggle("a-ouvrir", !!proche && !pause && !passage);
    if (pause || passage || !proche) return;
    var l = proche.lieu;
    invite = el("div", { class: "vl-invite" + (l.entrable ? "" : " gris"), onclick: ouvrir, text: (l.entrable ? "▸ " : "") + insecable(l.bulle) });
    racine.appendChild(invite);
  }
  var ou = el("div", { class: "vl-ou" });
  racine.appendChild(ou);
  function majQuartier(muet) {
    var z = ZONES[zoneIci];
    ou.innerHTML = "";
    if (!z) { ou.appendChild(el("small", { text: "La place" })); ou.appendChild(document.createTextNode(place.maison && place.maison.plaque ? place.maison.plaque.titre : "Ta maison")); return; }
    ou.appendChild(el("small", { text: z.q.sur })); ou.appendChild(document.createTextNode(z.q.nom));
    // à l'entrée d'un quartier, son nom s'annonce, comme dans les vieux RPG (la position se cache pendant ce temps)
    if (muet) return;
    var vieille = racine.querySelector(".vl-annonce"); if (vieille) vieille.remove();
    var a = el("div", { class: "vl-annonce", role: "status" }, [el("small", { text: z.q.sur }), el("b", { text: insecable(z.q.nom) })]);
    racine.appendChild(a);
    ou.style.visibility = "hidden";
    setTimeout(function () { a.remove(); if (!racine.querySelector(".vl-annonce")) ou.style.visibility = ""; }, 3000);
  }
  function ouvrir() {
    if (enModal() || !proche || !proche.lieu.entrable || performance.now() - finDial < 250) return;
    chemin = null; arrivee = null; touches = {};
    if (proche.gens) { regarder(proche); proche.gens.marque = proche.gens.passant ? proche.gens.marque : null; }
    if (o.surEntrer) o.surEntrer(proche.lieu, api);
  }
  // une conversation : les phrases s'écrivent une par une ; un toucher (ou Entrée) les complète, puis passe à la suivante.
  // opt : { nom, qui, portrait, pages: [texte ou { t, nom, qui, portrait }], choix: [{ texte, principal, action }], ton: "bien" | "mal", passer, surFin }
  var dialogueOuvert = null;
  function dialogue(opt) {
    if (dialogueOuvert) dialogueOuvert.fermer(true);
    chemin = null; arrivee = null; touches = {}; joy.x = joy.y = 0;
    racine.classList.add("parle");
    var texte = el("p", { class: "vl-dial-texte" }), choix = el("div", { class: "vl-dial-choix" }), suite = el("span", { class: "vl-dial-suite", "aria-hidden": "true", text: "▼" });
    var pages = (opt.pages || []).map(function (p) { return typeof p === "string" ? { t: p } : p; }), i = 0, ecrit = 0, minuteur = null;
    var nom = el("strong", { class: "vl-dial-nom" }), qui = el("small", { class: "vl-dial-qui" }), port = el("div", { class: "vl-dial-port", "aria-hidden": "true" });
    var passer = pages.length > 1 ? el("button", { class: "vl-dial-passer", type: "button", text: "Passer", onclick: function (e) { e.stopPropagation(); ctl.passer(); } }) : null;
    var bas = el("div", { class: "vl-dial-bas" }, [passer, suite]);
    var boite = el("div", { class: "vl-dial-boite" }, [nom, qui, texte, bas, choix]);
    var d = el("div", { class: "vl-dial " + (opt.ton || ""), role: "dialog", "aria-label": opt.nom || "Conversation", "aria-live": "polite" }, [port, boite]);
    // qui parle : celui de la page, sinon celui de la conversation
    function locuteur(p) {
      var x = p.nom ? p : opt;
      nom.textContent = x.nom || ""; qui.textContent = x.qui || ""; qui.style.display = x.qui ? "" : "none";
      port.style.display = x.portrait ? "" : "none"; if (x.portrait && port.firstChild !== x.portrait) { port.innerHTML = ""; port.appendChild(x.portrait); }
    }
    racine.appendChild(d); majInvite();
    function finDePage() { clearInterval(minuteur); minuteur = null; texte.textContent = insecable(pages[i].t); if (i === pages.length - 1 && opt.choix && opt.choix.length) proposer(); else suite.style.visibility = ""; }
    function poser() {
      var p = insecable((pages[i] = pages[i] || { t: "" }).t); ecrit = 0; suite.style.visibility = "hidden"; locuteur(pages[i]);
      if (CALME) { finDePage(); return; }
      // la phrase entière est déjà en place (invisible) : rien ne bouge pendant qu'elle s'écrit
      var vu = el("span"), reste = el("i", { text: p }); texte.textContent = ""; texte.appendChild(vu); texte.appendChild(reste);
      minuteur = setInterval(function () {
        ecrit += 2; vu.textContent = p.slice(0, ecrit); reste.textContent = p.slice(ecrit);
        if (ecrit % 6 === 0) bruit("voix");
        if (ecrit >= p.length) finDePage();
      }, 34);
    }
    function proposer() {
      bas.style.display = "none"; d.style.cursor = "default";
      if (choix.firstChild) return;
      opt.choix.forEach(function (c) { choix.appendChild(el("button", { type: "button", class: c.principal ? "principal" : null, text: c.texte, onclick: function (e) { e.stopPropagation(); ctl.fermer(); if (c.action) c.action(); } })); });
      choix.firstChild.focus({ preventScroll: true });
    }
    var ctl = {
      el: d, boite: boite,
      avancer: function () { if (minuteur) { finDePage(); return; } if (choix.firstChild) return; if (++i < pages.length) poser(); else ctl.fermer(); },
      passer: function () { if (opt.passer === "fermer" || !(opt.choix && opt.choix.length)) { ctl.fermer(); return; } clearInterval(minuteur); i = pages.length - 1; locuteur(pages[i]); finDePage(); },
      choisir: function (sens) { var l = [].slice.call(choix.children), k = l.indexOf(document.activeElement); if (l.length) l[(k + sens + l.length) % l.length].focus(); },
      fermer: function (vite) {
        if (dialogueOuvert !== ctl) return;
        clearInterval(minuteur); dialogueOuvert = null; racine.classList.remove("parle"); d.remove(); proche = null; finDial = performance.now();
        if (!vite && opt.surFin) opt.surFin();
      }
    };
    d.addEventListener("click", function () { ctl.avancer(); });
    dialogueOuvert = ctl; poser();
    return ctl;
  }
  var finDial = 0;
  // franchir une porte : l'écran se ferme, puis l'hôte affiche ce qu'il y a derrière
  function franchir(suite) {
    if (passage) return;
    passage = { porte: !!proche && proche.sorte === "batiment", x: moi.x, y: moi.y }; majInvite();
    if (passage.porte) bruit("porte");
    if (CALME) racine.appendChild(el("div", { class: "vl-fondu" })); else iris(false);
    setTimeout(suite, CALME ? 270 : 430);
  }
  // le cercle qui se ferme sur le personnage, ou qui s'ouvre autour de lui
  function iris(ouvre) {
    var q = vue(), r = el("i");
    r.style.left = Math.round((moi.x * TUILE - q.ox) * q.e) + "px"; r.style.top = Math.round((moi.y * TUILE - 10 - q.oy) * q.e) + "px";
    var v = el("div", { class: "vl-iris" + (ouvre ? " ouvre" : "") }, [r]);
    racine.appendChild(v);
    if (ouvre) setTimeout(function () { v.remove(); }, 640);
  }
  racine.appendChild(el("button", { class: "vl-lieux", type: "button", "aria-label": "Les lieux de la ville", onclick: ouvrirListe }, ["☰", el("span", { text: " Les lieux" })]));
  if (o.objectif) {
    var pObj = POI.filter(function (p) { return p.sorte === "batiment" && p.lieu.id === o.objectif.lieu; })[0];
    if (pObj) {
      racine.classList.add("a-objectif");
      racine.appendChild(el("button", { class: "vl-objectif", type: "button", "aria-label": "Y aller : " + o.objectif.texte, onclick: function (e) { e.currentTarget.blur(); allerOuvrir(pObj); } }, [el("span", { text: "▶ " + o.objectif.texte })]));
    }
  }
  function ouvrirListe() {
    if (racine.querySelector(".vl-liste")) return;
    var dedans = el("div", { class: "dedans" }, [el("h2", { text: "Les lieux de la ville" }),
      el("p", { class: "sous", text: "La même ville, en liste : choisis un lieu, tu arrives devant sa porte." })]);
    var fond = el("div", { class: "vl-liste" }, [dedans]);
    function bouton(p, haut, titre, bas) {
      return el("button", { class: "lieu" + (p.lieu.entrable ? "" : " eteint"), type: "button", onclick: function () { fond.remove(); deposer(p); } },
        [haut ? el("b", { text: haut }) : null, el("span", { text: titre }), bas ? el("em", { text: bas }) : null]);
    }
    dedans.appendChild(el("h3", { text: "La place" }));
    POI.forEach(function (p) {
      if (p === MAISON || (p.sorte !== "batiment" && !p.quartier && ["puits", "fontaine", "defi", "boutique", "livre"].indexOf(p.sorte) >= 0 && isPlace(p)))
        dedans.appendChild(bouton(p, null, p.lieu.plaque ? p.lieu.plaque.titre : p.lieu.bulle, p.lieu.plaque && p.lieu.plaque.bas));
    });
    Q.forEach(function (q) {
      dedans.appendChild(el("h3", { text: q.sur + " · " + q.nom }));
      BATIMENTS.forEach(function (b) {
        if (b.quartier !== q) return;
        var pl = b.lieu.plaque || {};
        dedans.appendChild(bouton(b, pl.sur, pl.titre || b.lieu.bulle, pl.bas));
      });
      (q.haltes || []).forEach(function (h) {
        var p = POI.filter(function (x) { return x.lieu === h; })[0];
        if (p) dedans.appendChild(bouton(p, null, h.plaque ? h.plaque.titre : h.bulle, h.plaque && h.plaque.bas));
      });
    });
    dedans.appendChild(el("button", { class: "fermer", type: "button", text: "Retour à la ville", onclick: function () { fond.remove(); } }));
    racine.appendChild(fond);
  }
  function reagirMoi(k) { if (!ENS || !ENS.reactions[k]) return; bulleReaction(maBulle, k); ENS.surReaction(k); }
  if (ENS) {
    var zoneR = el("div", { class: "vl-reagir ferme" });
    ENS.reactions.forEach(function (r, k) { zoneR.appendChild(el("button", { class: "choix", type: "button", text: r.icone + " " + r.texte, onclick: function (e) { e.currentTarget.blur(); zoneR.classList.add("ferme"); reagirMoi(k); } })); });
    zoneR.appendChild(el("button", { type: "button", text: "💬 Réagir", "aria-label": "Réagir", onclick: function (e) { e.currentTarget.blur(); zoneR.classList.toggle("ferme"); } }));
    racine.appendChild(zoneR);
  }
  function isPlace(p) { return p.devant.y <= RUE0; }
  racine.appendChild(el("p", { class: "vl-aide", text: o.aide || "Flèches ou ZQSD pour marcher, Maj pour courir · avance vers une porte, ou clique un bâtiment, pour entrer" }));

  // ---------- l'intérieur d'un bâtiment : le décor, et ce que l'hôte y met ----------
  var interieurOuvert = null;
  function interieur(opt) {
    if (interieurOuvert) interieurOuvert.fermer(true);
    pause = true; chemin = null; touches = {}; majInvite();
    var e = el("div", { class: "vl-dedans", role: "dialog", "aria-label": opt.titre || "" });
    e.style.backgroundImage = "url(" + base + (opt.fond || "interieur") + ".png)";
    var corps = el("div", { class: "vl-dedans-corps" });
    var sortirB = el("button", { class: "vl-dedans-sortir", type: "button", text: "Sortir ✕" });
    e.appendChild(el("div", { class: "vl-dedans-titre" }, [opt.sur ? el("small", { text: opt.sur }) : null, el("span", { text: opt.titre || "" })]));
    e.appendChild(sortirB); e.appendChild(corps);
    racine.appendChild(e);
    var ctl = {
      el: e, corps: corps,
      remplacer: function (n) { corps.innerHTML = ""; if (n) corps.appendChild(n); },
      fermer: function (vite) {
        if (interieurOuvert !== ctl) return;
        interieurOuvert = null;
        if (opt.surFermer) opt.surFermer();
        if (vite) e.remove(); else { e.classList.add("sortie"); setTimeout(function () { e.remove(); }, 250); }
        pause = false; moi.dir = 0; proche = null;
      }
    };
    sortirB.addEventListener("click", function () { ctl.fermer(); });
    if (opt.contenu) corps.appendChild(opt.contenu);
    interieurOuvert = ctl;
    return ctl;
  }

  // ---------- les commandes ----------
  var CLES = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "haut", ArrowDown: "bas", q: "gauche", a: "gauche", d: "droite", z: "haut", w: "haut", s: "bas" };
  function surTouche(e) {
    if (!vivant || e.altKey || e.ctrlKey || e.metaKey) return;
    var cible = e.target;
    if (cible && /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName)) return;
    if (interieurOuvert) { if (e.key === "Escape" && !document.querySelector(".av-modal")) { e.preventDefault(); interieurOuvert.fermer(); } return; }
    var liste = racine.querySelector(".vl-liste");
    if (liste) { if (e.key === "Escape") liste.remove(); return; }
    if (document.querySelector(".av-modal")) return;
    if (dialogueOuvert) {
      var surBouton = cible && cible.tagName === "BUTTON" && dialogueOuvert.el.contains(cible);
      if (e.key === "Escape") { e.preventDefault(); dialogueOuvert.fermer(); }
      else if ((e.key === "Enter" || e.key === " ") && !surBouton) { e.preventDefault(); if (!e.repeat) dialogueOuvert.avancer(); }
      else if (/^Arrow(Up|Left)$/.test(e.key)) { e.preventDefault(); dialogueOuvert.choisir(-1); }
      else if (/^Arrow(Down|Right)$/.test(e.key)) { e.preventDefault(); dialogueOuvert.choisir(1); }
      return;
    }
    touches.course = e.shiftKey ? 1 : 0;
    if (e.key === "Enter" || e.key === " ") {
      if (cible && cible !== document.body && /^(BUTTON|A)$/.test(cible.tagName)) return;      // un bouton a le focus : c'est lui qu'on active
      if (proche && !e.repeat) { e.preventDefault(); ouvrir(); }
      return;
    }
    var k = CLES[e.key] || CLES[(e.key || "").toLowerCase()];
    if (k) { if (!e.repeat || touches[k] || Date.now() - neLe > 500) touches[k] = 1; chemin = null; arrivee = null; e.preventDefault(); }
  }
  var neLe = Date.now();                              // une flèche encore tenue au retour d'un niveau ne fait pas rentrer aussitôt
  function surRelache(e) { if (e.key === "Shift") touches.course = 0; var k = CLES[e.key] || CLES[(e.key || "").toLowerCase()]; if (k) touches[k] = 0; }
  function surFlou() { touches = {}; }
  window.addEventListener("keydown", surTouche);
  window.addEventListener("keyup", surRelache);
  window.addEventListener("blur", surFlou);
  window.addEventListener("resize", redimensionner);
  toile.addEventListener("click", clicVille);
  function clicVille(e) {
    if (enModal()) return;
    var b = toile.getBoundingClientRect(), v = vue();
    var mx = (e.clientX - b.left) / v.e + v.ox, my = (e.clientY - b.top) / v.e + v.oy;
    var px = mx / TUILE, py = my / TUILE, qui = PASSANTS.filter(function (g) { return Math.abs(px - g.x) < .75 && py > g.y - 1.9 && py < g.y + .5; })[0];
    if (qui) { rejoindre(qui); return; }
    allerVers(Math.floor(px), Math.floor(py));
  }
  function rejoindre(g) {
    g.appele = performance.now() + 9000; g.marche = 0;
    if (Math.hypot(g.x - moi.x, g.y - moi.y) < 1.4) { chemin = null; regarder(g.poi); proche = g.poi; majInvite(); ouvrir(); return; }
    var cx = Math.floor(g.x), cy = Math.floor(g.y), but = null;
    [[moi.x < g.x ? -1 : 1, 0], [moi.x < g.x ? 1 : -1, 0], [0, 1], [0, -1]].some(function (d) { if (solide(cx + d[0], cy + d[1])) return false; but = { x: cx + d[0], y: cy + d[1] }; return true; });
    var c = but && chercherChemin(but.x, but.y);
    if (c) { chemin = c; g.poi.devant = but; arrivee = g.poi; }
  }
  var zoneJoy = el("div", { class: "vl-joy" }, [el("i")]), boutonA = el("button", { class: "vl-a", type: "button", text: "A", "aria-label": "Ouvrir" });
  racine.appendChild(zoneJoy); racine.appendChild(boutonA);
  boutonA.addEventListener("click", ouvrir);
  var rond = zoneJoy.firstChild, doigt = null, jx0 = 0, jy0 = 0, jt0 = 0, jGlisse = false;
  zoneJoy.addEventListener("pointerdown", function (e) {
    doigt = e.pointerId; jx0 = e.clientX; jy0 = e.clientY; jt0 = Date.now(); jGlisse = false; chemin = null; arrivee = null;
    var r = zoneJoy.getBoundingClientRect(); rond.style.left = (jx0 - r.left) + "px"; rond.style.top = (jy0 - r.top) + "px";
    zoneJoy.classList.add("actif");
    try { zoneJoy.setPointerCapture(e.pointerId); } catch (x) {}
  });
  zoneJoy.addEventListener("pointermove", function (e) {
    if (e.pointerId !== doigt) return;
    var dx = e.clientX - jx0, dy = e.clientY - jy0, n = Math.hypot(dx, dy), R0 = 48, f = n > R0 ? R0 / n : 1;
    rond.style.setProperty("--dx", (dx * f) + "px"); rond.style.setProperty("--dy", (dy * f) + "px");
    if (n > 8) jGlisse = true;
    joy.x = n > 8 ? dx * f / R0 : 0; joy.y = n > 8 ? dy * f / R0 : 0;
  });
  ["pointerup", "pointercancel"].forEach(function (t) {
    zoneJoy.addEventListener(t, function (e) { if (e.pointerId !== doigt) return; doigt = null; joy.x = joy.y = 0; zoneJoy.classList.remove("actif"); rond.style.setProperty("--dx", "0px"); rond.style.setProperty("--dy", "0px");
      if (t === "pointerup" && !jGlisse && Date.now() - jt0 < 350) toucher(e); });
  });
  // sous la manette, il y a la ville : un panneau, sinon la carte
  function toucher(e) {
    zoneJoy.style.pointerEvents = "none";
    var sous = document.elementFromPoint(e.clientX, e.clientY);
    zoneJoy.style.pointerEvents = "";
    if (sous && sous !== toile && racine.contains(sous)) sous.click(); else clicVille(e);
  }

  function detruire() {
    if (!vivant) return;
    vivant = false;
    window.removeEventListener("keydown", surTouche);
    window.removeEventListener("keyup", surRelache);
    window.removeEventListener("blur", surFlou);
    window.removeEventListener("resize", redimensionner);
    if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener("loadingdone", surPolice);
    if (racine.isConnected) racine.remove();
    if (window.__ville === api) window.__ville = null;
  }

  var api = {
    interieur: interieur, detruire: detruire, ouvrirListe: ouvrirListe, franchir: franchir,
    dialogue: dialogue, dire: dire, reveiller: reveiller,
    entrer: function (id) { var b = batimentDe(id); if (b) allerOuvrir(b); },
    marquer: function (qui, m) { GENS.concat(PASSANTS).forEach(function (g) { if (g.f === qui) g.marque = m; }); },
    gens: function () { return GENS.concat(PASSANTS).map(function (g) { return { nom: g.f.nom, f: g.f, x: g.x, y: g.y, marque: g.marque, passant: !!g.passant, devant: g.poi.devant }; }); },
    parler: function (nom) { var g = GENS.concat(PASSANTS).filter(function (x) { return x.f.nom === nom; })[0]; if (!g) return; if (g.passant) rejoindre(g); else allerOuvrir(g.poi); },
    eveil: function (id) { var b = batimentDe(id); return b ? +b.eveil.toFixed(2) : null; }, lumiere: function () { return { nuit: +nuit.toFixed(2), aurore: +aurore.toFixed(2), saison: SAISON }; },
    autre: autre, oter: oter, allumer: allumer, classe: classe,
    reagir: function (id, k) { if (AUTRES[id]) bulleReaction(AUTRES[id], k); },
    autres: function () { return Object.keys(AUTRES).map(function (id) { var a = AUTRES[id]; return { id: id, pseudo: a.nom.textContent, x: a.x, y: a.y, b: a.b }; }); },
    pos: function () { var q = passage || moi; return { x: +q.x.toFixed(2), y: +q.y.toFixed(2), dir: moi.dir }; },
    // pour les essais automatiques
    ecran: function () { var v = vue(); return { x: Math.round((moi.x * TUILE - v.ox) * v.e), pied: Math.round((moi.y * TUILE - v.oy) * v.e), haut: Math.round(30 * v.e) }; },
    poser: function (x, y) { moi.x = x; moi.y = y; cam.x = x; cam.y = y; chemin = null; },
    aller: allerVers, enChemin: function () { return !!(chemin && chemin.length); },
    proche: function () { return proche ? proche.lieu.bulle : null; },
    ouvrir: ouvrir, solide: solide, taille: { l: LARG, h: HAUT },
    lieux: BATIMENTS.map(function (b) { return { id: b.lieu.id, etat: b.lieu.etat, devant: b.devant, zone: b.zone, bulle: b.lieu.bulle }; }),
    points: POI.map(function (p) { return { sorte: p.sorte, id: p.lieu.id, devant: p.devant, zone: p.zone, bulle: p.lieu.bulle, entrable: !!p.lieu.entrable }; }),
    dedans: function () { return !!interieurOuvert; },
    plan: function (eveille) {                         // eveille : tous les bâtiments en couleurs
      var c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = monde.width; c.height = monde.height; x.imageSmoothingEnabled = false; x.drawImage(monde, 0, 0);
      OBJETS.forEach(function (ob) { var e = ob.b && ob.b.eveil; if (e < 1 && eveille) ob.b.eveil = 1; tracer(x, ob); if (e < 1) ob.b.eveil = e; });
      return c.toDataURL();
    }
  };
  window.__ville = api;
  redimensionner();
  majQuartier(o.retour);
  function surPolice() { tailles++; }                 // les lettres du jeu viennent d'arriver : les étiquettes n'ont plus la même taille
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", surPolice);
  if (o.ouverture && !CALME) iris(true);
  requestAnimationFrame(boucle);
  return api;
}

window.VilleMoteur = { creer: creer, BATIMENTS: Object.keys(BAT).concat(window.VilleBatiments ? window.VilleBatiments.TYPES : []) };
})();
