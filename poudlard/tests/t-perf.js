const { ouvrir } = require("./commun.js");
(async () => {
  for (const noel of ["non", "oui"]) {
    const o = await ouvrir({ qualite: "haute", noel }); const { p } = o;
    await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; prefs["noel-" + c + "-" + new Date().getFullYear()] = 1; ouvrirClasse(c); });
    await p.waitForTimeout(1500);
    const r = [];
    for (const v of [[[70, 60, 85], [0, 3, -6]], [[0, 9, -9], [0, 7, -22]], [[18, 16, -6], [0, 12, -32]]]) { await p.evaluate(([a, b]) => Scene3D.__vue(a, b), v); await p.waitForTimeout(500); r.push(await p.evaluate(() => Scene3D.__info().appels)); }
    const cnt = await p.evaluate(() => { let n = 0, m = 0; const { camera } = Scene3D.__cam(); camera.parent; return 0; });
    console.log(noel, "appels par vue :", r.join(", "));
    await o.fermer();
  }
})();
