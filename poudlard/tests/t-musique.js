// Musique d'ambiance : bouton, fenêtre, démarrage, morceau suivant, arrêt, mémorisation
// node t-musique.js [page]   (captures dans captures/musique-*.png)
const { ouvrir } = require("./commun.js");
const page = process.argv[2] || "index.html";
(async () => {
  const o = await ouvrir({ qualite: "basse", page, w: 1366, h: 860 }); const { p } = o; const R = []; const push0 = R.push.bind(R); R.push = (x) => { console.log("…", x[0], JSON.stringify(x[1])); return push0(x); };
  const cap = (n) => p.screenshot({ path: `captures/musique-${n}.png` });
  const id = await p.evaluate(() => registre.liste[0].id);
  await p.evaluate((i) => { parties[i].introVue = true; prefs["noel-" + i + "-" + new Date().getFullYear()] = 1; afficherAccueil(); ouvrirClasse(i); }, id); await p.waitForTimeout(800);
  await p.evaluate(() => { if (Scene3D.__scene && Scene3D.__scene()) Scene3D.passerScene(); }); await p.waitForTimeout(400);
  R.push(["13 morceaux", await p.evaluate(() => Musique.nb), 13]);
  R.push(["tous s'écrivent (2 tours)", await p.evaluate(() => Musique.MORCEAUX.every((_, i) => [0, 1].every((t) => Musique.ecrire(i, t).ev.length > 100))), true]);
  R.push(["durée d'un tour > 25 min", await p.evaluate(() => Musique.MORCEAUX.reduce((s, _, i) => s + Musique.ecrire(i, 0).duree, 0) > 1500), true]);
  await cap("1-bouton");
  await p.click("#btn-musique"); await p.waitForTimeout(300); await cap("2-fenetre-coupee");
  await p.click(".fenetre button:has-text(\"Coupée\")"); await p.waitForTimeout(1500);
  R.push(["musique lancée", await p.evaluate(() => Musique.actif), true]);
  R.push(["premier morceau = Valse", await p.evaluate(() => Musique.titre), "Valse des Fondateurs"]);
  R.push(["préférence mémorisée", await p.evaluate(() => JSON.parse(localStorage.getItem("reliques-fondateurs-v1-prefs")).musique), true]);
  await cap("3-fenetre-active");
  await p.click(".fenetre button:has-text(\"Suivant\")"); await p.waitForTimeout(800);
  R.push(["morceau suivant", await p.evaluate(() => Musique.titre !== "Valse des Fondateurs"), true]);
  await p.click(".fenetre button:has-text(\"Forte\")"); await p.waitForTimeout(200);
  R.push(["volume mémorisé", await p.evaluate(() => prefs.volMusique), "fort"]);
  await p.evaluate(() => Fen.fermer()); await p.waitForTimeout(300);
  R.push(["bouton allumé", await p.evaluate(() => document.querySelector("#btn-musique").classList.contains("allume")), true]);
  await cap("4-hud-allume");
  await p.evaluate(() => fenetreReglages()); await p.waitForTimeout(300); await cap("5-reglages");
  await p.evaluate(() => Fen.fermer());
  await p.click("#btn-musique"); await p.click(".fenetre button:has-text(\"Activée\")"); await p.waitForTimeout(300);
  R.push(["musique arrêtée", await p.evaluate(() => Musique.actif), false]);
  // rechargement : la musique, réactivée, repart au premier clic
  await p.evaluate(() => { prefs.musique = true; sauverPrefs(); }); await p.reload(); await p.waitForFunction(() => typeof Scene3D !== "undefined" && Scene3D.ok, null, { timeout: 120000 });
  R.push(["rien avant le clic", await p.evaluate(() => Musique.actif), false]);
  await p.mouse.click(683, 600); await p.waitForTimeout(1500);
  R.push(["repart au premier clic", await p.evaluate(() => Musique.actif), true]);
  let ok = true; for (const [n, v, att] of R) { const b = JSON.stringify(v) === JSON.stringify(att); ok = ok && b; console.log(b ? "OK " : "ÉCHEC", n, b ? "" : `(obtenu ${JSON.stringify(v)})`); }
  const err = o.erreurs.filter((e) => !/Failed to load resource/.test(e)); if (err.length) { ok = false; console.log(err.join("\n")); }
  console.log(ok ? "TOUT EST BON" : "PROBLÈME"); await o.fermer(); process.exit(ok ? 0 : 1);
})();
