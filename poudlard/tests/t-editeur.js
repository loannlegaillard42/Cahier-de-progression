// Mode éditeur des énigmes : code, modification, enregistrement, aperçu, retour à l'origine, rechargement
// node t-editeur.js [page]   (captures dans captures/editeur-*.png)
const { ouvrir } = require("./commun.js");
const page = process.argv[2] || "index.html";
(async () => {
  const o = await ouvrir({ qualite: "basse", page, w: 1366, h: 860 }); const { p } = o; const R = [];
  const cap = (n) => p.screenshot({ path: `captures/editeur-${n}.png` });
  const id = await p.evaluate(() => registre.liste[0].id);
  await p.evaluate((i) => { parties[i].introVue = true; prefs["noel-" + i + "-" + new Date().getFullYear()] = 1; afficherAccueil(); ouvrirClasse(i); }, id); await p.waitForTimeout(800);
  await p.evaluate(() => { if (Scene3D.__scene && Scene3D.__scene()) Scene3D.passerScene(); }); await p.waitForTimeout(400);
  // Réglages → ouvrir l'éditeur → choisir un code
  await p.evaluate(() => fenetreReglages()); await p.waitForTimeout(300); await cap("1-reglages");
  await p.click("text=Ouvrir l'éditeur"); await p.waitForTimeout(300);
  R.push(["demande de choisir un code", await p.evaluate(() => document.querySelector(".fenetre h2").textContent), "Choisir un code"]);
  await p.fill('[aria-label="Nouveau code"]', "1234"); await p.fill('[aria-label="Confirmer le code"]', "1234"); await cap("2-code");
  await p.click("text=Enregistrer"); await p.waitForTimeout(400);
  R.push(["éditeur ouvert", await p.evaluate(() => !!document.querySelector(".ed-liste")), true]);
  // Étape 2 (questionnaire) : changer la question 1 et la bonne réponse
  await p.click(".ed-etape >> nth=1"); await p.waitForTimeout(300);
  const q1 = p.locator(".ed-carte").first().locator("textarea").first();
  await q1.fill("Question modifiée par le professeur ?");
  await p.locator(".ed-carte").first().locator('input[type="radio"]').nth(0).check(); await p.waitForTimeout(1000);
  R.push(["question enregistrée", await p.evaluate(() => quete(2).epreuve.questions[0].q), "Question modifiée par le professeur ?"]);
  R.push(["bonne réponse = choix A", await p.evaluate(() => { const Q = quete(2).epreuve.questions[0]; return Q.reponse === Q.choix[0]; }), true]);
  R.push(["badge « modifiée »", await p.evaluate(() => !!document.querySelector('.ed-etape[aria-current="true"] .ed-modif')), true]);
  R.push(["l'origine ne change pas", await p.evaluate(() => QUETES[2].epreuve.questions[0].q !== quete(2).epreuve.questions[0].q), true]);
  await cap("3-editeur-qcm");
  // Ajouter une question
  const nb = await p.evaluate(() => quete(2).epreuve.questions.length);
  await p.click("text=Ajouter une question"); await p.waitForTimeout(300);
  R.push(["question ajoutée", await p.evaluate(() => quete(2).epreuve.questions.length), nb + 1]);
  // Étapes ordre / association / code : le formulaire s'affiche
  for (const [n, sel] of [[3, ".ed-ordre"], [5, ".ed-paire"], [4, ".mono"]]) { await p.click(`.ed-etape >> nth=${n - 1}`); await p.waitForTimeout(250); R.push([`formulaire étape ${n}`, await p.evaluate((s) => document.querySelectorAll(s).length > 0, sel), true]); if (n === 3) await cap("4-editeur-ordre"); }
  // Aperçu élève de l'étape 2
  await p.click(".ed-etape >> nth=1"); await p.waitForTimeout(250);
  await p.click("text=Voir comme les élèves"); await p.waitForTimeout(400);
  await p.evaluate(() => { [...document.querySelectorAll(".onglet")][1].click(); }); await p.waitForTimeout(300);
  R.push(["aperçu montre la question modifiée", await p.evaluate(() => document.body.innerText.includes("Question modifiée par le professeur")), true]);
  await cap("5-apercu");
  await p.evaluate(() => Fen.fermer()); await p.waitForTimeout(200);
  // Rechargement : les modifications restent, l'éditeur redemande le code
  await p.reload(); await p.waitForFunction(() => typeof Scene3D !== "undefined" && Scene3D.ok, null, { timeout: 120000 });
  R.push(["après rechargement", await p.evaluate(() => quete(2).epreuve.questions[0].q), "Question modifiée par le professeur ?"]);
  await p.evaluate(() => ouvrirEditeur()); await p.waitForTimeout(300);
  await p.fill('[aria-label="Code du professeur"]', "0000"); await p.click("text=Entrer"); await p.waitForTimeout(300);
  R.push(["mauvais code refusé", await p.evaluate(() => !document.querySelector(".ed-liste")), true]);
  await cap("6-code-faux");
  await p.fill('[aria-label="Code du professeur"]', "1234"); await p.click("text=Entrer"); await p.waitForTimeout(300);
  R.push(["bon code accepté", await p.evaluate(() => !!document.querySelector(".ed-liste")), true]);
  // Revenir à l'origine
  await p.click(".ed-etape >> nth=1"); await p.waitForTimeout(200);
  await p.click("text=Revenir à l'énigme d'origine"); await p.waitForTimeout(200); await p.click("text=Oui, revenir à l'origine"); await p.waitForTimeout(300);
  R.push(["retour à l'origine", await p.evaluate(() => !Enigmes.modifiee(2) && quete(2) === QUETES[2]), true]);
  let ok = 0; R.forEach(([n, v, att]) => { const b = JSON.stringify(v) === JSON.stringify(att); ok += b; console.log(b ? "OK  " : "ÉCHEC", n, "→", v); });
  console.log(`${ok}/${R.length}`, o.erreurs.filter((e) => !/ERR_FAILED|Failed to load resource/.test(e)).join("; ") || "aucune erreur");
  await o.fermer();
})();
