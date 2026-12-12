const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const R = require("path").resolve(__dirname, "..") + "/";
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] }); const p = await nav.newPage(); const err = [];
  p.on("pageerror", (e) => err.push(e.message));
  await p.addInitScript(() => localStorage.setItem("reliques-fondateurs-v1-prefs", JSON.stringify({ force3d: true, muet: true, fixe: true, qualite: "basse", noel: "non" })));
  const html = fs.readFileSync(R + "hors-ligne.html", "utf8").replace('const MODELES = {"buck_hippogriffe": "', 'const MODELES = {"buck_hippogriffe": "QUFBQ');
  await p.route("http://test.local/", (r) => r.fulfill({ body: html, contentType: "text/html" })); await p.goto("http://test.local/");
  await p.waitForFunction(() => typeof Scene3D !== "undefined" && Scene3D.ok, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  console.log("modèle abîmé →", await p.evaluate(() => [Scene3D.buckEtat, Scene3D.hippogriffe.children.length, Scene3D.hippogriffe.userData.ailes.length]), err.length ? err : "aucune erreur de page");
  await nav.close();
})();
