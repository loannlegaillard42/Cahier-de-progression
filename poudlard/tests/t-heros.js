// Gros plan sur chacun des quatre héros (coiffure, lunettes, fleur), de face et de trois quarts dos, avec et sans Noël.
// Usage : node t-heros.js [page] [suffixe]   → captures/heros-<noel>-<maison><suffixe>.png
const { ouvrir } = require("./commun.js");
const D = require("path").join(__dirname, "captures") + "/";
const page = process.argv[2] || "index.html", suf = process.argv[3] || "";
(async () => {
  for (const noel of ["non", "oui"]) {
    const o = await ouvrir({ qualite: "haute", noel, page, w: 900, h: 600 }); const { p } = o;
    await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; prefs["noel-" + c + "-" + new Date().getFullYear()] = 1; ouvrirClasse(c); Fen.tout(); Scene3D.orbite(false); Scene3D.__cam().controls.minDistance = 0.5; document.querySelector("#hud").hidden = true; });
    await p.waitForTimeout(1500);
    for (const [i, m] of ["gry", "ser", "pou", "sep"].entries()) {
      for (const [vue, a] of [["face", 0], ["profil", 1.4]]) {
        await p.evaluate(([i, a]) => {
          const eq = Scene3D.__equipe(); const h = eq.children[i]; eq.children.forEach((c, k) => { if (k < 4) c.visible = k === i; });
          const w = new THREE.Vector3(); h.getWorldPosition(w); const ang = h.rotation.y + a, cible = [w.x, w.y + 1.75, w.z];
          Scene3D.__vue([w.x + Math.sin(ang) * 2.4, w.y + 2.2, w.z + Math.cos(ang) * 2.4], cible);
        }, [i, a]);
        await p.waitForTimeout(500); await p.screenshot({ path: D + `heros-${noel}-${m}-${vue}${suf}.png`, clip: { x: 300, y: 120, width: 300, height: 330 } });
      }
    }
    console.log(noel, "erreurs :", o.erreurs.filter((x) => !/ERR_FAILED|Failed to load/.test(x)).join("; ") || "aucune");
    await o.fermer();
  }
})();
