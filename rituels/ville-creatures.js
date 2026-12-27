/* La ville de l'année : les créatures à collectionner (essai, pas encore branché au jeu).
   Trois par chapitre : l'élève en choisit une quand il a validé le chapitre.
   Elles ont toutes la même force : seul le dessin change. Des créatures originales, tirées du cours.
   Ce fichier se relit et se corrige comme une fiche de cours.
     nom, quoi : le nom et l'animal ; txt : la phrase à retenir
     VilleCreatures.image(id, retourne)   // un canvas de 32 × 32, tourné vers la droite, les pieds à la ligne 30
     retourne : vrai si on va l'afficher en miroir (la pyramide des âges garde alors les hommes à gauche) */
(function () {
"use strict";
var T = 32, N = "#241C2C", CACHE = {};
function teinte(c, f) {
  var n = parseInt(c.slice(1), 16), v = [n >> 16, (n >> 8) & 255, n & 255], but = f < 1 ? [28, 22, 48] : [255, 248, 225], k = f < 1 ? 1 - f : f - 1;
  return "#" + v.map(function (x, i) { return ("0" + Math.round(x + (but[i] - x) * k).toString(16)).slice(-2); }).join("");
}
// un crayon qui remplit une grille de pixels
function crayon(g) {
  function p(x, y, c) { if (x >= 0 && y >= 0 && x < T && y < T) g[y * T + x] = c; }
  var o = {
    p: function (c) { for (var i = 1; i < arguments.length; i += 2) p(arguments[i], arguments[i + 1], c); return o; },
    r: function (x, y, l, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < l; i++) p(x + i, y + j, c); return o; },
    // un ovale en relief : la lumière vient d'en haut à gauche
    e: function (cx, cy, rx, ry, c) {
      for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
        var a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry;
        if (a * a + b * b > 1) continue;
        var l = -a * .5 - b * .85;
        p(x, y, l > .55 ? teinte(c, 1.28) : l < -.45 ? teinte(c, .76) : c);
      }
      return o;
    },
    // un polygone, à plat
    f: function (pts, c) {
      for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
        var dans = false, X = x + .5, Y = y + .5;
        for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          var a = pts[i], b = pts[j];
          if ((a[1] > Y) !== (b[1] > Y) && X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1]) + a[0]) dans = !dans;
        }
        if (dans) p(x, y, c);
      }
      return o;
    }
  };
  return o;
}
// b(fn) : un morceau cerné de sombre ; d(fn) : un détail sans contour
function image(id, retourne) {
  var cle = id + (retourne ? "|r" : "");
  if (CACHE[cle]) return CACHE[cle];
  var fond = new Array(T * T).fill(null);
  function d(fn) { fn(crayon(fond)); }
  function b(fn) {
    var g = new Array(T * T).fill(null); fn(crayon(g));
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) if (!g[y * T + x]) {
      if ((x && g[y * T + x - 1]) || (x < T - 1 && g[y * T + x + 1]) || (y && g[(y - 1) * T + x]) || (y < T - 1 && g[(y + 1) * T + x])) fond[y * T + x] = N;
    }
    g.forEach(function (c, i) { if (c) fond[i] = c; });
  }
  function oeil(x, y) { d(function (o) { o.r(x, y, 2, 3, N).p("#FFFFFF", x, y); }); }
  DESSINS[id](b, d, oeil, fond, retourne);
  var t = document.createElement("canvas"); t.width = t.height = T;
  var c = t.getContext("2d");
  fond.forEach(function (v, i) { if (v) { c.fillStyle = v; c.fillRect(i % T, Math.floor(i / T), 1, 1); } });
  return CACHE[cle] = t;
}
function chouette(b, d, c, ventre, aile) {
  b(function (o) { o.r(11, 28, 3, 2, "#E8A32E").r(18, 28, 3, 2, "#E8A32E"); });
  b(function (o) { o.e(16, 21, 8, 8, c); });
  d(function (o) { o.e(16, 23, 5, 5.5, ventre).p(aile, 14, 21, 17, 21, 13, 23, 16, 23, 19, 23, 14, 25, 17, 25); });
  b(function (o) { o.e(8, 21, 2.5, 6, aile); }); b(function (o) { o.e(24, 21, 2.5, 6, aile); });
  b(function (o) { o.e(16, 12, 9, 7, c).f([[7, 10], [7, 3], [13, 7]], c).f([[25, 10], [25, 3], [19, 7]], c); });
  d(function (o) { o.e(12, 12.5, 4, 4, ventre).e(20, 12.5, 4, 4, ventre).r(11, 11, 3, 4, N).r(19, 11, 3, 4, N).p("#FFFFFF", 11, 11, 12, 11, 19, 11, 20, 11).r(15, 14, 2, 2, "#E8A32E").p("#B4701B", 15, 16); });
}
var DESSINS = {
  elephant: function (b, d, oeil) {
    var g = "#9FA6BD";
    b(function (o) { o.r(2, 17, 1, 5, g); });
    b(function (o) { o.r(5, 24, 4, 6, teinte(g, .76)).r(14, 24, 4, 6, teinte(g, .76)); });
    b(function (o) { o.e(12, 19.5, 9, 7, g).r(7, 25, 4, 5, g).r(16, 25, 4, 5, g); });
    d(function (o) { o.r(7, 29, 4, 1, "#EDE7DA").r(16, 29, 4, 1, "#EDE7DA"); });
    b(function (o) { o.r(6, 12, 8, 9, "#7B2D8C").r(6, 20, 8, 1, "#E8C547").r(6, 12, 1, 9, "#E8C547").r(13, 12, 1, 9, "#E8C547"); });
    d(function (o) { o.p("#E8C547", 9, 15, 10, 14, 11, 15, 10, 16, 10, 18); });
    b(function (o) { o.e(27, 17, 2.5, 4, g).e(27.5, 21, 2, 3, g).r(27, 23, 3, 2, g).r(29, 21, 1, 2, g); });
    b(function (o) { o.e(21.5, 12, 7, 7, g); });
    b(function (o) { o.f([[23, 18], [27, 19], [24, 20.5]], "#FFF7DD"); });
    b(function (o) { o.e(15.5, 12, 4, 6, teinte(g, .9)); });
    d(function (o) { o.e(15.5, 12.5, 2.2, 4, "#E7A9B4").p("#F08A9A", 21, 15, 22, 15); });
    oeil(23, 11);
    b(function (o) { o.r(19, 4, 6, 2, "#E8C547").p("#E8C547", 19, 3, 21, 3, 22, 3, 24, 3); });
    d(function (o) { o.p("#C0392B", 21, 4).p("#2F7FD0", 23, 4); });
  },
  mosaique: function (b, d, oeil, fond) {
    b(function (o) { o.e(20, 10, 8.5, 8.5, "#EBC24A"); });
    b(function (o) { o.f([[1, 14], [12, 17], [12, 24], [3, 25]], "#2E9E7B"); });
    b(function (o) { o.r(13, 27, 2, 3, "#D9702E").r(18, 27, 2, 3, "#D9702E"); });
    b(function (o) { o.e(16, 20, 8, 7.5, "#2F74C0").e(20, 11, 5.5, 5.5, "#2F74C0"); });
    d(function (o) { o.e(19, 22, 4, 4.5, "#F1E6CC"); });
    b(function (o) { o.e(11, 20, 5, 4, "#7B3FA0"); });
    b(function (o) { o.f([[25, 9], [30, 12], [25, 14]], "#E8842E"); });
    // les tesselles : un joint clair tous les trois pixels, et des carreaux un peu plus clairs ou plus sombres
    for (var i = 0; i < T * T; i++) {
      var x = i % T, y = Math.floor(i / T), c = fond[i];
      if (!c || c === N) continue;
      if (x % 3 === 0 || y % 3 === 0) fond[i] = teinte(c, .72);
      else { var k = (Math.floor(x / 3) * 7 + Math.floor(y / 3) * 5) % 4; fond[i] = k === 0 ? teinte(c, 1.3) : k === 1 ? teinte(c, 1.12) : c; }
    }
    d(function (o) { o.r(20, 9, 4, 4, "#FFF7DD"); }); oeil(22, 9);
  },
  ecolier: function (b, d) {
    chouette(b, d, "#A8703F", "#F0D9B0", "#7A4B28");
    b(function (o) { o.r(9, 21, 13, 7, "#F4E6C0").r(8, 20, 2, 9, "#D9BE86").r(21, 20, 2, 9, "#D9BE86"); });
    d(function (o) { o.r(12, 22, 7, 1, "#8A5A3A").r(12, 24, 8, 1, "#8A5A3A").r(12, 26, 5, 1, "#8A5A3A").r(12, 22, 1, 2, "#B3262E"); });
    b(function (o) { o.f([[23, 12], [31, 1], [31, 6], [25, 14]], "#F7F3EA"); });
    d(function (o) { o.p("#B9B2C4", 25, 11, 26, 10, 27, 8, 28, 7, 29, 5, 30, 4); });
  },
  chouette: function (b, d) {
    chouette(b, d, "#C9CEDC", "#FFFFFF", "#8F98B3");
    b(function (o) { o.f([[7, 9], [8, 6], [12, 4], [20, 4], [24, 6], [25, 9]], "#D9A441").r(15, 9, 2, 3, "#D9A441"); });
    d(function (o) { o.r(10, 5, 4, 1, "#F6E0A8").r(7, 8, 18, 1, "#A8761F"); });
    b(function (o) { o.r(10, 1, 12, 3, "#C0392B"); });
    d(function (o) { o.p("#E8705F", 11, 1, 13, 1, 15, 1, 17, 1, 19, 1, 11, 2, 13, 2, 15, 2, 17, 2, 19, 2); });
    b(function (o) { o.r(24, 24, 6, 1, "#6B7A2E").e(26, 22.5, 1.5, 1.5, "#8FAF4A").e(28.5, 26, 1.5, 1.5, "#8FAF4A").e(30, 22.5, 1.5, 1.5, "#8FAF4A"); });
  },
  louve: function (b, d, oeil) {
    var g = "#8B8FA3";
    b(function (o) { o.e(4, 17, 3, 5, g).e(3, 13, 2, 3, "#EDEDF2"); });
    b(function (o) { o.r(7, 24, 3, 6, teinte(g, .72)).r(16, 24, 3, 6, teinte(g, .72)); });
    b(function (o) { o.e(13, 21, 8, 5.5, g).r(9, 24, 3, 6, g).r(18, 23, 3, 7, g); });
    d(function (o) { o.r(9, 29, 3, 1, "#EDEDF2").r(18, 29, 3, 1, "#EDEDF2"); });
    b(function (o) { o.f([[7, 16], [18, 15], [19, 22], [11, 25], [6, 24]], "#B3262E"); });
    d(function (o) { o.f([[7, 22], [11, 24], [18, 21], [19, 22], [11, 25.5], [6, 24]], "#E8C547").r(10, 18, 1, 4, "#8A1C24").r(14, 17, 1, 5, "#8A1C24"); });
    b(function (o) { o.f([[14, 9], [14, 1], [20, 6]], g).f([[21, 6], [26, 1], [26, 9]], g); });
    d(function (o) { o.f([[15, 7], [15, 3], [18, 6]], "#E7A9B4").f([[23, 6], [25, 3], [25, 7]], "#E7A9B4"); });
    b(function (o) { o.e(20, 12, 7.5, 6.5, g).e(25.5, 14.5, 4, 3, "#EDEDF2"); });
    d(function (o) { o.e(22, 16, 4, 2.3, "#EDEDF2").r(28, 12, 2, 2, N).p(N, 25, 16, 26, 16, 27, 16).p("#F08A9A", 18, 15, 19, 15); });
    oeil(21, 11);
    b(function (o) { o.p("#5E9E3F", 14, 7, 15, 6, 16, 7, 17, 6, 18, 6, 19, 7, 20, 6, 21, 6, 22, 7, 23, 6, 24, 6, 25, 7).p("#8FC95C", 15, 7, 18, 7, 21, 7, 24, 7); });
  },
  ostrakon: function (b, d) {
    var c = "#E2703A";
    b(function (o) { o.r(5, 25, 2, 4, c).r(9, 26, 2, 4, c).r(21, 26, 2, 4, c).r(25, 25, 2, 4, c); });
    // le tesson de poterie qui lui sert de coquille
    b(function (o) { o.f([[7, 19], [5, 10], [9, 4], [15, 5], [19, 1], [26, 6], [27, 14], [24, 19]], "#C8743C"); });
    d(function (o) { o.f([[7, 11], [10, 6], [15, 7], [19, 3], [24, 7], [25, 10]], "#2B2430");
      // ΘΕΜ, le début du nom de Thémistocle, gravé
      var g = "#F6E0B8";
      o.r(8, 12, 3, 1, g).r(8, 16, 3, 1, g).r(7, 13, 1, 3, g).r(11, 13, 1, 3, g).p(g, 9, 14);
      o.r(13, 12, 1, 5, g).r(14, 12, 2, 1, g).p(g, 14, 14).r(14, 16, 2, 1, g);
      o.r(18, 12, 1, 5, g).r(22, 12, 1, 5, g).p(g, 19, 13, 20, 14, 21, 13); });
    b(function (o) { o.e(16, 23.5, 9, 5, c); });
    b(function (o) { o.e(3.5, 20, 3.5, 4, c); }); b(function (o) { o.e(28.5, 20, 3.5, 4, c); });
    d(function (o) { o.f([[2, 15], [4.5, 20], [6, 15]], N).f([[26, 15], [28.5, 20], [30, 15]], N); });
    b(function (o) { o.e(12.5, 21, 2.5, 3, "#FFFFFF"); }); b(function (o) { o.e(19.5, 21, 2.5, 3, "#FFFFFF"); });
    d(function (o) { o.r(12, 20, 2, 3, N).r(19, 20, 2, 3, N).p("#FFFFFF", 12, 20, 19, 20).r(14, 26, 4, 1, N).p(N, 13, 25, 18, 25).p("#F7B08A", 9, 25, 10, 25, 21, 25, 22, 25); });
  },
  coq: function (b, d, oeil) {
    b(function (o) { o.e(5, 14, 4, 6, "#2F5DA8").e(3.5, 19, 2.5, 5, "#C0392B").e(8, 15, 3, 6, "#F4F1E8"); });
    b(function (o) { o.r(12, 27, 2, 3, "#E8A32E").r(18, 27, 2, 3, "#E8A32E").r(20, 29, 2, 1, "#E8A32E").r(14, 29, 2, 1, "#E8A32E"); });
    b(function (o) { o.e(15, 21, 8.5, 6.5, "#C9702E").e(20, 15, 5, 7, "#E8A948"); });
    b(function (o) { o.e(12, 21, 5, 3.8, "#8A3F22"); });
    d(function (o) { o.r(9, 22, 6, 1, "#C9702E").r(10, 24, 4, 1, "#C9702E"); });
    b(function (o) { o.e(20.5, 11, 5.5, 5, "#F0BC5E"); });
    b(function (o) { o.f([[26, 10], [31, 12], [26, 14]], "#E8842E"); });
    b(function (o) { o.e(25, 16.5, 1.7, 2.7, "#D8433A"); });
    b(function (o) { o.f([[14, 9], [15, 4], [19, 1], [24, 1], [28, 4], [27, 7], [24, 5], [26, 9]], "#D0342C"); });
    d(function (o) { o.r(14, 8, 12, 1, "#8F1F1C").r(17, 4, 3, 1, "#EE6A5C"); });
    b(function (o) { o.e(17, 7, 2, 2, "#2F5DA8"); }); d(function (o) { o.r(16, 6, 2, 2, "#FFFFFF"); }); oeil(21, 10);
  },
  abeille: function (b, d, oeil) {
    b(function (o) { o.e(9, 9, 4, 6, "#DDF0FA"); }); b(function (o) { o.e(15, 8, 4, 6.5, "#EFF9FF"); });
    d(function (o) { o.p("#A9CBE0", 9, 7, 9, 8, 10, 9, 10, 10, 15, 5, 15, 6, 16, 7, 16, 8); });
    b(function (o) { o.f([[1, 20], [5, 17], [5, 22]], "#4A3526"); });
    b(function (o) { o.r(11, 25, 2, 3, "#4A3526").r(16, 25, 2, 3, "#4A3526"); });
    b(function (o) { o.e(12, 19, 8.5, 6.5, "#F2C230"); });
    d(function (o) { [[7, 14, 10], [11, 13, 12], [15, 14, 11]].forEach(function (z) { o.r(z[0], z[1], 2, z[2], "#4A2E1C"); }); });
    b(function (o) { o.e(17.5, 20, 2, 5, "#FFF3D0"); });
    b(function (o) { o.e(23, 17, 6, 6, "#F6D050"); });
    d(function (o) { o.p("#F08A6E", 21, 20, 22, 20).p(N, 25, 20, 26, 20); });
    oeil(24, 16);
    b(function (o) { o.f([[13, 12], [17, 7], [23, 4], [28, 7], [31, 12], [23, 10]], "#26262E"); });
    d(function (o) { o.p("#E8C547", 15, 11, 17, 10, 19, 9, 25, 9, 27, 10, 29, 11); });
    b(function (o) { o.e(23, 8, 1.7, 1.7, "#D0342C"); }); d(function (o) { o.p("#FFFFFF", 22, 7).p("#2F5DA8", 23, 7); });
  },
  herisson: function (b, d, oeil) {
    var c = "#7A5236";
    b(function (o) { o.r(28, 6, 1, 23, "#A8763F").f([[26.5, 7], [28.5, 1], [30.5, 7]], "#C9D0DC"); });
    b(function (o) { o.f([[1, 27], [3, 23], [0, 20], [4, 18], [2, 14], [6, 13], [5, 8], [9, 9], [11, 5], [14, 8], [18, 5], [19, 9], [23, 9], [22, 14], [22, 28], [4, 28]], c); });
    d(function (o) { o.p("#B98A5E", 6, 17, 7, 16, 9, 13, 10, 12, 13, 11, 14, 10, 5, 22, 6, 21, 9, 19, 10, 18, 12, 16, 13, 15, 8, 25, 9, 24, 11, 22, 12, 21, 17, 10, 18, 9); });
    b(function (o) { o.r(9, 27, 4, 3, "#E9C39A").r(18, 27, 4, 3, "#E9C39A"); });
    // le pantalon rayé, sans culotte de noble
    b(function (o) { o.r(9, 24, 13, 4, "#F4F1E8"); });
    d(function (o) { [10, 13, 16, 19].forEach(function (x) { o.r(x, 24, 1, 4, "#2F5DA8"); }); });
    b(function (o) { o.e(19, 18.5, 6, 6.5, "#EBC9A2").e(24, 20, 3, 2.5, "#F3D9B8"); });
    d(function (o) { o.r(26, 18, 2, 2, N).p(N, 22, 22, 23, 22).p("#F08A7E", 17, 21, 18, 21); });
    oeil(20, 17);
    b(function (o) { o.e(27.5, 24, 2, 2, "#EBC9A2"); });
    b(function (o) { o.e(13, 13, 3.6, 3.6, "#D0342C"); });
    d(function (o) { o.r(12, 11, 2, 4, "#F4F1E8").r(11, 12, 4, 2, "#F4F1E8").r(12, 12, 2, 2, "#2F5DA8"); });
  },
  // ---------- la géographie ----------
  tigre: function (b, d, oeil) {
    var c = "#EE8E32", n = "#3A2430";
    b(function (o) { o.r(3, 12, 3, 9, c).r(4, 10, 4, 3, c).r(5, 19, 4, 3, c); });
    d(function (o) { o.r(3, 14, 3, 1, n).r(3, 17, 3, 1, n).r(6, 10, 2, 3, n); });
    b(function (o) { o.r(8, 25, 3, 5, teinte(c, .76)).r(17, 25, 3, 5, teinte(c, .76)); });
    b(function (o) { o.e(14, 21.5, 8, 5.5, c).r(10, 24, 4, 6, c).r(18, 24, 4, 6, c); });
    d(function (o) { o.r(9, 16, 1, 4, n).r(12, 16, 1, 5, n).r(15, 16, 1, 4, n).r(10, 27, 4, 1, n).r(18, 27, 4, 1, n).r(10, 29, 4, 1, "#FFF3DC").r(18, 29, 4, 1, "#FFF3DC"); });
    b(function (o) { o.e(15, 5, 2.7, 2.7, c).e(26, 5, 2.7, 2.7, c); }); d(function (o) { o.r(14, 4, 2, 2, "#F6C3A0").r(25, 4, 2, 2, "#F6C3A0"); });
    b(function (o) { o.e(20.5, 12, 8.5, 7.5, c); });
    d(function (o) { o.e(21.5, 16, 5, 3, "#FFF3DC").r(20, 5, 2, 3, n).r(17, 6, 1, 2, n).r(24, 6, 1, 2, n).r(12, 11, 3, 1, n).r(12, 14, 3, 1, n).r(27, 11, 2, 1, n).r(27, 14, 2, 1, n).r(21, 14, 2, 1, "#D8577A").p(n, 20, 16, 21, 17, 22, 17, 23, 16); });
    oeil(17, 11); oeil(24, 11);
    // la foule : une guirlande de petites têtes autour du cou
    b(function (o) { o.r(13, 20, 15, 2, "#2E9E7B"); }); d(function (o) { [14, 17, 20, 23, 26].forEach(function (x, i) { o.r(x, 20, 1, 1, i % 2 ? "#C98E62" : "#F7D7BC").r(x, 21, 1, 1, "#FFC83D"); }); });
  },
  tortue: function (b, d, oeil, fond, retourne) {
    var v = "#7DB56A", H = ["#3E86D0", "#7DB6EE"], F = ["#E8843A", "#F6B27A"], G = retourne ? F : H, R = retourne ? H : F;
    b(function (o) { o.r(4, 26, 4, 4, v).r(18, 26, 4, 4, v).f([[0, 27], [4, 24], [4, 28]], v); });
    b(function (o) { o.e(27, 21, 4.5, 4.5, v).r(22, 22, 4, 5, v); }); oeil(28, 19); d(function (o) { o.p("#F08A7E", 26, 23).p(N, 29, 23, 30, 23); });
    // la carapace : une pyramide des âges, les hommes à gauche, les femmes à droite
    [[1, 11], [1, 10], [1, 8], [1, 6], [1, 4], [1, 2]].forEach(function (z, i) {
      var y = 24 - i * 4, l = z[1];
      b(function (o) { o.r(13 - l, y, l, 3, G[0]).r(13, y, l, 3, R[0]); });
      d(function (o) { o.r(13 - l, y, l, 1, G[1]).r(13, y, l, 1, R[1]).r(13, y, 1, 3, N); });
    });
  },
  grue: function (b, d, oeil) {
    b(function (o) { o.r(12, 24, 1, 6, "#4A3F52").r(16, 24, 1, 6, "#4A3F52").r(13, 29, 1, 1, "#4A3F52").r(17, 29, 2, 1, "#4A3F52"); });
    b(function (o) { o.e(5, 21, 4, 4, "#3A3344"); });
    b(function (o) { o.e(13, 19, 8, 5.5, "#F8F6F2"); }); b(function (o) { o.e(11, 19, 5, 3.3, "#E4E0EA"); }); d(function (o) { o.r(5, 20, 4, 1, "#3A3344").r(6, 22, 4, 1, "#3A3344"); });
    b(function (o) { o.r(18, 8, 3, 11, "#3A3344").e(21, 7, 4, 4, "#F8F6F2"); });
    b(function (o) { o.f([[25, 6], [31, 8], [25, 9]], "#C9A25A"); });
    b(function (o) { o.r(19, 2, 5, 2, "#D8342C"); }); oeil(22, 6);
    // une canne et des lunettes : la population vieillit
    d(function (o) { o.r(21, 5, 4, 1, "#C9971B").r(20, 5, 1, 5, "#C9971B").r(21, 9, 4, 1, "#C9971B").r(25, 5, 1, 5, "#C9971B"); });
    b(function (o) { o.r(26, 17, 1, 13, "#A8703F").r(23, 16, 4, 1, "#A8703F").r(23, 17, 1, 1, "#A8703F"); }); b(function (o) { o.e(21, 20, 3, 1.6, "#F8F6F2"); });
  },
  jaguar: function (b, d, oeil) {
    var c = "#E0A93C", n = "#4A2E1C";
    b(function (o) { o.r(2, 13, 3, 9, c).r(3, 20, 5, 3, c); }); d(function (o) { o.r(2, 13, 3, 2, n).r(2, 17, 3, 1, n); });
    b(function (o) { o.r(7, 25, 3, 5, teinte(c, .76)).r(17, 25, 3, 5, teinte(c, .76)); });
    b(function (o) { o.e(13, 21.5, 8.5, 5.5, c).r(9, 24, 4, 6, c).r(18, 24, 4, 6, c); });
    d(function (o) { [[9, 21], [13, 22], [17, 21], [11, 24], [16, 25], [10, 27], [19, 27]].forEach(function (z) { o.r(z[0], z[1], 2, 2, n).p("#F3CF7E", z[0] + 1, z[1] + 1); }); });
    // la forêt sur son dos
    [[5, 15, 3.5, "#2F7D3B"], [15, 14, 3.5, "#2F7D3B"], [10, 12, 4.5, "#4FA64A"]].forEach(function (z) { b(function (o) { o.r(z[0] - 1, z[1], 2, 6, "#7A4B28").e(z[0], z[1] - 1, z[2], z[2], z[3]); }); });
    b(function (o) { o.e(19, 8, 2.5, 2.5, c).e(27.5, 8, 2.5, 2.5, c); });
    b(function (o) { o.e(23, 14, 7, 6.5, c); });
    d(function (o) { o.e(24, 17.5, 4, 2.5, "#FFF3DC").r(20, 9, 2, 1, n).r(24, 9, 2, 1, n).r(17, 13, 1, 2, n).r(28, 12, 1, 2, n).r(23, 16, 2, 1, "#8A3F4A").p(n, 22, 18, 23, 19, 24, 19, 25, 18); });
    oeil(20, 12); oeil(26, 12);
  },
  silure: function (b, d, oeil) {
    var c = "#5E7FA8";
    b(function (o) { o.f([[0, 12], [6, 17], [6, 22], [0, 27], [2, 19]], c); });
    b(function (o) { o.f([[9, 14], [13, 7], [18, 12]], "#43608A"); });
    b(function (o) { o.e(16, 19, 13, 8, c); });
    d(function (o) { o.e(18, 23, 9, 3.3, "#DCE6F0"); });
    b(function (o) { o.e(13, 24, 3.5, 2, "#43608A"); });
    // la faille : le séisme
    d(function (o) { o.p("#FFC83D", 8, 14, 9, 15, 8, 16, 9, 17, 10, 18, 9, 19, 8, 20, 9, 21).p("#E8622C", 9, 14, 10, 15, 9, 16, 10, 17, 11, 18, 10, 19, 9, 20, 10, 21); });
    d(function (o) { o.r(20, 23, 7, 1, N).p(N, 19, 22, 27, 22).p("#F08A9A", 18, 20, 19, 20); });
    oeil(23, 16);
    b(function (o) { o.r(28, 20, 2, 1, "#2F4567").r(30, 21, 1, 4, "#2F4567"); }); b(function (o) { o.r(17, 25, 1, 3, "#2F4567").r(18, 28, 2, 1, "#2F4567"); });
    // le casque des exercices d'alerte
    b(function (o) { o.e(20, 10, 6, 4, "#F6F3EC").r(13, 11, 14, 2, "#E8622C"); }); d(function (o) { o.r(19, 7, 2, 4, "#E8622C").r(21, 15, 4, 5, "#FFFFFF"); }); oeil(23, 16);
  },
  boto: function (b, d, oeil) {
    var c = "#EE9DB4";
    b(function (o) { o.f([[0, 9], [6, 13], [8, 18], [3, 17], [0, 20], [2, 14]], c); });
    b(function (o) { o.f([[11, 13], [14, 6], [18, 12]], teinte(c, .82)); });
    b(function (o) { o.e(13, 18, 8.5, 6, c).e(20, 15.5, 6.5, 6, c); });
    b(function (o) { o.r(25, 17, 6, 2, c); }); d(function (o) { o.r(25, 19, 5, 1, N).e(15, 21.5, 6, 2, "#FBDDE4").p("#D8577A", 19, 18, 20, 18); });
    b(function (o) { o.f([[13, 21], [18, 21], [12, 27]], teinte(c, .82)); });
    oeil(22, 14);
    // la batée du chercheur d'or, et l'eau souillée
    b(function (o) { o.f([[17, 23], [30, 23], [27, 28], [20, 28]], "#8C5A34"); }); d(function (o) { o.r(18, 23, 11, 2, "#5C7F8C").p("#FFC83D", 20, 23, 22, 24, 24, 23, 26, 24, 28, 23).p("#FFF0A8", 23, 23, 27, 23); });
    b(function (o) { o.r(1, 28, 16, 2, "#4E9CC4"); }); d(function (o) { o.r(3, 28, 4, 1, "#A8DDF0").r(11, 28, 3, 1, "#A8DDF0"); });
  },
  poulpe: function (b, d) {
    var c = "#8E5BB5";
    [[3, 24, 3, 4], [9, 26, 3, 3], [20, 26, 3, 3], [26, 24, 3, 4]].forEach(function (z) { b(function (o) { o.e(z[0] + 1.5, z[1] + 1, z[2], z[3], c); }); });
    b(function (o) { o.e(15.5, 26, 3, 3.5, c); });
    b(function (o) { o.e(16, 19, 10, 8, c); });
    d(function (o) { o.p("#D9B8EE", 4, 26, 5, 28, 10, 28, 16, 28, 21, 28, 27, 26, 26, 28); });
    // les tours du quartier des affaires
    b(function (o) { o.r(8, 7, 5, 7, "#5B8FC0").r(19, 6, 5, 8, "#4A78A8").r(13, 2, 6, 12, "#7FB2DC"); });
    d(function (o) { [4, 6, 8, 10].forEach(function (y) { o.p("#FFF0A8", 14, y, 17, y); }); [9, 11].forEach(function (y) { o.p("#FFF0A8", 9, y, 11, y, 20, y, 22, y); }); o.r(15, 0, 1, 2, "#D8433A"); });
    b(function (o) { o.e(11.5, 19, 2.8, 3.3, "#FFFFFF"); }); b(function (o) { o.e(20.5, 19, 2.8, 3.3, "#FFFFFF"); });
    d(function (o) { o.r(11, 18, 2, 3, N).r(20, 18, 2, 3, N).p("#FFFFFF", 11, 18, 20, 18).r(15, 23, 3, 1, N).p("#F0A8C8", 8, 22, 9, 22, 23, 22, 24, 22); });
  },
  girafe: function (b, d, oeil) {
    var c = "#F0C04A", n = "#A8652C";
    b(function (o) { o.r(3, 19, 1, 5, n); });
    b(function (o) { o.r(7, 25, 3, 5, teinte(c, .76)).r(15, 25, 3, 5, teinte(c, .76)); });
    b(function (o) { o.e(11, 21.5, 7.5, 5, c).r(5, 24, 3, 6, c).r(13, 24, 3, 6, c); });
    d(function (o) { o.r(6, 20, 3, 2, n).r(10, 22, 3, 2, n).r(8, 18, 2, 1, n).r(5, 29, 3, 1, n).r(13, 29, 3, 1, n); });
    // le cou est un gratte-ciel
    b(function (o) { o.r(14, 7, 7, 16, "#6FA3CC"); });
    d(function (o) { [9, 12, 15, 18, 21].forEach(function (y, i) { o.r(15, y, 2, 2, i % 2 ? "#FFF0A8" : "#DDF0FA").r(18, y, 2, 2, i % 3 ? "#DDF0FA" : "#FFF0A8"); }); });
    b(function (o) { o.r(16, 0, 1, 4, n).r(20, 0, 1, 4, n); });
    b(function (o) { o.f([[15, 4], [10, 3], [14, 7]], c).e(20, 6.5, 5.5, 4.2, c).e(25, 8.5, 3.5, 2.8, "#F8DFA0"); });
    d(function (o) { o.p(n, 27, 7).r(25, 10, 3, 1, n).p("#F08A6E", 19, 9, 20, 9).r(17, 4, 2, 1, n); }); oeil(21, 5);
  },
  escargot: function (b, d, oeil) {
    var c = "#E3B98A";
    b(function (o) { o.r(25, 10, 1, 8, c).r(29, 11, 1, 7, c).e(25.5, 9.5, 1.6, 1.6, c).e(29.5, 10.5, 1.6, 1.6, c); });
    b(function (o) { o.r(2, 27, 25, 3, c).e(26, 21.5, 4.5, 5.5, c).r(22, 24, 7, 6, c); });
    d(function (o) { o.r(3, 29, 24, 1, teinte(c, .76)).p("#F08A7E", 24, 23, 25, 23).p(N, 28, 24, 29, 24); }); oeil(27, 19);
    b(function (o) { o.e(12.5, 19.5, 10.5, 8.5, "#79A860"); });
    // la ville s'étale sur la coquille : le centre, puis les pavillons
    d(function (o) { o.e(12.5, 20, 7, 5.5, "#C9C2B4").r(5, 20, 15, 1, "#6B6676").r(12, 15, 1, 11, "#6B6676").p("#FFFFFF", 7, 20, 10, 20, 15, 20, 18, 20); });
    b(function (o) { o.r(8, 6, 4, 9, "#5B8FC0").r(13, 9, 4, 6, "#7FB2DC"); }); d(function (o) { o.p("#FFF0A8", 9, 8, 9, 10, 10, 12, 14, 11, 15, 13); });
    [[3, 16], [18, 13], [16, 22], [6, 23]].forEach(function (z) { b(function (o) { o.r(z[0], z[1], 3, 2, "#FFF3DC").r(z[0], z[1] - 1, 3, 1, "#D8553A"); }); });
  },
  // ---------- les évolutions : le même animal, avec la suite du chapitre ----------
  elephant2: function (b, d, oeil, fond) {
    // les trois bannières des petits-fils de Charlemagne
    [[4, "#C0392B"], [8, "#E8C547"], [12, "#2F74C0"]].forEach(function (z) {
      b(function (o) { o.r(z[0], 2, 1, 11, "#8A5A3A").r(z[0] - 3 + 1, 3, 2, 5, z[1]); });
      d(function (o) { o.r(z[0] - 2, 3, 2, 1, teinte(z[1], 1.4)); });
    });
    DESSINS.elephant(b, d, oeil, fond);
    b(function (o) { o.r(3, 11, 4, 12, "#C0392B").r(7, 11, 4, 12, "#E8C547").r(11, 11, 4, 12, "#2F74C0"); });
    d(function (o) { o.r(3, 22, 12, 1, "#FFF7DD").r(3, 11, 12, 1, "#FFF7DD").r(6, 12, 1, 10, N).r(10, 12, 1, 10, N).p("#FFF7DD", 4, 16, 5, 17, 8, 16, 9, 17, 12, 16, 13, 17); });
    b(function (o) { o.f([[22, 18], [30, 17], [25, 21]], "#FFF7DD"); });
    b(function (o) { o.r(18, 4, 8, 2, "#E8C547").r(18, 2, 1, 2, "#E8C547").r(21, 1, 2, 3, "#E8C547").r(25, 2, 1, 2, "#E8C547"); });
    d(function (o) { o.p("#C0392B", 20, 5).p("#2F7FD0", 24, 5).p("#FFF7DD", 22, 4); });
  },
  chouette2: function (b, d, oeil, fond) {
    // les ailes ouvertes, puis la trière devant
    b(function (o) { o.f([[9, 20], [0, 8], [1, 18], [6, 24]], "#8F98B3"); }); b(function (o) { o.f([[23, 20], [31, 8], [31, 18], [26, 24]], "#8F98B3"); });
    d(function (o) { o.p("#DDE2EE", 2, 13, 3, 15, 4, 17, 29, 13, 28, 15, 27, 17); });
    DESSINS.chouette(b, d, oeil, fond);
    d(function (o) { for (var y = 27; y < 32; y++) for (var x = 0; x < T; x++) fond[y * T + x] = null; });
    b(function (o) { o.f([[2, 22], [4, 24], [27, 24], [31, 27], [26, 29], [5, 29], [1, 25]], "#9A5B32").r(1, 17, 2, 7, "#9A5B32").r(2, 16, 3, 2, "#9A5B32"); });
    d(function (o) { o.r(4, 24, 23, 1, "#D9A441").r(28, 27, 3, 1, "#D9A441").r(23, 25, 3, 2, "#FFFFFF").r(24, 25, 1, 2, N); });
    [6, 10, 14, 18].forEach(function (x) { d(function (o) { o.p("#F0D9B0", x + 1, 26, x, 27, x, 28, x - 1, 29, x - 1, 30); }); });
    d(function (o) { o.r(0, 30, 32, 2, "#3F8FC4").p("#A8DDF0", 3, 30, 4, 30, 12, 31, 13, 31, 20, 30, 21, 30, 28, 31, 29, 31); });
  },
  coq2: function (b, d, oeil, fond) {
    // la queue en éventail tricolore
    [[[9, 21], [2, 1], [8, 3], [13, 18], "#C0392B"], [[9, 22], [0, 7], [4, 4], [12, 19], "#F4F1E8"], [[9, 24], [0, 16], [0, 9], [12, 20], "#2F5DA8"]].forEach(function (z) { b(function (o) { o.f(z.slice(0, 4), z[4]); }); });
    b(function (o) { o.r(12, 27, 2, 3, "#E8A32E").r(18, 27, 2, 3, "#E8A32E").r(20, 29, 2, 1, "#E8A32E").r(14, 29, 2, 1, "#E8A32E"); });
    b(function (o) { o.e(15, 21, 8.5, 6.5, "#C9702E").e(20, 16, 5.5, 7.5, "#E8A948"); });
    b(function (o) { o.e(11, 20, 5.5, 4, "#8A3F22"); }); d(function (o) { o.r(7, 21, 7, 1, "#C9702E").r(8, 23, 5, 1, "#C9702E"); });
    // l'écharpe tricolore
    d(function (o) { for (var i = 0; i < 5; i++) o.p("#2F5DA8", 15 + i, 17 + i).p("#2F5DA8", 16 + i, 17 + i).p("#FFFFFF", 17 + i, 17 + i, 18 + i, 17 + i).p("#D0342C", 19 + i, 17 + i, 20 + i, 17 + i); });
    b(function (o) { o.e(20.5, 11, 5.5, 5, "#F0BC5E"); }); b(function (o) { o.f([[26, 10], [31, 12], [26, 14]], "#E8842E"); }); b(function (o) { o.e(25, 16.5, 1.7, 2.7, "#D8433A"); });
    b(function (o) { o.f([[14, 9], [15, 4], [19, 1], [24, 1], [28, 4], [27, 7], [24, 5], [26, 9]], "#D0342C"); });
    d(function (o) { o.r(14, 8, 12, 1, "#8F1F1C").r(17, 4, 3, 1, "#EE6A5C"); });
    b(function (o) { o.e(17, 7, 2, 2, "#2F5DA8"); }); d(function (o) { o.r(16, 6, 2, 2, "#FFFFFF"); }); oeil(21, 10);
  },
  tortue2: function (b, d, oeil, fond, retourne) {
    var v = "#6BA05C", H = ["#3E86D0", "#7DB6EE"], F = ["#E8843A", "#F6B27A"], G = retourne ? F : H, R = retourne ? H : F;
    b(function (o) { o.r(4, 26, 4, 4, v).r(17, 26, 4, 4, v).f([[0, 27], [4, 24], [4, 28]], v); });
    b(function (o) { o.r(3, 24, 20, 3, v); });
    b(function (o) { o.e(27, 18, 4.5, 4.5, v).f([[20, 27], [23, 18], [28, 21], [24, 27]], v); });
    // le bas de la pyramide rétrécit, le haut s'élargit
    [5, 6, 8, 10, 9, 7, 4].forEach(function (l, i) {
      var y = 23 - i * 3;
      b(function (o) { o.r(12 - l, y, l, 2, G[0]).r(12, y, l, 2, R[0]); });
      d(function (o) { o.r(12 - l, y, l, 1, G[1]).r(12, y, l, 1, R[1]).r(12, y, 1, 2, N); });
    });
    oeil(28, 16);
    d(function (o) { o.r(26, 15, 5, 1, "#F2D16B").r(26, 15, 1, 5, "#F2D16B").r(30, 15, 1, 5, "#F2D16B").r(26, 19, 5, 1, "#F2D16B").r(24, 16, 2, 1, "#F2D16B").p(N, 29, 21, 30, 21).r(26, 14, 4, 1, "#FFFFFF"); });
  },
  jaguar2: function (b, d, oeil, fond) {
    DESSINS.jaguar(b, d, oeil, fond);
    // la forêt a repris : un grand arbre et un ara
    b(function (o) { o.r(4, 13, 3, 6, "#7A4B28").r(10, 12, 3, 7, "#7A4B28"); });
    [[4, 11, 4.5, "#2F7D3B"], [14, 9, 4, "#2F7D3B"], [9, 6, 6, "#4FA64A"]].forEach(function (z) { b(function (o) { o.e(z[0], z[1], z[2], z[2] * .9, z[3]); }); });
    d(function (o) { o.p("#A8DC8A", 6, 4, 8, 3, 10, 5, 7, 7, 12, 7, 3, 10, 14, 7).p("#F2C230", 5, 6, 11, 9, 2, 12); });
    b(function (o) { o.f([[17, 1], [21, 1], [21, 5], [16, 8]], "#D8433A"); }); d(function (o) { o.p("#2F74C0", 18, 5, 18, 4, 17, 6, 19, 4).p("#FFF3DC", 21, 2).p(N, 20, 2).p("#F2C230", 17, 5, 16, 7); });
    // sept feuilles autour du cou : les sept pays du pacte de Leticia
    b(function (o) { o.r(15, 21, 15, 2, "#25704A"); }); d(function (o) { for (var i = 0; i < 7; i++) o.r(16 + i * 2, 21, 1, 2, "#A8E07A"); });
  },
  poulpe2: function (b, d) {
    var c = "#8E5BB5", m = teinte(c, .82);
    // les liens entre les métropoles
    d(function (o) { o.p("#F2A62E", 6, 6, 8, 4, 10, 3, 12, 2, 20, 2, 22, 3, 24, 4, 26, 6, 1, 14, 1, 16, 1, 18, 30, 14, 30, 16, 30, 18); });
    // les bras portent chacun une ville
    [[[9, 24], [2, 20], [2, 14], [5, 14], [5, 18], [11, 20]], [[23, 24], [30, 20], [30, 14], [27, 14], [27, 18], [21, 20]]].forEach(function (z) { b(function (o) { o.f(z, c); }); });
    [[1, 28], [23, 28]].forEach(function (z) { b(function (o) { o.r(z[0], 25, 8, 3, c); }); });
    [[1, 7, "#5B8FC0"], [25, 7, "#4A9A8C"], [1, 20, "#D98A3A"], [25, 20, "#C8586E"]].forEach(function (z) {
      b(function (o) { o.r(z[0], z[1] + 2, 2, 4, z[2]).r(z[0] + 2, z[1] - 1, 2, 7, teinte(z[2], 1.25)).r(z[0] + 4, z[1] + 1, 2, 5, z[2]); });
      d(function (o) { o.p("#FFF0A8", z[0] + 2, z[1] + 1, z[0] + 3, z[1] + 3, z[0], z[1] + 4, z[0] + 5, z[1] + 3); });
    });
    [[8, 25], [13, 27], [18, 25]].forEach(function (z) { b(function (o) { o.e(z[0] + 2.5, z[1] + 1.5, 2.8, 3, m); }); });
    b(function (o) { o.r(11, 6, 3, 9, "#5B8FC0").r(18, 5, 3, 10, "#4A78A8").r(14, 1, 4, 13, "#7FB2DC"); });
    d(function (o) { [3, 5, 7, 9].forEach(function (y) { o.p("#FFF0A8", 15, y, 16, y); }); [8, 10].forEach(function (y) { o.p("#FFF0A8", 12, y, 19, y); }); });
    b(function (o) { o.e(16, 19.5, 7.5, 7.5, c); });
    b(function (o) { o.e(13, 19, 2.4, 3, "#FFFFFF"); }); b(function (o) { o.e(19, 19, 2.4, 3, "#FFFFFF"); });
    d(function (o) { o.r(13, 18, 2, 3, N).r(18, 18, 2, 3, N).p("#FFFFFF", 13, 18, 18, 18).r(15, 24, 3, 1, N).p(N, 14, 23, 18, 23); });
  },
  mosaique2: function (b, d, oeil, fond) {
    // la queue en éventail, dessinée avant : elle reçoit aussi les tesselles
    b(function (o) { o.f([[10, 22], [0, 6], [6, 3], [13, 18]], "#7B3FA0"); }); b(function (o) { o.f([[10, 24], [0, 15], [0, 8], [12, 21]], "#2F74C0"); });
    DESSINS.mosaique(b, d, oeil, fond);
    b(function (o) { o.r(15, 4, 11, 2, "#E8C547").r(15, 2, 2, 2, "#E8C547").r(20, 1, 2, 3, "#E8C547").r(24, 2, 2, 2, "#E8C547"); });
    d(function (o) { o.p("#C0392B", 17, 5, 23, 5).p("#2E9E7B", 20, 5).p("#FFF7DD", 14, 7, 14, 9, 27, 7).p("#FFF7DD", 26, 8); });
    // le code ouvert
    b(function (o) { o.f([[13, 21], [22, 23], [31, 21], [31, 29], [22, 31], [13, 29]], "#8A1C24"); });
    d(function (o) { o.f([[14, 20], [22, 22], [22, 29.5], [14, 28]], "#FFF7DD").f([[30, 20], [22, 22], [22, 29.5], [30, 28]], "#F3E3BC").r(22, 22, 1, 8, "#8A5A3A");
      [23, 25, 27].forEach(function (y) { o.r(16, y - 1, 5, 1, "#8A5A3A").r(24, y - 1, 5, 1, "#8A5A3A"); }); o.r(16, 22, 1, 2, "#C0392B"); });
  },
  ecolier2: function (b, d) {
    b(function (o) { o.f([[9, 16], [3, 29], [29, 29], [23, 16]], "#B3262E"); });
    chouette(b, d, "#A8703F", "#F0D9B0", "#7A4B28");
    b(function (o) { o.r(29, 4, 1, 26, "#8A5A3A").e(29.5, 3, 1.6, 1.6, "#E8C547"); });
    // le manteau de voyage, sa broche et le chapeau
    b(function (o) { o.f([[7, 17], [16, 20], [12, 29], [4, 29]], "#B3262E"); }); b(function (o) { o.f([[25, 17], [16, 20], [20, 29], [27, 29]], "#B3262E"); });
    d(function (o) { o.r(5, 28, 7, 1, "#E8C547").r(20, 28, 7, 1, "#E8C547"); }); b(function (o) { o.e(16, 20, 1.6, 1.6, "#E8C547"); });
    b(function (o) { o.f([[5, 17], [5, 8], [10, 2], [16, 0], [22, 2], [27, 8], [27, 17], [24, 17], [23, 9], [19, 6], [13, 6], [9, 9], [8, 17]], "#B3262E"); }); d(function (o) { o.p("#DA5A56", 9, 4, 10, 3, 11, 3, 12, 2, 13, 2, 7, 7, 7, 8).p("#E8C547", 13, 5, 14, 5, 15, 5, 16, 5, 17, 5, 18, 5, 11, 6, 12, 6, 19, 6, 20, 6); });
    // la lettre scellée de l'empereur
    b(function (o) { o.r(9, 22, 13, 7, "#F4E6C0"); });
    d(function (o) { o.p("#B99A62", 9, 22, 10, 23, 11, 24, 12, 24, 13, 25, 21, 22, 20, 23, 19, 24, 18, 24, 17, 25).r(14, 25, 3, 3, "#C0392B").p("#F08A7E", 14, 25); });
    b(function (o) { o.e(28.5, 21, 2.3, 2.8, "#7A4B28"); });
  },
  tigre2: function (b, d, oeil, fond) {
    // la ville derrière lui
    b(function (o) { o.r(0, 9, 5, 14, "#C98A5A").r(5, 4, 5, 18, "#7FB2DC").r(10, 1, 5, 18, "#5B8FC0"); });
    d(function (o) { [6, 8, 10, 12, 14].forEach(function (y) { o.p("#FFF0A8", 6, y, 8, y); }); [3, 5, 7, 9].forEach(function (y) { o.p("#FFF0A8", 11, y, 13, y); }); });
    DESSINS.tigre(b, d, oeil, fond);
    // les petites maisons serrées de l'exode rural
    [[1, 23, "#D9702E"], [5, 20, "#4A9A8C"], [9, 17, "#E8C547"], [6, 15, "#C8586E"]].forEach(function (z) {
      b(function (o) { o.r(z[0], z[1], 4, 3, z[2]).r(z[0] - 0, z[1] - 1, 4, 1, "#9AA2AE"); }); d(function (o) { o.r(z[0] + 1, z[1] + 1, 1, 2, N).p("#FFF0A8", z[0] + 3, z[1] + 1); });
    });
    b(function (o) { o.f([[17, 5], [18, 1], [20, 3], [21.5, 0], [23, 3], [25, 1], [26, 5]], "#E8C547"); }); d(function (o) { o.r(17, 4, 9, 1, "#D8433A"); });
  },
  grue2: function (b, d, oeil) {
    b(function (o) { o.r(9, 24, 1, 6, "#4A3F52").r(13, 24, 1, 6, "#4A3F52").r(10, 29, 1, 1, "#4A3F52").r(14, 29, 2, 1, "#4A3F52"); });
    b(function (o) { o.e(3.5, 21, 3.5, 4, "#3A3344"); });
    b(function (o) { o.e(10.5, 19, 8, 5.5, "#F8F6F2"); }); d(function (o) { o.r(3, 20, 4, 1, "#3A3344"); });
    b(function (o) { o.r(14, 8, 3, 11, "#3A3344").e(17, 7, 4, 4, "#F8F6F2"); });
    b(function (o) { o.f([[21, 6], [27, 8], [21, 9]], "#C9A25A"); }); oeil(18, 6);
    // la coiffe au cœur
    b(function (o) { o.r(12, 1, 9, 3, "#FFFFFF"); }); d(function (o) { o.p("#D8342C", 14, 1, 15, 1, 17, 1, 18, 1, 14, 2, 15, 2, 16, 2, 17, 2, 18, 2, 15, 3, 16, 3, 17, 3); });
    // la vieille grue, avec sa canne, abritée sous l'aile
    b(function (o) { o.r(23, 27, 1, 3, "#4A3F52").r(25, 27, 1, 3, "#4A3F52"); });
    b(function (o) { o.e(23.5, 24.5, 3.5, 3, "#D5D0DC"); }); b(function (o) { o.r(25, 18, 2, 5, "#77707F").e(26, 17, 2.8, 2.6, "#E9E6EE"); });
    b(function (o) { o.f([[28, 16], [31, 17.5], [28, 18.5]], "#C9A25A"); }); d(function (o) { o.r(25, 14, 2, 1, "#D8342C").r(26, 16, 1, 2, N); });
    b(function (o) { o.r(29, 22, 1, 8, "#A8703F").r(28, 21, 2, 1, "#A8703F"); });
    b(function (o) { o.f([[7, 16], [14, 15], [24, 21], [23, 24], [15, 23], [8, 22]], "#EAE6F0"); }); d(function (o) { o.p("#B9B2C4", 12, 20, 13, 20, 14, 21, 15, 21, 17, 21, 18, 22, 19, 22).p("#3A3344", 23, 21, 23, 22, 22, 23); });
  },
  louve2: function (b, d, oeil, fond) {
    DESSINS.louve(b, d, oeil, fond);
    // la toge blanche bordée de pourpre
    b(function (o) { o.f([[5, 15], [17, 14], [20, 22], [12, 27], [4, 25]], "#F7F3EA"); });
    d(function (o) { o.f([[4, 23], [12, 25], [19, 20], [20, 22], [12, 27], [4, 25]], "#7B2D8C").p("#CFC8D8", 8, 17, 8, 18, 9, 19, 9, 20, 12, 16, 12, 17, 13, 18, 13, 19, 14, 20); });
    b(function (o) { o.p("#E8C547", 13, 8, 14, 7, 15, 6, 16, 6, 17, 5, 18, 5, 19, 5, 20, 5, 21, 5, 22, 5, 23, 5, 24, 6, 25, 6, 26, 7, 14, 5, 17, 4, 23, 4, 26, 5); });
    // la table de bronze de l'édit : CCXII, 212
    b(function (o) { o.r(13, 22, 18, 8, "#B8783A"); }); d(function (o) { var g = "#FFF0C0"; o.r(13, 22, 18, 1, "#DDA45E");
      [14, 18].forEach(function (x) { o.r(x, 24, 3, 1, g).r(x, 28, 3, 1, g).r(x, 25, 1, 3, g); }); o.p(g, 22, 24, 24, 24, 22, 25, 24, 25, 23, 26, 22, 27, 24, 27, 22, 28, 24, 28).r(26, 24, 1, 5, g).r(28, 24, 1, 5, g); });
  },
  ostrakon2: function (b, d) {
    var c = "#E2703A";
    b(function (o) { o.r(5, 26, 2, 4, c).r(9, 27, 2, 3, c).r(21, 27, 2, 3, c).r(25, 26, 2, 4, c); });
    // les pinces levées : on vote à main levée
    b(function (o) { o.f([[7, 22], [2, 17], [3, 12], [6, 12], [6, 16], [11, 20]], c); }); b(function (o) { o.f([[25, 22], [30, 17], [29, 12], [26, 12], [26, 16], [21, 20]], c); });
    b(function (o) { o.e(4.5, 9, 3.7, 4.5, c); }); b(function (o) { o.e(27.5, 9, 3.7, 4.5, c); });
    d(function (o) { o.f([[2.5, 3], [4.5, 9], [6.5, 3]], N).f([[25.5, 3], [27.5, 9], [29.5, 3]], N); });
    // les gradins et l'assemblée
    b(function (o) { o.r(8, 16, 16, 4, "#E9E0CC").r(10, 13, 12, 3, "#F7F0DE"); }); d(function (o) { o.r(8, 18, 16, 1, "#B9AD92").r(10, 15, 12, 1, "#B9AD92"); });
    [[11, 8, "#2F74C0"], [15, 5, "#F7F3EA"], [19, 8, "#5E9E3F"]].forEach(function (z) {
      b(function (o) { o.r(z[0], z[1], 2, 2, "#E0A878").r(z[0], z[1] + 2, 2, 11 - z[1], z[2]).r(z[0] + 2, z[1] - 1, 1, 3, "#E0A878"); }); d(function (o) { o.r(z[0], z[1], 2, 1, "#5A3A28"); });
    });
    b(function (o) { o.e(16, 23.5, 10, 5.5, c); });
    b(function (o) { o.e(12.5, 21.5, 2.5, 3, "#FFFFFF"); }); b(function (o) { o.e(19.5, 21.5, 2.5, 3, "#FFFFFF"); });
    d(function (o) { o.r(12, 20, 2, 3, N).r(19, 20, 2, 3, N).p("#FFFFFF", 12, 20, 19, 20).r(14, 26, 4, 1, N).p(N, 13, 25, 18, 25).p("#F7B08A", 9, 25, 10, 25, 21, 25, 22, 25); });
  },
  abeille2: function (b, d, oeil, fond) {
    b(function (o) { o.e(5, 9, 4.5, 7, "#C9E6F5"); });
    DESSINS.abeille(b, d, oeil, fond);
    b(function (o) { o.p("#E8C547", 13, 12, 14, 11, 16, 11, 18, 10, 20, 10, 22, 10, 24, 10, 26, 10, 28, 11, 30, 12); });
    // le Code civil et sa balance
    b(function (o) { o.r(15, 22, 13, 9, "#B3262E"); }); d(function (o) { var g = "#F2D16B"; o.r(15, 22, 2, 9, "#7E1A22").r(17, 30, 11, 1, "#FFF7DD").r(22, 23, 1, 6, g).r(19, 24, 7, 1, g).p(g, 21, 29, 23, 29, 18, 26, 19, 26, 20, 26, 24, 26, 25, 26, 26, 26, 19, 25, 25, 25).p(g, 19, 27, 25, 27); });
    b(function (o) { o.r(12, 25, 3, 2, "#4A3526").r(28, 25, 2, 2, "#4A3526"); });
  },
  herisson2: function (b, d, oeil, fond) {
    DESSINS.herisson(b, d, oeil, fond);
    // le bonnet, la bannière, le bulletin et l'urne
    b(function (o) { o.f([[13, 13], [14, 8], [18, 5], [23, 7], [25, 13]], "#D0342C").e(14, 8, 2.2, 2.2, "#D0342C"); }); d(function (o) { o.r(14, 12, 11, 1, "#8F1F1C").p("#EE6A5C", 17, 7, 18, 7); });
    oeil(20, 17); d(function (o) { o.p("#F08A7E", 17, 20, 18, 20); });
    b(function (o) { o.r(20, 27, 11, 4, "#B9803F"); }); b(function (o) { o.r(19, 25, 13, 2, "#D9A05A"); });
    d(function (o) { o.r(23, 25, 7, 1, N).r(25, 28, 2, 3, "#F2D16B").r(25, 29, 1, 1, N); });
    b(function (o) { o.r(24, 21, 5, 4, "#FFFFFF"); }); d(function (o) { o.r(25, 22, 3, 1, "#2F5DA8").r(25, 24, 3, 1, "#D0342C"); });
    b(function (o) { o.e(22, 23.5, 1.9, 1.9, "#EBC9A2"); });
  },
  silure2: function (b, d, oeil, fond) {
    // la tour qui plie sans casser, posée sur des amortisseurs
    b(function (o) { o.r(4, 8, 8, 6, "#F7F0DE").r(5, 3, 6, 4, "#F7F0DE"); });
    b(function (o) { o.f([[1, 9], [4, 6], [12, 6], [15, 9]], "#C0392B"); }); b(function (o) { o.f([[2, 4], [7, 0], [9, 0], [14, 4]], "#C0392B"); });
    d(function (o) { o.r(5, 10, 2, 2, "#5B8FC0").r(9, 10, 2, 2, "#5B8FC0").r(7, 4, 2, 2, "#5B8FC0"); });
    b(function (o) { o.p("#9AA2AE", 5, 13, 6, 14, 5, 15, 6, 16, 10, 13, 11, 14, 10, 15, 11, 16); });
    DESSINS.silure(b, d, oeil, fond);
    // l'œil fermé : il reste calme ; la faille est réparée
    d(function (o) { o.r(20, 14, 6, 6, "#5E7FA8").r(20, 19, 6, 1, "#8AA5C6").p(N, 21, 16, 22, 17, 23, 17, 24, 17, 25, 16).p("#F08A9A", 20, 19, 21, 19); });
    d(function (o) { o.r(8, 16, 4, 1, "#F4E6C0").r(8, 19, 4, 1, "#F4E6C0"); });
    // l'alerte
    d(function (o) { o.p("#F2A62E", 27, 6, 28, 7, 28, 8, 27, 9, 29, 4, 30, 5, 31, 6, 31, 7, 31, 8, 31, 9, 30, 10, 29, 11); });
  },
  boto2: function (b, d, oeil) {
    var c = "#EE9DB4";
    b(function (o) { o.f([[0, 9], [6, 13], [8, 18], [3, 17], [0, 20], [2, 14]], c); });
    b(function (o) { o.f([[9, 13], [12, 6], [16, 12]], teinte(c, .82)); });
    b(function (o) { o.e(12, 18, 8.5, 6, c).e(18, 15.5, 6.5, 6, c); });
    b(function (o) { o.r(23, 17, 6, 2, c); }); d(function (o) { o.e(14, 21.5, 6, 2, "#FBDDE4").r(23, 18, 5, 1, N).p("#D8577A", 17, 18, 18, 18); });
    b(function (o) { o.f([[11, 21], [16, 21], [10, 26]], teinte(c, .82)); });
    // un œil inquiet
    oeil(20, 14); d(function (o) { o.p(N, 19, 12, 20, 12, 21, 11, 22, 11).p("#7FC4EA", 16, 12, 16, 13, 15, 13); });
    // le panneau d'alerte
    b(function (o) { o.f([[26.5, 0], [32, 11], [21, 11]], "#FFC83D"); }); d(function (o) { o.r(26, 4, 1, 3, N).r(26, 8, 1, 1, N); });
    // l'eau chargée de mercure, et le poisson contaminé
    d(function (o) { o.r(0, 25, 32, 7, "#6D8C8A").r(0, 25, 32, 1, "#A9C2BC"); });
    b(function (o) { o.f([[16, 25], [19, 28], [16, 31]], "#8FA05A").e(23, 28, 5, 2.8, "#8FA05A"); }); d(function (o) { o.p(N, 25, 26, 27, 26, 26, 27, 25, 28, 27, 28).p("#5E6E34", 21, 28, 22, 27, 22, 29); });
    [[3, 28], [8, 30], [11, 27], [30, 29]].forEach(function (z) { d(function (o) { o.r(z[0], z[1], 2, 2, "#DCE3EA").p("#FFFFFF", z[0], z[1]).p("#8993A0", z[0] + 1, z[1] + 1); }); });
  },
  girafe2: function (b, d, oeil, fond) {
    DESSINS.girafe(b, d, oeil, fond);
    // l'ancienne usine de brique, réaménagée
    b(function (o) { o.r(3, 5, 2, 9, "#9A4632"); }); b(function (o) { o.e(4, 3.5, 2.6, 2.4, "#5EA84A"); });
    b(function (o) { o.f([[1, 14], [1, 12], [7, 8], [7, 12], [13, 8], [13, 14]], "#7FB2DC").r(1, 13, 12, 8, "#C0603F"); });
    d(function (o) { o.r(1, 16, 12, 1, "#9A4632").r(1, 19, 12, 1, "#9A4632").r(2, 15, 3, 3, "#FFF0A8").r(9, 15, 3, 3, "#FFF0A8").r(6, 16, 2, 5, "#25704A").r(6, 9, 1, 4, "#4A78A8").r(12, 9, 1, 4, "#4A78A8"); });
    b(function (o) { o.r(0, 21, 14, 1, "#5EA84A"); }); d(function (o) { o.p("#F08AB0", 2, 21, 7, 21, 11, 21); });
    // les jardins suspendus sur la tour
    d(function (o) { [11, 17].forEach(function (y) { o.r(14, y, 7, 1, "#5EA84A").p("#2F7D3B", 15, y + 1, 18, y + 1, 20, y + 1); }); });
    b(function (o) { o.e(18.5, 1.5, 1.5, 1.5, "#5EA84A"); });
  },
  escargot2: function (b, d, oeil, fond) {
    DESSINS.escargot(b, d, oeil, fond);
    // une ville plus compacte
    b(function (o) { o.r(5, 9, 4, 8, "#4A9A8C").r(8, 4, 4, 13, "#5B8FC0").r(12, 7, 4, 10, "#7FB2DC").r(16, 11, 3, 6, "#D98A3A"); });
    d(function (o) { o.p("#FFF0A8", 6, 11, 7, 13, 9, 6, 10, 8, 9, 10, 10, 12, 13, 9, 14, 11, 13, 13, 17, 13, 17, 15); });
    d(function (o) { o.r(5, 17, 15, 7, "#C9C2B4").r(5, 20, 15, 1, "#6B6676").r(12, 17, 1, 7, "#6B6676").p("#FFFFFF", 7, 20, 10, 20, 15, 20, 18, 20); });
    // la ceinture verte
    [[2.5, 14], [21.5, 14], [2, 19], [22, 19], [3.5, 23.5], [20.5, 23.5], [8, 26], [16.5, 26], [12, 27]].forEach(function (z, i) { b(function (o) { o.e(z[0], z[1], 2.7, 2.7, i % 2 ? "#4FA64A" : "#2F7D3B"); }); });
  }
};
var CREATURES = {
  "5e-h1-c1": [
    { id: "elephant", nom: "Abulor", quoi: "Éléphant impérial", txt: "En 802, Charlemagne reçoit un éléphant, Abul‑Abbas, offert par le calife Haroun al‑Rachid." },
    { id: "mosaique", nom: "Tesselin", quoi: "Oiseau de mosaïque", txt: "À Ravenne, une mosaïque montre Justinien entouré de soldats, de prêtres et de fonctionnaires." },
    { id: "ecolier", nom: "Plumidoux", quoi: "Hibou écolier", txt: "Charlemagne crée des écoles pour former des religieux et des fonctionnaires." }
  ],
  "2de-h1-c1": [
    { id: "chouette", nom: "Drachmée", quoi: "Chouette casquée", txt: "La chouette, oiseau d'Athéna, est gravée sur les monnaies d'Athènes." },
    { id: "louve", nom: "Luparia", quoi: "Louve romaine", txt: "Selon la légende, une louve a recueilli Romulus et Rémus, les fondateurs de Rome." },
    { id: "ostrakon", nom: "Ostracrabe", quoi: "Crabe à tesson", txt: "Ostracisme : les citoyens votent l'exil, pour dix ans, d'un homme jugé dangereux pour la démocratie." }
  ],
  "1re-h1-c1": [
    { id: "coq", nom: "Cocorion", quoi: "Coq au bonnet phrygien", txt: "Sous la Révolution, le coq et le bonnet phrygien symbolisent la nation et la liberté." },
    { id: "abeille", nom: "Impérabeille", quoi: "Abeille au bicorne", txt: "Napoléon choisit l'abeille comme emblème. Il est sacré empereur le 2 décembre 1804." },
    { id: "herisson", nom: "Piquarde", quoi: "Hérisson sans‑culotte", txt: "Les sans-culottes, militants populaires parisiens, réclament le suffrage universel et la taxation des grains." }
  ],
  "5e-g1-c1": [
    { id: "tigre", nom: "Tigrandir", quoi: "Tigre de l'Inde", txt: "Depuis 2023, l'Inde est le pays le plus peuplé du monde : plus de 1,4 milliard d'habitants." },
    { id: "tortue", nom: "Tortâge", quoi: "Tortue-pyramide des âges", txt: "La pyramide des âges montre la répartition de la population par âge et par sexe." },
    { id: "grue", nom: "Gruancienne", quoi: "Grue du Japon", txt: "Au Japon, il naît peu d'enfants et l'on vit longtemps : la population vieillit." }
  ],
  "2de-g1-c12": [
    { id: "jaguar", nom: "Jaguarbre", quoi: "Jaguar d'Amazonie", txt: "La forêt amazonienne est un puits de carbone : environ 20 % a disparu en 50 ans." },
    { id: "silure", nom: "Sismochat", quoi: "Poisson-chat des séismes", txt: "Tokyo est très exposée aux séismes, mais peu vulnérable : le Japon est riche et bien préparé." },
    { id: "boto", nom: "Dauphinor", quoi: "Dauphin rose de l'Amazone", txt: "L'orpaillage, souvent illégal, pollue les rivières d'Amazonie avec du mercure." }
  ],
  "1re-g1-c12": [
    { id: "poulpe", nom: "Métropoulpe", quoi: "Poulpe métropole", txt: "Une métropole concentre des fonctions de commandement et rayonne sur un territoire plus ou moins vaste." },
    { id: "girafe", nom: "Girabuilding", quoi: "Girafe gratte-ciel", txt: "Verticalisation : on construit en hauteur là où l'espace est rare et cher." },
    { id: "escargot", nom: "Escargopole", quoi: "Escargot étalé", txt: "Étalement urbain : la ville s'étend à sa périphérie, au détriment des espaces agricoles et naturels." }
  ]
};
// Les évolutions proposées (une par créature). La force ne change pas : seul le dessin change.
var EVOLUTIONS = {
  elephant: { id: "elephant2", nom: "Verdunor", txt: "843 : le traité de Verdun partage l'Empire entre les trois petits-fils de Charlemagne." },
  chouette: { id: "chouette2", nom: "Thalassouette", txt: "454 av. J.-C. : le trésor de la ligue passe à Athènes. L'alliance devient un empire maritime." },
  coq: { id: "coq2", nom: "Républicoq", txt: "21 septembre 1792 : la royauté est abolie, la République est proclamée." },
  tortue: { id: "tortue2", nom: "Tortetraite", txt: "Il naît moins d'enfants et l'on vit plus longtemps : le bas de la pyramide rétrécit." },
  jaguar: { id: "jaguar2", nom: "Jaguardien", txt: "2019, pacte de Leticia : 7 des 9 pays amazoniens s'engagent contre la déforestation." },
  poulpe: { id: "poulpe2", nom: "Archipoulpe", txt: "Les métropoles mondiales forment un réseau : l'archipel mégalopolitain mondial." },
  mosaique: { id: "mosaique2", nom: "Mosaïcode", txt: "Justinien rassemble les lois des anciens empereurs dans un code qui porte son nom." },
  ecolier: { id: "ecolier2", nom: "Missidoux", txt: "Les missi dominici, « envoyés du maître », vérifient que les lois de l'empereur sont appliquées." },
  tigre: { id: "tigre2", nom: "Mégatigre", txt: "Avec l'exode rural, New Delhi grandit très vite : 32 millions d'habitants dans sa région urbaine." },
  grue: { id: "grue2", nom: "Grusoigne", txt: "Une population qui vieillit doit s'occuper de nombreuses personnes âgées." },
  louve: { id: "louve2", nom: "Caracalouve", txt: "212, édit de Caracalla : tous les hommes libres de l'Empire deviennent citoyens romains." },
  ostrakon: { id: "ostrakon2", nom: "Ecclésiacrabe", txt: "À l'Ecclésia, l'assemblée de tous les citoyens vote les lois et décide de la guerre." },
  silure: { id: "silure2", nom: "Sismozen", txt: "Constructions, alertes, exercices : un pays bien préparé est moins vulnérable." },
  boto: { id: "boto2", nom: "Dauphinalerte", txt: "Le mercure de l'orpaillage contamine les poissons, puis les riverains." },
  abeille: { id: "abeille2", nom: "Codabeille", txt: "21 mars 1804 : promulgation du Code civil, l'une des « masses de granit »." },
  herisson: { id: "herisson2", nom: "Urnisson", txt: "Le suffrage universel, réclamé par les sans-culottes, s'oppose au suffrage censitaire." },
  girafe: { id: "girafe2", nom: "Girenouveau", txt: "Régénération urbaine : on donne de nouvelles fonctions aux friches et aux quartiers anciens." },
  escargot: { id: "escargot2", nom: "Escarvert", txt: "Une ceinture verte protège des espaces naturels ou agricoles et limite l'étalement de la ville." }
};
window.VilleCreatures = { CREATURES: CREATURES, EVOLUTIONS: EVOLUTIONS, image: image, T: T };
})();
