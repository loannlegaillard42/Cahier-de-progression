const { ouvrir } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  const o = await ouvrir({ noel: "non" }); const { p } = o;
  await p.waitForFunction(() => Scene3D.buckEtat === "glb", null, { timeout: 30000 });
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); }); await p.waitForTimeout(400); await p.evaluate(() => Scene3D.passerScene && Scene3D.passerScene());
  const [x, y, z] = await p.evaluate(() => { const d = Scene3D.hippogriffe.position; return [d.x, d.y, d.z]; });
  for (const [nom, a] of [["haut", 0.85], ["bas", -0.55]]) {
    await p.evaluate((a) => { const h = Scene3D.hippogriffe; h.position.y += 1.5; h.userData.ailes.forEach((w) => w.userData.regler(a, 1)); }, a);
    await p.evaluate(([a, b]) => Scene3D.__vue(a, b), [[x + 5.5, y + 4.2, z + 3.8], [x, y + 2.6, z]]); await p.waitForTimeout(900);
    await p.screenshot({ path: D + `ailes-${nom}.png`, clip: { x: 290, y: 120, width: 700, height: 520 } });
    await p.evaluate(() => { Scene3D.hippogriffe.position.y -= 1.5; });
  }
  console.log(o.erreurs.join("\n") || "aucune erreur"); await o.fermer();
})();
