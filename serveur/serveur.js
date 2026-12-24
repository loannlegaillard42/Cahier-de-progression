/* Le serveur de la ville de l'année.
   Un professeur ouvre une séance (avec sa clé) ; les élèves la rejoignent avec un code et un pseudo, et se voient dans la ville.
   - Pas de compte, pas de base de données : tout est en mémoire, et disparaît quand la séance se ferme ou que le serveur redémarre.
   - Les journaux ne contiennent ni pseudo, ni message, ni adresse.
   - Le serveur ne croit personne : chaque message est vérifié, borné, et limité en nombre. Il n'y a aucun texte libre entre élèves,
     hormis le pseudo.
   Réglages (variables d'environnement) : CLE_PROF (obligatoire pour ouvrir une séance, 12 caractères au moins), ORIGINES (les sites
   autorisés, séparés par des virgules), PORT (donné par Railway).

   Messages, en JSON, toujours { t: "type", … } — le détail est dans LISEZMOI.md. */
"use strict";
const http = require("http");
const crypto = require("crypto");
const { WebSocketServer } = require("ws");

const LIMITES = {
  seances: 20, joueurs: 45, connexions: 400,
  messageOctets: 2048, messagesParSeconde: 30, essaisCle: 5,
  battement: 200,                    // ms entre deux envois groupés des positions
  absence: 10 * 60 * 1000,           // un élève déconnecté garde sa place dix minutes
  vide: 10 * 60 * 1000,              // une séance où il n'y a plus personne se ferme
  duree: 12 * 60 * 60 * 1000         // et, quoi qu'il arrive, au bout de douze heures
};
const REACTIONS = 4;
const CLES_PERSO = ["peau", "coiffure", "cheveux", "barbe", "tenue", "couleur", "chapeau", "objet", "compagnon"];
const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";       // sans I, O, 0 ni 1, qui se confondent au tableau

const empreinte = (s) => crypto.createHash("sha256").update(String(s)).digest();
const texte = (s, n) => (typeof s === "string" ? s : "").normalize("NFC").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, n);
const nombre = (x, min, max) => (typeof x === "number" && Number.isFinite(x) ? Math.round(Math.min(max, Math.max(min, x)) * 100) / 100 : null);
const identifiant = (s) => (typeof s === "string" && /^[A-Za-z0-9-]{1,40}$/.test(s) ? s : null);
function perso(p) {
  const r = {};
  if (p && typeof p === "object") for (const k of CLES_PERSO) if (typeof p[k] === "string" && /^[#A-Za-z0-9-]{0,20}$/.test(p[k])) r[k] = p[k];
  return r;
}

function creerServeur(options = {}) {
  const clef = String(options.cle || "");
  const origines = new Set(options.origines || []);
  const lim = { ...LIMITES, ...(options.limites || {}) };
  const seances = new Map();         // code → séance

  // ---------- les séances ----------
  function nouveauCode() {
    for (;;) {
      let c = "";
      for (let i = 0; i < 6; i++) c += LETTRES[crypto.randomInt(LETTRES.length)];
      if (!seances.has(c)) return c;
    }
  }
  const presents = (s) => [...s.joueurs.values()].filter((j) => j.ws);
  const envoyer = (ws, m) => { if (ws && ws.readyState === 1) ws.send(typeof m === "string" ? m : JSON.stringify(m)); };
  function diffuser(s, m, sauf) { const t = JSON.stringify(m); for (const j of s.joueurs.values()) if (j.ws && j !== sauf) envoyer(j.ws, t); }
  const fiche = (j) => ({ id: j.id, pseudo: j.pseudo, perso: j.perso, x: j.x, y: j.y, d: j.d, b: j.b, prof: j.prof });
  // ce qu'il faut à la classe pour rallumer un bâtiment : deux étoiles par élève présent, entre 4 et 40
  const objectif = (s) => Math.min(40, Math.max(4, presents(s).filter((j) => !j.prof).length * 2));
  const ville = (s) => ({ objectif: objectif(s), chapitres: Object.fromEntries(s.chapitres) });
  function etat(s, j) {
    return { t: "entre", code: s.code, n: s.n, id: j.id, jeton: j.jeton, pseudo: j.pseudo, prof: j.prof, verrou: s.verrou,
      joueurs: presents(s).filter((x) => x !== j).map(fiche), ville: ville(s) };
  }
  function pseudoLibre(s, voulu, moi) {
    const pris = new Set([...s.joueurs.values()].filter((j) => j !== moi).map((j) => j.pseudo.toLowerCase()));
    if (!pris.has(voulu.toLowerCase())) return voulu;
    for (let k = 2; ; k++) { const p = voulu.slice(0, 13) + " " + k; if (!pris.has(p.toLowerCase())) return p; }
  }
  function ajouter(s, ws, m, prof) {
    const j = { id: "j" + ++s.compteur, jeton: crypto.randomBytes(16).toString("hex"), ws, prof, perso: perso(m.perso),
      x: null, y: null, d: 0, b: null, bouge: false, dernierGain: 0, derniereReaction: 0, parti: 0 };
    j.pseudo = pseudoLibre(s, texte(m.pseudo, 16) || (prof ? "Le professeur" : "Anonyme"), j);
    s.joueurs.set(j.jeton, j);
    ws.seance = s; ws.joueur = j;
    return j;
  }
  function fermer(s, raison) {
    if (!seances.delete(s.code)) return;
    for (const j of s.joueurs.values()) if (j.ws) { envoyer(j.ws, { t: "fermee", raison }); j.ws.seance = j.ws.joueur = null; j.ws = null; }
    s.joueurs.clear();
  }
  function quitter(ws, definitif) {
    const s = ws.seance, j = ws.joueur;
    ws.seance = ws.joueur = null;
    if (!s || !j || j.ws !== ws) return;
    j.ws = null; j.parti = Date.now();
    if (definitif) s.joueurs.delete(j.jeton);
    diffuser(s, { t: "part", id: j.id });
    if (!presents(s).length) s.videDepuis = Date.now();
  }
  function installer(s, ws, j, nouveau) {
    s.videDepuis = 0;
    envoyer(ws, etat(s, j));
    diffuser(s, { t: "arrive", joueur: fiche(j), objectif: objectif(s), nouveau: !!nouveau }, j);
  }
  const refuser = (ws, code) => envoyer(ws, { t: "refus", code });
  function cleJuste(ws, cle) {
    if (clef.length < 12) { refuser(ws, "sans-cle"); return false; }
    if (crypto.timingSafeEqual(empreinte(cle || ""), empreinte(clef))) return true;
    ws.essais = (ws.essais || 0) + 1;
    refuser(ws, "cle");
    if (ws.essais >= lim.essaisCle) ws.close(1008, "trop d'essais");
    return false;
  }

  // ---------- les messages ----------
  const ACTIONS = {
    // le professeur
    ouvrir(ws, m) {
      if (!cleJuste(ws, m.cle)) return;
      const n = identifiant(m.n);
      if (!n) return refuser(ws, "message");
      if (seances.size >= lim.seances) return refuser(ws, "complet");
      quitter(ws, true);
      const s = { code: nouveauCode(), n, ouverte: Date.now(), videDepuis: 0, joueurs: new Map(), chapitres: new Map(), compteur: 0, verrou: false };
      seances.set(s.code, s);
      installer(s, ws, ajouter(s, ws, m, true), true);
    },
    fermer(ws) { if (ws.joueur && ws.joueur.prof) fermer(ws.seance, "professeur"); },
    verrou(ws, m) {
      if (!ws.joueur || !ws.joueur.prof) return;
      ws.seance.verrou = m.v === true;
      envoyer(ws, { t: "verrou", v: ws.seance.verrou });
    },
    ecarter(ws, m) {
      if (!ws.joueur || !ws.joueur.prof) return;
      const j = [...ws.seance.joueurs.values()].find((x) => x.id === m.id && !x.prof);
      if (!j) return;
      const s = ws.seance, sock = j.ws;
      envoyer(sock, { t: "ecarte" });
      s.joueurs.delete(j.jeton);
      if (sock) { sock.seance = sock.joueur = null; j.ws = null; }
      diffuser(s, { t: "part", id: j.id });
    },
    // tout le monde
    entrer(ws, m) {
      const code = typeof m.code === "string" ? m.code.toUpperCase() : "";
      const s = /^[A-Z0-9]{6}$/.test(code) ? seances.get(code) : null;
      if (!s) { ws.rates = (ws.rates || 0) + 1; refuser(ws, "introuvable"); if (ws.rates >= 20) ws.close(1008, "trop d'essais"); return; }
      // un élève qui revient (réseau coupé, page rechargée) reprend sa place avec son jeton
      const ancien = typeof m.jeton === "string" ? s.joueurs.get(m.jeton) : null;
      if (ancien) {
        if (ancien.ws && ancien.ws !== ws) { const vieux = ancien.ws; vieux.seance = vieux.joueur = null; envoyer(vieux, { t: "ailleurs" }); vieux.close(1000); }
        if (ws.joueur !== ancien) quitter(ws, true);
        ancien.ws = ws; ancien.parti = 0; ws.seance = s; ws.joueur = ancien;
        if (m.perso) ancien.perso = perso(m.perso);
        return installer(s, ws, ancien);
      }
      if (!texte(m.pseudo, 16)) return refuser(ws, "pseudo");
      if (s.verrou) return refuser(ws, "verrou");
      if (presents(s).length >= lim.joueurs) return refuser(ws, "complet");
      quitter(ws, true);
      installer(s, ws, ajouter(s, ws, m, false), true);
    },
    partir(ws) { quitter(ws, true); envoyer(ws, { t: "parti" }); },
    perso(ws, m) { const j = ws.joueur; if (!j) return; j.perso = perso(m.perso); diffuser(ws.seance, { t: "perso", id: j.id, perso: j.perso }, j); },
    pos(ws, m) {
      const j = ws.joueur, x = nombre(m.x, 0, 400), y = nombre(m.y, 0, 400);
      if (!j || x === null || y === null) return;
      j.x = x; j.y = y; j.d = [0, 1, 2, 3].includes(m.d) ? m.d : 0; j.bouge = true;
    },
    // entré dans un bâtiment (b : le chapitre), ou ressorti (null)
    dedans(ws, m) {
      const j = ws.joueur; if (!j) return;
      const b = m.b === null ? null : identifiant(m.b);
      if (b === j.b) return;
      j.b = b; diffuser(ws.seance, { t: "dedans", id: j.id, b }, j);
    },
    reaction(ws, m) {
      const j = ws.joueur, t = Date.now();
      if (!j || !Number.isInteger(m.k) || m.k < 0 || m.k >= REACTIONS || t - j.derniereReaction < 1200) return;
      j.derniereReaction = t; diffuser(ws.seance, { t: "reaction", id: j.id, k: m.k }, j);
    },
    // un niveau réussi dans un bâtiment : ses étoiles s'ajoutent à celles de la classe (un niveau dure plus de quinze secondes)
    reussi(ws, m) {
      const j = ws.joueur, s = ws.seance, t = Date.now(), c = identifiant(m.c);
      if (!j || !c || ![1, 2, 3].includes(m.e) || t - j.dernierGain < (lim.gain ?? 15000)) return;
      if (!s.chapitres.has(c) && s.chapitres.size >= 60) return;
      j.dernierGain = t;
      const v = s.chapitres.get(c) || { e: 0, allume: false };
      v.e += m.e;
      const premier = !v.allume && v.e >= objectif(s);
      if (premier) v.allume = true;
      s.chapitres.set(c, v);
      diffuser(s, { t: "chapitre", c, e: v.e, allume: v.allume, premier, objectif: objectif(s), id: j.id });
    }
  };

  // ---------- la connexion ----------
  const serveur = http.createServer((req, res) => {
    const ok = req.method === "GET" && (req.url === "/" || req.url === "/sante");
    res.writeHead(ok ? 200 : 404, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    res.end(ok ? (req.url === "/sante" ? "ok" : "Le serveur de la ville fonctionne.") : "");
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: lim.messageOctets, perMessageDeflate: false });
  serveur.on("upgrade", (req, socket, tete) => {
    const refus = !origines.has(req.headers.origin) ? "403 Forbidden" : wss.clients.size >= lim.connexions ? "503 Service Unavailable" : null;
    if (refus) { socket.on("error", () => {}); socket.end("HTTP/1.1 " + refus + "\r\nConnection: close\r\n\r\n"); return; }
    wss.handleUpgrade(req, socket, tete, (ws) => wss.emit("connection", ws, req));
  });
  wss.on("connection", (ws) => {
    ws.vivant = true; ws.fenetre = 0; ws.compte = 0;
    ws.on("pong", () => { ws.vivant = true; });
    ws.on("error", () => {});
    ws.on("close", () => quitter(ws, false));
    ws.on("message", (brut, binaire) => {
      const sec = Math.floor(Date.now() / 1000);
      if (sec !== ws.fenetre) { ws.fenetre = sec; ws.compte = 0; }
      if (++ws.compte > lim.messagesParSeconde) { ws.close(1008, "trop de messages"); return; }
      let m;
      try { m = binaire ? null : JSON.parse(brut.toString()); } catch { m = null; }
      if (!m || typeof m !== "object" || typeof m.t !== "string" || !Object.hasOwn(ACTIONS, m.t)) return refuser(ws, "message");
      ACTIONS[m.t](ws, m);
    });
  });

  const horloges = [
    // les positions partent groupées, seulement celles qui ont changé
    setInterval(() => {
      for (const s of seances.values()) {
        const l = [];
        for (const j of s.joueurs.values()) if (j.bouge) { j.bouge = false; if (j.ws) l.push([j.id, j.x, j.y, j.d]); }
        if (l.length) diffuser(s, { t: "pos", l });
      }
    }, lim.battement),
    // les connexions mortes ; rien ne part s'il n'y a personne, pour que Railway puisse endormir le serveur
    setInterval(() => { for (const ws of wss.clients) { if (!ws.vivant) { ws.terminate(); continue; } ws.vivant = false; ws.ping(); } }, 30000),
    setInterval(() => {
      const t = Date.now();
      for (const s of seances.values()) {
        if (t - s.ouverte > lim.duree) { fermer(s, "duree"); continue; }
        if (s.videDepuis && t - s.videDepuis > lim.vide) { fermer(s, "vide"); continue; }
        for (const [k, j] of s.joueurs) if (!j.ws && !j.prof && t - j.parti > lim.absence) s.joueurs.delete(k);
      }
    }, lim.menage || 30000)
  ];
  return {
    ecouter: (port) => new Promise((ok) => serveur.listen(port, () => ok(serveur.address().port))),
    arreter: () => new Promise((ok) => { horloges.forEach(clearInterval); for (const ws of wss.clients) ws.terminate(); serveur.close(() => ok()); }),
    seances
  };
}

module.exports = { creerServeur, LIMITES };

if (require.main === module) {
  const origines = (process.env.ORIGINES || "https://loannlegaillard42.github.io").split(",").map((s) => s.trim()).filter(Boolean);
  const cle = process.env.CLE_PROF || "";
  if (cle.length < 12) console.warn("CLE_PROF manque ou fait moins de 12 caractères : personne ne pourra ouvrir de séance.");
  const s = creerServeur({ cle, origines });
  s.ecouter(Number(process.env.PORT) || 8080).then((p) => console.log("Serveur de la ville prêt, port " + p + ", site autorisé : " + origines.join(", ")));
  process.on("SIGTERM", () => { for (const x of [...s.seances.values()]) for (const j of x.joueurs.values()) if (j.ws) j.ws.close(1012, "redémarrage"); setTimeout(() => process.exit(0), 300); });
}
