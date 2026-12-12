const { ouvrir } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
(async () => {
  const q = process.argv[2] || "moyenne", id = process.argv[3] || "noel", ts = (process.argv[4] || "1,4,7,9.5,12,14.5,17.5,20.5").split(",").map(Number);
  const ST = process.env.STYLE || "", NO = process.env.NOEL || "oui"; const o = await ouvrir({ qualite: q, noel: NO, prefs: { style: ST, hippo: process.env.HIPPO || "" } }); const { p } = o;
  await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); });
  await p.waitForFunction(() => Scene3D.__scene() && Scene3D.__scene().id === "noel", null, { timeout: NO === "non" ? 3000 : 30000 }).catch(() => console.log("pas de scène auto"));
  if (id !== "noel") { await p.evaluate(() => Scene3D.passerScene()); await p.waitForTimeout(300); await p.evaluate((i) => jouerScene(i), id); }
  for (const t of ts) { await p.evaluate((t) => Scene3D.__aller(t, true), t); await p.waitForTimeout(700); await p.screenshot({ path: D + `${ST}${process.env.HIPPO || ""}${q}-sc-${id}-${t}.png` }); }
  await p.evaluate(() => Scene3D.__aller(30, false)); await p.waitForTimeout(800);
  console.log("après :", await p.evaluate(() => [!!Scene3D.__scene(), $("#hud").hidden, $("#cinema").hidden, JSON.stringify(prefs)]));
  console.log(o.erreurs.join("\n") || "aucune erreur");
  await o.fermer();
})();
