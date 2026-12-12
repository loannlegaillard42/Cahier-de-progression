const { ouvrir, vue } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  for (const [q, noel] of [["moyenne", "non"], ["basse", "oui"], ["haute", "oui"]]) {
    const o = await ouvrir({ qualite: q, noel }); const { p } = o;
    await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); });
    await p.waitForTimeout(1500);
    const sc = await p.evaluate(() => Scene3D.__scene() && Scene3D.__scene().id);
    if (sc) { await p.evaluate(() => Scene3D.passerScene()); await p.waitForTimeout(400); }
    const info = await p.evaluate(() => Object.assign(Scene3D.__info(), { noel: Scene3D.noel, surtitre: $("#accueil .surtitre").textContent }));
    await vue(p, [70, 60, 85], [0, 3, -6], D + `mode-${q}-${noel}.png`, 900);
    // réglages : présence du bouton Noël
    await p.evaluate(() => fenetreReglages()); await p.waitForTimeout(300);
    const reg = await p.evaluate(() => [...document.querySelectorAll(".reglage b")].map((b) => b.textContent).join(" | "));
    await p.screenshot({ path: D + `reglages-${q}-${noel}.png` });
    console.log(q, noel, "scène auto:", sc, JSON.stringify(info), "\n  réglages:", reg, "\n  erreurs:", o.erreurs.filter((e) => !/ERR_FAILED/.test(e)).join("; ") || "aucune");
    await o.fermer();
  }
})();
