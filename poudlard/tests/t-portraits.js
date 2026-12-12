const { ouvrir } = require("./commun.js");
(async () => {
  for (const [w, h, suf] of [[1280, 800, "pc"], [420, 820, "tel"]]) {
    const o = await ouvrir({ qualite: "basse", w, h }); const { p } = o;
    const ids = await p.evaluate(() => registre.liste.map((c) => c.id));
    await p.evaluate((i) => { parties[i].introVue = true; afficherAccueil(); ouvrirClasse(i); }, ids[0]); await p.waitForTimeout(800);
    if (await p.evaluate(() => Scene3D.__scene())) { await p.evaluate(() => Scene3D.passerScene()); await p.waitForTimeout(400); }
    await p.screenshot({ path: __dirname + `/captures/portraits-hud-${suf}.png` });
    const n = await p.evaluate(() => document.querySelectorAll("#hud-heros img.portrait").length + "/" + document.querySelectorAll("#hud-sabliers img.blason").length + " chargées:" + [...document.querySelectorAll("img.portrait,img.blason")].every((i) => i.complete && i.naturalWidth > 0));
    console.log(suf, "portraits/blasons HUD", n);
    if (suf === "pc") {
      await p.evaluate(() => { Fen.tout(); lancerEtape(); }); await p.waitForTimeout(700); await p.screenshot({ path: __dirname + `/captures/portraits-quete.png` });
      await p.evaluate(() => { const b = [...document.querySelectorAll(".onglets button")].find((x) => /preuve/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(400);
      await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /sultat|Terminer|Valider/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(400);
      await p.screenshot({ path: __dirname + `/captures/portraits-quete2.png` });
      console.log("m-choix blasons", await p.evaluate(() => document.querySelectorAll(".m-choix img.blason").length));
    }
    console.log(o.erreurs.filter((e) => !/ERR_FAILED/.test(e)).join("; ") || "aucune erreur"); await o.fermer();
  }
})();
