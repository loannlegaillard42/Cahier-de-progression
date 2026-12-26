/* La ville ensemble sans serveur : par la base Firebase du professeur (celle du jeu en direct).
   ESSAI ENTRE COLLÈGUES. Le chemin prévu pour les élèves reste le serveur (dossier serveur/) : ici, personne n'arbitre, et la base
   est ouverte à qui connaît son adresse et le code de la séance.

   VilleBase.ouvrir(hote) rend un objet qui se tient comme un WebSocket (readyState, send, close, onopen, onmessage, onclose) et parle
   la même langue que serveur/serveur.js : reviser.html ne voit pas la différence. Le détail des messages est dans serveur/LISEZMOI.md.

   Dans la base, tout est sous parties/<CODE>/ville — l'endroit que les règles du jeu en direct ouvrent déjà, rien à changer :
     n, cree, prof, verrou        la classe, l'heure d'ouverture, l'identifiant de qui a ouvert, les entrées fermées
     j/<id>                       un joueur : p pseudo, a apparence, x « x y sens », b bâtiment, r « réaction:numéro », v dernier signe de vie, s connexion
     g/<chapitre>/<id>            les étoiles gagnées par chacun ; la somme est celle de la classe
     al/<chapitre>                true quand le bâtiment est rallumé
     non/<id>                     true quand le professeur a retiré ce joueur
   Fermer la séance efface parties/<CODE>. Une séance oubliée est effacée douze heures plus tard, à la visite suivante du professeur. */
(function () {
  "use strict";
  var LIM = {
    joueurs: 45,                     // comme le serveur ; l'offre gratuite de Firebase accepte cent appareils à la fois
    pouls: 25000,                    // un signe de vie toutes les 25 s
    absent: 90000,                   // sans nouvelles depuis 90 s, un joueur n'est plus montré (un onglet caché ne bat qu'une fois par minute)
    oubli: 10 * 60 * 1000,           // et sa fiche est effacée au bout de dix minutes
    muet: 75000,                     // la base envoie un signe toutes les 30 s : au-delà, la connexion est morte
    attente: 12000,                  // pour la première réponse
    duree: 12 * 60 * 60 * 1000
  };
  var CLE_SEANCES = "reviser-ville-base-v1";       // (appareil du professeur) les séances ouvertes, pour effacer celles qu'on a oubliées
  var CLES_PERSO = ["peau", "coiffure", "cheveux", "barbe", "tenue", "couleur", "chapeau", "objet", "compagnon"];
  var LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", HEURE = { ".sv": "timestamp" };

  function hoteValide(h) { return typeof h === "string" && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebasedatabase\.app|firebaseio\.com)$/.test(h); }
  function codeValide(c) { return typeof c === "string" && /^[A-Z0-9]{6}$/.test(c); }
  function idValide(s) { return typeof s === "string" && /^j[a-z0-9]{12}$/.test(s); }
  function mot(s) { return typeof s === "string" && /^[A-Za-z0-9-]{1,40}$/.test(s) ? s : null; }
  function texte(s, n) { return (typeof s === "string" ? s : "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n); }
  function a(o, k) { return !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k); }
  function cles(o) { return o && typeof o === "object" ? Object.keys(o) : []; }
  function apparence(p) {
    var r = {};
    CLES_PERSO.forEach(function (k) { if (a(p, k) && typeof p[k] === "string" && /^[#A-Za-z0-9-]{0,20}$/.test(p[k])) r[k] = p[k]; });
    return r;
  }
  function hasard(n, alphabet) {
    var t = new Uint8Array(n), s = "";
    crypto.getRandomValues(t);
    for (var i = 0; i < n; i++) s += alphabet.charAt(t[i] % alphabet.length);
    return s;
  }

  // ---------- la copie locale de la base, tenue à jour par le flux ----------
  function poser(racine, chemin, valeur) {
    var parts = String(chemin || "").split("/").filter(Boolean);
    if (parts.indexOf("__proto__") >= 0) return racine;
    if (!parts.length) return valeur;
    if (!racine || typeof racine !== "object") racine = {};
    var o = racine, dernier = parts.pop();
    parts.forEach(function (k) { if (!a(o, k) || !o[k] || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
    if (valeur === null) delete o[dernier]; else o[dernier] = valeur;
    return racine;
  }

  // ---------- les séances ouvertes depuis cet appareil ----------
  function seances() { try { var l = JSON.parse(localStorage.getItem(CLE_SEANCES) || "[]"); return Array.isArray(l) ? l.filter(function (x) { return x && codeValide(x.c) && hoteValide(x.h); }) : []; } catch (e) { return []; } }
  function garderSeances(l) { try { if (l.length) localStorage.setItem(CLE_SEANCES, JSON.stringify(l)); else localStorage.removeItem(CLE_SEANCES); } catch (e) {} }
  function noter(c, h, t) { garderSeances(seances().filter(function (x) { return x.c !== c; }).concat([{ c: c, h: h, t: t }])); }
  function oublier(c) { garderSeances(seances().filter(function (x) { return x.c !== c; })); }
  // tous les envois sont des POST « simples » : pas de demande préalable du navigateur, et ils partent même quand la page se ferme
  function envoyer(url, methode, valeur, enPartant) {
    return fetch(url + ".json?x-http-method-override=" + methode + (methode === "DELETE" ? "" : "&print=silent"), {
      method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(valeur === undefined ? null : valeur), cache: "no-store", credentials: "omit", keepalive: !!enPartant
    }).then(function (r) { if (!r.ok) { var e = new Error("base " + r.status); e.statut = r.status; throw e; } });
  }
  function effacer(c, h) { return envoyer("https://" + h + "/parties/" + c, "DELETE").then(function () { oublier(c); }); }
  function nettoyer() { seances().forEach(function (x) { if (Date.now() - x.t > LIM.duree) effacer(x.c, x.h).catch(function () {}); }); }

  // On quitte la page : ma fiche s'efface tout de suite (et revient si la page revient). C'est à part de la connexion, parce que le
  // navigateur coupe d'abord le flux, et n'annonce le départ qu'ensuite.
  var trace = null;                  // { base, id } : la fiche que j'ai dans une base
  function seul(k, v) { var m = {}; m[k] = v; return m; }
  window.addEventListener("pagehide", function () { if (trace) envoyer(trace.base, "PATCH", seul("j/" + trace.id, null), true).catch(function () {}); });

  // ---------- la connexion ----------
  function ouvrir(hote) {
    var ws = { readyState: 0, onopen: null, onmessage: null, onclose: null, send: recevoir, close: function () { finir(false); } };
    var code = null, base = "", source = null, arbre, premier = false, dedans = false, entree = null;
    var moi = null, connexion = hasard(8, "abcdefghijklmnopqrstuvwxyz0123456789"), fiche = null, decalage = 0, refaite = 0;
    var connus = {}, chapitres = {}, verrou = false, estProf = false;
    var attente = {}, minuterie = null, enVol = null, dernierEnvoi = 0, numero = 0, dernierGain = 0;
    var signe = Date.now(), pouls = Date.now(), horloge = null, delai = null;

    setTimeout(function () { if (ws.readyState !== 0) return; ws.readyState = 1; if (ws.onopen) ws.onopen(); }, 0);
    function dire(m) { if (ws.readyState === 1 && ws.onmessage) ws.onmessage({ data: JSON.stringify(m) }); }
    function finir(prevenir) {
      if (ws.readyState === 3) return;
      ws.readyState = 3; dedans = false;
      clearInterval(horloge); clearTimeout(delai); clearTimeout(minuterie);
      if (source) source.close();
      window.removeEventListener("pagehide", surDepart); window.removeEventListener("pageshow", surRetour);
      if (prevenir && ws.onclose) ws.onclose();
    }
    function couper() { finir(true); }

    // ----- écrire : un seul envoi à la fois, qui emporte tout ce qui a changé depuis le précédent -----
    function noterEnvoi(chemin, valeur, vite) { attente[chemin] = valeur; planifier(vite); }
    function noterFiche(k, v, vite) {
      if (!fiche) return;
      if (v === null) delete fiche[k]; else fiche[k] = v;
      if (a(attente, "j/" + moi)) { attente["j/" + moi] = copie(fiche); planifier(vite); }        // la fiche entière attend déjà : la base refuse un chemin et son parent
      else noterEnvoi("j/" + moi + "/" + k, v, vite);
    }
    function poserFiche() {
      Object.keys(attente).forEach(function (k) { if (k.indexOf("j/" + moi + "/") === 0) delete attente[k]; });
      trace = { base: base, id: moi };
      noterEnvoi("j/" + moi, copie(fiche), true);
    }
    function sorti(m) { trace = null; dire(m); finir(false); }
    function copie(o) { return JSON.parse(JSON.stringify(o)); }
    function rythme() { return 260 + 18 * cles(connus).length; }       // plus on est nombreux, plus les pas partent groupés : l'offre gratuite compte ce qui est reçu
    function planifier(vite) {
      if (enVol || ws.readyState !== 1) return;
      if (minuterie) { if (!vite) return; clearTimeout(minuterie); }
      minuterie = setTimeout(vider, vite ? 0 : Math.max(0, dernierEnvoi + rythme() - Date.now()));
    }
    function vider() {
      minuterie = null;
      var m = attente;
      if (enVol || ws.readyState !== 1 || !Object.keys(m).length) return;
      attente = {}; dernierEnvoi = Date.now();
      enVol = envoyer(base, "PATCH", m).then(function () { enVol = null; if (Object.keys(attente).length) planifier(); },
        function () { enVol = null; couper(); });
    }

    // ----- lire -----
    function ecouter() {
      signe = Date.now();
      delai = setTimeout(function () { if (!dedans) couper(); }, LIM.attente);
      try { source = new EventSource(base + ".json"); } catch (e) { couper(); return; }
      function surFlux(fusion) {
        return function (e) {
          if (ws.readyState !== 1) return;
          signe = Date.now();
          var d; try { d = JSON.parse(e.data); } catch (x) { return; }
          if (!d || typeof d.path !== "string") return;
          if (fusion) cles(d.data).forEach(function (k) { arbre = poser(arbre, d.path + "/" + k, d.data[k]); });
          else arbre = poser(arbre, d.path, d.data);
          if (!premier) { premier = true; seance(); } else if (dedans) comparer(); else if (moi) confirmer();
        };
      }
      source.addEventListener("put", surFlux(false));
      source.addEventListener("patch", surFlux(true));
      source.addEventListener("keep-alive", function () { signe = Date.now(); });
      source.addEventListener("cancel", couper);
      source.addEventListener("error", couper);
      horloge = setInterval(battre, 5000);
      window.addEventListener("pagehide", surDepart); window.addEventListener("pageshow", surRetour);
    }
    function battre() {
      if (Date.now() - signe > LIM.muet) { couper(); return; }          // l'appareil s'est endormi, ou le réseau est parti sans rien dire
      if (!dedans) return;
      if (Date.now() - pouls >= LIM.pouls - 500) { pouls = Date.now(); noterFiche("v", HEURE, true); }
      comparer();
      if (estProf) cles(arbre && arbre.j).forEach(function (id) { var v = arbre.j[id] && arbre.j[id].v; if (id !== moi && !(typeof v === "number" && maintenant() - v < LIM.oubli)) noterEnvoi("j/" + id, null); });
    }
    // page mise de côté par le navigateur (retour en arrière) : on lâche la connexion, on la reprend si la page revient
    function surDepart() { dedans = false; if (source) source.close(); clearInterval(horloge); }
    function surRetour(e) { if (e.persisted) couper(); }

    // ----- entrer -----
    function maintenant() { return Date.now() + decalage; }
    function present(j) { return !!j && typeof j === "object" && typeof j.p === "string" && typeof j.v === "number" && maintenant() - j.v < LIM.absent; }
    function presents() { return cles(arbre && arbre.j).filter(function (id) { return id !== moi && idValide(id) && present(arbre.j[id]); }).slice(0, LIM.joueurs + 15); }
    function ouverte() { return !!arbre && typeof arbre === "object" && !!mot(arbre.n); }
    function refuser(c) { dire({ t: "refus", code: c }); }
    function pseudoLibre(voulu) {
      var pris = presents().map(function (id) { return texte(arbre.j[id].p, 16).toLowerCase(); }), p = voulu, k = 2;
      while (pris.indexOf(p.toLowerCase()) >= 0) p = voulu.slice(0, 13) + " " + k++;
      return p;
    }
    // le premier état de la base est arrivé : la séance existe-t-elle, peut-on y entrer ?
    function seance() {
      if (!ouverte() || (typeof arbre.cree === "number" && Date.now() - arbre.cree > LIM.duree + 3600000)) { refuser("introuvable"); return; }
      // l'heure de la base, au plus près : la plus récente qu'on y lise (la bonne arrive avec ma fiche)
      decalage = cles(arbre.j).reduce(function (h, id) { var v = arbre.j[id] && arbre.j[id].v; return typeof v === "number" && v > h ? v : h; }, typeof arbre.cree === "number" ? arbre.cree : 0) - Date.now();
      // le jeton d'un joueur qui revient : son identifiant et son pseudo
      var j = /^(j[a-z0-9]{12})\.(.+)$/.exec(entree.jeton || ""), pseudo;
      if (j) {
        moi = j[1];
        if (a(arbre.non, moi)) { dire({ t: "ecarte" }); return; }
        try { pseudo = texte(decodeURIComponent(j[2]), 16); } catch (e) { pseudo = ""; }
      } else {
        pseudo = texte(entree.pseudo, 16);
        if (!pseudo && !entree.moi) { refuser("pseudo"); return; }
        if (!entree.moi) {
          if (arbre.verrou === true) { refuser("verrou"); return; }
          if (presents().length >= LIM.joueurs) { refuser("complet"); return; }
        }
        moi = entree.moi || nouvelId();
        pseudo = pseudoLibre(pseudo || "Le professeur");
      }
      estProf = arbre.prof === moi;
      fiche = { p: pseudo || "Anonyme", a: apparence(entree.perso), v: HEURE, s: connexion };
      // après une coupure, je suis encore là où j'étais
      if (j && a(arbre.j, moi) && arbre.j[moi]) ["x", "b"].forEach(function (k) { if (typeof arbre.j[moi][k] === "string") fiche[k] = arbre.j[moi][k]; });
      poserFiche();
    }
    // ma fiche est revenue par le flux : je suis dans la ville, et je connais l'heure de la base
    function confirmer() {
      var f = arbre && arbre.j && arbre.j[moi];
      if (!f || f.s !== connexion || typeof f.v !== "number") return;
      decalage = f.v - Date.now(); pouls = Date.now(); clearTimeout(delai); dedans = true;
      verrou = arbre.verrou === true;
      connus = {}; presents().forEach(function (id) { connus[id] = lireJoueur(id); });
      chapitres = lireChapitres();
      // deux personnes entrées au même instant avec le même pseudo : la seconde arrivée dans la base change le sien
      var libre = pseudoLibre(fiche.p); if (libre !== fiche.p) noterFiche("p", libre, true);
      dire({ t: "entre", code: code, n: arbre.n, id: moi, jeton: moi + "." + encodeURIComponent(fiche.p), pseudo: fiche.p, prof: estProf, verrou: verrou,
        joueurs: cles(connus).map(function (id) { return montrer(id); }), ville: { objectif: objectif(), chapitres: copie(chapitres) } });
    }
    function nouvelId() { return "j" + hasard(12, "abcdefghijklmnopqrstuvwxyz0123456789"); }

    // ----- ce qui a changé devient des messages -----
    // tout ce qui vient de la base est vérifié et borné, comme le ferait le serveur
    function lireJoueur(id) {
      var j = arbre.j[id], p = /^(\d{1,3}(?:\.\d{1,2})?) (\d{1,3}(?:\.\d{1,2})?) ([0-3])$/.exec(typeof j.x === "string" ? j.x : ""), ap = apparence(j.a);
      return { p: texte(j.p, 16) || "Anonyme", a: ap, cleA: JSON.stringify(ap), x: p ? p[0] : "", pos: p && +p[1] <= 400 && +p[2] <= 400 ? [+p[1], +p[2], +p[3]] : null, b: mot(j.b), r: /^[0-3]:\d{1,9}$/.test(j.r) ? j.r : "" };
    }
    function montrer(id) { var j = connus[id]; return { id: id, pseudo: j.p, perso: j.a, x: j.pos ? j.pos[0] : null, y: j.pos ? j.pos[1] : null, d: j.pos ? j.pos[2] : 0, b: j.b, prof: arbre.prof === id }; }
    // comme le serveur : deux étoiles par joueur présent (hors professeur), entre 4 et 40
    function objectif() { var n = presents().filter(function (id) { return id !== arbre.prof; }).length + (estProf ? 0 : 1); return Math.min(40, Math.max(4, n * 2)); }
    function lireChapitres() {
      var r = {};
      cles(arbre.g).filter(mot).slice(0, 60).forEach(function (c) {
        var e = 0;
        cles(arbre.g[c]).forEach(function (id) { var v = arbre.g[c][id]; if (idValide(id) && typeof v === "number" && v > 0) e += Math.min(99, Math.floor(v)); });
        r[c] = { e: e, allume: !!arbre.al && a(arbre.al, c) && arbre.al[c] === true };
      });
      return r;
    }
    function comparer() {
      if (!dedans) return;
      if (!ouverte()) { oublier(code); sorti({ t: "fermee", raison: "professeur" }); return; }
      if (a(arbre.non, moi)) { sorti({ t: "ecarte" }); return; }
      var f = a(arbre.j, moi) ? arbre.j[moi] : null;
      if (f && typeof f.s === "string" && f.s !== connexion) { sorti({ t: "ailleurs" }); return; }
      // ma fiche a disparu alors que je suis là (l'ancienne page, en se fermant, l'a effacée après mon retour) : je la remets
      if ((!f || typeof f.p !== "string") && !enVol && Date.now() - refaite > 3000) { refaite = Date.now(); fiche.v = HEURE; poserFiche(); }
      var la = {}, pas = [];
      presents().forEach(function (id) {
        var av = connus[id], ap = la[id] = lireJoueur(id);
        if (!av) return;
        if (ap.x !== av.x && ap.pos) pas.push([id].concat(ap.pos));
      });
      var avant = connus; connus = la;
      cles(avant).forEach(function (id) { if (!la[id]) dire({ t: "part", id: id }); });
      cles(la).forEach(function (id) {
        var av = avant[id], ap = la[id];
        if (!av || av.p !== ap.p) { dire({ t: "arrive", joueur: montrer(id), objectif: objectif(), nouveau: !av }); return; }
        if (av.cleA !== ap.cleA) dire({ t: "perso", id: id, perso: ap.a });
        if (av.b !== ap.b) dire({ t: "dedans", id: id, b: ap.b });
        if (ap.r && av.r !== ap.r) dire({ t: "reaction", id: id, k: +ap.r.charAt(0) });
      });
      if (pas.length) dire({ t: "pos", l: pas });
      if ((arbre.verrou === true) !== verrou) { verrou = arbre.verrou === true; dire({ t: "verrou", v: verrou }); }
      var ch = lireChapitres(), o = objectif();
      cles(ch).forEach(function (c) {
        var x = ch[c], v = chapitres[c] || { e: 0, allume: false };
        if (x.e === v.e && x.allume === v.allume) return;
        chapitres[c] = x;
        // assez d'étoiles : le bâtiment se rallume pour de bon, même si d'autres arrivent ensuite
        if (!x.allume && x.e >= o) noterEnvoi("al/" + c, true, true);
        dire({ t: "chapitre", c: c, e: x.e, allume: x.allume, premier: x.allume && !v.allume, objectif: o });
      });
    }

    // ----- les messages de la page, les mêmes que pour le serveur -----
    var ACTIONS = {
      ouvrir: function (m) {
        if (!mot(m.n)) { refuser("message"); return; }
        var id = nouvelId();
        code = hasard(6, LETTRES); base = "https://" + hote + "/parties/" + code + "/ville";
        entree = { pseudo: m.pseudo, perso: m.perso, moi: id };
        noter(code, hote, Date.now());
        envoyer(base, "PUT", { n: m.n, cree: HEURE, prof: id }).then(function () { if (ws.readyState === 1) ecouter(); },
          function (e) { oublier(code); if (e.statut) refuser("base"); else couper(); });
      },
      entrer: function (m) {
        code = String(m.code || "").toUpperCase();
        if (!codeValide(code)) { refuser("introuvable"); return; }
        base = "https://" + hote + "/parties/" + code + "/ville";
        entree = { pseudo: m.pseudo, perso: m.perso, jeton: typeof m.jeton === "string" ? m.jeton : "" };
        ecouter();
      },
      partir: function () {
        if (!dedans) return;
        dedans = false; trace = null; attente = {}; clearTimeout(minuterie);
        var url = base, m = seul("j/" + moi, null);
        (enVol || Promise.resolve()).then(function () { return envoyer(url, "PATCH", m, true); }).catch(function () {});
      },
      fermer: function () {
        if (!dedans || !estProf) return;
        var c = code, h = hote;
        attente = {}; clearTimeout(minuterie);
        // une seconde fois un peu après : un pas parti au même instant a pu réécrire un morceau de fiche
        (enVol || Promise.resolve()).then(function () { return effacer(c, h); }).then(function () { setTimeout(function () { effacer(c, h).catch(function () {}); }, 2500); },
          function () { noter(c, h, 0); });                              // pas de réseau : la séance sera effacée à la prochaine visite
        sorti({ t: "fermee", raison: "professeur" });
      },
      verrou: function (m) { if (dedans && estProf) noterEnvoi("verrou", m.v === true ? true : null, true); },
      ecarter: function (m) {
        if (!dedans || !estProf || !idValide(m.id) || m.id === moi) return;
        attente["non/" + m.id] = true; noterEnvoi("j/" + m.id, null, true);
      },
      perso: function (m) { var ap = apparence(m.perso); if (dedans && JSON.stringify(ap) !== JSON.stringify(fiche.a)) noterFiche("a", ap, true); },
      pos: function (m) {
        if (!dedans || !(m.x >= 0 && m.x <= 400 && m.y >= 0 && m.y <= 400)) return;
        noterFiche("x", +(+m.x).toFixed(2) + " " + +(+m.y).toFixed(2) + " " + ([0, 1, 2, 3].indexOf(m.d) < 0 ? 0 : m.d));
      },
      dedans: function (m) { var b = mot(m.b); if (dedans && (fiche.b || null) !== b) noterFiche("b", b, true); },
      reaction: function (m) { if (dedans && [0, 1, 2, 3].indexOf(m.k) >= 0) noterFiche("r", m.k + ":" + (Date.now() % 1e8 + numero++), true); },
      reussi: function (m) {
        var c = mot(m.c), t = Date.now();
        if (!dedans || !c || [1, 2, 3].indexOf(m.e) < 0 || t - dernierGain < 1000) return;
        dernierGain = t;
        var ch = "g/" + c + "/" + moi, deja = a(attente, ch) ? attente[ch] : arbre.g && arbre.g[c] && a(arbre.g[c], moi) && typeof arbre.g[c][moi] === "number" ? arbre.g[c][moi] : 0;
        noterEnvoi(ch, deja + m.e, true);
      }
    };
    function recevoir(t) { var m; try { m = JSON.parse(t); } catch (e) { return; } if (ws.readyState === 1 && m && a(ACTIONS, m.t)) ACTIONS[m.t](m); }
    return ws;
  }

  window.VilleBase = { ouvrir: ouvrir, hoteValide: hoteValide, nettoyer: nettoyer };
})();
