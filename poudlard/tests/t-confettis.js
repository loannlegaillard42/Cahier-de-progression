// confettis : fin de chapitre (relique) et fin de partie, en ligne et hors ligne
const { ouvrir } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  for (const [page, tag] of [["index.html", "en-ligne"], ["hors-ligne.html", "hors-ligne"]]) {
    const o = await ouvrir({ page, noel: "non", w: 1100, h: 700 }); const { p } = o;
    await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); }); await p.waitForTimeout(500);
    await p.evaluate(() => Scene3D.passerScene && Scene3D.passerScene());
    console.log(tag, "confetti chargé :", await p.evaluate(() => typeof confetti));
    await p.evaluate(() => { etat.reliques = ["coupe"]; fenetreRelique("coupe", () => {}); }); 
    for (const ms of [600, 1600]) { await p.waitForTimeout(ms === 600 ? 600 : 1000); await p.screenshot({ path: D + `confettis-${tag}-relique-${ms}.png` }); }
    await p.evaluate(() => Fen.fermer()); await p.waitForTimeout(4000);
    await p.evaluate(() => { etat.points = { gry: 40, ser: 90, pou: 60, sep: 50 }; fenetreFinale(); }); await p.waitForTimeout(1200);
    await p.screenshot({ path: D + `confettis-${tag}-finale.png` });
    console.log(o.erreurs.join("\n") || "aucune erreur"); await o.fermer();
  }
})();
