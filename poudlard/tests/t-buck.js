const { ouvrir } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  const page = process.argv[2] || "index.html", tag = process.argv[3] || "en-ligne", hippo = process.argv[4] || "";
  const t0 = Date.now(); const o = await ouvrir({ page, noel: "non", qualite: process.env.Q || "moyenne", prefs: { hippo }, w: +(process.env.W || 1280), h: +(process.env.H || 800) }); const { p } = o;
  const etat0 = await p.evaluate(() => Scene3D.buckEtat);
  if (!hippo) await p.waitForFunction(() => Scene3D.buckEtat !== "chargement", null, { timeout: 30000 });
  const info = await p.evaluate(() => { const h = Scene3D.hippogriffe, b = new THREE.Box3().setFromObject(h), d = h.position; return { etat: Scene3D.buckEtat, ailes: h.userData.ailes.length, anim: !!h.userData.anim, haut: +(b.max.y - b.min.y).toFixed(2), pos: [d.x, d.y, d.z].map((v) => +v.toFixed(2)) }; });
  console.log(tag, "état au démarrage :", etat0, "→", JSON.stringify(info), "temps", Date.now() - t0, "ms");
  const [x, y, z] = info.pos;
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); }); await p.waitForTimeout(500);
  await p.evaluate(() => Scene3D.passerScene && Scene3D.passerScene());
  await p.evaluate(([a, b]) => Scene3D.__vue(a, b), [[x + 5, y + 3.0, z + 3.5], [x, y + 1.4, z]]); await p.waitForTimeout(900);
  await p.screenshot({ path: D + `${tag}-repos.png` });
  console.log("info rendu", JSON.stringify(await p.evaluate(() => Scene3D.__info())));
  if (process.env.SCENE) {
    await p.evaluate(() => jouerScene("hippogriffe")); await p.waitForTimeout(300);
    for (const t of [1.7, 5, 8, 13.8]) { await p.evaluate((t) => Scene3D.__aller(t, true), t); await p.waitForTimeout(700); await p.screenshot({ path: D + `${tag}-scene-${t}.png` }); }
    await p.evaluate(() => Scene3D.__aller(30, false)); await p.waitForTimeout(900);
    console.log("après scène :", await p.evaluate(() => [!!Scene3D.__scene(), Scene3D.hippogriffe.userData.ailes.map((a) => [a.rotation.x, a.rotation.y].map((v) => +v.toFixed(3)))]));
  }
  console.log(o.erreurs.join("\n") || "aucune erreur");
  await o.fermer();
})();
