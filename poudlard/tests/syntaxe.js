// Vérifie la syntaxe JavaScript des trois versions générées (scripts intégrés aux pages) et des tests.
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.resolve(__dirname, "..");
let ok = 0, total = 0;
for (const f of ["index.html", "hors-ligne.html", "app/index.html"]) {
  const html = fs.readFileSync(path.join(R, f), "utf8"); const blocs = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let erreurs = [];
  blocs.forEach((b, i) => { try { new vm.Script(b, { filename: `${f}#script${i + 1}` }); } catch (e) { erreurs.push(`script ${i + 1} : ${e.message}`); } });
  total++; if (!erreurs.length) ok++;
  console.log((erreurs.length ? "ÉCHEC " : "OK   ") + f + ` (${blocs.length} scripts)` + (erreurs.length ? " → " + erreurs.join(" ; ") : ""));
}
for (const f of [path.join(R, "app", "sw.js"), ...fs.readdirSync(__dirname).filter((x) => x.endsWith(".js")).map((x) => path.join(__dirname, x))]) {
  total++; try { new vm.Script(fs.readFileSync(f, "utf8").replace(/^#!.*/, "")); ok++; } catch (e) { console.log("ÉCHEC " + path.relative(R, f) + " → " + e.message); }
}
console.log(`${ok}/${total} fichiers sans erreur de syntaxe`); process.exit(ok === total ? 0 : 1);
