const { ouvrir, vue } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  const q = process.argv[2] || "moyenne";
  const o = await ouvrir({ qualite: q }); const { p } = o;
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; prefs["noel-" + c + "-" + new Date().getFullYear()] = 1; ouvrirClasse(c); });
  await p.waitForTimeout(1200);
  const h = await p.evaluate(() => { Scene3D.convoiU = 0.45; Scene3D.traineauA = 0; const v = Scene3D.routeHagrid.getPointAt(0.45); return [v.x, v.z]; });
  await p.waitForTimeout(300);
  await vue(p, [h[0] + 7, 5, h[1] + 5], [h[0] - 1.5, 1.5, h[1]], D + q + "-convoi.png", 800);
  await vue(p, [h[0] - 6, 3.5, h[1] + 7], [h[0] - 1, 1.8, h[1] + 1], D + q + "-convoi2.png", 800);
  await vue(p, [80, 47.5, 7], [90, 45, -2], D + q + "-traineau.png", 800);
  await vue(p, [-4, 3.2, -16], [-3, 2.4, -19.5], D + q + "-heros.png", 800);
  console.log(o.erreurs.join("\n") || "aucune erreur");
  await o.fermer();
})();
