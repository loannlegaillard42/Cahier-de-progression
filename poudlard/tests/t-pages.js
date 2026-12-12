const { ouvrir } = require("./commun.js");
(async () => {
  for (const page of ["hors-ligne.html", "app/index.html"]) {
    const o = await ouvrir({ qualite: "basse", page });
    const r = await o.p.evaluate(() => [Scene3D.noel, Scene3D.__info().tri > 0, typeof Scene3D.jouerScene]);
    console.log(page, JSON.stringify(r), o.erreurs.filter((e) => !/ERR_FAILED/.test(e)).join("; ") || "aucune erreur");
    await o.fermer();
  }
})();
