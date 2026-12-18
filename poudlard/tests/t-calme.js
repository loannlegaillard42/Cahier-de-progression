// Réglage du système « réduire les animations » : la carte 3D doit rester calme (pas d'orbite automatique,
// pas de travelling de caméra, marqueurs immobiles), et redevenir animée sans ce réglage.
const { ouvrir } = require("./commun.js");
(async () => {
  let ok = 0, total = 0; const verifier = (n, c, d = "") => { total++; if (c) ok++; console.log((c ? "OK   " : "ÉCHEC ") + n + (d !== "" ? " → " + d : "")); };
  for (const reduit of [true, false]) {
    const o = await ouvrir({ qualite: "basse", noel: "non", contexte: { reducedMotion: reduit ? "reduce" : "no-preference" } }); const { p } = o;
    const r = await p.evaluate(async () => {
      const { camera } = Scene3D.__cam(); const pos = () => camera.position.toArray().map((v) => +v.toFixed(2)).join(",");
      const a = pos(); await new Promise((f) => setTimeout(f, 2500)); const b = pos();   // accueil : orbite automatique
      const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); Fen.tout(); Scene3D.orbite(false);
      await new Promise((f) => setTimeout(f, 300)); Scene3D.survolGeneral(); await new Promise((f) => setTimeout(f, 150)); const d = pos();
      await new Promise((f) => setTimeout(f, 2500)); const e = pos();
      return { calme: Scene3D.calme, orbite: a !== b, travelling: d !== e };
    });
    if (reduit) { verifier("réglage détecté", r.calme === true); verifier("pas d'orbite automatique", !r.orbite); verifier("caméra : coupe au lieu d'un travelling", !r.travelling); }
    else { verifier("sans le réglage : animations normales", r.calme === false && r.orbite && r.travelling, JSON.stringify(r)); }
    verifier("aucune erreur JavaScript" + (reduit ? " (réduit)" : ""), !o.erreurs.filter((e) => !/ERR_FAILED|Failed to load/.test(e)).length, o.erreurs.join(" | "));
    await o.fermer();
  }
  console.log(`${ok}/${total}`); process.exit(ok === total ? 0 : 1);
})();
