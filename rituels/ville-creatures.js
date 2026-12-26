/* La ville de l'année : les créatures à collectionner (essai, pas encore branché au jeu).
   Trois par chapitre : l'élève en choisit une quand il a trois étoiles à toutes les étapes. Des créatures originales, tirées du cours.
   Ce fichier se relit et se corrige comme une fiche de cours.
     nom, quoi : le nom et l'animal ; txt : la phrase à retenir ; aValider : le fait n'est pas dans cours.js, le professeur doit l'approuver
     VilleCreatures.image(id)   // un canvas de 32 × 32, tourné vers la droite, les pieds à la ligne 30 */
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
function image(id) {
  if (CACHE[id]) return CACHE[id];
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
  DESSINS[id](b, d, oeil, fond);
  var t = document.createElement("canvas"); t.width = t.height = T;
  var c = t.getContext("2d");
  fond.forEach(function (v, i) { if (v) { c.fillStyle = v; c.fillRect(i % T, Math.floor(i / T), 1, 1); } });
  return CACHE[id] = t;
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
  }
};
var CREATURES = {
  "5e-h1-c1": [
    { id: "elephant", nom: "Abulor", quoi: "Éléphant impérial", txt: "En 802, Charlemagne reçoit un éléphant, Abul‑Abbas, offert par le calife Haroun al‑Rachid.", aValider: true },
    { id: "mosaique", nom: "Tesselin", quoi: "Oiseau de mosaïque", txt: "À Ravenne, une mosaïque montre Justinien entouré de soldats, de prêtres et de fonctionnaires." },
    { id: "ecolier", nom: "Plumidoux", quoi: "Hibou écolier", txt: "Charlemagne crée des écoles pour former des religieux et des fonctionnaires." }
  ],
  "2de-h1-c1": [
    { id: "chouette", nom: "Drachmée", quoi: "Chouette casquée", txt: "La chouette, oiseau d'Athéna, est gravée sur les monnaies d'Athènes.", aValider: true },
    { id: "louve", nom: "Luparia", quoi: "Louve romaine", txt: "Selon la légende, une louve a recueilli Romulus et Rémus, les fondateurs de Rome." },
    { id: "ostrakon", nom: "Ostracrabe", quoi: "Crabe à tesson", txt: "Ostracisme : les citoyens votent l'exil, pour dix ans, d'un homme jugé dangereux pour la démocratie." }
  ],
  "1re-h1-c1": [
    { id: "coq", nom: "Cocorion", quoi: "Coq au bonnet phrygien", txt: "Sous la Révolution, le coq et le bonnet phrygien symbolisent la nation et la liberté.", aValider: true },
    { id: "abeille", nom: "Impérabeille", quoi: "Abeille au bicorne", txt: "Napoléon choisit l'abeille comme emblème. Il est sacré empereur le 2 décembre 1804.", aValider: true },
    { id: "herisson", nom: "Piquarde", quoi: "Hérisson sans‑culotte", txt: "Les sans-culottes, militants populaires parisiens, réclament le suffrage universel et la taxation des grains." }
  ]
};
window.VilleCreatures = { CREATURES: CREATURES, image: image, T: T };
})();
