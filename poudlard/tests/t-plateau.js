const { ouvrir, vue } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  const style = process.argv[2] === "classique" ? "" : (process.argv[2] || "plateau"), noel = process.argv[3] || "non", seul = process.argv[4], q = process.argv[5] || "moyenne";
  const o = await ouvrir({ qualite: q, noel, prefs: { style } }); const { p } = o;
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; prefs["noel-" + c + "-" + new Date().getFullYear()] = 1; ouvrirClasse(c); });
  await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => Scene3D.__info())));
  const V = {
    general: [[70, 60, 85], [0, 3, -6]],
    heros: [[0.9, 5.7, -18.3], [-1.2, 4.9, -21.6]],
    hippo: [[-29.5, 6.5, 20.5], [-35, 4, 16]],
    hippo2: [[-31.5, 5, 11.5], [-35, 4, 16]],
    domaine: [[-10, 22, 30], [-20, 2, 8]],
    lac: [[0, 14, 30], [22, 0, 6]],
    proche: [[-0.2, 5.5, -19.4], [-1.3, 5.0, -21.6]],
    visage: [[-0.75, 5.75, -20.2], [-1.2, 5.55, -21.5]],
  };
  for (const [n, [a, b]] of Object.entries(V)) { if (seul && !seul.split(",").includes(n)) continue; await vue(p, a, b, D + `${style || "classique"}-${noel}-${n}.png`, 900); }
  console.log(o.erreurs.join("\n") || "aucune erreur");
  await o.fermer();
})();
