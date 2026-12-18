// Sauvegarde et restauration : progression gardée au rechargement, points de sauvegarde, code de secours,
// fichier de sauvegarde (export → import), données abîmées, et sauvegarde en ligne simulée (coupure puis retour du réseau).
// Usage : node t-sauvegarde.js [index.html|hors-ligne.html|app/index.html]
const { ouvrir } = require("./commun.js");
const page = process.argv[2] || "index.html";

// Base de données en ligne simulée (même interface que window.claude.use("db")), avec un interrupteur de panne.
function fausseBase() {
  const docs = {}, ecoutes = {};
  const B = (window.__base = { docs, panne: false, ecritures: 0 });
  const snap = (ch) => ({ exists: ch in docs, data: () => JSON.parse(JSON.stringify(docs[ch])), metadata: {} });
  const prevenir = (ch) => (ecoutes[ch] || []).forEach((f) => setTimeout(() => f(snap(ch)), 0));
  const erreur = () => Object.assign(new Error("hors ligne"), { code: "unavailable" });
  const doc = (ch) => ({
    async set(v) { if (B.panne) throw erreur(); docs[ch] = JSON.parse(JSON.stringify(v)); B.ecritures++; prevenir(ch); },
    async delete() { delete docs[ch]; },
    onSnapshot(f) { (ecoutes[ch] = ecoutes[ch] || []).push(f); setTimeout(() => f(snap(ch)), 0); return () => { ecoutes[ch] = ecoutes[ch].filter((g) => g !== f); }; },
  });
  const collection = (ch) => ({
    doc: (id) => doc(ch + "/" + id),
    orderBy: () => ({ limit: (n) => ({ get: async () => ({ docs: Object.keys(docs).filter((k) => k.startsWith(ch + "/")).map((k) => ({ id: k.slice(ch.length + 1), data: () => docs[k] })).sort((a, b) => (b.data().date > a.data().date ? 1 : -1)).slice(0, n) }) }) }),
  });
  window.claude = { use: async (nom) => (nom === "db" ? { doc, collection } : nom === "user" ? { can: async () => true } : null) };
}

(async () => {
  let ok = 0, total = 0;
  const verifier = (nom, cond, detail = "") => { total++; if (cond) ok++; console.log((cond ? "OK   " : "ÉCHEC ") + nom + (detail !== "" ? " → " + detail : "")); };
  const attendre = (p, ms) => p.waitForTimeout(ms);
  const valider = (p, n) => p.evaluate((n) => { Fen.tout(); validerEtape(n, { resultat: "reussite", maisons: ["gry", "ser"] }); }, n);

  /* ---------- 1. Dans le navigateur seul ---------- */
  let o = await ouvrir({ qualite: "basse", page, prefs: { fixe: true } });
  let { p } = o;
  await p.evaluate(() => { const c = registre.liste[0].id; parties[c].introVue = true; ouvrirClasse(c); });
  await attendre(p, 800);
  await valider(p, 1); await attendre(p, 4000); await valider(p, 2); await attendre(p, 4000);
  let r = await p.evaluate(() => ({ etape: etat.etape, pts: etat.points.gry, sauv: (ls.lire(CLE2 + "-sauv-" + courante) || []).length }));
  verifier("deux étapes validées", r.etape === 2 && r.pts === 20, JSON.stringify(r));
  verifier("un point de sauvegarde par étape", r.sauv === 2, r.sauv);

  await p.reload(); await p.waitForFunction(() => typeof parties !== "undefined" && Object.keys(parties).length > 0, null, { timeout: 120000 });
  r = await p.evaluate(() => ({ etape: parties[registre.liste[0].id].etape, pts: parties[registre.liste[0].id].points.gry }));
  verifier("progression gardée après rechargement", r.etape === 2 && r.pts === 20, JSON.stringify(r));

  // restaurer le point « après l'étape 1 »
  r = await p.evaluate(async () => {
    const c = registre.liste[0].id; ouvrirClasse(c); Fen.tout();
    const liste = await Store.sauvegardes(c); const s = liste.find((x) => /étape 1 /.test(x.label));
    Store.instantane("Avant la restauration", c); remplacerPartie(c, completer(JSON.parse(s.etat)), "test");
    return { etape: etat.etape, avant: (await Store.sauvegardes(c)).some((x) => x.label === "Avant la restauration" && x.etape === 2) };
  });
  verifier("restauration d'un point de sauvegarde", r.etape === 1, r.etape);
  verifier("point « avant la restauration » créé", r.avant);

  // code de secours (aller-retour)
  r = await p.evaluate(() => { const code = btoa(unescape(encodeURIComponent(JSON.stringify({ ...etat, pile: [] })))); const n = JSON.parse(decodeURIComponent(escape(atob(code)))); return n.etape === etat.etape && n.points.gry === etat.points.gry; });
  verifier("code de secours relu à l'identique", r);

  // fichier de sauvegarde : export puis import
  const [dl] = await Promise.all([p.waitForEvent("download"), p.evaluate(() => exporterFichier())]);
  const chemin = await dl.path(); const contenu = require("fs").readFileSync(chemin, "utf8"); if (process.env.VOIR) console.log(contenu.slice(0, 400));
  verifier("fichier de sauvegarde téléchargé", /reliques-des-fondateurs/.test(contenu), contenu.length + " octets");
  await p.evaluate(() => { const c = registre.liste[0].id; remplacerPartie(c, etatNeuf(), "remise à zéro (test)"); });
  r = await p.evaluate(async (txt) => {
    importerFichier(new File([txt], "s.json")); await new Promise((f) => setTimeout(f, 1200));
    const champ = document.querySelector('.f-corps input[aria-label="Confirmation"]'); if (!champ) return { erreur: [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" / ") || "pas de fenêtre" }; champ.value = "REMPLACER";
    [...document.querySelectorAll(".f-corps button")].find((b) => /Remplacer les classes/.test(b.textContent)).click();
    await new Promise((f) => setTimeout(f, 300)); const c = registre.liste[0].id; return { etape: parties[c].etape, pts: parties[c].points.gry };
  }, contenu);
  verifier("fichier rechargé : la partie revient", r.etape === 1 && r.pts === 10, JSON.stringify(r));

  // données abîmées (sauvegarde ancienne ou incomplète) : pas de NaN dans les sabliers
  r = await p.evaluate(() => { const c = registre.liste[0].id; const n = completer({ v: 1, etape: 3, points: { gry: 5 }, maitrise: { leo: 1 } }); remplacerPartie(c, n, "test"); ouvrirClasse(c); Fen.tout(); const e = parties[c]; return { total: totalPoints(e), ser: e.points.ser, iris: e.maitrise.iris, nan: [...document.querySelectorAll("#hud rect")].some((x) => /NaN/.test(x.getAttribute("y") + x.getAttribute("height"))) }; });
  verifier("partie incomplète complétée sans NaN", r.total === 5 && r.ser === 0 && r.iris === 0 && !r.nan, JSON.stringify(r));
  verifier("aucune erreur JavaScript (navigateur seul)", !o.erreurs.filter((e) => !/ERR_FAILED|Failed to load resource/.test(e)).length, o.erreurs.join(" | "));
  await o.fermer();

  /* ---------- 2. Sauvegarde en ligne simulée ---------- */
  o = await ouvrir({ qualite: "basse", page, prefs: { fixe: true }, avant: fausseBase }); p = o.p;
  await attendre(p, 1500);
  r = await p.evaluate(() => ({ mode: Store.mode, t: Store.etat().t }));
  verifier("sauvegarde en ligne branchée", r.mode === "db", r.t);
  await p.evaluate(() => { const c = registre.liste[0].id; parties[c].introVue = true; ouvrirClasse(c); });
  await attendre(p, 800); await valider(p, 1); await attendre(p, 4000);
  r = await p.evaluate(() => { const d = __base.docs["parties/" + courante]; return d && d.etape; });
  verifier("étape 1 envoyée en ligne", r === 1, r);

  await p.evaluate(() => { __base.panne = true; window.dispatchEvent(new Event("offline")); });
  await valider(p, 2); await attendre(p, 4000);
  r = await p.evaluate(() => ({ local: ls.lire(CLE2 + "-partie-" + courante).etape, enLigne: __base.docs["parties/" + courante].etape, t: Store.etat().t }));
  verifier("coupure : la partie est gardée sur l'appareil", r.local === 2 && r.enLigne === 1, JSON.stringify(r));
  verifier("coupure signalée à l'écran", /instable|attente|appareil/i.test(r.t), r.t);

  // retour du réseau : sans nouvelle action du professeur, la partie doit repartir en ligne
  await p.evaluate(() => { __base.panne = false; window.dispatchEvent(new Event("online")); });
  await attendre(p, 2500);
  r = await p.evaluate(() => ({ enLigne: __base.docs["parties/" + courante].etape, t: Store.etat().t }));
  verifier("retour du réseau : la partie repart en ligne", r.enLigne === 2, JSON.stringify(r));
  verifier("aucune erreur JavaScript (en ligne)", !o.erreurs.filter((e) => !/ERR_FAILED|Failed to load resource/.test(e)).length, o.erreurs.join(" | "));
  await o.fermer();

  console.log(`${ok}/${total} ${page}`); process.exit(ok === total ? 0 : 1);
})();
