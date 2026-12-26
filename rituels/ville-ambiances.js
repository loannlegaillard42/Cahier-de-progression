/* La ville de l'année : l'ambiance de chaque classe. Le plan, les rues, les panneaux et les personnages sont les mêmes partout ;
   ici, on ne choisit que le sol, les arbres, les lampes, le mobilier et la maison. Tout est original, dessiné par le code.

   CHANGER UNE AMBIANCE : une ligne dans AMBIANCES.
     sol        les couleurs de l'herbe et du pavé, et le motif du pavé ("dalles", "paves" ou rien) ; absent : le sol de sol.png
     decor      ce qui remplace un dessin de decor.png : arbre, sapin, bord (la lisière), haie, lampadaire, fontaine, puits, banc, fleurs
     curiosites des objets de l'époque, à la place d'un arbre sur deux au fond des rues
     fanions    deux couleurs, pour les quartiers terminés ; livre : l'objet du récit sur la place (LIVRES)
     maison     la maison de l'élève ; generique : les maisons des chapitres qui n'ont pas encore de monument (types de ville-batiments.js)
   CHAPITRES PAS ENCORE ÉCRITS : A_VENIR donne leur bâtiment, montré derrière un échafaudage. Dès que la fiche existe dans cours.js,
   c'est son « monument » qui compte ; la ligne d'ici ne sert plus.

     VilleAmbiances.pour(classe)                       // { nom, decor: { arbre: canvas… }, curiosites: [canvas], maison, generique, peindreSol(image) }
     VilleAmbiances.batiment({ classe, monument, fiche, d, theme, num, rang })   // le type du bâtiment d'un chapitre, fiche écrite ou non */
(function () {
"use strict";
var B = window.VilleBatiments, O = B.outils, teinte = O.teinte, hasard = O.hasard;
var BOIS = "#7A4F30", CLAIR = "#A9764A", OR = "#E0AE3C", PIERRE = "#DDD0B2", FONTE = "#3F7A62", FER = "#3B3A48", FEUILLE = "#2B3A2C";

// un feuillage : des touffes rondes, la lumière en haut à gauche
function touffes(c, l, k) { l.forEach(function (t) { c.boule(t[0], t[1], t[2], t[3], t[4] || k); }); }
function vasque(c, cx, y, l, k, eau) { c.r(cx - l, y, 2 * l, 2, teinte(k, 1.3)); c.r(cx - l + 1, y + 2, 2 * l - 2, 2, k); c.r(cx - l + 3, y + 4, 2 * l - 6, 1, teinte(k, .7)); c.r(cx - l + 2, y, 2 * l - 4, 1, eau); }
function bassin(c, k, bord) {
  for (var j = 0; j < 14; j++) { var w = Math.round(23 * Math.sqrt(1 - Math.pow((j - 7) / 7.4, 2))); c.r(23 - w, 13 + j, 2 * w, 13, k); }
  for (j = 0; j < 14; j++) { w = Math.round(23 * Math.sqrt(1 - Math.pow((j - 7) / 7.4, 2))); c.r(23 - w, 13 + j, 2 * w, 1, teinte(k, 1.25)); }
  for (j = 0; j < 10; j++) { w = Math.round(18 * Math.sqrt(1 - Math.pow((j - 5) / 5.4, 2))); c.r(23 - w, 15 + j, 2 * w, 1, j < 2 ? "#3E78BC" : "#4F8FD0"); }
  [[10, 19, 7], [26, 22, 9], [30, 18, 5], [14, 23, 5]].forEach(function (e) { c.r(e[0], e[1], e[2], 1, "#A9D3F2"); });
  for (var i = 0; i < 44; i += 4) { var h = 26 + Math.round(6 * Math.sqrt(Math.max(0, 1 - Math.pow((i - 21) / 24, 2)))); c.r(2 + i, h, 3, 4, bord[(i / 4) % bord.length]); }
}
var DESSINS = {
  // ----- 5e : le Moyen Âge -----
  torche: { l: 13, h: 49, d: function (c) { c.r(5, 14, 3, 34, BOIS); c.r(5, 14, 1, 34, "#9B6A42"); c.r(3, 45, 7, 3, "#8C8678"); c.r(3, 45, 7, 1, "#B9B3A4"); c.r(3, 13, 7, 3, FER); c.r(2, 11, 9, 2, FER); c.r(4, 17, 5, 1, FER); c.r(3, 5, 7, 7, "#F2811D"); c.r(4, 2, 5, 6, "#F2811D"); c.r(6, 0, 2, 4, "#F2811D"); c.r(4, 6, 5, 5, "#FFC53D"); c.r(5, 4, 3, 4, "#FFC53D"); c.r(5, 8, 3, 3, "#FFF3B8"); } },
  charrette: { l: 44, h: 36, d: function (c) { var i; touffes(c, [[14, 11, 9, 8], [26, 10, 10, 9], [20, 7, 9, 6]], "#DDB04C"); for (i = 0; i < 16; i++) c.r(7 + (i * 13) % 27, 4 + (i * 7) % 12, 3, 1, i % 2 ? "#F6DC8A" : "#A97E28"); c.r(4, 17, 34, 7, CLAIR); c.r(4, 17, 34, 1, "#C8935E"); c.r(4, 20, 34, 1, BOIS); for (i = 0; i < 6; i++) c.r(6 + i * 6, 13, 2, 11, BOIS); c.r(36, 22, 8, 2, BOIS); [[12, 27], [29, 27]].forEach(function (p) { c.boule(p[0], p[1], 7, 7, "#5E3A24"); c.boule(p[0], p[1], 5, 5, "#C9A06A"); c.r(p[0] - 5, p[1], 11, 1, "#5E3A24"); c.r(p[0], p[1] - 5, 1, 11, "#5E3A24"); c.r(p[0] - 1, p[1] - 1, 3, 3, "#5E3A24"); }); } },
  banniere: { l: 26, h: 52, d: function (c) { var j; c.r(12, 3, 2, 47, BOIS); c.r(12, 3, 1, 47, "#9B6A42"); c.r(3, 6, 20, 2, BOIS); c.r(12, 0, 2, 4, OR); for (j = 0; j < 26; j++) { var w = j < 20 ? 18 : 18 - (j - 20) * 2; c.r(4 + (18 - w) / 2, 8 + j, w, 1, "#A8323A"); c.r(4 + (18 - w) / 2 + w - 3, 8 + j, 3, 1, "#7C2430"); } c.r(4, 8, 18, 2, OR); c.r(9, 16, 8, 10, OR); [9, 12, 15].forEach(function (a) { c.r(a, 13, 2, 3, OR); }); c.r(12, 21, 2, 5, "#7C2430"); c.r(8, 47, 10, 4, "#8C8678"); c.r(8, 47, 10, 1, "#B9B3A4"); } },
  tonneaux: { l: 38, h: 32, d: function (c) { [[2, 13], [20, 13], [11, 0]].forEach(function (p) { c.ronde(p[0], p[1], 15, 17, CLAIR); c.r(p[0], p[1] + 3, 15, 2, "#6E6A72"); c.r(p[0], p[1] + 12, 15, 2, "#6E6A72"); c.r(p[0] + 1, p[1], 13, 2, "#C8935E"); c.r(p[0] + 5, p[1] + 5, 1, 7, BOIS); c.r(p[0] + 10, p[1] + 5, 1, 7, BOIS); }); } },

  // ----- 2de : les rivages de la Méditerranée et l'Europe moderne -----
  olivier: { l: 48, h: 52, d: function (c) { var j; for (j = 0; j < 22; j++) { var x = 21 + Math.round(Math.sin(j / 5) * 3); c.r(x, 28 + j, 7 + (j > 17 ? 3 : 0), 1, "#8E7558"); c.r(x, 28 + j, 2, 1, "#B39A78"); c.r(x + 5, 28 + j, 2, 1, "#5E4B38"); } for (j = 0; j < 12; j++) { c.r(20 - j, 32 - j, 3, 2, "#8E7558"); c.r(27 + j, 31 - j, 3, 2, "#6E5A44"); } touffes(c, [[12, 22, 11, 9], [36, 21, 11, 9], [24, 14, 14, 11], [15, 12, 9, 8], [34, 11, 9, 8], [24, 24, 9, 6]], "#7F9A68"); for (j = 0; j < 26; j++) c.r(5 + (j * 17) % 38, 6 + (j * 11) % 22, 2, 1, j % 3 ? "#B9CBA0" : "#4A5C40"); } },
  pin: { l: 48, h: 56, d: function (c) { var j; for (j = 0; j < 38; j++) { var x = 21 + Math.round(Math.sin(j / 12) * 2); c.r(x, 17 + j, 5, 1, j % 5 === 3 ? "#7E5238" : "#A56E4A"); c.r(x + 3, 17 + j, 2, 1, "#6E4632"); } [[-9, 0], [9, 0]].forEach(function (d) { for (j = 0; j < 10; j++) c.r(23 + Math.round(d[0] * j / 6), 26 - j, 3, 2, "#8E5C3E"); }); touffes(c, [[11, 14, 10, 5], [36, 14, 10, 5], [23, 13, 13, 6], [15, 8, 11, 6], [32, 8, 11, 6], [24, 5, 10, 5]], "#4E8548"); } },
  cypres: { l: 36, h: 58, d: function (c) { [[25, 14, 7, 43, "#2F6244"], [11, 2, 8, 54, "#386E48"]].forEach(function (p) { c.r(p[0] - 1, p[1] + p[3] - 4, 3, 5, "#6E4E38"); for (var j = 0; j < p[3] - 3; j++) { var t = j / (p[3] - 4), w = Math.max(1, Math.round(p[2] * Math.pow(Math.sin(Math.min(1, .06 + t * .98) * 2.75), .7))); for (var i = -w; i < w; i++) { var d = i / p[2] + (hasard(p[0] + i, p[1] + j) - .5) * .8; c.r(p[0] + i, p[1] + j, 1, 1, teinte(p[4], d < -.55 ? 1.45 : d < -.1 ? 1.18 : d < .4 ? .92 : .7)); } } }); } },
  lavande: { l: 25, h: 24, d: function (c) { touffes(c, [[7, 18, 7, 5], [18, 18, 7, 5], [12, 16, 8, 6]], "#7C9668"); for (var i = 0; i < 12; i++) { var x = 2 + i * 2, h = 5 + (i * 5) % 5; c.r(x, 14 - h + (i * 3) % 4, 1, h, "#7C9668"); c.r(x, 9 - h / 2 + (i * 3) % 4 | 0, 2, 6, i % 3 ? "#8E6CC0" : "#A98AD6"); c.r(x, 9 - h / 2 + (i * 3) % 4 | 0, 1, 2, "#C9B0EA"); } } },
  lanterne: { l: 13, h: 49, d: function (c) { c.ronde(4, 20, 5, 25, PIERRE); c.r(3, 18, 7, 2, "#F2E8D0"); c.r(2, 44, 9, 4, "#C2B494"); c.r(2, 44, 9, 1, "#F2E8D0"); c.r(6, 0, 1, 3, FER); c.r(3, 3, 7, 2, FER); c.r(4, 2, 5, 1, FER); c.r(3, 5, 7, 11, FER); c.r(4, 6, 5, 9, "#FFC53D"); c.r(5, 7, 3, 7, "#FFF0B0"); c.r(2, 16, 9, 2, FER); c.r(6, 5, 1, 11, "#8A5A20"); } },
  fontainemarbre: { l: 47, h: 39, d: function (c) { bassin(c, "#E2D8C0", ["#3F72B4", "#E8B95A", "#3F72B4", "#F6F0E0"]); c.ronde(21, 8, 5, 14, "#EDE5D2"); vasque(c, 23, 9, 9, "#E2D8C0", "#7DB6E8"); c.ronde(22, 2, 3, 8, "#EDE5D2"); c.r(22, 0, 3, 3, "#CFE6F7"); [[14, 13], [31, 13]].forEach(function (p) { c.r(p[0], p[1] - 2, 1, 7, "#CFE6F7"); }); } },
  puitspierre: { l: 36, h: 46, d: function (c) { var i; c.r(4, 12, 2, 20, FER); c.r(30, 12, 2, 20, FER); for (i = 0; i < 26; i++) c.r(5 + i, 12 - Math.round(9 * Math.sin(i / 25 * 3.14)), 2, 2, FER); c.r(17, 3, 3, 4, FER); c.r(18, 7, 1, 16, "#C9B07A"); c.r(15, 21, 7, 6, CLAIR); c.r(15, 21, 7, 1, FER); c.ronde(3, 28, 30, 17, PIERRE); c.r(1, 26, 34, 4, "#F0E6CE"); c.r(1, 29, 34, 1, "#B5A684"); c.r(5, 26, 26, 2, "#3A3644"); [8, 16, 24].forEach(function (a) { c.arc(a, 33, 5, 8, "#C2B28E", "#F0E6CE"); }); c.r(1, 43, 34, 3, "#C2B28E"); c.r(1, 43, 34, 1, "#F0E6CE"); } },
  bancpierre: { l: 42, h: 27, d: function (c) { c.r(5, 15, 6, 11, "#B9AC8C"); c.r(31, 15, 6, 11, "#B9AC8C"); c.r(5, 15, 2, 11, PIERRE); c.r(31, 15, 2, 11, PIERRE); c.r(1, 9, 40, 6, PIERRE); c.r(1, 9, 40, 2, "#F4ECD8"); c.r(1, 14, 40, 1, "#A89A78"); c.r(12, 19, 18, 2, "#A89A78"); } },
  fleurssud: { l: 25, h: 19, d: function (c) { touffes(c, [[7, 14, 6, 3], [17, 14, 7, 3], [12, 12, 8, 4]], "#8FAA52"); [[2, 9], [5, 6], [8, 8], [11, 4], [14, 7], [17, 5], [20, 8]].forEach(function (p) { c.r(p[0], p[1] + 4, 1, 4, "#6E8A4A"); c.r(p[0] - 1, p[1] - 1, 3, 6, "#9A78CE"); c.r(p[0] - 1, p[1] - 1, 1, 6, "#C9B0EA"); c.r(p[0], p[1] - 2, 1, 1, "#C9B0EA"); }); [[5, 13], [12, 12], [19, 14], [15, 15], [9, 15]].forEach(function (p) { c.r(p[0] - 1, p[1] - 1, 3, 3, "#E8503F"); c.r(p[0], p[1], 1, 1, "#FFD84A"); }); } },
  colonne: { l: 40, h: 44, d: function (c) { c.ronde(5, 9, 11, 28, "#EADFC6"); for (var i = 0; i < 3; i++) c.r(7 + i * 3, 11, 1, 26, "#C2B494"); c.r(5, 9, 4, 3, "#F6EEDC"); c.r(9, 7, 4, 3, "#EADFC6"); c.r(3, 36, 15, 3, "#F2E8D0"); c.r(1, 39, 19, 4, "#CFC2A2"); c.r(1, 39, 19, 1, "#F6EEDC"); c.ronde(18, 33, 14, 9, "#EADFC6"); c.r(18, 35, 14, 1, "#C2B494"); c.r(18, 38, 14, 1, "#C2B494"); c.r(29, 20, 6, 2, "#C4662F"); c.r(30, 22, 4, 4, "#A5522A"); c.boule(32, 31, 5, 6, "#C4662F"); c.r(27, 29, 10, 1, "#2B2030"); c.r(28, 32, 9, 1, "#F2D8A4"); c.r(30, 37, 5, 3, "#A5522A"); c.boule(5, 40, 4, 2, "#7F9A5A"); } },
  buste: { l: 26, h: 48, d: function (c) { var M = "#EEE6D6"; c.ronde(8, 4, 10, 10, M); c.r(9, 2, 8, 3, "#D8CCB4"); c.r(8, 4, 2, 4, "#D8CCB4"); c.r(10, 8, 2, 1, "#8C8270"); c.r(14, 8, 2, 1, "#8C8270"); c.r(12, 9, 1, 3, "#CFC2A8"); c.r(9, 12, 8, 4, "#D8CCB4"); c.r(11, 15, 4, 3, M); c.ronde(4, 17, 18, 7, M); for (var i = 0; i < 5; i++) c.r(6 + i * 3, 18 + i, 5, 1, "#C2B494"); c.r(9, 24, 8, 3, "#CFC2A8"); c.r(4, 27, 18, 3, "#F6EEDC"); c.mur(6, 30, 14, 13, "#CFC2A2"); c.r(8, 34, 10, 5, "#A89A78"); c.r(3, 43, 20, 4, "#F0E6CE"); c.r(3, 46, 20, 1, "#A89A78"); } },
  armillaire: { l: 32, h: 46, d: function (c) { var i, a; for (i = 0; i < 60; i++) { a = i / 60 * 6.283; c.r(16 + Math.round(Math.cos(a) * 13), 14 + Math.round(Math.sin(a) * 13), 2, 2, OR); c.r(16 + Math.round(Math.cos(a) * 5), 14 + Math.round(Math.sin(a) * 13), 1, 1, "#F6D679"); c.r(16 + Math.round(Math.cos(a) * 13), 14 + Math.round(Math.sin(a) * 4 + Math.cos(a) * 4), 2, 1, "#B4812B"); } c.boule(16, 14, 3, 3, "#3F72B4"); c.r(14, 28, 5, 4, "#B4812B"); c.ronde(13, 31, 7, 10, "#EADFC6"); c.r(9, 40, 15, 2, "#F6EEDC"); c.r(7, 42, 19, 3, "#CFC2A2"); } },

  // ----- 1re : la ville du XIXe siècle à nos jours -----
  platane: { l: 48, h: 54, d: function (c) { var j; for (j = 0; j < 24; j++) { c.r(20, 28 + j, 8, 1, (j * 5) % 7 < 3 ? "#CFC4A2" : "#B5A684"); c.r(26, 28 + j, 2, 1, "#8A7C5E"); if ((j * 3) % 5 === 1) c.r(21 + (j * 7) % 4, 28 + j, 3, 2, "#9AA07A"); } touffes(c, [[13, 22, 12, 10], [35, 22, 12, 10], [24, 26, 13, 8], [24, 12, 17, 12], [13, 13, 10, 9], [35, 13, 10, 9]], "#6E9A48"); c.r(15, 51, 18, 3, "#6E6A72"); for (j = 0; j < 6; j++) c.r(16 + j * 3, 51, 1, 3, "#3B3A48"); c.r(15, 51, 18, 1, "#9A97A2"); } },
  marronnier: { l: 44, h: 58, d: function (c) { var j; c.r(18, 38, 8, 19, "#6A4C3A"); c.r(18, 38, 2, 19, "#8E6A52"); c.r(24, 38, 2, 19, "#4A3428"); touffes(c, [[22, 34, 17, 9], [10, 27, 10, 9], [34, 27, 10, 9], [22, 20, 18, 13], [13, 13, 9, 8], [31, 13, 9, 8], [22, 8, 10, 7]], "#3F7A3E"); [[9, 21], [17, 10], [27, 8], [34, 19], [24, 17], [14, 29], [31, 30], [21, 27], [38, 26]].forEach(function (p) { c.r(p[0], p[1], 2, 5, "#F2D8DC"); c.r(p[0], p[1], 1, 2, "#FFF6F4"); c.r(p[0] + 1, p[1] + 3, 1, 2, "#D88A9A"); }); } },
  buis: { l: 25, h: 25, d: function (c) { for (var j = 0; j < 24; j++) for (var i = 0; i < 25; i++) { var h = hasard(i, j); c.r(i, j, 1, 1, teinte("#3F7A46", j < 8 ? (h > .4 ? 1.35 : 1.2) : h > .75 ? 1.05 : h > .3 ? .85 : .7)); } c.r(0, 8, 25, 1, "#2B5634"); c.r(0, 22, 25, 3, "#2B4630"); } },
  fontainefonte: { l: 47, h: 39, d: function (c) { bassin(c, "#A9A6A2", ["#8C8A88", "#B9B6B2"]); c.ronde(20, 8, 6, 15, FONTE); vasque(c, 23, 13, 11, FONTE, "#A9D3F2"); c.ronde(22, 3, 3, 9, FONTE); vasque(c, 23, 5, 6, FONTE, "#A9D3F2"); c.r(22, 0, 2, 4, "#CFE6F7"); [[12, 17], [33, 17], [17, 9], [28, 9]].forEach(function (p) { c.r(p[0], p[1] - 2, 1, 6, "#CFE6F7"); }); } },
  pompe: { l: 36, h: 46, d: function (c) { c.ronde(3, 30, 26, 15, "#B9654C"); for (var i = 0; i < 3; i++) for (var k = 0; k < 6; k++) c.r(4 + k * 4 + (i % 2) * 2, 33 + i * 4, 1, 3, "#8E4A38"); [32, 36, 40].forEach(function (y) { c.r(3, y, 26, 1, "#D08A6C"); }); c.r(1, 28, 30, 3, "#D8D2C4"); c.r(1, 30, 30, 1, "#A39C8C"); c.r(5, 28, 22, 1, "#3A3644"); c.ronde(13, 8, 7, 21, FONTE); c.r(11, 6, 11, 3, teinte(FONTE, 1.3)); c.dome(16, 1, 4, 5, FONTE); c.r(7, 15, 7, 3, FONTE); c.r(7, 18, 2, 3, teinte(FONTE, .8)); c.r(7, 21, 1, 7, "#A9D3F2"); c.r(19, 11, 11, 2, FER); c.r(28, 12, 2, 12, FER); c.r(27, 23, 4, 2, OR); c.r(1, 43, 32, 3, "#8C8A88"); } },
  bancfonte: { l: 42, h: 27, d: function (c) { [2, 6, 10].forEach(function (y) { c.r(2, y, 38, 3, FONTE); c.r(2, y, 38, 1, teinte(FONTE, 1.45)); }); c.r(1, 15, 40, 4, teinte(FONTE, 1.1)); c.r(1, 15, 40, 1, teinte(FONTE, 1.6)); c.r(1, 18, 40, 1, teinte(FONTE, .7)); [4, 20, 35].forEach(function (a) { c.r(a, 0, 2, 26, FER); c.r(a - 1, 24, 4, 2, FER); }); } },
  massif: { l: 25, h: 19, d: function (c) { c.boule(12, 11, 12, 6, "#7A5A42"); c.boule(12, 10, 11, 5, "#4E8E48"); [[4, 9, 0], [8, 6, 1], [12, 5, 0], [16, 6, 1], [20, 9, 0], [7, 11, 2], [12, 9, 2], [17, 11, 2], [9, 14, 0], [15, 14, 1], [12, 13, 0]].forEach(function (p) { c.r(p[0] - 1, p[1] - 1, 3, 2, ["#E2566E", "#F6F2E8", "#F2C53D"][p[2]]); c.r(p[0], p[1] - 1, 1, 1, "#FFF3B8"); }); } },
  affiches: { l: 26, h: 54, d: function (c) { c.dome(13, 4, 9, 7, FONTE); c.r(12, 0, 2, 5, OR); c.r(2, 11, 22, 3, teinte(FONTE, 1.2)); c.r(2, 13, 22, 1, teinte(FONTE, .7)); c.ronde(4, 14, 18, 34, "#E8DFC8"); [[4, 15, 9, 15, "#D8573F"], [13, 15, 9, 10, "#3F72B4"], [4, 31, 7, 15, "#E8B23E"], [11, 26, 11, 20, "#F4ECD8"]].forEach(function (a, k) { c.r(a[0], a[1], a[2], a[3], a[4]); c.r(a[0], a[1], a[2], 1, teinte(a[4], 1.3)); c.r(a[0] + 2, a[1] + 2, a[2] - 4, 2, k === 3 ? "#D8573F" : "#FFF6E0"); c.r(a[0] + 2, a[1] + 6, a[2] - 4, 3, k === 3 ? "#4E8E48" : "#2A2436"); c.r(a[0] + 2, a[1] + a[3] - 3, a[2] - 4, 1, k === 3 ? "#2A2436" : "#FFF6E0"); }); c.r(19, 14, 3, 34, "rgba(30,20,40,.25)"); c.r(2, 48, 22, 5, FONTE); c.r(2, 48, 22, 1, teinte(FONTE, 1.5)); } },
  kiosque: { l: 38, h: 46, d: function (c) { var i; c.toit(1, 6, 36, 8, 7, FONTE); c.r(18, 1, 2, 6, OR); c.r(1, 14, 36, 2, teinte(FONTE, 1.4)); for (i = 0; i < 9; i++) c.r(1 + i * 4, 16, 3, 3, i % 2 ? "#F6F2E6" : "#D8573F"); c.r(3, 18, 32, 27, FONTE); c.r(6, 20, 26, 13, "#4A3A3A"); for (i = 0; i < 5; i++) { c.r(7 + i * 5, 21 + i % 2, 4, 5, ["#F4ECD8", "#E8B23E", "#F4ECD8", "#8CC4DB", "#F4ECD8"][i]); c.r(8 + i * 5, 23 + i % 2, 2, 1, "#2A2436"); } c.r(5, 32, 28, 3, "#A9764A"); c.r(5, 32, 28, 1, "#D8A878"); for (i = 0; i < 6; i++) { c.r(6 + i * 4 + (i > 2 ? 1 : 0), 29, 3, 3, i % 2 ? "#F4ECD8" : "#E2566E"); } [7, 21].forEach(function (a) { c.r(a, 37, 10, 6, teinte(FONTE, 1.25)); c.r(a, 42, 10, 1, teinte(FONTE, .7)); }); c.r(2, 44, 34, 2, "#6E6A72"); } },
  horlogerue: { l: 20, h: 54, d: function (c) { c.ronde(8, 18, 4, 31, FONTE); c.r(6, 28, 8, 2, teinte(FONTE, 1.4)); c.r(4, 47, 12, 6, FONTE); c.r(4, 47, 12, 1, teinte(FONTE, 1.5)); c.boule(9, 10, 9, 9, FER); c.boule(9, 10, 7, 7, "#FBF6E6"); for (var i = 0; i < 12; i++) c.r(9 + Math.round(Math.sin(i * .5236) * 6), 10 - Math.round(Math.cos(i * .5236) * 6), 1, 1, FER); c.r(9, 5, 1, 6, "#2A2436"); c.r(9, 10, 4, 1, "#2A2436"); c.r(8, 0, 3, 2, OR); } }
};
var VERTS = ["olivier", "pin", "cypres", "lavande", "platane", "marronnier", "buis", "fleurssud", "massif"], FAITS = {};
function dessin(nom) {
  if (FAITS[nom]) return FAITS[nom];
  var D = DESSINS[nom], t = document.createElement("canvas"); t.width = D.l; t.height = D.h;
  D.d(O.crayon(t.getContext("2d", { willReadFrequently: true })));
  return FAITS[nom] = O.contourer(t, D.l, D.h, VERTS.indexOf(nom) >= 0 ? FEUILLE : null);
}

// ----- le livre de l'année, sur la place : k, le nombre de lignes déjà revenues (0 à 6) -----
var LIVRES = {
  // un manuscrit ouvert sur son lutrin
  lutrin: { l: 32, h: 37, d: function (c, k) { var i; c.r(14, 18, 4, 16, BOIS); c.r(14, 18, 1, 16, "#9B6A42"); c.r(8, 33, 16, 3, CLAIR); c.r(8, 33, 16, 1, "#C8935E"); c.r(3, 15, 26, 4, CLAIR); c.r(3, 15, 26, 1, "#C8935E"); c.r(1, 3, 30, 13, "#8A2E2E");
    c.r(2, 2, 13, 13, "#F6EBCB"); c.r(17, 2, 13, 13, "#F6EBCB"); c.r(15, 3, 2, 13, "#C9B68A"); c.r(2, 14, 13, 1, "#DCCB9E"); c.r(17, 14, 13, 1, "#DCCB9E");
    if (k) { c.r(4, 4, 3, 3, "#B03A2E"); c.r(5, 5, 1, 1, OR); } for (i = 0; i < k; i++) c.r(i < 3 ? (i ? 4 : 8) : 19, 5 + (i % 3) * 3, i ? 9 : 5, 1, "#4A3524"); if (k > 5) c.r(26, 9, 2, 4, OR); } },
  // une presse à bras, et sa feuille
  presse: { l: 36, h: 45, d: function (c, k) { var i; c.r(3, 6, 4, 36, BOIS); c.r(29, 6, 4, 36, BOIS); c.r(3, 6, 1, 36, "#9B6A42"); c.r(29, 6, 1, 36, "#9B6A42"); c.r(1, 3, 34, 5, CLAIR); c.r(1, 3, 34, 1, "#C8935E"); c.r(1, 41, 34, 3, BOIS); c.ronde(16, 8, 4, 8, "#8C8678"); for (i = 0; i < 4; i++) c.r(16, 9 + i * 2, 4, 1, FER); c.r(19, 12, 13, 2, CLAIR); c.r(9, 16, 18, 4, BOIS); c.r(9, 16, 18, 1, "#9B6A42");
    c.r(5, 33, 26, 4, CLAIR); c.r(5, 33, 26, 1, "#C8935E"); c.r(8, 21, 20, 12, "#FBF6E6"); c.r(8, 32, 20, 1, "#D8CCB4"); if (k) c.r(12, 22, 12, 2, "#2A2436"); for (i = 1; i < k; i++) c.r(i % 2 ? 10 : 19, 25 + ((i - 1) >> 1) * 3, 7, 1, "#4A4658"); } },
  // une pile de journaux, et la une du jour sur son panneau
  journaux: { l: 34, h: 39, d: function (c, k) { var i; c.r(9, 1, 22, 31, BOIS); c.r(9, 1, 22, 1, "#9B6A42"); c.r(11, 3, 18, 27, "#F6F2E6"); if (k) c.r(13, 5, 14, 3, "#1F2430"); if (k > 1) c.r(13, 10, 7, 7, "#8C8A88"); for (i = 2; i < k; i++) c.r(i % 2 ? 13 : 22, i < 4 ? 11 + (i - 2) * 9 : 23 + (i - 4) * 3, i < 4 && i % 2 === 0 ? 5 : 12, 1, "#4A4658"); c.r(11, 32, 2, 6, BOIS); c.r(27, 32, 2, 6, BOIS);
    for (i = 0; i < 4; i++) { c.r(1 + (i % 2), 34 - i * 3, 14, 3, "#EDE6D2"); c.r(1 + (i % 2), 36 - i * 3, 14, 1, "#B7AE96"); } if (k) c.r(4, 25, 8, 1, "#1F2430"); } }
};
function livre(classe, part) {
  var D = LIVRES[(AMBIANCES[classe] || {}).livre] || LIVRES.lutrin, t = document.createElement("canvas"); t.width = D.l; t.height = D.h;
  D.d(O.crayon(t.getContext("2d", { willReadFrequently: true })), Math.max(0, Math.min(6, Math.ceil(part * 6))));
  return O.contourer(t, D.l, D.h, null);
}

// ----- le sol : les tuiles de sol.png, d'autres couleurs, et un motif de pavage qui se répète toutes les 16 cases -----
function rvb(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
var MOTIFS = {
  // de grandes dalles claires, une rangée sur deux décalée
  dalles: function (x, y) { var r = y >> 3, a = (x + (r ? 5 : 0)) & 15, b = a < 9 ? 0 : 1; return (y & 7) === 0 || a === 0 || a === 9 ? .84 : ((y & 7) === 1 ? 1.07 : 1) * [1.02, .97, .99, 1.03][r * 2 + b]; },
  // de petits pavés gris
  paves: function (x, y) { var r = y >> 2, a = (x + (r & 1 ? 2 : 0)) & 15; return (y & 3) === 3 || (a & 3) === 3 ? .8 : [1.08, .96, 1.02, .93, 1.05, .98, 1.1, .95][((a >> 2) * 3 + r * 5) & 7]; }
};
function peindreSol(S, image) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), l = c.width = image.width, h = c.height = image.height;
  x.drawImage(image, 0, 0);
  var d = x.getImageData(0, 0, l, h), p = d.data, H = rvb(S.herbe), P = rvb(S.pave), m = MOTIFS[S.motif];
  for (var j = 0; j < h; j++) for (var i = 0; i < l; i++) {
    var k = (j * l + i) * 4, r = p[k], v = p[k + 1], b = p[k + 2], lu = r * .3 + v * .59 + b * .11, f, C;
    if (!p[k + 3]) continue;
    if (v > r * 1.05) { C = H; f = lu / 139; f = 1 + (f - 1) * .8; }
    else { C = P; f = lu / 190; if (m) f = f < .72 ? f : (1 + (f - 1) * .3) * m(i & 15, j & 15); }
    for (var q = 0; q < 3; q++) p[k + q] = Math.max(0, Math.min(255, C[q] * f));
  }
  x.putImageData(d, 0, 0);
  c.ok = true;
  return c;
}

// ---------- une ambiance par classe ----------
var AMBIANCES = {
  "5e": { nom: "Bourg médiéval", livre: "lutrin", fanions: ["#C0392B", "#F2C53D"], decor: { lampadaire: "torche" }, curiosites: ["charrette", "banniere", "tonneaux"], generique: ["generique"] },
  "2nde": { nom: "Rivages de la Méditerranée et de l'Europe moderne", livre: "presse", fanions: ["#3F72B4", "#F6F0E0"], sol: { herbe: "#93A94C", pave: "#E9DCC0", motif: "dalles" },
    decor: { arbre: "olivier", sapin: "pin", bord: "cypres", haie: "lavande", lampadaire: "lanterne", fontaine: "fontainemarbre", puits: "puitspierre", banc: "bancpierre", fleurs: "fleurssud" },
    curiosites: ["colonne", "armillaire", "buste"], maison: "maisonsoleil", generique: ["maisonmediterranee", "maisonmediterranee:1", "maisonmediterranee:2"] },
  "1ere": { nom: "Grande ville, du XIXe siècle à aujourd'hui", livre: "journaux", fanions: ["#2F5DA8", "#D8433A"], sol: { herbe: "#5C9152", pave: "#B4B3B6", motif: "paves" },
    decor: { arbre: "platane", sapin: "marronnier", bord: "marronnier", haie: "buis", fontaine: "fontainefonte", puits: "pompe", banc: "bancfonte", fleurs: "massif" },
    curiosites: ["affiches", "kiosque", "horlogerue"], maison: "maisonville", generique: ["immeuble", "immeuble:2", "immeuble:1"] }
};
// ---------- les chapitres du plan de l'année qui n'ont pas encore de fiche : histoire ou géographie, le thème, le numéro ----------
var A_VENIR = {
  "5e": { "geo 2 Chapitre 3": "barrage", "geo 2 Chapitre 4": "ferme", "geo 3 Chapitre 5": "pilotis", "geo 3 Chapitre 6": "industrie" },
  "2nde": { "histoire 4 Chapitre 7": "observatoire", "histoire 4 Chapitre 8": "moulin", "geo 2 Question 1": "villedense", "geo 2 Question 2": "contrastes", "geo 2 Question spécifique": "quartier",
    "geo 3 Question 1": "aeroport", "geo 3 Question 2": "plage", "geo 3 Question spécifique": "gare", "geo 4 Thème conclusif": "mine" },
  "1ere": { "histoire 2 Chapitre 4": "usine", "histoire 2 Chapitre 5": "brandebourg", "histoire 3 Chapitre 6": "ecole", "histoire 3 Chapitre 7": "toureiffel", "histoire 3 Chapitre 8": "vapeur",
    "histoire 4 Chapitre 9": "tranchee", "histoire 4 Chapitre 10": "usine:1", "histoire 4 Chapitre 11": "monument", "geo 2 Question 1": "industrie", "geo 2 Question 2": "port", "geo 2 Question spécifique": "hangar",
    "geo 3 Question 1": "ferme", "geo 3 Question 2": "eoliennes", "geo 3 Question spécifique": "village", "geo 4 Thème conclusif": "shanghai" }
};
function pour(classe) {
  var A = AMBIANCES[classe] || AMBIANCES["5e"], R = { nom: A.nom, decor: {}, curiosites: (A.curiosites || []).map(dessin), maison: A.maison || "maison", generique: A.generique || ["generique"], fanions: A.fanions };
  Object.keys(A.decor || {}).forEach(function (k) { R.decor[k] = dessin(A.decor[k]); });
  R.peindreSol = A.sol ? function (image) { return peindreSol(A.sol, image); } : null;
  return R;
}
// monument : celui de la fiche ; sinon, celui prévu dans A_VENIR ; sinon, une maison du pays (rang : la place du chapitre dans l'année)
function batiment(x) {
  var m = /\d+/.exec(x.theme || ""), t = B.type(x.monument) || (x.fiche ? null : (A_VENIR[x.classe] || {})[x.d + " " + (m ? m[0] : "0") + " " + x.num]);
  if (t && window.VilleMoteur.BATIMENTS.indexOf(t.split(":")[0]) >= 0) return t;
  var G = (AMBIANCES[x.classe] || AMBIANCES["5e"]).generique;
  return G[(x.rang || 0) % G.length];
}
window.VilleAmbiances = { pour: pour, batiment: batiment, livre: livre, A_VENIR: A_VENIR, dessin: dessin, CLASSES: Object.keys(AMBIANCES), DECORS: Object.keys(DESSINS) };
})();
