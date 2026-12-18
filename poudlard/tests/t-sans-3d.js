// Version en ligne quand les bibliothèques 3D (CDN) sont bloquées, et ordinateur sans WebGL :
// le jeu doit rester utilisable (carte 2D, accueil, classes), sans erreur JavaScript.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const RACINE = path.resolve(__dirname, "..");
(async () => {
  const s = http.createServer((req, res) => { const f = path.join(RACINE, decodeURIComponent(req.url.split("?")[0])); if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); fs.createReadStream(f).pipe(res); }).listen(0);
  await new Promise((r) => s.on("listening", r));
  let ok = 0, total = 0;
  for (const [nom, page, args, bloquer] of [["CDN bloqué", "index.html", [], true], ["sans WebGL", "hors-ligne.html", ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"], false]]) {
    const nav = await chromium.launch({ args }); const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 } });
    if (bloquer) await ctx.route(/cdnjs|jsdelivr/, (r) => r.abort());
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const p = await ctx.newPage(); const err = [];
    p.on("pageerror", (e) => err.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|Error creating WebGL context/.test(m.text())) err.push(m.text()); });
    await p.goto(`http://localhost:${s.address().port}/${page}`); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const lire = (f, d) => { try { return f(); } catch (e) { return d; } }; return { scene: lire(() => Scene3D.ok, "absent"), accueil: !!document.querySelector("#accueil") && !document.querySelector("#accueil").hidden, classes: lire(() => registre.liste.length, 0) }; });
    let ouvre = false; try { ouvre = await p.evaluate(() => { const c = Object.keys(parties)[0]; parties[c].introVue = true; ouvrirClasse(c); return !$("#hud").hidden; }); } catch (e) { err.push("ouvrirClasse : " + e.message); }
    await p.screenshot({ path: path.join(__dirname, "captures", `sans-3d-${bloquer ? "cdn" : "webgl"}.png`) });
    const v = r.scene === false && r.accueil && r.classes > 0 && ouvre && !err.length; total++; if (v) ok++;
    console.log(v ? "OK  " : "ÉCHEC", nom, JSON.stringify(r), "partie ouverte:", ouvre, err.length ? "erreurs: " + err.join(" | ") : "aucune erreur");
    await nav.close();
  }
  s.close(); console.log(`${ok}/${total}`); process.exit(ok === total ? 0 : 1);
})();
