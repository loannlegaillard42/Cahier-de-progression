/* La ville de l'année : les bâtiments dessinés par le code (aucune image à charger), en plus de ceux de ville/batiments.png.
   Tous les dessins sont originaux. Même échelle, même trait et même lumière que ville/batiments.png : la lumière vient de gauche.

   AJOUTER UN BÂTIMENT : une ligne dans DESSINS, { l: largeur, h: hauteur, d: function (c, v) { … } }, en pixels, la porte au milieu
   du bas (l : 34 à 62, h : 40 à 64). Le contour et le grain se font tout seuls. Le nom de la ligne est le « type » à écrire dans
   cours.js : monument: { type: "usine", nom: "Une filature du Nord" }. Rien d'autre à faire : la ville le place où il faut.

     VilleBatiments.image(type, v)     // le dessin (un canvas), v : la variante de couleurs ; null si ce type n'est pas dessiné ici
     VilleBatiments.type(monument)     // le type d'un monument de cours.js : un palais jaune de Vienne n'est pas Chambord
     VilleBatiments.chantier(image, morceau, nom)   // le même bâtiment, derrière un échafaudage
     VilleBatiments.TYPES              // tous les noms */
(function () {
"use strict";
function teinte(c, f) {
  var n = parseInt(c.slice(1), 16);
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v = Math.round(f <= 1 ? v * f : 255 - (255 - v) / f); return (v < 16 ? "0" : "") + Math.min(255, v).toString(16); }).join("");
}
function hasard(x, y) { var h = Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
var VITRE = "#363C55", BOIS = "#7A4F30", OR = "#E0AE3C", ARDOISE = "#566A8C", TUILE = "#BD6046", ZINC = "#8793A3", PIERRE = "#D6C6A2", GRIS = "#98938A", VERT = "#4C8A45", EAU = "#4F8FD0", CREME = "#EADFC4";

// ---------- le crayon ----------
function crayon(x) {
  var c = {
    r: function (a, b, l, h, k) { if (l > 0 && h > 0) { x.fillStyle = k; x.fillRect(a, b, l, h); } },
    // un mur : clair à gauche, sombre à droite et sous le toit ; genre : "pierre", "brique" ou rien
    mur: function (a, b, l, h, k, genre) {
      c.r(a, b, l, h, k);
      var i, j;
      if (genre === "pierre") for (j = 3; j < h; j += 4) { c.r(a, b + j, l, 1, teinte(k, .9)); for (i = (j >> 2) % 2 ? 2 : 5; i < l; i += 7) c.r(a + i, b + j - 3, 1, 3, teinte(k, .92)); }
      if (genre === "brique") for (j = 1; j < h; j += 2) for (i = (j >> 1) % 2; i < l; i += 4) c.r(a + i, b + j, 3, 1, teinte(k, .9));
      c.r(a, b, 1, h, teinte(k, 1.3)); c.r(a + l - 2, b, 2, h, teinte(k, .8)); c.r(a, b, l, 1, teinte(k, .7));
    },
    // un toit vu de face : plus étroit en haut de « ret » de chaque côté
    toit: function (a, b, l, h, ret, k) {
      for (var j = 0; j < h; j++) {
        var m = Math.round(ret * (1 - j / Math.max(1, h - 1))), f = 1.2 - .32 * j / h;
        c.r(a + m, b + j, l - 2 * m, 1, teinte(k, j % 3 === 2 ? f * .86 : f));
        for (var i = m + (j % 3 === 1 ? 2 : 4); i < l - m; i += 4) if (j % 3 !== 2) c.r(a + i, b + j, 1, 1, teinte(k, f * .87));
        c.r(a + l - m - Math.max(2, Math.round(ret * .6)), b + j, Math.max(2, Math.round(ret * .6)), 1, teinte(k, f * .74));
      }
      c.r(a + ret, b, l - 2 * ret, 1, teinte(k, 1.45)); c.r(a, b + h - 1, l, 1, teinte(k, .6));
    },
    // un pignon : le triangle d'un mur ou d'un fronton
    pignon: function (cx, b, l, h, k, bord) {
      for (var j = 0; j < h; j++) { var w = Math.max(1, Math.round((j + 1) / h * l / 2)); c.r(cx - w, b + j, 2 * w, 1, k); if (bord) { c.r(cx - w, b + j, 2, 1, bord); c.r(cx + w - 2, b + j, 2, 1, teinte(bord, .78)); } }
    },
    fleche: function (cx, b, l, h, k) { for (var j = 0; j < h; j++) { var w = Math.max(1, Math.round((j + 1) / h * l)), g = cx - (w >> 1); c.r(g, b + j, w, 1, teinte(k, j % 4 === 3 ? .9 : 1.05)); c.r(g + Math.ceil(w * .6), b + j, w - Math.ceil(w * .6), 1, teinte(k, .72)); c.r(g, b + j, 1, 1, teinte(k, 1.35)); } },
    // une tour ronde : la lumière tourne autour
    ronde: function (a, b, l, h, k, joints) {
      for (var i = 0; i < l; i++) { var t = i / Math.max(1, l - 1); c.r(a + i, b, 1, h, teinte(k, t < .12 ? .95 : t < .42 ? 1.22 : t < .62 ? 1 : t < .84 ? .82 : .66)); }
      if (joints) for (var j = 4; j < h; j += 5) for (i = j % 2; i < l; i += 3) c.r(a + i, b + j, 2, 1, "rgba(30,20,30,.13)");
    },
    dome: function (cx, b, rx, ry, k, cotes) {
      for (var j = 0; j < ry; j++) {
        var w = Math.round(rx * Math.sqrt(1 - Math.pow((ry - j - .5) / ry, 2)));
        for (var i = -w; i < w; i++) { var t = (i + w) / Math.max(1, 2 * w), d = (t - .3) * .9 + (j / ry - .35) * .3; c.r(cx + i, b + j, 1, 1, teinte(k, d < -.1 ? 1.35 : d < .12 ? 1.15 : d < .35 ? .95 : d < .52 ? .8 : .66)); }
        if (cotes) [-.55, 0, .55].forEach(function (u) { c.r(cx + Math.round(u * w), b + j, 1, 1, cotes); });
      }
    },
    creneaux: function (a, b, l, k) { for (var i = 0; i < l; i += 4) { c.r(a + i, b, Math.min(3, l - i), 3, k); c.r(a + i, b, Math.min(3, l - i), 1, teinte(k, 1.3)); } c.r(a, b + 2, l, 1, teinte(k, .78)); },
    fen: function (a, b, l, h, cadre) { if (cadre) { c.r(a - 1, b - 1, l + 2, h + 2, cadre); c.r(a - 1, b + h + 1, l + 2, 1, teinte(cadre, .75)); } c.r(a, b, l, h, VITRE); if (l > 1) c.r(a, b, 1, Math.max(1, h - 2), "#66789A"); },
    rang: function (a, b, l, h, n, pas, cadre) { for (var i = 0; i < n; i++) c.fen(a + i * pas, b, l, h, cadre); },
    // une ouverture arrondie en haut
    arc: function (a, b, l, h, k, cadre) {
      var m = l > 6 ? 2 : 1;
      if (cadre) { c.r(a, b - 1, l, 1, cadre); c.r(a - 1, b + 1, l + 2, h - 1, cadre); if (m > 1) c.r(a + 1, b - 1, l - 2, 1, cadre); }
      c.r(a + m, b, l - 2 * m, 1, k); if (m > 1) c.r(a + 1, b + 1, l - 2, 1, k); c.r(a, b + m, l, h - m, k);
    },
    porte: function (cx, b, l, h, k, cadre) { var a = cx - (l >> 1); c.arc(a, b - h, l, h, k || BOIS, cadre); c.r(a + (l >> 1), b - h + 1, 1, h - 1, teinte(k || BOIS, .6)); c.r(a + (l >> 1) + 1, b - (h >> 1), 1, 1, OR); },
    drapeau: function (a, b, h, ks, l) { c.r(a, b, 1, h, "#5B4A3E"); var w = l || 2; ks.forEach(function (k, i) { c.r(a + 1 + i * w, b, w, 5, k); }); c.r(a + 1, b + 4, ks.length * w, 1, "rgba(20,20,40,.25)"); },
    eau: function (a, b, l, h) { c.r(a, b, l, h, EAU); c.r(a, b, l, 1, "#A9D3F2"); for (var j = 3; j < h; j += 4) for (var i = (j * 3) % 9; i < l - 3; i += 9) { c.r(a + i, b + j, 4, 1, "#7DB6E8"); c.r(a + i + 1, b + j + 1, 4, 1, "#3E78BC"); } },
    boule: function (cx, cy, rx, ry, k) {
      for (var j = -ry; j <= ry; j++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / ((ry + .5) * (ry + .5))))); for (var i = -w; i <= w; i++) { var d = i / rx * .5 + j / ry * .6 + (hasard(cx + i, cy + j) - .5) * .55; c.r(cx + i, cy + j, 1, 1, teinte(k, d < -.45 ? 1.4 : d < -.12 ? 1.18 : d < .3 ? .95 : d < .6 ? .76 : .6)); } }
    },
    statue: function (a, b) { c.r(a, b, 1, 1, "#F2EBDA"); c.r(a - (a % 2), b + 1, 2, 2, "#DDD3BC"); },
    x: x
  };
  return c;
}

// ---------- les bâtiments : un par type ----------
var DESSINS = {
  // le Parthénon, entier et peint, comme dans l'Antiquité
  temple: { l: 60, h: 45, d: function (c) {
    var M = "#EFE6D2", i;
    c.r(3, 17, 54, 21, "#6B4A44"); c.r(3, 17, 54, 3, "#4A3338"); c.r(8, 20, 44, 17, "#A5614C"); c.arc(26, 22, 8, 16, "#5A3524", OR);
    for (i = 0; i < 8; i++) { var a = 3 + Math.round(i * 7.15); c.ronde(a, 18, 4, 19, M); c.r(a + 1, 20, 1, 16, "#D2C7B0"); c.r(a - 1, 17, 6, 2, M); c.r(a - 1, 18, 6, 1, "#CDC1A8"); }
    c.r(1, 11, 58, 6, M); c.r(1, 16, 58, 1, "#C2B596"); c.r(1, 11, 58, 1, "#FFF9EA");
    for (i = 0; i < 14; i++) { c.r(2 + i * 4, 12, 2, 3, "#3F72B4"); c.r(4 + i * 4, 12, 2, 3, i % 2 ? "#C9503F" : "#BC4838"); }
    c.pignon(30, 1, 58, 10, "#3F72B4", M);
    [[17, 9, 2], [22, 7, 3], [27, 5, 5], [31, 4, 6], [35, 6, 4], [40, 8, 2]].forEach(function (p) { c.r(p[0], p[1], 2, p[2] - 1, "#FFF7E4"); c.r(p[0] + 1, p[1] + 1, 1, p[2] - 1, "#D8C9A8"); });
    c.r(29, 0, 2, 2, OR); c.r(1, 8, 2, 3, OR); c.r(57, 8, 2, 3, OR);
    c.r(2, 37, 56, 2, "#F6EEDC"); c.r(1, 39, 58, 3, "#E2D7BF"); c.r(0, 42, 60, 3, "#CFC2A6"); c.r(1, 39, 58, 1, "#FBF5E6"); c.r(0, 42, 60, 1, "#EFE5CF"); c.r(25, 39, 10, 6, "#F1E7D0"); c.r(25, 41, 10, 1, "#C9BB9C"); c.r(25, 43, 10, 1, "#C9BB9C");
  } },
  // une galère de Venise : longue et basse, une voile latine, une rangée de rames
  galere: { l: 62, h: 56, d: function (c) {
    var i, j; c.eau(1, 40, 60, 16);
    c.r(30, 4, 2, 34, BOIS); c.r(30, 4, 1, 34, "#9B6A42");
    for (j = 0; j < 27; j++) { var g = Math.round(29 - j * .92), d = Math.round(33 + j * .5); for (i = g; i < d; i++) c.r(i, 6 + j, 1, 1, Math.floor((i - g) / Math.max(4, (d - g) / 5)) % 2 ? (i > 34 ? "#A8322F" : "#C8443C") : (i > 34 ? "#D8CCAE" : "#F6EFDC")); }
    for (i = 0; i < 38; i++) c.r(6 + i, 33 - Math.round(i * .82), 2, 1, "#6A4529");
    c.r(31, 0, 1, 5, BOIS); c.r(32, 0, 8, 5, "#B8322F"); c.r(34, 1, 3, 3, OR); c.r(40, 0, 2, 1, OR); c.r(40, 4, 2, 1, OR);
    for (j = 0; j < 9; j++) c.r(4 + Math.round(j * j * .16), 33 + j, 54 - Math.round(j * j * .2) - (j < 2 ? 0 : 1), 1, j === 2 ? OR : j < 2 ? "#8F2E2C" : j < 5 ? "#8A5A36" : j < 7 ? "#754A2C" : "#5E3A24");
    c.r(0, 34, 6, 1, "#8A5A36"); c.r(0, 33, 3, 1, OR);
    for (i = 0; i < 11; i++) if (i < 5 || i > 6) for (j = 0; j < 9; j++) c.r(10 + i * 4 - Math.round(j * .55), 37 + j, 1, 1, j > 6 ? "#F2E7CC" : "#C99A62");
    c.r(47, 25, 12, 8, "#8A5A36"); c.r(48, 27, 2, 4, OR); c.r(52, 27, 2, 4, OR); c.r(56, 27, 2, 4, OR); c.dome(53, 19, 8, 6, "#C8443C"); c.r(45, 25, 16, 1, OR);
    c.r(26, 42, 10, 14, "#A9764A"); for (j = 43; j < 56; j += 3) c.r(26, j, 10, 1, "#7E5432"); c.r(26, 42, 1, 14, "#C8935E"); c.r(35, 42, 1, 14, "#7E5432"); c.r(27, 37, 8, 5, "#5E3A24"); c.r(28, 37, 6, 4, "#3A2418");
  } },
  // la tour du temps : un étage par grande période, l'Antiquité en bas ; les couleurs sont celles de la carte de l'année
  horloge: { l: 38, h: 68, sans: [1, 3, 29, 45, 58, 60], d: function (c) {
    var i;
    c.r(2, 53, 34, 13, "#7A5648"); for (i = 0; i < 6; i++) if (i !== 2 && i !== 3) c.ronde([3, 9, 0, 0, 25, 31][i], 54, 4, 11, "#F0E7D3"); c.porte(19, 66, 8, 11, BOIS, "#F0E7D3"); c.r(1, 50, 36, 4, "#E9B84A"); c.r(1, 50, 36, 1, "#FBE08E"); c.r(1, 53, 36, 1, "#B07F22"); c.r(0, 65, 38, 3, "#D8CBAE"); c.r(0, 65, 38, 1, "#F3EAD6");
    c.mur(4, 38, 30, 12, "#9A968C", "pierre"); c.r(3, 35, 32, 3, "#5EA05A"); c.r(3, 35, 32, 1, "#93C98B"); c.creneaux(3, 33, 32, "#A8A498"); [8, 17, 26].forEach(function (a) { c.arc(a, 41, 4, 7, VITRE, "#C9C4B6"); c.r(a + 1, 40, 2, 1, "#C9C4B6"); });
    c.mur(6, 24, 26, 10, "#B8634A", "brique"); [6, 14, 22, 30].forEach(function (a) { c.r(a, 24, 2, 10, "#E6DCC0"); }); [9, 17, 25].forEach(function (a) { c.fen(a + 1, 26, 3, 6, "#E6DCC0"); }); c.r(5, 21, 28, 3, "#4C7FC4"); c.r(5, 21, 28, 1, "#94B8E6"); c.r(5, 23, 28, 1, "#2F5690");
    c.r(8, 6, 22, 15, "#5F7F96"); for (i = 0; i < 6; i++) c.r(9 + i * 4, 7, 3, 14, i < 3 ? "#8FC0D6" : "#6FA3BC"); c.r(8, 6, 1, 15, "#C9D6DE"); c.r(29, 6, 1, 15, "#3F566A"); c.r(7, 4, 24, 2, "#D2526B"); c.r(7, 4, 24, 1, "#F08EA0");
    c.dome(19, 6, 7, 7, "#F8F3E4"); for (i = 0; i < 7; i++) { var w = Math.round(7 * Math.sqrt(1 - i * i / 49)); c.r(19 - w, 13 + i, 2 * w, 1, i > 4 ? "#D8CFB8" : "#F8F3E4"); } c.r(18, 7, 2, 1, "#8A2630"); c.r(18, 18, 2, 1, "#8A2630"); c.r(13, 12, 1, 2, "#8A2630"); c.r(24, 12, 1, 2, "#8A2630"); c.r(19, 9, 1, 5, "#2A2436"); c.r(19, 13, 4, 1, "#2A2436");
    c.r(18, 0, 1, 4, "#5B6470"); c.r(17, 1, 3, 1, "#5B6470"); c.r(18, 0, 1, 1, "#F05A5A");
  } },
  // Versailles, la cour : briques, pierre, ardoise et or ; la grille devant
  versailles: { l: 62, h: 48, d: function (c) {
    var B = "#BE6B50", P = "#EFE4C8", i;
    c.toit(12, 9, 38, 8, 3, ARDOISE); c.mur(12, 17, 38, 26, P); for (i = 0; i < 6; i++) if (i < 2 || i > 3) { c.r(14 + i * 6, 19, 5, 11, B); c.fen(15 + i * 6, 20, 3, 8, P); c.fen(15 + i * 6, 33, 3, 8, P); }
    c.r(24, 12, 14, 31, P); c.r(24, 12, 1, 31, "#FFF9E6"); c.r(37, 12, 1, 31, "#C5B792"); [26, 30, 34].forEach(function (a) { c.arc(a, 20, 3, 9, VITRE, "#D9CCA8"); }); c.r(23, 30, 16, 2, OR); c.r(23, 31, 16, 1, "#A67A22"); c.porte(31, 43, 8, 10, "#5D3B27", "#D9CCA8");
    c.r(26, 6, 10, 6, P); c.pignon(31, 2, 12, 5, P, OR); c.r(29, 7, 4, 4, "#FBF6E6"); c.r(31, 8, 1, 2, "#2A2436"); c.r(31, 9, 2, 1, "#2A2436"); c.r(30, 0, 2, 3, OR); c.statue(25, 9); c.statue(36, 9);
    for (i = 0; i < 9; i++) c.r(14 + i * 4, 9, 2, 1, OR); c.r(12, 17, 38, 1, OR);
    [[0, 0], [46, 1]].forEach(function (p) { var a = p[0]; c.toit(a, 13, 16, 9, 3, ARDOISE); c.r(a + 3, 13, 10, 1, OR); c.r(a + 4, 16, 3, 4, P); c.r(a + 9, 16, 3, 4, P); c.r(a + 5, 17, 1, 3, VITRE); c.r(a + 10, 17, 1, 3, VITRE); c.mur(a, 22, 16, 23, B, "brique"); [0, 7, 14].forEach(function (d) { c.r(a + d, 23, 2, 22, P); }); c.r(a, 33, 16, 1, P); [3, 10].forEach(function (d) { c.fen(a + d, 25, 3, 6, P); c.fen(a + d, 36, 3, 7, P); }); c.r(a, 22, 16, 1, OR); });
    c.r(16, 45, 30, 3, "#D8CBA8"); c.r(16, 45, 30, 1, "#F1E8D0");
    for (i = 0; i < 10; i++) if (i < 3 || i > 6) c.r(17 + i * 3, 41, 1, 7, OR); c.r(17, 43, 9, 1, OR); c.r(36, 43, 9, 1, OR); c.r(24, 39, 2, 9, "#C99327"); c.r(36, 39, 2, 9, "#C99327"); c.r(24, 38, 2, 1, "#FFE79A"); c.r(36, 38, 2, 1, "#FFE79A");
  } },
  // Westminster : la tour de l'horloge, telle que les élèves la connaissent
  parlement: { l: 62, h: 66, d: function (c) {
    var P = "#CDAA70", F = "#E9CF9C", i, j;
    c.toit(10, 32, 40, 6, 2, "#5D6B73"); c.mur(10, 38, 40, 27, P); c.r(10, 38, 40, 1, F); for (i = 0; i < 9; i++) { c.r(11 + i * 4 + (i > 4 ? 1 : 0), 34, 1, 5, F); c.r(11 + i * 4 + (i > 4 ? 1 : 0), 33, 1, 1, OR); }
    for (j = 0; j < 2; j++) for (i = 0; i < 9; i++) c.arc(12 + i * 4, 41 + j * 11, 2, 8, VITRE); c.r(10, 50, 40, 2, F); c.r(10, 61, 40, 1, F); c.r(25, 38, 12, 27, F); c.pignon(31, 32, 12, 7, F, P); c.arc(27, 41, 8, 9, "#4A5478", P); c.r(30, 42, 1, 8, P); c.r(33, 42, 1, 8, P); c.porte(31, 65, 8, 12, "#5D3B27", P);
    c.mur(0, 27, 13, 38, P); c.creneaux(0, 25, 13, F); [0, 11].forEach(function (a) { c.r(a, 22, 2, 43, F); c.r(a, 21, 2, 1, OR); }); [30, 42, 54].forEach(function (b) { c.arc(3, b, 3, 8, VITRE, F); c.arc(8, b, 3, 8, VITRE, F); }); c.drapeau(6, 14, 11, ["#2B3F86", "#C8443C", "#2B3F86"], 2); c.r(7, 16, 6, 1, "#F4EFE4");
    c.mur(48, 20, 13, 45, P); [48, 53, 59].forEach(function (a) { c.r(a, 20, 2, 45, F); }); for (j = 0; j < 4; j++) { c.r(51, 34 + j * 8, 2, 5, VITRE); c.r(56, 34 + j * 8, 2, 5, VITRE); } c.r(47, 17, 15, 3, F); c.r(47, 31, 15, 2, F); c.r(47, 19, 15, 1, OR);
    c.r(50, 21, 9, 9, "#3B4256"); c.r(51, 21, 7, 9, "#FBF6E6"); c.r(50, 22, 9, 7, "#FBF6E6"); c.r(54, 22, 1, 4, "#2A2436"); c.r(54, 25, 3, 1, "#2A2436"); c.r(51, 22, 1, 1, OR); c.r(57, 22, 1, 1, OR); c.r(51, 28, 1, 1, OR); c.r(57, 28, 1, 1, OR);
    c.toit(48, 11, 13, 6, 2, "#5F7A6A"); c.r(51, 7, 7, 4, F); [52, 54, 56].forEach(function (a) { c.r(a, 8, 1, 3, VITRE); }); c.fleche(54, 0, 7, 7, "#5F7A6A"); c.r(54, 0, 1, 2, OR);
  } },
  // la forêt amazonienne : une grande maison commune au toit de palmes, sous les arbres géants, au bord du fleuve
  foret: { l: 62, h: 62, d: function (c) {
    var i, j; [[8, 25, 9, 8, "#2F6E3C"], [52, 24, 10, 9, "#2C6839"], [20, 18, 11, 9, "#38803F"], [43, 14, 12, 9, "#3A8542"], [31, 10, 11, 9, "#4A9A4A"], [13, 34, 10, 8, "#3F8B44"], [50, 34, 10, 9, "#378041"]].forEach(function (p) { c.boule(p[0], p[1], p[2], p[3], p[4]); });
    [[30, 16, 3], [44, 20, 2], [19, 24, 2]].forEach(function (p) { c.r(p[0], p[1], p[2], 30, "#6F5138"); c.r(p[0], p[1], 1, 30, "#8E6B4A"); }); c.boule(31, 11, 12, 7, "#4A9A4A"); c.boule(44, 17, 10, 6, "#3F8C45"); c.boule(18, 21, 9, 6, "#3C8743");
    for (i = 0; i < 5; i++) c.r(11 + i * 9, 23 + (i * 7) % 5, 1, 9 + (i * 5) % 6, "#2A5C34");
    c.eau(0, 46, 62, 12); c.r(0, 45, 14, 3, "#4C8A45"); c.r(50, 45, 12, 3, "#4C8A45"); for (i = 0; i < 6; i++) { c.r([1, 4, 8, 53, 57, 60][i], 41 + i % 2, 1, 6, "#6DB35A"); c.r([2, 5, 9, 54, 58, 59][i], 43, 1, 4, "#3C8743"); }
    c.r(13, 47, 36, 15, "#A98B5C"); c.r(13, 47, 36, 1, "#CBAE7C"); c.r(17, 41, 28, 15, "#8A6238"); for (i = 0; i < 9; i++) c.r(18 + i * 3, 41, 1, 15, "#6D4A28"); c.arc(27, 45, 8, 12, "#2E1E16", "#B98F56");
    for (j = 0; j < 17; j++) { var w = Math.round(4 + j * .92); c.r(31 - w, 27 + j, 2 * w, 1, teinte("#C29A56", 1.2 - j * .025 - (j % 4 === 3 ? .16 : 0))); for (i = -w + (j % 2); i < w; i += 3) c.r(31 + i, 27 + j, 1, 1, "#9A7438"); c.r(31 + Math.round(w * .55), 27 + j, Math.round(w * .45), 1, "rgba(70,40,20,.28)"); } c.r(26, 26, 10, 1, "#E3C384");
    for (i = 0; i < 16; i++) c.r(15 + i * 2, 44, 1, 1 + i % 2, "#8A6530");
    c.r(2, 52, 9, 2, "#6D4A28"); c.r(1, 51, 2, 1, "#8A6238"); c.r(10, 51, 2, 1, "#8A6238"); c.r(47, 9, 3, 2, "#D8433A"); c.r(50, 9, 1, 1, OR); c.r(46, 11, 2, 2, "#3C76C4"); c.r(24, 5, 2, 2, "#D8433A"); c.r(23, 6, 1, 2, "#3C76C4");
  } },
  // les milieux de France : la montagne, les pins, le phare et la plage
  littoral: { l: 62, h: 62, d: function (c) {
    var i, j; function mont(cx, b, l, h) { for (var j = 0; j < h; j++) { var w = Math.max(1, Math.round((j + 1) / h * l / 2)), n = j < h * .34 + (j % 3); c.r(cx - w, b + j, w, 1, n ? "#F6F8FB" : "#8E9BB4"); c.r(cx, b + j, w, 1, n ? "#C9D5E6" : "#6C7A98"); } }
    mont(14, 14, 34, 32); mont(47, 9, 40, 37); [[4, 40, 7, 6], [13, 43, 8, 6], [57, 42, 6, 6]].forEach(function (p) { c.boule(p[0], p[1], p[2], p[3], "#6FA64E"); });
    [[4, 27], [10, 31], [16, 28], [51, 29], [57, 26]].forEach(function (p) { c.fleche(p[0] + 1, p[1], 7, 13, "#3C7346"); c.r(p[0] + 1, p[1] + 13, 1, 3, BOIS); });
    c.r(1, 45, 60, 15, "#E8D49C"); c.r(1, 45, 60, 1, "#F6E8BE"); c.eau(38, 47, 24, 13); c.r(36, 47, 3, 13, "#F4F0E2"); c.r(35, 50, 2, 4, "#F4F0E2"); c.eau(1, 52, 15, 8); c.r(15, 52, 2, 8, "#F4F0E2");
    c.r(50, 51, 6, 2, "#B8433A"); c.r(52, 45, 1, 6, BOIS); c.r(53, 46, 3, 4, "#F6EFDC"); c.r(5, 48, 5, 1, "#C8443C"); c.r(7, 48, 1, 4, "#EADFC4"); c.r(4, 49, 7, 1, "#E9B84A");
    c.boule(31, 57, 13, 4, "#9A948C"); for (j = 0; j < 34; j++) { var w = Math.round(5 + j * .1); c.ronde(31 - w, 23 + j, 2 * w, 1, Math.floor(j / 7) % 2 ? "#F6F1E4" : "#CC4A40"); } c.porte(31, 59, 6, 10, "#5D3B27", "#D9CCA8"); c.r(30, 34, 2, 3, VITRE); c.r(30, 43, 2, 3, VITRE);
    c.r(24, 21, 14, 2, "#3B4256"); c.r(26, 14, 10, 7, "#3B4256"); c.r(27, 15, 8, 5, "#FFE588"); c.r(30, 15, 1, 5, "#FFF8D8"); c.r(33, 14, 1, 7, "#3B4256"); c.dome(31, 9, 6, 5, "#CC4A40"); c.r(30, 7, 2, 2, "#3B4256");
  } },
  // la Bastille : huit tours, quatre devant et quatre derrière
  bastille: { l: 62, h: 54, d: function (c) {
    var G = "#A29D94", i; [3, 18, 33, 48].forEach(function (a) { c.ronde(a, 5, 11, 20, "#827E78"); c.creneaux(a, 3, 11, "#8F8B84"); }); c.mur(5, 10, 52, 20, "#7A766F", "pierre"); c.creneaux(5, 8, 52, "#8F8B84");
    c.mur(4, 18, 54, 34, "#8F8A82", "pierre"); c.creneaux(4, 16, 54, G);
    [0, 16, 34, 50].forEach(function (a, k) { c.ronde(a, 14, 12, 39, G, true); c.creneaux(a, 11, 12, "#B5B0A6"); c.r(a, 14, 12, 1, "#6E6A66"); c.r(a + 1, 15, 10, 1, "#C6C1B6"); [21, 31, 41].forEach(function (b) { c.r(a + 5 - (k > 1 ? 1 : 0), b, 2, 4, "#2B2833"); }); });
    c.r(28, 22, 6, 6, "#7E7A73"); c.fen(30, 24, 2, 4); c.arc(27, 35, 8, 18, "#2B2230", "#C6BFAF"); c.r(28, 42, 6, 11, "#8A5A36"); for (i = 0; i < 3; i++) c.r(28, 44 + i * 3, 6, 1, "#5E3A24"); c.r(27, 36, 1, 8, "#5B5660"); c.r(34, 36, 1, 8, "#5B5660");
    c.drapeau(31, 1, 15, ["#F6F0E0"], 7); c.r(34, 2, 1, 1, OR); c.r(36, 3, 1, 1, OR);
  } },
  // un palais de Vienne : façade jaune, volets verts, double escalier
  palaisvienne: { l: 62, h: 50, d: function (c) {
    var J = "#E8BC58", W = "#F6EEDC", i, j;
    c.toit(2, 8, 58, 9, 3, "#8A6B5C"); [8, 16, 42, 50].forEach(function (a) { c.r(a, 10, 4, 5, W); c.r(a + 1, 11, 2, 3, VITRE); }); c.mur(1, 17, 60, 31, J); c.r(0, 16, 62, 2, W); c.r(1, 32, 60, 1, W); c.r(1, 47, 60, 1, "#B99240");
    for (i = 0; i < 10; i++) { var a = 3 + i * 6; if (i === 4 || i === 5) continue; if (i > 5) a -= 1; for (j = 0; j < 2; j++) { c.fen(a + 1, 20 + j * 15, 2, 8, W); c.r(a - 1, 20 + j * 15, 1, 8, "#4F7A58"); c.r(a + 4, 20 + j * 15, 1, 8, "#4F7A58"); } }
    c.r(23, 11, 16, 37, teinte(J, 1.15)); [23, 28, 33, 37].forEach(function (x) { c.r(x, 11, 2, 37, W); }); c.r(22, 9, 18, 2, W); c.r(22, 10, 18, 1, "#D2C6A8"); [22, 27, 31, 35, 39].forEach(function (x) { c.statue(x, 6); }); c.fen(26, 13, 1, 3); c.fen(30, 13, 3, 3); c.fen(35, 13, 1, 3); [25, 30, 35].forEach(function (x) { c.arc(x, 19, x === 30 ? 3 : 2, 9, VITRE); }); c.r(21, 30, 20, 2, W); for (i = 0; i < 10; i++) c.r(22 + i * 2, 32, 1, 2, W); c.porte(31, 48, 8, 11, "#5D3B27", W);
    for (j = 0; j < 12; j++) { c.r(20 - j, 34 + j, 5, 1, W); c.r(37 + j, 34 + j, 5, 1, W); c.r(20 - j, 35 + j, 5, 1, "#CFC2A2"); c.r(37 + j, 35 + j, 5, 1, "#CFC2A2"); } c.r(3, 47, 18, 3, "#D8CCAE"); c.r(41, 47, 18, 3, "#D8CCAE"); c.r(3, 47, 18, 1, W); c.r(41, 47, 18, 1, W);
    c.r(31, 0, 1, 7, BOIS); c.r(32, 0, 7, 2, "#2A2436"); c.r(32, 2, 7, 2, "#F2C53D");
  } },
  // l'Hôtel de Ville de Paris : l'horloge, les hauts toits d'ardoise, le drapeau tricolore
  hoteldeville: { l: 62, h: 60, d: function (c) {
    var P = "#E8D9B4", F = "#F8EFD8", i, j;
    c.toit(12, 19, 38, 10, 3, ARDOISE); [16, 22, 37, 43].forEach(function (a) { c.r(a, 22, 4, 6, F); c.r(a + 1, 23, 2, 4, VITRE); }); c.mur(12, 29, 38, 29, P); c.r(12, 29, 38, 1, F); c.r(12, 43, 38, 2, F); for (i = 0; i < 6; i++) if (i < 2 || i > 3) { var a = 14 + i * 6; c.arc(a, 32, 3, 10, VITRE, F); c.arc(a, 47, 3, 10, VITRE, F); c.r(a + 4, 33, 1, 4, "#B7A67E"); }
    [0, 46].forEach(function (a) { c.toit(a, 11, 16, 15, 4, ARDOISE); c.r(a + 4, 10, 8, 1, OR); c.r(a + 6, 17, 4, 7, F); c.r(a + 7, 18, 2, 5, VITRE); c.mur(a, 26, 16, 32, P); c.r(a, 26, 16, 1, F); c.r(a, 41, 16, 2, F); [0, 7, 14].forEach(function (d) { c.r(a + d, 27, 2, 31, F); }); [3, 10].forEach(function (d) { c.arc(a + d, 30, 3, 9, VITRE); c.arc(a + d, 46, 3, 11, VITRE); }); });
    c.r(23, 14, 16, 44, F); c.r(23, 14, 1, 44, "#FFFBEE"); c.r(38, 14, 1, 44, "#C5B58E"); c.r(22, 14, 18, 1, P); c.pignon(31, 9, 14, 5, F, P); c.r(27, 16, 8, 8, "#C9B680"); c.r(28, 16, 6, 8, "#FFFDF4"); c.r(27, 17, 8, 6, "#FFFDF4"); c.r(31, 17, 1, 3, "#2A2436"); c.r(31, 20, 2, 1, "#2A2436"); [25, 30, 35].forEach(function (a) { c.arc(a, 29, 3, 11, VITRE, "#C9B680"); }); c.r(22, 42, 18, 2, "#B7A67E"); c.r(24, 45, 14, 13, P); c.porte(31, 58, 8, 11, "#5D3B27", F); c.arc(24, 48, 2, 9, VITRE); c.arc(36, 48, 2, 9, VITRE);
    c.r(28, 5, 6, 4, F); c.r(30, 5, 2, 4, VITRE); c.dome(31, 1, 4, 4, ARDOISE); c.drapeau(31, 0, 3, ["#2B4FA0", "#F6F2E8", "#D0403A"], 3); c.drapeau(7, 3, 8, ["#2B4FA0", "#F6F2E8", "#D0403A"], 2); c.drapeau(53, 3, 8, ["#2B4FA0", "#F6F2E8", "#D0403A"], 2);
    c.r(0, 57, 62, 3, "#CDBE98"); c.r(0, 57, 62, 1, F); c.r(26, 57, 10, 3, F); c.r(26, 59, 10, 1, "#B7A67E");
  } },
  // Manhattan : une tour à gradins, une tour de verre, des immeubles de brique et leur réservoir, un taxi
  metropole: { l: 62, h: 70, d: function (c) {
    var i, j; function grille(a, b, n, m, px, py, k, k2) { for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) c.r(a + i * px, b + j * py, px - 1, py - 1, hasard(a + i, b + j) > .84 ? "#FFE08A" : i < n * .6 ? k : k2 || teinte(k, .8)); }
    c.mur(42, 13, 14, 55, "#4E7F99"); grille(43, 15, 6, 13, 2, 4, "#8CC4DB", "#6BA2BC"); c.pignon(49, 7, 14, 7, "#7FB8D0", "#BFE0EC"); c.r(49, 2, 1, 6, "#C9D2D8");
    c.mur(17, 30, 22, 38, "#C9B790"); c.mur(20, 18, 16, 14, "#D2C19A"); c.mur(23, 11, 10, 9, "#D9CAA6"); [17, 20, 23].forEach(function (a, k) { c.r(a, [30, 18, 11][k], [22, 16, 10][k], 1, "#F4E9CC"); }); grille(19, 33, 6, 8, 3, 4, VITRE); grille(22, 20, 4, 3, 3, 4, VITRE); grille(25, 13, 2, 2, 3, 3, VITRE); c.r(26, 6, 4, 5, "#AEB8C0"); c.r(27, 3, 2, 3, "#C9D2D8"); c.r(28, 0, 1, 3, "#E6ECF0");
    c.mur(0, 34, 19, 34, "#A9563F", "brique"); c.r(0, 33, 19, 2, "#C98A70"); for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) c.fen(2 + i * 4, 37 + j * 6, 2, 3); c.r(1, 40, 16, 1, "#3B3440"); c.r(1, 52, 16, 1, "#3B3440"); for (j = 0; j < 11; j++) c.r(4 + j, 41 + j, 1, 1, "#3B3440"); c.r(4, 27, 8, 5, "#8A5A36"); c.fleche(8, 23, 9, 4, "#6E4529"); c.r(5, 32, 1, 2, "#3B3440"); c.r(10, 32, 1, 2, "#3B3440"); c.r(4, 29, 8, 1, "#5E3A24");
    c.mur(47, 38, 15, 30, "#8C6A5C", "brique"); c.r(47, 37, 15, 2, "#B99686"); for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) c.fen(50 + i * 4, 41 + j * 6, 2, 3); c.r(56, 33, 4, 4, "#8793A3");
    c.r(25, 56, 12, 12, "#EAD9AE"); c.porte(31, 68, 8, 10, "#5D4A3A", "#B98F3C"); c.r(24, 55, 14, 2, "#B8322F"); c.r(0, 68, 62, 2, "#8A8E96"); c.r(0, 68, 62, 1, "#B9BDC4");
    c.r(43, 64, 13, 4, "#F2B92E"); c.r(46, 61, 7, 3, "#F2B92E"); c.r(47, 62, 2, 2, "#8CC4DB"); c.r(50, 62, 2, 2, "#8CC4DB"); c.r(48, 60, 3, 1, "#FBF6E6"); c.r(45, 67, 3, 2, "#2A2436"); c.r(52, 67, 3, 2, "#2A2436"); c.r(43, 65, 13, 1, "#2A2436");
  } },
  // La Défense : la grande arche blanche entre les tours de verre
  ladefense: { l: 62, h: 66, d: function (c) {
    var i, j; function tour(a, b, l, h, k, n) { c.r(a, b, l, h, teinte(k, .6)); for (var i = 0; i < l - 1; i += 3) for (var j = 1; j < h; j += 3) c.r(a + i + 1, b + j, 2, 2, teinte(k, (i < l * .55 ? 1.15 : .88) * (hasard(a + i, j) > .8 ? 1.2 : 1))); c.r(a, b, 1, h, teinte(k, 1.5)); c.r(a, b, l, 1, teinte(k, 1.6)); }
    tour(2, 15, 13, 49, "#6FA9C4"); tour(47, 8, 13, 56, "#5F87A8"); tour(17, 5, 10, 40, "#8492A6"); tour(34, 12, 12, 34, "#7FB0A8"); c.r(47, 8, 13, 4, "#46637E"); c.r(20, 1, 1, 4, "#C9D2D8"); c.r(5, 12, 7, 3, "#8492A6");
    c.r(11, 27, 40, 38, "#F2F0EA"); c.r(11, 27, 40, 1, "#FFFFFF"); c.r(49, 28, 2, 37, "#C5C7CC"); c.r(17, 35, 28, 30, "#9FC6DE"); c.r(17, 35, 28, 8, "#B9D8EA"); c.r(17, 35, 2, 30, "#CFD2D8"); c.r(43, 35, 2, 30, "#A9AEB8"); c.r(17, 34, 28, 1, "#B9BCC4");
    for (i = 0; i < 12; i++) c.r(13 + i * 3, 30, 2, 2, "#A8B4C2"); for (j = 0; j < 8; j++) { c.r(13, 36 + j * 3, 2, 2, "#A8B4C2"); c.r(47, 36 + j * 3, 2, 2, "#8E9AAA"); }
    c.r(22, 48, 18, 2, "#F8F6F0"); c.r(24, 46, 14, 2, "#E4E2DC"); c.r(23, 50, 1, 8, "#8793A3"); c.r(38, 50, 1, 8, "#8793A3"); for (j = 0; j < 5; j++) c.r(19 - (j >> 1), 60 + j, 24 + (j >> 1) * 2, 1, j % 2 ? "#D2CFC6" : "#F2EFE6"); c.arc(27, 52, 8, 9, "#46637E", "#F8F6F0"); c.r(31, 53, 1, 8, "#F8F6F0");
    c.r(0, 64, 62, 2, "#C2BEB4"); c.r(0, 64, 62, 1, "#E2DED4"); c.boule(5, 61, 3, 3, VERT); c.boule(57, 61, 3, 3, VERT);
  } },
  // une usine du XIXe siècle : brique, toits en dents de scie, cheminées ; variante 1 : une usine d'armement, ses obus devant la porte
  usine: { l: 62, h: 60, d: function (c, v) {
    var B = v ? "#8E8A86" : "#B25E45", i; [[7, 4, 7], [48, 0, 7]].forEach(function (p) { c.ronde(p[0], p[1], p[2], 40, "#B8664C"); c.r(p[0] - 1, p[1], p[2] + 2, 3, "#D08A6C"); c.r(p[0], p[1] + 8, p[2], 1, "#E8D2B0"); c.r(p[0] + 1, p[1], p[2] - 2, 1, "#2A2230"); });
    for (i = 0; i < 4; i++) { var a = 1 + i * 15; for (var j = 0; j < 12; j++) { c.r(a, 24 + j, Math.round((j + 1) * 1.25), 1, j < 1 ? "#E8D2B0" : "#6D7686"); c.r(a, 24 + j, 3, 1, "#9CC6D8"); } c.r(a, 24, 1, 12, "#E8D2B0"); }
    c.mur(0, 36, 62, 23, B, "brique"); c.r(0, 36, 62, 2, "#E0C6A0"); c.r(0, 56, 62, 3, "#8C8278"); for (i = 0; i < 6; i++) if (i < 2 || i > 3) { c.arc(4 + i * 10, 42, 6, 11, "#46546E", "#E0C6A0"); c.r(4 + i * 10, 47, 6, 1, "#9AA6B4"); c.r(6 + i * 10, 43, 1, 10, "#9AA6B4"); }
    c.r(23, 30, 16, 29, teinte(B, 1.12)); c.pignon(31, 25, 18, 6, teinte(B, 1.12), "#E0C6A0"); c.r(29, 31, 5, 5, "#FBF6E6"); c.r(31, 32, 1, 2, "#2A2436"); c.r(31, 33, 2, 1, "#2A2436"); c.r(24, 38, 14, 4, "#2F4B3E"); for (i = 0; i < 5; i++) c.r(26 + i * 2, 39, 1, 2, "#E8D2B0"); c.arc(26, 45, 10, 14, "#3F5E4E", "#E0C6A0"); c.r(31, 46, 1, 13, "#28403A"); c.r(26, 52, 10, 1, "#28403A");
    if (v) { c.drapeau(31, 16, 10, ["#2B4FA0", "#F6F2E8", "#D0403A"], 3); [4, 9, 14, 42, 47, 52].forEach(function (a) { c.r(a, 50, 4, 9, "#C9A24A"); c.r(a, 50, 1, 9, "#F0D080"); c.r(a, 53, 4, 1, "#8A6A24"); c.r(a, 47, 4, 3, "#5B6470"); c.r(a + 1, 45, 2, 2, "#5B6470"); }); }
  } },
  // un barrage entre deux versants
  barrage: { l: 62, h: 50, d: function (c) {
    var i, j; c.eau(10, 8, 42, 10); [[3, 22, 10, 18], [59, 21, 10, 19]].forEach(function (p) { c.boule(p[0], p[1], p[2], p[3], "#5E9650"); }); [[3, 4], [9, 8], [55, 3], [60, 7]].forEach(function (p) { c.fleche(p[0], p[1], 7, 12, "#3C7346"); });
    for (j = 0; j < 30; j++) { var w = 24 - Math.round(j * .28); c.r(31 - w, 15 + j, 2 * w, 1, teinte("#B9B9B4", 1.12 - j * .011)); c.r(31 + Math.round(w * .5), 15 + j, Math.round(w * .5), 1, "rgba(40,40,60,.14)"); } c.r(6, 13, 50, 3, "#D9D8D2"); c.r(6, 15, 50, 1, "#8C8C8A"); for (i = 0; i < 12; i++) c.r(8 + i * 4, 11, 1, 2, "#6E7078"); for (i = 0; i < 4; i++) c.r(12 + i * 12, 17, 1, 26, "#A3A39E");
    [14, 40].forEach(function (a) { c.r(a, 18, 8, 28, "#D8ECF8"); c.r(a + 1, 18, 2, 28, "#A9D3F2"); c.r(a + 5, 18, 2, 28, "#8FC2EA"); }); c.eau(4, 44, 54, 6); c.r(12, 43, 12, 2, "#F6FBFE"); c.r(38, 43, 12, 2, "#F6FBFE");
    c.mur(24, 33, 14, 15, "#E2DDCE"); c.toit(22, 29, 18, 4, 2, "#5D6B73"); c.r(24, 46, 14, 4, "#C9C4B4"); c.porte(31, 48, 6, 9, "#46637E", "#C9C4B4"); c.r(25, 36, 2, 3, VITRE); c.r(35, 36, 2, 3, VITRE);
  } },
  // une ferme : la grange de pierre, le silo, le champ de blé
  ferme: { l: 62, h: 48, d: function (c) {
    var i; c.ronde(47, 8, 12, 34, "#B9C1C6"); c.dome(53, 3, 6, 5, "#D2D9DD"); for (i = 0; i < 6; i++) c.r(47, 12 + i * 5, 12, 1, "#929BA2"); c.boule(5, 28, 7, 8, "#5E9A4A"); c.r(5, 34, 2, 9, BOIS);
    c.toit(10, 8, 40, 14, 4, TUILE); c.mur(12, 22, 36, 24, "#C4B492", "pierre"); c.arc(24, 27, 14, 19, "#7F5333", "#E2D6B6"); for (i = 0; i < 5; i++) c.r(26 + i * 3, 29, 1, 17, "#5E3A24"); c.r(24, 36, 14, 1, "#5E3A24"); c.r(31, 28, 1, 18, "#3F2718"); [15, 42].forEach(function (a) { c.fen(a, 28, 3, 5, "#E2D6B6"); }); c.arc(29, 14, 5, 6, "#4A2F1E", "#E2D6B6"); c.r(30, 17, 3, 3, "#E9C764");
    [0, 41].forEach(function (a) { for (i = 0; i < 10; i++) { c.r(a + i * 2 + (a ? 1 : 0), 39 + i % 2, 1, 9, "#D9AE42"); c.r(a + i * 2 + 1, 38 + (i * 3) % 3, 1, 4, "#F2D06A"); } c.r(a, 45, 21, 3, "#B98A2E"); }); c.r(16, 41, 6, 5, "#E2BF5C"); c.r(16, 43, 6, 1, "#B98A2E");
  } },
  // un port de commerce : le porte-conteneurs, le portique, les conteneurs sur le quai
  port: { l: 62, h: 60, d: function (c) {
    var K = ["#C8443C", "#3C76C4", "#E9A93A", "#4C9A6A", "#D8D3C6", "#8A5AA8"], i, j; c.eau(1, 36, 60, 14);
    for (j = 0; j < 3; j++) for (i = 0; i < 6; i++) { var k = K[(i * 5 + j * 3) % 6]; c.r(4 + i * 6, 14 + j * 5, 6, 5, k); c.r(4 + i * 6, 14 + j * 5, 6, 1, teinte(k, 1.35)); c.r(9 + i * 6, 14 + j * 5, 1, 5, teinte(k, .7)); }
    c.r(41, 14, 8, 15, "#F2EEE4"); c.r(41, 17, 8, 2, VITRE); c.r(48, 14, 1, 15, "#C5BFB0"); c.r(43, 9, 3, 5, "#C8443C"); for (j = 0; j < 12; j++) c.r(1 + Math.round(j * .5), 29 + j, 54 - Math.round(j * .7), 1, j < 7 ? "#2F456E" : "#A8322F"); c.r(1, 29, 54, 1, "#6F88B4");
    c.r(52, 6, 2, 44, "#E9A93A"); c.r(59, 6, 2, 44, "#C9841F"); c.r(26, 6, 36, 3, "#E9A93A"); c.r(26, 8, 36, 1, "#A86A14"); c.r(52, 24, 9, 2, "#C9841F"); for (j = 0; j < 7; j++) c.r(54 + Math.round(j * .7), 26 + j * 3, 1, 3, "#C9841F"); c.r(55, 0, 2, 6, "#E9A93A"); for (i = 0; i < 26; i++) c.r(56 - i, 1 + Math.round(i * .2), 1, 1, "#8A5A14"); c.r(33, 9, 1, 5, "#3B3440"); c.r(30, 12, 6, 2, "#3B3440");
    c.r(0, 48, 62, 12, "#A9A8A4"); c.r(0, 48, 62, 1, "#D2D1CC"); [[2, 49, 0], [2, 54, 1], [12, 54, 2], [40, 54, 3], [50, 54, 4], [50, 49, 5]].forEach(function (p) { var k = K[p[2]]; c.r(p[0], p[1], 10, 5, k); c.r(p[0], p[1], 10, 1, teinte(k, 1.35)); for (i = 2; i < 9; i += 2) c.r(p[0] + i, p[1] + 1, 1, 4, teinte(k, .82)); }); c.r(24, 44, 14, 16, "#D9D8D2"); c.r(24, 44, 14, 2, "#C8443C"); c.r(24, 44, 1, 16, "#F2F0EA"); c.porte(31, 60, 8, 11, "#46637E", "#8C8C8A");
  } },
  // des maisons sur pilotis, face à l'eau qui monte
  pilotis: { l: 60, h: 48, d: function (c) {
    var i; c.eau(0, 30, 60, 17); [[4, 14, "#4F8C8A"], [36, 10, "#C98A4A"]].forEach(function (p) { var a = p[0], b = p[1]; [2, 8, 14, 19].forEach(function (d) { c.r(a + d, b + 16, 2, 44 - b - 16, "#6A4529"); }); c.mur(a + 1, b + 6, 20, 11, "#B98D5E"); for (i = 0; i < 6; i++) c.r(a + 3 + i * 3, b + 7, 1, 10, "#96703F"); c.toit(a - 2, b - 3, 26, 9, 5, p[2]); c.fen(a + 4, b + 9, 4, 4, "#EADFC4"); c.arc(a + 13, b + 9, 4, 8, "#3A2418", "#EADFC4"); c.r(a - 1, b + 17, 24, 2, "#A9764A"); });
    c.r(26, 28, 10, 19, "#A9764A"); for (i = 0; i < 6; i++) c.r(26, 30 + i * 3, 10, 1, "#7E5432"); c.r(26, 26, 11, 2, "#C8935E"); c.r(24, 20, 2, 10, "#6A4529"); c.r(3, 41, 14, 3, "#5E3A24"); c.r(1, 40, 3, 2, "#7E5432"); c.r(16, 40, 3, 2, "#7E5432"); c.r(44, 40, 6, 1, "#CFE6F7"); c.r(49, 36, 5, 1, "#CFE6F7");
  } },
  // un site industriel d'aujourd'hui : cheminée rayée, réservoirs, tuyaux
  industrie: { l: 62, h: 60, d: function (c) {
    var i; for (i = 0; i < 40; i++) c.ronde(8, 3 + i, 6, 1, Math.floor(i / 6) % 2 ? "#ECE8DE" : "#C8483E"); c.ronde(50, 14, 7, 30, "#AEB8C0"); for (i = 0; i < 4; i++) c.r(50, 19 + i * 6, 7, 1, "#7E8A94"); c.ronde(42, 22, 6, 24, "#C3CBD1"); c.r(41, 27, 17, 1, "#E2A93A"); c.r(41, 35, 17, 1, "#E2A93A"); c.r(45, 18, 9, 2, "#8793A3");
    c.mur(12, 28, 28, 30, "#8FA0AE"); for (i = 0; i < 9; i++) c.r(14 + i * 3, 29, 1, 29, "#7D8E9C"); c.r(12, 27, 28, 2, "#4F6476"); c.r(12, 34, 28, 3, "#E2A93A"); c.rang(15, 39, 4, 4, 2, 6); c.rang(29, 39, 4, 4, 2, 6); c.r(20, 21, 5, 6, "#6E7E8C"); c.r(28, 23, 7, 4, "#6E7E8C");
    c.dome(6, 42, 8, 7, "#E9E5DA"); for (i = 0; i < 6; i++) { var w = Math.round(8 * Math.sqrt(1 - i * i / 49)); c.r(6 - w, 49 + i, 2 * w, 1, "#C9C4B8"); } c.r(1, 53, 1, 6, "#6E7E8C"); c.r(11, 53, 1, 6, "#6E7E8C"); c.ronde(44, 46, 17, 13, "#DAD6CB"); c.r(44, 45, 17, 2, "#F2EFE6"); c.r(44, 52, 17, 2, "#C8483E"); c.r(38, 50, 8, 2, "#E2A93A"); c.arc(26, 47, 10, 12, "#46637E", "#DAD6CB"); c.r(31, 48, 1, 11, "#2F4658"); c.r(26, 52, 10, 1, "#2F4658");
  } },
  // un observatoire du XVIIe siècle : la coupole, la lunette, la terrasse
  observatoire: { l: 58, h: 58, d: function (c) {
    var P = "#D9CBA8", F = "#F1E8CF", i; c.dome(29, 5, 13, 13, "#6E8F8A"); c.r(27, 5, 5, 13, "#2A2E48"); c.r(26, 5, 1, 13, "#A5C2BC"); c.r(32, 6, 1, 12, "#48635F"); for (i = 0; i < 9; i++) c.r(29 + i, 12 - i, 3, 3, i > 5 ? OR : "#8A5A36"); c.r(38, 2, 3, 4, "#BFE0EC"); c.r(15, 18, 28, 3, F); c.mur(17, 21, 24, 9, P); c.rang(20, 23, 3, 5, 3, 8, F);
    c.mur(3, 30, 52, 27, P, "pierre"); c.r(1, 28, 56, 3, F); for (i = 0; i < 14; i++) c.r(2 + i * 4, 25, 2, 3, F); c.r(1, 24, 56, 1, F); [6, 14, 41, 49].forEach(function (a) { c.arc(a, 34, 4, 9, VITRE, F); c.fen(a, 47, 4, 6, F); }); c.r(21, 30, 16, 27, F); c.r(21, 44, 16, 1, P); c.r(25, 33, 8, 8, "#3B4A78"); c.r(26, 32, 6, 10, "#3B4A78"); [[27, 34], [31, 36], [28, 38], [30, 33], [26, 37]].forEach(function (p) { c.r(p[0], p[1], 1, 1, "#FFE79A"); }); c.porte(29, 57, 8, 10, BOIS, P); c.r(48, 20, 1, 5, OR); c.dome(48, 16, 3, 5, OR); c.r(9, 19, 1, 5, BOIS); c.r(7, 18, 6, 2, OR);
  } },
  // le moulin du seigneur, où les paysans doivent faire moudre leur grain
  moulin: { l: 56, h: 62, d: function (c) {
    var i, j; for (j = 0; j < 34; j++) { var w = Math.round(9 + j * .14); c.ronde(28 - w, 26 + j, 2 * w, 1, "#D8CDB4"); } for (j = 3; j < 34; j += 5) for (i = j % 2; i < 18; i += 4) c.r(20 + i, 26 + j, 3, 1, "#B9AD92"); c.fleche(28, 12, 24, 14, "#7E6A5A"); c.r(16, 25, 25, 2, "#5E4A3E"); c.fen(22, 44, 3, 5, "#A9764A"); c.fen(33, 44, 3, 5, "#A9764A"); c.porte(28, 60, 9, 13, BOIS, "#A9764A");
    function aile(dx, dy) { for (var k = 2; k < 25; k++) { var x = Math.round(28 + dx * k), y = Math.round(27 + dy * k); c.r(x, y, 2, 2, "#5E3A24"); if (k > 6) for (var m = 2; m < 7; m++) c.r(Math.round(x - dy * m), Math.round(y + dx * m), 1, 1, k % 4 === 0 || m === 6 ? "#8A5A36" : "#F2E9D2"); } } aile(.72, -.72); aile(.72, .72); aile(-.72, .72); aile(-.72, -.72); c.boule(28, 28, 2, 2, "#8A5A36");
    c.boule(6, 56, 4, 4, "#E2BF5C"); c.boule(49, 55, 5, 4, "#E8DDBF"); c.r(47, 50, 3, 2, "#B9AD92"); c.r(2, 59, 52, 1, "#8A9A5A");
  } },
  // un quartier français d'aujourd'hui : la barre d'immeubles et les pavillons
  quartier: { l: 62, h: 58, d: function (c) {
    var i, j; c.mur(14, 4, 40, 46, "#E4DDD0"); c.r(14, 3, 40, 2, "#B9B2A6"); for (j = 0; j < 6; j++) for (i = 0; i < 6; i++) { c.fen(17 + i * 6, 8 + j * 7, 3, 3); c.r(16 + i * 6, 11 + j * 7, 5, 2, ["#D98A4A", "#5A9AB4", "#D8C15A"][(i + (j >> 1)) % 3]); } c.r(48, 1, 1, 3, "#5B6470"); c.r(20, 0, 3, 4, "#8793A3");
    [[0, 34], [42, 36]].forEach(function (p, k) { c.toit(p[0], p[1], 20, 8, 4, k ? "#5D6B86" : TUILE); c.mur(p[0] + 1, p[1] + 8, 18, 58 - p[1] - 8, "#F1E8D2"); c.fen(p[0] + 4, p[1] + 11, 4, 4, "#8FB0C4"); c.fen(p[0] + 12, p[1] + 11, 4, 4, "#8FB0C4"); c.r(p[0] + 14, p[1] - 3, 3, 5, "#B98A70"); }); c.r(24, 44, 14, 14, "#CFC7B8"); c.r(23, 43, 16, 2, "#5A9AB4"); c.porte(31, 58, 8, 11, "#46637E", "#F4F0E6"); c.boule(22, 54, 4, 4, VERT); c.boule(40, 54, 4, 4, VERT);
  } },
  // un aéroport : la tour de contrôle, le hall de verre, un avion
  aeroport: { l: 62, h: 58, d: function (c) {
    var i; c.r(47, 14, 6, 30, "#D8D6CF"); c.r(47, 14, 2, 30, "#F4F2EC"); c.r(51, 14, 2, 30, "#A9AAA8"); c.r(43, 5, 14, 9, "#4F7E99"); c.r(44, 6, 12, 5, "#9CD0E4"); c.r(47, 6, 1, 5, "#4F7E99"); c.r(52, 6, 1, 5, "#4F7E99"); c.r(42, 12, 16, 2, "#F4F2EC"); c.r(43, 4, 14, 1, "#F4F2EC"); c.r(50, 0, 1, 4, "#C8483E");
    for (i = 0; i < 60; i++) { var y = Math.round(29 - 5 * Math.sin(i / 59 * 3.14)); c.r(1 + i, y, 1, 3, "#F4F2EC"); c.r(1 + i, y + 3, 1, 52 - y, i % 6 === 0 ? "#D8D6CF" : i < 34 ? "#8FC3D8" : "#6FA3BC"); } c.r(1, 40, 60, 1, "#D8D6CF"); c.r(1, 48, 60, 9, "#C9CCD0"); c.arc(26, 43, 10, 14, "#46637E", "#F4F2EC"); c.r(31, 44, 1, 13, "#F4F2EC");
    c.r(2, 47, 21, 5, "#F6F4EE"); c.r(1, 48, 23, 3, "#F6F4EE"); c.r(2, 51, 21, 1, "#B9BCC0"); c.r(2, 41, 4, 7, "#3C76C4"); c.r(3, 40, 2, 1, "#3C76C4"); for (i = 0; i < 6; i++) c.r(8 + i * 2, 48, 1, 1, VITRE); c.r(21, 48, 2, 1, VITRE); for (i = 0; i < 6; i++) c.r(10 - i, 50 + i, 5, 1, "#D2D4D6"); c.r(6, 53, 2, 2, "#2A2436"); c.r(18, 52, 2, 3, "#2A2436");
  } },
  // une station au bord de la mer
  plage: { l: 62, h: 54, d: function (c) {
    var i, j; c.mur(15, 6, 32, 38, "#F4EFE4"); c.r(14, 5, 34, 2, "#E27A5A"); for (j = 0; j < 4; j++) { for (i = 0; i < 5; i++) c.fen(18 + i * 6, 11 + j * 7, 3, 4); c.r(16, 15 + j * 7, 30, 1, "#5FB4C4"); c.r(16, 16 + j * 7, 30, 1, "#BFE0E6"); } c.r(25, 1, 12, 5, "#5FB4C4"); c.r(27, 2, 8, 1, "#F4EFE4");
    c.r(0, 40, 62, 13, "#EBD8A2"); c.r(0, 40, 62, 1, "#F8EBC4"); c.eau(0, 47, 20, 6); c.r(20, 47, 2, 6, "#F6F2E6"); c.r(24, 34, 14, 19, "#F4EFE4"); c.r(23, 33, 16, 2, "#E27A5A"); c.porte(31, 53, 8, 12, "#46637E", "#D8CDB4");
    [[7, 18], [54, 16]].forEach(function (p) { for (j = 0; j < 24; j++) c.r(p[0] + Math.round(Math.sin(j / 9) * 2), p[1] + 2 + j, 2, 1, j % 3 ? "#A07A50" : "#7E5C3A"); [[-7, 2], [-5, -3], [0, -5], [5, -3], [7, 2]].forEach(function (q) { for (var k = 0; k < 7; k++) c.r(p[0] + Math.round(q[0] * k / 6), p[1] + 1 + Math.round(q[1] * k / 6 + k * k * .06), 2, 2, q[0] > 0 ? "#3C8743" : "#5FA84E"); }); });
    [[44, 42, "#E2563F"], [54, 45, "#F0B93A"]].forEach(function (p) { c.dome(p[0], p[1] - 4, 5, 4, p[2]); c.r(p[0], p[1], 1, 6, "#8A5A36"); c.r(p[0] - 1, p[1] - 4, 2, 4, "#F6F2E6"); });
  } },
  // une gare et son train à grande vitesse
  gare: { l: 62, h: 54, d: function (c) {
    var P = "#E2D4B2", F = "#F4ECD6", i, j; for (j = 0; j < 17; j++) { var w = Math.round(22 * Math.sqrt(1 - Math.pow((17 - j) / 18, 2))) + 3; c.r(31 - w, 9 + j, 2 * w, 1, "#5F7486"); for (i = -w + 2; i < w - 1; i++) if ((i + 60) % 5) c.r(31 + i, 9 + j, 1, 1, i < 4 ? "#A9D3E2" : "#7FB0C4"); } c.r(6, 25, 50, 2, F);
    c.mur(6, 27, 50, 25, P); for (i = 0; i < 6; i++) if (i < 2 || i > 3) c.arc(9 + i * 8, 32, 5, 13, VITRE, F); c.r(23, 12, 16, 40, F); c.r(38, 12, 1, 40, "#C2B48E"); c.toit(22, 6, 18, 6, 4, ARDOISE); c.r(27, 14, 8, 8, "#5B4A3E"); c.r(28, 14, 6, 8, "#FFFDF4"); c.r(27, 15, 8, 6, "#FFFDF4"); c.r(31, 15, 1, 3, "#2A2436"); c.r(31, 18, 2, 1, "#2A2436"); c.arc(26, 26, 10, 9, VITRE, P); c.r(31, 26, 1, 9, F); c.porte(31, 52, 10, 13, "#46637E", P);
    c.r(0, 43, 24, 8, "#DDE2E6"); c.r(0, 43, 22, 2, "#F6F8FA"); c.r(0, 47, 25, 2, "#C23B4E"); c.r(24, 45, 2, 6, "#DDE2E6"); c.r(26, 47, 1, 4, "#B9C1C8"); c.r(19, 44, 4, 2, VITRE); for (i = 0; i < 4; i++) c.r(1 + i * 4, 44, 3, 2, VITRE); c.r(0, 51, 28, 1, "#4A4650"); c.r(0, 52, 62, 2, "#A9A296"); c.boule(55, 48, 4, 4, VERT);
  } },
  // une mine : le chevalement et sa molette
  mine: { l: 58, h: 60, d: function (c) {
    var i, j; c.boule(6, 50, 11, 9, "#A5805A"); c.boule(16, 53, 9, 6, "#C09A6A"); for (j = 0; j < 40; j++) { c.r(20 + Math.round(j * .06), 10 + j, 2, 1, "#7A5A48"); c.r(33 - Math.round(j * .06), 10 + j, 2, 1, "#5E4438"); c.r(35 + Math.round(j * .5), 12 + j, 2, 1, "#8E6A54"); if (j % 10 < 9) { var k = j % 10; c.r(22 + Math.round(k * 1.2), 10 + j, 1, 1, "#9A7660"); c.r(33 - Math.round(k * 1.2), 10 + j, 1, 1, "#9A7660"); } if (j % 10 === 9) c.r(21, 10 + j, 14, 1, "#7A5A48"); }
    c.r(17, 9, 21, 2, "#5E4438"); c.boule(27, 5, 6, 5, "#3B3440"); c.boule(27, 5, 4, 3, "#C9B8A4"); c.r(27, 0, 1, 11, "#3B3440"); c.r(21, 5, 12, 1, "#3B3440"); c.r(22, 6, 1, 32, "#2A2436");
    c.toit(14, 33, 30, 8, 3, "#8E4A38"); c.mur(15, 41, 28, 18, "#C98A5E", "brique"); c.fen(19, 46, 4, 4, "#EADFC4"); c.fen(36, 46, 4, 4, "#EADFC4"); c.porte(29, 59, 9, 13, "#4A5A6A", "#EADFC4"); c.r(44, 53, 11, 5, "#5B6470"); c.boule(49, 52, 4, 2, "#E2BF5C"); c.r(45, 58, 3, 1, "#2A2436"); c.r(51, 58, 3, 1, "#2A2436"); c.r(43, 59, 15, 1, "#8A8078");
  } },
  // la porte de Brandebourg, à Berlin
  brandebourg: { l: 62, h: 50, d: function (c) {
    var P = "#DCC89C", F = "#F0E2BE", i; c.r(6, 18, 50, 31, "#8A7452"); [11, 21, 37, 47].forEach(function (a) { c.r(a, 19, 6, 30, "#5E5C70"); }); c.arc(26, 20, 10, 29, "#7C93B4", F); c.r(26, 40, 10, 9, "#A9B78A");
    for (i = 0; i < 6; i++) { var a = [7, 17, 23, 36, 42, 51][i]; c.ronde(a, 20, 4, 27, F); c.r(a - 1, 18, 6, 2, F); c.r(a - 1, 47, 6, 2, P); } c.r(4, 12, 54, 6, P); c.r(4, 12, 54, 1, F); c.r(4, 17, 54, 1, "#A9946A"); for (i = 0; i < 9; i++) c.r(7 + i * 6, 13, 2, 4, F); c.r(16, 8, 30, 4, F); c.r(16, 11, 30, 1, "#B9A478"); c.r(20, 7, 22, 1, P);
    var V = "#4F8A78"; [23, 27, 32, 36].forEach(function (a, k) { c.r(a, 3 + (k % 2), 3, 3, V); c.r(a + 1, 2 + (k % 2), 1, 2, teinte(V, 1.35)); c.r(a, 6, 1, 2, teinte(V, .7)); c.r(a + 2, 6, 1, 2, teinte(V, .7)); }); c.r(30, 0, 2, 5, teinte(V, 1.3)); c.r(33, 0, 1, 5, OR);
    [[0, 26], [54, 26]].forEach(function (p) { c.mur(p[0], p[1], 8, 23, P); c.pignon(p[0] + 4, p[1] - 4, 8, 4, F, P); c.r(p[0] + 2, p[1] + 6, 1, 17, F); c.r(p[0] + 5, p[1] + 6, 1, 17, F); }); c.r(0, 48, 62, 2, "#CBB88C");
  } },
  // une école de la Troisième République : la mairie au milieu, garçons d'un côté, filles de l'autre
  ecole: { l: 62, h: 52, d: function (c) {
    var P = "#EFE4CA", K = "#B8634A", i; [0, 41].forEach(function (a) { c.toit(a, 18, 21, 8, 3, "#7C5A54"); c.mur(a, 26, 21, 24, P); c.r(a, 26, 2, 24, K); c.r(a + 19, 26, 2, 24, K); c.r(a, 45, 21, 5, "#B9A98C"); [4, 12].forEach(function (d) { c.fen(a + d, 31, 5, 11, K); c.r(a + d + 2, 31, 1, 11, "#F4F0E2"); c.r(a + d, 36, 5, 1, "#F4F0E2"); }); c.r(a + 3, 27, 15, 2, "#4F6E8E"); });
    c.toit(19, 7, 24, 9, 4, "#7C5A54"); c.mur(20, 16, 22, 34, P); [20, 40].forEach(function (a) { for (i = 0; i < 8; i++) c.r(a, 16 + i * 4, i % 2 ? 2 : 1, 4, K); }); c.r(19, 28, 24, 2, "#D8CBA8"); c.rang(24, 19, 3, 7, 3, 6, K); c.r(25, 31, 12, 4, "#4F6E8E"); for (i = 0; i < 5; i++) c.r(27 + i * 2, 32, 1, 2, "#F6F2E6"); c.porte(31, 50, 8, 12, BOIS, K); c.r(27, 3, 8, 6, P); c.fleche(31, 0, 9, 4, "#7C5A54"); c.r(30, 4, 2, 3, OR); c.drapeau(22, 9, 9, ["#2B4FA0", "#F6F2E8", "#D0403A"], 2); c.r(0, 49, 62, 3, "#C9BCA0"); c.boule(8, 47, 3, 3, VERT); c.boule(54, 47, 3, 3, VERT);
  } },
  // la tour Eiffel, pour l'Exposition universelle de 1889
  toureiffel: { l: 56, h: 65, d: function (c) {
    var B = "#A5714E", S = "#6E4632", j, i; for (j = 0; j < 60; j++) { var w = Math.round(1.2 + Math.pow(j / 59, 2.3) * 24), e = j < 26 ? w : Math.max(3, Math.round(w * .42)); for (i = 0; i < e; i++) { var k = (i + j) % 4 === 0 || (i - j + 120) % 4 === 0 || i === 0 || i === e - 1; c.r(28 - w + i, 4 + j, 1, 1, k ? teinte(B, 1.15) : S); c.r(27 + w - i, 4 + j, 1, 1, k ? B : teinte(S, .85)); } }
    c.r(28, 0, 1, 5, S); [[29, 9], [43, 19]].forEach(function (p) { c.r(28 - p[1] + 3, 4 + p[0] - 4, 2 * p[1] - 6, 3, teinte(B, 1.2)); c.r(28 - p[1] + 3, 4 + p[0] - 1, 2 * p[1] - 6, 1, S); }); for (i = -13; i <= 13; i++) { var y = 62 - Math.round(15 * Math.sqrt(1 - i * i / 200)); c.r(28 + i, y, 1, 2, teinte(B, 1.2)); }
    c.r(20, 52, 16, 12, "#E9DDC0"); c.toit(18, 47, 20, 5, 3, "#4F8A78"); c.porte(28, 64, 8, 10, "#46637E", "#C9B88E"); [17, 39].forEach(function (a) { c.drapeau(a, 42, 8, ["#2B4FA0", "#F6F2E8", "#D0403A"], 1); }); c.r(1, 63, 54, 2, "#CFC2A2");
  } },
  // un vapeur au quai, devant les entrepôts d'un port colonial
  vapeur: { l: 62, h: 58, d: function (c) {
    var i, j; c.eau(1, 38, 60, 11); c.r(12, 4, 1, 26, "#6A4529"); c.r(48, 5, 1, 25, "#6A4529"); for (i = 0; i < 36; i++) if (i % 4 === 0) c.r(13 + i, 5 + Math.round(Math.sin(i / 36 * 3.14) * 5), 2, 1, "#8A7A6A"); [[20, 7], [31, 7]].forEach(function (p) { c.ronde(p[0], p[1], 6, 19, "#2F2B38"); c.r(p[0], p[1] + 4, 6, 4, "#C8443C"); c.r(p[0] - 1, p[1], 8, 1, "#5B5660"); }); c.r(14, 24, 32, 7, "#F2EADA"); c.r(14, 24, 32, 1, "#FFFBF0"); for (i = 0; i < 9; i++) c.r(16 + i * 3, 27, 2, 2, VITRE);
    for (j = 0; j < 12; j++) c.r(2 + Math.round(j * .5), 31 + j, 57 - Math.round(j * .9), 1, j < 1 ? "#F2EADA" : j < 8 ? "#2F3448" : "#9C3B30"); for (i = 0; i < 11; i++) c.r(8 + i * 4, 34, 1, 1, "#FFE08A"); c.drapeau(56, 24, 8, ["#2B4FA0", "#F6F2E8", "#D0403A"], 1);
    c.r(0, 47, 62, 11, "#B5A88E"); c.r(0, 47, 62, 1, "#D8CDB2"); [[3, 48, "#A9764A"], [10, 50, "#8A5A36"], [44, 49, "#A9764A"], [52, 51, "#8A5A36"]].forEach(function (p) { c.r(p[0], p[1], 7, 7, p[2]); c.r(p[0], p[1], 7, 1, teinte(p[2], 1.4)); c.r(p[0], p[1] + 3, 7, 1, teinte(p[2], .7)); }); c.r(24, 38, 14, 20, "#C9764E"); c.pignon(31, 33, 18, 6, "#C9764E", "#EADFC4"); c.porte(31, 58, 9, 13, "#4F6E5E", "#EADFC4"); c.r(26, 41, 10, 3, "#EADFC4"); for (i = 0; i < 4; i++) c.r(27 + i * 2, 42, 1, 1, "#5B4A3E");
  } },
  // un abri de tranchée : la terre, les sacs, les rondins
  tranchee: { l: 60, h: 40, d: function (c) {
    var i, j; c.boule(12, 25, 12, 13, "#7E664C"); c.boule(48, 25, 12, 13, "#755E46"); c.boule(30, 18, 20, 12, "#87705A"); c.r(1, 30, 58, 9, "#6E583F"); function sacs(a, b, n) { for (var i = 0; i < n; i++) { c.r(a + i * 6, b, 6, 3, "#C2AD80"); c.r(a + i * 6, b, 5, 1, "#DCCBA0"); c.r(a + i * 6 + 5, b, 1, 3, "#8E7A54"); c.r(a + i * 6, b + 2, 6, 1, "#A08B62"); } }
    sacs(6, 16, 3); sacs(3, 19, 4); sacs(36, 16, 3); sacs(33, 19, 4); sacs(12, 11, 6); sacs(15, 8, 5); sacs(1, 26, 3); sacs(41, 26, 3); sacs(3, 23, 3); sacs(39, 23, 3); for (i = 0; i < 6; i++) { c.ronde(20 + i * 3.4 | 0, 14, 3, 7, "#8A6238"); } c.r(19, 20, 22, 2, "#5E3A24"); c.r(21, 22, 3, 17, "#8A6238"); c.r(36, 22, 3, 17, "#6A4529"); c.r(24, 22, 12, 17, "#2A2028"); c.r(24, 33, 12, 6, "#8A6238"); for (i = 0; i < 3; i++) c.r(24, 34 + i * 2, 12, 1, "#5E3A24"); c.r(26, 25, 2, 3, "#FFD84A"); c.r(25, 28, 4, 1, "#8A5A36");
    [3, 13, 45, 55].forEach(function (a, k) { c.r(a, 5 + (k % 2) * 2, 1, 14, "#5E4A3E"); }); for (i = 0; i < 54; i++) if (i < 12 || i > 40) { c.r(3 + i, 8 + Math.round(Math.sin(i / 2)), 1, 1, "#8C8A90"); if (i % 4 === 0) c.r(3 + i, 7, 1, 3, "#B4B2B8"); } c.r(48, 34, 8, 4, "#4F6E8E"); c.dome(52, 31, 4, 3, "#6A8CAE"); c.r(47, 34, 10, 1, "#3F5A78");
  } },
  // un monument aux morts, dans son jardin
  monument: { l: 46, h: 56, d: function (c) {
    var P = "#D2CCBE", i; for (i = 0; i < 26; i++) c.r(18 - (i >> 4), 6 + i, 10 + 2 * (i >> 4), 1, i % 6 === 5 ? "#B5AE9E" : P); c.fleche(23, 1, 10, 6, P); c.r(18, 6, 2, 26, "#ECE7DA"); c.r(26, 6, 2, 26, "#A39C8C"); c.r(21, 11, 4, 1, OR); c.r(20, 13, 6, 1, "#8C8676"); for (i = 0; i < 5; i++) c.r(20, 16 + i * 2, 6, 1, i % 2 ? "#A9A292" : "#8C8676"); c.boule(23, 29, 5, 3, "#4C8A45"); c.r(20, 28, 2, 1, "#D0403A"); c.r(24, 30, 2, 1, "#D0403A"); c.r(23, 27, 1, 1, "#F6F2E8");
    c.mur(12, 32, 22, 11, P); c.r(11, 31, 24, 2, "#ECE7DA"); c.r(16, 35, 14, 5, "#8C8676"); for (i = 0; i < 6; i++) c.r(17 + i * 2, 36 + (i % 2) * 2, 2, 1, "#ECE7DA"); c.r(6, 43, 34, 4, "#C4BDAE"); c.r(6, 43, 34, 1, "#ECE7DA"); c.r(2, 47, 42, 4, "#B5AE9E"); c.r(2, 47, 42, 1, "#ECE7DA"); c.r(0, 51, 46, 4, "#A39C8C"); c.r(0, 51, 46, 1, "#D8D2C4"); [4, 36].forEach(function (a) { c.r(a, 41, 6, 6, "#8C8676"); c.boule(a + 3, 40, 4, 3, "#4C8A45"); [0, 3, 5].forEach(function (d) { c.r(a + d, 39 + d % 2, 1, 1, "#D0403A"); }); }); c.drapeau(8, 22, 20, ["#2B4FA0", "#F6F2E8", "#D0403A"], 2); c.drapeau(36, 22, 20, ["#2B4FA0", "#F6F2E8", "#D0403A"], 2);
  } },
  // un hall où l'on assemble des avions
  hangar: { l: 62, h: 50, d: function (c) {
    var i, j; for (j = 0; j < 20; j++) { var w = Math.round(30 * Math.sqrt(1 - Math.pow((20 - j) / 21, 2))); c.r(31 - w, 4 + j, 2 * w, 1, teinte("#A9B8C4", 1.2 - j * .02 - (j % 4 === 3 ? .1 : 0))); } c.r(1, 24, 60, 25, "#8FA0AE"); for (i = 0; i < 15; i++) c.r(2 + i * 4, 24, 1, 25, "#7D8E9C"); c.r(1, 22, 60, 2, "#3C76C4"); c.r(8, 24, 46, 24, "#2F3A4E"); c.r(8, 24, 46, 2, "#5B6E84"); for (i = 0; i < 6; i++) c.r(11 + i * 8, 26, 4, 1, "#FFE9A8");
    c.boule(31, 35, 7, 7, "#F2F1EC"); c.r(27, 32, 8, 2, VITRE); c.r(29, 31, 4, 1, VITRE); for (i = 0; i < 16; i++) { c.r(24 - i, 37 - (i >> 3), 1, 2, "#DDE0E2"); c.r(38 + i, 37 - (i >> 3), 1, 2, "#B9BEC4"); } c.r(30, 22, 2, 7, "#3C76C4"); [16, 43].forEach(function (a) { c.boule(a + 1, 41, 3, 2, "#5B6E84"); c.r(a, 40, 3, 2, "#2A2436"); }); c.r(25, 47, 12, 2, "#E2A93A"); c.r(26, 42, 1, 6, "#E2A93A"); c.r(36, 42, 1, 6, "#E2A93A"); c.r(1, 48, 60, 2, "#B9BCC0"); c.r(12, 7, 38, 1, "#D8E2EA");
  } },
  // des éoliennes et des panneaux solaires, au milieu des champs
  eoliennes: { l: 60, h: 64, d: function (c) {
    var i; c.boule(14, 52, 15, 9, "#8FAE4E"); c.boule(45, 52, 16, 10, "#7FA24A"); c.r(0, 53, 60, 10, "#A9B95A"); for (i = 0; i < 5; i++) c.r(1 + i * 12, 54 + i % 2, 8, 1, "#C9C46A"); [[14, 14, 40, 15, 0], [46, 8, 48, 17, .5]].forEach(function (p) { c.ronde(p[0] - 1, p[1], 3, p[2], "#F0EFEA"); for (var k = 0; k < 3; k++) { var a = p[4] + k * 2.094 - 1.57; for (i = 1; i < p[3]; i++) { var x = p[0] + Math.round(Math.cos(a) * i), y = p[1] + Math.round(Math.sin(a) * i); if (x >= 0 && x < 59 && y >= 0) c.r(x, y, i < p[3] * .6 ? 2 : 1, i < p[3] * .6 ? 2 : 1, i > p[3] - 4 ? "#C8483E" : "#F8F7F2"); } } c.r(p[0] - 1, p[1] - 1, 3, 3, "#A9AFB6"); });
    c.toit(19, 40, 24, 8, 4, "#8E5A48"); c.r(22, 41, 9, 6, "#2F4F86"); c.r(22, 43, 9, 1, "#7FA8D8"); c.r(26, 41, 1, 6, "#7FA8D8"); c.mur(20, 48, 22, 15, "#EADFC4"); c.fen(23, 52, 3, 4, "#8A5A36"); c.fen(36, 52, 3, 4, "#8A5A36"); c.porte(31, 63, 7, 10, BOIS, "#C9B88E"); [2, 47].forEach(function (a) { for (i = 0; i < 6; i++) c.r(a + 2 - (i >> 1), 55 + i, 9, 1, i === 0 ? "#BCD4EE" : i % 2 ? "#2F4F86" : "#3F67A8"); c.r(a + 4, 55, 1, 6, "#7FA8D8"); });
  } },
  // un village : l'église, les maisons, la vigne
  village: { l: 62, h: 56, d: function (c) {
    var i; c.mur(24, 16, 12, 26, "#D8C9A4", "pierre"); c.fleche(30, 0, 14, 17, ARDOISE); c.arc(27, 20, 6, 7, VITRE, "#F1E8CF"); c.toit(34, 24, 22, 8, 3, TUILE); c.mur(35, 32, 20, 14, "#D8C9A4", "pierre"); c.rang(39, 35, 2, 6, 3, 6, "#F1E8CF"); [[0, 28, TUILE, "#EFE2C2"], [12, 32, "#A8584A", "#E2CFA4"], [42, 35, "#A8584A", "#F1E6CC"]].forEach(function (p) { c.toit(p[0], p[1], 18, 7, 3, p[2]); c.mur(p[0] + 1, p[1] + 7, 16, 48 - p[1], p[3]); c.fen(p[0] + 4, p[1] + 10, 3, 4, "#5F8AA0"); c.fen(p[0] + 11, p[1] + 10, 3, 4, "#5F8AA0"); });
    c.r(24, 38, 14, 17, "#E8D9B4"); c.toit(22, 32, 18, 7, 3, TUILE); c.porte(31, 55, 8, 11, "#5F7A4E", "#C9B88E"); [0, 40].forEach(function (a) { c.r(a, 49, 22, 6, "#A5835A"); for (i = 0; i < 6; i++) { c.boule(a + 2 + i * 4, 50, 2, 2, "#5E9A4A"); c.r(a + 2 + i * 4, 51, 1, 2, "#6A3E8C"); } });
  } },
  // Shanghai, côté Pudong
  shanghai: { l: 62, h: 64, d: function (c) {
    var i, j; function tour(a, b, l, h, k) { c.r(a, b, l, h, teinte(k, .65)); for (var i = 1; i < l - 1; i += 3) for (var j = 1; j < h; j += 3) c.r(a + i, b + j, 2, 2, teinte(k, (i < l / 2 ? 1.15 : .88) * (hasard(a + i, j) > .8 ? 1.2 : 1))); c.r(a, b, 1, h, teinte(k, 1.45)); }
    for (j = 0; j < 54; j++) { var w = 5 + Math.round(j * .06); c.r(47 - w + Math.round(Math.sin(j / 8) * 1.2), 6 + j, 2 * w, 1, j % 3 === 2 ? "#5E93AE" : "#8FC3D8"); c.r(47 + Math.round(w * .4) + Math.round(Math.sin(j / 8) * 1.2), 6 + j, Math.round(w * .6), 1, "rgba(30,60,90,.25)"); } c.r(44, 4, 3, 3, "#8FC3D8"); tour(26, 12, 11, 46, "#B99A6E"); c.r(28, 7, 7, 5, "#C9AE82"); c.r(31, 1, 1, 6, "#8A7452"); tour(1, 28, 11, 32, "#7F93AE"); tour(53, 30, 9, 30, "#A98A8E");
    c.r(17, 2, 1, 10, "#C9CCD0"); c.boule(17, 14, 3, 3, "#C9507E"); c.r(16, 17, 3, 14, "#C9CCD0"); c.boule(17, 34, 5, 5, "#C9507E"); [12, 16, 20].forEach(function (a) { c.r(a, 38, 2, 20, "#C9CCD0"); }); c.boule(17, 50, 6, 5, "#B8446E"); c.eau(0, 56, 62, 7); c.r(22, 44, 18, 19, "#C8443C"); c.toit(19, 38, 24, 7, 5, "#4F7A5E"); c.r(18, 44, 26, 1, OR); c.r(17, 42, 2, 2, "#4F7A5E"); c.r(43, 42, 2, 2, "#4F7A5E"); c.fen(24, 48, 3, 5, OR); c.fen(35, 48, 3, 5, OR); c.porte(31, 63, 7, 12, "#5E2A24", OR); [20, 41].forEach(function (a) { c.r(a, 46, 2, 3, "#F08A3C"); });
  } },

  // ----- quand un chapitre n'a pas de monument : une maison du pays, selon la classe -----
  maisonmediterranee: { l: 40, h: 50, d: function (c, v) {
    var M = ["#E8B878", "#E9D3A6", "#DE9C7C"][v % 3], i; c.toit(0, 3, 40, 10, 3, "#C47A52"); for (i = 0; i < 10; i++) c.r(1 + i * 4, 12, 2, 2, "#DB9468"); c.mur(1, 13, 38, 36, M); c.rang(6, 18, 4, 7, 3, 12, "#F6EDD6"); [6, 18, 30].forEach(function (a) { c.r(a - 3, 18, 2, 7, "#4F8A96"); c.r(a + 5, 18, 2, 7, "#3F7480"); }); c.r(1, 30, 38, 1, teinte(M, .82)); c.fen(6, 35, 4, 6, "#F6EDD6"); c.fen(30, 35, 4, 6, "#F6EDD6"); c.porte(20, 49, 9, 14, "#4F8A96", "#F6EDD6"); c.r(4, 27, 8, 2, "#8A5A36"); [4, 6, 8, 10].forEach(function (a, k) { c.r(a, 25, 2, 2, k % 2 ? "#D0403A" : "#5E9A4A"); }); for (i = 0; i < 12; i++) c.r(36 - (i * 5) % 4, 14 + i * 3, 2, 3, i % 3 ? "#5E8A46" : "#B8527E"); c.r(29, 0, 5, 5, M);
  } },
  immeuble: { l: 42, h: 58, d: function (c, v) {
    var P = ["#E6D9BC", "#DCCDB0", "#C98468"][v % 3], F = "#F5ECD6", i, j; c.toit(1, 3, 40, 12, 4, ZINC); [7, 19, 31].forEach(function (a) { c.r(a, 6, 5, 8, F); c.r(a + 1, 7, 3, 6, VITRE); c.r(a, 5, 5, 1, "#6A7686"); }); [4, 33].forEach(function (a) { c.r(a, 0, 5, 5, "#C9A98A"); c.r(a, 0, 1, 2, "#B8664C"); c.r(a + 3, 0, 1, 2, "#B8664C"); }); c.mur(1, 15, 40, 42, P); c.r(0, 14, 42, 2, F); for (j = 0; j < 2; j++) { c.rang(5, 19 + j * 13, 4, 8, 4, 9, F); c.r(2, 27 + j * 13, 38, 1, "#3B3440"); for (i = 0; i < 19; i++) c.r(2 + i * 2, 25 + j * 13, 1, 2, "#4A4452"); }
    c.r(1, 43, 40, 14, teinte(P, .92)); c.r(1, 42, 40, 1, F); [2, 27].forEach(function (a, k) { c.r(a, 46, 13, 11, k ? "#3F6E5E" : "#8A3A42"); c.r(a + 1, 49, 11, 6, "#9CC6D8"); c.r(a + 1, 49, 4, 6, "#C9E2EA"); for (i = 0; i < 6; i++) c.r(a + i * 2 + (i > 5 ? 1 : 0), 46, 2, 3, i % 2 ? "#F6F2E6" : k ? "#3F6E5E" : "#C8443C"); }); c.porte(21, 57, 8, 12, "#4A6A5E", F);
  } },
  // la maison de l'élève, selon la classe (même place, même porte)
  maisonsoleil: { l: 40, h: 44, d: function (c) {
    var i; c.r(25, 3, 5, 8, "#EADFC4"); c.r(24, 2, 7, 2, "#C47A52"); c.toit(1, 7, 38, 11, 3, "#C97850"); for (i = 0; i < 9; i++) c.r(3 + i * 4, 17, 2, 2, "#E09A6E"); c.mur(2, 18, 36, 25, "#F2E2BE"); [7, 29].forEach(function (a) { c.fen(a, 23, 4, 6, "#FFF9E8"); c.r(a - 3, 23, 2, 6, "#4F8AAE"); c.r(a + 5, 23, 2, 6, "#3F7496"); c.r(a - 2, 31, 8, 2, "#8A5A36"); [0, 2, 4].forEach(function (d) { c.r(a - 1 + d, 29, 2, 2, d === 2 ? "#5E9A4A" : "#D0506A"); }); }); for (i = 0; i < 18; i++) { c.r(11 + i, 25 + (i * 7) % 3, 2, 3, i % 4 === 1 ? "#8A5AA8" : i % 2 ? "#6E9A4A" : "#4E7E3C"); } c.r(12, 27, 1, 16, "#8A5A36"); c.r(28, 27, 1, 16, "#8A5A36"); c.porte(20, 43, 8, 12, "#4F8AAE", "#FFF9E8"); c.ronde(32, 37, 5, 6, "#C4662F"); c.boule(34, 35, 3, 2, "#6E9A4A");
  } },
  maisonville: { l: 40, h: 46, d: function (c) {
    var K = "#B9624A", F = "#F2E8D0", i; c.r(26, 1, 5, 9, K); c.r(25, 0, 7, 2, "#D8CBA8"); c.toit(2, 4, 36, 14, 4, ZINC); [9, 26].forEach(function (a) { c.pignon(a + 3, 5, 10, 4, F, "#6A7686"); c.r(a, 9, 6, 7, F); c.r(a + 1, 10, 4, 5, VITRE); }); c.mur(3, 18, 34, 27, K, "brique"); c.r(2, 17, 36, 2, F); [3, 35].forEach(function (a) { for (i = 0; i < 7; i++) c.r(a, 19 + i * 4, 2, 2, F); }); [8, 28].forEach(function (a) { c.fen(a, 23, 4, 7, F); c.fen(a, 35, 4, 6, F); }); c.fen(18, 22, 4, 6, F); c.r(14, 28, 12, 1, "#3B3440"); for (i = 0; i < 6; i++) c.r(14 + i * 2, 26, 1, 2, "#3B3440"); c.r(12, 31, 16, 2, "#4F8A78"); for (i = 0; i < 8; i++) c.r(12 + i * 2, 33, 1, 1, "#BFE0D6"); c.porte(20, 45, 8, 11, "#2F5A6E", F);
  } }
};

// ---------- du dessin à l'image : le même trait et le même grain pour tous, une seule fois par bâtiment ----------
var TRAIT = "#594F4A", FAITES = {};
// un peu de gris (16 %) : les couleurs du crayon sont plus vives que celles des images de la ville
function contourer(t, l, h, trait) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), y = t.getContext("2d"), i, j;
  {
    var d = y.getImageData(0, 0, l, h), p = d.data;
    for (j = 0; j < h; j++) for (i = 0; i < l; i++) { var k = (j * l + i) * 4, f = 1 + (hasard(i, j) - .5) * .08; if (p[k + 3]) { var m = (p[k] * .3 + p[k + 1] * .59 + p[k + 2] * .11) * .16; for (var q = 0; q < 3; q++) p[k + q] = Math.min(255, (p[k + q] * .84 + m) * f * .95); } }
    y.putImageData(d, 0, 0);
  }
  c.width = l + 2; c.height = h + 2;
  [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { x.drawImage(t, d[0], d[1]); });
  x.globalCompositeOperation = "source-in"; x.fillStyle = trait || TRAIT; x.fillRect(0, 0, l + 2, h + 2);
  x.globalCompositeOperation = "source-over"; x.drawImage(t, 1, 1);
  c.ok = true;                                                  // le moteur attend ce signe avant de dessiner une image
  return c;
}
function image(type, v) {
  var D = DESSINS[type], cle = type + "/" + (v || 0);
  if (!D) return null;
  if (!FAITES[cle]) {
    var t = document.createElement("canvas"); t.width = D.l; t.height = D.h;
    D.d(crayon(t.getContext("2d", { willReadFrequently: true })), v || 0);
    if (D.sans) {                                               // des rangs de pixels retirés : le même dessin, un peu moins haut
      var u = document.createElement("canvas"), y = u.getContext("2d", { willReadFrequently: true }), n = 0; u.width = D.l; u.height = D.h - D.sans.length;
      for (var j = 0; j < D.h; j++) if (D.sans.indexOf(j) < 0) y.drawImage(t, 0, j, D.l, 1, 0, n++, D.l, 1);
      t = u;
    }
    FAITES[cle] = contourer(t, t.width, t.height);
  }
  return FAITES[cle];
}
// un chapitre pas encore écrit : son bâtiment, plus pâle, derrière un échafaudage (im : une image, ou un morceau [x, y, l, h] d'une image)
function chantier(im, r, cle) {
  cle = "chantier/" + cle;
  if (FAITES[cle]) return FAITES[cle];
  r = r || [0, 0, im.width, im.height];
  var l = r[2], h = r[3], t = document.createElement("canvas"), x = t.getContext("2d"), c = crayon(x), i, j, a;
  t.width = l; t.height = h;
  x.drawImage(im, r[0], r[1], l, h, 0, 0, l, h);
  x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(226,214,190,.5)"; x.fillRect(0, 0, l, h); x.globalCompositeOperation = "source-over";
  var haut = Math.max(4, Math.round(h * .26)), pas = Math.max(9, Math.round((l - 6) / Math.max(2, Math.round((l - 6) / 13))));
  for (j = haut; j < h - 8; j += 11) { c.r(1, j, l - 2, 2, "#C8935E"); c.r(1, j + 2, l - 2, 1, "#6A4529"); }
  for (i = 0; 2 + i * pas < l - 1; i++) { a = 2 + i * pas; c.r(a, haut - 4, 2, h - haut + 4, "#A9764A"); c.r(a + 1, haut - 4, 1, h - haut + 4, "#6A4529"); }
  for (j = 0; j < 10; j++) { c.r(5 + j, haut + 12 - j, 1, 1, "#8A5A36"); c.r(l - 6 - j, haut + 12 - j, 1, 1, "#8A5A36"); }
  // la bâche rayée, et la palissade devant la porte
  a = Math.round(l / 2) - 8; for (i = 0; i < 16; i++) for (j = 0; j < 8; j++) c.r(a + i, h - 9 + j, 1, 1, (i + j) % 8 < 4 ? "#F2C53D" : "#3B3440"); c.r(a, h - 9, 16, 1, "#FBE08E"); c.r(a + 1, h - 1, 2, 1, "#6A4529"); c.r(a + 13, h - 1, 2, 1, "#6A4529");
  t.ok = true;
  return FAITES[cle] = t;
}
// certains monuments de cours.js portent un détail : la teinte de Vienne, l'arche de La Défense
function type(mo) { return !mo ? null : mo.type === "palais" && mo.teinte === "jaune" ? "palaisvienne" : mo.type === "metropole" && mo.arche ? "ladefense" : mo.type; }
window.VilleBatiments = { image: image, chantier: chantier, type: type, TYPES: Object.keys(DESSINS), outils: { crayon: crayon, contourer: contourer, teinte: teinte, hasard: hasard } };
})();
