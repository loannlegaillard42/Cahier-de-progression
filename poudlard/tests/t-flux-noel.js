// Ordre des scènes à l'ouverture : train (1re fois), puis Noël (une fois par classe et par saison), puis rien
const { ouvrir } = require("./commun.js");
(async () => {
  const o = await ouvrir({ qualite: "basse" }); const { p } = o; const R = [];
  const ouvrirEt = async (id) => { await p.evaluate((i) => { afficherAccueil(); ouvrirClasse(i); }, id); await p.waitForTimeout(800); const s = await p.evaluate(() => Scene3D.__scene() && Scene3D.__scene().id); if (s) { await p.evaluate(() => Scene3D.passerScene()); await p.waitForTimeout(300); } return s; };
  const ids = await p.evaluate(() => registre.liste.map((c) => c.id));
  R.push(["1re ouverture " + ids[0], await ouvrirEt(ids[0]), "express"]);
  R.push(["2e ouverture", await ouvrirEt(ids[0]), "noel"]);
  R.push(["3e ouverture", await ouvrirEt(ids[0]), null]);
  if (ids[1]) { await p.evaluate((i) => { parties[i].introVue = true; }, ids[1]); R.push(["autre classe " + ids[1], await ouvrirEt(ids[1]), "noel"]); }
  R.push(["hud visible après", await p.evaluate(() => !$("#hud").hidden), true]);
  await p.evaluate(() => fenetreScenes()); await p.waitForTimeout(300);
  R.push(["menu des scènes", await p.evaluate(() => document.querySelector(".menu-grille .menu-item b").textContent), "Joyeux Noël à Poudlard"]);
  await p.evaluate(() => { Fen.tout(); lancerEtape(); }); await p.waitForTimeout(600);
  R.push(["étape 1 s'ouvre", await p.evaluate(() => Fen.pile.length > 0), true]);
  let ok = 0; R.forEach(([n, v, att]) => { const b = JSON.stringify(v) === JSON.stringify(att); ok += b; console.log(b ? "OK  " : "ÉCHEC", n, "→", v); });
  console.log(`${ok}/${R.length}`, o.erreurs.filter((e) => !/ERR_FAILED/.test(e)).join("; ") || "aucune erreur");
  await o.fermer();
})();
