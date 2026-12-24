/* La ville de l'année : le moteur (la carte, le dessin, la marche, les commandes, les panneaux, la liste des lieux,
   l'intérieur des bâtiments). Il sert à Réviser (reviser.html, #/ville/<classe>) et à la maquette (ville.html).

   L'hôte décrit la ville, déjà prête à afficher ; le moteur ne connaît ni les cours, ni la sauvegarde :
     VilleMoteur.creer({
       racine: un élément plein écran, base: "ville/",
       quartiers: [{ nom, sur, d: "histoire" | "geo",                    // un quartier par thème du programme
                     panneau: { bulle },                                  // le panneau à l'entrée de la rue
                     lieux: [{ id, monument, etat: "ouvert" | "ferme" | "chantier", ici, bulle, entrable,
                               plaque: { sur, titre, bas, cls },
                               cours: { id, bulle, entrable } }],         // un bâtiment par chapitre ; cours : ce qu'ouvre son panneau
                     haltes: [{ apres, id, bulle, entrable, plaque }] }],  // un puits de révision après le lieu n° apres
       place: { maison, gauche, droite, defi },                           // la place : la maison, le puits, la fontaine, le défi
       perso: { peau, cheveux, c, c2, sprite }, depart: { x, y } | { lieu: id },
       objectif: { lieu: id, texte },                                     // un bouton qui mène droit au lieu, et l'ouvre
       surEntrer(lieu), surPosition({ x, y }), hautPx: la hauteur du bandeau de l'hôte,
       ensemble: { surBouge(x, y, dir), surReaction(k), reactions: [{ icone, texte }] }   // la ville partagée (voir plus bas)
     })
   À plusieurs, l'hôte annonce ce que font les autres : autre(id, { pseudo, perso, x, y, d, b, prof }), oter(id), reagir(id, k),
   allumer(lieu, oui) et classe(lieu, texte). Le moteur ne connaît pas le réseau.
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
  "@import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap');",
  ".vl-racine{position:absolute;inset:0;overflow:hidden;background:#10122B;color:#fff;font-family:Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;--vl-t:48px;--vl-f:12px;--vl-l:150px}",
  ".vl-racine button{font:inherit;color:inherit;cursor:pointer}",
  ".vl-toile{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none}",
  ".vl-etiquettes{position:absolute;inset:0;pointer-events:none;overflow:hidden}",
  ".vl-etiquettes>div{position:absolute;left:0;top:0;will-change:transform}",
  ".vl-planche.cliquable,.vl-plaque.cliquable{pointer-events:auto;cursor:pointer}",
  // l'objectif : un geste, et le personnage y va
  ".vl-objectif{position:absolute;left:12px;top:calc(var(--vl-haut) + 10px);max-width:calc(100% - 150px);border:0;border-radius:12px;padding:8px 13px;background:#FFD34D;color:#1C1F4A;font-weight:800;font-size:14px;",
  "text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 0 #B88A00;z-index:2}",
  ".vl-racine button.vl-objectif{color:#1C1F4A}",
  ".vl-racine.a-objectif .vl-ou,.vl-racine.a-objectif .vl-annonce{top:calc(var(--vl-haut) + 54px)}",
  // le passage d'une porte
  ".vl-fondu{position:absolute;inset:0;background:#0B0A14;z-index:30;animation:vl-ferme .26s ease-in both}",
  "@keyframes vl-ferme{from{opacity:0}}",
  // les panneaux : planche de bois, lettres en pixels, deux poteaux
  ".vl-panneau{display:flex;flex-direction:column;align-items:center}",
  ".vl-planche{max-width:var(--vl-l);padding:4px 8px 5px;background:#EBD3A2;color:#3A2414;border:3px solid #6B4423;border-radius:5px;text-align:center;",
  "box-shadow:inset 0 -3px 0 rgba(107,68,35,.25),0 3px 0 rgba(0,0,0,.35);font:600 var(--vl-f)/1.2 'Pixelify Sans',Inter,system-ui,sans-serif}",
  ".vl-planche small{display:block;font-size:.82em;font-weight:700;opacity:.75;letter-spacing:.02em}",
  ".vl-planche b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-weight:700}",
  ".vl-planche em{display:block;font-style:normal;font-weight:700;margin-top:2px;color:#8A5A12}",
  ".vl-poteaux{width:46%;height:calc(var(--vl-t)*.42);border-left:4px solid #5A3A1E;border-right:4px solid #5A3A1E}",
  ".vl-panneau.quartier .vl-planche{max-width:calc(var(--vl-l)*1.45);font-size:calc(var(--vl-f)*1.12);border-top-width:7px;border-top-color:#9C3B2B}",
  ".vl-panneau.quartier.geo .vl-planche{border-top-color:#22738F}",
  ".vl-panneau.fini .vl-planche{background:#F6E2A6;border-color:#9C6B12}",
  ".vl-panneau.fini .vl-planche em{color:#2E7D4F}",
  ".vl-panneau.ferme .vl-planche,.vl-panneau.chantier .vl-planche{background:#D9CDB6;color:#5A4A3A}",
  ".vl-panneau.ici .vl-planche{border-color:#F5B82E;box-shadow:0 0 0 3px rgba(245,184,46,.55),0 3px 0 rgba(0,0,0,.35)}",
  // sur un petit écran, un panneau loin du personnage ne montre que son numéro
  ".vl-panneau.loin .vl-planche b,.vl-panneau.loin .vl-planche em{display:none}",
  ".vl-panneau.loin .vl-planche small{opacity:1;font-size:1em}",
  ".vl-plaque{padding:3px 8px;border-radius:999px;background:rgba(28,31,74,.88);color:#fff;font:600 var(--vl-f)/1.2 'Pixelify Sans',Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.35)}",
  ".vl-plaque.du{background:#C2414C}",
  // l'annonce du quartier, la position, la bulle, la liste
  ".vl-annonce{position:absolute;left:12px;top:calc(var(--vl-haut) + 10px);max-width:min(460px,calc(100% - 24px));background:#EBD3A2;color:#3A2414;border:4px solid #6B4423;border-radius:8px;",
  "padding:8px 14px 10px;box-shadow:0 5px 0 rgba(0,0,0,.4);font-family:'Pixelify Sans',Inter,system-ui,sans-serif;animation:vl-glisse 2.9s ease forwards;pointer-events:none;z-index:3}",
  ".vl-annonce small{display:block;font-size:13px;font-weight:700;opacity:.75}",
  ".vl-annonce b{display:block;font-size:20px;line-height:1.15}",
  "@keyframes vl-glisse{0%{transform:translateX(-110%)}9%{transform:none}85%{transform:none;opacity:1}100%{transform:translateX(-110%);opacity:0}}",
  ".vl-ou{position:absolute;left:12px;top:calc(var(--vl-haut) + 10px);max-width:calc(100% - 150px);background:rgba(20,23,63,.86);border-radius:12px;padding:6px 12px;font-weight:700;font-size:13px;",
  "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:2}",
  ".vl-ou small{color:#B9B6D9;font-weight:700;margin-right:6px}",
  ".vl-lieux{position:absolute;right:12px;top:calc(var(--vl-haut) + 10px);border:0;background:rgba(20,23,63,.9);border-radius:12px;padding:7px 12px;font-weight:800;font-size:14px;box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:2}",
  ".vl-invite{position:absolute;left:50%;bottom:calc(126px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:#FFD34D;color:#1C1F4A;font-weight:800;padding:9px 18px;",
  "border-radius:999px;box-shadow:0 4px 0 #B88A00;font-size:16px;text-align:center;animation:vl-monte .18s ease-out;cursor:pointer;z-index:2}",
  ".vl-invite.gris{background:#E4DFD3;box-shadow:0 4px 0 #9C968B;cursor:default}",
  "@keyframes vl-monte{from{transform:translate(-50%,8px);opacity:0}}",
  ".vl-aide{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);color:#B9B6D9;font-weight:700;font-size:13px;background:rgba(20,23,63,.8);padding:6px 14px;border-radius:999px;white-space:nowrap;z-index:1}",
  ".vl-liste{position:absolute;inset:0;background:rgba(10,12,32,.92);z-index:10;overflow:auto;padding:18px;padding-top:calc(var(--vl-haut) + 12px)}",
  ".vl-liste .dedans{max-width:560px;margin:0 auto}",
  ".vl-liste h2{font-size:22px;margin:0 0 4px}",
  ".vl-liste p.sous{color:#B9B6D9;font-weight:600;margin:0 0 14px}",
  ".vl-liste h3{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#B9B6D9;margin:16px 0 6px}",
  ".vl-liste button.lieu{display:block;width:100%;text-align:left;border:2px solid #3E4384;background:#2A2E68;border-radius:14px;padding:10px 14px;margin:0 0 8px;font-weight:700}",
  ".vl-liste button.lieu b{display:block;font-size:12px;color:#B9B6D9;font-weight:700}",
  ".vl-liste button.lieu em{display:block;font-style:normal;color:#FFD34D;font-size:13px;margin-top:2px}",
  ".vl-liste button.lieu.eteint{opacity:.6}",
  ".vl-liste .fermer{display:block;width:100%;border:0;border-radius:14px;padding:12px;font-weight:800;background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4;margin-top:10px}",
  // à plusieurs : les pseudos, les réactions, les élèves dans un bâtiment
  ".vl-nom{padding:1px 6px;border-radius:7px;background:rgba(20,23,63,.78);color:#fff;font:600 11px/1.35 'Pixelify Sans',Inter,system-ui,sans-serif;white-space:nowrap}",
  ".vl-nom.prof{background:#FFD34D;color:#1C1F4A}",
  ".vl-reaction{padding:3px 9px;border-radius:12px;background:#fff;color:#1C1F4A;font:800 13px/1.3 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.3)}",
  ".vl-dedans-nb{padding:2px 9px;border-radius:999px;background:#2E9E6A;color:#fff;font:800 12px/1.4 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.35)}",
  ".vl-planche u{display:block;text-decoration:none;font-weight:700;margin-top:1px;color:#22738F}",
  ".vl-panneau.loin .vl-planche u{display:none}",
  ".vl-panneau.allume .vl-planche{background:#FFE9A8;border-color:#D89A17}",
  ".vl-reagir{position:absolute;right:16px;bottom:16px;z-index:3;display:flex;flex-direction:column;align-items:flex-end;gap:8px}",
  ".vl-reagir>button{border:0;border-radius:14px;padding:9px 13px;background:rgba(20,23,63,.92);font-weight:800;font-size:15px;box-shadow:0 3px 0 rgba(0,0,0,.35)}",
  ".vl-reagir.ferme .choix{display:none}",
  "@media not all and (hover:hover) and (pointer:fine){.vl-reagir{right:20px;bottom:calc(136px + env(safe-area-inset-bottom))}.vl-racine.a-plusieurs .vl-invite{max-width:calc(100% - 130px);left:12px;transform:none;animation:none}}",
  // la manette tactile
  ".vl-joy{position:absolute;left:0;bottom:0;width:46%;height:42%;touch-action:none}",
  ".vl-joy i{position:absolute;opacity:0;transition:opacity .12s;width:104px;height:104px;border-radius:50%;border:3px solid rgba(255,255,255,.3);background:rgba(20,23,63,.4);transform:translate(-50%,-50%);pointer-events:none}",
  ".vl-joy.actif i{opacity:1}",
  ".vl-joy i::after{content:'';position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.75);transform:translate(var(--dx,0px),var(--dy,0px))}",
  ".vl-a{position:absolute;right:20px;bottom:calc(26px + env(safe-area-inset-bottom));width:92px;height:92px;border:0;border-radius:50%;background:#E2434F;box-shadow:0 6px 0 #A8242F;font-weight:800;font-size:17px;z-index:2}",
  ".vl-a:active{transform:translateY(3px);box-shadow:0 3px 0 #A8242F}",
  "@media (hover:hover) and (pointer:fine){.vl-joy,.vl-a{display:none}}",
  "@media (hover:none){.vl-aide{display:none}}",
  // l'intérieur d'un bâtiment
  ".vl-dedans{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:64px 12px calc(16px + env(safe-area-inset-bottom));",
  "background:#1A1410 center/cover no-repeat;image-rendering:pixelated;animation:vl-entre .45s ease-out}",
  ".vl-dedans::before{content:'';position:absolute;inset:0;background:linear-gradient(rgba(12,10,24,.1) 35%,rgba(12,10,24,.62));pointer-events:none}",
  ".vl-dedans>*{image-rendering:auto}",
  ".vl-dedans.sortie{animation:vl-sort .25s ease-in forwards}",
  "@keyframes vl-entre{from{opacity:0;transform:scale(1.08)}}",
  "@keyframes vl-sort{to{opacity:0}}",
  ".vl-dedans-titre{position:absolute;left:12px;top:12px;max-width:calc(100% - 130px);background:rgba(20,23,63,.92);border-radius:14px;padding:7px 14px;font-weight:800;font-size:15px;box-shadow:0 3px 0 rgba(0,0,0,.3)}",
  ".vl-dedans-titre small{display:block;font-size:11px;color:#B9B6D9;text-transform:uppercase;letter-spacing:.06em}",
  ".vl-dedans-sortir{position:absolute;right:12px;top:12px;border:0;border-radius:12px;padding:9px 14px;font-weight:800;background:rgba(20,23,63,.92);box-shadow:0 3px 0 rgba(0,0,0,.3);z-index:1}",
  ".vl-dedans-corps{position:relative;width:min(680px,100%);max-height:100%;display:flex;flex-direction:column}",
  ".vl-carte{background:#1C1F4A;border:4px solid #fff;border-radius:18px;padding:14px 18px 16px;box-shadow:0 8px 0 rgba(0,0,0,.4);overflow:auto;max-height:100%}",
  ".vl-carte small.sur{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.07em;color:#FFD34D}",
  ".vl-carte h2{margin:4px 0 6px;font-size:22px;line-height:1.2}",
  ".vl-carte p{margin:4px 0 0;color:#B9B6D9;font-weight:600}",
  ".vl-carte .rangee{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}",
  ".vl-bouton{flex:1 1 150px;min-height:48px;border:0;border-radius:14px;padding:11px 16px;font-weight:800;font-size:16px;background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4;color:#fff;text-align:center;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}",
  ".vl-bouton.gris{background:#2A2E68;box-shadow:0 4px 0 #141734}",
  ".vl-bouton.ok{background:#2E9E6A;box-shadow:0 4px 0 #1D6B47}",
  ".vl-bouton.ko{background:#C2414C;box-shadow:0 4px 0 #8A2731}",
  ".vl-bouton:active{transform:translateY(2px);box-shadow:none}",
  "@media (max-width:480px){.vl-invite{font-size:14px;padding:7px 14px;bottom:calc(132px + env(safe-area-inset-bottom))}.vl-annonce b{font-size:16px}.vl-ou{display:none}}",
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
function alea(x, y, n) { var h = (x * 73856093) ^ (y * 19349663); h = (h ^ (h >> 13)) >>> 0; return h % n; }

function creer(o) {
  styles();
  var base = o.base || "ville/", Q = o.quartiers || [], place = o.place || {};
  var racine = el("div", { class: "vl-racine" });
  o.racine.appendChild(racine);
  racine.style.setProperty("--vl-haut", (o.hautPx || 0) + "px");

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
  function poser(sorte, x, y, l, h) {
    for (var j = 0; j < h; j++) for (var i = 0; i < l; i++) mettre(x + i, y + j, "T");
    objet("decor", DEC[sorte], (x + l / 2) * TUILE, (y + h) * TUILE);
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
  function etiquette(noeud, wx, wy) { ETIQ.push({ el: noeud, x: wx, y: wy, panneau: !!noeud && noeud.classList.contains("vl-panneau") }); return noeud; }
  function cliquable(noeud, p) { noeud.classList.add("cliquable"); noeud.addEventListener("click", function () { allerOuvrir(p); }); return noeud; }
  function panneauHTML(pl, cls) {
    if (!pl) return null;
    return el("div", { class: "vl-panneau " + (cls || "") + " " + (pl.cls || "") }, [
      el("div", { class: "vl-planche" }, [pl.sur ? el("small", { text: pl.sur }) : null, el("b", { text: pl.titre || "" }), pl.bas ? el("em", { text: pl.bas }) : null]),
      el("i", { class: "vl-poteaux" })]);
  }

  // la lisière : sapins en haut et sur les côtés, une haie en bas
  for (var x1 = 0; x1 < LARG; x1++) { mettre(x1, 0, "m"); mettre(x1, 1, "m"); mettre(x1, HAUT - 1, "m"); }
  for (var y1 = 0; y1 < HAUT; y1++) { mettre(0, y1, "m"); mettre(1, y1, "m"); mettre(LARG - 2, y1, "m"); mettre(LARG - 1, y1, "m"); }
  for (var x2 = 0; x2 < LARG; x2 += 2) { objet("decor", DEC.sapin, (x2 + 1.5) * TUILE, TUILE); objet("decor", DEC.sapin, (x2 + .5) * TUILE, 2 * TUILE); }
  for (var y2 = 3; y2 < HAUT - 1; y2 += 2) { objet("decor", DEC.sapin, .5 * TUILE, (y2 + 1) * TUILE); objet("decor", DEC.sapin, (LARG - .5) * TUILE, (y2 + 1) * TUILE); }
  for (var x3 = 0; x3 < LARG; x3++) objet("decor", DEC.buisson, (x3 + .5) * TUILE, HAUT * TUILE + 3);
  // deux boulevards relient toutes les rues
  for (var y3 = 2; y3 < HAUT - 2; y3++) { mettre(2, y3, "d"); mettre(3, y3, "d"); mettre(LARG - 4, y3, "d"); mettre(LARG - 3, y3, "d"); }
  function rueHorizontale(ry) { for (var x = 2; x < LARG - 2; x++) { mettre(x, ry, "d"); mettre(x, ry + 1, "d"); } }

  // un bâtiment : sa porte sur la tuile (px, rue - 1), son dessin centré sur elle et posé au bord de la rue ;
  // il ne bloque que ce que son dessin couvre
  var BATIMENTS = [];
  function poserBatiment(px, rue, lieu, type, e) {
    var r = BAT[type] || BAT.generique, w = r[2] * e, h = r[3] * e, cx = (px + .5) * TUILE, g = cx - w / 2, d = cx + w / 2;
    var zone = { x0: Math.floor(g / TUILE), x1: Math.floor((d - 1) / TUILE), y0: rue - Math.ceil((h - 6) / TUILE), y1: rue - 1 };
    for (var y = zone.y0; y <= zone.y1; y++) for (var x = zone.x0; x <= zone.x1; x++)
      if (Math.min((x + 1) * TUILE, d - 4) - Math.max(x * TUILE, g + 4) >= 6) mettre(x, y, "b");
    var eteint = lieu.etat === "ferme" || lieu.etat === "chantier";
    objet("bat", r, cx, rue * TUILE, e, eteint ? .5 : 1, lieu);
    var p = pointInteret(lieu, "batiment", [[px, rue - 1]], { x: px, y: rue }, zone);
    p.haut = rue * TUILE - h; p.cx = cx;
    BATIMENTS.push(p);
    return p;
  }

  // ----- la place : la maison au centre ; à gauche le puits, à droite la fontaine ; le défi au bout -----
  rueHorizontale(RUE0);
  var hx = Math.floor(LARG / 2) - 1;
  var MAISON = poserBatiment(hx, RUE0, place.maison || { bulle: "Ta maison", entrable: false }, "maison", GRAND);
  if (MAISON.lieu.plaque) etiquette(cliquable(el("div", { class: "vl-plaque", text: MAISON.lieu.plaque.titre }), MAISON), MAISON.cx, MAISON.haut - 2);
  for (var y4 = RUE0 - 3; y4 < RUE0; y4++) for (var x4 = hx - 10; x4 < hx + 11; x4++) if (tuile(x4, y4) === "h") mettre(x4, y4, "d");
  poser("banc", hx + 4, RUE0 - 2, 2, 1); poser("banc", hx - 5, RUE0 - 2, 2, 1);
  function objetPlace(lieu, sorte, x, y, l, h) {
    poser(sorte, x, y, l, h);
    var tu = []; for (var i = 0; i < l; i++) tu.push([x + i, y + h - 1]);
    var po = pointInteret(lieu, sorte, tu, { x: x + (l > 1 ? 1 : 0), y: y + h }, { x0: x, y0: y - 1, x1: x + l - 1, y1: y + h - 1 });
    if (lieu.plaque) etiquette(cliquable(el("div", { class: "vl-plaque " + (lieu.plaque.cls || ""), text: lieu.plaque.titre }), po), (x + l / 2) * TUILE, (y + h) * TUILE - DEC[sorte][3] - 2);
  }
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
    });
    // entre deux bâtiments : un arbre devant (ou le puits d'une halte de révision), un autre au fond
    for (var i = 0; i < n - 1; i++) {
      var gx = bx + i * (CASE + ECART) + CASE + 1, sorte = alea(gx, ry, 3) ? "arbre" : "sapin";
      var h = haltes.filter(function (x) { return x.apres === i; })[0];
      if (h) objetPlace(h, "puits", gx, ry - 1, 1, 1); else poser(sorte, gx, ry - 1, 1, 1);
      poser(sorte === "arbre" ? "sapin" : "arbre", gx, ry - 5, 1, 1);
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
    var s = IMG.sol;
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
      var r = DEC.fleurs;
      mc.drawImage(IMG.decor, r[0], r[1], r[2], r[3], x3 * TUILE + 2, y3 * TUILE - 4, r[2], r[3]);
    }
  }
  function dessinerObjet(ob, ox, oy, vw, vh) {
    var r = ob.r, im = ob.img === "bat" ? IMG.batiments : IMG.decor;
    if (ob.x > ox + vw || ob.x + ob.w < ox || ob.y > oy + vh || ob.base < oy) return;
    if (ob.alpha < 1) ctx.globalAlpha = ob.alpha;
    if (im.ok) ctx.drawImage(im, r[0], r[1], r[2], r[3], ob.x, ob.y, ob.w, ob.h);
    else { ctx.fillStyle = ob.img === "bat" ? "#B9A88A" : "#3E8A4A"; ctx.fillRect(ob.x, ob.y, ob.w, ob.h); }
    ctx.globalAlpha = 1;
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
  // chaque apparence (couleurs, sens, pas) n'est dessinée qu'une fois
  var DESSINS = {};
  function couleur(v, defaut) { return /^#[0-9A-Fa-f]{6}$/.test(v || "") ? v : defaut; }
  function apparence(P) {
    P = P || {};
    return { peau: couleur(P.peau, "#EDB98A"), chev: couleur(P.cheveux, "#4A3526"), c: couleur(P.c, "#3E7CB1"), c2: couleur(P.c2, "#24527A"), sprite: P.sprite === "chevalier" ? "chevalier" : null };
  }
  function dessinCode(A, dir, pas) {
    var cle = [A.peau, A.chev, A.c, A.c2, dir, pas].join();
    if (DESSINS[cle]) return DESSINS[cle];
    var pc = document.createElement("canvas"), pcx = pc.getContext("2d"), po = document.createElement("canvas"), pox = po.getContext("2d");
    pc.width = po.width = 20; pc.height = po.height = 30;
    function r(x, y, w, h, col) { pcx.fillStyle = col; pcx.fillRect(10 + x, 5 + y, w, h); }
    var j = pas === 1 ? 1 : pas === 3 ? -1 : 0;
    r(-4, 14, 3, 6 + j, A.c2); r(1, 14, 3, 6 - j, A.c2);
    r(-4, 19 + j, 3, 2, "#3B2A1C"); r(1, 19 - j, 3, 2, "#3B2A1C");
    r(-5, 7, 10, 8, A.c); r(-5, 13, 10, 2, A.c2);
    r(-6, 8, 2, 5, dir === 3 ? A.c : A.peau); r(4, 8, 2, 5, dir === 3 ? A.c : A.peau);
    r(-5, -2, 10, 9, A.peau);
    if (dir === 3) r(-5, -3, 10, 7, A.chev);
    else {
      r(-5, -3, 10, 4, A.chev);
      if (dir === 0) { r(-3, 2, 2, 2, "#2A2320"); r(1, 2, 2, 2, "#2A2320"); r(-1, 5, 2, 1, "#C98B7A"); }
      else if (dir === 1) { r(-5, -3, 3, 7, A.chev); r(-3, 2, 2, 2, "#2A2320"); }
      else { r(2, -3, 3, 7, A.chev); r(1, 2, 2, 2, "#2A2320"); }
    }
    // le contour : la silhouette décalée d'un pixel dans les quatre directions, passée en sombre
    pox.drawImage(pc, 1, 0); pox.drawImage(pc, -1, 0); pox.drawImage(pc, 0, 1); pox.drawImage(pc, 0, -1);
    pox.globalCompositeOperation = "source-in"; pox.fillStyle = "#241C2C"; pox.fillRect(0, 0, 20, 30);
    pox.globalCompositeOperation = "source-over"; pox.drawImage(pc, 0, 0);
    return DESSINS[cle] = po;
  }
  function personnage(c, A, px, pied, dir, pas) {
    px = Math.round(px); pied = Math.round(pied);
    c.fillStyle = "rgba(20,30,20,.3)";
    c.fillRect(px - 4, pied - 1, 8, 1); c.fillRect(px - 5, pied, 10, 1); c.fillRect(px - 4, pied + 1, 8, 1);
    if (A.sprite === "chevalier" && IMG.personnage.ok) {
      var rang = dir === 0 ? 0 : dir === 3 ? 2 : 1, col = pas === 1 ? 1 : pas === 3 ? 2 : 0;
      var x = px - PCASE.l / 2, y = pied + 1 - PCASE.h, sx = col * PCASE.l, sy = rang * PCASE.h;
      if (dir === 1) { c.save(); c.scale(-1, 1); c.drawImage(IMG.personnage, sx, sy, PCASE.l, PCASE.h, -x - PCASE.l, y, PCASE.l, PCASE.h); c.restore(); }
      else c.drawImage(IMG.personnage, sx, sy, PCASE.l, PCASE.h, x, y, PCASE.l, PCASE.h);
    } else c.drawImage(dessinCode(A, dir, pas), px - 10, pied - 26);
  }
  var MOI = apparence(o.perso);

  // ---------- le joueur, la caméra ----------
  var RAYON = .32;
  var moi = { x: MAISON.devant.x + .5, y: MAISON.devant.y + 1.5, dir: 0, pas: 0, marche: 0 };
  if (o.depart && typeof o.depart.x === "number" && typeof o.depart.y === "number" && o.depart.x > 1 && o.depart.y > 1 && o.depart.x < LARG - 1 && o.depart.y < HAUT - 1) { moi.x = o.depart.x; moi.y = o.depart.y; }
  else if (o.depart && o.depart.lieu) {
    var dl = POI.filter(function (p) { return p.lieu && p.lieu.id === o.depart.lieu; })[0];
    if (dl) { moi.x = dl.devant.x + .5; moi.y = dl.devant.y + .5; moi.dir = 3; }
  }
  if (solide(Math.floor(moi.x), Math.floor(moi.y))) { moi.x = MAISON.devant.x + .5; moi.y = MAISON.devant.y + 1.5; }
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
    var p = POI.filter(function (p) { var z = p.zone; return z && cx >= z.x0 && cx <= z.x1 && cy >= z.y0 && cy <= z.y1; })[0];
    if (p) { allerOuvrir(p); return; }
    arrivee = null;
    if (solide(cx, cy)) return;
    var c = chercherChemin(cx, cy);
    if (c) chemin = c;
  }
  function allerOuvrir(p) {
    if (enModal()) return;
    arrivee = null;
    if (Math.floor(moi.x) === p.devant.x && Math.floor(moi.y) === p.devant.y) { chemin = null; moi.dir = 3; proche = p; majInvite(); ouvrir(); return; }
    var c = chercherChemin(p.devant.x, p.devant.y);
    if (c) { chemin = c; arrivee = p; }
  }
  function deposer(p) { moi.x = p.devant.x + .5; moi.y = p.devant.y + .5; cam.x = moi.x; cam.y = moi.y; moi.dir = 3; chemin = null; }

  // ---------- la ville partagée : les autres personnages ----------
  var ENS = o.ensemble || null, AUTRES = {}, envoi = 0, dernierEnvoi = "";
  if (ENS) racine.classList.add("a-plusieurs");
  function horsCarte(v, max) { return typeof v !== "number" || !isFinite(v) || v < 0 || v > max; }
  function autre(id, f) {
    var a = AUTRES[id];
    if (!a) {
      a = AUTRES[id] = { x: null, y: null, tx: null, ty: null, d: 0, b: null, marche: 0, A: apparence(f.perso), nom: el("div", { class: "vl-nom" }), bulle: null, finBulle: 0 };
      calque.appendChild(a.nom);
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
      if (k && !b.nb) { b.nb = el("div", { class: "vl-dedans-nb" }); calque.appendChild(b.nb); ETIQ.push({ el: b.nb, x: b.cx, y: b.devant.y * TUILE - 34 }); camPrec = null; }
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
    u.textContent = t;
  }
  function animerAutres(dt) {
    Object.keys(AUTRES).forEach(function (id) {
      var a = AUTRES[id];
      if (a.x === null) return;
      var ex = a.tx - a.x, ey = a.ty - a.y, d = Math.hypot(ex, ey), v = Math.min(d, Math.max(MARCHE, d * 5) * dt);
      if (d > .03) { a.x += ex / d * v; a.y += ey / d * v; a.marche += dt * 8; } else { a.x = a.tx; a.y = a.ty; a.marche = 0; }
    });
  }
  // une bulle ou un pseudo suit son personnage
  function placer(noeud, x, y, ox, oy, e, visible) {
    noeud.style.display = visible ? "" : "none";
    if (visible) noeud.style.transform = "translate(" + Math.round((x * TUILE - ox) * e) + "px," + Math.round((y - oy) * e) + "px) translate(-50%,-100%)";
  }
  function etiqueterAutres(ox, oy, e, L, H, t) {
    function bulle(a, x, y, voir) { if (!a.bulle) return; if (t > a.finBulle) { a.bulle.remove(); a.bulle = null; return; } placer(a.bulle, x, y, ox, oy, e, voir); }
    Object.keys(AUTRES).forEach(function (id) {
      var a = AUTRES[id], voir = a.x !== null && !a.b, haut = a.y * TUILE - 23;
      if (voir) { var sx = (a.x * TUILE - ox) * e, sy = (haut - oy) * e; voir = sx > -80 && sx < L + 80 && sy > -20 && sy < H + 60; }
      placer(a.nom, a.x, haut, ox, oy, e, voir); bulle(a, a.x, haut - 16 / e, voir);
    });
    bulle(maBulle, moi.x, moi.y * TUILE - 24, true);
  }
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

  function redimensionner() {
    var b = racine.getBoundingClientRect(), w = Math.max(1, b.width), h = Math.max(1, b.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    toile.width = Math.round(w * dpr); toile.height = Math.round(h * dpr);
    var cible = w < 620 ? 13 : 20;
    zoom = Math.max(1, Math.min(8, Math.floor(Math.min(toile.width / (cible * TUILE), toile.height / (9 * TUILE)))));
    // la taille des panneaux suit celle d'une tuile à l'écran, dans des bornes lisibles
    var t = TUILE * zoom / dpr;
    racine.style.setProperty("--vl-t", t + "px");
    racine.style.setProperty("--vl-f", Math.max(10, Math.min(13, t * .5)) + "px");
    racine.style.setProperty("--vl-l", Math.max(96, Math.min(170, t * 4.2)) + "px");
    camPrec = null;
  }
  var dernier = 0, camPrec = null, dernierePos = 0;
  function boucle(t) {
    if (!vivant) return;
    if (!racine.isConnected) { detruire(); return; }
    requestAnimationFrame(boucle);
    var dt = Math.min(.05, (t - dernier) / 1000); dernier = t;
    avancer(dt);
    if (ENS) {
      animerAutres(dt);
      var cleP = moi.x.toFixed(2) + "," + moi.y.toFixed(2) + "," + moi.dir;
      if (t - envoi > 190 && cleP !== dernierEnvoi) { envoi = t; dernierEnvoi = cleP; ENS.surBouge(+moi.x.toFixed(2), +moi.y.toFixed(2), moi.dir); }
    }
    dessiner(t);
    if (o.surPosition && t - dernierePos > 600) { dernierePos = t; o.surPosition({ x: +moi.x.toFixed(2), y: +moi.y.toFixed(2) }); }
  }
  // ce qu'on a devant soi : au-dessus de sa tuile, sinon la façade qu'on longe, sinon un panneau à côté
  function poiEn(x, y) { return y >= 0 && y < HAUT && x >= 0 && x < LARG && poiA[y][x] >= 0 ? POI[poiA[y][x]] : null; }
  function facadeEn(cx, cy, marge) { return BATIMENTS.filter(function (b) { return cy === b.devant.y && (marge === undefined ? cx >= b.zone.x0 && cx <= b.zone.x1 : Math.abs(cx - b.devant.x) <= marge); })[0] || null; }
  function devantMoi() {
    var cx = Math.floor(moi.x), cy = Math.floor(moi.y);
    return poiEn(cx, cy - 1) || facadeEn(cx, cy) || poiEn(cx - 1, cy) || poiEn(cx + 1, cy);
  }
  function porteDevant() { var b = facadeEn(Math.floor(moi.x), Math.floor(moi.y), 1); return b && b.lieu.entrable ? b : null; }
  function enModal() { return pause || passage || !!document.querySelector(".av-modal") || !!racine.querySelector(".vl-liste"); }
  function avancer(dt) {
    var dx = 0, dy = 0;
    if (enModal()) { chemin = null; }
    else if (chemin && chemin.length) {
      var but = chemin[0], ex = but[0] - moi.x, ey = but[1] - moi.y, d = Math.hypot(ex, ey);
      if (d < .16) {
        chemin.shift();
        if (!chemin.length) {
          chemin = null;
          if (arrivee) { var pa = arrivee; arrivee = null; moi.dir = 3; proche = pa; majInvite(); if (pa.lieu.entrable) { ouvrir(); return; } }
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
    } else { moi.marche = 0; poussee = 0; }
    moi.pas = moi.marche ? Math.floor(moi.marche) % 4 : 0;
    cam.x += (moi.x - cam.x) * Math.min(1, dt * 7); cam.y += (moi.y - cam.y) * Math.min(1, dt * 7);
    var p = devantMoi();
    if (p !== proche) { proche = p; majInvite(); }
    // le quartier où l'on se trouve
    var z = -1;
    ZONES.forEach(function (zz, i) { if (moi.y >= zz.y0 && moi.y < zz.y1 + 1) z = i; });
    if (z !== zoneIci) { zoneIci = z; majQuartier(); }
  }
  function dessiner(t) {
    var vw = toile.width / zoom, vh = toile.height / zoom;
    var ox = Math.max(0, Math.min(monde.width - vw, cam.x * TUILE - vw / 2));
    var oy = Math.max(0, Math.min(monde.height - vh, cam.y * TUILE - vh / 2));
    if (monde.width < vw) ox = (monde.width - vw) / 2;
    if (monde.height < vh) oy = (monde.height - vh) / 2;
    ox = Math.round(ox); oy = Math.round(oy);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#10122B"; ctx.fillRect(0, 0, toile.width, toile.height);
    ctx.setTransform(zoom, 0, 0, zoom, -ox * zoom, -oy * zoom);
    ctx.drawImage(monde, 0, 0);
    BATIMENTS.forEach(function (b) { if (b.allume) halo(b, t); });
    // tout le monde, du plus au fond au plus devant
    var gens = [{ y: moi.y, x: moi.x, A: MOI, d: moi.dir, pas: moi.pas }], k = 0;
    Object.keys(AUTRES).forEach(function (id) { var a = AUTRES[id]; if (a.x !== null && !a.b) gens.push({ y: a.y, x: a.x, A: a.A, d: a.d, pas: a.marche ? Math.floor(a.marche) % 4 : 0 }); });
    gens.sort(function (a, b) { return a.y - b.y; });
    gens.forEach(function (g) {
      for (; k < OBJETS.length && OBJETS[k].base <= g.y * TUILE + 5; k++) dessinerObjet(OBJETS[k], ox, oy, vw, vh);
      personnage(ctx, g.A, g.x * TUILE, g.y * TUILE + 6, g.d, g.pas);
    });
    for (; k < OBJETS.length; k++) dessinerObjet(OBJETS[k], ox, oy, vw, vh);
    BATIMENTS.forEach(function (b) { if (b.allume) etincelles(b, t); });
    BATIMENTS.forEach(function (b) { if (b.lieu.ici) fleche(b.cx, b.haut, t); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // les étiquettes suivent la caméra
    if (ENS) etiqueterAutres(ox, oy, zoom / dpr, toile.width / dpr, toile.height / dpr, t);
    var cle = ox + "," + oy + "," + zoom + "," + Math.round(moi.x * 2) + "," + Math.round(moi.y * 2);
    if (cle !== camPrec) {
      camPrec = cle;
      var e = zoom / dpr, L = toile.width / dpr, H = toile.height / dpr, petit = TUILE * e < 40;
      var mx = moi.x * TUILE, my = moi.y * TUILE;
      ETIQ.forEach(function (et) {
        if (!et.el) return;
        var sx = (et.x - ox) * e, sy = (et.y - oy) * e;
        var dedans = sx > -260 && sx < L + 260 && sy > -40 && sy < H + 260;
        et.el.style.display = dedans ? "" : "none";
        if (!dedans) return;
        et.el.style.transform = "translate(" + Math.round(sx) + "px," + Math.round(sy) + "px) translate(-50%,-100%)";
        // petit écran : le panneau se déplie quand on s'en approche (même rue, quelques pas)
        if (et.panneau) et.el.classList.toggle("loin", petit && !(Math.abs(mx - et.x) < 4.5 * TUILE && my - et.y > -2 * TUILE && my - et.y < 2.5 * TUILE));
      });
    }
  }

  // ---------- l'interface : la bulle, le quartier, la liste ----------
  var invite = null;
  function majInvite() {
    if (invite) { invite.remove(); invite = null; }
    if (pause || passage || !proche) return;
    var l = proche.lieu;
    invite = el("div", { class: "vl-invite" + (l.entrable ? "" : " gris"), onclick: ouvrir, text: (l.entrable ? "▸ " : "") + l.bulle });
    racine.appendChild(invite);
  }
  var ou = el("div", { class: "vl-ou" });
  racine.appendChild(ou);
  function majQuartier() {
    var z = ZONES[zoneIci];
    ou.innerHTML = "";
    if (!z) { ou.appendChild(el("small", { text: "La place" })); ou.appendChild(document.createTextNode(place.maison && place.maison.plaque ? place.maison.plaque.titre : "Ta maison")); return; }
    ou.appendChild(el("small", { text: z.q.sur })); ou.appendChild(document.createTextNode(z.q.nom));
    // à l'entrée d'un quartier, son nom s'annonce, comme dans les vieux RPG (la position se cache pendant ce temps)
    var vieille = racine.querySelector(".vl-annonce"); if (vieille) vieille.remove();
    var a = el("div", { class: "vl-annonce", role: "status" }, [el("small", { text: z.q.sur }), el("b", { text: z.q.nom })]);
    racine.appendChild(a);
    ou.style.visibility = "hidden";
    setTimeout(function () { a.remove(); if (!racine.querySelector(".vl-annonce")) ou.style.visibility = ""; }, 3000);
  }
  function ouvrir() {
    if (enModal() || !proche || !proche.lieu.entrable) return;
    chemin = null; arrivee = null; touches = {};
    if (o.surEntrer) o.surEntrer(proche.lieu, api);
  }
  // franchir une porte : l'écran se ferme, puis l'hôte affiche ce qu'il y a derrière
  function franchir(suite) {
    if (passage) return;
    passage = true; majInvite();
    racine.appendChild(el("div", { class: "vl-fondu" }));
    setTimeout(suite, 270);
  }
  racine.appendChild(el("button", { class: "vl-lieux", type: "button", text: "☰ Les lieux", onclick: ouvrirListe }));
  if (o.objectif) {
    var pObj = POI.filter(function (p) { return p.sorte === "batiment" && p.lieu.id === o.objectif.lieu; })[0];
    if (pObj) {
      racine.classList.add("a-objectif");
      racine.appendChild(el("button", { class: "vl-objectif", type: "button", text: "▶ " + o.objectif.texte, "aria-label": "Y aller : " + o.objectif.texte, onclick: function (e) { e.currentTarget.blur(); allerOuvrir(pObj); } }));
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
      if (p === MAISON || (p.sorte !== "batiment" && !p.quartier && ["puits", "fontaine", "defi"].indexOf(p.sorte) >= 0 && isPlace(p)))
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
    var b = toile.getBoundingClientRect(), vw = toile.width / zoom, vh = toile.height / zoom;
    var ox = Math.max(0, Math.min(monde.width - vw, cam.x * TUILE - vw / 2)), oy = Math.max(0, Math.min(monde.height - vh, cam.y * TUILE - vh / 2));
    if (monde.width < vw) ox = (monde.width - vw) / 2;
    if (monde.height < vh) oy = (monde.height - vh) / 2;
    var mx = ((e.clientX - b.left) * dpr) / zoom + Math.round(ox), my = ((e.clientY - b.top) * dpr) / zoom + Math.round(oy);
    allerVers(Math.floor(mx / TUILE), Math.floor(my / TUILE));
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
    if (racine.isConnected) racine.remove();
    if (window.__ville === api) window.__ville = null;
  }

  var api = {
    interieur: interieur, detruire: detruire, ouvrirListe: ouvrirListe, franchir: franchir,
    autre: autre, oter: oter, allumer: allumer, classe: classe,
    reagir: function (id, k) { if (AUTRES[id]) bulleReaction(AUTRES[id], k); },
    autres: function () { return Object.keys(AUTRES).map(function (id) { var a = AUTRES[id]; return { id: id, pseudo: a.nom.textContent, x: a.x, y: a.y, b: a.b }; }); },
    pos: function () { return { x: +moi.x.toFixed(2), y: +moi.y.toFixed(2), dir: moi.dir }; },
    // pour les essais automatiques
    poser: function (x, y) { moi.x = x; moi.y = y; cam.x = x; cam.y = y; chemin = null; },
    aller: allerVers, enChemin: function () { return !!(chemin && chemin.length); },
    proche: function () { return proche ? proche.lieu.bulle : null; },
    ouvrir: ouvrir, solide: solide, taille: { l: LARG, h: HAUT },
    lieux: BATIMENTS.map(function (b) { return { id: b.lieu.id, etat: b.lieu.etat, devant: b.devant, zone: b.zone, bulle: b.lieu.bulle }; }),
    points: POI.map(function (p) { return { sorte: p.sorte, id: p.lieu.id, devant: p.devant, zone: p.zone, bulle: p.lieu.bulle, entrable: !!p.lieu.entrable }; }),
    dedans: function () { return !!interieurOuvert; },
    plan: function () {
      var c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = monde.width; c.height = monde.height; x.drawImage(monde, 0, 0);
      OBJETS.forEach(function (ob) { var im = ob.img === "bat" ? IMG.batiments : IMG.decor; if (im.ok) { x.globalAlpha = ob.alpha; x.drawImage(im, ob.r[0], ob.r[1], ob.r[2], ob.r[3], ob.x, ob.y, ob.w, ob.h); x.globalAlpha = 1; } });
      return c.toDataURL();
    }
  };
  window.__ville = api;
  redimensionner();
  majQuartier();
  requestAnimationFrame(boucle);
  return api;
}

window.VilleMoteur = { creer: creer, BATIMENTS: Object.keys(BAT) };
})();
