// Banc de test : sert poudlard/index.html en local, bibliothèques depuis source/vendor, Chromium logiciel
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const RACINE = require("path").resolve(__dirname, "..");
const VENDOR = RACINE + "/source/vendor";
fs.mkdirSync(path.join(__dirname, "captures"), { recursive: true });
function serveur() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split("?")[0]); const f = path.join(RACINE, u === "/" ? "index.html" : u);
      if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml" };
      res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}
async function ouvrir({ qualite = "moyenne", noel = "oui", w = 1280, h = 800, page = "index.html", prefs = {}, avant = null, contexte = {} } = {}) {
  const s = await serveur(); const port = s.address().port;
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DSF || 1), ...contexte });
  await ctx.route(/three\.min\.js/, (r) => r.fulfill({ path: VENDOR + "/three.min.js", contentType: "text/javascript" }));
  await ctx.route(/examples\/js\/.*\/(\w+)\.js/, (r) => { const n = r.request().url().match(/(\w+)\.js$/)[1]; r.fulfill({ path: VENDOR + "/" + n + ".js", contentType: "text/javascript" }); });
  await ctx.route(/confetti\.browser\.js/, (r) => r.fulfill({ path: VENDOR + "/confetti.browser.js", contentType: "text/javascript" }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const p = await ctx.newPage(); const erreurs = [];
  p.on("pageerror", (e) => erreurs.push("pageerror: " + e.message)); p.on("console", (m) => { if (m.type() === "error") erreurs.push("console: " + m.text()); });
  await p.addInitScript(([pr]) => { if (!localStorage.getItem("reliques-fondateurs-v1-prefs")) localStorage.setItem("reliques-fondateurs-v1-prefs", JSON.stringify(pr)); }, [{ force3d: true, muet: true, fixe: true, qualite, ...(noel ? { noel } : {}), ...prefs }]);
  if (avant) await p.addInitScript(avant);
  await p.goto(`http://localhost:${port}/${page}`); try { await p.waitForFunction(() => typeof Scene3D !== "undefined" && Scene3D.ok, null, { timeout: 120000 }); } catch (e) { console.log(erreurs.join("\n")); throw e; }
  return { p, nav, s, erreurs, fermer: async () => { await nav.close(); s.close(); } };
}
async function vue(p, pos, cible, fichier, attente = 600) {
  await p.evaluate(([a, b]) => Scene3D.__vue(a, b), [pos, cible]); await p.waitForTimeout(attente); await p.screenshot({ path: fichier });
}
module.exports = { ouvrir, vue };
