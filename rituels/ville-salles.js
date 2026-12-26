/* La ville de l'année : l'intérieur des bâtiments. Des salles dessinées par le code (aucune image à charger), à l'époque ou dans
   l'espace du chapitre. La salle n'est qu'un décor : elle reste derrière les questions, sous un voile (styles « .av.bat » de reviser.html).

   CHOISIR LA SALLE D'UN CHAPITRE : une ligne dans CHAPITRES, "id de la fiche": "nom de la salle". Une même salle peut servir à plusieurs
   chapitres ; "bureau:defense" est la salle « bureau » avec une autre vue. Un chapitre sans ligne reçoit la salle de sa classe (PAR_DEFAUT) :
   ajouter un chapitre ne demande donc rien.
   AJOUTER UNE SALLE : une ligne dans SALLES.
     mur, sol, plafond   [matière, couleur, seconde couleur]   matières des murs : pierre, brique, platre, boiserie, planches, marbre
                                                               sols : damier, dalles, planches, parquet, terre
     fond(c, v)          ce qui est contre le mur du fond (232 × 110) ; v : la variante ("defense" dans "bureau:defense")
     gauche(c), droite(c) ce qui est contre les murs de côté (72 × 110), mis en perspective tout seuls
     devant(c)           les meubles posés au sol, en pixels de l'écran (320 × 180), y : là où ils touchent le sol
   Où mettre ce qui fait reconnaître la salle : en haut au milieu (c'est tout ce qu'on voit sur un téléphone) et sur les deux côtés.
   Le milieu est caché par la question.

     VilleSalles.pour(ch, debout)     // { nom, image } : l'image est une adresse à donner à background-image ; ch : une fiche de cours.js ;
                                      // debout : la salle en hauteur, pour un téléphone tenu droit
     VilleSalles.faite(ch, debout)    // vrai si elle est déjà dessinée : la demander ne coûte plus rien
     VilleSalles.dessin(nom, debout)  // le canvas, de 320 × 180, ou de 160 × 284 */
(function () {
"use strict";
var O = window.VilleBatiments.outils, teinte = O.teinte, hasard = O.hasard;
var CHAPITRES = {
  // 5e
  "5e-h1-c1": "byzance", "5e-h1-c2": "bagdad", "5e-h2-c3": "seigneur", "5e-h2-c4": "drapier", "5e-h2-c5": "sacre", "5e-h3-c6": "cabine",
  "5e-h3-c7": "atelier", "5e-h3-c8": "renaissance", "5e-g1-c1": "quartier", "5e-g1-c2": "quartier:contrastes",
  // seconde
  "2de-h0-intro": "horloge", "2de-h1-c1": "portique", "2de-h1-c2": "comptoir", "2de-h2-c3": "cabine", "2de-h2-c4": "imprimerie",
  "2de-h3-c5": "versailles", "2de-h3-c6": "communes", "2de-g1-c12": "station", "2de-g1-c3": "refuge",
  // première
  "1re-h1-c1": "assemblee", "1re-h1-c2": "congres", "1re-h2-c3": "mairie", "1re-g1-c12": "bureau", "1re-g1-qs": "bureau:defense"
};
// les chapitres qui n'ont pas de ligne ci-dessus : une salle d'étude de l'époque, ou un bureau d'aujourd'hui en géographie
var PAR_DEFAUT = { "5e": { histoire: "etude", geo: "quartier" }, "2nde": { histoire: "cabinet", geo: "bureau" }, "1ere": { histoire: "lecture", geo: "bureau" } };

var BOIS = "#7A4F30", NOYER = "#5C3A26", CLAIR = "#A9764A", OR = "#D9A93C", FER = "#3B3A48", PIERRE = "#B8A98A", CREME = "#EADFC4", PAPIER = "#EFE4C8", CUIR = ["#8C3B34", "#3F5F7E", "#5E7A4A", "#A9763C", "#6E4A7A", "#C2A05A", "#7A4F3A"];
// de vraies côtes, réduites à quelques dizaines de pixels (Natural Earth, domaine public, d'après cartes.js)
var CARTES = {
  "monde": [58, "00eb1f00007fd80 7ffc9c03ffffffc 7ff98006ffffff0 01fde017ffffe20 01ffc00fffffe00 00ff001bb7ffc00 00ff001c3fff000 007e003fffff000 0030003ffdff000 001c007ff8cc000 0000003ff004000 0001e03ff000000 0001f003e003000 0001fc03e000100 0001fc03e000000 0000fc03c000f00 0000f801c001f80 0000f0018001fc0 0000e0000000180 0000c0000000000 000080000000000 000080000000000"],
  "mediterranee": [44, "479ffffffff 07bffffffff 007ffffffff 01fffffffff 07fffffffff 01fffffffff 00fffffe67f 01ffdffe27f 01fccffc03f 7fe063f800f 3fe031fc60f 3f811debfff 7f0109cffff 7f0000cffff 3f003047fff 183f0003fff 00ff80000ff 1fff00000ff 1fff00001ff 7fffe0c01ff 7ffff0f03ff 7ffffdfffff 7ffffffffff fffffffffff"],
  "europe": [40, "03803701ff 1b801003ff 79c01b7fff 79e0ffffff 7bf1ffffff 63f3ffffff 01e7ffffff 020fffffff 001fffffff 007fffffff 03ffffffff 00ffffffff 007fffffff 007ffffffe 007ffdfffe 007ffc7ffc 007fce7ffc 3ffc071ff8 3ffc170ff8 3ff803c7f8 3fe010e7db 3fe010471f 3fc000230f 3fc000038f 3fc001818f 2f80108107 041ff80002"],
  "amazonie": [32, "bffe0000 1fff0000 1fffe000 1ffff800 3ffff800 3ffff800 7ffffe00 7fffff80 7ffffff8 7ffffffe 7ffffffe 3ffffffe 3ffffffe 1ffffffc 0ffffff8 0ffffff8 07fffff8 01fffff8 00fffff0 00fffff0"],
  "atlantique-nord": [40, "3d00000001 3f80000020 3f80000020 7fe00000d0 7ff00000d9 ffe000001b fe10000007 ff3800001f ff0000000f ff8000000f f80000007f f80000007c f000000078 e0000000f0 e000000070 e00000000f c00000007f 80000000ff 00000000ff"]
};

// ---------- les outils ----------
var L = 320, H = 180, G = 44, HAUT = 12, LF = 232, HF = 110, BAS = HAUT + HF, FY = 52;      // le mur du fond, et le point de fuite
function toile(l, h) { var t = document.createElement("canvas"); t.width = l; t.height = h; var x = t.getContext("2d", { willReadFrequently: true }), c = O.crayon(x); c.x = x; c.t = t; return c; }
function rvb(k) { var n = parseInt(k.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
// peindre point par point, d'un seul coup : f(i, j) donne [couleur, clarté], ou rien pour laisser vide
function points(c, a, b, l, h, f) {
  var d = c.x.getImageData(a, b, l, h), p = d.data, memo = {};
  for (var j = 0; j < h; j++) for (var i = 0; i < l; i++) { var r = f(i, j); if (!r) continue; var k = memo[r[0]] || (memo[r[0]] = rvb(r[0])), o = (j * l + i) * 4; for (var q = 0; q < 3; q++) p[o + q] = Math.min(255, k[q] * r[1]); p[o + 3] = 255; }
  c.x.putImageData(d, a, b);
}
// un meuble : dessiné à part, cerné, puis posé ; y : là où il touche le sol
function pose(c, x, y, l, h, f) { var m = toile(l, h); f(m); c.x.drawImage(O.contourer(m.t, l, h, "#33262A"), x - 1, y - h - 1); }
function lueur(c, x, y, r, k, force) { var g = c.x.createRadialGradient(x, y, 1, x, y, r), v = rvb(k).join(); g.addColorStop(0, "rgba(" + v + "," + (force || .5) + ")"); g.addColorStop(1, "rgba(" + v + ",0)"); c.x.fillStyle = g; c.x.fillRect(x - r, y - r, 2 * r, 2 * r); }
function rai(c, p, k, force) { c.x.fillStyle = "rgba(" + rvb(k || "#FFF3CF").join() + "," + (force || .1) + ")"; c.x.beginPath(); p.forEach(function (q, i) { c.x[i ? "lineTo" : "moveTo"](q[0], q[1]); }); c.x.fill(); }

// ---------- les matières ----------
function mur(c, l, h, m) {
  var k = m[1], k2 = m[2] || teinte(k, .78), t = m[0], i, j;
  points(c, 0, 0, l, h, function (x, y) {
    var g = 1 + (hasard(x, y) - .5) * .06, f = 1.04 - .16 * y / h;
    if (t === "pierre") { var r = y >> 3, dx = x + (r % 2) * 7 + 40, b = Math.floor(dx / 15), joint = y % 8 === 7 || dx % 15 === 14; return [k, f * g * (joint ? .74 : (.9 + .2 * hasard(b, r)) * (y % 8 === 0 ? 1.08 : 1))]; }
    if (t === "brique") { var s = y >> 2, ex = x + (s % 2) * 4, u = y % 4 === 3 || ex % 9 === 8; return u ? [k2, f * g] : [k, f * g * (.88 + .24 * hasard(Math.floor(ex / 9), s))]; }
    if (t === "planches") { var p = Math.floor(x / 9), w = x % 9 === 8; return [k, f * g * (w ? .66 : .9 + .16 * hasard(p, 3) + ((y * 3 + p * 17) % 23 === 0 ? -.08 : 0))]; }
    if (t === "marbre") { var v = Math.abs(Math.sin((x + Math.sin(y / 9) * 9 + hasard(Math.floor(x / 29), 1) * 40) / 11)); return [k, f * g * (x % 29 === 28 || y % 36 === 35 ? .8 : v < .1 ? .88 : 1)]; }
    return [k, f * g];
  });
  if (t === "boiserie") for (j = 0; j < 2; j++) for (i = 0; i * 29 < l; i++) { var a = 3 + i * 29, b = j ? 66 : 8, e = j ? 36 : 52; c.r(a, b, 23, e, k2); c.r(a + 1, b + 1, 21, e - 2, teinte(k, 1.1)); c.r(a, b, 23, 1, teinte(k2, .8)); c.r(a + 1, b + e - 2, 21, 1, teinte(k, 1.3)); }
}
// le sol en perspective, sous le mur du fond et les murs de côté
function sol(c, m) {
  var t = m[0], k = m[1], k2 = m[2] || teinte(k, .8);
  points(c, 0, BAS, L, H - BAS, function (x, y) {
    var e = (y + BAS - FY + .5) / (BAS - FY), X = (x - L / 2) / e + 400, Z = 12 / e, f = .82 + .22 * (e - 1) / .8 + (hasard(x, y) - .5) * .05, b;
    if (t === "damier") { b = Math.floor(X / 19) + Math.floor(Z); return [b % 2 ? k : k2, f]; }
    if (t === "dalles") { b = Math.floor(Z * .9); var d = (X + (b % 2) * 14) % 28; return [k, f * (d < 1 || Z * .9 % 1 > .93 ? .78 : .92 + .14 * hasard(Math.floor((X + (b % 2) * 14) / 28), b))]; }
    if (t === "planches") { b = Math.floor(X / 14); return [k, f * (X % 14 < .9 ? .66 : (Z * .4 + hasard(b, 2)) % 1 > .97 ? .74 : .9 + .18 * hasard(b, 5))]; }
    if (t === "parquet") { var u = X / 9 + Z * 1.3, v = X / 9 - Z * 1.3; b = Math.floor(u) + Math.floor(v); return [b % 2 ? k : k2, f * (u % 1 < .1 || Math.abs(v % 1) < .1 ? .82 : 1)]; }
    return [k, f * (.94 + .12 * hasard(x >> 1, y >> 1))];
  });
}
function tapis(c, y1, y2, demi, k, k2) {
  points(c, 0, y1, L, y2 - y1, function (x, y) {
    var e = (y + y1 - FY) / (BAS - FY), X = Math.abs((x - L / 2) / e), Z = y / (y2 - y1); if (X > demi) return null;
    var bord = X > demi - 5 || Z < .1 || Z > .88, lis = X > demi - 8 || Z < .18 || Z > .8, m = (Math.floor(X / 7) + Math.floor(Z * 5)) % 2; return [bord ? k2 : lis ? OR : m ? k : teinte(k, .84), .9 + .1 * hasard(x, y)];
  });
}
// un mur de côté : peint à plat (72 × 110), puis mis en perspective colonne par colonne
function flanc(c, plat, droite) {
  for (var i = 0; i < G; i++) { var t = (G - i) / G, h1 = HAUT - 15.2 * t, h2 = BAS + 26.5 * t, u = Math.min(71, Math.floor((1 - t * 1.32 / (1 + .32 * t)) * 72)); c.x.drawImage(plat.t, droite ? 71 - u : u, 0, 1, HF, droite ? L - 1 - i : i, h1, 1, h2 - h1); }
  c.x.fillStyle = "rgba(16,10,24," + (droite ? .3 : .16) + ")"; c.x.beginPath(); [[0, -3.2], [G, HAUT], [G, BAS], [0, 148.5]].forEach(function (p, i) { c.x[i ? "lineTo" : "moveTo"](droite ? L - p[0] : p[0], p[1]); }); c.x.fill();
  c.r(droite ? L - G : G - 1, HAUT, 1, HF, "rgba(16,10,24,.35)");
}
function plafond(c, m) {
  var t = m[0], k = m[1];
  points(c, 0, 0, L, HAUT, function (x, y) { var e = (FY - y) / (FY - HAUT), X = (x - L / 2) / e + 400, j = t === "poutres" ? X % 29 < 9 : t === "caissons" ? X % 22 < 4 || y === 5 || y === 6 : false; return Math.abs(x - L / 2) / e > 116 ? null : [j ? m[2] || teinte(k, .6) : k, .8 + .2 * y / HAUT]; });
}

// ---------- les ouvertures et les vues ----------
var FORMES = {
  rect: function () { return 0; },
  arc: function (j, l) { var r = l / 2; return j < r ? r - Math.sqrt(r * r - (r - j - .5) * (r - j - .5)) : 0; },
  ogive: function (j, l) { var r = l * .866; return j < r ? l / 2 - (Math.sqrt(l * l - (r - j - .5) * (r - j - .5)) - l / 2) : 0; },
  persan: function (j, l) { var r = l * .7; return j < r ? l / 2 * (1 - Math.pow((j + .5) / r, .55)) : 0; },
  rond: function (j, l) { var r = l / 2; return r - Math.sqrt(Math.max(0, r * r - (r - j - .5) * (r - j - .5))); }
};
var VUES = {
  ciel: function () {},
  mer: function (c, l, h) { var y = Math.round(h * .56); c.eau(0, y, l, h - y); if (l > 18) { c.r(l * .3, y - 5, 1, 6, BOIS); c.r(l * .3 + 1, y - 5, 4, 4, "#F4ECD8"); c.r(l * .3 - 2, y + 1, 8, 2, NOYER); } },
  iles: function (c, l, h) { VUES.mer(c, l, h); var y = Math.round(h * .56); c.dome(l * .75, y - 6, l * .22, 6, "#8E9A78"); },
  jardin: function (c, l, h) { var y = Math.round(h * .5); c.r(0, y, l, h - y, "#6E9E52"); c.r(l * .4, y, l * .2, h - y, "#DCCDA0"); for (var i = 0; i < l; i += 7) c.fleche(i + 3, y - 8, 5, 10, "#3E6E46"); c.r(0, y + 6, l * .34, 3, "#3E6E46"); c.r(l * .66, y + 6, l, 3, "#3E6E46"); },
  campagne: function (c, l, h) { var y = Math.round(h * .55); c.dome(l * .3, y - 5, l * .5, 8, "#8FA866"); c.r(0, y, l, h - y, "#9CB15C"); c.r(0, y + 5, l, 2, "#D8BE6A"); c.r(l * .7, y - 6, 4, 6, "#C9B48E"); c.fleche(l * .7 + 2, y - 10, 5, 4, "#A8543E"); },
  foret: function (c, l, h) { var i; c.r(0, h * .3, l, h, "#3C6E46"); for (i = 0; i < l; i += 6) c.boule(i + 3, h * .34 + (i * 7) % 9, 5, 5, i % 4 ? "#4F8A4A" : "#3F7A4E"); for (i = 4; i < l; i += 13) c.r(i, h * .4, 2, h * .6, "#6A4C3A"); c.eau(0, h * .78, l, h); for (i = 0; i < l; i += 9) c.boule(i + 4, h * .74, 5, 4, "#5E9A4E"); },
  montagne: function (c, l, h) { var y = Math.round(h * .6); c.pignon(l * .3, y - h * .36, l * .7, h * .36, "#7E8AA0"); c.pignon(l * .3, y - h * .36, l * .22, h * .12, "#F6F4EE"); c.pignon(l * .74, y - h * .46, l * .7, h * .46, "#8C98AE"); c.pignon(l * .74, y - h * .46, l * .24, h * .16, "#FBFAF4"); c.r(0, y, l, h - y, "#5E8A54"); for (var i = 1; i < l; i += 6) c.fleche(i + 2, y - 2, 5, 8, "#35603F"); c.eau(0, h * .84, l, h); },
  toits: function (c, l, h) { for (var i = 0; i < l; i += 9) { var y = h * .5 + (i * 5) % 9; c.r(i, y, 9, h, i % 2 ? "#DCCBA6" : "#CDB88E"); c.r(i, y, 9, 4, i % 2 ? "#6E7C92" : "#7E8AA0"); c.r(i + 2, y + 7, 2, 4, "#4A4E66"); c.r(i + 6, y + 7, 2, 4, "#4A4E66"); c.r(i + 5, y - 3, 2, 3, "#A8543E"); } },
  // des maisons à pignon, avant le XVIIIe siècle
  bourg: function (c, l, h) { c.fleche(l * .62, h * .12, 7, h * .4, "#6E7C92"); c.r(l * .62 - 4, h * .5, 8, h, "#B9AD98"); for (var i = 0; i < l; i += 12) { var y = Math.round(h * .5 + (i * 5) % 7); c.pignon(i + 6, y, 13, 9, i % 24 ? "#A8543E" : "#8E5A48"); c.r(i, y + 9, 12, h, i % 24 ? "#E4D4AE" : "#D9C39A"); c.r(i, y + 9, 12, 1, NOYER); c.r(i + 1, y + 9, 1, h, NOYER); c.r(i + 10, y + 9, 1, h, NOYER); c.r(i + 4, y + 13, 3, 4, "#4A4058"); } },
  dense: function (c, l, h) { var K = ["#D08A6C", "#7FA9A0", "#D9BE7E", "#B98AA0", "#C9C0AE"]; for (var i = 0; i < l; i += 8) { var y = h * .28 + (i * 11) % 15; c.r(i, y, 8, h, K[(i / 8) % 5]); c.r(i + 7, y, 1, h, "rgba(30,20,40,.3)"); for (var j = y + 3; j < h; j += 7) { c.r(i + 1, j, 2, 3, "#3E4460"); c.r(i + 4, j, 2, 3, "#3E4460"); } if (i % 3 === 0) c.r(i + 2, y - 3, 3, 3, "#4A6E9E"); } },
  contrastes: function (c, l, h) { var i, j; for (i = 0; i < l; i += 11) { var y = h * .08 + (i * 7) % 13; c.r(i, y, 9, h, "#7E9CC0"); c.r(i, y, 2, h, "#A9C4E0"); for (j = y + 3; j < h * .6; j += 4) c.r(i, j, 9, 1, "#5E7CA0"); } for (i = 0; i < l; i += 7) { y = h * .62 + (i * 5) % 7; c.r(i, y, 7, h, i % 2 ? "#B9745A" : "#C99A72"); c.r(i, y, 7, 2, "#8A8E98"); c.r(i + 2, y + 4, 2, 3, "#3E3240"); } },
  gratteciel: function (c, l, h) { var i, j; [[0, .3, 13, "#8E9CB4"], [12, .14, 12, "#B9A68E"], [25, .34, 11, "#7E94B4"], [35, .05, 12, "#C9BBA4"], [48, .24, 13, "#8AA2C0"], [62, .4, 11, "#A98E7C"], [72, .16, 13, "#93A6C2"], [86, .3, 12, "#BCAE98"], [99, .1, 12, "#8092AE"], [112, .36, 14, "#A9B6C8"], [127, .2, 12, "#B7A08A"], [140, .32, 12, "#8FA2BC"]].forEach(function (t) { var y = Math.round(h * t[1]); if (t[0] >= l) return; c.r(t[0], y, t[2], h, t[3]); c.r(t[0], y, 2, h, teinte(t[3], 1.35)); c.r(t[0] + t[2] - 2, y, 2, h, teinte(t[3], .75)); if (t[1] < .15) { c.r(t[0] + 3, y - 4, t[2] - 6, 4, t[3]); c.r(t[0] + (t[2] >> 1), y - 9, 1, 6, "#5B6278"); } for (j = y + 3; j < h; j += 4) for (i = 3; i < t[2] - 2; i += 3) c.r(t[0] + i, j, 1, 2, hasard(t[0] + i, j) > .72 ? "#F6DC8A" : "#4E5C7C"); }); c.eau(0, h - 6, l, 6); },
  defense: function (c, l, h) { var j, m = Math.round(l / 2); [[m - 62, .3, 14, "#7E9CC0"], [m - 44, .14, 13, "#93AEC8"], [m + 32, .2, 14, "#86A2BE"], [m + 50, .36, 15, "#9CB2C6"]].forEach(function (t) { var y = Math.round(h * t[1]); c.r(t[0], y, t[2], h, t[3]); c.r(t[0], y, 2, h, teinte(t[3], 1.4)); for (j = y + 3; j < h; j += 3) c.r(t[0], j, t[2], 1, teinte(t[3], .82)); }); var a = Math.round(h * .26), w = 34; c.r(m - w / 2, a, w, h - a, "#F2EFE8"); c.r(m - w / 2 + 6, a + 7, w - 12, h, "#BFD9EE"); c.r(m - w / 2, a, w, 1, "#fff"); c.r(m + w / 2 - 2, a, 2, h, "#C9C6C0"); c.r(m - 8, a + 16, 16, 2, "#E4E1DA"); c.r(0, h - 5, l, 5, "#C9C2B2"); for (j = 2; j < l; j += 9) c.boule(j + 2, h - 6, 3, 3, "#5E8A54"); }
};
function ouverture(c, x, y, l, h, o) {
  var f = FORMES[o.forme || "rect"], v = toile(l, h), j, i, b = o.bord === undefined ? 2 : o.bord, ciel = o.ciel || ["#8FC0E4", "#D6EAF2"];
  for (j = 0; j < h; j++) { var m = Math.round(f(j, l)), n = Math.round(f(Math.max(0, j - 1), l)); if (l - 2 * m > 0) { c.r(x + m - b, y + j - (j < l && o.forme !== "rect" && o.forme ? 1 : 0), l - 2 * m + 2 * b, 2, o.cadre || "#6E5038"); } }
  c.r(x - b, y - (o.forme && o.forme !== "rect" ? -2 : b), o.forme && o.forme !== "rect" ? 0 : l + 2 * b, b, o.cadre || "#6E5038"); if (o.forme !== "rond") c.r(x - b - 1, y + h, l + 2 * b + 2, 2, teinte(o.cadre || "#6E5038", 1.25));
  for (j = 0; j < h; j++) v.r(0, j, l, 1, j < h * .22 ? ciel[0] : j < h * .4 ? teinte(ciel[0], 1.16) : ciel[1]);
  if (o.pan) { var w = toile(o.pan[1], h); VUES[o.vue](w, o.pan[1], h); v.x.drawImage(w.t, -o.pan[0], 0); }      // un morceau d'une vue plus large
  else if (o.dans) o.dans(v, l, h); else VUES[o.vue || "ciel"](v, l, h);
  if (o.carreaux) { for (i = o.carreaux; i < l; i += o.carreaux) v.r(i, 0, 1, h, o.plomb || o.cadre || "#6E5038"); for (j = o.carreaux + 2; j < h; j += o.carreaux + 2) v.r(0, j, l, 1, o.plomb || o.cadre || "#6E5038"); }
  if (o.meneau) v.r((l >> 1) - 1, 0, 2, h, o.cadre);
  for (j = 0; j < h; j++) { m = Math.round(f(j, l)); if (l - 2 * m > 0) c.x.drawImage(v.t, m, j, l - 2 * m, 1, x + m, y + j, l - 2 * m, 1); }
}

// ---------- contre les murs ----------
function etagere(c, x, y, l, h, o) {
  var k = o.k || BOIS, n = o.rangs || 3, p = (h - 2) / n, i, j;
  c.r(x - 1, y - 1, l + 2, h + 2, "#33262A"); c.r(x, y, l, h, k); c.r(x + 2, y + 2, l - 4, h - 3, teinte(k, .42)); c.r(x, y, 1, h, teinte(k, 1.4)); c.r(x, y, l, 1, teinte(k, 1.5));
  for (j = 0; j < n; j++) {
    var b = Math.round(y + 2 + (j + 1) * p) - 2, a = x + 3, fin = x + l - 3, q = Array.isArray(o.quoi) ? o.quoi[j % o.quoi.length] : o.quoi, hh = Math.floor(p) - 3, g = 0;
    while (a < fin) {
      var s = hasard(a + x * 3, b + g++), z = CUIR[Math.floor(s * 97) % CUIR.length], w;
      if (q === "livres") { w = 2 + (s > .6 ? 1 : 0); if (a + w > fin) break; if (s < .1) { a += 3; continue; } var u = Math.max(4, hh - Math.floor(s * 31) % 4); c.r(a, b - u, w, u, z); c.r(a, b - u, 1, u, teinte(z, 1.35)); if (u > 7) c.r(a, b - u + 2, w, 1, OR); a += w; }
      else if (q === "plats") { w = 11; if (a + w > fin) break; for (i = 0; i < Math.min(hh / 3 - 1, 2 + s * 3); i++) { z = CUIR[(g + i * 3) % CUIR.length]; c.r(a + (i % 2), b - 3 * (i + 1), w - (i % 2) * 2, 3, z); c.r(a + (i % 2), b - 3 * (i + 1) + 1, w - 1 - (i % 2) * 2, 1, PAPIER); } a += w + 2; }
      else if (q === "rouleaux") { w = 5; if (a + w > fin) break; for (i = 0; i < Math.min(2, hh / 5); i++) { c.r(a, b - 5 * (i + 1) + 1, 4, 4, "#D9C796"); c.r(a + 1, b - 5 * (i + 1) + 2, 2, 2, "#8E7648"); c.r(a, b - 5 * (i + 1) + 1, 3, 1, "#F4ECD0"); } a += w; }
      else if (q === "pots") { w = 7; if (a + w > fin) break; z = o.pots ? o.pots[g % o.pots.length] : ["#B9654C", "#D8C8A2", "#4A7A9E"][g % 3]; u = Math.min(hh, 6 + g % 3); c.r(a + 1, b - u, 5, u, z); c.r(a, b - u + 2, 7, u - 3, z); c.r(a + 1, b - u + 2, 1, u - 3, teinte(z, 1.5)); c.r(a + 2, b - u - 1, 3, 1, teinte(z, .7)); a += w + 1; }
      else if (q === "etoffes") { w = 9; if (a + w > fin) break; z = ["#A8402F", "#3F6EA8", "#D9A93C", "#4F8A5A", "#7A4A86", "#E4D8BE"][g % 6]; for (i = 0; i < Math.max(1, Math.floor(hh / 5)); i++) { var zz = ["#A8402F", "#3F6EA8", "#D9A93C", "#4F8A5A", "#7A4A86", "#E4D8BE"][(g + i * 2) % 6]; c.r(a, b - 5 * (i + 1), 8, 5, zz); c.r(a, b - 5 * (i + 1), 8, 1, teinte(zz, 1.4)); c.r(a, b - 5 * (i + 1) + 4, 8, 1, teinte(zz, .65)); c.r(a + 6, b - 5 * (i + 1) + 1, 1, 3, teinte(zz, .7)); } a += w; }
      else if (q === "dossiers") { w = 5; if (a + w > fin) break; z = o.dossiers ? o.dossiers[Math.min(o.dossiers.length - 1, Math.floor((a - x) / l * o.dossiers.length))] : ["#C9A86E", "#8E9CB4", "#B9745A"][Math.floor(s * 30) % 3]; u = hh; c.r(a, b - u, 4, u, z); c.r(a, b - u, 1, u, teinte(z, 1.3)); c.r(a + 1, b - u + 2, 2, 3, "#F4ECD8"); a += w; }
      else if (q === "fioles") { w = 6; if (a + w > fin) break; z = ["#7DB6A8", "#C99A5C", "#8EA6D0", "#B97A8E"][g % 4]; c.r(a + 1, b - 5, 4, 5, z); c.r(a + 2, b - 8, 2, 3, teinte(z, 1.3)); c.r(a + 1, b - 5, 1, 4, teinte(z, 1.6)); a += w; }
      else break;
    }
    c.r(x, b, l, 2, teinte(k, .9)); c.r(x, b, l, 1, teinte(k, 1.3));
  }
}
function carte(c, x, y, id, o) {
  o = o || {}; var d = CARTES[id], l = d[0], r = d[1].split(" "), t = o.terre || "#D9C38A", m = o.mer || "#8FB4C4", b = 3;
  c.r(x - b - 1, y - b - 1, l + 2 * b + 2, r.length + 2 * b + 2, "#33262A"); c.r(x - b, y - b, l + 2 * b, r.length + 2 * b, o.bord || CREME); c.r(x, y, l, r.length, m);
  r.forEach(function (s, j) { for (var i = 0; i < l; i++) if (parseInt(s[i >> 2], 16) & (8 >> (i & 3))) c.r(x + i, y + j, 1, 1, hasard(i, j) > .7 ? teinte(t, .93) : t); });
  (o.points || []).forEach(function (p) { c.r(x + p[0], y + p[1], 2, 2, p[2] || "#C0392B"); }); (o.traits || []).forEach(function (p) { for (var i = 0; i <= 20; i += 2) c.r(x + p[0] + (p[2] - p[0]) * i / 20, y + p[1] + (p[3] - p[1]) * i / 20 - (p[4] || 0) * Math.sin(i / 20 * 3.14), 1, 1, p[5] || "#A8402F"); });
  if (o.baguettes) { c.r(x - b - 2, y - b - 2, l + 2 * b + 4, 2, NOYER); c.r(x - b - 2, y + r.length + b, l + 2 * b + 4, 2, NOYER); }
}
function tenture(c, x, y, l, h, k, motif) {
  var i, j; c.r(x - 3, y - 2, l + 6, 2, OR); c.r(x - 1, y, l + 2, h + 1, "#33262A"); c.r(x, y, l, h, k);
  for (i = 0; i < l; i += 6) { c.r(x + i, y, 1, h, teinte(k, .8)); c.r(x + i + 2, y, 1, h, teinte(k, 1.14)); }
  if (motif === "lys") for (j = 4; j < h - 6; j += 9) for (i = 3 + (j % 2) * 5; i < l - 4; i += 10) { c.r(x + i + 1, y + j, 1, 5, OR); c.r(x + i, y + j + 1, 3, 2, OR); c.r(x + i - 1, y + j + 1, 1, 1, OR); c.r(x + i + 3, y + j + 1, 1, 1, OR); }
  if (motif === "losanges") for (j = 0; j < h; j++) for (i = 0; i < l; i++) { var d = Math.abs((i % 12) - 6) + Math.abs((j % 14) - 7); if (d === 5) c.r(x + i, y + j, 1, 1, OR); if (d === 0) c.r(x + i, y + j, 1, 1, "#F4ECD8"); }
  if (motif === "bandes") for (j = 6; j < h - 4; j += 14) { c.r(x, y + j, l, 3, OR); c.r(x, y + j + 4, l, 1, "#F4ECD8"); }
  if (motif === "ecu") ecu(c, x + (l >> 1) - 7, y + 8, "#D9A93C", "#3F6EA8");
  c.r(x, y + h - 3, l, 2, OR); c.r(x, y, 1, h, teinte(k, 1.3));
}
function ecu(c, x, y, k, k2) { for (var j = 0; j < 17; j++) { var m = j < 9 ? 0 : Math.round((j - 9) * .85); c.r(x + m - 1, y + j, 16 - 2 * m, 1, "#33262A"); c.r(x + m, y + j, 7 - m, 1, j < 8 ? k : k2); c.r(x + 7, y + j, 7 - m, 1, j < 8 ? k2 : k); } c.r(x - 1, y - 1, 16, 1, "#33262A"); }
function rideau(c, x, y, l, h, k) { for (var i = 0; i < l; i++) c.r(x + i, y, 1, h, teinte(k, [1.18, 1, .82, .7, .9][i % 5])); c.r(x - 1, y - 2, l + 2, 3, OR); c.r(x, y + Math.round(h * .62), l, 2, OR); }
function colonne(c, x, y, l, h, k, genre) {
  var b = genre === "dorique" ? 5 : 7; c.r(x - 1, y, l + 2, h, "#33262A"); c.ronde(x, y, l, h, k);
  if (genre === "dorique" || genre === "cannelee") for (var i = 2; i < l - 1; i += 3) c.r(x + i, y + b, 1, h - b - 4, "rgba(40,30,40,.22)");
  c.r(x - 3, y, l + 6, 3, teinte(k, 1.25)); c.r(x - 2, y + 3, l + 4, b - 3, genre === "or" || genre === "corinthe" ? OR : teinte(k, 1.05)); if (genre === "corinthe") for (i = 0; i < l + 4; i += 3) c.r(x - 2 + i, y + 3, 1, 3, "#A87A24"); c.r(x - 3, y + b - 1, l + 6, 1, "rgba(30,20,30,.4)");
  c.r(x - 2, y + h - 4, l + 4, 4, teinte(k, 1.1)); c.r(x - 2, y + h - 4, l + 4, 1, teinte(k, 1.35));
}
function torche(c, x, y) { c.r(x, y, 3, 9, BOIS); c.r(x - 1, y - 1, 5, 2, FER); c.r(x - 1, y - 6, 5, 5, "#F2811D"); c.r(x, y - 9, 3, 6, "#FFC94A"); c.r(x + 1, y - 5, 1, 4, "#FFF3C4"); lueur(c, x + 1, y - 4, 26, "#FFB84A", .42); }
function lustre(c, x, y, l, k, cristal) { var i, n = Math.max(3, Math.round(l / 8)); c.r(x, 0, 1, y, FER); if (cristal) { for (i = 0; i < 9; i++) { var w = Math.round(l / 2 * (.3 + .7 * Math.sin((i + 1) / 10 * 3.14))); for (var a = -w; a <= w; a += 2) c.r(x + a, y - 2 + i * 2, 1, 2, (a + i) % 3 ? "#DCEAF6" : "#FFF9E2"); } } c.r(x - (l >> 1), y + 6, l, 2, k); c.r(x - (l >> 1), y + 6, l, 1, teinte(k, 1.4)); for (i = 0; i < n; i++) { var b = Math.round(x - l / 2 + i * (l - 2) / (n - 1)); c.r(b, y + 1, 2, 5, "#F6EFDC"); c.r(b, y - 2, 2, 3, "#FFC94A"); } lueur(c, x, y + 2, l, "#FFD98A", .34); }
function lampe(c, x, y, k) { c.r(x, 0, 1, y, FER); c.toit(x - 6, y, 13, 5, 4, k); c.r(x - 4, y + 5, 9, 1, "#FFF3C4"); lueur(c, x, y + 8, 24, "#FFE6A0", .4); }
function cadre(c, x, y, l, h, f, k) { c.r(x - 3, y - 3, l + 6, h + 6, "#33262A"); c.r(x - 2, y - 2, l + 4, h + 4, k || OR); c.r(x - 2, y - 2, l + 4, 1, teinte(k || OR, 1.4)); var v = toile(l, h); v.r(0, 0, l, h, "#A9CBE0"); f(v, l, h); c.x.drawImage(v.t, x, y); }
function cheminee(c, x, y, l, h, k, orne) {
  c.r(x - 1, y - 1, l + 2, h + 1, "#33262A"); c.mur(x, y, l, h, k, "pierre"); c.r(x - 3, y + Math.round(h * .46), l + 6, 4, teinte(k, 1.25)); c.r(x - 3, y + Math.round(h * .46) + 4, l + 6, 1, "rgba(30,20,30,.5)");
  var a = x + 8, b = y + Math.round(h * .46) + 9, w = l - 16, e = h - Math.round(h * .46) - 9; c.r(a, b, w, e, "#241A20"); c.r(a + 4, b + e - 5, w - 8, 3, NOYER); for (var i = 0; i < w - 10; i++) { var f = 5 + Math.round(6 * Math.abs(Math.sin(i * 1.3)) + 3 * Math.sin(i / (w - 10) * 3.14)); c.r(a + 5 + i, b + e - 4 - f, 1, f, "#F2811D"); c.r(a + 5 + i, b + e - 4 - (f >> 1), 1, f >> 1, "#FFC94A"); } lueur(c, x + l / 2, b + e - 6, 34, "#FF9A3A", .4); if (orne) orne(c, x + (l >> 1), y);
}

// ---------- posés au sol ou sur une table (y : la base) ----------
function table(c, x, y, l, h, k, o) {
  o = o || {}; var p = o.prof || 9;
  pose(c, x, y, l, h + p, function (m) { var j; for (j = 0; j < p; j++) { var r = Math.round((p - j) * .8); m.r(r, j, l - 2 * r, 1, o.nappe ? teinte(o.nappe, 1.15) : teinte(k, 1.24 - j * .02)); } if (o.nappe) { m.r(0, p, l, h - 2, o.nappe); for (j = 3; j < l; j += 7) m.r(j, p + 2, 1, h - 4, teinte(o.nappe, .78)); m.r(0, p, l, 1, teinte(o.nappe, 1.4)); if (o.frange) m.r(0, p + h - 4, l, 2, o.frange); } else { m.r(0, p, l, 4, k); m.r(0, p, l, 1, teinte(k, 1.5)); m.r(0, p + 3, l, 1, teinte(k, .6)); [3, l - 8].forEach(function (a) { m.r(a, p + 4, 5, h - 4, teinte(k, .85)); m.r(a, p + 4, 1, h - 4, teinte(k, 1.2)); }); if (o.barre) m.r(8, p + h - 7, l - 16, 2, teinte(k, .7)); if (o.plein) { m.r(3, p + 4, l - 6, h - 4, teinte(k, .8)); for (j = 8; j < l - 12; j += 16) m.r(j, p + 7, 12, h - 10, teinte(k, .95)); } } });
}
function livre(c, x, y) { pose(c, x, y, 15, 6, function (m) { m.r(0, 1, 15, 5, "#8C3B34"); m.r(1, 0, 6, 5, PAPIER); m.r(8, 0, 6, 5, "#F6EFDC"); [1, 3].forEach(function (j) { m.r(2, j, 4, 1, "#A89878"); m.r(9, j, 4, 1, "#A89878"); }); }); }
function pile(c, x, y, n) { pose(c, x, y, 13, n * 3, function (m) { for (var i = 0; i < n; i++) { m.r(i % 2, i * 3, 12, 3, CUIR[(i * 2 + x) % CUIR.length]); m.r(i % 2 + 1, i * 3 + 1, 11, 1, PAPIER); } }); }
function feuilles(c, x, y) { c.r(x, y - 3, 11, 3, PAPIER); c.r(x + 7, y - 2, 11, 3, "#F6EFDC"); c.r(x + 1, y - 2, 6, 1, "#A89878"); c.r(x + 9, y - 1, 7, 1, "#A89878"); }
function bougie(c, x, y) { c.r(x - 1, y - 2, 5, 2, OR); c.r(x, y - 8, 3, 6, "#F6EFDC"); c.r(x + 1, y - 12, 1, 4, "#FFC94A"); c.r(x + 1, y - 10, 1, 2, "#fff"); lueur(c, x + 1, y - 10, 22, "#FFC46A", .42); }
function encrier(c, x, y) { c.r(x, y - 4, 5, 4, "#2B2E44"); c.r(x, y - 4, 1, 3, "#66789A"); for (var i = 0; i < 9; i++) c.r(x + 3 + (i >> 1), y - 5 - i, 2, 1, i > 3 ? "#F6EFDC" : "#C9BEA4"); }
function balance(c, x, y) { pose(c, x, y, 25, 25, function (m) { m.r(12, 2, 2, 21, OR); m.r(7, 23, 12, 2, "#A87A24"); m.r(2, 4, 22, 1, OR); m.r(12, 0, 2, 2, OR); [3, 21].forEach(function (a) { for (var j = 0; j < 9; j++) { m.r(a - Math.round(j * .3), 5 + j, 1, 1, "#8E7648"); m.r(a + Math.round(j * .3) + 1, 5 + j, 1, 1, "#8E7648"); } m.r(a - 3, 14, 8, 2, OR); m.r(a - 2, 16, 6, 1, "#A87A24"); }); }); }
function sablier(c, x, y) { pose(c, x, y, 9, 14, function (m) { m.r(0, 0, 9, 2, BOIS); m.r(0, 12, 9, 2, BOIS); for (var j = 0; j < 10; j++) { var w = Math.max(1, Math.abs(4.5 - j) * 1.3); m.r(4 - w / 2, 2 + j, w + 1, 1, j < 5 ? "#DCEAF6" : "#E4C98A"); } }); }
function globe(c, x, y, k) { pose(c, x, y, 25, 34, function (m) { m.boule(12, 12, 10, 10, k || "#6E9CB8"); [[6, 6, 6, 4], [8, 10, 4, 6], [14, 8, 6, 4], [13, 13, 5, 5]].forEach(function (t) { m.r(t[0], t[1], t[2], t[3], "#C9B27A"); }); for (var i = 0; i < 30; i++) { var a = i / 29 * 3.4 + 1.2; m.r(12 + Math.cos(a) * 11.6, 12 + Math.sin(a) * 11.6, 1, 1, OR); } m.r(11, 23, 3, 6, BOIS); m.r(5, 29, 15, 2, CLAIR); m.r(6, 31, 2, 3, BOIS); m.r(17, 31, 2, 3, BOIS); }); }
function astrolabe(c, x, y) { for (var i = 0; i < 40; i++) { var a = i / 40 * 6.283; c.r(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 2, 2, OR); c.r(x + Math.cos(a) * 4 + 1, y + Math.sin(a) * 4 - 1, 1, 1, "#A87A24"); } c.r(x - 5, y, 12, 1, "#F2D98A"); c.r(x + 1, y - 5, 1, 12, "#A87A24"); c.r(x, y - 10, 2, 3, OR); }
function coffre(c, x, y, k) { pose(c, x, y, 34, 22, function (m) { m.r(0, 8, 34, 14, k || BOIS); for (var j = 0; j < 8; j++) m.r(j < 3 ? 2 - j + 1 : 0, j, j < 3 ? 30 + j * 2 - 1 : 34, 1, teinte(k || BOIS, 1.3 - j * .03)); m.r(0, 8, 34, 1, "#2B2026"); [4, 27].forEach(function (a) { m.r(a, 0, 3, 22, FER); m.r(a, 0, 1, 22, "#6E6C7C"); }); m.r(15, 7, 5, 6, OR); m.r(17, 10, 1, 2, "#33262A"); }); }
function tonneau(c, x, y) { pose(c, x, y, 20, 25, function (m) { m.ronde(0, 0, 20, 25, CLAIR); m.r(0, 4, 20, 2, FER); m.r(0, 18, 20, 2, FER); m.r(2, 0, 16, 2, teinte(CLAIR, 1.3)); }); }
function amphore(c, x, y, k) { pose(c, x, y, 17, 30, function (m) { for (var j = 0; j < 30; j++) { var w = j < 7 ? 3 : j < 10 ? 3 + (j - 7) * 1.7 : 8 - Math.abs(j - 14) * .37; m.r(8 - w, j, 2 * w, 1, k); m.r(8 - w, j, 1, 1, teinte(k, 1.4)); m.r(8 + w - 2, j, 2, 1, teinte(k, .7)); } m.r(3, 2, 2, 8, teinte(k, .8)); m.r(12, 2, 2, 8, teinte(k, .8)); m.r(4, 0, 9, 2, teinte(k, 1.2)); m.r(2, 13, 13, 2, "#2B2026"); m.r(3, 19, 11, 1, "#2B2026"); for (j = 3; j < 14; j += 3) m.r(j, 16, 2, 2, "#2B2026"); }); }
function ballot(c, x, y, k) { pose(c, x, y, 26, 18, function (m) { m.boule(12, 9, 12, 8, k); m.r(2, 4, 22, 11, k); m.r(2, 4, 22, 1, teinte(k, 1.3)); [8, 17].forEach(function (a) { m.r(a, 1, 2, 16, "#6E5038"); }); m.r(1, 9, 24, 1, "#6E5038"); }); }
function sac(c, x, y, k) { pose(c, x, y, 18, 18, function (m) { m.boule(9, 11, 8, 6, "#CDB88E"); m.r(2, 8, 14, 9, "#CDB88E"); m.r(2, 8, 2, 9, "#E8D8B4"); m.boule(9, 5, 6, 4, k); m.r(3, 7, 12, 2, "#B39C70"); }); }
function chaise(c, x, y, k, k2) { pose(c, x, y, 18, 32, function (m) { m.r(1, 0, 16, 15, k); m.r(3, 2, 12, 11, k2 || teinte(k, .8)); m.r(0, 16, 18, 4, k2 || teinte(k, 1.2)); m.r(0, 19, 18, 1, teinte(k, .6)); m.r(1, 20, 3, 12, k); m.r(14, 20, 3, 12, k); }); }
function banc(c, x, y, l, k) { pose(c, x, y, l, 13, function (m) { m.r(0, 0, l, 5, k); m.r(0, 0, l, 2, teinte(k, 1.3)); [3, l - 7].forEach(function (a) { m.r(a, 5, 4, 8, teinte(k, .75)); }); }); }
function trone(c, x, y, k, k2) { pose(c, x, y, 32, 52, function (m) { m.pignon(16, 0, 32, 9, k); m.r(0, 9, 32, 26, k); m.r(4, 11, 24, 22, k2); m.r(4, 11, 24, 1, teinte(k2, 1.3)); m.r(0, 30, 5, 22, k); m.r(27, 30, 5, 22, k); m.r(3, 34, 26, 6, k2); m.r(3, 40, 26, 9, teinte(k, .8)); m.r(14, 3, 4, 4, "#F4ECD8"); m.r(0, 9, 1, 40, teinte(k, 1.4)); }); }
function drapeau(c, x, y, h, ks) { c.r(x, y - h, 2, h, "#6E5038"); c.r(x, y - h - 2, 2, 2, OR); var l = 7; ks.forEach(function (k, i) { for (var a = 0; a < l; a++) { var d = Math.round(Math.sin((i * l + a) / 3.4) * 1.4); c.r(x + 2 + i * l + a, y - h + 1 + d, 1, 17, teinte(k, a % 5 === 3 ? .82 : 1)); } }); }
function plante(c, x, y) { pose(c, x, y, 24, 36, function (m) { [[12, 14, 7, 10], [6, 16, 5, 7], [18, 15, 5, 8], [12, 6, 5, 6]].forEach(function (t) { m.boule(t[0], t[1], t[2], t[3], "#4F8A4A"); }); m.r(11, 18, 2, 9, "#6A4C3A"); m.r(6, 26, 13, 10, "#D8D2C6"); m.r(6, 26, 13, 2, "#F6F2E6"); m.r(16, 28, 3, 8, "#B0AA9E"); }); }
function buste(c, x, y, k) { pose(c, x, y, 20, 46, function (m) { k = k || "#EEE6D6"; m.boule(10, 7, 5, 6, k); m.r(5, 1, 10, 4, teinte(k, .84)); m.r(8, 7, 1, 1, "#6E6458"); m.r(12, 7, 1, 1, "#6E6458"); m.r(8, 12, 4, 4, teinte(k, .85)); m.r(3, 15, 14, 7, k); m.r(3, 15, 3, 7, teinte(k, 1.2)); m.r(7, 17, 6, 5, teinte(k, .88)); m.r(5, 22, 10, 2, teinte(k, .7)); m.r(3, 24, 14, 22, "#A89C88"); m.r(1, 24, 18, 3, "#C9BEA8"); m.r(3, 27, 2, 19, "#C9BEA8"); }); }
function ecran(c, x, y, quoi) { pose(c, x, y, 28, 24, function (m) { m.r(0, 0, 28, 19, "#2B2E3A"); m.r(2, 2, 24, 14, quoi === "carte" ? "#7DB6C8" : "#EAF2F6"); if (quoi === "carte") { m.r(4, 5, 7, 6, "#7FA866"); m.r(13, 4, 9, 8, "#7FA866"); m.r(16, 8, 2, 2, "#C0392B"); } else [5, 9, 6, 11, 8].forEach(function (h, i) { m.r(5 + i * 4, 15 - h, 3, h, ["#3F6EA8", "#D9A93C", "#A8402F", "#4F8A5A", "#3F6EA8"][i]); }); m.r(12, 19, 4, 3, "#4A4E5E"); m.r(8, 22, 12, 2, "#4A4E5E"); }); }

// ---------- quelques motifs ----------
function mosaique(c, x, y, l, h) {
  points(c, x, y, l, h, function (i, j) { var a = i % 24, b = Math.abs(a - 12) + Math.abs((j % 24) - 12), g = .86 + .3 * hasard(i >> 1, j >> 1); return j < 2 || j > h - 3 ? ["#7A2E3A", g] : j < 4 || j > h - 5 ? ["#F0E2BC", g] : b < 3 ? ["#F0E2BC", g] : b < 6 ? ["#2F6E8E", g] : b < 8 ? ["#7A2E3A", g] : ["#D8A63A", g]; });
}
// des étoiles et des croix : le décor géométrique des villes de l'Islam
function etoiles(c, x, y, l, h, k, k2) { points(c, x, y, l, h, function (i, j) { var a = Math.abs((i % 14) - 7), b = Math.abs((j % 14) - 7), d = Math.min(Math.max(a, b), (a + b) * .72); return d < 2 ? [k2, 1.2] : d > 3.6 && d < 4.8 ? [k2, .95] : [k, .92 + .12 * hasard(i, j)]; }); }
function frise(c, x, y, l, k, k2) { c.r(x, y, l, 9, k); for (var i = 0; i < l - 6; i += 9) { c.r(x + i, y + 2, 7, 1, k2); c.r(x + i, y + 2, 1, 5, k2); c.r(x + i, y + 6, 5, 1, k2); c.r(x + i + 4, y + 4, 1, 3, k2); c.r(x + i + 2, y + 4, 3, 1, k2); } c.r(x, y, l, 1, teinte(k, 1.3)); c.r(x, y + 8, l, 1, teinte(k, .6)); }
function engrenage(c, x, y, r, k) { for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; c.r(x + Math.round(Math.cos(a) * (r + 1)) - 1, y + Math.round(Math.sin(a) * (r + 1)) - 1, 3, 3, teinte(k, .8)); } c.boule(x, y, r, r, k); c.boule(x, y, Math.round(r * .62), Math.round(r * .62), "#33262A"); c.r(x - r + 1, y - 1, 2 * r - 1, 2, k); c.r(x - 1, y - r + 1, 2, 2 * r - 1, k); c.boule(x, y, 2, 2, OR); }
function miroir(c, x, y, l, h) { ouverture(c, x, y, l, h, { forme: "arc", cadre: OR, carreaux: 9, plomb: "#B8C4CC", ciel: ["#A9C4D4", "#D4E4EA"], dans: function (v, a, b) { v.r(0, b * .62, a, b, "#A8BCA8"); for (var i = 0; i < b; i++) v.r(a - i * .7, i, 3, 1, "#EAF4F8"); } }); }
function affichette(c, x, y, l, h, k) { c.r(x - 1, y - 1, l + 2, h + 2, "#33262A"); c.r(x, y, l, h, k || PAPIER); c.r(x + 2, y + 2, l - 4, 3, "#7A5A4A"); for (var j = 7; j < h - 2; j += 2) c.r(x + 2, y + j, l - 4 - (j * 3) % 5, 1, "#A8967A"); }
function gradins(c, x, y, l, n, k) { for (var i = 0; i < n; i++) { c.r(x, y + i * 11, l, 11, teinte(k, .8 + i * .1)); c.r(x, y + i * 11, l, 3, teinte(k, 1.3)); c.r(x, y + i * 11 + 10, l, 1, "#2B2026"); for (var j = 6; j < l; j += 16) c.r(x + j, y + i * 11 + 3, 1, 7, teinte(k, .62)); } }

// ---------- LES SALLES ----------
var SALLES = {
  // ----- 5e -----
  byzance: { nom: "Une salle de palais, à Constantinople", mur: ["marbre", "#B79C86"], murs: ["marbre", "#A88C7A"], sol: ["damier", "#CDBBA2", "#8A5750"], plafond: ["caissons", "#C08F36", "#7A5420"],
    fond: function (c) {
      mosaique(c, 0, 0, LF, 28); [8, 62, 134, 188].forEach(function (x) { ouverture(c, x, 36, 36, 62, { forme: "arc", vue: "iles", pan: [x, 232], cadre: "#EADFC4" }); });
      [0, 53, 98, 126, 179, 224].forEach(function (x) { colonne(c, x, 30, 9, 80, "#7E9A84", "corinthe"); }); rideau(c, 9, 38, 9, 60, "#7A3A7E"); rideau(c, 213, 38, 9, 60, "#7A3A7E"); },
    gauche: function (c) { mosaique(c, 0, 0, 72, 26); tenture(c, 20, 34, 30, 52, "#7A3A7E", "losanges"); }, droite: function (c) { mosaique(c, 0, 0, 72, 26); tenture(c, 22, 34, 30, 52, "#7A3A7E", "losanges"); },
    devant: function (c) { tapis(c, 138, 172, 74, "#8C3B4A", "#4A2F5E"); trone(c, 144, 142, "#C99A3A", "#7A3A7E"); lustre(c, 100, 14, 24, OR); lustre(c, 220, 14, 24, OR); } },
  bagdad: { nom: "Une bibliothèque de savants, à Bagdad", mur: ["platre", "#CDB48A"], murs: ["platre", "#BDA278"], sol: ["dalles", "#B99A74"], plafond: ["poutres", "#6E4A30", "#A9764A"],
    fond: function (c) {
      etoiles(c, 0, 0, LF, 21, "#2F7A86", "#E9D9A8"); c.r(0, 21, LF, 2, OR);
      ouverture(c, 88, 28, 56, 74, { forme: "persan", cadre: "#EADFC4", ciel: ["#6FA8D8", "#E9DDB8"], dans: function (v, l, h) { v.r(0, h * .62, l, h, "#D2B27C"); [[4, 10], [16, 16], [40, 13]].forEach(function (b) { v.r(b[0], h * .62 - b[1], 10, b[1], "#C79E68"); }); v.dome(32, h * .62 - 20, 8, 8, "#3E8E96"); v.r(24, h * .62 - 12, 16, 12, "#D9BC88"); [[10, 0], [50, 3]].forEach(function (p) { v.r(p[0], h * .5 + p[1], 2, 20, "#7A5A3A"); v.boule(p[0], h * .48 + p[1], 6, 3, "#4F8A4A"); }); } });
      etagere(c, 6, 30, 66, 78, { rangs: 5, quoi: ["plats", "rouleaux", "plats"], k: "#8A5A38" }); etagere(c, 160, 30, 66, 78, { rangs: 5, quoi: ["plats", "plats", "fioles", "rouleaux"], k: "#8A5A38" }); },
    gauche: function (c) { etoiles(c, 0, 0, 72, 21, "#2F7A86", "#E9D9A8"); ouverture(c, 16, 32, 34, 48, { forme: "persan", cadre: "#EADFC4", carreaux: 6, plomb: "#8A5A38" }); }, droite: function (c) { etoiles(c, 0, 0, 72, 21, "#2F7A86", "#E9D9A8"); etagere(c, 10, 32, 52, 74, { rangs: 5, quoi: ["plats", "rouleaux"], k: "#8A5A38" }); },
    devant: function (c) { tapis(c, 130, 176, 92, "#8E3B36", "#2F4E72"); table(c, 104, 160, 112, 15, "#8A5A38", { prof: 11, plein: 1 }); livre(c, 122, 143); livre(c, 172, 144); encrier(c, 146, 144); astrolabe(c, 206, 130); bougie(c, 112, 143); lampe(c, 98, 18, OR); lampe(c, 222, 18, OR); } },
  seigneur: { nom: "La grande salle d'un château", mur: ["pierre", "#9A8C76"], murs: ["pierre", "#8C7E6A"], sol: ["dalles", "#8C7C66"], plafond: ["poutres", "#4A3426", "#7A5236"],
    fond: function (c) {
      cheminee(c, 78, 26, 76, 84, "#A89880", function (c, x, y) { ecu(c, x - 7, y + 9, "#B5402F", "#D9A93C"); });
      ouverture(c, 48, 14, 11, 50, { forme: "ogive", vue: "campagne", cadre: "#C2B49A" }); ouverture(c, 173, 14, 11, 50, { forme: "ogive", vue: "campagne", cadre: "#C2B49A" });
      tenture(c, 10, 14, 26, 62, "#A8392F", "bandes"); tenture(c, 196, 14, 26, 62, "#A8392F", "bandes"); ecu(c, 95, 5, "#3F6EA8", "#EADFC4"); ecu(c, 123, 5, "#D9A93C", "#3E7A4A"); },
    gauche: function (c) { torche(c, 54, 36); ouverture(c, 22, 20, 15, 56, { forme: "ogive", vue: "campagne", cadre: "#C2B49A" }); }, droite: function (c) { torche(c, 14, 36); ecu(c, 38, 26, "#3E7A4A", "#EADFC4"); for (var i = 0; i < 44; i++) { c.r(28 + i * .8, 88 - i * .7, 3, 2, i < 8 ? OR : "#D9D6E0"); c.r(62 - i * .8, 88 - i * .7, 3, 2, i < 8 ? OR : "#D9D6E0"); } },
    devant: function (c) { table(c, 86, 164, 148, 22, NOYER, { prof: 11, barre: 1 }); pose(c, 150, 142, 20, 8, function (m) { m.r(2, 0, 16, 5, "#C9A06A"); m.r(0, 4, 20, 4, "#8E9098"); m.r(3, 1, 6, 1, "#E9C98E"); }); [112, 196].forEach(function (x) { bougie(c, x, 142); }); [130, 182].forEach(function (x) { c.r(x, 135, 5, 6, "#B9B6C2"); c.r(x + 1, 141, 3, 2, "#8E8C98"); }); banc(c, 96, 177, 128, NOYER); } },
  drapier: { nom: "La boutique d'un drapier", mur: ["platre", "#CDB992"], murs: ["platre", "#BFAA84"], sol: ["planches", "#8A6442"], plafond: ["poutres", "#5C3E28", "#8A5E3C"],
    fond: function (c) {
      [0, 74, 154, 226].forEach(function (x) { c.r(x, 0, 6, HF, NOYER); c.r(x, 0, 1, HF, CLAIR); }); c.r(0, 0, LF, 5, NOYER); c.r(0, 60, LF, 4, NOYER);
      ouverture(c, 88, 13, 58, 42, { vue: "bourg", cadre: NOYER, meneau: 1 }); [[78, 0], [150, 1]].forEach(function (p) { c.r(p[0], 11, 8, 46, CLAIR); c.r(p[0], 11, 8, 1, "#C8935E"); c.r(p[0], 22, 8, 1, NOYER); c.r(p[0], 44, 8, 1, NOYER); });
      etagere(c, 9, 9, 62, 98, { rangs: 5, quoi: "etoffes" }); etagere(c, 163, 9, 60, 98, { rangs: 5, quoi: "etoffes" }); },
    gauche: function (c) { c.r(0, 0, 6, HF, NOYER); c.r(66, 0, 6, HF, NOYER); [["#A8402F", 12], ["#3F6EA8", 30], ["#D9A93C", 48]].forEach(function (t) { rideau(c, t[1], 14, 14, 74, t[0]); }); }, droite: function (c) { c.r(0, 0, 6, HF, NOYER); c.r(66, 0, 6, HF, NOYER); ouverture(c, 16, 18, 36, 40, { vue: "bourg", cadre: NOYER, carreaux: 8 }); },
    devant: function (c) { table(c, 76, 164, 168, 24, BOIS, { prof: 12, plein: 1 }); balance(c, 148, 139); [["#A8402F", 92], ["#4F8A5A", 112], ["#D9A93C", 186]].forEach(function (t) { pose(c, t[1], 141, 19, 9, function (m) { m.r(0, 0, 19, 9, t[0]); m.r(0, 0, 19, 2, teinte(t[0], 1.4)); m.boule(3, 4, 3, 4, teinte(t[0], 1.2)); m.r(3, 4, 1, 1, "#33262A"); }); }); livre(c, 212, 140); [176, 179, 178].forEach(function (x, i) { c.r(x, 138 - i * 2, 4, 2, OR); }); coffre(c, 36, 172); } },
  sacre: { nom: "La nef d'une cathédrale, un jour de sacre", mur: ["pierre", "#A79C8A"], murs: ["pierre", "#978C7C"], sol: ["damier", "#B9AD98", "#7A7068"], plafond: ["caissons", "#8E8472", "#B9AD98"],
    fond: function (c) {
      function vitrail(x, l, h, g) { ouverture(c, x, 10, l, h, { forme: "ogive", cadre: "#D3C8B2", dans: function (v, a, b) { points(v, 0, 0, a, b, function (i, j) { var u = Math.floor(i / 5), w = Math.floor(j / 6), p = i % 5 === 4 || j % 6 === 5; return p ? ["#2B2638", 1] : [["#2F5EA8", "#A8303A", "#2F5EA8", "#D9A93C", "#2E7A5A", "#7A3E8E"][Math.floor(hasard(u + g, w) * 6)], 1 + .3 * hasard(i, j)]; }); }, meneau: 1 }); }
      vitrail(40, 26, 74, 1); vitrail(82, 30, 82, 4); vitrail(120, 30, 82, 7); vitrail(166, 26, 74, 11); ouverture(c, 105, 6, 22, 22, { forme: "rond", cadre: "#D3C8B2", dans: function (v) { points(v, 0, 0, 22, 22, function (i, j) { var a = Math.atan2(j - 11, i - 11), r = Math.sqrt((i - 11) * (i - 11) + (j - 11) * (j - 11)); return r < 3 ? [OR, 1.2] : Math.abs(Math.sin(a * 4)) < .2 ? ["#2B2638", 1] : [r < 7 ? "#A8303A" : "#2F5EA8", 1.1]; }); } });
      [0, 30, 70, 154, 194, 224].forEach(function (x) { colonne(c, x, 0, 8, HF, "#B9AD98"); }); tenture(c, 11, 8, 16, 82, "#2F4E8E", "lys"); tenture(c, 206, 8, 16, 82, "#2F4E8E", "lys"); },
    gauche: function (c) { colonne(c, 56, 0, 10, HF, "#A79C8A"); ouverture(c, 18, 14, 26, 70, { forme: "ogive", cadre: "#D3C8B2", carreaux: 5, plomb: "#2B2638", ciel: ["#3F6EB8", "#A8404A"] }); }, droite: function (c) { colonne(c, 6, 0, 10, HF, "#A79C8A"); ouverture(c, 28, 14, 26, 70, { forme: "ogive", cadre: "#D3C8B2", carreaux: 5, plomb: "#2B2638", ciel: ["#A8404A", "#3F6EB8"] }); },
    devant: function (c) { rai(c, [[128, 30], [158, 30], [120, 180], [60, 180]], "#8FB4F2", .1); rai(c, [[166, 30], [194, 30], [262, 180], [200, 180]], "#F2A08F", .09); for (var i = 0; i < 3; i++) { c.r(110 - i * 7, 130 + i * 5, 100 + i * 14, 5, teinte("#B9AD98", 1.1 - i * .06)); c.r(110 - i * 7, 130 + i * 5, 100 + i * 14, 1, "#E4DAC6"); } tapis(c, 144, 180, 22, "#2F4E8E", "#24386A"); trone(c, 144, 132, "#C99A3A", "#2F4E8E"); [104, 212].forEach(function (x) { c.r(x, 104, 2, 36, OR); c.r(x - 4, 138, 10, 3, "#A87A24"); bougie(c, x - 1, 104); }); } },
  cabine: { nom: "La cabine du capitaine", mur: ["planches", "#8A5E3C"], murs: ["planches", "#7A5236"], sol: ["planches", "#7E5838"], plafond: ["poutres", "#4E3423", "#7A5236"],
    fond: function (c) {
      c.r(0, 0, LF, 6, NOYER); c.r(0, 6, LF, 1, CLAIR); [[72, 26], [104, 26], [136, 26]].forEach(function (f) { ouverture(c, f[0], 14, f[1], 46, { vue: "mer", pan: [f[0] - 60, 110], cadre: NOYER, carreaux: 8, ciel: ["#7FB8DE", "#E4EED8"] }); });
      [0, 64, 168, 226].forEach(function (x) { c.r(x, 0, 6, HF, NOYER); c.r(x, 0, 1, HF, CLAIR); }); c.r(0, 66, LF, 4, NOYER);
      carte(c, 14, 20, "atlantique-nord", { terre: "#D2B57A", mer: "#E9DDBC", traits: [[33, 10, 8, 14, 3], [31, 12, 6, 16, 1]], baguettes: 1 }); etagere(c, 178, 14, 44, 48, { rangs: 3, quoi: ["rouleaux", "livres", "rouleaux"], k: NOYER }); },
    gauche: function (c) { ouverture(c, 22, 24, 26, 26, { forme: "rond", vue: "mer", cadre: OR }); c.r(0, 72, 72, 4, NOYER); }, droite: function (c) { ouverture(c, 24, 24, 26, 26, { forme: "rond", vue: "mer", cadre: OR }); c.r(0, 72, 72, 4, NOYER); },
    devant: function (c) { table(c, 92, 164, 136, 22, NOYER, { prof: 12, barre: 1 }); c.r(120, 134, 52, 8, "#E9DDBC"); c.r(124, 136, 20, 1, "#8E7648"); c.r(150, 138, 16, 1, "#8E7648"); c.r(136, 135, 1, 6, "#A8402F"); astrolabe(c, 190, 133); sablier(c, 208, 143); bougie(c, 104, 142); lampe(c, 100, 22, OR); coffre(c, 44, 172); tonneau(c, 256, 168); } },
  atelier: { nom: "L'atelier d'un artiste, à Florence", mur: ["platre", "#C9A67E"], murs: ["platre", "#B8946E"], sol: ["dalles", "#B07A5A"], plafond: ["poutres", "#6E4A30", "#A9764A"],
    fond: function (c) {
      ouverture(c, 86, 8, 62, 70, { forme: "arc", cadre: "#DDD0B2", ciel: ["#7FB4E0", "#F2E4C4"], dans: function (v, l, h) { v.r(0, h * .72, l, h, "#D8A878"); for (var i = 0; i < l; i += 8) { v.r(i, h * .68 - (i * 3) % 6, 8, h, i % 3 ? "#E4C49A" : "#D2A67A"); v.r(i, h * .68 - (i * 3) % 6, 8, 3, "#B5583E"); } v.r(20, h * .54, 24, 20, "#EADFC4"); v.dome(32, h * .24, 13, 21, "#C0583C", "#F2E8D0"); v.r(30, h * .24 - 7, 4, 8, "#F2E8D0"); v.r(50, h * .36, 6, 40, "#E4D2B0"); } });
      cadre(c, 14, 16, 26, 32, function (v) { v.r(0, 18, 26, 14, "#6E8A5A"); v.dome(18, 12, 9, 7, "#8FA2B4"); v.r(4, 12, 3, 16, "#5E4A3A"); v.boule(5, 10, 5, 5, "#4F7A4A"); }); c.r(48, 24, 26, 1, NOYER); affichette(c, 50, 26, 20, 26); etagere(c, 164, 14, 58, 62, { rangs: 4, quoi: ["fioles", "pots", "livres", "rouleaux"], pots: ["#B5402F", "#3F6EA8", "#D9A93C", "#4F8A5A"] }); },
    gauche: function (c) { ouverture(c, 18, 16, 34, 58, { forme: "arc", vue: "campagne", cadre: "#DDD0B2" }); }, droite: function (c) { cadre(c, 16, 20, 34, 26, function (v) { v.r(0, 14, 34, 12, "#8FA866"); v.r(12, 6, 10, 12, "#E4D2B0"); v.fleche(17, 1, 12, 6, "#B5583E"); }); affichette(c, 22, 56, 22, 26); },
    devant: function (c) { rai(c, [[30, 24], [62, 40], [130, 180], [30, 180]], "#FFE9B8", .12); table(c, 100, 164, 120, 22, BOIS, { prof: 11, barre: 1 }); pose(c, 146, 145, 30, 30, function (m) { m.r(3, 20, 24, 10, "#D8B98A"); m.dome(15, 5, 12, 16, "#C98A5A", "#F2E4C4"); m.r(13, 0, 4, 6, "#E9D6AE"); m.r(3, 20, 24, 1, "#F2E4C4"); [7, 14, 21].forEach(function (x) { m.r(x, 23, 2, 5, NOYER); }); }); feuilles(c, 112, 145); [184, 192, 200].forEach(function (x, i) { c.r(x, 139, 6, 5, ["#B5402F", "#3F6EA8", "#D9A93C"][i]); c.r(x, 139, 6, 1, "#F2E4C4"); }); pose(c, 38, 172, 36, 74, function (m) { for (var j = 0; j < 74; j++) { m.r(17 - j * .2, j, 2, 1, BOIS); m.r(18 + j * .2, j, 2, 1, NOYER); } m.r(0, 10, 36, 36, "#EADFC4"); m.r(2, 12, 32, 32, "#A9CBE0"); m.r(2, 30, 32, 14, "#8FA866"); m.dome(20, 20, 7, 9, "#C0583C"); m.r(13, 29, 14, 7, "#EADFC4"); m.r(0, 46, 36, 3, CLAIR); }); buste(c, 262, 168); } },
  renaissance: { nom: "Une salle du château de Chambord", mur: ["platre", "#CDBB98"], murs: ["platre", "#BDAA88"], sol: ["damier", "#D3C4A4", "#A5684E"], plafond: ["caissons", "#8E6A3E", "#5C3E28"], plinthe: "#8A6A4A",
    fond: function (c) {
      cheminee(c, 74, 4, 84, 106, "#D9CCB0", function (c, x, y) { c.r(x - 34, y + 6, 68, 36, "#2F4E8E"); c.r(x - 34, y + 6, 68, 1, OR); c.r(x - 34, y + 41, 68, 1, OR); [[-26, 0], [20, 0]].forEach(function (p) { c.r(x + p[0] + 2, y + 16, 2, 14, OR); c.r(x + p[0], y + 19, 6, 4, OR); c.r(x + p[0] - 2, y + 21, 2, 4, OR); c.r(x + p[0] + 6, y + 21, 2, 4, OR); c.r(x + p[0], y + 26, 6, 1, "#A87A24"); }); c.r(x - 9, y + 27, 18, 8, OR); [-9, -3, 3, 8].forEach(function (d) { c.r(x + d, y + 21, 2, 7, OR); c.r(x + d, y + 19, 2, 2, "#B5402F"); }); c.r(x - 9, y + 31, 18, 1, "#A8402F"); });
      ouverture(c, 40, 10, 24, 70, { vue: "jardin", cadre: "#E9DEC6", carreaux: 8, plomb: "#A8967A", meneau: 1 }); ouverture(c, 168, 10, 24, 70, { vue: "jardin", cadre: "#E9DEC6", carreaux: 8, plomb: "#A8967A", meneau: 1 }); tenture(c, 6, 8, 24, 78, "#2F4E8E", "lys"); tenture(c, 202, 8, 24, 78, "#2F4E8E", "lys"); },
    gauche: function (c) { ouverture(c, 20, 14, 32, 66, { vue: "jardin", cadre: "#E9DEC6", carreaux: 8, plomb: "#A8967A" }); }, droite: function (c) { cadre(c, 12, 18, 46, 40, function (v) { v.r(0, 0, 46, 40, "#4E6E4A"); v.r(0, 24, 46, 16, "#7A8E52"); [6, 20, 36].forEach(function (x) { v.boule(x, 14, 8, 9, "#3E6E46"); v.r(x, 20, 2, 12, "#5C3A26"); }); v.r(14, 28, 9, 5, "#A97C4E"); v.r(22, 24, 3, 6, "#A97C4E"); }, "#8A5E3C"); },
    devant: function (c) { tapis(c, 132, 176, 84, "#A8392F", "#2F4E8E"); table(c, 106, 160, 108, 20, NOYER, { prof: 10, nappe: "#A8392F", frange: OR }); livre(c, 130, 139); globe(c, 182, 141); bougie(c, 116, 139); bougie(c, 168, 139); lustre(c, 90, 16, 26, OR); lustre(c, 230, 16, 26, OR); chaise(c, 60, 172, NOYER, "#2F4E8E"); chaise(c, 242, 172, NOYER, "#2F4E8E"); } },
  quartier: { nom: "La salle d'une maison de quartier", mur: ["platre", "#8FC2B4"], murs: ["platre", "#7FB0A4"], sol: ["damier", "#D9CDB8", "#B9A68C"], plafond: ["platre", "#D9D4C4"], plinthe: "#E0A04A",
    fond: function (c, v) {
      ouverture(c, 6, 14, 60, 56, { vue: v === "contrastes" ? "contrastes" : "dense", cadre: "#F2EDE0", meneau: 1 }); ouverture(c, 166, 14, 60, 56, { vue: v === "contrastes" ? "contrastes" : "dense", cadre: "#F2EDE0", meneau: 1 });
      carte(c, 87, 12, "monde", { mer: "#BFDDEA", terre: "#E4B95E", bord: "#F6F2E6", points: v === "contrastes" ? [[31, 6]] : [[41, 6]] });
      c.r(84, 46, 64, 40, "#33262A"); c.r(85, 47, 62, 38, "#F6F2E6"); c.r(92, 78, 48, 1, "#4A4E5E"); c.r(92, 52, 1, 26, "#4A4E5E"); if (v === "contrastes") [6, 9, 13, 24].forEach(function (h, i) { c.r(97 + i * 11, 78 - h, 7, h, ["#C96A4A", "#D9A93C", "#4F8A5A", "#3F6EA8"][i]); }); else for (var i = 0; i < 44; i++) { var h = 3 + Math.round(Math.pow(i / 44, 2.2) * 20); c.r(94 + i, 78 - h, 1, h, i % 2 ? "#D9785A" : "#C96A4A"); } },
    gauche: function (c) { [["#E4B95E", 10], ["#C96A4A", 34]].forEach(function (a) { affichette(c, a[1], 24, 18, 26, a[0]); }); etagere(c, 8, 62, 52, 44, { rangs: 2, quoi: ["livres", "dossiers"], k: "#C99A5C" }); }, droite: function (c) { c.r(12, 14, 40, 96, "#33262A"); c.r(14, 16, 36, 94, "#3F7A9E"); c.r(18, 22, 28, 30, "#BFDDEA"); c.r(18, 62, 28, 38, "#35688A"); c.r(44, 60, 3, 4, OR); },
    devant: function (c) { c.r(159, 0, 2, 7, "#8E8C98"); c.r(134, 7, 52, 2, "#C9C4B8"); c.r(154, 6, 12, 5, "#E4DFD2"); table(c, 98, 162, 124, 20, "#D9C49A", { prof: 11 }); pile(c, 114, 143, 3); ecran(c, 146, 143, "carte"); feuilles(c, 186, 143); chaise(c, 66, 174, "#C96A4A", "#E08A5E"); chaise(c, 238, 174, "#3F7A9E", "#5E9ABE"); plante(c, 266, 166); } },

  // ----- seconde -----
  horloge: { nom: "Dans la tour du temps", mur: ["brique", "#9A6A54", "#6E4A40"], murs: ["brique", "#8A5E4C", "#5E3E38"], sol: ["planches", "#7E5838"], plafond: ["poutres", "#3E2C24", "#7A5236"],
    fond: function (c) {
      c.boule(116, 43, 41, 41, NOYER); c.boule(116, 43, 38, 38, "#F2E4B8"); lueur(c, 116, 43, 60, "#FFF0C0", .5); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; c.r(115 + Math.round(Math.cos(a) * 32) - (i % 3 ? 0 : 1), 42 + Math.round(Math.sin(a) * 32) - (i % 3 ? 0 : 1), i % 3 ? 2 : 4, i % 3 ? 2 : 4, NOYER); } for (i = 0; i < 26; i++) c.r(115 + i * .6, 43 - i * .85, 2, 2, "#33262A"); for (i = 0; i < 18; i++) c.r(115 - i * .8, 43 - i * .4, 3, 3, "#33262A"); c.boule(116, 43, 3, 3, OR);
      engrenage(c, 60, 20, 15, "#B98A3E"); engrenage(c, 40, 46, 11, "#8E8C98"); engrenage(c, 172, 18, 13, "#8E8C98"); engrenage(c, 190, 44, 16, "#B98A3E");
      var F = ["#C9775A", "#6E9A5E", "#D9A93C", "#4F7AA8"]; etagere(c, 2, 64, 72, 45, { rangs: 2, quoi: "dossiers", dossiers: F }); etagere(c, 158, 64, 72, 45, { rangs: 2, quoi: "dossiers", dossiers: F }); },
    gauche: function (c) { etagere(c, 8, 12, 54, 96, { rangs: 5, quoi: ["livres", "dossiers", "livres"] }); }, droite: function (c) { engrenage(c, 30, 26, 16, "#B98A3E"); engrenage(c, 52, 50, 11, "#8E8C98"); c.r(28, 42, 2, 60, "#8E8C98"); c.boule(29, 98, 7, 7, OR); },
    devant: function (c) { table(c, 98, 164, 124, 22, NOYER, { prof: 12, plein: 1 }); livre(c, 126, 143); feuilles(c, 150, 144); pile(c, 194, 143, 4); sablier(c, 180, 143); bougie(c, 108, 143); } },
  portique: { nom: "Sous un portique, à Athènes", mur: ["platre", "#B5563E"], murs: ["platre", "#A34C38"], sol: ["dalles", "#CDBB98"], plafond: ["poutres", "#8A5E3C", "#C99A5C"], plinthe: "#3F6E8E",
    fond: function (c) {
      ouverture(c, 34, 14, 164, 78, { cadre: "#EADFC4", bord: 0, ciel: ["#6FB0E4", "#DCEEF2"], dans: function (v, l, h) { v.eau(0, h * .66, l, h); v.dome(120, h * .5, 52, 16, "#B9A87A"); v.dome(30, h * .58, 40, 9, "#A99E74"); v.r(100, h * .5 - 6, 40, 8, "#D9CCA8"); for (var i = 0; i < 7; i++) v.r(102 + i * 6, h * .5 - 15, 2, 10, "#F6F0E0"); v.r(100, h * .5 - 17, 38, 3, "#F6F0E0"); v.pignon(119, h * .5 - 22, 38, 5, "#F6F0E0"); v.r(0, h * .8, l, h, "#8FA25E"); [[14, 0], [66, 4], [150, 2]].forEach(function (p) { v.boule(p[0], h * .78 + p[1], 9, 7, "#6E8A5A"); }); } });
      frise(c, 0, 0, LF, "#EADFC4", "#3F6E8E"); c.r(0, 9, LF, 5, "#D9CDB2"); [30, 76, 144, 190].forEach(function (x) { colonne(c, x, 12, 12, 98, "#EADFC8", "dorique"); }); etagere(c, 2, 26, 24, 80, { rangs: 5, quoi: ["rouleaux", "pots"], pots: ["#C96A3E", "#33262A", "#C96A3E"] }); etagere(c, 206, 26, 24, 80, { rangs: 5, quoi: ["pots", "rouleaux"], pots: ["#33262A", "#C96A3E"] }); },
    gauche: function (c) { frise(c, 0, 0, 72, "#EADFC4", "#3F6E8E"); c.r(12, 26, 48, 44, "#33262A"); c.r(13, 27, 46, 42, "#D9A05E"); c.eau(13, 54, 46, 15); c.r(26, 48, 20, 5, NOYER); c.r(35, 32, 1, 16, NOYER); c.r(28, 33, 15, 11, "#F2E8D0"); for (var i = 0; i < 5; i++) c.r(25 + i * 4, 53, 1, 5, NOYER); }, droite: function (c) { frise(c, 0, 0, 72, "#EADFC4", "#3F6E8E"); c.r(12, 26, 48, 44, "#33262A"); c.r(13, 27, 46, 42, "#D9A05E"); c.r(20, 36, 32, 3, "#EADFC4"); c.pignon(36, 29, 32, 7, "#EADFC4"); [22, 30, 38, 47].forEach(function (x) { c.r(x, 39, 3, 22, "#EADFC4"); }); c.r(18, 61, 36, 3, "#EADFC4"); },
    devant: function (c) { rai(c, [[120, 26], [180, 26], [240, 180], [130, 180]], "#FFF3CF", .1); amphore(c, 56, 166, "#C96A3E"); amphore(c, 246, 166, "#C96A3E"); amphore(c, 266, 172, "#B9553A"); table(c, 112, 162, 96, 18, "#CDBB98", { prof: 11 }); feuilles(c, 126, 145); c.r(160, 138, 18, 5, "#E4D2A0"); c.r(158, 137, 3, 7, CLAIR); c.r(177, 137, 3, 7, CLAIR); encrier(c, 188, 145); } },
  comptoir: { nom: "Un comptoir de marchands, à Venise", mur: ["brique", "#B5745A", "#8A5444"], murs: ["brique", "#A3664E", "#7A4A3E"], sol: ["dalles", "#A99880"], plafond: ["poutres", "#5C3E28", "#8A5E3C"],
    fond: function (c) {
      [74, 100, 126].forEach(function (x) { ouverture(c, x, 10, 22, 66, { forme: "persan", cadre: "#F2EADA", ciel: ["#7FB8DE", "#F2E4C4"], dans: function (v, l, h) { v.eau(0, h * .6, l, h); v.r(0, h * .5, l, h * .11, "#D9A88A"); for (var i = 1; i < l; i += 5) v.r(i, h * .52, 2, 4, "#6E4A4A"); if (x === 100) { v.r(10, h * .3, 1, 30, NOYER); v.pignon(14, h * .3, 12, 18, "#F6EFDC"); v.r(3, h * .7, 16, 3, NOYER); } } }); });
      carte(c, 12, 18, "mediterranee", { terre: "#D2B57A", mer: "#7FA9B8", points: [[17, 5], [32, 11], [28, 21], [2, 17]], traits: [[17, 6, 32, 11, -3], [18, 7, 28, 21, -2]], baguettes: 1 }); etagere(c, 162, 12, 62, 58, { rangs: 4, quoi: ["pots", "etoffes", "fioles", "livres"] }); c.r(0, 82, LF, 3, NOYER); },
    gauche: function (c) { ouverture(c, 20, 18, 30, 58, { forme: "persan", vue: "mer", cadre: "#F2EADA" }); }, droite: function (c) { etagere(c, 8, 16, 54, 90, { rangs: 5, quoi: ["etoffes", "pots", "dossiers"] }); },
    devant: function (c) { table(c, 96, 164, 128, 22, BOIS, { prof: 12, nappe: "#3E7A5E", frange: OR }); balance(c, 122, 142); livre(c, 156, 143); [184, 190, 187, 196].forEach(function (x, i) { c.r(x, 141 - (i === 2 ? 2 : 0), 5, 2, OR); }); encrier(c, 208, 143); [["#C96A3E", 34], ["#D9A93C", 54]].forEach(function (t) { sac(c, t[1], 174, t[0]); }); ballot(c, 250, 172, "#B98A6A"); ballot(c, 262, 156, "#8FA2A8"); tonneau(c, 40, 157); } },
  imprimerie: { nom: "L'atelier d'un imprimeur", mur: ["platre", "#C9B68E"], murs: ["platre", "#B9A47C"], sol: ["planches", "#8A6442"], plafond: ["poutres", "#5C3E28", "#8A5E3C"],
    fond: function (c) {
      ouverture(c, 82, 26, 30, 44, { vue: "bourg", cadre: NOYER, carreaux: 6, plomb: "#6E6A72" }); ouverture(c, 120, 26, 30, 44, { vue: "bourg", cadre: NOYER, carreaux: 6, plomb: "#6E6A72" });
      [4, 12].forEach(function (y, k) { c.r(0, y, LF, 1, NOYER); for (var x = 4 + k * 7; x < LF - 12; x += 15) { if (k && x > 74 && x < 150) continue; c.r(x, y + 1, 11, 14, k ? "#F6EFDC" : "#E4D8BC"); for (var j = 0; j < 4; j++) c.r(x + 2, y + 4 + j * 3, 7, 1, "#8E8272"); } });
      affichette(c, 162, 34, 18, 26); c.r(8, 34, 58, 74, "#33262A"); for (var j = 0; j < 4; j++) for (var i = 0; i < 6; i++) { c.r(10 + i * 9, 36 + j * 11, 8, 9, "#A9764A"); c.r(10 + i * 9, 36 + j * 11, 8, 1, "#C8935E"); c.r(12 + i * 9, 39 + j * 11, 4, 4, i % 2 ? "#6E6A72" : "#8E8C98"); } c.r(9, 81, 56, 27, NOYER); },
    gauche: function (c) { ouverture(c, 20, 22, 32, 46, { vue: "bourg", cadre: NOYER, carreaux: 6, plomb: "#6E6A72" }); }, droite: function (c) { etagere(c, 8, 20, 54, 88, { rangs: 5, quoi: ["livres", "plats", "rouleaux", "livres"] }); },
    devant: function (c) {
      pose(c, 226, 172, 52, 92, function (m) { m.r(2, 0, 48, 9, BOIS); m.r(2, 0, 48, 2, CLAIR); m.r(4, 9, 7, 83, BOIS); m.r(41, 9, 7, 83, NOYER); m.r(4, 9, 2, 83, CLAIR); m.r(23, 9, 6, 24, "#8E8C98"); for (var j = 11; j < 32; j += 3) m.r(23, j, 6, 1, "#5E5C68"); m.r(8, 26, 36, 5, CLAIR); m.r(14, 36, 24, 8, BOIS); m.r(14, 36, 24, 2, "#C8935E"); m.r(0, 56, 52, 7, CLAIR); m.r(0, 56, 52, 1, "#D8A878"); m.r(12, 50, 28, 6, "#F6EFDC"); for (j = 0; j < 5; j++) m.r(15 + j * 5, 52, 3, 1, "#6E6458"); m.r(11, 76, 30, 5, NOYER); });
      table(c, 92, 164, 118, 22, BOIS, { prof: 12, barre: 1 }); livre(c, 108, 143); pile(c, 134, 143, 4); feuilles(c, 156, 144); encrier(c, 184, 143); [40, 56].forEach(function (x) { pose(c, x, 172, 15, 17, function (m) { for (var j = 0; j < 8; j++) { m.r(j % 2, j * 2, 13, 2, "#F6EFDC"); m.r(j % 2, j * 2 + 1, 13, 1, "#B9AA8A"); } }); }); } },
  versailles: { nom: "Une galerie de Versailles", mur: ["marbre", "#D9CBB4"], murs: ["marbre", "#C9BAA2"], sol: ["parquet", "#A9763C", "#8E5E30"], plafond: ["caissons", "#C9A04A", "#8E6A8E"], plinthe: "#8E5A52",
    fond: function (c) {
      c.r(0, 0, LF, 9, OR); for (var i = 2; i < LF; i += 8) { c.r(i, 2, 5, 4, "#A87A24"); c.r(i + 1, 3, 3, 2, "#F2D98A"); } [14, 60, 106, 152, 198].forEach(function (x) { miroir(c, x, 16, 24, 78); });
      [2, 45, 91, 137, 183, 222].forEach(function (x) { colonne(c, x, 9, 8, 94, "#8E5A52", "or"); }); [50, 96, 142].forEach(function (x) { c.r(x - 2, 40, 2, 2, OR); }); },
    gauche: function (c) { c.r(0, 0, 72, 9, OR); ouverture(c, 18, 16, 34, 88, { forme: "arc", vue: "jardin", cadre: OR, carreaux: 9, plomb: "#F2EADA" }); }, droite: function (c) { c.r(0, 0, 72, 9, OR); miroir(c, 20, 16, 32, 88); },
    devant: function (c) { rai(c, [[14, 20], [34, 30], [150, 180], [40, 180]], "#FFF3CF", .12); lustre(c, 108, 16, 36, OR, 1); lustre(c, 212, 16, 36, OR, 1); lustre(c, 160, 20, 30, OR, 1); table(c, 108, 162, 104, 20, "#C99A3A", { prof: 11, nappe: "#2F4E8E", frange: OR }); livre(c, 132, 142); encrier(c, 154, 142); globe(c, 178, 144); trone(c, 52, 170, "#C99A3A", "#A8303A"); trone(c, 236, 170, "#C99A3A", "#A8303A"); } },
  communes: { nom: "La Chambre des communes, à Londres", mur: ["boiserie", "#7A5236", "#5C3A26"], murs: ["boiserie", "#6E482E", "#4E3222"], sol: ["planches", "#8A6442"], plafond: ["poutres", "#4A3426", "#8A5E3C"],
    fond: function (c) {
      [78, 104, 130].forEach(function (x, i) { ouverture(c, x, i === 1 ? 6 : 12, 22, i === 1 ? 58 : 52, { forme: "arc", cadre: "#EADFC4", carreaux: 6, plomb: "#8E8472" }); });
      c.r(0, 56, 72, 5, CLAIR); c.r(160, 56, 72, 5, CLAIR); for (var x = 3; x < LF; x += 7) if (x < 70 || x > 160) c.r(x, 61, 3, 12, CLAIR); c.r(0, 73, 72, 3, NOYER); c.r(160, 73, 72, 3, NOYER);
      gradins(c, 0, 77, 78, 3, "#3E7A4E"); gradins(c, 154, 77, 78, 3, "#3E7A4E"); },
    gauche: function (c) { gradins(c, 0, 66, 72, 4, "#3E7A4E"); c.r(0, 40, 72, 5, CLAIR); }, droite: function (c) { gradins(c, 0, 66, 72, 4, "#3E7A4E"); c.r(0, 40, 72, 5, CLAIR); },
    devant: function (c) { pose(c, 138, 134, 44, 62, function (m) { m.pignon(22, 0, 44, 12, CLAIR, OR); m.r(2, 12, 40, 6, BOIS); m.r(2, 12, 40, 1, OR); m.r(4, 18, 36, 44, NOYER); m.r(4, 18, 4, 44, CLAIR); m.r(36, 18, 4, 44, BOIS); m.r(12, 24, 20, 24, "#3E7A4E"); m.r(12, 24, 20, 1, "#5E9A6E"); m.r(9, 46, 26, 6, "#4E8A5E"); }); table(c, 110, 168, 100, 20, NOYER, { prof: 14, nappe: "#3E7A4E", frange: OR }); c.r(136, 146, 48, 3, OR); c.r(136, 146, 48, 1, "#F2D98A"); c.r(130, 143, 8, 8, OR); c.r(132, 141, 4, 3, OR); pile(c, 118, 148, 2); livre(c, 190, 148); lustre(c, 84, 14, 26, OR); lustre(c, 236, 14, 26, OR); } },
  station: { nom: "Une station scientifique, en Amazonie", mur: ["planches", "#A9824E"], murs: ["planches", "#967244"], sol: ["planches", "#8E6A42"], plafond: ["poutres", "#7E6A3E", "#A9824E"],
    fond: function (c) {
      ouverture(c, 70, 10, 92, 62, { vue: "foret", cadre: "#7A5634", ciel: ["#A9D4E4", "#E4F0DC"] }); [100, 130].forEach(function (x) { c.r(x, 10, 2, 62, "#7A5634"); });
      carte(c, 18, 20, "amazonie", { terre: "#7FB06A", mer: "#8FC0D8", bord: "#F6F2E6", traits: [[4, 11, 29, 10, 1, "#3F7AB8"], [10, 15, 18, 10, 0, "#3F7AB8"]], points: [[17, 10]] }); affichette(c, 14, 56, 16, 20, "#DCE8C8"); affichette(c, 38, 56, 16, 20, "#F2E4C4"); etagere(c, 172, 14, 54, 78, { rangs: 4, quoi: ["fioles", "pots", "livres", "dossiers"], pots: ["#7FB06A", "#C99A5C", "#8EC0C8"], k: "#8E6A42" }); },
    gauche: function (c) { ouverture(c, 14, 22, 42, 46, { vue: "foret", cadre: "#7A5634", meneau: 1 }); }, droite: function (c) { ouverture(c, 14, 22, 42, 46, { vue: "foret", cadre: "#7A5634", meneau: 1 }); },
    devant: function (c) { table(c, 90, 164, 140, 22, "#A9824E", { prof: 12 }); pose(c, 112, 144, 18, 26, function (m) { m.r(2, 23, 14, 3, FER); m.r(12, 6, 3, 18, FER); m.r(4, 16, 11, 2, "#6E6C7C"); m.r(6, 2, 5, 12, "#E4E1DA"); m.r(7, 0, 3, 3, FER); m.r(7, 13, 3, 3, FER); }); ecran(c, 146, 144, "carte"); [184, 194, 204].forEach(function (x) { c.r(x, 134, 7, 9, "#CFE4E8"); c.r(x + 2, 136, 3, 7, "#5E9A4E"); c.r(x, 133, 7, 2, "#8E6A42"); }); coffre(c, 36, 172, "#6E8A5A"); sac(c, 74, 172, "#8E9A6A"); plante(c, 254, 170); lampe(c, 160, 14, "#5E8A5A"); } },
  refuge: { nom: "La maison d'un parc national", mur: ["planches", "#B08A5C"], murs: ["pierre", "#A39A8C"], sol: ["planches", "#96704A"], plafond: ["poutres", "#7A5634", "#A9824E"],
    fond: function (c) {
      ouverture(c, 66, 10, 100, 58, { vue: "montagne", cadre: "#7A5634", ciel: ["#7FB8E4", "#E4F0F6"] }); c.r(115, 10, 2, 58, "#7A5634");
      cadre(c, 10, 14, 42, 24, function (v, l, h) { VUES.mer(v, l, h); v.r(28, 2, 5, 13, "#F6F2E6"); v.r(28, 5, 5, 3, "#C0392B"); v.r(28, 10, 5, 3, "#C0392B"); v.dome(31, 14, 9, 4, "#8E9A78"); }, "#EFE8D8"); cadre(c, 10, 50, 42, 24, function (v, l, h) { VUES.foret(v, l, h); }, "#EFE8D8");
      cadre(c, 180, 14, 42, 24, function (v, l, h) { VUES.campagne(v, l, h); }, "#EFE8D8"); etagere(c, 178, 46, 46, 46, { rangs: 2, quoi: ["livres", "dossiers"], k: "#8E6A42" }); },
    gauche: function (c) { c.r(14, 30, 44, 3, NOYER); [["#C96A4A", 18], ["#3F7A9E", 32], ["#D9A93C", 46]].forEach(function (t) { c.r(t[1], 33, 10, 26, t[0]); c.r(t[1], 33, 2, 26, teinte(t[0], 1.3)); c.r(t[1] + 2, 42, 6, 8, teinte(t[0], .8)); }); }, droite: function (c) { for (var i = 0; i < 40; i++) { var a = i / 40 * 6.283; c.r(34 + Math.cos(a) * 12, 38 + Math.sin(a) * 14, 3, 3, i % 2 ? "#D9A05E" : "#E4C47A"); } affichette(c, 14, 62, 18, 26, "#DCE8C8"); affichette(c, 40, 62, 18, 26, "#DCE8EC"); },
    devant: function (c) { table(c, 92, 164, 136, 22, "#A9824E", { prof: 12 }); pose(c, 126, 145, 60, 20, function (m) { m.r(0, 14, 60, 6, CLAIR); m.pignon(18, 2, 30, 12, "#8FA866"); m.pignon(18, 2, 8, 4, "#F6F4EE"); m.pignon(38, 5, 26, 9, "#7E9A5E"); m.r(48, 11, 12, 3, "#5E9AC8"); m.r(0, 14, 60, 1, "#D8B98A"); }); pose(c, 198, 144, 18, 10, function (m) { m.r(1, 0, 6, 10, FER); m.r(11, 0, 6, 10, FER); m.r(7, 2, 4, 4, "#6E6C7C"); m.r(1, 8, 6, 2, "#8FB4D0"); m.r(11, 8, 6, 2, "#8FB4D0"); }); feuilles(c, 102, 145); coffre(c, 40, 172, "#A9824E"); plante(c, 258, 170); lampe(c, 160, 14, "#A8402F"); } },
  cabinet: { nom: "Le cabinet d'un savant des Lumières", mur: ["boiserie", "#A9B89E", "#8A9A82"], murs: ["boiserie", "#98A88E", "#7A8A74"], sol: ["parquet", "#A9763C", "#8E5E30"], plafond: ["platre", "#E4DCC8"], plinthe: "#6E7E68",
    fond: function (c) {
      ouverture(c, 90, 8, 52, 78, { vue: "toits", cadre: "#EFE8D8", carreaux: 11, plomb: "#EFE8D8" }); rideau(c, 80, 6, 11, 86, "#A8503E"); rideau(c, 141, 6, 11, 86, "#A8503E");
      etagere(c, 6, 8, 66, 100, { rangs: 5, quoi: ["livres", "livres", "fioles", "livres"], k: "#8A5E3C" }); etagere(c, 160, 8, 66, 100, { rangs: 5, quoi: ["livres", "livres", "livres", "rouleaux"], k: "#8A5E3C" }); },
    gauche: function (c) { ouverture(c, 18, 14, 34, 66, { vue: "toits", cadre: "#EFE8D8", carreaux: 11, plomb: "#EFE8D8" }); }, droite: function (c) { carte(c, 16, 24, "europe", { terre: "#D9C38A", mer: "#A9C4CC", bord: "#F2EADA" }); },
    devant: function (c) { rai(c, [[134, 24], [184, 24], [220, 180], [90, 180]], "#FFF3CF", .1); table(c, 98, 164, 124, 22, "#8A5E3C", { prof: 12 }); livre(c, 118, 143); globe(c, 184, 144); encrier(c, 144, 143); sablier(c, 162, 143); pose(c, 40, 172, 46, 66, function (m) { for (var i = 0; i < 40; i++) m.r(2 + i, 22 - i * .5, 4, 6, i > 32 ? OR : i < 4 ? "#33262A" : "#B98A3E"); m.r(21, 20, 4, 14, NOYER); for (i = 0; i < 34; i++) { m.r(22 - i * .4, 32 + i, 2, 1, BOIS); m.r(23 + i * .4, 32 + i, 2, 1, NOYER); m.r(23, 32 + i, 1, 1, BOIS); } }); } },

  // ----- première -----
  assemblee: { nom: "Une assemblée de la Révolution", mur: ["platre", "#C9BFA6"], murs: ["platre", "#B9AE96"], sol: ["planches", "#8A6442"], plafond: ["poutres", "#6E5A42", "#A9906A"], plinthe: "#6E7A6A",
    fond: function (c) {
      ouverture(c, 28, 8, 26, 50, { forme: "arc", vue: "toits", cadre: "#EFE8D8", carreaux: 8, plomb: "#D9CFBA" }); ouverture(c, 178, 8, 26, 50, { forme: "arc", vue: "toits", cadre: "#EFE8D8", carreaux: 8, plomb: "#D9CFBA" });
      rideau(c, 66, 3, 11, 74, "#3F5F9E"); rideau(c, 155, 3, 11, 74, "#A8303A");
      [92, 118].forEach(function (x) { ouverture(c, x, 5, 22, 44, { forme: "arc", cadre: OR, ciel: ["#F2EAD2", "#F2EAD2"], dans: function (v, l, h) { v.r(0, 0, l, h, "#F2EAD2"); for (var j = 12; j < h - 3; j += 3) v.r(4, j, l - 8 - (j * 5) % 5, 1, "#6E6458"); } }); });
      gradins(c, 0, 66, 84, 4, "#5E7A6A"); gradins(c, 148, 66, 84, 4, "#5E7A6A"); },
    gauche: function (c) { gradins(c, 0, 58, 72, 4, "#5E7A6A"); affichette(c, 14, 16, 18, 26); affichette(c, 40, 14, 18, 28, "#DCE4E4"); }, droite: function (c) { gradins(c, 0, 58, 72, 4, "#5E7A6A"); affichette(c, 14, 14, 18, 28, "#F2D8C8"); affichette(c, 42, 16, 18, 26); },
    devant: function (c) { [[128, 62], [186, 62]].forEach(function (p) { drapeau(c, p[0], 124, 58, ["#2F4E9E", "#F2EFE6", "#B8303A"]); }); pose(c, 134, 142, 52, 42, function (m) { m.r(0, 0, 52, 6, CLAIR); m.r(0, 0, 52, 1, "#D8A878"); m.r(3, 6, 46, 36, BOIS); m.r(7, 11, 38, 26, teinte(BOIS, .8)); m.r(21, 16, 3, 12, "#2F4E9E"); m.r(24, 16, 4, 12, "#F2EFE6"); m.r(28, 16, 3, 12, "#B8303A"); }); table(c, 104, 170, 112, 18, NOYER, { prof: 11, nappe: "#3E6E5A", frange: OR }); feuilles(c, 118, 152); encrier(c, 146, 151); livre(c, 168, 152); pile(c, 194, 152, 3); lustre(c, 88, 14, 26, OR); lustre(c, 232, 14, 26, OR); } },
  congres: { nom: "Un salon du congrès de Vienne", mur: ["boiserie", "#E4DCC6", "#C9A552"], murs: ["boiserie", "#D6CDB6", "#B9964A"], sol: ["parquet", "#A9763C", "#8E5E30"], plafond: ["caissons", "#EFE8D8", "#C9A552"], plinthe: "#C9A552",
    fond: function (c) {
      ouverture(c, 34, 8, 28, 88, { vue: "jardin", cadre: "#F6F0E0", carreaux: 9, plomb: "#F6F0E0" }); ouverture(c, 170, 8, 28, 88, { vue: "jardin", cadre: "#F6F0E0", carreaux: 9, plomb: "#F6F0E0" }); [22, 63, 158, 199].forEach(function (x) { rideau(c, x, 5, 11, 98, "#A8303A"); });
      carte(c, 96, 16, "europe", { terre: "#E4C98A", mer: "#8FB4C8", bord: OR, traits: [[17, 8, 24, 12, 0], [24, 12, 24, 18, 0], [28, 6, 27, 13, 0], [12, 17, 18, 15, 0]] }); },
    gauche: function (c) { miroir(c, 20, 14, 32, 84); }, droite: function (c) { miroir(c, 20, 14, 32, 84); },
    devant: function (c) { lustre(c, 160, 6, 44, OR, 1); lustre(c, 82, 18, 26, OR, 1); lustre(c, 238, 18, 26, OR, 1); [66, 236].forEach(function (x) { chaise(c, x, 160, "#C99A3A", "#A8303A"); }); table(c, 84, 168, 152, 20, "#C99A3A", { prof: 15, nappe: "#3E6E5A", frange: OR }); feuilles(c, 100, 147); feuilles(c, 190, 146); encrier(c, 130, 146); encrier(c, 180, 146); c.r(146, 140, 26, 7, "#EADFC4"); c.r(149, 142, 8, 3, "#8FA866"); c.r(159, 142, 9, 3, "#C99A72"); } },
  mairie: { nom: "Un bureau de vote, à l'Hôtel de Ville", mur: ["boiserie", "#B99A6E", "#94754C"], murs: ["boiserie", "#A98A60", "#846642"], sol: ["parquet", "#8E5E30", "#75492A"], plafond: ["caissons", "#D9C9A4", "#A8874E"], plinthe: "#7A5A38",
    fond: function (c) {
      [16, 60].concat([146, 190]).forEach(function (x) { ouverture(c, x, 10, 26, 74, { forme: "arc", vue: "toits", cadre: "#F2EADA", carreaux: 8, plomb: "#E4DAC4" }); }); rideau(c, 101, 4, 10, 60, "#2F4E9E"); rideau(c, 111, 4, 10, 60, "#EFECE4"); rideau(c, 121, 4, 10, 60, "#B8303A"); },
    gauche: function (c) { [["#F6F2E6", 10], ["#F2E4B8", 32], ["#DCE8EC", 52]].forEach(function (a) { affichette(c, a[1], 22, 16, 24, a[0]); }); c.r(8, 58, 56, 4, BOIS); }, droite: function (c) { etagere(c, 8, 12, 56, 94, { rangs: 5, quoi: ["dossiers", "livres"], k: "#7A5236" }); },
    devant: function (c) { buste(c, 150, 122); table(c, 92, 166, 136, 20, NOYER, { prof: 13, nappe: "#3E6E5A", frange: OR }); pose(c, 146, 147, 30, 24, function (m) { m.r(0, 3, 30, 21, "#A9764A"); m.r(0, 3, 30, 2, "#D8A878"); m.r(1, 0, 28, 4, "#C8935E"); m.r(10, 1, 10, 1, "#33262A"); m.r(13, 9, 4, 6, OR); m.r(0, 3, 2, 21, "#C8935E"); }); c.r(156, 119, 9, 5, "#F6F2E6"); livre(c, 112, 146); feuilles(c, 188, 147); lustre(c, 92, 14, 28, OR); lustre(c, 228, 14, 28, OR); } },
  lecture: { nom: "Une salle de lecture du XIXe siècle", mur: ["platre", "#C2B08A"], murs: ["platre", "#B09E7A"], sol: ["damier", "#C9BCA2", "#8E7A66"], plafond: ["caissons", "#D9CDB2", "#3E6E5A"], plinthe: "#5C3A26",
    fond: function (c) {
      [8, 64, 120, 176].forEach(function (x) { ouverture(c, x + 6, 6, 36, 34, { forme: "arc", vue: "ciel", cadre: "#EFE8D8", carreaux: 7, plomb: "#5E6A66" }); }); c.r(0, 44, LF, 3, "#3E6E5A"); for (var i = 0; i < LF; i += 5) c.r(i, 47, 1, 7, "#3E6E5A"); c.r(0, 54, LF, 2, "#3E6E5A"); [4, 60, 116, 172].forEach(function (x) { etagere(c, x, 58, 52, 50, { rangs: 3, quoi: "livres", k: "#7A4F30" }); }); [0, 56, 112, 168, 226].forEach(function (x) { colonne(c, x, 0, 4, HF, "#4E7E6A", "or"); }); },
    gauche: function (c) { etagere(c, 6, 10, 60, 98, { rangs: 6, quoi: "livres" }); }, droite: function (c) { etagere(c, 6, 10, 60, 98, { rangs: 6, quoi: "livres" }); },
    devant: function (c) { table(c, 80, 164, 160, 22, NOYER, { prof: 13 }); [108, 158, 208].forEach(function (x) { c.r(x, 132, 2, 11, OR); c.r(x - 3, 142, 8, 2, "#A87A24"); c.toit(x - 6, 126, 14, 6, 4, "#3E7A5E"); lueur(c, x + 1, 134, 24, "#FFE6A0", .4); }); livre(c, 122, 143); livre(c, 174, 144); chaise(c, 52, 174, NOYER, "#A8503E"); chaise(c, 250, 174, NOYER, "#A8503E"); } },
  bureau: { nom: "Un bureau d'urbanistes, en haut d'une tour", mur: ["platre", "#D3D6DA"], murs: ["platre", "#BFC4CA"], sol: ["dalles", "#8E949E"], plafond: ["caissons", "#E4E6EA", "#B9BEC6"], plinthe: "#8A909A",
    fond: function (c, v) {
      ouverture(c, 5, 5, 222, 84, { vue: v === "defense" ? "defense" : "gratteciel", cadre: "#5E6674", ciel: v === "defense" ? ["#8FC0E4", "#E4EEF2"] : ["#7FA9D4", "#F2D8B8"], dans: v === "defense" ? function (x, l, h) { VUES.defense(x, l, h); } : function (x, l, h) { VUES.gratteciel(x, 150, h); var t = toile(l, h); VUES.gratteciel(t, 150, h); x.x.drawImage(t.t, 0, 0, 74, h, 150, 0, 74, h); } }); [60, 115, 170].forEach(function (x) { c.r(x, 5, 2, 84, "#5E6674"); }); c.r(5, 62, 222, 1, "#5E6674"); },
    gauche: function (c) { carte(c, 7, 24, "monde", { mer: "#DCE6EC", terre: "#8FA2B4", bord: "#F6F6F4", points: [[17, 4, "#D9542F"], [28, 3, "#D9542F"], [47, 5, "#D9542F"]] }); c.r(8, 62, 56, 34, "#33262A"); c.r(9, 63, 54, 32, "#F6F6F4"); [[14, 68, 18, 10, "#C9DCE8"], [36, 68, 22, 6, "#E8D2C0"], [36, 78, 10, 12, "#CFE0C4"], [50, 78, 8, 12, "#E8D2C0"], [14, 82, 18, 8, "#CFE0C4"]].forEach(function (r) { c.r(r[0], r[1], r[2], r[3], r[4]); }); }, droite: function (c) { etagere(c, 8, 14, 54, 92, { rangs: 4, quoi: ["dossiers", "livres"], k: "#8A909A" }); },
    devant: function (c) { table(c, 88, 164, 144, 22, "#C9B08A", { prof: 13 }); pose(c, 128, 145, 64, 26, function (m) { m.r(0, 20, 64, 6, "#E4E1DA"); [[4, 8, 8], [15, 2, 7], [25, 12, 9], [37, 5, 8], [48, 10, 10]].forEach(function (t, i) { m.r(t[0], t[1], t[2], 20 - t[1], ["#EFECE4", "#D9E2EA", "#F2DCC8"][i % 3]); m.r(t[0] + t[2] - 2, t[1], 2, 20 - t[1], "#B9BEC6"); }); m.r(0, 20, 64, 1, "#fff"); m.boule(60, 18, 2, 2, "#5E9A4E"); m.boule(13, 18, 2, 2, "#5E9A4E"); }); ecran(c, 98, 144, "graphe"); feuilles(c, 200, 145); plante(c, 44, 172); plante(c, 262, 168); } }
};

// ---------- assembler une salle ----------
var FAITES = {}, ADRESSES = {};
function ombres(c, l, h, cx) { var o = c.x.createRadialGradient(cx, h * .44, l * .22, cx, h * .5, Math.max(l, h) * .62); o.addColorStop(0, "rgba(16,10,24,0)"); o.addColorStop(1, "rgba(16,10,24,.55)"); c.x.fillStyle = o; c.x.fillRect(0, 0, l, h); }
function dessin(nom, debout) {
  var cle = nom + (debout ? "|" : ""); if (FAITES[cle]) return FAITES[cle];
  var p = nom.split(":"), s = SALLES[p[0]], v = p[1] || "", c = toile(L, H), f = toile(LF, HF), cotes = [["gauche", toile(72, HF)], ["droite", toile(72, HF)]];
  if (!s) return null;
  sol(c, s.sol); plafond(c, s.plafond || ["platre", "#4A3C34"]); mur(f, LF, HF, s.mur); plinthe(f, LF, HF, s.plinthe); if (s.fond) s.fond(f, v);
  if (!debout) cotes.forEach(function (x, i) { mur(x[1], 72, HF, s.murs || s.mur); plinthe(x[1], 72, HF, s.plinthe); if (s[x[0]]) s[x[0]](x[1], v); flanc(c, x[1], i === 1); });
  c.x.drawImage(f.t, G, HAUT);
  c.r(G, HAUT, LF, 1, "rgba(16,10,24,.4)"); c.r(G, HAUT + 1, LF, 3, "rgba(16,10,24,.14)"); c.r(G, BAS - 1, LF, 1, "rgba(16,10,24,.35)"); c.r(G, BAS, LF, 3, "rgba(16,10,24,.22)");
  if (debout) c = enHauteur(c, s, v); else { if (s.devant) s.devant(c, v); ombres(c, L, H, L / 2); }
  return (FAITES[cle] = c.t);
}
function plinthe(c, l, h, k) { if (k) { c.r(0, h - 7, l, 7, k); c.r(0, h - 7, l, 1, teinte(k, 1.4)); } }
// pour un téléphone tenu droit (160 × 284) : le milieu de la salle, avec un bas de mur ajouté entre le décor et le sol ;
// les lustres restent en haut, les meubles descendent avec le sol
function enHauteur(c, s, v) {
  var l = 160, h = 284, a = (L - l) / 2, plus = h - H, t = toile(l, h), m = toile(l, plus), d = toile(L, H), coupe = 58;
  t.x.drawImage(c.t, a, 0, l, BAS, 0, 0, l, BAS); mur(m, l, plus, [s.mur[0], teinte(s.mur[1], .82), s.mur[2] && teinte(s.mur[2], .82)]); plinthe(m, l, plus, s.plinthe); t.x.drawImage(m.t, 0, BAS);
  t.r(0, BAS, l, 3, teinte(s.mur[1], 1.2)); t.r(0, BAS + 3, l, 2, "rgba(16,10,24,.35)"); t.r(0, BAS + plus - 1, l, 1, "rgba(16,10,24,.35)");
  t.x.drawImage(c.t, a, BAS, l, H - BAS, 0, BAS + plus, l, H - BAS);
  if (s.devant) s.devant(d, v);
  t.x.drawImage(d.t, a, 0, l, coupe, 0, 0, l, coupe); t.x.drawImage(d.t, a, coupe, l, H - coupe, 0, coupe + plus, l, H - coupe);
  ombres(t, l, h, l / 2);
  return t;
}
function nomDe(ch) {
  var n = ch.salle || CHAPITRES[ch.id], d = PAR_DEFAUT[ch.n] || PAR_DEFAUT["5e"];
  return n && (SALLES[n.split(":")[0]] || n === "etude") ? n : d[ch.d] || d.histoire;
}
function faite(ch, debout) { return !!ADRESSES[nomDe(ch) + (debout ? "|" : "")]; }
function pour(ch, debout) {
  var n = nomDe(ch), cle = n + (debout ? "|" : "");
  // la salle d'étude du Moyen Âge est la première image, faite avec SpriteCook
  if (!ADRESSES[cle]) ADRESSES[cle] = n === "etude" ? "ville/interieur.png" : dessin(n, debout).toDataURL("image/png");
  return { nom: n, image: ADRESSES[cle] };
}
window.VilleSalles = { faite: faite, pour: pour, dessin: dessin, nomDe: nomDe, CHAPITRES: CHAPITRES, SALLES: SALLES };
})();
