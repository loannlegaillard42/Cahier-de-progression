// Captures du décor de Noël
const { ouvrir, vue } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
require("fs").mkdirSync(D, { recursive: true });
(async () => {
  const q = process.argv[2] || "moyenne", seul = process.argv[3];
  const o = await ouvrir({ qualite: q }); const { p } = o;
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; prefs["noel-" + c + "-" + new Date().getFullYear()] = 1; ouvrirClasse(c); });
  await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => Scene3D.__info())));
  const V = {
    general: [[70, 60, 85], [0, 3, -6]],
    chateau: [[18, 16, -6], [0, 12, -32]],
    entree: [[0, 9, -9], [0, 7, -22]],
    saule: [[0, 7, 39], [-8, 4.5, 28.5]],
    village: [[42, 9, 4], [55, 3, 15]],
    hagrid: [[-12, 6, 6], [-20, 2, 7]],
    lac: [[0, 14, 30], [22, 0, 6]],
  };
  for (const [n, [a, b]] of Object.entries(V)) { if (seul && !seul.split(",").includes(n)) continue; await vue(p, a, b, D + `${q}-${n}.png`, 800); }
  console.log(o.erreurs.join("\n") || "aucune erreur");
  await o.fermer();
})();
