/* ================= Musique d'ambiance =================
   Morceaux originaux (aucune reprise), joués en WebAudio, sans fichier ni bibliothèque : marche aussi hors-ligne.
   Chaque morceau : une grille d'accords et des cellules rythmiques ; la mélodie est écrite une fois pour toutes
   (tirage fixé par le titre), sauf la Valse, écrite à la main. Forme : intro, A, A', B, interlude, B', A'', fin (2 à 3 min).
   La playlist enchaîne les 13 morceaux dans un ordre mélangé ; à chaque tour, l'orchestration change. 1 h ≈ 2 tours. */
const Musique = (() => {
  const MODES = { majeur: [0, 2, 4, 5, 7, 9, 11], mineur: [0, 2, 3, 5, 7, 8, 10], dorien: [0, 2, 3, 5, 7, 9, 10], lydien: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10] };
  const NOTE = (s) => { const m = s.match(/^([A-G])(#|b)?(-?\d)$/); return 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pc = (m) => ((m % 12) + 12) % 12;

  // R : cellules rythmiques (en temps ; négatif = silence). La dernière sert aux fins de phrase.
  const R34 = [[1, 1, 1], [2, 1], [1.5, 0.5, 1], [3]];
  const R44 = [[2, 1, 1], [1, 1, 2], [1.5, 0.5, 1, 1], [4]];
  const R68 = [[3, 2, 1], [2, 1, 2, 1], [1, 1, 1, 3], [6]];
  const MORCEAUX = [
    { titre: "Valse des Fondateurs", tonique: "D4", mode: "mineur", tempo: 76, temps: 3,
      A: ["i", "VI", "iv", "V", "i", "III", "VII", "V"], B: ["VI", "III", "iv", "i", "VI", "iv", "V", "i"], R: R34,
      ecrite: { A: [[0,1,"A4",1],[0,2,"D5",1],[1,0,"F5",2],[1,2,"E5",1],[2,0,"D5",1.5],[2,1.5,"C5",0.5],[2,2,"A#4",1],[3,0,"A4",3],[4,1,"A4",1],[4,2,"F5",1],[5,0,"A5",2],[5,2,"G5",1],[6,0,"E5",1.5],[6,1.5,"F5",0.5],[6,2,"G5",1],[7,0,"E5",3]],
                B: [[0,0,"F5",1],[0,1,"D5",1],[0,2,"A#4",1],[1,0,"C5",2],[1,2,"A4",1],[2,0,"A#4",1],[2,1,"D5",1],[2,2,"G5",1],[3,0,"F5",3],[4,0,"D6",1.5],[4,1.5,"C6",0.5],[4,2,"A#5",1],[5,0,"A5",1],[5,1,"G5",1],[5,2,"A#5",1],[6,0,"A5",1.5],[6,1.5,"G5",0.5],[6,2,"E5",1],[7,0,"D5",3]] },
      orch: [{ mel: "celesta", mel2: "flute", acc: "valse", accI: "harpe", basse: "valse" }, { mel: "flute", mel2: "boite", acc: "valse", accI: "pizz", basse: "valse" }] },
    { titre: "Le Grand Hall aux chandelles", tonique: "F4", mode: "majeur", tempo: 70, temps: 4,
      A: ["I", "V", "vi", "IV", "I", "IV", "ii", "V"], B: ["vi", "iii", "IV", "I", "ii", "V", "IV", "V"], R: R44,
      orch: [{ mel: "cor", mel2: "hautbois", acc: "arp", accI: "harpe", basse: "tenue" }, { mel: "hautbois", mel2: "cor", acc: "batterie", accI: "pizz", basse: "marche" }] },
    { titre: "La Barque sur le lac", tonique: "A4", mode: "mineur", tempo: 138, temps: 6,
      A: ["i", "iv", "VII", "III", "VI", "iv", "V", "i"], B: ["VI", "VII", "III", "VI", "iv", "i", "iv", "V"], R: R68,
      orch: [{ mel: "flute", mel2: "celesta", acc: "arp", accI: "harpe", basse: "tenue" }, { mel: "clarinette", mel2: "flute", acc: "arp", accI: "luth", basse: "tenue" }] },
    { titre: "Sous les arbres de la forêt", tonique: "E4", mode: "dorien", tempo: 84, temps: 4,
      A: ["i", "i", "VII", "i", "iv", "IV", "VII", "V"], B: ["III", "VII", "iv", "i", "VI", "VII", "iv", "V"], R: [[1, 1, 2], [-1, 1, 1, 1], [0.5, 0.5, 1, 2], [3, -1]],
      orch: [{ mel: "clarinette", mel2: "flute", acc: "ostinato", accI: "pizz", basse: "tenue", perc: "tambour" }, { mel: "hautbois", mel2: "clarinette", acc: "ostinato", accI: "luth", basse: "tenue", perc: "tambour" }] },
    { titre: "La Bibliothèque endormie", tonique: "C5", mode: "majeur", tempo: 64, temps: 3,
      A: ["I", "vi", "IV", "V", "I", "iii", "IV", "V"], B: ["IV", "I", "ii", "V", "vi", "IV", "ii", "V"], R: R34,
      orch: [{ mel: "boite", mel2: "celesta", acc: "arp", accI: "harpe", basse: "valse" }, { mel: "celesta", mel2: "boite", acc: "valse", accI: "pizz", basse: "valse" }] },
    { titre: "Le Marché des sorciers", tonique: "G4", mode: "majeur", tempo: 112, temps: 4,
      A: ["I", "IV", "I", "V", "I", "IV", "V", "I"], B: ["vi", "IV", "I", "V", "vi", "ii", "V", "V"], R: [[0.5, 0.5, 1, 0.5, 0.5, 1], [1, 0.5, 0.5, 2], [0.5, 0.5, 0.5, 0.5, 1, 1], [2, 2]],
      orch: [{ mel: "flute", mel2: "hautbois", acc: "alberti", accI: "luth", basse: "marche", perc: "grelot" }, { mel: "hautbois", mel2: "flute", acc: "batterie", accI: "pizz", basse: "marche", perc: "grelot" }] },
    { titre: "Le Train des vallées", tonique: "Bb4", mode: "majeur", tempo: 104, temps: 4,
      A: ["I", "I", "IV", "I", "vi", "ii", "V", "I"], B: ["IV", "V", "iii", "vi", "IV", "I", "ii", "V"], R: [[1, 1, 1, 1], [1.5, 0.5, 2], [0.5, 0.5, 1, 2], [4]],
      orch: [{ mel: "hautbois", mel2: "cor", acc: "ostinato", accI: "pizz", basse: "marche", perc: "grelot" }, { mel: "clarinette", mel2: "hautbois", acc: "ostinato", accI: "luth", basse: "marche", perc: "grelot" }] },
    { titre: "La Tour des étoiles", tonique: "D4", mode: "lydien", tempo: 60, temps: 4,
      A: ["I", "II", "I", "II", "vi", "II", "iii", "V"], B: ["vi", "V", "II", "I", "vi", "iii", "II", "V"], R: [[2, 2], [3, 1], [1, 1, 2], [4]],
      orch: [{ mel: "celesta", mel2: "cloches", acc: "arp", accI: "harpe", basse: "tenue" }, { mel: "cloches", mel2: "flute", acc: "arp", accI: "boite", basse: "tenue" }] },
    { titre: "Neige sur les créneaux", tonique: "E4", mode: "majeur", tempo: 88, temps: 3,
      A: ["I", "IV", "vi", "V", "I", "IV", "ii", "V"], B: ["vi", "iii", "IV", "I", "IV", "V", "vi", "V"], R: [[1, 1, 1], [1, 2], [0.5, 0.5, 1, 1], [3]],
      orch: [{ mel: "cloches", mel2: "celesta", acc: "valse", accI: "harpe", basse: "valse", perc: "grelot" }, { mel: "celesta", mel2: "flute", acc: "arp", accI: "boite", basse: "valse" }] },
    { titre: "La Serre aux mandragores", tonique: "G4", mode: "dorien", tempo: 96, temps: 4,
      A: ["i", "IV", "i", "IV", "i", "VII", "iv", "V"], B: ["VII", "IV", "i", "i", "III", "VII", "IV", "V"], R: [[0.5, -0.5, 0.5, -0.5, 1, 1], [1, 1, -1, 1], [0.5, 0.5, 0.5, 0.5, 2], [2, -2]],
      orch: [{ mel: "clarinette", mel2: "hautbois", acc: "ostinato", accI: "pizz", basse: "marche" }, { mel: "hautbois", mel2: "clarinette", acc: "batterie", accI: "pizz", basse: "marche", perc: "tambour" }] },
    { titre: "Le Vol de l'hippogriffe", tonique: "D4", mode: "majeur", tempo: 150, temps: 6,
      A: ["I", "V", "vi", "IV", "I", "V", "IV", "V"], B: ["vi", "IV", "I", "V", "ii", "IV", "V", "V"], R: [[3, 2, 1], [2, 1, 3], [1, 1, 1, 2, 1], [6]],
      orch: [{ mel: "cor", mel2: "flute", acc: "arp", accI: "harpe", basse: "tenue", perc: "tambour" }, { mel: "flute", mel2: "cor", acc: "arp", accI: "luth", basse: "tenue", perc: "tambour" }] },
    { titre: "Veillée au coin du feu", tonique: "A4", mode: "majeur", tempo: 70, temps: 4,
      A: ["I", "iii", "IV", "I", "vi", "ii", "IV", "V"], B: ["IV", "I", "vi", "iii", "IV", "I", "ii", "V"], R: R44,
      orch: [{ mel: "flute", mel2: "clarinette", acc: "arp", accI: "luth", basse: "tenue" }, { mel: "clarinette", mel2: "boite", acc: "alberti", accI: "harpe", basse: "tenue" }] },
    { titre: "Le Secret de la relique", tonique: "F#4", mode: "mineur", tempo: 76, temps: 4,
      A: ["i", "VI", "iv", "V", "i", "VII", "VI", "V"], B: ["iv", "i", "VI", "III", "iv", "VI", "iv", "V"], R: [[2, 1, 1], [1, 1, 2], [3, 1], [4]],
      orch: [{ mel: "hautbois", mel2: "celesta", acc: "arp", accI: "harpe", basse: "tenue" }, { mel: "celesta", mel2: "clarinette", acc: "batterie", accI: "pizz", basse: "tenue" }] },
  ];

  /* ---------- harmonie ---------- */
  function accord(sym, ton, gamme) {
    const m = sym.match(/^(b|#)?(vii|vi|iv|v|iii|ii|i)(°)?(M7|7)?$/i);
    const deg = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 }[m[2].toLowerCase()];
    const maj = m[2] !== m[2].toLowerCase();
    const racine = ton + gamme[deg] + (m[1] === "b" ? -1 : m[1] === "#" ? 1 : 0);
    const iv = [0, maj ? 4 : 3, m[3] ? 6 : 7]; if (m[4]) iv.push(m[4] === "M7" ? 11 : 10);
    return { racine, pcs: iv.map((x) => pc(racine + x)) };
  }
  function hasard(txt) { let h = 1779033703; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 3432918353); return () => { h = Math.imul(h ^ (h >>> 15), h | 1); h ^= h + Math.imul(h ^ (h >>> 7), h | 61); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; }; }

  // mélodie d'une phrase de 8 mesures (rythmes : plan d'indices dans def.R, la dernière cellule clôt la phrase)
  function phrase(def, ton, gamme, accords, plan, rng, finPc, lo, hi) {
    const notes = []; let p = ton + 12 + gamme[2], dir = 1; const pas = {};
    const permises = (a) => { const ok = new Set(a.pcs); gamme.forEach((g) => { const x = pc(ton + g); if (!a.pcs.some((c) => Math.min((x - c + 12) % 12, (c - x + 12) % 12) === 1)) ok.add(x); }); const l = []; for (let m = lo; m <= hi; m++) if (ok.has(pc(m))) l.push(m); return l; };
    const proche = (l, x) => l.reduce((b, m) => (Math.abs(m - x) < Math.abs(b - x) ? m : b), l[0]);
    for (let b = 0; b < 8; b++) {
      const a = accords[b], perm = permises(a), ct = perm.filter((m) => a.pcs.includes(pc(m)));
      const cell = def.R[plan[b]]; let t = 0;
      cell.forEach((d, k) => {
        if (d < 0) { t += -d; return; }
        const fort = t === 0 || d >= 2, derniere = b === 7 && k === cell.length - 1;
        if (p > hi - 4) dir = -1; else if (p < lo + 4) dir = 1; else if (rng() < 0.25) dir = -dir;
        let n;
        if (derniere) n = proche(perm.filter((m) => pc(m) === finPc).length ? perm.filter((m) => pc(m) === finPc) : ct, p);
        else if ((b === 4 || b === 5) && pas[(b - 4) + ":" + k] !== undefined) { const i = perm.indexOf(proche(perm, p)); n = perm[Math.max(0, Math.min(perm.length - 1, i + pas[(b - 4) + ":" + k]))]; if (fort) n = proche(ct, n); }
        else if (fort) n = proche(ct, p + dir * (1 + Math.floor(rng() * 4)));
        else { const i = perm.indexOf(proche(perm, p)); n = perm[Math.max(0, Math.min(perm.length - 1, i + dir * (rng() < 0.75 ? 1 : 2)))]; }
        if (b < 2) { const i0 = perm.indexOf(proche(perm, p)); pas[b + ":" + k] = perm.indexOf(n) - i0; }
        notes.push([b, t, n, d]); p = n; t += d;
      });
    }
    return notes;
  }

  /* ---------- instruments (une fonction = une note) ---------- */
  let bruit = null;
  function bruitBuf(c) { if (bruit && bruit.sampleRate === c.sampleRate) return bruit; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (bruit = b); }
  function osc(c, type, f, t, fin, dest, det = 0) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); o.stop(fin); return o; }
  function enveloppe(c, t, att, pic, dec, tenue, fin, rel, dest) {
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pic, t + att);
    if (dec) g.gain.setTargetAtTime(pic * tenue, t + att, dec / 3);
    g.gain.setTargetAtTime(0.0001, Math.max(t + att, fin), rel / 4);
    g.connect(dest); return g;
  }
  function filtre(c, type, f, dest, q = 0.7) { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(dest); return n; }
  function vibrato(c, o, f, t, fin, prof = 0.006) { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * prof, t + 0.4); l.connect(g).connect(o.frequency); l.start(t); l.stop(fin); }
  const percu = (c, t, d, v, out, decay, f) => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); g.connect(out); return g; };
  const INSTR = {
    celesta(c, t, m, d, v, out) { const f = hz(m), fin = t + 2.4; const g = percu(c, t, d, v * 0.32, out, 2.2); const car = osc(c, "sine", f, t, fin, g); const mod = c.createOscillator(), mg = c.createGain(); mod.frequency.value = f * 3.01; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.5); mod.connect(mg).connect(car.frequency); mod.start(t); mod.stop(fin); },
    boite(c, t, m, d, v, out) { const f = hz(m), g = percu(c, t, d, v * 0.3, out, 1.6), g2 = percu(c, t, d, v * 0.06, out, 0.5); osc(c, "sine", f, t, t + 1.7, g); osc(c, "sine", f * 4, t, t + 0.6, g2); },
    harpe(c, t, m, d, v, out) { const f = hz(m), g = percu(c, t, d, v * 0.26, out, 1.8), lp = filtre(c, "lowpass", 2600, g); osc(c, "triangle", f, t, t + 1.9, lp); const g2 = percu(c, t, d, v * 0.05, out, 0.6); osc(c, "sine", f * 2, t, t + 0.7, g2); },
    luth(c, t, m, d, v, out) { const f = hz(m), g = percu(c, t, d, v * 0.2, out, 1.3), lp = filtre(c, "lowpass", 3200, g); lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.5); osc(c, "sawtooth", f, t, t + 1.4, lp); },
    pizz(c, t, m, d, v, out) { const f = hz(m), g = percu(c, t, d, v * 0.3, out, 0.4), lp = filtre(c, "lowpass", 1400, g); osc(c, "triangle", f, t, t + 0.45, lp); osc(c, "sawtooth", f, t, t + 0.3, filtre(c, "lowpass", 900, percu(c, t, d, v * 0.08, out, 0.25))); },
    cordes(c, t, m, d, v, out) { const f = hz(m), fin = t + d; const g = enveloppe(c, t, 0.9, v * 0.06, 0, 1, fin, 1.6, out), lp = filtre(c, "lowpass", 950, g); osc(c, "sawtooth", f, t, fin + 2, lp, -7); osc(c, "sawtooth", f, t, fin + 2, lp, 7); },
    flute(c, t, m, d, v, out) { const f = hz(m), fin = t + d * 0.95; const g = enveloppe(c, t, 0.07, v * 0.22, 0.4, 0.8, fin, 0.25, out); const o = osc(c, "sine", f, t, fin + 0.4, g); vibrato(c, o, f, t, fin + 0.4); osc(c, "triangle", f, t, fin + 0.4, filtre(c, "lowpass", 2000, enveloppe(c, t, 0.07, v * 0.05, 0.3, 0.6, fin, 0.2, out))); },
    clarinette(c, t, m, d, v, out) { const f = hz(m), fin = t + d * 0.92; const g = enveloppe(c, t, 0.05, v * 0.12, 0.5, 0.75, fin, 0.2, out), lp = filtre(c, "lowpass", Math.min(2400, f * 4), g); const o = osc(c, "square", f, t, fin + 0.3, lp); vibrato(c, o, f, t, fin + 0.3, 0.004); },
    hautbois(c, t, m, d, v, out) { const f = hz(m), fin = t + d * 0.92; const g = enveloppe(c, t, 0.04, v * 0.1, 0.5, 0.75, fin, 0.2, out), bp = filtre(c, "bandpass", 1300, g, 0.9), lp = filtre(c, "lowpass", 3200, bp); const o = osc(c, "sawtooth", f, t, fin + 0.3, lp); vibrato(c, o, f, t, fin + 0.3, 0.005); const g2 = enveloppe(c, t, 0.04, v * 0.05, 0.5, 0.75, fin, 0.2, out); osc(c, "sine", f, t, fin + 0.3, g2); },
    cor(c, t, m, d, v, out) { const f = hz(m), fin = t + d * 0.95; const g = enveloppe(c, t, 0.14, v * 0.16, 0.6, 0.8, fin, 0.45, out), lp = filtre(c, "lowpass", 650, g); lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(700, t + 0.25); osc(c, "sawtooth", f, t, fin + 0.6, lp, -4); osc(c, "sawtooth", f, t, fin + 0.6, lp, 4); },
    cloches(c, t, m, d, v, out) { const f = hz(m); [[1, 1, 3.2], [2, 0.45, 2], [2.76, 0.3, 1.4], [5.4, 0.16, 0.7]].forEach(([r, a, dc]) => osc(c, "sine", f * r, t, t + dc + 0.1, percu(c, t, d, v * 0.13 * a, out, dc))); },
    basse(c, t, m, d, v, out) { const f = hz(m), fin = t + d * 0.9; const g = enveloppe(c, t, 0.02, v * 0.35, 0.8, 0.45, fin, 0.5, out), lp = filtre(c, "lowpass", 420, g); osc(c, "sine", f, t, fin + 0.6, lp); osc(c, "triangle", f, t, fin + 0.6, lp); },
    tambour(c, t, m, d, v, out) { const g = percu(c, t, d, v * 0.35, out, 0.45); const o = osc(c, "sine", 95, t, t + 0.5, g); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.3); const s = c.createBufferSource(); s.buffer = bruitBuf(c); s.connect(filtre(c, "bandpass", 300, percu(c, t, d, v * 0.12, out, 0.12), 1.2)); s.start(t); s.stop(t + 0.15); },
    grelot(c, t, m, d, v, out) { const s = c.createBufferSource(); s.buffer = bruitBuf(c); s.connect(filtre(c, "highpass", 7000, percu(c, t, d, v * 0.07, out, 0.07))); s.start(t, Math.random() * 0.5); s.stop(t + 0.1); },
  };
  const PAN = { celesta: 0.15, boite: 0.2, harpe: -0.35, luth: -0.3, pizz: -0.25, cordes: 0, flute: 0.25, clarinette: 0.2, hautbois: 0.2, cor: -0.1, cloches: 0.3, basse: 0, tambour: -0.15, grelot: 0.4 };

  /* ---------- écriture d'un morceau : liste d'évènements [temps en s, instrument, note, durée en s, force] ---------- */
  function ecrire(i, tour) {
    const def = MORCEAUX[i], o = def.orch[tour % def.orch.length], ton = NOTE(def.tonique), gamme = MODES[def.mode];
    const rng = hasard(def.titre), sb = 60 / def.tempo, T = def.temps, sbar = sb * T;
    const acc = (l) => l.map((s) => accord(s, ton, gamme));
    const cA = acc(def.A), cB = acc(def.B), lo = ton + 7, hi = ton + 21;
    const ecrite = (l) => l.map(([b, t, n, d]) => [b, t, NOTE(n), d]);
    const melA = def.ecrite ? ecrite(def.ecrite.A) : phrase(def, ton, gamme, cA, [0, 1, 0, 3, 0, 1, 2, 3], rng, pc(ton), lo, hi);
    const melB = def.ecrite ? ecrite(def.ecrite.B) : phrase(def, ton, gamme, cB, [2, 1, 2, 3, 1, 0, 2, 3], rng, cB[7].pcs[0], lo, hi);
    const ev = []; let mesure = 0;
    const note = (bar, beat, inst, m, dBeats, v) => ev.push([(bar + beat / T) * sbar, inst, m, dBeats * sb, v]);
    const voix = (a, bas) => { const l = []; a.pcs.slice(0, 3).forEach((p) => { let m = bas + ((p - pc(bas) + 12) % 12); l.push(m); }); return l.sort((x, y) => x - y); };
    const accomp = (bar, a, type, inst, dens = 1) => {
      const ch = voix(a, ton - 7), up = ch.map((m) => m + 12), r = a.racine - 24 + (a.racine - 24 < ton - 33 ? 12 : 0);
      if (o.basse === "valse") note(bar, 0, "basse", r, T, 0.9);
      else if (o.basse === "marche") { for (let b = 0; b < T; b += T % 3 === 0 ? 3 : 2) note(bar, b, "basse", b % 4 === 2 ? r + 7 : r, T % 3 === 0 ? 3 : 2, 0.8); }
      else note(bar, 0, "basse", r, T, 0.8);
      if (type === "valse") [1, 2].forEach((b) => ch.forEach((m) => note(bar, b, inst, m, 1, 0.45 * dens)));
      else if (type === "arp") { const pat = [0, 1, 2, 3, 2, 1, 0, 2], seq = [...ch, up[0]]; const pas = T === 6 ? 1 : 0.5; for (let k = 0; k * pas < T; k++) note(bar, k * pas, inst, seq[pat[k % 8]], pas * 2, (k === 0 ? 0.6 : 0.42) * dens); }
      else if (type === "alberti") { const pat = [0, 2, 1, 2]; for (let k = 0; k < T * 2; k++) note(bar, k / 2, inst, ch[pat[k % 4]], 0.5, 0.4 * dens); }
      else if (type === "ostinato") { const seq = [r + 12, r + 19, r + 24, r + 19]; for (let k = 0; k < T * 2; k++) note(bar, k / 2, inst, seq[k % 4], 0.5, (k % 2 ? 0.35 : 0.5) * dens); }
      else if (type === "batterie") { for (let k = 0; k < T * 2; k++) if (k % 2 || k === 0) ch.forEach((m) => note(bar, k / 2, inst, m + 12, 0.5, 0.26 * dens)); }
    };
    const pad = (bar, a, v = 0.8) => voix(a, ton - 5).forEach((m) => note(bar, 0, "cordes", m, T, v));
    const perc = (bar, fort) => { if (!o.perc) return; if (o.perc === "tambour") { note(bar, 0, "tambour", 0, 1, fort ? 0.9 : 0.6); if (T === 4) note(bar, 2, "tambour", 0, 1, 0.45); if (T === 6) note(bar, 3, "tambour", 0, 1, 0.45); } else for (let k = 0; k < T * 2; k++) note(bar, k / 2, "grelot", 0, 0.5, k % 2 ? 0.5 : 1); };
    const melodie = (notes, inst, deca = 0, v = 0.85) => notes.forEach(([b, t, m, d]) => note(mesure + b, t, inst, m + deca, d, v));
    const section = (accords, notes, { mel, mel2, avecPad, typeAcc, dens = 1, avecPerc = true, deca = 0 }) => {
      accords.forEach((a, b) => { accomp(mesure + b, a, typeAcc || o.acc, o.accI, dens); if (avecPad) pad(mesure + b, a); if (avecPerc) perc(mesure + b, b % 4 === 0); });
      if (notes && mel) melodie(notes, mel, deca);
      if (notes && mel2) melodie(notes, mel2, 12, 0.4);
      mesure += accords.length;
    };
    const intro = cA.slice(0, 4);
    section(intro, null, { avecPad: true, avecPerc: false, dens: 0.8 });                 // intro
    section(cA, melA, { mel: o.mel });                                                    // A
    section(cA, melA, { mel: o.mel2, avecPad: true });   // A'
    section(cB, melB, { mel: o.mel, avecPad: true });                                    // B
    section(cA.slice(0, 4), null, { avecPad: true, typeAcc: "arp", dens: 0.8, avecPerc: false }); // interlude
    section(cB, melB, { mel: o.mel2 });                                                   // B'
    section(cA, melA, { mel: o.mel, mel2: o.mel2, avecPad: true });                        // A'' (doublure à l'octave)
    const fin = cA[0];                                                                     // fin : accord tenu
    note(mesure, 0, "basse", fin.racine - 24 + (fin.racine - 24 < ton - 33 ? 12 : 0), T * 2, 0.8);
    voix(fin, ton - 5).forEach((m) => note(mesure, 0, "cordes", m, T * 2, 0.9));
    voix(fin, ton + 7).forEach((m, k) => note(mesure, k * 0.5, o.accI === "pizz" ? "harpe" : o.accI, m, 2, 0.5));
    mesure += 2;
    ev.sort((a, b) => a[0] - b[0]);
    return { titre: def.titre, ev, duree: mesure * sbar + 3 };
  }

  /* ---------- table de mixage : un canal par instrument, réverbération commune ---------- */
  function console_(c, dest) {
    const bus = c.createGain(), sec = c.createGain(), hum = c.createGain(), rev = c.createConvolver();
    const n = Math.floor(c.sampleRate * 3.2), ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    rev.buffer = ir; sec.gain.value = 0.8; hum.gain.value = 0.32;
    bus.connect(sec).connect(dest); bus.connect(rev); rev.connect(hum).connect(dest);
    const canaux = {};
    const canal = (nom) => { if (!canaux[nom]) { const g = c.createGain(); g.gain.value = nom === "cordes" ? 0.9 : 1; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = PAN[nom] || 0; g.connect(p).connect(bus); } else g.connect(bus); canaux[nom] = g; } return canaux[nom]; };
    return { bus, canal };
  }
  const jouerEv = (c, cons, t, [, inst, m, d, v]) => { try { INSTR[inst](c, t, m, d, v, cons.canal(inst)); } catch (e) {} };

  /* ---------- lecture en direct ---------- */
  let enCours = null, ctx = null, maitre = null, actif = false, minuteur = null, cour = null, file = [], pos = 0, tour = 0, vol = 0.6, abonnes = [];
  const prevenir = () => abonnes.forEach((f) => { try { f(); } catch (e) {} });
  function melanger() { const l = MORCEAUX.map((_, i) => i).slice(1); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return tour === 0 ? [0, ...l] : [...l.slice(0, 5), 0, ...l.slice(5)]; }
  function lancer() {
    if (pos >= file.length) { tour++; file = melanger(); pos = 0; }
    const i = file[pos++], m = ecrire(i, tour);
    const sortie = ctx.createGain(); sortie.connect(maitre);
    cour = { ...m, k: 0, t0: ctx.currentTime + 0.3, sortie, cons: console_(ctx, sortie) };
    prevenir();
  }
  function tic() {
    if (!actif || !cour) return;
    const now = ctx.currentTime;
    while (cour.k < cour.ev.length && cour.t0 + cour.ev[cour.k][0] < now + 1.2) { const e = cour.ev[cour.k++]; jouerEv(ctx, cour.cons, Math.max(now + 0.02, cour.t0 + e[0]), e); }
    if (now > cour.t0 + cour.duree + 1.5) { const s = cour.sortie; setTimeout(() => s.disconnect(), 4000); lancer(); }
  }
  function couper(c, delai = 1.5) { if (!c) return; const g = c.sortie.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + delai); setTimeout(() => c.sortie.disconnect(), delai * 1000 + 300); c.k = c.ev.length; }
  return {
    MORCEAUX, ecrire, console_, jouerEv,
    get actif() { return actif; },
    get titre() { return actif && cour ? cour.titre : ""; },
    get nb() { return MORCEAUX.length; },
    ecouter(f) { abonnes.push(f); },
    demarrer(v) { if (v != null) vol = v; if (actif) return Promise.resolve(); return (enCours = enCours || this._demarrer().finally(() => (enCours = null))); },
    async _demarrer() {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) {} }
      if (!maitre) { maitre = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; maitre.connect(comp).connect(ctx.destination); }
      maitre.gain.cancelScheduledValues(ctx.currentTime); maitre.gain.setValueAtTime(vol, ctx.currentTime);
      actif = true; if (!file.length) file = melanger();
      lancer(); minuteur = setInterval(tic, 200); tic();
    },
    arreter() { if (!actif) return; actif = false; clearInterval(minuteur); couper(cour, 1.2); cour = null; prevenir(); },
    suivant() { if (!actif) return; couper(cour, 1.5); lancer(); },
    volume(v) { vol = v; if (maitre) maitre.gain.setTargetAtTime(v, ctx.currentTime, 0.2); },
    // rendu hors temps réel (aperçus, tests) : renvoie un AudioBuffer
    async rendre(i, tr = 0, sr = 44100) { const m = ecrire(i, tr), c = new OfflineAudioContext(2, Math.ceil(m.duree * sr), sr); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; const g = c.createGain(); g.gain.value = 0.6; g.connect(comp).connect(c.destination); const cons = console_(c, g); m.ev.forEach((e) => jouerEv(c, cons, e[0] + 0.1, e)); return { titre: m.titre, buf: await c.startRendering() }; },
  };
})();
