/* La ville de l'année : les personnages en pixels. Le même avatar que dans Réviser (peau, coiffure, cheveux, barbe, tenue, chapeau),
   dessiné ici dans le code, de face, de profil et de dos, avec deux pas. Il sert aux élèves, aux personnages historiques et aux passants.
     VillePerso.apparence({ peau, cheveux, coiffure, barbe, tenue, chapeau, c, c2, sprite })   // des valeurs sûres
     VillePerso.dessin(apparence, sens, pas)   // une image de 26 × 38 ; les pieds sont à PIED ; sens : 0 face, 1 gauche, 2 droite, 3 dos
   Chaque image n'est dessinée qu'une fois. */
(function () {
"use strict";
var L = 26, H = 38, PIED = 35, CACHE = {}, NB = 0;
// robe : descend jusqu'aux pieds ; manteau : s'arrête aux genoux
var COUPES = { toge: "robe", guide: "robe", "guide-geo": "robe", byzantin: "robe", moine: "robe", savant: "robe", humaniste: "robe", marchand: "robe",
  pelerin: "manteau", redingote: "manteau", poilu: "manteau", tunique: "tunique", paysan: "tunique", explorateur: "tunique", sansculotte: "tunique", chevalier: "tunique" };
var COIFFURES = ["court", "long", "boucles", "chignon", "tresses", "rase"], BARBES = ["", "courte", "longue"];
var CHAPEAUX = ["", "laurier", "capuche", "paille", "casque", "turban", "pelerin", "toque", "couronne", "beret", "explorateur", "bonnet", "bicorne", "hautforme", "adrian"];
function parmi(l, v, d) { return l.indexOf(v) >= 0 ? v : d; }
function couleur(v, d) { return /^#[0-9A-Fa-f]{6}$/.test(v || "") ? v : d; }
function apparence(P) {
  P = P || {};
  var A = { peau: couleur(P.peau, "#EDB98A"), chev: couleur(P.cheveux, "#4A3526"), c: couleur(P.c, "#3E7CB1"), c2: couleur(P.c2, "#24527A"),
    coiffure: parmi(COIFFURES, P.coiffure, "court"), barbe: parmi(BARBES, P.barbe, ""), tenue: parmi(Object.keys(COUPES), P.tenue, "tunique"),
    chapeau: parmi(CHAPEAUX, P.chapeau, ""), sprite: P.sprite === "chevalier" ? "chevalier" : null };
  A.cle = [A.peau, A.chev, A.c, A.c2, A.coiffure, A.barbe, A.tenue, A.chapeau].join();
  return A;
}
// f < 1 : plus sombre (vers le bleu nuit) ; f > 1 : plus clair
function teinte(c, f) {
  var n = parseInt(c.slice(1), 16), v = [n >> 16, (n >> 8) & 255, n & 255], but = f < 1 ? [28, 22, 48] : [255, 248, 225], k = f < 1 ? 1 - f : f - 1;
  return "rgb(" + v.map(function (x, i) { return Math.round(x + (but[i] - x) * k); }).join() + ")";
}
function dessin(A, sens, pas) {
  var cle = A.cle + "|" + sens + pas;
  if (CACHE[cle]) return CACHE[cle];
  if (NB > 1200) { CACHE = {}; NB = 0; }
  var t = document.createElement("canvas"), x = t.getContext("2d"), s = document.createElement("canvas"), z = s.getContext("2d");
  t.width = s.width = L; t.height = s.height = H;
  if (sens === 1) { x.translate(L, 0); x.scale(-1, 1); }                    // le profil gauche est le droit, retourné
  var profil = sens === 1 || sens === 2, dos = sens === 3, saut = pas === 1 || pas === 3 ? 1 : 0, coupe = COUPES[A.tenue];
  // l'origine : le milieu du corps, le haut du crâne
  function r(a, b, l, h, c) { x.fillStyle = c; x.fillRect(L / 2 + a, 11 + b, l, h); }
  function corps(a, b, l, h, c) { r(a, b + saut * -1, l, h, c); }           // ce qui monte d'un pixel quand on marche
  var P = A.peau, P2 = teinte(P, .82), C = A.c, C2 = teinte(C, .76), C3 = teinte(C, 1.2), T = A.c2, T2 = teinte(T, .8), V = A.chev, V2 = teinte(V, .72), V3 = teinte(V, 1.22);
  var CUIR = "#4A3222", BAS = A.tenue === "sansculotte" ? "#E9E4D4" : A.tenue === "redingote" ? "#4B4F5E" : A.tenue === "poilu" ? T : A.tenue === "paysan" ? "#5B4A2C" : teinte(A.tenue === "tunique" ? T : "#6B5A42", .9);

  // ----- les jambes, ou les pieds sous la robe -----
  var a1 = pas === 1 ? 1 : 0, a3 = pas === 3 ? 1 : 0;
  if (coupe === "robe") {
    if (profil) { r(-3 + a1 * 2 - a3, 22, 4, 2, CUIR); if (a1 || a3) r(0 - a1 * 3 + a3 * 2, 22 - 1, 3, 2, CUIR); }
    else { r(-4, 22 - a1, 3, 2, CUIR); r(1, 22 - a3, 3, 2, CUIR); }
  } else if (profil) {
    if (a1 || a3) { r(-4, 18, 3, 3, teinte(rgbHex(BAS), .8)); r(-5, 21, 3, 2, CUIR); r(1, 18, 3, 4, BAS); r(1, 22, 4, 2, CUIR); }
    else { r(-2, 18, 4, 4, BAS); r(-2, 22, 5, 2, CUIR); }
  } else {
    r(-4, 18, 3, 4 - a1, BAS); r(1, 18, 3, 4 - a3, teinte(rgbHex(BAS), .9));
    r(-4, 22 - a1, 3, 2, CUIR); r(1, 22 - a3, 3, 2, CUIR);
  }

  // ----- le corps -----
  var bas = coupe === "robe" ? 22 : coupe === "manteau" ? 20 : 18, bl = profil ? 4 : 5;
  for (var y = 11; y < bas; y++) {
    var e = coupe === "tunique" ? (y > 15 ? 0 : 0) : Math.min(profil ? 1 : 2, Math.floor((y - 12) / 4)), g = -bl - Math.max(0, e), w = 2 * bl + 2 * Math.max(0, e);
    corps(g, y, w, 1, C); corps(g + w - 2, y, 2, 1, C2);
    if (y > 11 && y < 15) corps(g + 1, y, 1, 1, C3);
  }
  corps(-bl, bas - 1, 2 * bl + (coupe === "tunique" ? 0 : 2), 1, C2);
  // les détails de chaque tenue
  if (A.tenue === "tunique" || A.tenue === "paysan" || A.tenue === "explorateur") {
    corps(-bl, 15, 2 * bl, 1, A.tenue === "tunique" ? T : CUIR);
    if (!dos && !profil) { corps(-1, 11, 2, 2, T); if (A.tenue === "explorateur") { corps(-4, 13, 3, 1, T); corps(1, 13, 3, 1, T); } if (A.tenue === "paysan") corps(1, 16, 2, 2, "#A08B66"); }
  } else if (A.tenue === "chevalier") {
    corps(-bl, 11, 2 * bl, 7, "#9AA3AD"); corps(-bl + 1, 11, 2 * bl - 2, 8, C); corps(-bl, 15, 2 * bl, 1, CUIR); if (!profil && !dos) corps(-1, 11, 2, 8, T);
  } else if (A.tenue === "toge" || A.tenue === "guide" || A.tenue === "guide-geo") {
    for (var i = 0; i < 9; i++) corps((dos ? 3 - i : -4 + i) - (profil ? 0 : 0), 11 + i, 2, 2, T);
    corps(-3, 19, 1, 3, C2);
  } else if (A.tenue === "byzantin") {
    if (!profil) { corps(-1, 11, 2, 11, T); corps(-5, 11, 10, 1, T); if (!dos) { corps(-1, 13, 2, 1, "#B03A2E"); corps(-1, 17, 2, 1, "#2E7D5B"); } } else corps(2, 11, 1, 11, T);
    corps(-bl - 2, 21, 2 * bl + 4, 1, T);
  } else if (A.tenue === "moine") {
    corps(-bl - 1, 15, 2 * bl + 2, 1, "#D8B26E"); if (!dos) corps(profil ? 1 : 2, 16, 1, 4, "#D8B26E"); corps(-bl, 11, 2 * bl, 1, T);
  } else if (A.tenue === "marchand") {
    corps(-bl, 11, 2 * bl, 2, T); corps(-bl - 2, 21, 2 * bl + 4, 1, T); if (!dos && !profil) { corps(0, 13, 1, 8, C2); corps(-1, 14, 1, 1, "#E8C547"); corps(-1, 17, 1, 1, "#E8C547"); }
  } else if (A.tenue === "savant") {
    for (var k = 0; k < 7; k++) corps(-4 + k, 11 + k, 2, 1, T); corps(-bl - 1, 17, 2 * bl + 2, 1, T);
  } else if (A.tenue === "humaniste") {
    corps(-bl, 11, 2 * bl, 2, "#7A5534"); if (!dos) { corps(profil ? 1 : -1, 11, 2, 1, T); corps(profil ? 3 : -2, 13, 1, 8, "#7A5534"); if (!profil) corps(1, 13, 1, 8, "#7A5534"); }
  } else if (A.tenue === "pelerin") {
    corps(-bl - 1, 11, 2 * bl + 2, 4, T); corps(-bl - 1, 14, 2 * bl + 2, 1, T2); if (!dos && !profil) corps(-1, 12, 2, 2, "#FBF6EC"); corps(-bl, 17, 2 * bl, 1, CUIR);
  } else if (A.tenue === "redingote") {
    if (!dos) { corps(profil ? 2 : -1, 11, 2, 5, T); if (!profil) { corps(-1, 11, 2, 1, "#C0392B"); corps(0, 16, 1, 4, C2); } } corps(-bl, 15, 1, 1, "#C9A96B");
  } else if (A.tenue === "sansculotte") {
    if (!dos && !profil) corps(-1, 11, 2, 7, T); corps(-bl, 15, 2 * bl, 2, "#C0392B");
  } else if (A.tenue === "poilu") { corps(-bl, 15, 2 * bl, 1, T); if (!dos && !profil) { corps(-4, 12, 2, 2, T); corps(2, 12, 2, 2, T); } }

  // ----- les bras -----
  var M = A.tenue === "chevalier" ? "#9AA3AD" : C2;
  if (profil) { var ba = a1 ? -2 : a3 ? 1 : 0; corps(-1 + ba, 12, 3, 4, M); corps(-1 + ba, 16, 3, 2, P); }
  else { corps(-7, 11 + a3, 2, 5, M); corps(-7, 16 + a3, 2, 2, P); corps(5, 11 + a1, 2, 5, M); corps(5, 16 + a1, 2, 2, P2); }

  // ----- la tête -----
  function tete(c) { corps(-4, 0, 8, 1, c); corps(-5, 1, 10, 1, c); corps(-6, 2, 12, 7, c); corps(-5, 9, 10, 1, c); corps(-4, 10, 8, 1, c); }
  tete(P); corps(-4, 10, 8, 1, P2); corps(5, 4, 1, 5, P2);
  var OEIL = "#2A1E2A";
  if (sens === 0) { corps(-3, 5, 1, 2, OEIL); corps(2, 5, 1, 2, OEIL); corps(-5, 7, 1, 1, teinte("#E07A6A", 1.1)); corps(4, 7, 1, 1, teinte("#E07A6A", 1.1)); if (!A.barbe) corps(-1, 8, 2, 1, P2); }
  else if (profil) { corps(3, 5, 1, 2, OEIL); corps(6, 6, 1, 2, P); corps(3, 8, 2, 1, P2); }

  // ----- les cheveux -----
  var ras = A.coiffure === "rase", long = A.coiffure === "long", boucles = A.coiffure === "boucles", tresses = A.coiffure === "tresses", chignon = A.coiffure === "chignon";
  if (dos) {
    corps(-4, 0, 8, 1, V); corps(-5, 1, 10, 1, V); corps(-6, 2, 12, ras ? 4 : 6, V); if (!ras) corps(-5, 8, 10, 1, V2); corps(-3, 2, 4, 1, V3);
    if (long) { corps(-6, 7, 12, 6, V); corps(-5, 13, 10, 1, V2); }
  } else if (profil) {
    corps(-4, 0, 8, 1, V); corps(-5, 1, 10, 1, V); corps(-6, 2, 11, 1, V); corps(-6, 3, ras ? 4 : 8, 1, V); if (!ras) { corps(-6, 4, 5, 4, V); corps(-6, 8, 3, 1, V2); corps(4, 2, 2, 1, V); }
    corps(-3, 1, 4, 1, V3); if (long) { corps(-6, 6, 4, 7, V); corps(-6, 13, 3, 1, V2); }
  } else {
    corps(-4, 0, 8, 1, V); corps(-5, 1, 10, 1, V); corps(-6, 2, 12, ras ? 1 : 2, V); corps(-3, 1, 4, 1, V3);
    if (!ras) { corps(-6, 4, 2, 2, V); corps(4, 4, 2, 2, V); corps(-2, 4, 2, 1, V); corps(-6, 6, 1, 1, V2); corps(5, 6, 1, 1, V2); }
    if (long) { corps(-7, 3, 2, 9, V); corps(5, 3, 2, 9, V); corps(-7, 12, 2, 1, V2); corps(5, 12, 2, 1, V2); }
  }
  if (boucles) { [[-7, 2], [-7, 5], [6, 2], [6, 5], [-5, -1], [-1, -1], [3, -1]].forEach(function (b) { corps(b[0], b[1], 2, 2, V); }); corps(-3, 0, 2, 1, V3); corps(1, 0, 2, 1, V3); }
  if (chignon) { corps(profil ? -8 : -2, profil ? 1 : -3, 4, 4, V); corps(profil ? -7 : -1, profil ? 2 : -2, 1, 1, V3); }
  if (tresses) { if (profil) { corps(-5, 8, 3, 7, V); corps(-5, 13, 3, 1, "#E8C547"); } else { corps(-7, 5, 2, 9, V); corps(5, 5, 2, 9, V); corps(-7, 12, 2, 1, "#E8C547"); corps(5, 12, 2, 1, "#E8C547"); } }

  // ----- la barbe -----
  if (A.barbe && !dos) {
    var lg = A.barbe === "longue" ? 4 : 0;
    if (profil) { corps(-1, 8, 6, 3 + lg, V); corps(3, 7, 3, 1, V); corps(0, 10 + lg, 5, 1, V2); }
    else { corps(-6, 7, 2, 2, V); corps(4, 7, 2, 2, V); corps(-5, 9, 10, 1, V); corps(-4, 10, 8, 1 + Math.min(2, lg), V); if (lg) { corps(-3, 12, 6, 2, V); corps(-2, 14, 4, 1, V2); } corps(-3, 7, 6, 1, V); corps(-1, 8, 2, 1, P2); corps(-4, 8, 3, 1, V); corps(1, 8, 3, 1, V); }
  }

  // ----- le chapeau -----
  var OR = "#F2C33C", OR2 = "#B9851C";
  switch (A.chapeau) {
    case "couronne": corps(-6, 0, 12, 3, OR); corps(-6, 2, 12, 1, OR2); [-6, -2, 1, 5].forEach(function (a) { corps(a, -3, 1, 3, OR); }); corps(-4, -1, 1, 1, OR); corps(3, -1, 1, 1, OR); if (!dos) { corps(-1, 1, 2, 1, "#C0392B"); corps(-4, 1, 1, 1, "#3E7CB1"); corps(3, 1, 1, 1, "#3E7CB1"); } break;
    case "laurier": corps(-6, 2, 12, 1, "#3F8F4F"); [-6, -4, 3, 5].forEach(function (a) { corps(a, 1, 1, 1, "#6BBF6B"); corps(a, 3, 1, 1, "#2E6E3B"); }); corps(-2, 1, 1, 1, "#6BBF6B"); corps(1, 1, 1, 1, "#6BBF6B"); break;
    case "capuche": var K = A.tenue === "moine" ? C : "#7A5534", K2 = teinte(rgbHex(K), .78);
      corps(-4, -1, 8, 1, K); corps(-6, 0, 12, 3, K); corps(-7, 2, 2, 9, K); if (dos) { corps(-6, 2, 12, 9, K); corps(-3, 11, 6, 2, K2); } else if (profil) { corps(-7, 2, 7, 9, K); corps(-1, 3, 1, 7, K2); corps(-7, 10, 6, 2, K2); } else { corps(5, 2, 2, 9, K2); corps(-6, 10, 12, 2, K2); } break;
    case "paille": case "pelerin": case "explorateur": var B = { paille: ["#E3C063", "#B98F35"], pelerin: ["#7A5534", "#553920"], explorateur: ["#B99B66", "#8A6E40"] }[A.chapeau];
      corps(-4, -3, 8, 2, B[0]); corps(-5, -1, 10, 3, B[0]); corps(-5, 1, 10, 1, A.chapeau === "pelerin" ? "#E3D3B4" : "#6B4423"); corps(-9, 2, 18, 2, B[0]); corps(-9, 3, 18, 1, B[1]); if (A.chapeau === "pelerin" && !dos) corps(-1, -2, 2, 2, "#FBF6EC"); break;
    case "casque": corps(-2, -3, 4, 1, "#C9D0D8"); corps(-4, -2, 8, 1, "#B4BCC6"); corps(-6, -1, 12, 4, "#9AA3AD"); corps(-4, -1, 2, 3, "#D5DBE2"); corps(-6, 3, 12, 1, "#6C7580"); if (sens === 0) corps(-1, 3, 2, 4, "#8A939E"); if (dos) corps(-6, 3, 12, 5, "#8A939E"); if (profil) corps(5, 3, 1, 4, "#8A939E"); break;
    case "turban": corps(-4, -4, 8, 1, "#FFFFFF"); corps(-6, -3, 12, 3, "#F4F0E6"); corps(-7, -1, 14, 4, "#F4F0E6"); corps(-6, 0, 12, 1, "#CFC7B4"); corps(-5, -2, 9, 1, "#CFC7B4"); corps(-6, 3, 12, 1, "#CFC7B4"); if (!dos) corps(profil ? 3 : -1, -2, 2, 2, A.c === "#F4F0E6" ? "#2E7D5B" : C); break;
    case "toque": corps(-5, -3, 10, 2, "#B3262E"); corps(-6, -1, 12, 3, "#B3262E"); corps(-6, 2, 12, 1, "#F1E3C6"); corps(-4, -2, 3, 1, "#D8545B"); break;
    case "beret": corps(-5, -2, 11, 1, "#2B2B33"); corps(-7, -1, 14, 3, "#2B2B33"); corps(-6, 2, 11, 1, "#17171C"); corps(-4, -1, 4, 1, "#4B4B58"); break;
    case "bonnet": corps(-5, -2, 9, 2, "#C0392B"); corps(-6, 0, 12, 3, "#C0392B"); corps(1, -4, 5, 3, "#C0392B"); corps(4, -2, 3, 2, "#97281C"); corps(-6, 2, 12, 1, "#97281C"); if (!dos) { corps(-5, 0, 2, 2, "#2F5DA8"); corps(-4, 1, 1, 1, "#FFFFFF"); } break;
    case "bicorne": corps(-5, -3, 10, 2, "#1F1F28"); corps(-9, -1, 18, 3, "#1F1F28"); corps(-9, -1, 18, 1, "#C9A96B"); if (!dos) { corps(3, -1, 2, 2, "#C0392B"); corps(3, 0, 1, 1, "#FFFFFF"); } break;
    case "hautforme": corps(-5, -8, 10, 9, "#23232C"); corps(-4, -8, 2, 8, "#454553"); corps(-5, -1, 10, 1, "#7A2B2B"); corps(-7, 1, 14, 1, "#23232C"); break;
    case "adrian": corps(-3, -3, 6, 1, "#5D7088"); corps(-5, -2, 10, 3, "#7C93B5"); corps(-7, 1, 14, 2, "#7C93B5"); corps(-7, 2, 14, 1, "#4A5A73"); corps(-3, -2, 3, 1, "#A5B7D0"); break;
  }

  // ----- le contour : la silhouette décalée d'un pixel dans les quatre directions, passée en sombre -----
  z.drawImage(t, 1, 0); z.drawImage(t, -1, 0); z.drawImage(t, 0, 1); z.drawImage(t, 0, -1);
  z.globalCompositeOperation = "source-in"; z.fillStyle = "#241C2C"; z.fillRect(0, 0, L, H);
  z.globalCompositeOperation = "source-over"; z.drawImage(t, 0, 0);
  NB++;
  return CACHE[cle] = s;
}
function rgbHex(c) {
  if (c.charAt(0) === "#") return c;
  var v = c.match(/\d+/g); return "#" + v.slice(0, 3).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("");
}
// ----- les compagnons : (x, pied) au sol ; sens : 1 vers la droite, -1 vers la gauche ; pas : 0 ou 1 -----
var N = "#241C2C";
function bete(corps) {
  return function (c, x, pied, sens, pas, t) {
    c.save(); c.translate(x, pied); if (sens < 0) c.scale(-1, 1);
    corps(function (a, b, l, h, col) { c.fillStyle = col; c.fillRect(a, b, l, h); }, pas, t);
    c.restore();
  };
}
function quatrePattes(q) {
  return bete(function (r, pas, t) {
    r(-5, 0, 10, 1, "rgba(20,30,20,.28)");
    r(-6, -8, 9, 6, N); r(1, -12, 8, 8, N); r(-5, -2, 3, 3, N); r(1, -2, 3, 3, N);
    if (q.criniere) { r(0, -13, 9, 10, N); r(1, -12, 7, 8, q.criniere); }
    r(-5, -7, 8, 4, q.c); r(-5, -4, 8, 1, q.o); r(2, -11, 6, 6, q.c); r(6, -8, 2, 2, q.m || q.c);
    r(-4 + pas, -3, 1, 3, q.o); r(2 - pas, -3, 1, 3, q.o); r(5, -9, 1, 1, N); r(8, -8, 1, 1, N);
    if (q.pointues) { r(1, -13, 3, 2, N); r(5, -13, 3, 2, N); r(2, -12, 1, 1, q.c); r(6, -12, 1, 1, q.c); } else if (!q.criniere) { r(1, -11, 2, 4, N); r(2, -11, 1, 3, q.o); }
    var k = Math.sin(t / 220) > 0 ? 1 : 0; r(-8, -10 + k, 3, 4, N); r(-7, -9 + k, 1, 3, q.c); if (q.criniere) { r(-9, -11 + k, 3, 3, q.criniere); r(-3, -11, 4, 4, N); r(-2, -10, 3, 3, "#F4EBD2"); }
  });
}
function oiseau(q) {
  return bete(function (r, pas, t) {
    var y = -15 + Math.round(Math.sin(t / 260) * 2), h = Math.sin(t / 70) > 0;
    r(-3, 0, 6, 1, "rgba(20,30,20,.25)");
    r(-4, y - 1, 9, 10, N); r(-3, y, 7, 8, q.c); r(-2, y + 4, 4, 4, q.v); r(1, y + 1, 2, 2, "#FFF7DD"); r(2, y + 1, 1, 2, N); r(4, y + 2, 2, 2, "#E8A32E");
    if (h) { r(-7, y - 2, 5, 4, N); r(-6, y - 1, 4, 2, q.a); } else { r(-7, y + 4, 5, 4, N); r(-6, y + 5, 4, 2, q.a); }
  });
}
var ANIMAUX = {
  chat: quatrePattes({ c: "#9A9AA2", o: "#6C6C78", m: "#EDEDF2", pointues: true }), chien: quatrePattes({ c: "#C79A62", o: "#7E5A34", m: "#F2E3CB" }),
  lion: quatrePattes({ c: "#E2B04A", o: "#B4812B", m: "#F6E0A8", criniere: "#A8611F" }),
  chouette: oiseau({ c: "#A98660", v: "#EAD9BC", a: "#7C5C3C" }), perroquet: oiseau({ c: "#D8433A", v: "#F0B93A", a: "#2F7FD0" }),
  tortue: bete(function (r, pas) {
    r(-6, 0, 12, 1, "rgba(20,30,20,.28)"); r(-6, -7, 10, 7, N); r(3, -6, 5, 5, N);
    r(-5, -6, 8, 4, "#4E8B4A"); r(-3, -5, 2, 2, "#8BC27A"); r(0, -5, 2, 2, "#8BC27A"); r(-5, -2, 8, 1, "#D9C48A"); r(3, -5, 4, 3, "#9CC987"); r(5, -5, 1, 1, N);
    r(-4 + pas, -1, 2, 1, "#9CC987"); r(1 - pas, -1, 2, 1, "#9CC987");
  })
};
window.VillePerso = { ANIMAUX: ANIMAUX, apparence: apparence, dessin: dessin, teinte: teinte, L: L, H: H, PIED: PIED };
})();
