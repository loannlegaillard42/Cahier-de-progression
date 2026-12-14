/* ================= Énigmes modifiées par le professeur (mode éditeur) ================= */
/* Les énigmes d'origine sont dans QUETES (quetes.json) et ne changent jamais.
   Le professeur peut remplacer le contenu d'une étape : les remplacements sont rangés dans un seul
   document, le même pour toutes les classes (en ligne : jeu/enigmes ; sinon : le navigateur).
   « Revenir à l'énigme d'origine » supprime le remplacement de l'étape.
   L'éditeur est fermé par un code à 4 chiffres choisi par le professeur (un verrou contre les curieux,
   pas un coffre-fort : les réponses sont de toute façon dans la page). */
const Enigmes = {
  doc: { rev: 0, etapes: {}, code: null },
  lien: null, ouvert: false, surChange: null,
  cle: () => CLE2 + "-enigmes",
  charger() { const d = ls.lire(this.cle()); if (d && d.etapes && typeof d.etapes === "object") this.doc = d; },
  origine(n) { return (typeof QUETES !== "undefined" && QUETES[n]) || null; },
  de(n) { const p = this.doc.etapes && this.doc.etapes[n]; return p || this.origine(n); },
  modifiee(n) { return !!(this.doc.etapes && this.doc.etapes[n]); },
  nbModifiees() { return Object.keys(this.doc.etapes || {}).length; },
  sauver() {
    this.doc.rev = (this.doc.rev || 0) + 1; this.doc.maj = new Date().toISOString();
    ls.ecrire(this.cle(), this.doc);
    if (this.lien) this.lien.ecrire();
  },
  adopter(d) {
    if (!d || typeof d.etapes !== "object" || !d.etapes) return;
    this.doc = d; ls.ecrire(this.cle(), d);
    if (this.surChange) this.surChange();
  },
  brancher() {
    if (!Store.db || this.lien) return;
    this.lien = creerLien("jeu/enigmes", "enigmes", () => this.doc, (d) => this.adopter(d),
      (d, lien) => { if ((d.maj || "") > (this.doc.maj || "")) { lien.accorder(d.rev || 0); this.adopter(d); } else lien.garderIci(d.rev || 0); });
    this.lien.brancher();
  },
  couper() { if (this.lien) this.lien.couper(); this.lien = null; },
  /* Même typographie que build.py : espace fine avant ! ? : ; » et après « */
  typo(o) {
    if (Array.isArray(o)) return o.map((v) => this.typo(v));
    if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, this.typo(v)]));
    if (typeof o === "string") return o.replace(/ ([!?:;»])/g, " $1").replace(/« /g, "« ");
    return o;
  },
  /* Enregistre la version modifiée d'une étape ; identique à l'origine = plus de remplacement. */
  enregistrer(n, w) {
    const t = this.typo(JSON.parse(JSON.stringify(w)));
    if (JSON.stringify(t) === JSON.stringify(this.origine(n))) delete this.doc.etapes[n]; else this.doc.etapes[n] = t;
    this.sauver();
  },
  retablir(n) { delete this.doc.etapes[n]; this.sauver(); },
};
const empreinteCode = (s) => { let h = 2166136261; for (const c of "reliques:" + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/* ---------- Entrée dans l'éditeur : code à 4 chiffres ---------- */
function ouvrirEditeur() {
  if (Enigmes.ouvert) return fenetreEditeur();
  if (!Enigmes.doc.code) return fenetreChoisirCode(() => { Enigmes.ouvert = true; fenetreEditeur(); });
  const champ = el("input", { class: "champ ed-code", type: "password", inputmode: "numeric", maxlength: "4", autocomplete: "off", placeholder: "• • • •", "aria-label": "Code du professeur" });
  const essayer = () => {
    if (empreinteCode(champ.value.trim()) === Enigmes.doc.code) { Enigmes.ouvert = true; Fen.fermer(); fenetreEditeur(); return; }
    Son.jouer("grave"); champ.value = ""; champ.placeholder = "Code faux";
    champ.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 });
  };
  champ.addEventListener("keydown", (e) => { if (e.key === "Enter") essayer(); });
  Fen.ouvrir(el("div", { class: "f-corps" }, el("h2", {}, "Modifier les énigmes"),
    el("p", { style: "margin:0;color:var(--doux)" }, "Réservé aux professeurs : tapez le code à 4 chiffres."),
    el("div", { class: "rangee", style: "flex-wrap:nowrap" }, champ, el("button", { class: "b or", onclick: essayer }, "Entrer"))),
    { classe: "sombre", etroite: true });
  setTimeout(() => champ.focus(), 60);
}
function fenetreChoisirCode(suite) {
  const c1 = el("input", { class: "champ ed-code", type: "password", inputmode: "numeric", maxlength: "4", autocomplete: "off", placeholder: "Code", "aria-label": "Nouveau code" });
  const c2 = el("input", { class: "champ ed-code", type: "password", inputmode: "numeric", maxlength: "4", autocomplete: "off", placeholder: "Encore", "aria-label": "Confirmer le code" });
  const valider = () => {
    const a = c1.value.trim(), b = c2.value.trim();
    if (!/^\d{4}$/.test(a)) { toast("Le code doit faire exactement 4 chiffres."); return; }
    if (a !== b) { toast("Les deux codes ne sont pas identiques."); c2.value = ""; return; }
    Enigmes.doc.code = empreinteCode(a); Enigmes.sauver(); Fen.fermer(); toast("Code enregistré."); suite && suite();
  };
  c2.addEventListener("keydown", (e) => { if (e.key === "Enter") valider(); });
  Fen.ouvrir(el("div", { class: "f-corps" }, el("h2", {}, Enigmes.doc.code ? "Changer le code" : "Choisir un code"),
    el("p", { style: "margin:0;color:var(--doux);line-height:1.5" }, "Ce code à 4 chiffres protège l'éditeur des énigmes. Il sera demandé sur tous les ordinateurs, pour les deux classes. Ne le donnez pas aux élèves."),
    el("div", { class: "rangee", style: "flex-wrap:nowrap" }, c1, c2, el("button", { class: "b or", onclick: valider }, "Enregistrer"))),
    { classe: "sombre", etroite: true });
  setTimeout(() => c1.focus(), 60);
}

/* ---------- La fenêtre de l'éditeur ---------- */
function fenetreEditeur(choisie) {
  const ED = { n: choisie || Math.min(16, Math.max(1, (etat && etat.etape || 0) + 1)), w: null, minuteur: null, statut: null };
  const corps = el("div", { class: "f-corps ed" });
  const liste = el("div", { class: "ed-liste", role: "list" });
  const zone = el("div", { class: "ed-zone" });
  const statut = el("span", { class: "ed-statut" });
  const fichier = el("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: (ev) => { importerEnigmes(ev.target.files[0], () => { charger(ED.n); rendreListe(); }); ev.target.value = ""; } });
  const ouLaSauvegarde = () => Store.mode === "db" && !Store.lecture ? "Enregistrement en ligne : les deux classes et tous les ordinateurs ont la même version."
    : Store.mode === "db" ? "Ce compte ne peut pas modifier le jeu partagé : les changements restent dans ce navigateur."
      : "Pas de sauvegarde en ligne ici : les changements restent dans ce navigateur. Pour les emporter, utilisez « Exporter mes énigmes ».";
  corps.append(
    el("div", { class: "ed-tete" }, el("div", {}, el("h2", {}, "Modifier les énigmes"), el("p", { class: "ed-ou" }, ouLaSauvegarde())),
      el("div", { class: "rangee" },
        el("button", { class: "b", onclick: exporterEnigmes }, ico("disque"), "Exporter mes énigmes"),
        el("button", { class: "b", onclick: () => fichier.click() }, "Importer un fichier"), fichier,
        el("button", { class: "b", onclick: () => fenetreChoisirCode() }, "Changer le code"))),
    el("div", { class: "ed-grille" }, liste, zone));

  function charger(n) { clearTimeout(ED.minuteur); ED.minuteur = null; ED.sale = false; ED.n = n; ED.w = JSON.parse(JSON.stringify(Enigmes.de(n))); completerEtape(ED.w); rendreForm(); }
  function rendreListe() {
    liste.replaceChildren(...[...Array(16)].map((_, i) => {
      const n = i + 1, q = Enigmes.de(n);
      return el("button", { class: "ed-etape", role: "listitem", "aria-current": String(n === ED.n), onclick: () => { enregistrerMaintenant(); charger(n); rendreListe(); zone.scrollIntoView({ block: "start", behavior: "smooth" }); } },
        el("span", { class: "n" }, n), el("span", {}, el("b", {}, (q && q.titre) || LIEUX[n].nom), el("small", {}, TYPES[q && q.epreuve.type] || "Épreuve")),
        Enigmes.modifiee(n) ? el("span", { class: "ed-modif", title: "Modifiée par le professeur" }, "modifiée") : el("span", {}));
    }));
  }
  function changer(immediat) {
    ED.sale = true; statut.textContent = "Modification en cours…";
    clearTimeout(ED.minuteur);
    if (immediat) enregistrerMaintenant(); else ED.minuteur = setTimeout(enregistrerMaintenant, 700);
  }
  function enregistrerMaintenant() {
    clearTimeout(ED.minuteur); ED.minuteur = null;
    if (!ED.sale) return; ED.sale = false;
    const avant = Enigmes.modifiee(ED.n);
    Enigmes.enregistrer(ED.n, ED.w);
    statut.textContent = "Enregistré à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    if (avant !== Enigmes.modifiee(ED.n)) { rendreListe(); boutonsHaut(); }
    else { const b = liste.querySelector('[aria-current="true"] b'); if (b) b.textContent = ED.w.titre || LIEUX[ED.n].nom; }
  }
  /* Un champ de texte relié à obj[cle] */
  function champ(titre, obj, cle, { long = false, aide = null, nombre = false, mono = false, lignes = 3 } = {}) {
    const c = el(long ? "textarea" : "input", { class: "champ" + (mono ? " mono" : ""), rows: long ? lignes : null, type: long ? null : nombre ? "number" : "text", min: nombre ? "1" : null, max: nombre ? "120" : null });
    c.value = obj[cle] == null ? "" : obj[cle];
    c.addEventListener("input", () => { obj[cle] = nombre ? Math.max(1, Math.min(120, parseInt(c.value, 10) || 1)) : c.value; changer(); });
    return el("label", { class: "ed-champ" }, el("span", {}, titre, aide && el("small", {}, aide)), c);
  }
  /* Petits boutons monter / descendre / supprimer pour un élément de liste */
  function outils(tab, i, quoi) {
    const bouger = (d) => { const j = i + d; if (j < 0 || j >= tab.length) return; [tab[i], tab[j]] = [tab[j], tab[i]]; changer(true); rendreForm(); };
    return el("span", { class: "ed-outils" },
      el("button", { class: "b petit", title: "Monter", "aria-label": "Monter " + quoi, disabled: i === 0, onclick: () => bouger(-1) }, "↑"),
      el("button", { class: "b petit", title: "Descendre", "aria-label": "Descendre " + quoi, disabled: i === tab.length - 1, onclick: () => bouger(1) }, "↓"),
      el("button", { class: "b petit", title: "Supprimer", "aria-label": "Supprimer " + quoi, onclick: () => { tab.splice(i, 1); changer(true); rendreForm(); } }, ico("x")));
  }
  const ajouter = (texte, action) => el("button", { class: "b ed-ajout", onclick: () => { action(); changer(true); rendreForm(); } }, ico("plus"), texte);
  const section = (titre, aide, ...contenu) => el("section", { class: "ed-section" }, el("h3", {}, titre), aide && el("p", { class: "ed-aide" }, aide), ...contenu);

  const haut = el("div", { class: "ed-haut" });
  function boutonsHaut() {
    const n = ED.n, ch = chapitreDe(n);
    const jouees = registre.liste.filter((c) => { const e = partieDe(c.id); return e && e.etape >= n; }).map((c) => c.nom);
    haut.replaceChildren(
      el("div", {}, el("div", { class: "surtitre" }, `Étape ${n} sur 16 · Chapitre ${ch.n} · ${LIEUX[n].nom}`),
        el("div", { class: "ed-etat" }, Enigmes.modifiee(n) ? "Version modifiée par le professeur" : "Version d'origine", jouees.length ? ` · déjà jouée par : ${jouees.join(", ")} (les résultats ne changent pas)` : "", " · ", statut)),
      el("div", { class: "rangee" },
        el("button", { class: "b or", onclick: () => { enregistrerMaintenant(); ouvrirQuete(n, "apercu", { editeur: true }); } }, ico("oeil"), "Voir comme les élèves"),
        Enigmes.modifiee(n) && el("button", { class: "b", onclick: () => confirmerRetablir(n) }, ico("reset"), "Revenir à l'énigme d'origine")));
  }
  function confirmerRetablir(n) {
    Fen.ouvrir(el("div", { class: "f-corps" }, el("h2", {}, "Revenir à l'énigme d'origine ?"),
      el("p", { style: "margin:0;color:var(--doux)" }, `Toutes vos modifications de l'étape ${n} seront effacées, pour les deux classes.`),
      el("div", { class: "rangee" }, el("button", { class: "b or", onclick: () => { Fen.fermer(); clearTimeout(ED.minuteur); ED.minuteur = null; ED.sale = false; Enigmes.retablir(n); charger(n); rendreListe(); toast("Étape " + n + " : énigme d'origine rétablie."); } }, "Oui, revenir à l'origine"), el("button", { class: "b", onclick: () => Fen.fermer() }, "Annuler"))),
      { classe: "sombre", etroite: true });
  }

  function rendreForm() {
    const w = ED.w, E = w.epreuve, t = E.type, y = zone.scrollTop;
    boutonsHaut();
    const blocs = [haut];
    blocs.push(section("La lettre de Moka", null,
      champ("Titre de l'étape", w, "titre"),
      champ("Le récit", w, "recit", { long: true, lignes: 8 }),
      champ("Le message de l'Ombre", w, "message_ombre", { long: true, lignes: 3, aide: "Facultatif" })));
    blocs.push(section(`L'épreuve · ${TYPES[t] || t}`, null,
      el("div", { class: "ed-deux" }, champ("Titre de l'épreuve", E, "titre"), champ("Durée (minutes)", E, "duree", { nombre: true })),
      champ("Consigne (projetée aux élèves)", E, "consigne", { long: true, lignes: 3 }),
      champ("Indice", E, "indice", { long: true, lignes: 2, aide: "Montré quand l'équipe utilise un joker" })));

    if (["qcm", "enigmes", "defi_equipe", "code"].includes(t) || E.questions.length) {
      const qcm = t === "qcm" || E.questions.some((Q) => Q.choix && Q.choix.length);
      blocs.push(section("Les questions", qcm ? "Cochez la bonne réponse de chaque question." : "Les questions apparaissent une par une au tableau ; la réponse reste cachée jusqu'à « Révéler ».",
        el("div", { class: "ed-cartes" }, E.questions.map((Q, i) => {
          if (!Array.isArray(Q.choix)) Q.choix = [];
          const bonne = Q.choix.findIndex((c) => normaliser(c) === normaliser(Q.reponse));
          const lignesChoix = Q.choix.map((c, k) => {
            const inp = el("input", { class: "champ", type: "text", "aria-label": `Choix ${String.fromCharCode(65 + k)} de la question ${i + 1}` }); inp.value = c;
            inp.addEventListener("input", () => { const etaitBonne = normaliser(Q.choix[k]) === normaliser(Q.reponse); Q.choix[k] = inp.value; if (etaitBonne) Q.reponse = inp.value; changer(); });
            const radio = el("input", { type: "radio", name: `bonne-${ED.n}-${i}`, title: "Bonne réponse", "aria-label": `Choix ${String.fromCharCode(65 + k)} : bonne réponse` }); radio.checked = k === bonne;
            radio.addEventListener("change", () => { Q.reponse = Q.choix[k]; changer(true); rendreForm(); });
            return el("div", { class: "ed-choix" + (k === bonne ? " bon" : "") }, radio, el("b", {}, String.fromCharCode(65 + k)), inp,
              el("button", { class: "b petit", title: "Supprimer ce choix", "aria-label": "Supprimer ce choix", onclick: () => { Q.choix.splice(k, 1); changer(true); rendreForm(); } }, ico("x")));
          });
          return el("div", { class: "ed-carte" },
            el("div", { class: "ed-carte-tete" }, el("b", {}, "Question " + (i + 1)), outils(E.questions, i, "la question " + (i + 1))),
            champ("Question", Q, "q", { long: true, lignes: 2 }),
            qcm ? el("div", { class: "ed-champ" }, el("span", {}, "Choix proposés"), ...lignesChoix,
              bonne < 0 && el("p", { class: "ed-alerte" }, "Aucune bonne réponse cochée."),
              Q.choix.length < 6 && ajouter("Ajouter un choix", () => Q.choix.push("")))
              : champ("Réponse", Q, "reponse"),
            champ("Explication (après la réponse)", Q, "explication", { long: true, lignes: 2, aide: "Facultatif" }));
        })),
        ajouter("Ajouter une question", () => E.questions.push(qcm ? { q: "", choix: ["", "", "", ""], reponse: "", explication: "" } : { q: "", choix: [], reponse: "", explication: "" }))));
    }
    if (t === "association" || E.paires.length) {
      blocs.push(section("Les paires à associer", "Écrivez chaque paire sur la même ligne : le jeu mélange tout seul la colonne de droite.",
        el("div", { class: "ed-cartes" }, E.paires.map((P, i) => el("div", { class: "ed-paire" }, el("b", { class: "num" }, i + 1),
          champ("À gauche", P, "gauche"), champ("À droite", P, "droite", { long: true, lignes: 2 }), outils(E.paires, i, "la paire " + (i + 1))))),
        ajouter("Ajouter une paire", () => E.paires.push({ gauche: "", droite: "" }))));
    }
    if (t === "ordre" || E.ordre.length) {
      blocs.push(section("Les étapes à remettre dans l'ordre", "Écrivez-les dans le BON ordre, de haut en bas : le jeu les mélange tout seul.",
        el("div", { class: "ed-cartes" }, E.ordre.map((_, i) => {
          const c = el("textarea", { class: "champ", rows: 2, "aria-label": "Étape " + (i + 1) }); c.value = E.ordre[i];
          c.addEventListener("input", () => { E.ordre[i] = c.value; changer(); });
          return el("div", { class: "ed-ordre" }, el("b", { class: "num" }, i + 1), c, outils(E.ordre, i, "l'étape " + (i + 1)));
        })),
        ajouter("Ajouter une étape", () => E.ordre.push(""))));
    }
    if (t === "code" || (E.code && E.code.message)) {
      blocs.push(section("Le message codé", null,
        champ("Message codé (projeté)", E.code, "message", { long: true, lignes: 3, mono: true }),
        champ("La clé du code", E.code, "cle", { long: true, lignes: 3 }),
        champ("Message déchiffré (la solution)", E.code, "reponse", { long: true, lignes: 2 })));
    }
    blocs.push(section("Pour le professeur", "Jamais projeté : visible seulement en ouvrant « Pour le professeur » ou dans la fiche à imprimer.",
      champ("Critères de réussite", E, "reussite", { long: true, lignes: 2 }),
      champ("Déroulement", E, "deroulement", { long: true, lignes: 5 }),
      champ("À préparer avant la séance", w, "note_prof", { long: true, lignes: 2 })));
    blocs.push(section("Le défi maison", "Le défi à faire à la maison après la séance, avec son coffre.",
      champ("Titre", w.defi_maison, "titre"),
      champ("Consigne", w.defi_maison, "consigne", { long: true, lignes: 2 }),
      champ("Contenu", w.defi_maison, "contenu", { long: true, lignes: 3 }),
      champ("Mot de passe du coffre", w.defi_maison, "mot_de_passe", { aide: "Laissez vide si c'est une création que vous validez vous-même" })));
    zone.replaceChildren(...blocs);
    zone.scrollTop = y;
  }

  Enigmes.surChange = () => { if (!document.body.contains(corps)) { Enigmes.surChange = null; return; } if (!ED.sale) charger(ED.n); rendreListe(); };
  charger(ED.n); rendreListe();
  statut.textContent = "Les changements s'enregistrent tout seuls";
  Fen.ouvrir(corps, { classe: "sombre", onFermer: () => { enregistrerMaintenant(); Enigmes.surChange = null; if (courante) rendreTout(); } });
}
function completerEtape(w) {
  w.epreuve = w.epreuve || { type: "enigmes" };
  const E = w.epreuve;
  ["questions", "paires", "ordre"].forEach((k) => { if (!Array.isArray(E[k])) E[k] = []; });
  if (!E.code || typeof E.code !== "object") E.code = {};
  if (!w.defi_maison || typeof w.defi_maison !== "object") w.defi_maison = { titre: "", consigne: "", contenu: "", mot_de_passe: "" };
  return w;
}

/* ---------- Partager les énigmes par fichier (version hors ligne, appli, collègue) ---------- */
function exporterEnigmes() {
  const n = Enigmes.nbModifiees();
  if (!n) { toast("Aucune énigme modifiée pour l'instant : rien à exporter."); return; }
  telecharger(`poudlard-enigmes-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify({ jeu: "reliques-des-fondateurs", type: "enigmes", v: 1, date: new Date().toISOString(), etapes: Enigmes.doc.etapes }), "Énigmes exportées.");
}
function importerEnigmes(f, apres) {
  if (!f) return; const r = new FileReader();
  r.onerror = () => toast("Ce fichier est illisible.");
  r.onload = () => {
    let d; try {
      d = JSON.parse(r.result);
      if (d.jeu !== "reliques-des-fondateurs" || d.type !== "enigmes" || !d.etapes || typeof d.etapes !== "object") throw 0;
      const propres = {};
      Object.entries(d.etapes).forEach(([k, v]) => { const n = +k; if (Number.isInteger(n) && n >= 1 && n <= 16 && v && typeof v === "object" && v.epreuve && typeof v.epreuve === "object") propres[n] = completerEtape(v); });
      if (!Object.keys(propres).length) throw 0;
      d.etapes = propres;
    } catch (e) { toast("Ce fichier ne contient pas d'énigmes du jeu."); return; }
    const nums = Object.keys(d.etapes).map(Number).sort((a, b) => a - b);
    Fen.ouvrir(el("div", { class: "f-corps" }, el("h2", {}, "Importer ces énigmes ?"),
      el("p", { style: "margin:0;color:var(--doux);line-height:1.5" }, `Le fichier contient ${nums.length} étape${nums.length > 1 ? "s" : ""} modifiée${nums.length > 1 ? "s" : ""} (${nums.join(", ")}). Elles remplaceront vos énigmes modifiées actuelles, pour les deux classes. Les autres étapes reviennent à l'origine.`),
      el("div", { class: "rangee" }, el("button", { class: "b or", onclick: () => { Enigmes.doc.etapes = Object.fromEntries(nums.map((n) => [n, Enigmes.typo(d.etapes[n])])); Enigmes.sauver(); Fen.fermer(); toast("Énigmes importées."); apres && apres(); } }, "Importer"),
        el("button", { class: "b", onclick: () => Fen.fermer() }, "Annuler"))),
      { classe: "sombre", etroite: true });
  };
  r.readAsText(f);
}
