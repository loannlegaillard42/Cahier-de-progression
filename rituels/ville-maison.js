/* La ville de l'année : la maison de l'élève, une pièce vue de haut où l'on marche, et que l'on décore.
   Les meubles, les murs et les sols sont dessinés ici, dans le code (aucune image à charger). Les noms, les prix et les textes
   sont dans ville-decors.js ; ce que l'élève possède et a posé est gardé par reviser.html. Le moteur n'en sait rien :
     MaisonMoteur.creer(options)      // la pièce, la marche, le mode « Décorer » (voir VILLE-TECHNIQUE.md)
     MaisonMoteur.vignette(id)        // une chose, seule, pour un bouton ou une étiquette
     MaisonMoteur.etal(perso)         // l'étal du colporteur, pour la place de la ville
     MaisonMoteur.comptoir(perso, l)  // le même, vu de l'intérieur : le bandeau de la boutique
     MaisonMoteur.DESSINS             // la place que prend chaque chose : l colonnes, p rangées, h pixels au-dessus du sol */
(function () {
"use strict";
var CASE = 16, NC = 12, NR = 8, BORD = 8, HAUT_MUR = 62, RANGS_MUR = 3, MUR_Y = 9;          // une pièce : 12 × 8 cases, un mur au fond
var LARGEUR = NC * CASE + 2 * BORD, HAUTEUR = HAUT_MUR + NR * CASE + 10, N = "#241C2C";
var teinte = function (c, f) { return window.VillePerso.teinte(c, f); };

// ----- le crayon : des rectangles d'un pixel de précision -----
function crayon(x) {
  var g = {
    r: function (a, b, l, h, c) { x.fillStyle = c; x.fillRect(a, b, l, h); },
    // un bloc éclairé en haut à gauche, ombré en bas à droite
    b: function (a, b, l, h, c) { g.r(a, b, l, h, c); g.r(a, b, l, 1, teinte(c, 1.28)); g.r(a, b, 1, h, teinte(c, 1.14)); g.r(a, b + h - 1, l, 1, teinte(c, .72)); g.r(a + l - 1, b, 1, h, teinte(c, .8)); },
    o: function (cx, cy, rx, ry, c) { for (var i = -ry; i <= ry; i++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (i * i) / ((ry + .4) * (ry + .4))))); if (w > 0) g.r(cx - w, cy + i, 2 * w, 1, c); } },
    // un dessin en lettres : une couleur par lettre, le point est vide
    s: function (a, b, pal, l) { l.forEach(function (t, j) { for (var i = 0; i < t.length; i++) if (pal[t.charAt(i)]) g.r(a + i, b + j, 1, 1, pal[t.charAt(i)]); }); },
    x: x
  };
  return g;
}
var B = "#8F5E36", BF = "#6E4529", BC = "#B98450", OR = "#E9B73E", ORF = "#B4812B", PI = "#A9A6A0", PF = "#7F7B7C", RO = "#A8323A", BL = "#2F5DA8";
var LIVRES = ["#A8323A", "#2F5DA8", "#2E7D5B", "#D0902F", "#6A3E8C", "#C9BFA6", "#8C4A2F", "#3E8FA0"];
function livres(g, x, y, l, h, n) { for (var i = 0, a = x; a < x + l - 1; i++) { var w = 2 + ((i * 7 + n) % 3 === 0 ? 1 : 0), b = (i * 5 + n) % 4 === 0 ? 2 : (i * 3 + n) % 3 === 0 ? 1 : 0, c = LIVRES[(i * 3 + n) % 8]; if (a + w > x + l) w = x + l - a; g.r(a, y + b, w, h - b, c); g.r(a, y + b, 1, h - b, teinte(c, 1.2)); g.r(a, y + b + 2, w, 1, teinte(c, 1.45)); a += w; } }
function pieds(g, l, y, h) { g.r(2, y, 3, h, BF); g.r(l - 5, y, 3, h, BF); }
function flamme(g, x, y, t, k) { var f = Math.floor(t / 130 + x * 3) % 3; g.r(x - 1, y - 2 - (f === 1 ? 1 : 0), 2, 3 + (f === 1 ? 1 : 0), "#F2811D"); g.r(x - 1, y - 1, 2, 2, "#FFD84A"); if (k) { g.r(x - 2, y - 1, 4, 2, "#F2811D"); g.r(x - 1, y - 4 - f % 2, 1 + f % 2, 3, "#F2811D"); g.r(x - 1, y - 1, 2, 2, "#FFF0A8"); } }
function lit(g, y, c) {
  g.b(4, y, 24, 10, "#F4EFE2"); g.r(16, y + 2, 1, 6, "#D6CDB8");                  // les oreillers
  g.b(2, y + 9, 28, 7, "#F7F2E6"); g.b(2, y + 14, 28, 22, c);
  g.r(3, y + 15, 26, 2, teinte(c, 1.35)); for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) g.r(6 + i * 6 + (j % 2) * 2, y + 20 + j * 5, 2, 2, teinte(c, 1.5));
}
// ----- les choses. sorte : sol (par défaut), petit (se pose aussi sur un meuble qui a un plateau), tapis, mur -----
// l, p : les cases ; h : ce qui dépasse au-dessus ; plateau : la hauteur où poser ; feu : une lumière [x, y, rayon] ; a : ce qui bouge
var DESSINS = {
  lit: { l: 2, p: 3, h: 12, d: function (g) { g.b(1, 0, 30, 22, B); g.r(4, 3, 24, 2, BF); g.b(0, 0, 4, 24, BF); g.b(28, 0, 4, 24, BF); lit(g, 12, "#3E7CB1"); g.b(0, 48, 32, 10, B); g.r(3, 51, 26, 2, BF); pieds(g, 32, 57, 3); } },
  baldaquin: { l: 2, p: 3, h: 36, d: function (g) {
    g.b(1, 20, 30, 28, "#5B2230"); for (var i = 0; i < 5; i++) g.r(3 + i * 6, 22, 2, 24, "#742C3C"); lit(g, 36, RO); g.b(0, 72, 32, 9, BF);
    [0, 29].forEach(function (x) { g.b(x, 14, 3, 68, B); });
    g.b(0, 2, 32, 15, RO); for (i = 0; i < 8; i++) g.r(i * 4, 15 + (i % 2), 4, 3, i % 2 ? RO : OR); g.r(0, 13, 32, 2, OR); g.b(0, 0, 32, 4, B); g.r(3, 17, 4, 24, RO); g.r(25, 17, 4, 24, RO); g.r(3, 30, 4, 2, OR); g.r(25, 30, 4, 2, OR); } },
  armoire: { l: 2, p: 1, h: 36, d: function (g) {
    g.b(0, 0, 32, 5, BF); g.b(1, 5, 30, 42, B); g.b(3, 8, 12, 34, BC); g.b(17, 8, 12, 34, BC); g.r(5, 11, 8, 12, B); g.r(19, 11, 8, 12, B); g.r(5, 27, 8, 11, B); g.r(19, 27, 8, 11, B);
    g.r(6, 13, 6, 1, BC); g.r(20, 13, 6, 1, BC); g.r(13, 24, 1, 4, OR); g.r(18, 24, 1, 4, OR); g.r(15, 8, 2, 34, BF); pieds(g, 32, 47, 4); } },
  bureau: { l: 2, p: 1, h: 16, d: function (g) {
    pieds(g, 32, 18, 13); g.b(1, 16, 30, 7, B); g.r(5, 18, 9, 3, BF); g.r(18, 18, 9, 3, BF); g.r(9, 19, 1, 1, OR); g.r(22, 19, 1, 1, OR); g.b(0, 6, 32, 11, BC);
    g.r(9, 7, 14, 8, "#D9CBA6"); g.r(9, 6, 7, 8, "#FBF6E6"); g.r(16, 6, 7, 8, "#F1E9D2"); for (var i = 0; i < 3; i++) { g.r(10, 8 + i * 2, 5, 1, "#9C8F78"); g.r(17, 8 + i * 2, 5, 1, "#9C8F78"); }
    g.r(26, 9, 4, 4, "#2B2B33"); g.r(28, 1, 1, 8, "#F4F1E8"); g.r(29, 0, 2, 5, "#F4F1E8"); g.r(2, 9, 5, 3, RO); g.r(2, 7, 5, 2, BL); } },
  bougeoir: { l: 1, p: 1, h: 20, feu: [8, 4, 58], d: function (g) { g.r(5, 32, 6, 2, ORF); g.r(3, 34, 10, 1, ORF); g.r(7, 12, 2, 21, OR); g.r(6, 20, 4, 2, ORF); g.r(2, 11, 12, 2, OR); g.r(2, 8, 2, 4, OR); g.r(12, 8, 2, 4, OR); [2, 7, 12].forEach(function (x, i) { g.r(x, i === 1 ? 4 : 6, 2, 5, "#F7F0DA"); }); },
    a: function (g, t) { flamme(g, 3, 5, t); flamme(g, 8, 3, t + 90); flamme(g, 13, 5, t + 50); } },
  vitrine: { l: 2, p: 1, h: 6, plateau: 11, d: function (g) { g.b(0, 2, 32, 10, "#B23A45"); g.r(1, 3, 30, 8, "#C24A54"); g.b(0, 11, 32, 10, RO); for (var i = 0; i < 8; i++) { g.r(1 + i * 4, 12, 1, 8, "#8A2630"); g.r(i * 4, 19, 3, 2, OR); } } },
  socle: { l: 1, p: 1, h: 2, plateau: 12, d: function (g) { g.b(1, 0, 14, 5, "#D8D3C8"); g.b(3, 5, 10, 9, "#B9B4AA"); g.r(5, 6, 1, 7, "#9A958D"); g.r(10, 6, 1, 7, "#9A958D"); g.b(1, 13, 14, 4, "#C9C4B9"); } },
  chaise: { l: 1, p: 1, h: 13, d: function (g) { g.b(2, 0, 12, 14, B); g.r(5, 3, 2, 9, BF); g.r(9, 3, 2, 9, BF); g.b(2, 13, 12, 7, BC); g.r(4, 14, 8, 4, RO); g.r(2, 20, 2, 7, BF); g.r(12, 20, 2, 7, BF); } },
  plante: { l: 1, p: 1, h: 12, d: function (g) {
    [[8, 9, 0], [4, 10, -1], [12, 10, 1], [2, 14, -1], [14, 14, 1]].forEach(function (f, i) { for (var k = 0; k < 7; k++) { var y = f[1] - 7 + k * 2, x = 8 + Math.round((f[0] - 8) * (1 - k / 7)); g.r(x - 1, y + 2, 3, 1, i % 2 ? "#4E9A4A" : "#3B7F3E"); g.r(x, y + 1, 1, 2, "#79BE63"); } });
    g.b(4, 17, 8, 8, "#C0693B"); g.b(3, 15, 10, 3, "#D27F4C"); } },
  olivier: { l: 1, p: 1, h: 28, d: function (g) { g.r(7, 16, 2, 18, "#7A5C3E"); g.r(8, 18, 1, 14, "#5C432C"); g.o(8, 10, 7, 8, "#6E8F5A"); g.o(6, 7, 4, 4, "#8FB075"); g.o(11, 14, 4, 3, "#4F6E43"); [[4, 5], [9, 3], [12, 9], [6, 12], [10, 13], [3, 10]].forEach(function (p, i) { g.r(p[0], p[1], 2, 1, i % 2 ? "#A9C48C" : "#3C4A33"); }); g.b(3, 32, 10, 9, "#C0693B"); g.b(2, 30, 12, 3, "#D27F4C"); g.r(4, 36, 8, 1, "#F1D9B4"); } },
  tonneau: { l: 1, p: 1, h: 8, plateau: 16, d: function (g) { g.r(3, 3, 10, 20, B); g.r(2, 5, 12, 16, B); g.r(1, 8, 14, 10, B); for (var i = 0; i < 4; i++) g.r(3 + i * 3, 4, 1, 17, BF); g.r(4, 5, 2, 14, BC); g.r(1, 7, 14, 2, PF); g.r(1, 16, 14, 2, PF); g.o(8, 3, 6, 2, BC); g.r(4, 3, 8, 1, B); } },
  panier: { l: 1, p: 1, h: 0, sous: true, d: function (g) { g.o(8, 9, 8, 6, "#A87542"); g.o(8, 8, 6, 4, "#7A5230"); g.o(8, 9, 5, 3, "#D8574F"); g.r(5, 8, 6, 1, "#EE8078"); for (var i = 0; i < 5; i++) g.r(2 + i * 3, 12, 1, 2, "#7A5230"); } },
  table: { l: 2, p: 2, h: 4, plateau: 11, d: function (g) { g.r(2, 24, 4, 11, BF); g.r(26, 24, 4, 11, BF); g.b(0, 0, 32, 23, BC); for (var i = 1; i < 4; i++) g.r(1, i * 6 - 1, 30, 1, B); g.b(0, 22, 32, 5, B); } },
  coffre: { l: 2, p: 1, h: 8, plateau: 19, d: function (g) { g.b(1, 0, 30, 12, BC); g.r(2, 4, 28, 1, B); g.r(2, 8, 28, 1, B); g.b(1, 11, 30, 11, B); g.r(2, 16, 28, 1, BF); [4, 25].forEach(function (x) { g.b(x, 0, 3, 22, PF); }); g.b(13, 9, 6, 6, OR); g.r(15, 11, 2, 2, N); } },
  commode: { l: 2, p: 1, h: 12, plateau: 20, d: function (g) { g.b(0, 0, 32, 9, BC); g.b(1, 9, 30, 16, B); [10, 17].forEach(function (y) { g.b(3, y, 12, 6, BC); g.b(17, y, 12, 6, BC); g.r(8, y + 2, 2, 1, OR); g.r(22, y + 2, 2, 1, OR); }); pieds(g, 32, 25, 2); } },
  luth: { l: 1, p: 1, h: 16, d: function (g) { g.r(3, 26, 2, 5, BF); g.r(11, 26, 2, 5, BF); g.r(3, 26, 10, 2, B); g.r(7, 3, 2, 12, BF); g.b(5, 0, 6, 4, BF); g.o(8, 20, 6, 7, "#D79A4F"); g.o(7, 19, 4, 5, "#E7B46C"); g.o(8, 18, 2, 2, N); g.r(6, 24, 4, 1, BF); g.r(7, 4, 1, 20, "#F7F0DA"); } },
  banquette: { l: 2, p: 1, h: 12, d: function (g) { g.b(2, 0, 28, 13, RO); for (var i = 0; i < 4; i++) g.r(7 + i * 6, 5, 1, 1, OR); g.r(2, 0, 28, 1, OR); g.b(2, 12, 28, 8, "#C24A54"); g.r(3, 20, 26, 3, "#7C2430"); g.b(0, 7, 4, 16, "#B23A45"); g.b(28, 7, 4, 16, "#B23A45"); pieds(g, 32, 23, 3); } },
  bibliotheque: { l: 2, p: 1, h: 38, d: function (g) { g.b(0, 0, 32, 51, B); g.r(2, 3, 28, 45, "#4A2F1E"); for (var i = 0; i < 4; i++) { livres(g, 3, 4 + i * 11, i === 1 ? 17 : 26, 9, i * 3 + 1); g.r(2, 13 + i * 11, 28, 2, BC); } g.o(24, 20, 3, 3, OR); g.r(23, 23, 3, 1, ORF); g.b(0, 48, 32, 4, BF); } },
  longuevue: { l: 1, p: 1, h: 18, d: function (g) { g.r(7, 14, 2, 14, B); [[5, 22], [4, 26], [3, 29], [10, 22], [11, 26], [12, 29]].forEach(function (p) { g.r(p[0], p[1], 2, 4, BF); }); for (var i = 0; i < 6; i++) g.r(1 + i * 2, 13 - i * 2, 4, 4, i < 2 ? OR : i < 4 ? "#C98A2B" : OR); g.r(11, 0, 4, 5, OR); g.r(13, 0, 2, 4, "#9CD3E6"); g.r(1, 14, 2, 3, ORF); } },
  horloge: { l: 1, p: 1, h: 36, d: function (g) { g.b(2, 2, 12, 14, B); g.r(5, 0, 6, 3, BF); g.o(8, 9, 4, 4, "#F7F0DA"); g.b(3, 16, 10, 20, B); g.r(5, 18, 6, 15, "#2B2030"); g.b(1, 36, 14, 14, B); g.r(4, 39, 8, 8, BF); g.r(2, 16, 12, 1, OR); },
    a: function (g, t, h) { var k = Math.round(Math.sin(t / 480) * 2), a = (h % 12) / 12 * 6.2832, m = (h % 1) * 6.2832; g.r(8, 18, 1, 9, ORF); g.r(7 + k, 27, 3, 3, OR); g.r(8, 9, 1, 1, N); g.r(8 + Math.round(Math.sin(a) * 1.6), 9 - Math.round(Math.cos(a) * 1.6), 1, 1, N); g.r(8 + Math.round(Math.sin(m) * 3), 9 - Math.round(Math.cos(m) * 3), 1, 1, N); g.r(8 + Math.round(Math.sin(m) * 1.8), 9 - Math.round(Math.cos(m) * 1.8), 1, 1, "#6B5A4A"); } },
  aquarium: { l: 2, p: 1, h: 16, d: function (g) { g.b(1, 19, 30, 12, B); g.r(4, 22, 24, 6, BF); g.b(0, 0, 32, 20, "#BFD9DE"); g.r(2, 3, 28, 15, "#3C93B8"); g.r(2, 3, 28, 2, "#8FD0E2"); g.r(2, 15, 28, 3, "#E2C98C"); g.r(6, 8, 2, 8, "#3F9A55"); g.r(5, 6, 1, 6, "#57B36A"); g.r(24, 9, 2, 7, "#3F9A55"); g.r(26, 7, 1, 5, "#57B36A"); g.b(14, 11, 6, 5, PF); g.r(16, 13, 2, 3, N); },
    a: function (g, t) { [[0, 8, "#F2811D", 5200], [2600, 12, "#F4D03F", 7300], [900, 6, "#E2567A", 6100]].forEach(function (f) { var k = ((t + f[0]) % f[3]) / f[3], d = k < .5, x = Math.round(4 + (d ? k * 2 : 2 - k * 2) * 20); g.r(x, f[1], 4, 2, f[2]); g.r(d ? x - 1 : x + 4, f[1] - (Math.floor(t / 160) % 2), 1, 3, f[2]); g.r(d ? x + 3 : x, f[1], 1, 1, N); }); var b = (t / 90) % 14; g.r(22, Math.round(15 - b * .8), 1, 1, "#DFF4FA"); } },
  cheminee: { l: 3, p: 1, h: 42, feu: [24, 42, 86], d: function (g) {
    g.b(6, 0, 36, 20, PI); g.b(0, 18, 48, 7, "#C7C3BA"); g.b(2, 25, 10, 32, PI); g.b(36, 25, 10, 32, PI);
    for (var i = 0; i < 4; i++) { g.r(7, 4 + i * 4, 34, 1, PF); g.r(14 + (i % 2) * 8, 1 + i * 4, 1, 3, PF); g.r(30 - (i % 2) * 6, 1 + i * 4, 1, 3, PF); g.r(3, 31 + i * 7, 8, 1, PF); g.r(37, 31 + i * 7, 8, 1, PF); }
    g.r(12, 25, 24, 32, "#1E1720"); g.r(12, 25, 24, 2, PF); g.r(14, 52, 20, 5, "#3A2A26"); g.r(15, 50, 18, 3, BF); g.r(18, 48, 12, 3, B); g.r(5, 14, 4, 4, OR); g.r(39, 12, 3, 6, "#3E8FA0"); },
    a: function (g, t) { for (var i = 0; i < 7; i++) { var k = Math.floor(t / 120 + i * 2.3) % 4, h = [9, 13, 11, 15][k] - Math.abs(i - 3) * 2; g.r(16 + i * 2, 50 - h, 3, h, "#E2571E"); g.r(17 + i * 2, 50 - Math.round(h * .7), 2, Math.round(h * .7), "#F7A928"); if (i > 1 && i < 5) g.r(17 + i * 2, 50 - Math.round(h * .35), 1, Math.round(h * .35), "#FFF0A8"); } } },
  // ----- les souvenirs des chapitres -----
  couronne: { sorte: "petit", h: 4, d: function (g) { g.b(1, 12, 14, 7, RO); g.r(1, 17, 2, 2, OR); g.r(13, 17, 2, 2, OR); g.b(3, 7, 10, 6, OR); [3, 7, 11].forEach(function (x, i) { g.r(x, i === 1 ? 3 : 5, 2, 4, OR); g.r(x, i === 1 ? 2 : 4, 2, 1, "#FFF0A8"); }); g.r(4, 9, 2, 2, "#3E7CB1"); g.r(7, 9, 2, 2, RO); g.r(10, 9, 2, 2, "#2E9E6A"); g.r(3, 12, 10, 1, ORF); } },
  lampe: { sorte: "petit", h: 10, feu: [8, 13, 44], d: function (g) { g.r(7, 0, 2, 3, OR); g.b(5, 3, 6, 3, OR); g.r(4, 6, 8, 2, ORF); g.o(8, 13, 6, 6, "#2C8C8C"); g.o(8, 13, 4, 4, "#F3C65A"); [[4, 10], [11, 10], [8, 8], [4, 15], [11, 15]].forEach(function (p) { g.r(p[0], p[1], 1, 2, "#FFF0A8"); }); g.r(7, 9, 1, 8, "#2C8C8C"); g.r(9, 9, 1, 8, "#2C8C8C"); g.r(3, 13, 10, 1, "#2C8C8C"); g.b(5, 19, 6, 2, OR); g.b(3, 21, 10, 3, ORF); } },
  armure: { h: 22, d: function (g) {
    g.r(12, 4, 2, 31, BF); g.r(12, 0, 2, 6, "#D9DDE2"); g.b(4, 1, 7, 8, "#A9B2BC"); g.r(4, 5, 7, 1, N); g.r(7, 5, 1, 4, "#6B7580"); g.r(6, 0, 3, 1, RO); g.b(2, 9, 11, 11, "#9AA3AD"); g.b(4, 10, 7, 11, BL); g.r(7, 11, 1, 7, OR); g.r(5, 14, 5, 1, OR); g.b(1, 10, 3, 8, "#B9C1CA"); g.b(11, 10, 3, 8, "#B9C1CA"); g.b(3, 21, 4, 11, "#9AA3AD"); g.b(8, 21, 4, 11, "#9AA3AD"); g.r(3, 26, 4, 1, "#6B7580"); g.r(8, 26, 4, 1, "#6B7580"); g.b(1, 32, 14, 4, B); } },
  notredame: { sorte: "petit", h: 14, d: function (g) { g.b(0, 26, 16, 3, B); g.b(1, 4, 5, 22, "#D9CDB0"); g.b(10, 4, 5, 22, "#D9CDB0"); g.b(5, 11, 6, 15, "#CDBF9E"); g.r(2, 6, 1, 5, "#5A5262"); g.r(4, 6, 1, 5, "#5A5262"); g.r(11, 6, 1, 5, "#5A5262"); g.r(13, 6, 1, 5, "#5A5262"); g.o(8, 15, 2, 2, "#4F7FB8"); g.r(7, 14, 1, 1, "#E9B73E"); g.r(2, 13, 3, 1, "#A89A78"); g.r(11, 13, 3, 1, "#A89A78"); g.r(2, 21, 3, 5, "#5A4436"); g.r(6, 20, 4, 6, "#5A4436"); g.r(11, 21, 3, 5, "#5A4436"); g.r(7, 5, 2, 6, "#6F7F8C"); g.r(7, 1, 1, 5, "#6F7F8C"); } },
  caravelle: { sorte: "petit", h: 14, d: function (g) { g.b(3, 26, 10, 3, BF); g.r(7, 24, 2, 3, BF); g.r(7, 1, 1, 18, BF); g.r(12, 6, 1, 12, BF); g.r(8, 1, 4, 2, RO); g.s(1, 3, { a: "#F7F0DA", b: "#DCCFB0", r: RO }, ["....aa", "...aaa", "..aaab", ".aarab", ".arrrb", "aaarab", "aaarab", "aaaaab", "aaaaab", "aaaabb"]); g.s(9, 6, { a: "#F7F0DA", b: "#DCCFB0" }, ["a....", "aa...", "aaa..", "aaaa.", "aaaab", "aaabb"]); g.r(1, 18, 14, 3, B); g.r(2, 21, 12, 2, BF); g.r(4, 23, 8, 1, BF); g.r(12, 15, 4, 3, B); g.r(1, 18, 14, 1, BC); } },
  presse: { h: 18, l: 2, d: function (g) { g.b(3, 0, 4, 32, B); g.b(25, 0, 4, 32, B); g.b(3, 2, 26, 5, BC); g.r(15, 7, 2, 8, PF); g.r(13, 8, 6, 1, PI); g.r(13, 11, 6, 1, PI); g.b(9, 14, 14, 3, BF); g.r(17, 12, 10, 1, BF); g.b(1, 20, 30, 6, BC); g.r(8, 18, 16, 4, "#FBF6E6"); for (var i = 0; i < 5; i++) g.r(10 + i * 3, 19, 2, 1, "#6B5A4A"); g.r(9, 21, 14, 1, "#D6CDB8"); g.b(1, 30, 9, 3, BF); g.b(22, 30, 9, 3, BF); } },
  chambord: { sorte: "petit", h: 12, d: function (g) { g.b(0, 24, 16, 3, B); g.b(1, 14, 14, 10, "#EFE6D0"); g.b(0, 12, 4, 12, "#F4EDDB"); g.b(12, 12, 4, 12, "#F4EDDB"); g.r(4, 9, 8, 5, "#6E7C90"); [[0, 8], [12, 8]].forEach(function (p) { g.r(p[0], p[1] + 2, 4, 2, "#6E7C90"); g.r(p[0] + 1, p[1], 2, 2, "#6E7C90"); g.r(p[0] + 1, p[1] - 2, 1, 2, "#566378"); }); g.r(7, 2, 2, 7, "#EFE6D0"); g.r(7, 0, 1, 2, OR); g.r(5, 6, 1, 4, "#EFE6D0"); g.r(10, 6, 1, 4, "#EFE6D0"); for (var i = 0; i < 5; i++) { g.r(2 + i * 3, 16, 1, 2, "#6C6478"); g.r(2 + i * 3, 20, 1, 2, "#6C6478"); } g.r(7, 21, 2, 3, BF); } },
  globe: { h: 12, d: function (g) { g.o(8, 9, 7, 8, "#3C86C2"); g.o(6, 7, 3, 3, "#5FA5D8"); [[3, 4, 4, 3], [2, 7, 3, 4], [8, 3, 4, 2], [9, 6, 5, 5], [10, 11, 3, 3], [4, 12, 3, 2]].forEach(function (p) { g.r(p[0], p[1], p[2], p[3], "#58A65C"); }); g.r(0, 9, 1, 2, OR); g.r(15, 9, 1, 2, OR); g.r(1, 12, 2, 3, OR); g.r(13, 12, 2, 3, OR); g.r(3, 16, 10, 2, OR); g.r(7, 18, 2, 5, B); g.b(3, 23, 10, 3, BF); } },
  balance: { sorte: "petit", h: 10, d: function (g, t) { g.r(7, 2, 2, 18, OR); g.r(1, 5, 14, 1, ORF); g.r(6, 0, 4, 3, OR); g.r(1, 4, 1, 1, OR); g.r(14, 6, 1, 1, OR); g.r(2, 6, 1, 8, "#D6CDB8"); g.r(13, 6, 1, 5, "#D6CDB8"); g.b(0, 14, 6, 2, OR); g.r(1, 12, 4, 2, "#FFE07A"); g.r(2, 10, 2, 2, "#FFE07A"); g.b(10, 11, 6, 2, OR); g.r(12, 10, 2, 1, "#B9845A"); g.b(3, 20, 10, 3, BF); } },
  tablette: { sorte: "petit", h: 6, d: function (g) { g.b(2, 1, 12, 16, "#C08A58"); g.r(3, 2, 10, 14, "#CB986A"); for (var i = 0; i < 6; i++) for (var j = 0; j < 4; j++) if ((i * 3 + j * 5) % 7 !== 0) { g.r(4 + j * 2 + (i % 2), 3 + i * 2, 1, 1, "#7A4F2C"); if ((i + j) % 2) g.r(4 + j * 2 + (i % 2), 4 + i * 2, 1, 1, "#9A6A40"); } g.b(1, 17, 14, 3, BF); } },
  amphore: { sorte: "petit", h: 12, d: function (g) { g.r(4, 0, 8, 2, "#E08A50"); g.r(6, 2, 4, 6, "#C4662F"); g.r(6, 4, 4, 1, "#2B2030"); g.r(2, 2, 3, 1, "#A5522A"); g.r(2, 3, 1, 5, "#A5522A"); g.r(11, 2, 3, 1, "#A5522A"); g.r(13, 3, 1, 5, "#A5522A"); g.o(8, 13, 6, 7, "#C4662F"); g.r(3, 9, 10, 1, "#2B2030"); g.r(2, 17, 12, 1, "#2B2030"); g.s(4, 10, { n: "#2B2030" }, ["..n...n.", ".nnn.nn.", "..n..nnn", ".nn...n.", "nn.nnnn.", ".n..n.n.", ".n..n.n."]); g.r(4, 11, 1, 5, "#E08A50"); g.r(6, 20, 4, 3, "#8C3F22"); g.r(4, 23, 8, 2, "#2B2030"); } },
  galere: { sorte: "petit", l: 2, h: 14, d: function (g) { g.b(8, 26, 16, 3, BF); g.r(15, 23, 2, 3, BF); g.r(15, 0, 1, 18, BF); g.s(7, 3, { a: "#F7F0DA", b: RO }, ["........a", ".......aa", "......aaa", ".....aabb", "....aabbb", "...aaabba", "..aaaaaaa", ".aaaaaaaa"]); g.s(17, 3, { a: "#E8DDBF", b: RO }, ["a......", "aa.....", "aaa....", "bbaa...", "bbbaa..", "abbaaa.", "aaaaaaa"]); g.r(16, 0, 5, 2, RO); g.r(1, 17, 27, 3, B); g.r(3, 20, 24, 2, BF); g.r(6, 22, 18, 1, BF); g.r(1, 17, 27, 1, OR); g.r(25, 13, 5, 4, RO); g.r(0, 18, 2, 1, BC); for (var i = 0; i < 8; i++) { g.r(5 + i * 3, 19, 1, 3, BC); g.r(4 + i * 3, 22, 1, 3, BC); } } },
  david: { h: 16, d: function (g) { var M = "#EDEAE4", O = "#C6C1BA"; g.b(2, 22, 12, 10, "#B9B4AA"); g.r(1, 21, 14, 2, "#D8D3C8"); g.r(1, 30, 14, 2, "#D8D3C8"); g.r(3, 16, 11, 5, M); g.r(2, 18, 13, 3, M); g.r(12, 17, 2, 4, O); g.r(6, 11, 5, 6, O); g.r(6, 11, 3, 6, M); g.r(4, 4, 8, 8, M); g.r(10, 5, 2, 7, O); g.r(3, 1, 10, 4, O); [[3, 2], [5, 1], [8, 1], [11, 2], [3, 5], [12, 5], [6, 3], [9, 3]].forEach(function (p) { g.r(p[0], p[1], 2, 2, M); }); g.r(5, 7, 1, 1, "#8F8982"); g.r(9, 7, 1, 1, "#8F8982"); g.r(7, 7, 1, 3, O); g.r(6, 10, 3, 1, "#A7A19A"); } },
  toucan: { h: 16, d: function (g) { g.r(7, 16, 2, 13, B); g.b(3, 28, 10, 3, BF); g.r(2, 16, 12, 2, BC); g.r(1, 13, 3, 6, "#1C1A24"); g.o(6, 10, 4, 6, "#1C1A24"); g.o(8, 5, 4, 4, "#1C1A24"); g.r(7, 5, 4, 7, "#FBF3DC"); g.r(8, 11, 3, 1, "#D8433A"); g.r(8, 3, 2, 2, "#3C93B8"); g.r(9, 4, 1, 1, N); g.s(11, 3, { o: "#F2A01D", j: "#F7CF3D", n: "#1C1A24", r: "#D8433A" }, ["ooo..", "oojj.", "ooojj", "rrojn", "...jn"]); g.r(5, 15, 1, 2, "#5C86B8"); g.r(8, 15, 1, 2, "#5C86B8"); } },
  phare: { sorte: "petit", h: 18, feu: [8, 5, 50], d: function (g) { g.r(6, 0, 4, 1, RO); g.r(5, 1, 6, 2, RO); g.r(5, 3, 6, 4, "#FFE07A"); g.r(7, 3, 2, 4, "#FFF6CF"); g.r(4, 7, 8, 2, "#4B4B58"); for (var i = 0; i < 5; i++) g.r(5 - Math.floor(i / 2), 9 + i * 3, 6 + 2 * Math.floor(i / 2), 3, i % 2 ? "#F7F2E6" : "#D8433A"); g.r(5, 9, 1, 15, "rgba(255,255,255,.35)"); g.r(7, 21, 2, 3, BF); g.o(8, 27, 8, 4, "#8C8890"); g.o(6, 26, 4, 2, "#A9A6A0"); g.r(1, 29, 5, 1, "#5FA5D8"); g.r(9, 30, 6, 1, "#5FA5D8"); },
    a: function (g, t) { if (Math.floor(t / 700) % 3 === 0) g.r(5, 3, 6, 4, "#FFFBE8"); } },
  bastille: { sorte: "petit", h: 10, d: function (g) { g.b(0, 22, 16, 3, B); g.b(2, 9, 12, 13, "#8F8A8C"); [0, 4, 8, 12].forEach(function (x) { g.b(x, 5, 4, 17, "#A6A1A0"); g.r(x, 3, 1, 2, "#A6A1A0"); g.r(x + 2, 3, 1, 2, "#A6A1A0"); g.r(x + 1, 9, 1, 3, N); g.r(x, 16, 4, 1, "#857F82"); }); g.r(7, 18, 2, 4, BF); g.r(8, 0, 1, 4, BF); g.r(9, 0, 2, 2, BL); g.r(11, 0, 1, 2, "#F7F2E6"); g.r(12, 0, 2, 2, RO); } },
  encrier: { sorte: "petit", h: 8, d: function (g) { g.b(1, 13, 13, 7, "#F1E6C8"); g.r(3, 15, 7, 1, "#8C7F68"); g.r(3, 17, 5, 1, "#8C7F68"); g.r(10, 16, 3, 3, RO); g.b(2, 8, 6, 6, "#2B4A7A"); g.r(3, 6, 4, 2, OR); g.s(6, 0, { a: "#F7F2E6", b: "#CFC7B4", n: BF }, [".......aa", ".....aaab", "....aaab.", "...aaab..", "..aaab...", "..nab....", ".n.......", "n........"]); } },
  urne: { sorte: "petit", h: 8, d: function (g) { g.b(2, 9, 12, 12, B); g.r(3, 11, 10, 8, BC); g.b(1, 6, 14, 4, BC); g.r(5, 7, 6, 1, N); g.r(6, 1, 5, 6, "#FBF6E6"); g.r(7, 3, 3, 1, "#9C8F78"); g.r(5, 13, 2, 4, BL); g.r(7, 13, 2, 4, "#FBF6E6"); g.r(9, 13, 2, 4, RO); } },
  gratteciel: { sorte: "petit", h: 20, feu: [8, 18, 30], d: function (g) { g.b(1, 31, 14, 3, BF); g.b(2, 16, 12, 15, "#8390A8"); g.b(4, 8, 8, 10, "#93A0B8"); g.b(6, 4, 4, 5, "#A6B2C8"); g.r(7, 0, 2, 4, "#C9D2E0"); for (var j = 0; j < 7; j++) for (var i = 0; i < 5; i++) if (j > 2 || (i > 0 && i < 4)) g.r(3 + i * 2 + (i > 2 ? 1 : 0), 10 + j * 3, 1, 2, (i * 3 + j * 5) % 4 === 0 ? "#4F5C78" : "#FFE07A"); } },
  tgv: { sorte: "petit", l: 2, h: 2, d: function (g) { g.r(1, 14, 30, 2, "#7F7B7C"); for (var i = 0; i < 8; i++) g.r(1 + i * 4, 15, 2, 2, BF); g.s(0, 3, { b: "#2F5DA8", c: "#5C86C8", g: "#D9DDE4", v: "#1E2A44", o: "#F2811D" }, [".......bbbbbbbbbbbbbbbbbbbbbbbb.", "....bbbbbbbbbbbbbbbbbbbbbbbbbbbb", "..bbbvvvbbvvvbvvvbvvvbvvvbvvvbbb", ".bbbvvvvbbvvvbvvvbvvvbvvvbvvvbbb", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "bbcggggggggggggggggggggggggggggg", "ogggggggggggggggggggggggggggggg.", ".ggggggggggggggggggggggggggggg..", "..ggvvvggggggvvvvgggggvvvvgggg.."]); g.r(4, 12, 4, 2, N); g.r(14, 12, 4, 2, N); g.r(23, 12, 4, 2, N); } },
  trophee: { sorte: "petit", h: 6, d: function (g) { g.b(3, 1, 10, 7, OR); g.r(1, 2, 2, 1, OR); g.r(1, 3, 1, 3, OR); g.r(2, 5, 1, 2, OR); g.r(13, 2, 2, 1, OR); g.r(14, 3, 1, 3, OR); g.r(13, 5, 1, 2, OR); g.r(4, 8, 8, 2, OR); g.r(6, 10, 4, 1, ORF); g.r(7, 11, 2, 3, OR); g.r(5, 2, 2, 5, "#FFF0A8"); g.b(3, 14, 10, 5, BF); g.r(6, 16, 4, 1, OR); } },
  // ----- au mur (l et p en cases du mur) -----
  fenetre: { sorte: "mur", l: 2, p: 2, d: function (g) { g.b(1, 0, 30, 30, BF); g.r(4, 3, 24, 23, "#9CD3E6"); g.b(0, 27, 32, 4, BC); },
    a: function (g, t, h, nuit) { var haut = nuit > .6 ? "#141B40" : nuit > .15 ? "#E08A5A" : "#7CC4E8", bas = nuit > .6 ? "#2A3468" : nuit > .15 ? "#F4C27A" : "#C4E8F4";
      g.r(4, 3, 24, 13, haut); g.r(4, 16, 24, 10, bas); if (nuit > .6) { [[7, 6], [13, 9], [24, 5], [20, 12], [9, 13]].forEach(function (p, i) { if ((Math.floor(t / 900) + i) % 5) g.r(p[0], p[1], 1, 1, "#FFF6CF"); }); g.r(22, 7, 4, 4, "#F7F0DA"); g.r(21, 7, 2, 3, haut); }
      else { var x = Math.round((t / 700) % 40) - 10; for (var i = 0; i < 9; i++) if (x + i > 3 && x + i < 28) g.r(x + i, 8 - (i > 2 && i < 7 ? 1 : 0), 1, 3, "#FFFFFF"); }
      g.r(4, 22, 24, 4, nuit > .6 ? "#1E3A34" : "#6DB04C"); g.r(6, 20, 5, 3, nuit > .6 ? "#1E3A34" : "#4F9040"); g.r(15, 3, 2, 23, BF); g.r(4, 13, 24, 2, BF); } },
  torche: { sorte: "mur", l: 1, p: 2, feu: [8, 9, 60], d: function (g) { g.r(6, 12, 4, 3, PF); g.r(7, 14, 2, 10, B); g.r(5, 17, 6, 2, PF); g.r(5, 11, 6, 2, PI); g.r(6, 23, 4, 2, PF); }, a: function (g, t) { flamme(g, 8, 9, t, true); } },
  banniere: { sorte: "mur", l: 1, p: 2, d: function (g) { g.r(1, 1, 14, 2, OR); g.b(3, 3, 10, 21, BL); g.r(3, 24, 3, 3, BL); g.r(10, 24, 3, 3, BL); g.r(6, 24, 1, 1, BL); g.r(9, 24, 1, 1, BL); g.s(5, 8, { o: OR }, ["..oo..", "..oo..", "oooooo", "oooooo", "..oo..", "..oo..", ".oooo."]); g.r(3, 20, 10, 1, OR); } },
  etagere: { sorte: "mur", l: 2, p: 1, d: function (g) { livres(g, 3, 2, 17, 9, 4); g.o(25, 7, 3, 3, "#3E8FA0"); g.r(24, 3, 2, 2, "#3E8FA0"); g.b(0, 11, 32, 3, B); g.r(4, 14, 2, 2, BF); g.r(26, 14, 2, 2, BF); } },
  miroir: { sorte: "mur", l: 1, p: 2, d: function (g) { g.o(8, 14, 7, 13, OR); g.o(8, 14, 5, 11, "#A9CFDA"); g.r(5, 9, 1, 8, "#E4F3F7"); g.r(6, 7, 1, 5, "#E4F3F7"); g.r(10, 17, 1, 5, "#C9E4EC"); g.r(7, 0, 2, 2, "#FFF0A8"); } },
  guirlande: { sorte: "mur", l: 3, p: 1, feu: [24, 8, 40], d: function (g) { for (var i = 0; i < 48; i++) g.r(i, 3 + Math.round(Math.abs(Math.sin(i / 48 * Math.PI * 2)) * 5), 1, 1, "#3F6E46"); }, a: function (g, t) { for (var i = 0; i < 8; i++) { var x = 3 + i * 6, y = 4 + Math.round(Math.abs(Math.sin(x / 48 * Math.PI * 2)) * 5), c = ["#F7CF3D", "#E2567A", "#5FC3E4", "#7CCB6B"][i % 4]; g.r(x - 1, y, 3, 3, (Math.floor(t / 600) + i) % 4 ? c : teinte(c, 1.5)); g.r(x, y - 1, 1, 1, "#3F6E46"); } } },
  tapisserie: { sorte: "mur", l: 3, p: 3, d: function (g) { g.r(0, 1, 48, 2, OR); g.b(2, 3, 44, 40, "#7C2430"); g.r(4, 5, 40, 36, "#94303C"); for (var i = 0; i < 34; i++) { var x = 5 + (i * 23 + (i % 3) * 5) % 37, y = 6 + (i * 7 + (i % 5) * 4) % 32; g.r(x, y, 2, 1, ["#F4D79A", "#7CB56A", "#F2A7A0", "#5C9A8C"][i % 4]); g.r(x, y + 1, 1, 1, "#4F7F4A"); } g.o(24, 33, 15, 5, "#2F5A44"); g.r(31, 14, 3, 18, "#6B4A2C"); g.o(33, 12, 6, 5, "#4E8B4A"); g.s(13, 15, { b: "#F7F2E6", o: "#D6CDB8", n: N, d: OR }, ["..d...........", "..d...........", "..bb..........", ".bnbb.........", "bbbbb.........", "..bbbo.......b", "...bbbbbbbbbo.", "...bbbbbbbbbb.", "...bbbbbbbbbb.", "...bb.bo..bbo.", "...b...b..b.b.", "...b...b..b.b.", "...b...b..b.b."]); for (i = 0; i < 15; i++) g.r(3 + i * 3, 43, 1, 3, OR); } },
  vitrail: { sorte: "mur", l: 2, p: 3, d: function (g) { g.o(16, 13, 14, 13, PF); g.b(2, 13, 28, 33, PF); g.o(16, 14, 11, 11, "#2A2436"); g.r(5, 14, 22, 29, "#2A2436"); var c = ["#2F6FC0", "#C23B45", "#E9B73E", "#2E9E6A", "#7A4FB0", "#3FA7C4"]; for (var j = 0; j < 7; j++) for (var i = 0; i < 5; i++) { if (j === 0 && (i === 0 || i === 4)) continue; g.r(6 + i * 4, 7 + j * 5, 3, 4, c[(i * 2 + j * 3 + (i * j) % 2) % 6]); g.r(6 + i * 4, 7 + j * 5, 1, 1, "rgba(255,255,255,.55)"); } g.o(16, 17, 5, 5, "#2A2436"); g.o(16, 17, 4, 4, "#E9B73E"); g.o(16, 17, 2, 2, "#C23B45"); } },
  ecu: { sorte: "mur", l: 1, p: 2, d: function (g) { g.s(1, 4, { b: "#2F5DA8", c: "#4A7AC8", d: "#234A88", o: "#E9B73E" }, ["oooooooooooooo", "obbbbbbbbbbbdo", "ocbobbbbbobbdo", "ocooobbbooobdo", "ocbobbbbbobbdo", "ocbobbbbbobbdo", "ocbbbbbbbbbbdo", "ocbbbbobbbbbdo", "ocbbbooobbbbdo", ".ocbbbobbbbdo.", ".ocbbbobbbbdo.", ".ocbbbbbbbbdo.", "..ocbbbbbbdo..", "..ocbbbbbbdo..", "...ocbbbbdo...", "....ocbbdo....", ".....oddo.....", "......oo......"]); } },
  planisphere: { sorte: "mur", l: 3, p: 2, d: function (g) { g.b(0, 1, 48, 30, B); g.r(2, 3, 44, 26, "#EAD9AE"); [[5, 6, 8, 5], [7, 11, 5, 3], [10, 14, 4, 9], [11, 20, 2, 5], [21, 6, 7, 5], [21, 12, 8, 8], [23, 19, 4, 5], [28, 5, 14, 8], [33, 13, 3, 4], [38, 12, 3, 4], [37, 20, 6, 4]].forEach(function (p) { g.r(p[0], p[1], p[2], p[3], "#B98F52"); g.r(p[0], p[1], p[2], 1, "#D0A868"); }); [[[19, 11], [16, 17], [14, 23], [12, 27], [8, 25], [3, 21]], [[44, 20], [40, 18], [36, 19], [32, 23], [27, 26], [21, 24], [18, 17], [19, 11]]].forEach(function (l) { for (var i = 1; i < l.length; i++) for (var k = 0; k < 6; k++) if (k % 3) g.r(Math.round(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / 6), Math.round(l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / 6), 1, 1, "#C23B45"); }); g.r(18, 9, 3, 3, "#C23B45"); } },
  soleil: { sorte: "mur", l: 2, p: 2, d: function (g) { for (var i = 0; i < 16; i++) { var a = i / 16 * 6.2832, l = i % 2 ? 12 : 15; for (var k = 8; k <= l; k++) g.r(Math.round(16 + Math.cos(a) * k) - 1, Math.round(16 + Math.sin(a) * k) - 1, i % 2 ? 1 : 2, i % 2 ? 1 : 2, k > 11 ? OR : "#F7CF3D"); } g.o(16, 16, 8, 8, ORF); g.o(16, 16, 7, 7, OR); g.o(14, 14, 4, 4, "#F7CF3D"); g.r(13, 14, 2, 1, "#7A5218"); g.r(18, 14, 2, 1, "#7A5218"); g.r(16, 15, 1, 3, ORF); g.r(14, 20, 5, 1, "#7A5218"); g.r(13, 19, 1, 1, "#7A5218"); g.r(19, 19, 1, 1, "#7A5218"); } },
  billofrights: { sorte: "mur", l: 2, p: 2, d: function (g) { g.b(1, 1, 30, 30, BF); g.r(3, 3, 26, 26, "#F1E6C8"); g.r(3, 3, 26, 1, "#D9C99C"); g.r(7, 6, 18, 2, "#5A4436"); for (var i = 0; i < 5; i++) { g.r(6, 11 + i * 2, 9, 1, "#A89878"); g.r(17, 11 + i * 2, i === 4 ? 5 : 9, 1, "#A89878"); } g.o(16, 25, 3, 3, RO); g.r(15, 24, 1, 1, "#E07880"); } },
  // un document du musée, encadré ; l'image vient se loger dedans
  tableau: { sorte: "mur", l: 2, p: 2, d: function (g) { g.b(0, 2, 32, 28, OR); g.b(2, 4, 28, 24, ORF); g.r(3, 5, 26, 22, "#3A3142"); } },
  // ----- par terre -----
  "tapis-raye": { sorte: "tapis", l: 3, p: 2, d: function (g) { ["#C8553D", "#F1D9A8", "#3E7CB1", "#F1D9A8", "#C8553D", "#F1D9A8", "#2E7D5B"].forEach(function (c, i) { g.r(2, 2 + i * 4, 44, 4, c); g.r(2, 5 + i * 4, 44, 1, teinte(c, .86)); }); for (var i = 0; i < 14; i++) { g.r(0, 2 + i * 2, 2, 1, "#F1D9A8"); g.r(46, 2 + i * 2, 2, 1, "#F1D9A8"); } } },
  "tapis-rond": { sorte: "tapis", l: 3, p: 3, d: function (g) { g.o(24, 24, 23, 23, "#2E7D5B"); g.o(24, 24, 19, 19, "#F1E3C6"); g.o(24, 24, 16, 16, "#D68910"); g.o(24, 24, 11, 11, "#F1E3C6"); g.o(24, 24, 7, 7, "#2E7D5B"); g.o(24, 24, 3, 3, "#F1E3C6"); } },
  "tapis-lis": { sorte: "tapis", l: 4, p: 2, d: function (g) { g.r(0, 1, 64, 30, OR); g.r(2, 3, 60, 26, "#24427E"); g.r(4, 5, 56, 22, BL); for (var i = 0; i < 6; i++) for (var j = 0; j < 2; j++) g.s(8 + i * 9 + (j ? 4 : 0) - (i === 5 && j ? 100 : 0), 7 + j * 10, { o: OR }, ["..o..", "o.o.o", "ooooo", ".ooo.", "..o..", ".ooo."]); } },
  "tapis-orient": { sorte: "tapis", l: 4, p: 3, d: function (g) { g.r(2, 1, 60, 46, "#7C2430"); g.r(4, 3, 56, 42, OR); g.r(5, 4, 54, 40, "#24427E"); for (var i = 0; i < 13; i++) { g.r(7 + i * 4, 6, 2, 2, "#F1E3C6"); g.r(7 + i * 4, 40, 2, 2, "#F1E3C6"); } for (i = 0; i < 8; i++) { g.r(7, 9 + i * 4, 2, 2, "#F1E3C6"); g.r(55, 9 + i * 4, 2, 2, "#F1E3C6"); } g.r(11, 10, 42, 28, RO); for (i = 0; i < 10; i++) { g.r(32 - 18 + i * 2, 24 - i, 36 - i * 4, 2 * i + 1, i % 3 === 0 ? OR : i % 3 === 1 ? "#24427E" : "#F1E3C6"); } g.o(32, 24, 5, 5, RO); g.o(32, 24, 2, 2, OR); [[13, 12], [48, 12], [13, 33], [48, 33]].forEach(function (p) { g.r(p[0], p[1], 3, 3, OR); g.r(p[0] + 1, p[1] + 1, 1, 1, "#24427E"); }); for (i = 0; i < 23; i++) { g.r(0, 2 + i * 2, 2, 1, "#F1E3C6"); g.r(62, 2 + i * 2, 2, 1, "#F1E3C6"); } } },
  "tapis-mosaique": { sorte: "tapis", l: 3, p: 3, d: function (g) { for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) { var d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)), e = Math.hypot(x - 7.5, y - 7.5), c = d > 7 ? "#3A4A5C" : d > 6 ? "#EDE3CC" : d > 5 ? ((x + y) % 2 ? "#B0553A" : "#EDE3CC") : e < 1.6 ? "#E9B73E" : e < 3.4 ? "#3E7F8C" : e < 4.6 ? "#EDE3CC" : (x + y) % 3 ? "#DCCFB0" : "#B0553A"; g.r(x * 3, y * 3, 3, 3, "#A89A80"); g.r(x * 3, y * 3, 2, 2, c); } } }
};
Object.keys(DESSINS).forEach(function (k) { var D = DESSINS[k]; D.sorte = D.sorte || "sol"; D.l = D.l || 1; D.p = D.p || 1; D.h = D.h || 0; });

// l'image d'une chose : dessinée une fois, avec son contour ; m : la marge autour (le contour)
var IMAGES = {}, M = 2;
function image(id) {
  if (IMAGES[id]) return IMAGES[id];
  var D = DESSINS[id] || DESSINS.trophee, w = D.l * CASE, h = D.p * CASE + D.h, t = document.createElement("canvas"), s = document.createElement("canvas"), x = t.getContext("2d"), z = s.getContext("2d");
  t.width = s.width = w + 2 * M; t.height = s.height = h + 2 * M;
  x.translate(M, M); D.d(crayon(x)); x.setTransform(1, 0, 0, 1, 0, 0);
  if (D.sorte !== "tapis") {
    z.drawImage(t, 1, 0); z.drawImage(t, -1, 0); z.drawImage(t, 0, 1); z.drawImage(t, 0, -1);
    z.globalCompositeOperation = "source-in"; z.fillStyle = N; z.fillRect(0, 0, s.width, s.height); z.globalCompositeOperation = "source-over";
  }
  z.drawImage(t, 0, 0);
  return IMAGES[id] = s;
}
// ----- les murs et les sols : une fonction par motif, (g, largeur, hauteur) -----
var MURS = {
  platre: function (g, l, h) { g.r(0, 0, l, h, "#EBDDC0"); for (var i = 0; i < 60; i++) g.r((i * 37) % l, (i * 23) % h, 3, 1, i % 2 ? "#F4E9D0" : "#DECDAB"); [0, 64, 128, l - 6].forEach(function (x) { g.b(x, 0, 6, h, B); }); g.b(0, 0, l, 5, B); },
  pierre: function (g, l, h) { g.r(0, 0, l, h, "#6F6A70"); for (var y = 0, j = 0; y < h; y += 8, j++) for (var x = j % 2 ? -8 : 0, i = 0; x < l; x += 16, i++) { var c = ["#A39E9C", "#98938F", "#ADA8A3", "#918C8A"][(i * 5 + j * 3) % 4]; g.b(x, y, 15, 7, c); } },
  brique: function (g, l, h) { g.r(0, 0, l, h, "#D9B89A"); for (var y = 0, j = 0; y < h; y += 5, j++) for (var x = j % 2 ? -5 : 0, i = 0; x < l; x += 10, i++) { var c = ["#B5573C", "#A84C34", "#C06647"][(i * 5 + j * 7) % 3]; g.r(x, y, 9, 4, c); g.r(x, y, 9, 1, teinte(c, 1.2)); } },
  lambris: function (g, l, h) { g.r(0, 0, l, h, B); for (var x = 0; x < l; x += 24) { g.b(x, 0, 24, h, B); g.b(x + 4, 5, 16, 20, "#9E6B40"); g.b(x + 4, 30, 16, 26, "#9E6B40"); g.r(x + 7, 8, 10, 14, B); g.r(x + 7, 33, 10, 20, B); } },
  feuillage: function (g, l, h) { g.r(0, 0, l, h, "#DCE5C4"); for (var x = 0, i = 0; x < l; x += 16, i++) { g.r(x + 7, 0, 1, h, "#8DAA72"); for (var y = i % 2 ? 0 : 6; y < h; y += 12) { g.o(x + 4, y + 3, 3, 2, "#6E9A5C"); g.o(x + 11, y + 8, 3, 2, "#89B374"); g.r(x + 3, y + 3, 3, 1, "#A9C98F"); if ((y + i) % 3 === 0) g.r(x + 10, y + 1, 2, 2, "#D8695A"); } } },
  damas: function (g, l, h) { g.r(0, 0, l, h, "#8E2A36"); for (var y = 0, j = 0; y < h + 8; y += 14, j++) for (var x = j % 2 ? 2 : 10; x < l; x += 16) g.s(x - 4, y - 4, { a: "#A63A45", b: "#C2606A" }, ["....a....", "...aba...", "..aabaa..", ".aa.b.aa.", "aa..b..aa", ".aa.b.aa.", "..aabaa..", "...aba...", "....a...."]); g.r(0, 0, l, 3, OR); },
  faience: function (g, l, h) { for (var y = 0; y < h; y += 12) for (var x = 0; x < l; x += 12) { g.r(x, y, 12, 12, "#C6D3DE"); g.r(x, y, 11, 11, "#F2F5F4"); g.s(x + 1, y + 1, { b: "#2F6FB0", c: "#7FA9D4" }, ["b.......b", ".b..c..b.", "..b.c.b..", "...bbb...", ".ccb.bcc.", "...bbb...", "..b.c.b..", ".b..c..b.", "b.......b"]); } },
  etoiles: function (g, l, h) { for (var j = 0; j < h; j += 4) g.r(0, j, l, 4, teinte("#2C3A86", 1 - j / h * .45)); for (var i = 0; i < 46; i++) { var x = (i * 53 + 11) % l, y = (i * 29 + 5) % (h - 6); g.r(x, y, 1, 1, "#F7E6A0"); if (i % 4 === 0) { g.r(x - 1, y, 3, 1, "#F7E6A0"); g.r(x, y - 1, 1, 3, "#F7E6A0"); } } g.r(0, 0, l, 2, OR); }
};
var SOLS = {
  parquet: function (g, l, h) { for (var y = 0, j = 0; y < h; y += 8, j++) { var c = ["#B07B48", "#A87342", "#B7824E"][j % 3]; g.r(0, y, l, 8, c); g.r(0, y, l, 1, teinte(c, 1.15)); g.r(0, y + 7, l, 1, "#855730"); for (var x = (j * 37) % 48; x < l; x += 48) g.r(x, y, 1, 8, "#855730"); for (x = (j * 19) % 23; x < l; x += 23) g.r(x, y + 3, 7, 1, teinte(c, .9)); } },
  dalles: function (g, l, h) { g.r(0, 0, l, h, "#5E5A64"); for (var y = 0, j = 0; y < h; y += 16, j++) for (var x = j % 2 ? -8 : 0, i = 0; x < l; x += 16, i++) { var c = ["#8E8A90", "#969298", "#87838A"][(i * 5 + j * 2) % 3]; g.b(x, y, 15, 15, c); if ((i + j * 3) % 5 === 0) { g.r(x + 4, y + 6, 4, 1, "#77737B"); g.r(x + 7, y + 7, 3, 1, "#77737B"); } } },
  tomettes: function (g, l, h) { g.r(0, 0, l, h, "#8A4A32"); for (var y = -4, j = 0; y < h; y += 7, j++) for (var x = j % 2 ? -4 : 0, i = 0; x < l; x += 9, i++) { var c = ["#C46A47", "#B85F3E", "#CC7652"][(i * 7 + j * 5) % 3]; g.r(x + 2, y, 4, 1, c); g.r(x + 1, y + 1, 6, 1, c); g.r(x, y + 2, 8, 3, c); g.r(x + 1, y + 5, 6, 1, c); g.r(x + 2, y + 1, 3, 1, teinte(c, 1.2)); } },
  chevrons: function (g, l, h) { for (var x = 0; x < l; x += 2) for (var y = -16; y < h; y += 8) { var k = x % 32, d = k < 16 ? k / 2 : (32 - k) / 2, c = [k < 16 ? "#A5713F" : "#B98450", k < 16 ? "#B17C49" : "#AC7743"][((y + 16) / 8) % 2]; g.r(x, y + d, 2, 7, c); g.r(x, y + d + 7, 2, 1, "#7E532E"); } for (x = 0; x < l; x += 16) g.r(x, 0, 1, h, "#7E532E"); },
  damier: function (g, l, h) { for (var y = 0; y < h; y += 16) for (var x = 0; x < l; x += 16) { var n = (x + y) / 16 % 2, c = n ? "#3C3A48" : "#ECE7DC"; g.b(x, y, 16, 16, c); g.r(x + 4, y + 4, 5, 1, n ? "#55536A" : "#D5CEC0"); g.r(x + 8, y + 5, 4, 1, n ? "#55536A" : "#D5CEC0"); } },
  mosaique: function (g, l, h) { for (var y = 0; y < h; y += 4) for (var x = 0; x < l; x += 4) { var a = x / 4 % 8, b = y / 4 % 8, d = Math.abs(a - 3.5) + Math.abs(b - 3.5); g.r(x, y, 4, 4, "#A79C88"); g.r(x, y, 3, 3, d < 2 ? "#C8553D" : d < 4 ? "#EDE3CC" : d < 5 ? "#3E7F8C" : ((a + b) % 2 ? "#E2D5B8" : "#EDE3CC")); } }
};

// ----- l'habillage : la barre du bas, la fiche d'un objet, l'atelier de décoration -----
var STYLE = [
  ".mz-racine{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff;font-family:Lecture,Inter,system-ui,sans-serif;background:#10122B;--mz-haut:calc(62px + env(safe-area-inset-top));padding-top:var(--mz-haut);box-sizing:border-box;overflow:hidden}",
  ".mz-racine button{font-family:inherit;color:inherit;cursor:pointer}",
  ".mz-scene{position:relative;flex:1;min-height:0;min-width:0;display:flex;align-items:center;justify-content:center;overflow:hidden}",
  ".mz-toile{display:block;image-rendering:pixelated;border-radius:6px;cursor:pointer;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation;transition:opacity .16s}",
  ".mz-racine.decore .mz-toile{touch-action:none;cursor:grab}.mz-racine.tient .mz-toile{cursor:grabbing}",
  ".mz-toile.passe{opacity:0}",
  ".mz-nom{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:rgba(20,23,63,.94);border-radius:9px;padding:3px 10px 4px;font:700 15px/1.3 Lecture,Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.35);z-index:2}",
  ".mz-nom[hidden]{display:none}",
  ".mz-barre{flex:none;display:flex;gap:10px;justify-content:center;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}",
  ".mz-barre button,.mz-fiche .rangee>*,.mz-fin{flex:0 1 auto;min-height:46px;border:0;border-radius:14px;padding:10px 16px;font:800 15px/1.2 Lecture,Inter,system-ui,sans-serif;background:#343A7D;box-shadow:0 4px 0 #171A40;color:#fff;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box}",
  ".mz-barre button.principal,.mz-fiche .rangee>.principal{background:#6C4CF1;box-shadow:0 4px 0 #4A2FC4}",
  ".mz-barre button:active,.mz-fiche .rangee>*:active,.mz-fin:active{transform:translateY(2px);box-shadow:none}",
  ".mz-racine :is(button,a):focus-visible{outline:3px solid #FFD34D;outline-offset:2px}",
  ".mz-racine.decore .mz-barre{display:none}",
  // la fiche d'un objet
  ".mz-fiche{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(640px,calc(100% - 20px));z-index:6;background:#1C1F4A;border:4px solid #F4F2FF;border-radius:18px;padding:14px 16px;box-shadow:0 7px 0 rgba(0,0,0,.4);box-sizing:border-box;display:flex;gap:14px;align-items:flex-start;animation:mz-monte .2s ease-out;max-height:calc(100% - var(--mz-haut) - 24px);overflow:auto}",
  "@keyframes mz-monte{from{opacity:0;transform:translate(-50%,16px)}}",
  ".mz-fiche.bien{border-color:#58D39A}.mz-fiche.mal{border-color:#FF9A7A}",
  ".mz-fiche-fig{flex:none;width:84px;height:92px;border-radius:12px;background:#2A2E68;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box}",
  ".mz-fig{display:block;image-rendering:pixelated;max-width:100%;max-height:100%;object-fit:contain}",
  ".mz-fiche-txt{flex:1;min-width:0}",
  ".mz-fiche small{display:block;font-size:14.5px;line-height:1.35;font-weight:700;color:#B9B6D9;padding-right:34px}",
  ".mz-fiche h2{margin:2px 0 4px;font:700 20.5px/1.2 Panneaux,Inter,system-ui,sans-serif;color:#FFD34D;padding-right:34px}",
  ".mz-fiche p{margin:0;font-size:17px;line-height:1.48;font-weight:500}",
  ".mz-fiche .rangee{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.mz-fiche .rangee>*{flex:1 1 150px}",
  ".mz-fiche-x{position:absolute;right:8px;top:8px;width:36px;height:36px;border:0;border-radius:11px;background:#343A7D;font:800 17px/1 Lecture,Inter,system-ui,sans-serif}",
  // l'atelier : les rayons, et l'objet choisi
  ".mz-atelier{flex:none;display:flex;flex-direction:column;min-height:0;background:#1C1F4A;box-shadow:0 -4px 0 rgba(0,0,0,.25);padding-bottom:env(safe-area-inset-bottom)}",
  ".mz-tete{display:flex;align-items:center;gap:8px;padding:8px 10px}",
  ".mz-tete strong{font-size:16px;line-height:1.2;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
  ".mz-tete button{flex:none;min-height:40px;border:0;border-radius:12px;padding:8px 12px;font-weight:800;font-size:15px;background:#343A7D}",
  ".mz-tete button.mz-fin{background:#2E9E6A;box-shadow:none}.mz-tete button.mz-achats{background:#FFD34D;color:#1C1F4A}",
  ".mz-rayons{display:flex;gap:6px;overflow-x:auto;padding:0 10px 8px;scrollbar-width:none}.mz-rayons::-webkit-scrollbar{display:none}",
  ".mz-rayons button{flex:none;min-height:36px;border:0;border-radius:999px;padding:6px 13px;font-weight:700;font-size:15px;background:#2A2E68;color:#C9D2FF}",
  ".mz-rayons button[aria-pressed=true]{background:#F4F2FF;color:#1C1F4A}",
  ".mz-rayons button.neuf::after{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:#FFD34D;margin-left:6px;vertical-align:2px}",
  ".mz-choses{display:flex;gap:8px;overflow:auto;padding:2px 10px 12px;overscroll-behavior:contain}",
  ".mz-chose{flex:none;width:96px;border:2px solid #3E4384;background:#2A2E68;border-radius:14px;padding:6px 5px 7px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}",
  ".mz-chose .boite{height:58px;width:100%;display:flex;align-items:center;justify-content:center}",
  ".mz-chose b{font-size:14px;line-height:1.18;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:33px}",
  ".mz-chose i{font-style:normal;font-weight:800;font-size:14px;color:#B9B6D9}",
  ".mz-chose.dispo i{color:#7FE3B0}.mz-chose.ici{border-color:#7FE3B0}",
  ".mz-chose.verrou .mz-fig{filter:brightness(0) invert(1);opacity:.28}.mz-chose.verrou{opacity:.85}",
  ".mz-chose.neuf{border-color:#FFD34D}",
  ".mz-vide{color:#B9B6D9;font-weight:600;font-size:16px;line-height:1.45;padding:14px 8px 20px;max-width:520px}",
  // en largeur, l'atelier passe à droite de la pièce
  "@media (min-aspect-ratio:1/1){.mz-racine.decore{flex-direction:row}.mz-atelier{width:min(372px,44%);box-shadow:-4px 0 0 rgba(0,0,0,.25)}.mz-rayons{flex-wrap:wrap;overflow:visible}.mz-choses{flex-wrap:wrap;align-content:flex-start;flex:1}}",
  "@media (max-width:480px){.mz-barre{gap:7px;padding-left:8px;padding-right:8px}.mz-barre button{padding:9px 11px;font-size:15px}.mz-fiche-fig{width:64px;height:76px}}",
  "@media (max-height:480px) and (min-width:560px){.mz-racine:not(.decore){flex-direction:row}.mz-racine:not(.decore) .mz-barre{flex-direction:column;justify-content:center;padding-right:calc(14px + env(safe-area-inset-right))}}",
  "@media (max-height:480px) and (min-width:481px){.mz-racine{--mz-haut:calc(52px + env(safe-area-inset-top))}}",
  "@media (max-height:480px){.mz-barre{padding-top:5px;padding-bottom:calc(6px + env(safe-area-inset-bottom))}.mz-barre button{min-height:40px;padding-top:7px;padding-bottom:7px}}",
  "@media (prefers-reduced-motion:reduce){.mz-fiche{animation:none}.mz-toile{transition:none}}"
].join("\n");
function styles() { if (document.getElementById("mz-style")) return; var s = document.createElement("style"); s.id = "mz-style"; s.textContent = STYLE; document.head.appendChild(s); }
function el(t, a, enfants) {
  var e = document.createElement(t);
  Object.keys(a || {}).forEach(function (k) { if (a[k] === null || a[k] === undefined) return; if (k === "text") e.textContent = a[k]; else if (k === "onclick") e.addEventListener("click", a[k]); else e.setAttribute(k, a[k]); });
  (enfants || []).forEach(function (x) { if (x) e.appendChild(x); });
  return e;
}
function vignette(id) {
  var c, x;
  if (MURS[id] || SOLS[id]) { c = document.createElement("canvas"); c.width = 48; c.height = 40; x = c.getContext("2d"); (MURS[id] || SOLS[id])(crayon(x), 48, 40); }
  else { var s = image(id), D = DESSINS[id] || {}; c = document.createElement("canvas"); c.width = s.width; c.height = s.height; x = c.getContext("2d"); x.drawImage(s, 0, 0); if (D.a) { x.translate(M, M); D.a(crayon(x), 1234, 10.17, 0); } }
  c.className = "mz-fig"; c.setAttribute("aria-hidden", "true");
  var k = Math.max(1, Math.min(3, Math.floor(84 / c.height), Math.floor(100 / c.width)));
  c.style.width = c.width * k + "px"; c.style.height = "auto";
  return c;
}
// l'étal du colporteur : trois tuiles de large, son auvent rayé, ses marchandises, et lui derrière
function etal(perso) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), t = document.createElement("canvas"), y = t.getContext("2d"), g = crayon(y), i;
  c.width = t.width = 56; c.height = t.height = 58; c.ok = true;
  g.b(4, 14, 3, 42, B); g.b(49, 14, 3, 42, B); g.r(7, 18, 42, 22, "#4A2F1E"); g.r(7, 30, 42, 1, BF);
  livres(g, 9, 21, 11, 9, 2); g.o(43, 26, 3, 4, "#C4662F"); g.r(42, 21, 2, 2, "#C4662F");
  y.drawImage(window.VillePerso.dessin(window.VillePerso.apparence(perso), 0, 0), 28 - window.VillePerso.L / 2, 9);
  g.b(2, 38, 52, 8, BC); g.b(3, 46, 50, 11, "#B23A45"); for (i = 0; i < 13; i++) { g.r(4 + i * 4, 47, 1, 9, "#8A2630"); g.r(3 + i * 4, 55, 3, 2, OR); }
  g.o(10, 36, 4, 4, "#E8B04A"); g.r(9, 31, 2, 2, BF); g.o(18, 37, 3, 3, "#2C8C8C"); g.b(37, 33, 8, 7, B); g.r(37, 36, 8, 1, OR); g.b(46, 31, 6, 9, "#F1E6C8"); g.r(47, 33, 4, 1, "#A89878"); g.r(47, 35, 4, 1, "#A89878");
  for (i = 0; i < 9; i++) { var k = i % 2 ? "#F4EFE2" : "#C8433F"; g.r(1 + i * 6, 3, 6, 10, k); g.r(1 + i * 6, 12, 6, 2, teinte(k, .8)); g.r(2 + i * 6, 14, 4, 2, k); } g.r(1, 2, 54, 2, "#E06A60"); g.r(1, 3, 54, 1, "#F08A7C");
  x.drawImage(t, 1, 0); x.drawImage(t, -1, 0); x.drawImage(t, 0, 1); x.drawImage(t, 0, -1); x.globalCompositeOperation = "source-in"; x.fillStyle = N; x.fillRect(0, 0, 56, 58); x.globalCompositeOperation = "source-over"; x.drawImage(t, 0, 0);
  return c;
}
function comptoir(perso, l) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), g = crayon(x), H = 84, m = Math.round(l / 2), i;
  c.width = l; c.height = H; c.className = "mz-fig"; x.imageSmoothingEnabled = false;
  MURS.lambris(g, l, H); g.r(0, 0, l, H, "rgba(24,14,34,.38)");
  function pose(id, a, sol) { var im = image(id), D = DESSINS[id]; x.drawImage(im, Math.round(a) - M, sol - im.height + M); if (D.a) { x.save(); x.translate(Math.round(a), sol - im.height + 2 * M); D.a(g, 1234, 10.17, 0); x.restore(); } }
  g.b(0, 37, l, 3, BC); g.r(0, 40, l, 2, "rgba(20,12,34,.45)");
  ["luth", "tonneau", "coffre", "plante", "longuevue", "commode", "chaise", "olivier", "aquarium", "horloge", "banquette"].forEach(function (id, k) { var a = m - 34 - 38 * (k + 1), b = m + 34 + 38 * k; if (k < 5 && a > -24) { if (DESSINS[id].h + DESSINS[id].p * 16 < 36) pose(id, a, 37); } });
  ["plante", "coffre", "chaise", "aquarium", "commode", "tonneau"].forEach(function (id, k) { if (m + 34 + 38 * k < l) pose(id, m + 34 + 38 * k, 37); });
  var im = window.VillePerso.dessin(window.VillePerso.apparence(perso), 0, 0); x.drawImage(im, m - 26, 0, im.width * 2, im.height * 2);
  g.b(0, 62, l, 6, BC); g.r(0, 68, l, 16, "#8A2630"); for (i = 0; i < l / 6; i++) { g.r(i * 6, 68, 5, 15, RO); g.r(i * 6, 68, 1, 15, "#C24A54"); } g.r(0, 82, l, 2, OR);
  if (l > 150) { pose("bougeoir", m - 62, 65); pose("couronne", m + 44, 65); }
  return c;
}

// La porte entre les pièces : deux colonnes du mur, à droite dans la première pièce, à gauche dans la suivante.
// La sortie : le paillasson, en bas, au milieu.
var SORTIE = [5, 6], VITESSE = 5.2, RAYON = .28;
var CLES = { ArrowUp: "h", ArrowDown: "b", ArrowLeft: "g", ArrowRight: "d", z: "h", w: "h", s: "b", q: "g", a: "g", d: "d" };

function creer(o) {
  styles();
  var racine = el("div", { class: "mz-racine" }), scene = el("div", { class: "mz-scene" }), toile = el("canvas", { class: "mz-toile", role: "img" }), etiq = el("div", { class: "mz-nom" });
  var barre = el("div", { class: "mz-barre" });
  etiq.hidden = true;
  scene.appendChild(toile); scene.appendChild(etiq); racine.appendChild(scene); racine.appendChild(barre); o.racine.appendChild(racine);
  var ctx = toile.getContext("2d"), zoom = 2, dpr = 1, vivant = true, PIECES = o.pieces, iP = 0;
  var CALME = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches);
  var A = window.VillePerso.apparence(o.perso), ANIMAL = window.VillePerso.ANIMAUX[(o.perso || {}).compagnon] || null;
  var moi = { x: 6, y: 7.4, dir: 3, pas: 0, marche: false }, chemin = null, arrivee = null, touches = {}, trace = [], bete = { x: 6, y: 7.4, sens: 1, pas: 0 };
  var decore = false, choisi = null, tient = null, survol = null, fiche = null, atelier = null, rayon = null, proche = null, repere = null;
  function bruit(s) { if (o.bruit) try { o.bruit(s); } catch (e) {} }
  function P() { return PIECES[iP]; }
  function cleDessin(id) { return o.dessin ? o.dessin(id) || id : id; }
  function D(ob) { return DESSINS[cleDessin(ob.id)] || DESSINS.trophee; }
  function sorte(ob) { return D(ob).sorte; }
  function auSol(ob) { var s = sorte(ob); return s === "sol" || s === "petit"; }
  function porte() { return PIECES.length < 2 ? null : iP === 0 ? { x: NC - 2, vers: 1 } : { x: 0, vers: 0 }; }
  function dans(ob, x, y) { var d = D(ob); return x >= ob.x && x < ob.x + d.l && y >= ob.y && y < ob.y + d.p; }
  function croise(a, b, x, y) { var da = D(a), db = D(b); return x < b.x + db.l && x + da.l > b.x && y < b.y + db.p && y + da.p > b.y; }
  // le meuble sur lequel est posé un petit objet (ou celui où il irait, en x, y)
  function support(ob, x, y, sauf) {
    if (sorte(ob) !== "petit") return null;
    var d = D(ob), m = P().objets.filter(function (q) { return q !== ob && D(q).plateau && x >= q.x && x + d.l <= q.x + D(q).l && y >= q.y && y + d.p <= q.y + D(q).p; })[0];
    return m && m !== sauf ? m : null;
  }
  function dessus(ob) { return P().objets.filter(function (q) { return q !== ob && D(ob).plateau && support(q, q.x, q.y) === ob; }); }
  // une chose tient-elle en x, y ? sauf : ce que l'on déplace en même temps
  function tientEn(ob, x, y, sauf) {
    var d = D(ob), s = d.sorte, pr = porte(), autres = P().objets.filter(function (q) { return q !== ob && (sauf || []).indexOf(q) < 0; });
    if (x < 0 || y < 0 || x + d.l > NC || y + d.p > (s === "mur" ? RANGS_MUR : NR)) return false;
    if (s === "mur") return !(pr && x < pr.x + 2 && x + d.l > pr.x) && !autres.some(function (q) { return sorte(q) === "mur" && croise(ob, q, x, y); });
    if (s === "tapis") return !autres.some(function (q) { return sorte(q) === "tapis" && croise(ob, q, x, y); });
    if (y + d.p === NR && x <= SORTIE[1] && x + d.l > SORTIE[0]) return false;                       // devant le paillasson
    if (pr && y === 0 && x < pr.x + 2 && x + d.l > pr.x) return false;                                // devant la porte
    var m = support(ob, x, y), gene = autres.filter(function (q) { return auSol(q) && croise(ob, q, x, y); });
    if (!gene.length) return true;
    return !!m && gene.every(function (q) { return q === m; });
  }
  // au chargement : ce qui ne tient plus à sa place (dessin changé, sauvegarde abîmée) va juste à côté ; sans place libre, dans les rayons
  PIECES.forEach(function (p, i) {
    iP = i; var tous = p.objets, k = { tapis: 0, mur: 1, sol: 2, petit: 3 }, deplaces = []; p.objets = [];
    function rang(q) { return k[sorte(q)] - (o.fixe && o.fixe(q.id) ? 9 : 0); }
    tous.slice().sort(function (a, b) { return rang(a) - rang(b); }).forEach(function (ob) { if (tientEn(ob, ob.x, ob.y)) p.objets.push(ob); else deplaces.push(ob); });
    deplaces.forEach(function (ob) {
      var b = null, bs = 1e9; for (var y = 0; y < NR; y++) for (var x = 0; x < NC; x++) { var s = Math.hypot(x - ob.x, y - ob.y); if (s < bs && tientEn(ob, x, y)) { bs = s; b = [x, y]; } }
      if (b) { ob.x = b[0]; ob.y = b[1]; p.objets.push(ob); }
    });
  });
  iP = Math.max(0, PIECES.map(function (p) { return p.id; }).indexOf(o.piece));

  // ----- marcher -----
  function solide(x, y) {
    if (y >= NR) return y > NR || x < SORTIE[0] || x > SORTIE[1];
    if (x < 0 || x >= NC || y < 0) return true;
    return P().objets.some(function (ob) { return auSol(ob) && !D(ob).sous && dans(ob, x, y); });
  }
  function bloque(x, y) { for (var cy = Math.floor(y - RAYON); cy <= Math.floor(y + RAYON * .6); cy++) for (var cx = Math.floor(x - RAYON); cx <= Math.floor(x + RAYON); cx++) if (solide(cx, cy)) return true; return false; }
  function degager() {                                       // un meuble vient d'être posé sur le personnage : il se range à côté
    var x0 = Math.floor(moi.x), y0 = Math.min(NR - 1, Math.floor(moi.y)), b = null, bd = 1e9;
    if (!solide(x0, y0)) return;
    for (var y = 0; y < NR; y++) for (var x = 0; x < NC; x++) if (!solide(x, y)) { var e = Math.hypot(x - x0, y - y0); if (e < bd) { bd = e; b = [x, y]; } }
    if (b) { moi.x = b[0] + .5; moi.y = b[1] + .5; trace = []; bete.x = moi.x; bete.y = moi.y; }
  }
  function route(buts) {                                     // le plus court chemin vers l'une des cases
    var d = [Math.floor(moi.x), Math.min(NR, Math.floor(moi.y))], vus = {}, file = [d]; vus[d] = null;
    while (file.length) {
      var n = file.shift();
      if (buts.some(function (b) { return b[0] === n[0] && b[1] === n[1]; })) { var out = [], c = n; while (c) { out.unshift([c[0] + .5, c[1] + .5]); c = vus[c]; } return out; }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (k) { var v = [n[0] + k[0], n[1] + k[1]]; if (vus[v] === undefined && !solide(v[0], v[1])) { vus[v] = n; file.push(v); } });
    }
    return null;
  }
  function abords(ob) {
    var d = D(ob), l = [], i;
    if (sorte(ob) === "mur") { for (i = 0; i < d.l; i++) l.push([ob.x + i, 0]); for (i = 0; i < d.l; i++) l.push([ob.x + i, 1]); return l; }
    if (sorte(ob) === "tapis" || d.sous) { for (i = 0; i < d.l; i++) l.push([ob.x + i, ob.y]); return l; }
    var m = support(ob, ob.x, ob.y); if (m) { ob = m; d = D(m); }
    for (i = 0; i < d.l; i++) { l.push([ob.x + i, ob.y + d.p]); l.push([ob.x + i, ob.y - 1]); }
    for (i = 0; i < d.p; i++) { l.push([ob.x - 1, ob.y + i]); l.push([ob.x + d.l, ob.y + i]); }
    return l.filter(function (c) { return !solide(c[0], c[1]) && c[1] < NR; });
  }
  function regarder(ob) {
    if (!ob) return; var d = D(ob), dx = ob.x + d.l / 2 - moi.x, dy = (sorte(ob) === "mur" ? -1 : ob.y + d.p / 2) - moi.y;
    moi.dir = Math.abs(dy) >= Math.abs(dx) || sorte(ob) === "mur" ? (dy < 0 ? 3 : 0) : dx < 0 ? 1 : 2;
  }
  function allerVoir(ob) {
    var c = route(abords(ob)); arrivee = null;
    if (!c || c.length < 2 || CALME) { chemin = null; if (c && CALME) { moi.x = c[c.length - 1][0]; moi.y = c[c.length - 1][1]; } regarder(ob); ouvrir(ob); return; }
    chemin = c.slice(1); arrivee = function () { regarder(ob); ouvrir(ob); };
  }
  function passer(vers) {                                    // d'une pièce à l'autre
    fermerFiche(); chemin = null; arrivee = null; proche = null; choisi = null; bruit("porte"); toile.classList.add("passe");
    setTimeout(function () {
      if (!vivant) return;
      iP = vers; var pr = porte(); moi.x = pr.x + 1; moi.y = .6; moi.dir = 0; degager(); trace = []; bete.x = moi.x; bete.y = moi.y; fond = null; toile.classList.remove("passe"); majNom(); if (decore) majAtelier();
      if (o.surPiece) o.surPiece(P());
    }, CALME ? 0 : 170);
  }
  function sortir() { if (!vivant) return; vivant = false; bruit("porte"); toile.classList.add("passe"); setTimeout(o.surSortir, CALME ? 0 : 170); }
  function devantMoi() {
    var dx = moi.dir === 1 ? -1 : moi.dir === 2 ? 1 : 0, dy = moi.dir === 3 ? -1 : moi.dir === 0 ? 1 : 0, x = Math.floor(moi.x + dx * .8), y = Math.floor(moi.y + dy * .8), l;
    if (y < 0) {
      var pr = porte(); if (pr && x >= pr.x && x < pr.x + 2) return "porte";
      l = P().objets.filter(function (q) { return sorte(q) === "mur" && x >= q.x && x < q.x + D(q).l; }).sort(function (a, b) { return b.y + D(b).p - a.y - D(a).p; });
      return l[0] || null;
    }
    l = P().objets.filter(function (q) { return auSol(q) && dans(q, x, y); });
    return l.filter(function (q) { return sorte(q) === "petit"; })[0] || l[0] || null;
  }
  function avancer(dt) {
    var dx = (touches.d ? 1 : 0) - (touches.g ? 1 : 0), dy = (touches.b ? 1 : 0) - (touches.h ? 1 : 0), v = VITESSE * dt, x0 = moi.x, y0 = moi.y;
    if (decore || fiche) { dx = dy = 0; }
    if (dx || dy) { chemin = null; arrivee = null; }
    else if (chemin) {
      var but = chemin[0], ex = but[0] - moi.x, ey = but[1] - moi.y, e = Math.hypot(ex, ey);
      if (e <= v) { moi.x = but[0]; moi.y = but[1]; chemin.shift(); if (!chemin.length) { chemin = null; var f = arrivee; arrivee = null; if (f) f(); } }
      else { moi.x += ex / e * v; moi.y += ey / e * v; }
      if (e > .02) moi.dir = Math.abs(ex) > Math.abs(ey) ? (ex < 0 ? 1 : 2) : ey < 0 ? 3 : 0;
    }
    if (dx || dy) {
      if (dx && dy) v *= .74;
      moi.dir = dx ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
      if (dx && !bloque(moi.x + dx * v, moi.y)) moi.x += dx * v;
      if (dy && !bloque(moi.x, moi.y + dy * v)) moi.y += dy * v;
      if (dy < 0 && moi.y < .35 && devantMoi() === "porte" && !touches.passe) { touches.passe = 1; passer(porte().vers); return; }
    }
    if (!touches.h) touches.passe = 0;
    var bouge = Math.hypot(moi.x - x0, moi.y - y0) > .001;
    moi.pas = bouge ? moi.pas + dt * 8 : 0;
    if (bouge && Math.floor(moi.pas) % 4 === 1 && !moi.toc) { moi.toc = 1; bruit("pas"); } else if (Math.floor(moi.pas) % 4 !== 1) moi.toc = 0;
    if (moi.y > NR + .25) { sortir(); return; }
    // le compagnon suit la trace, ou se couche dans son panier
    if (bouge) { trace.push([moi.x, moi.y]); if (trace.length > 400) trace.shift(); }
    if (ANIMAL) {
      var lit = P().objets.filter(function (q) { return cleDessin(q.id) === "panier"; })[0], cx = null, cy;
      if (lit) { cx = lit.x + .5; cy = lit.y + .72; if (Math.hypot(cx - bete.x, cy - bete.y) > 6) { bete.x = cx; bete.y = cy; } }
      else { while (trace.length && Math.hypot(moi.x - trace[0][0], moi.y - trace[0][1]) > 0 && longueurTrace() > 1.15) { bete.but = trace.shift(); } if (bete.but) { cx = bete.but[0]; cy = bete.but[1]; } }
      if (cx !== null) { var ax = cx - bete.x, ay = cy - bete.y, n = Math.hypot(ax, ay), w = Math.min(n, VITESSE * 1.15 * dt); if (n > .02) { bete.x += ax / n * w; bete.y += ay / n * w; bete.pas += dt * 7; if (Math.abs(ax) > .03) bete.sens = ax < 0 ? -1 : 1; } else bete.pas = 0; }
    }
  }
  function longueurTrace() { var l = 0; for (var i = 1; i < trace.length; i++) l += Math.hypot(trace[i][0] - trace[i - 1][0], trace[i][1] - trace[i - 1][1]); return l; }

  // ----- dessiner -----
  var fond = null, nuit = 0, heure = 12, tHeure = 0, ombre = document.createElement("canvas"), oc = ombre.getContext("2d"), PHOTOS = {};
  ombre.width = LARGEUR; ombre.height = HAUTEUR;
  function lireHeure(t) {
    if (t < tHeure) return; tHeure = t + 15000;
    var d = new Date(), h = typeof o.heure === "number" ? o.heure : d.getHours() + d.getMinutes() / 60, ete = d.getMonth() > 3 && d.getMonth() < 9, l = ete ? 6.3 : 8, c = ete ? 21 : 17.6;
    heure = h; nuit = Math.max(0, Math.min(1, Math.max((l + .4 - h) / 1.2, (h - c + .2) / 1.2)));
  }
  function dessinerFond() {
    fond = document.createElement("canvas"); fond.width = LARGEUR; fond.height = HAUTEUR; fond.cle = P().mur + "|" + P().sol + iP;
    var x = fond.getContext("2d"), g = crayon(x), pr = porte(), L = NC * CASE;
    g.r(0, 0, LARGEUR, HAUTEUR, "#2B2338"); g.r(0, 0, LARGEUR, 4, "#443A56"); g.r(1, 1, LARGEUR - 2, 1, "#5E5274");
    x.save(); x.beginPath(); x.rect(BORD, 5, L, HAUT_MUR - 5); x.clip(); x.translate(BORD, 5); (MURS[P().mur] || MURS.platre)(g, L, HAUT_MUR - 5); x.restore();
    g.r(BORD, 5, L, 2, "rgba(20,12,34,.28)");
    x.save(); x.beginPath(); x.rect(BORD, HAUT_MUR, L, NR * CASE); x.clip(); x.translate(BORD, HAUT_MUR); (SOLS[P().sol] || SOLS.parquet)(g, L, NR * CASE); x.restore();
    g.b(BORD, HAUT_MUR - 4, L, 4, B); g.r(BORD, HAUT_MUR, L, 3, "rgba(20,12,34,.25)"); g.r(BORD, HAUT_MUR, 2, NR * CASE, "rgba(20,12,34,.2)"); g.r(BORD + L - 2, HAUT_MUR, 2, NR * CASE, "rgba(20,12,34,.2)");
    g.r(BORD - 2, 4, 2, HAUTEUR - 14, "#1B1526"); g.r(BORD + L, 4, 2, HAUTEUR - 14, "#1B1526"); g.r(2, 6, 1, HAUTEUR - 12, "#3A3049"); g.r(LARGEUR - 3, 6, 1, HAUTEUR - 12, "#3A3049");
    var by = HAUT_MUR + NR * CASE; g.r(0, by, LARGEUR, 10, "#2B2338"); g.r(BORD - 2, by, L + 4, 2, "#1B1526"); g.r(0, by + 5, LARGEUR, 1, "#3A3049");
    // le paillasson et l'entrée
    var sx = BORD + SORTIE[0] * CASE; g.r(sx, by, 32, 10, "#4A3A2C"); g.r(sx - 2, by, 2, 10, BC); g.r(sx + 32, by, 2, 10, BC); g.b(sx + 3, by - 9, 26, 10, "#9A7B4A"); g.r(sx + 5, by - 7, 22, 1, "#C6A468"); g.r(sx + 5, by - 3, 22, 1, "#C6A468"); g.s(sx + 13, by - 6, { c: "#F1D9A8" }, ["ccccccc", ".ccccc."]);
    if (pr) {
      var px = BORD + pr.x * CASE; g.r(px + 1, 16, 30, HAUT_MUR - 16, N); g.b(px + 2, 17, 28, HAUT_MUR - 17, BF); g.r(px + 2, 17, 3, 2, N); g.r(px + 27, 17, 3, 2, N); g.b(px + 5, 20, 22, HAUT_MUR - 20, B);
      for (var i = 0; i < 3; i++) g.r(px + 11 + i * 6, 21, 1, HAUT_MUR - 22, BF); g.r(px + 5, 28, 22, 2, PF); g.r(px + 5, 50, 22, 2, PF); g.o(px + 23, 41, 2, 2, OR); g.s(px + 12, 34, { o: "#FFE9A8" }, pr.x ? ["..o...", "...o..", "oooooo", "...o..", "..o..."] : ["...o..", "..o...", "oooooo", "..o...", "...o.."]);
    }
  }
  function photo(id) {                                       // un document du musée, dans son cadre
    var i = PHOTOS[id]; if (i) return i;
    var src = o.photo && o.photo(id); i = PHOTOS[id] = { img: null, y: 50, x: 50 };
    if (src) { var im = new Image(); im.onload = function () { i.img = im; }; im.src = src.src; var m = /(\d+)%\s+(\d+)%/.exec(src.cadrage || ""); if (m) { i.x = +m[1]; i.y = +m[2]; } }
    return i;
  }
  function posXY(ob) {                                       // le coin haut gauche du dessin, en pixels de la pièce
    var d = D(ob), x = BORD + ob.x * CASE;
    if (d.sorte === "mur") return [x, MUR_Y + ob.y * CASE];
    var m = support(ob, ob.x, ob.y, tient && tient.ob === ob ? null : undefined), y = HAUT_MUR + (ob.y + d.p) * CASE;
    if (m) y = y - D(m).plateau + (D(m).p === 1 ? 2 : 0); else if (d.sorte === "petit") y -= 1;
    return [x, y - d.p * CASE - d.h];
  }
  function dessinerObjet(ob, t, alpha) {
    var d = D(ob), p = posXY(ob), im = image(cleDessin(ob.id)), w = d.l * CASE;
    ctx.save(); ctx.globalAlpha = alpha || 1; ctx.translate(p[0], p[1]); if (ob.r) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    if (d.sorte === "sol" && !d.sous || d.sorte === "petit" && !support(ob, ob.x, ob.y)) { ctx.fillStyle = "rgba(20,12,34,.22)"; ctx.fillRect(1, d.p * CASE + d.h - 3, w - 2, 4); ctx.fillRect(3, d.p * CASE + d.h + 1, w - 6, 1); }
    ctx.drawImage(im, -M, -M);
    if (cleDessin(ob.id) === "tableau") { var f = photo(ob.id); if (f.img) { if (ob.r) { ctx.translate(w, 0); ctx.scale(-1, 1); } var k = Math.max(26 / f.img.naturalWidth, 22 / f.img.naturalHeight), sw = 26 / k, sh = 22 / k; ctx.imageSmoothingEnabled = true; ctx.drawImage(f.img, (f.img.naturalWidth - sw) * f.x / 100, (f.img.naturalHeight - sh) * f.y / 100, sw, sh, 3, 5, 26, 22); ctx.imageSmoothingEnabled = false; } }
    if (d.a) d.a(crayon(ctx), CALME ? 1234 : t, heure, nuit);
    ctx.restore();
  }
  function contour(ob, bon) {
    var d = D(ob), mur = d.sorte === "mur", x = BORD + ob.x * CASE, y = mur ? MUR_Y + ob.y * CASE : HAUT_MUR + ob.y * CASE, w = d.l * CASE, h = d.p * CASE;
    ctx.fillStyle = bon ? "rgba(88,211,154,.32)" : "rgba(226,67,79,.42)"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = bon ? "#7FE3B0" : "#FF7A6A"; [[x, y, 5, 1], [x, y, 1, 5], [x + w - 5, y, 5, 1], [x + w - 1, y, 1, 5], [x, y + h - 1, 5, 1], [x, y + h - 5, 1, 5], [x + w - 5, y + h - 1, 5, 1], [x + w - 1, y + h - 5, 1, 5]].forEach(function (r) { ctx.fillRect(r[0], r[1], r[2], r[3]); });
  }
  function dessiner(t) {
    lireHeure(t);
    if (!fond || fond.cle !== P().mur + "|" + P().sol + iP) dessinerFond();
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(fond, 0, 0);
    var objs = P().objets, mobile = tient && tient.bouge ? [tient.ob].concat(tient.avec) : [];
    if (decore) {
      ctx.fillStyle = "rgba(255,255,255,.16)"; for (var i = 1; i < NC; i++) ctx.fillRect(BORD + i * CASE, HAUT_MUR, .5, NR * CASE); for (i = 1; i < NR; i++) ctx.fillRect(BORD, HAUT_MUR + i * CASE, NC * CASE, .5);
      if (choisi && sorte(choisi) === "mur") { for (i = 1; i < NC; i++) ctx.fillRect(BORD + i * CASE, MUR_Y, .5, RANGS_MUR * CASE); for (i = 0; i <= RANGS_MUR; i++) ctx.fillRect(BORD, MUR_Y + i * CASE, NC * CASE, .5); }
    }
    objs.forEach(function (ob) { if (sorte(ob) === "tapis" && mobile.indexOf(ob) < 0) dessinerObjet(ob, t); });
    objs.forEach(function (ob) { if (sorte(ob) === "mur" && mobile.indexOf(ob) < 0) dessinerObjet(ob, t); });
    if (choisi) contour(choisi, !tient || tient.bon);
    // du fond vers l'avant : les meubles, ce qui est posé dessus, le personnage
    var l = objs.filter(function (ob) { return auSol(ob) && mobile.indexOf(ob) < 0; }).map(function (ob) { var m = support(ob, ob.x, ob.y); return { y: m ? m.y + D(m).p + .01 : D(ob).sous ? ob.y : ob.y + D(ob).p - .12, f: function () { dessinerObjet(ob, t); } }; });
    l.push({ y: moi.y + .3, f: function () { ctx.globalAlpha = decore ? .55 : 1; ctx.fillStyle = "rgba(20,12,34,.25)"; ctx.fillRect(Math.round(BORD + moi.x * CASE) - 6, Math.round(HAUT_MUR + moi.y * CASE) + 1, 12, 3); ctx.drawImage(window.VillePerso.dessin(A, moi.dir, moi.pas ? Math.floor(moi.pas) % 4 : 0), Math.round(BORD + moi.x * CASE) - window.VillePerso.L / 2, Math.round(HAUT_MUR + moi.y * CASE) - window.VillePerso.PIED + 3); ctx.globalAlpha = 1; } });
    if (ANIMAL) l.push({ y: bete.y + .28, f: function () { ctx.globalAlpha = decore ? .55 : 1; ANIMAL(ctx, Math.round(BORD + bete.x * CASE), Math.round(HAUT_MUR + bete.y * CASE) + 3, bete.sens, bete.pas ? Math.floor(bete.pas) % 2 : 0, CALME ? 0 : t); ctx.globalAlpha = 1; } });
    l.sort(function (a, b) { return a.y - b.y; }).forEach(function (x) { x.f(); });
    mobile.forEach(function (ob) { dessinerObjet(ob, t, .86); });
    if (nuit > .02) {
      oc.globalCompositeOperation = "source-over"; oc.clearRect(0, 0, LARGEUR, HAUTEUR); oc.fillStyle = "rgba(18,16,58," + (decore ? .3 : .56) * nuit + ")"; oc.fillRect(0, 0, LARGEUR, HAUTEUR);
      var feux = objs.filter(function (ob) { return D(ob).feu; }).map(function (ob) { var p = posXY(ob), f = D(ob).feu; return [p[0] + (ob.r ? D(ob).l * CASE - f[0] : f[0]), p[1] + f[1], f[2] + (CALME ? 0 : Math.sin(t / 170 + ob.x * 2) * 1.5)]; });
      oc.globalCompositeOperation = "destination-out";
      feux.concat([[BORD + moi.x * CASE, HAUT_MUR + moi.y * CASE - 10, 34]]).forEach(function (f, i) { var g = oc.createRadialGradient(f[0], f[1], 2, f[0], f[1], f[2]); g.addColorStop(0, i < feux.length ? "rgba(0,0,0,.95)" : "rgba(0,0,0,.4)"); g.addColorStop(1, "rgba(0,0,0,0)"); oc.fillStyle = g; oc.fillRect(0, 0, LARGEUR, HAUTEUR); });
      ctx.drawImage(ombre, 0, 0);
      ctx.globalCompositeOperation = "lighter"; feux.forEach(function (f) { var g = ctx.createRadialGradient(f[0], f[1], 1, f[0], f[1], f[2] * .8); g.addColorStop(0, "rgba(255,170,70," + .26 * nuit + ")"); g.addColorStop(1, "rgba(255,150,50,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, LARGEUR, HAUTEUR); }); ctx.globalCompositeOperation = "source-over";
    }
    // ce que l'on peut regarder d'ici : une pastille au-dessus
    if (!decore && !fiche && proche && proche !== "porte") { var pp = posXY(proche), b = CALME ? 0 : Math.round(Math.sin(t / 240)); ctx.fillStyle = N; ctx.fillRect(pp[0] + D(proche).l * 8 - 3, pp[1] - 8 + b, 6, 6); ctx.fillStyle = "#FFD34D"; ctx.fillRect(pp[0] + D(proche).l * 8 - 2, pp[1] - 7 + b, 4, 4); }
    placerNom();
  }
  function nomDe(ob) { return ob === "porte" ? "Vers : " + PIECES[porte().vers].nom : ob ? (o.nom ? o.nom(ob.id) : ob.id) : ""; }
  var nomAffiche = "";
  function placerNom() {
    var q = fiche || tient ? null : decore ? null : survol || proche, n = q ? nomDe(q) : "";
    if (n !== nomAffiche) { nomAffiche = n; etiq.textContent = n; etiq.hidden = !n; }
    if (!q) return;
    var p = q === "porte" ? [BORD + porte().x * CASE, 16] : posXY(q), w = q === "porte" ? 32 : D(q).l * CASE, k = zoom / dpr, x = toile.offsetLeft + (p[0] + w / 2) * k, y = Math.max(24, toile.offsetTop + (p[1] - 9) * k), dm = etiq.offsetWidth / 2 + 6;
    etiq.style.left = Math.max(dm, Math.min(scene.clientWidth - dm, x)) + "px"; etiq.style.top = y + "px";
  }
  function redimensionner() {
    if (!vivant) return;
    var w = scene.clientWidth - 8, h = scene.clientHeight - 8;
    dpr = Math.min(3, window.devicePixelRatio || 1);
    zoom = Math.max(1, Math.min(9, Math.floor(Math.min(w * dpr / LARGEUR, h * dpr / HAUTEUR))));
    // un petit écran peu dense : plutôt un dessin un peu inégal qu'une pièce minuscule
    var juste = Math.min(w * dpr / LARGEUR, h * dpr / HAUTEUR); if (juste / zoom > 1.2) zoom = Math.max(1, Math.floor(juste * 2) / 2);
    toile.width = Math.round(LARGEUR * zoom); toile.height = Math.round(HAUTEUR * zoom);
    toile.style.width = LARGEUR * zoom / dpr + "px"; toile.style.height = HAUTEUR * zoom / dpr + "px";
  }
  var dernier = 0;
  function boucle(t) {
    if (!racine.isConnected) { detruire(); return; }
    var dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t;
    if (vivant) { avancer(dt); proche = decore || chemin || moi.pas ? null : devantMoi(); }
    dessiner(t); requestAnimationFrame(boucle);
  }

  // ----- la fiche d'un objet : son nom, ce qu'il raconte, ce qu'on peut faire -----
  function fermerFiche() { if (!fiche) return; var f = fiche; fiche = null; f.el.remove(); if (f.fermer) f.fermer(); }
  function montrerFiche(opt) {
    fermerFiche(); chemin = null; arrivee = null; touches = {};
    var fig = opt.dessin ? vignette(cleDessin(opt.dessin)) : opt.figure || null, premier = null;
    if (opt.photo) { fig = el("img", { class: "mz-fig", src: opt.photo, alt: "" }); fig.style.imageRendering = "auto"; }
    var rangee = (opt.boutons || []).map(function (b) {
      var x = el(b.href ? "a" : "button", { class: b.principal ? "principal" : null, href: b.href, type: b.href ? null : "button", text: b.texte, onclick: function () { if (b.href) { if (b.action) b.action(); return; } if (!b.reste) fermerFiche(); if (b.action) b.action(); } });
      if (b.principal && !premier) premier = x; return x;
    });
    var boite = el("div", { class: "mz-fiche " + (opt.ton || ""), role: "dialog", "aria-label": opt.titre }, [
      fig ? el("div", { class: "mz-fiche-fig" }, [fig]) : null,
      el("div", { class: "mz-fiche-txt" }, [opt.sur ? el("small", { text: opt.sur }) : null, el("h2", { text: opt.titre }), opt.texte ? el("p", { text: opt.texte, "aria-live": "polite" }) : null, rangee.length ? el("div", { class: "rangee" }, rangee) : null]),
      el("button", { class: "mz-fiche-x", type: "button", "aria-label": "Fermer", text: "✕", onclick: fermerFiche })]);
    racine.appendChild(boite); fiche = { el: boite, fermer: opt.fermer };
    (premier || boite.lastChild).focus({ preventScroll: true });
  }
  function ouvrir(ob) {
    if (!ob || !vivant) return;
    if (ob === "porte") { passer(porte().vers); return; }
    bruit("bulle"); var f = o.surObjet ? o.surObjet(ob.id) : null; if (f) montrerFiche(f);
  }

  // ----- décorer : les rayons, choisir, glisser, ranger -----
  function changer() { if (o.surChange) o.surChange(PIECES); }
  function ouvrirAtelier(r, id, f) {
    if (!decore) { decore = true; fermerFiche(); chemin = null; survol = null; racine.classList.add("decore"); atelier = el("section", { class: "mz-atelier", "aria-label": "Décorer" }); racine.appendChild(atelier); redimensionner(); }
    if (r) rayon = r;
    majAtelier();
    if (id) poser(id, f);
  }
  function fermerAtelier() { if (!decore) return; decore = false; choisi = null; tient = null; atelier.remove(); atelier = null; racine.classList.remove("decore", "tient"); degager(); redimensionner(); if (o.surFin) o.surFin(); }
  function majAtelier() {
    if (!atelier) return;
    var R = o.rayons(), r = R.filter(function (x) { return x.id === rayon; })[0] || R[0], vieux = atelier.querySelector(".mz-choses"), defile = vieux && vieux.dataset.rayon === r.id ? [vieux.scrollLeft, vieux.scrollTop] : null, actif = document.activeElement && atelier.contains(document.activeElement) ? document.activeElement.dataset.cle : null;
    rayon = r.id; atelier.innerHTML = "";
    var fixe = choisi && o.fixe && o.fixe(choisi.id);
    atelier.appendChild(el("div", { class: "mz-tete" }, choisi ? [el("strong", { text: nomDe(choisi) }), sorte(choisi) === "tapis" ? null : el("button", { type: "button", text: "Tourner", "data-cle": "tourner", onclick: tourner }), fixe ? null : el("button", { type: "button", text: "Ranger", "data-cle": "ranger", onclick: ranger }), el("button", { type: "button", class: "mz-fin", text: "Valider", "data-cle": "ok", onclick: function () { choisir(null); } })]
      : [el("strong", { text: o.titreAtelier ? o.titreAtelier() : "Décorer" }), o.surBoutique ? el("button", { type: "button", class: "mz-achats", text: "Boutique", "data-cle": "boutique", onclick: function () { o.surBoutique(rayon); } }) : null, el("button", { type: "button", class: "mz-fin", text: "Terminer", "data-cle": "fin", onclick: fermerAtelier })]));
    atelier.appendChild(el("div", { class: "mz-rayons", role: "group", "aria-label": "Rayons" }, R.map(function (x) { return el("button", { type: "button", text: x.nom, class: x.neuf ? "neuf" : null, "data-cle": "r-" + x.id, "aria-pressed": String(x.id === r.id), onclick: function () { rayon = x.id; bruit("bulle"); majAtelier(); if (o.surRayon) o.surRayon(x.id); } }); })));
    var liste = el("div", { class: "mz-choses", "data-rayon": r.id }, r.choses.length ? r.choses.map(function (c) {
      var ici = P().objets.some(function (q) { return q.id === c.id; }) || c.fond && (P().mur === c.id || P().sol === c.id);
      var etat = c.verrou ? c.verrou : c.fond && ici ? "Posé" : c.reste > 0 ? (c.fond ? "À toi" : c.reste > 1 ? "À poser × " + c.reste : "À poser") : ici ? "Posé" : "Dans l'autre pièce";
      return el("button", { type: "button", class: "mz-chose" + (c.verrou ? " verrou" : c.reste > 0 ? " dispo" : "") + (ici ? " ici" : "") + (c.neuf ? " neuf" : ""), "data-cle": "c-" + c.id, "aria-label": c.nom + " : " + etat, onclick: function () { toucherChose(c, ici); } },
        [el("span", { class: "boite" }, [c.photo ? el("img", { class: "mz-fig", src: c.photo, alt: "", loading: "lazy", style: "image-rendering:auto;border-radius:4px" }) : vignette(cleDessin(c.id))]), el("b", { text: c.nom }), el("i", { text: etat })]);
    }) : [el("p", { class: "mz-vide", text: r.vide || "" })]);
    atelier.appendChild(liste);
    if (defile) { liste.scrollLeft = defile[0]; liste.scrollTop = defile[1]; }
    if (actif) { var b = [].filter.call(atelier.querySelectorAll("[data-cle]"), function (x) { return x.dataset.cle === actif; })[0]; if (b) b.focus({ preventScroll: true }); }
  }
  function toucherChose(c, ici) {
    if (c.verrou) { if (o.surVerrou) o.surVerrou(c); return; }
    if (c.reste > 0 || c.fond && ici) { poser(c.id, c.fond); return; }
    var q = P().objets.filter(function (x) { return x.id === c.id; })[0];
    if (q) choisir(q); else if (o.dire) o.dire("« " + c.nom + " » est déjà dans l'autre pièce.");
  }
  function poser(id, f) {
    if (f === "mur" || f === "sol") { P()[f] = id; bruit("pose"); changer(); majAtelier(); return true; }
    var ob = { id: id, x: 0, y: 0 }, d = D(ob), b = null, bs = 1e9, cx = NC / 2 - d.l / 2, cy = d.sorte === "mur" ? 1 - d.p / 2 : 3.2 - d.p / 2;
    for (var y = 0; y <= (d.sorte === "mur" ? RANGS_MUR : NR) - d.p; y++) for (var x = 0; x <= NC - d.l; x++) if (tientEn(ob, x, y)) { var s = Math.hypot(x - cx, (y - cy) * 1.2) - (support(ob, x, y) ? 50 : 0); if (d.sorte === "sol" && d.h > 24) s += y * 1.5; if (s < bs) { bs = s; b = [x, y]; } }
    if (!b) { if (o.dire) o.dire(d.sorte === "mur" ? "Il n'y a plus de place au mur : range quelque chose d'abord." : "Il n'y a plus de place ici : range quelque chose d'abord."); return false; }
    ob.x = b[0]; ob.y = b[1]; P().objets.push(ob); choisi = ob; bruit("pose"); degager(); changer(); majAtelier(); return true;
  }
  function choisir(ob) { choisi = ob; majAtelier(); }
  function ranger() { if (!choisi || o.fixe && o.fixe(choisi.id)) return; var k = P().objets.indexOf(choisi); if (k >= 0) P().objets.splice(k, 1); choisi = null; bruit("pose"); recaler(); changer(); majAtelier(); }
  function tourner() { if (!choisi) return; choisi.r = choisi.r ? 0 : 1; bruit("bulle"); changer(); }
  // sous un meuble rangé ou déplacé, ce qui était posé dessus reste à sa place, par terre ; s'il gêne, il retourne dans les rayons
  function recaler() { var l = P().objets; P().objets = l.filter(function (q) { return sorte(q) !== "petit" || tientEn(q, q.x, q.y); }); }
  function deplacer(ob, avec, x, y) {
    if (!tientEn(ob, x, y, avec)) return false;
    var dx = x - ob.x, dy = y - ob.y; ob.x = x; ob.y = y; avec.forEach(function (q) { q.x += dx; q.y += dy; }); return true;
  }
  function pousser(dx, dy) { if (!choisi) return; var a = dessus(choisi); if (deplacer(choisi, a, choisi.x + dx, choisi.y + dy)) { degager(); changer(); } else bruit("non"); }

  // ----- la souris, le doigt -----
  function point(e) { var b = toile.getBoundingClientRect(); return [(e.clientX - b.left) * LARGEUR / b.width, (e.clientY - b.top) * HAUTEUR / b.height]; }
  function toucheEn(px, py) {                                 // la chose sous le doigt : d'abord ses pixels, sinon sa place au sol
    var pr = porte(), objs = P().objets, rang = { tapis: 0, mur: 1, sol: 2, petit: 2 };
    var l = objs.map(function (ob, i) { var m = support(ob, ob.x, ob.y); return { ob: ob, z: rang[sorte(ob)] * 100 + (m ? m.y + D(m).p + .1 : ob.y + D(ob).p) + i / 1000 }; }).sort(function (a, b) { return b.z - a.z; });
    var q = l.filter(function (k) { var ob = k.ob, d = D(ob), p = posXY(ob), x = px - p[0], y = py - p[1]; if (x < -1 || y < -1 || x > d.l * CASE + 1 || y > d.p * CASE + d.h + 1) return false; if (ob.r) x = d.l * CASE - x; var im = image(cleDessin(ob.id)); return im.getContext("2d").getImageData(Math.max(0, Math.min(im.width - 1, Math.round(x + M))), Math.max(0, Math.min(im.height - 1, Math.round(y + M))), 1, 1).data[3] > 40; })[0];
    if (!q) { var cx = Math.floor((px - BORD) / CASE), cy = Math.floor((py - HAUT_MUR) / CASE); q = py >= HAUT_MUR ? l.filter(function (k) { return auSol(k.ob) && dans(k.ob, cx, cy); })[0] : l.filter(function (k) { return sorte(k.ob) === "mur" && dans(k.ob, cx, Math.floor((py - MUR_Y) / CASE)); })[0]; }
    if ((!q || sorte(q.ob) === "tapis") && pr && px >= BORD + pr.x * CASE && px < BORD + pr.x * CASE + 32 && py > 14 && py < HAUT_MUR) return "porte";
    return q ? q.ob : null;
  }
  toile.addEventListener("pointerdown", function (e) {
    if (!decore || e.button) return;
    var p = point(e), ob = toucheEn(p[0], p[1]);
    if (ob === "porte") { passer(porte().vers); return; }
    // un objet déjà choisi se prend même si l'on vise un peu à côté ; un tapis ne se prend que s'il est choisi ou qu'il n'y a rien d'autre
    if (choisi && ob !== choisi) { var q = posXY(choisi), d = D(choisi); if (p[0] > q[0] - 5 && p[0] < q[0] + d.l * CASE + 5 && p[1] > q[1] - 5 && p[1] < q[1] + d.p * CASE + d.h + 5 && (!ob || sorte(ob) === "tapis" || sorte(ob) === "mur" && sorte(choisi) !== "tapis")) ob = choisi; }
    if (!ob) { tient = null; if (choisi) deposer(p); return; }
    choisi = ob; e.preventDefault(); try { toile.setPointerCapture(e.pointerId); } catch (x) {}
    tient = { ob: ob, id: e.pointerId, avec: dessus(ob), x0: ob.x, y0: ob.y, p: p, bon: true, bouge: false }; tient.avec0 = tient.avec.map(function (k) { return [k.x, k.y]; });
    racine.classList.add("tient"); majAtelier();
  });
  // un toucher sur une place libre y amène l'objet choisi ; ailleurs, il le lâche
  function deposer(p) { var d = D(choisi), mur = sorte(choisi) === "mur", x = Math.round((p[0] - BORD) / CASE - d.l / 2), y = Math.round((p[1] - (mur ? MUR_Y : HAUT_MUR)) / CASE - d.p / 2); if (mur === (p[1] < HAUT_MUR) && deplacer(choisi, dessus(choisi), Math.max(0, Math.min(NC - d.l, x)), Math.max(0, Math.min((mur ? RANGS_MUR : NR) - d.p, y)))) { bruit("pose"); degager(); changer(); } else choisir(null); }
  toile.addEventListener("pointermove", function (e) {
    var p = point(e);
    if (!decore) { survol = e.pointerType === "mouse" && !fiche ? toucheEn(p[0], p[1]) : null; if (survol && survol !== "porte" && sorte(survol) === "tapis") survol = null; return; }
    if (!tient || e.pointerId !== tient.id) return;
    var dx = Math.round((p[0] - tient.p[0]) / CASE), dy = Math.round((p[1] - tient.p[1]) / CASE), d = D(tient.ob), H = d.sorte === "mur" ? RANGS_MUR : NR;
    if (Math.hypot(p[0] - tient.p[0], p[1] - tient.p[1]) > 4) tient.bouge = true;
    var x = Math.max(0, Math.min(NC - d.l, tient.x0 + dx)), y = Math.max(0, Math.min(H - d.p, tient.y0 + dy));
    tient.ob.x = x; tient.ob.y = y; tient.avec.forEach(function (k, i) { k.x = tient.avec0[i][0] + x - tient.x0; k.y = tient.avec0[i][1] + y - tient.y0; });
    tient.bon = tientEn(tient.ob, x, y, tient.avec);
  });
  function lacher(e) {
    if (!tient || e.pointerId !== tient.id) return;
    var t = tient; tient = null; racine.classList.remove("tient");
    if (!t.bon || e.type === "pointercancel") { t.ob.x = t.x0; t.ob.y = t.y0; t.avec.forEach(function (k, i) { k.x = t.avec0[i][0]; k.y = t.avec0[i][1]; }); if (!t.bon) bruit("non"); }
    else if (t.ob.x !== t.x0 || t.ob.y !== t.y0) { var l = P().objets, k = l.indexOf(t.ob); l.splice(k, 1); l.push(t.ob); recaler(); bruit("pose"); degager(); changer(); }
  }
  toile.addEventListener("pointerup", lacher); toile.addEventListener("pointercancel", lacher);
  toile.addEventListener("pointerleave", function () { survol = null; });
  toile.addEventListener("click", function (e) {
    if (decore || !vivant) return;
    if (fiche) { fermerFiche(); return; }
    var p = point(e), ob = toucheEn(p[0], p[1]), cx = Math.floor((p[0] - BORD) / CASE), cy = Math.floor((p[1] - HAUT_MUR) / CASE), c;
    if (ob === "porte") { c = route([[porte().x, 0], [porte().x + 1, 0]]); if (!c || c.length < 2 || CALME) { passer(porte().vers); return; } chemin = c.slice(1); arrivee = function () { moi.dir = 3; passer(porte().vers); }; return; }
    if (ob && sorte(ob) !== "tapis") { allerVoir(ob); return; }
    if (cx >= SORTIE[0] && cx <= SORTIE[1] && cy >= NR - 1 && p[1] > HAUT_MUR + NR * CASE - 9) { c = route([[SORTIE[0], NR - 1], [SORTIE[1], NR - 1]]); if (!c || CALME) { sortir(); return; } chemin = c.concat([[c[c.length - 1][0], NR + .3]]); arrivee = sortir; return; }
    if (!solide(cx, cy) && cy < NR) { c = route([[cx, cy]]); if (c) { chemin = c.length > 1 ? c.slice(1) : null; arrivee = null; } }
  });

  // ----- le clavier -----
  function surTouche(e) {
    if (!vivant || e.altKey || e.ctrlKey || e.metaKey || document.querySelector(".av-modal, .voile")) return;
    var c = e.target, bouton = c && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(c.tagName), k = CLES[e.key] || CLES[(e.key || "").toLowerCase()];
    if (c && /^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName)) return;
    if (e.key === "Escape") { if (fiche) fermerFiche(); else if (choisi) choisir(null); else if (decore) fermerAtelier(); else return; e.preventDefault(); return; }
    if (decore) {
      if (!choisi) return;
      if (/^Arrow/.test(e.key)) { e.preventDefault(); pousser(k === "d" ? 1 : k === "g" ? -1 : 0, k === "b" ? 1 : k === "h" ? -1 : 0); }
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); ranger(); }
      return;
    }
    if (fiche) return;
    if ((e.key === "Enter" || e.key === " ") && !bouton) { if (proche && !e.repeat) { e.preventDefault(); ouvrir(proche); } return; }
    if (k) { touches[k] = 1; survol = null; e.preventDefault(); if (bouton) c.blur(); }
  }
  function surRelache(e) { var k = CLES[e.key] || CLES[(e.key || "").toLowerCase()]; if (k) touches[k] = 0; }
  function surFlou() { touches = {}; }
  window.addEventListener("keydown", surTouche); window.addEventListener("keyup", surRelache); window.addEventListener("blur", surFlou); window.addEventListener("resize", redimensionner);
  function detruire() { vivant = false; window.removeEventListener("keydown", surTouche); window.removeEventListener("keyup", surRelache); window.removeEventListener("blur", surFlou); window.removeEventListener("resize", redimensionner); if (window.__maison === api) window.__maison = null; }

  function majNom() { toile.setAttribute("aria-label", P().nom + ", vue de haut. Flèches pour marcher, Entrée pour regarder un objet."); }
  (o.barre || []).forEach(function (b) { barre.appendChild(el("button", { type: "button", class: b.principal ? "principal" : null, text: b.texte, onclick: function () { this.blur(); b.action(); } })); });
  var api = {
    fiche: montrerFiche, fermerFiche: fermerFiche, decorer: ouvrirAtelier, rafraichir: majAtelier, detruire: detruire, passer: passer,
    // pour les essais automatiques
    etat: function () { return { piece: P().id, mur: P().mur, sol: P().sol, objets: P().objets.map(function (q) { return [q.id, q.x, q.y, q.r || 0, support(q, q.x, q.y) ? 1 : 0]; }), moi: [+moi.x.toFixed(2), +moi.y.toFixed(2), moi.dir], decore: decore, choisi: choisi && choisi.id, fiche: !!fiche, proche: proche && nomDe(proche), nuit: +nuit.toFixed(2), zoom: zoom / dpr }; },
    ecran: function (x, y, mur) { var b = toile.getBoundingClientRect(); return [b.left + (BORD + (x + .5) * CASE) * b.width / LARGEUR, b.top + ((mur ? MUR_Y : HAUT_MUR) + (y + .5) * CASE) * b.height / HAUTEUR]; }, solide: solide
  };
  window.__maison = api;
  majNom(); degager(); redimensionner(); requestAnimationFrame(boucle);
  return api;
}
window.MaisonMoteur = { creer: creer, vignette: vignette, etal: etal, comptoir: comptoir, styles: styles, DESSINS: DESSINS, MURS: Object.keys(MURS), SOLS: Object.keys(SOLS), COLONNES: NC, RANGEES: NR };
})();
