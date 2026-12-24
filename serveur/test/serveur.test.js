"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { WebSocket } = require("ws");
const { creerServeur } = require("../serveur.js");

const CLE = "une-cle-de-professeur", SITE = "https://exemple.test";
const PERSO = { peau: "#EDB98A", tenue: "moine" };

async function avec(limites, essai) {
  const s = creerServeur({ cle: CLE, origines: [SITE], limites: { battement: 20, gain: 0, menage: 30, ...limites } });
  const port = await s.ecouter(0), clients = [];
  // un client de test : garde ce qu'il reçoit, et attend un message d'un type donné
  const client = (origine = SITE) => new Promise((ok, ko) => {
    const ws = new WebSocket("ws://127.0.0.1:" + port, { origin: origine }), recus = [], attentes = [];
    const c = {
      ws, recus, dire: (m) => ws.send(typeof m === "string" ? m : JSON.stringify(m)),
      attendre: (t, si = () => true) => new Promise((ok2, ko2) => {
        const i = recus.findIndex((m) => m.t === t && si(m));
        if (i >= 0) return ok2(recus.splice(i, 1)[0]);
        const h = setTimeout(() => ko2(new Error("jamais reçu : " + t + " — reçus : " + JSON.stringify(recus.map((m) => m.t)))), 1500);
        attentes.push({ t, si, ok: (m) => { clearTimeout(h); ok2(m); } });
      }),
      ferme: new Promise((f) => ws.on("close", (code) => f(code)))
    };
    ws.on("message", (b) => { const m = JSON.parse(b), i = attentes.findIndex((a) => a.t === m.t && a.si(m)); if (i >= 0) attentes.splice(i, 1)[0].ok(m); else recus.push(m); });
    ws.on("open", () => ok(c)); ws.on("error", ko);
    clients.push(ws);
  });
  const ouvrir = async () => { const p = await client(); p.dire({ t: "ouvrir", cle: CLE, n: "5e", pseudo: "M. L.", perso: PERSO }); return [p, await p.attendre("entre")]; };
  const entrer = async (code, pseudo, plus) => { const e = await client(); e.dire({ t: "entrer", code, pseudo, perso: PERSO, ...plus }); return e; };
  try { await essai({ s, client, ouvrir, entrer, port }); } finally { clients.forEach((w) => w.terminate()); await s.arreter(); }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

test("les élèves rejoignent avec un code et un pseudo, et se voient", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir();
  assert.match(seance.code, /^[A-HJ-NP-Z2-9]{6}$/); assert.equal(seance.prof, true); assert.equal(seance.n, "5e");
  const lea = await entrer(seance.code.toLowerCase(), "Léa"), e1 = await lea.attendre("entre");
  assert.equal(e1.prof, false); assert.deepEqual(e1.joueurs.map((j) => j.pseudo), ["M. L."]);
  assert.equal((await prof.attendre("arrive")).joueur.pseudo, "Léa");
  const tom = await entrer(seance.code, "Tom"), e2 = await tom.attendre("entre");
  assert.equal(e2.joueurs.length, 2); assert.ok(!JSON.stringify(e2.joueurs).includes(e1.jeton), "le jeton d'un élève ne part pas chez les autres");
  lea.dire({ t: "pos", x: 12.345, y: 19.5, d: 3 });
  assert.deepEqual((await tom.attendre("pos")).l, [[e1.id, 12.35, 19.5, 3]]);
  lea.dire({ t: "dedans", b: "5e-h1-c1" }); assert.equal((await tom.attendre("dedans")).b, "5e-h1-c1");
  lea.dire({ t: "reaction", k: 1 }); assert.deepEqual(await tom.attendre("reaction"), { t: "reaction", id: e1.id, k: 1 });
  lea.ws.close(); assert.equal((await tom.attendre("part")).id, e1.id);
}));

test("sans la clé, on n'ouvre rien ; au bout de cinq essais, on est coupé", () => avec({}, async ({ client, s }) => {
  const x = await client();
  for (let i = 0; i < 5; i++) { x.dire({ t: "ouvrir", cle: "essai" + i, n: "5e" }); assert.equal((await x.attendre("refus")).code, "cle"); }
  assert.equal(await x.ferme, 1008); assert.equal(s.seances.size, 0);
}));

test("un serveur sans clé réglée n'ouvre aucune séance", async () => {
  const s = creerServeur({ cle: "", origines: [SITE] }), port = await s.ecouter(0), ws = new WebSocket("ws://127.0.0.1:" + port, { origin: SITE });
  await new Promise((r) => ws.on("open", r)); ws.send(JSON.stringify({ t: "ouvrir", cle: "", n: "5e" }));
  assert.equal(JSON.parse(await new Promise((r) => ws.on("message", r))).code, "sans-cle"); ws.terminate(); await s.arreter();
});

test("un autre site ne peut pas se connecter", () => avec({}, async ({ client }) => {
  await assert.rejects(client("https://ailleurs.test"), /403/); await assert.rejects(client("null"), /403/);
}));

test("un code faux, un pseudo vide, une porte fermée : on n'entre pas", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir();
  assert.equal((await (await entrer("ZZZZZZ", "Léa")).attendre("refus")).code, "introuvable");
  assert.equal((await (await entrer(seance.code, " <> ")).attendre("refus")).code, "pseudo");
  prof.dire({ t: "verrou", v: true }); await prof.attendre("verrou");
  assert.equal((await (await entrer(seance.code, "Léa")).attendre("refus")).code, "verrou");
}));

test("le pseudo est nettoyé, raccourci, et unique", () => avec({}, async ({ ouvrir, entrer }) => {
  const [, seance] = await ouvrir();
  const nom = async (p) => (await (await entrer(seance.code, p)).attendre("entre")).pseudo;
  assert.equal(await nom("  <b>Léa</b>\u202e\n "), "bLéa/b"); assert.equal((await nom("x".repeat(60))).length, 16);
  assert.equal(await nom("Tom"), "Tom"); assert.equal(await nom("tom"), "tom 2");
}));

test("un élève coupé reprend sa place avec son jeton", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir();
  const a = await entrer(seance.code, "Léa"), e = await a.attendre("entre"); a.ws.terminate(); await prof.attendre("part");
  prof.dire({ t: "verrou", v: true }); await prof.attendre("verrou");
  const b = await entrer(seance.code, "Autre", { jeton: e.jeton }), e2 = await b.attendre("entre");
  assert.equal(e2.id, e.id); assert.equal(e2.pseudo, "Léa");
}));

test("le professeur écarte un élève, qui ne revient pas avec son jeton ; un élève n'écarte personne", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir();
  const a = await entrer(seance.code, "Léa"), ea = await a.attendre("entre"), b = await entrer(seance.code, "Tom"), eb = await b.attendre("entre");
  a.dire({ t: "ecarter", id: eb.id }); a.dire({ t: "fermer" }); a.dire({ t: "verrou", v: true }); await pause(60);
  assert.ok(!b.recus.some((m) => m.t === "ecarte" || m.t === "fermee"));
  prof.dire({ t: "ecarter", id: ea.id }); await a.attendre("ecarte"); assert.equal((await b.attendre("part")).id, ea.id);
  const c = await entrer(seance.code, "", { jeton: ea.jeton }); assert.equal((await c.attendre("refus")).code, "pseudo");
}));

test("la classe rallume un bâtiment ensemble", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir();
  const a = await entrer(seance.code, "Léa"); await a.attendre("entre"); const b = await entrer(seance.code, "Tom"); await b.attendre("entre");
  a.dire({ t: "reussi", c: "5e-h1-c1", e: 3 }); const m1 = await prof.attendre("chapitre"); assert.deepEqual([m1.e, m1.allume, m1.objectif], [3, false, 4]);
  b.dire({ t: "reussi", c: "5e-h1-c1", e: 2 }); const m2 = await prof.attendre("chapitre"); assert.deepEqual([m2.e, m2.allume, m2.premier], [5, true, true]);
  a.dire({ t: "reussi", c: "5e-h1-c1", e: 1 }); assert.equal((await prof.attendre("chapitre")).premier, false);
  const c = await entrer(seance.code, "Zoé"); assert.deepEqual((await c.attendre("entre")).ville.chapitres, { "5e-h1-c1": { e: 6, allume: true } });
}));

test("un élève ne peut pas gonfler le compteur", () => avec({ gain: 5000 }, async ({ ouvrir, entrer, s }) => {
  const [, seance] = await ouvrir(); const a = await entrer(seance.code, "Léa"); await a.attendre("entre");
  for (const e of [3, 3, 3, 99, -1, "3", null]) a.dire({ t: "reussi", c: "5e-h1-c1", e }); await pause(80);
  assert.equal(s.seances.get(seance.code).chapitres.get("5e-h1-c1").e, 3);
}));

test("les messages tordus ne cassent rien et ne passent pas", () => avec({}, async ({ ouvrir, entrer }) => {
  const [prof, seance] = await ouvrir(); const a = await entrer(seance.code, "Léa", { perso: { peau: "<script>", tenue: "moine", autre: "x" } }); await a.attendre("entre");
  assert.deepEqual((await prof.attendre("arrive")).joueur.perso, { tenue: "moine" });
  for (const m of ["pas du json", "null", "[]", '{"t":"constructor"}', '{"t":"__proto__"}', { t: "pos", x: "1", y: 2 }, { t: "pos", x: 1e9, y: -5 }, { t: "reaction", k: 9 }, { t: "dedans", b: "<b>" }]) a.dire(m);
  assert.deepEqual((await prof.attendre("pos")).l[0].slice(1), [400, 0, 0]); await pause(50);
  assert.ok(!prof.recus.some((m) => m.t === "reaction" || (m.t === "dedans" && m.b))); assert.equal(a.ws.readyState, 1);
}));

test("trop de messages, ou un message trop gros : on est coupé", () => avec({}, async ({ ouvrir, entrer }) => {
  const [, seance] = await ouvrir(); const a = await entrer(seance.code, "Léa"), b = await entrer(seance.code, "Tom");
  for (let i = 0; i < 80; i++) a.dire({ t: "pos", x: i, y: 1, d: 0 }); assert.equal(await a.ferme, 1008);
  b.dire({ t: "perso", perso: { peau: "x".repeat(5000) } }); assert.equal(await b.ferme, 1009);
}));

test("à la fermeture, tout disparaît ; une séance vide se ferme seule", () => avec({ vide: 60 }, async ({ ouvrir, entrer, s }) => {
  const [prof, seance] = await ouvrir(); const a = await entrer(seance.code, "Léa"); await a.attendre("entre");
  prof.dire({ t: "fermer" }); assert.equal((await a.attendre("fermee")).raison, "professeur"); assert.equal(s.seances.size, 0);
  const [p2] = await ouvrir(); assert.equal(s.seances.size, 1); p2.ws.close(); await pause(200); assert.equal(s.seances.size, 0);
}));

test("une classe entière : 45 places, pas une de plus", () => avec({}, async ({ ouvrir, entrer }) => {
  const [, seance] = await ouvrir();
  const l = await Promise.all(Array.from({ length: 44 }, (_, i) => entrer(seance.code, "E" + i))); await Promise.all(l.map((x) => x.attendre("entre")));
  assert.equal((await (await entrer(seance.code, "de trop")).attendre("refus")).code, "complet");
}));

test("la page de santé répond, le reste non", () => avec({}, async ({ port }) => {
  assert.equal((await fetch("http://127.0.0.1:" + port + "/sante")).status, 200); assert.equal((await fetch("http://127.0.0.1:" + port + "/secret")).status, 404);
}));
