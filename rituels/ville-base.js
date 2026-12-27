/* La ville ensemble sans serveur : par la base Firebase du professeur (celle du jeu en direct). Pour sa classe, ou entre collègues.

   VilleBase.ouvrir(hote) rend un objet qui se tient comme un WebSocket (readyState, send, close, onopen, onmessage, onclose) et parle
   la même langue que serveur/serveur.js : reviser.html ne voit pas la différence. Le détail des messages est dans serveur/LISEZMOI.md.

   Personne ne se connecte avec un compte. Ce sont les RÈGLES de la base (REGLES, plus bas) qui arbitrent, pas cette page :
     cle                          l'empreinte de la clé du professeur : posée une fois, illisible. Sans elle, on n'ouvre pas de séance
     coffre/<empreinte>/<CODE>    ce que seul le professeur lit : ses villes ouvertes toute l'année, et la clé des cartes qu'il a refaites
     villes/<CODE>/v              ce que tout le monde voit
       n, m, cree                 la classe, le mode (« classe », « annee » ou « collegues »), l'heure d'ouverture
       h, c                       (année) les horaires, en minutes depuis minuit ; le nom de chaque place
       ins, pris/<place>          (année) les inscriptions ouvertes ; les noms déjà reçus par un élève
       vu                         le dernier signe du professeur : sans lui depuis 15 minutes, la ville d'une classe s'arrête
       verrou, fin                les entrées fermées (année : la ville en pause) ; la séance terminée
       j/<place>                  un joueur : p pseudo, a apparence, x « x y sens », b bâtiment, r « réaction:numéro », v dernier signe de vie, s connexion
       g/<chapitre>/<place>       les étoiles gagnées par chacun ; la somme est celle de la classe
       al/<chapitre>              la place de qui a rallumé le bâtiment
       non/<place>                true quand le professeur a retiré ce joueur
     villes/<CODE>/s              ce que personne ne peut lire : la clé d'ouverture, k/<place> le secret de chaque joueur, i/<place> la clé reçue en s'inscrivant
   Une place, c'est « prof » ou « e01 » à « e45 ». Qui prend une place y dépose un secret (c). Tout envoi porte ensuite une preuve
   nouvelle (m : le secret, puis des lettres au hasard) et l'heure (t) : sans elle, la base refuse. Personne ne peut donc écrire à la
   place d'un autre, ni fermer la ville, ni retirer quelqu'un. En mode « classe », le pseudo doit venir de la liste ci-dessous.
   Fermer la séance efface villes/<CODE>. Une séance oubliée est effacée à la visite suivante du professeur.
   En mode « annee », la ville reste ouverte sans le professeur, aux heures qu'il choisit. Un seul QR code par classe : à la première visite,
   l'appareil de l'élève prend une place libre et y dépose une clé (s/i). Il garde ainsi une « carte » : la place, son nom et cette clé, qui ne
   changent plus. Sans carte, on n'entre pas ; carte en pause, on n'entre plus. Une fois les inscriptions fermées, personne ne peut revenir
   sous un autre nom. Le professeur peut refaire une carte (sa clé, dans le coffre, remplace celle de l'élève) ou libérer un nom. */
(function () {
  "use strict";
  var LIM = {
    joueurs: 45,                     // comme le serveur ; l'offre gratuite de Firebase accepte cent appareils à la fois
    pouls: 25000,                    // un signe de vie toutes les 25 s
    absent: 90000,                   // sans nouvelles depuis 90 s, un joueur n'est plus montré (un onglet caché ne bat qu'une fois par minute)
    oubli: 10 * 60 * 1000,           // et sa fiche est effacée au bout de dix minutes
    muet: 75000,                     // la base envoie un signe toutes les 30 s : au-delà, la connexion est morte
    attente: 12000,                  // pour la première réponse
    duree: 12 * 60 * 60 * 1000,
    sansProf: 15 * 60 * 1000,        // une classe : sans nouvelles du professeur, la ville s'arrête
    annee: 330 * 24 * 60 * 60 * 1000, // une ville ouverte toute l'année s'arrête d'elle-même au bout de onze mois
    gain: 8500,                      // entre deux gains d'étoiles d'un même joueur (les règles demandent 8 s)
    souffle: 130                     // entre deux envois d'une même place (les règles demandent 100 ms)
  };
  // Les noms proposés aux élèves : un animal et un adjectif, 520 en tout. Rien à écrire, donc rien de personnel et rien de blessant.
  // Seize lettres au plus. Changer une liste change les règles : il faut alors les recoller dans Firebase.
  var ANIMAUX = ["Renard", "Loutre", "Faucon", "Hibou", "Lynx", "Panda", "Koala", "Dauphin", "Tortue", "Castor", "Cigogne", "Colibri", "Abeille", "Mésange", "Chamois", "Bison", "Zèbre", "Gecko", "Pélican", "Tigre", "Loup", "Cygne", "Aigle", "Écureuil", "Hérisson", "Marmotte"];
  var QUALITES = ["agile", "brave", "habile", "rapide", "sage", "calme", "fidèle", "noble", "solide", "tenace", "aimable", "épique", "superbe", "magique", "céleste", "sincère", "antique", "lunaire", "solaire", "modeste"];
  var PROF = "Le professeur", PLACES = [];
  for (var iPlace = 1; iPlace <= LIM.joueurs; iPlace++) PLACES.push("e" + (iPlace < 10 ? "0" : "") + iPlace);

  // ---------- les règles de la base, à coller dans Firebase ----------
  function ecrireRegles() {
    var V = "root.child('villes/' + $v + '/v')", ANNEE = V + ".child('m').val() === 'annee'", NOM = "/^(" + ANIMAUX.join("|") + ") (" + QUALITES.join("|") + ")$/", MOT = "/^[A-Za-z0-9-]{1,40}$/", FERME = { ".validate": false };
    function haut(n) { return "newData" + new Array(n + 1).join(".parent()"); }
    // l'envoi porte la preuve de cette place : son heure vient d'être changée, ce que seule sa propre règle (s/k) autorise
    function preuve(n, place) { return haut(n) + ".child('s/k/' + " + place + " + '/t').val() === now && root.child('villes/' + $v + '/s/k/' + " + place + " + '/t').val() !== now"; }
    var texte = function (re) { return { ".validate": "newData.isString() && newData.val().matches(" + re + ")" }; };
    var minutes = function (plus) { return { ".validate": "newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= 0 && newData.val() <= 1440" + plus }; };
    // La base ne connaît que l'heure universelle. Paris a une ou deux heures d'avance selon la saison : la règle accepte les deux,
    // et la page, qui connaît la saison, applique l'heure exacte.
    function aHeure(avance) { var t = "(now + " + avance + ") % 86400000"; return "(" + t + " >= " + V + ".child('h/d').val() * 60000 && " + t + " < " + V + ".child('h/f').val() * 60000)"; }
    // la clé d'une carte : celle du coffre si le professeur l'a refaite, sinon celle que l'élève a déposée en s'inscrivant
    var COFFRE = "root.child('coffre/' + root.child('cle').val() + '/' + $v + '/c/' + $id)", CARTE = "(" + COFFRE + ".exists() ? " + COFFRE + ".val() : root.child('villes/' + $v + '/s/i/' + $id).val())", PLACE = "/^(prof|e0[1-9]|e[123][0-9]|e4[0-5])$/";
    return { rules: {
      parties: { $code: { ".read": true, ".write": true, ".validate": "$code.matches(/^[A-Z0-9]{6}$/)" } },
      "regles-ville-2": { ".read": true },
      cle: { ".write": "!data.exists()", ".validate": "newData.isString() && newData.val().matches(/^[0-9a-f]{64}$/)" },
      coffre: { $c: { ".read": "$c === root.child('cle').val()", ".write": "$c === root.child('cle').val()", $v: {
        ".validate": "$v.matches(/^[A-Z0-9]{6}$/) && newData.hasChildren(['n', 'nom', 'cree', 'c'])",
        n: texte("/^[A-Za-z0-9-]{1,10}$/"),
        nom: { ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 20" },
        cree: { ".validate": "newData.isNumber()" },
        c: { $id: { ".validate": "$id.matches(" + PLACE + ") && newData.isString() && newData.val().matches(/^[a-z0-9]{24}$/)" } },
        $autre: FERME
      } } },
      villes: { $v: {
        ".write": "(!data.exists() && $v.matches(/^[A-Z0-9]{6}$/) && root.child('cle').exists() && newData.child('s/cle').val() === root.child('cle').val())" +
          " || (!newData.exists() && (data.child('v/fin').val() === true || (data.child('v/m').val() !== 'annee' && data.child('v/cree').val() < now - " + LIM.duree + ") || data.child('v/cree').val() < now - " + LIM.annee + "))",
        ".validate": "newData.hasChildren(['v', 's'])",
        v: {
          ".read": true,
          ".validate": "newData.hasChildren(['n', 'm', 'cree', 'vu']) && (newData.child('m').val() !== 'annee' || newData.hasChildren(['h', 'c']))",
          n: texte("/^[A-Za-z0-9-]{1,10}$/"),
          m: texte("/^(classe|annee|collegues)$/"),
          h: { ".write": preuve(2, "'prof'"), ".validate": "newData.hasChildren(['d', 'f'])", d: minutes(""), f: minutes(" && newData.val() > newData.parent().child('d').val()"), $autre: FERME },
          c: { $id: { ".write": preuve(3, "'prof'"), ".validate": "$id.matches(" + PLACE + ") && $id !== 'prof' && newData.isString() && newData.val().matches(" + NOM + ")" } },
          ins: { ".write": preuve(2, "'prof'"), ".validate": "newData.val() === true" },
          pris: { $id: { ".write": "(" + preuve(3, "'prof'") + ") || (newData.exists() && " + haut(3) + ".child('s/i').child($id).exists())", ".validate": "newData.val() === true && $id !== 'prof' && $id.matches(" + PLACE + ")" } },
          cree: { ".validate": "newData.val() === now" },
          vu: { ".write": preuve(2, "'prof'"), ".validate": "newData.val() === now" },
          verrou: { ".write": preuve(2, "'prof'"), ".validate": "newData.val() === true" },
          fin: { ".write": preuve(2, "'prof'"), ".validate": "newData.val() === true" },
          non: { $id: { ".write": preuve(3, "'prof'"), ".validate": "newData.val() === true && $id !== 'prof'" } },
          j: { $id: {
            ".write": "(" + preuve(3, "$id") + ") || (!newData.exists() && " + preuve(3, "'prof'") + ")",
            ".validate": "newData.hasChildren(['p', 'v', 's'])",
            p: { ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 16 && (" + haut(3) + ".child('m').val() === 'collegues'" +
              " || ($id === 'prof' && newData.val() === '" + PROF + "') || (" + haut(3) + ".child('m').val() === 'classe' && newData.val().matches(" + NOM + "))" +
              " || (" + haut(3) + ".child('m').val() === 'annee' && newData.val() === " + haut(3) + ".child('c').child($id).val()))" },
            a: { $k: { ".validate": "$k.matches(/^(" + CLES_PERSO.join("|") + ")$/) && newData.isString() && newData.val().matches(/^[#A-Za-z0-9-]{0,20}$/)" } },
            x: texte("/^[0-9]{1,3}([.][0-9]{1,2})? [0-9]{1,3}([.][0-9]{1,2})? [0-3]$/"),
            b: texte(MOT),
            r: texte("/^[0-3]:[0-9]{1,9}$/"),
            v: { ".validate": "newData.val() === now" },
            s: texte("/^[a-z0-9]{8}$/"),
            $autre: FERME
          } },
          g: { $ch: { ".validate": "$ch.matches(" + MOT + ")", $id: {
            ".write": "newData.exists() && " + preuve(4, "$id") + " && " + haut(4) + ".child('s/k/' + $id + '/g').val() === now",
            ".validate": "newData.isNumber() && newData.val() % 1 === 0 && newData.val() <= 99 && ((!data.exists() && newData.val() >= 1 && newData.val() <= 3) || (newData.val() > data.val() && newData.val() <= data.val() + 3))"
          } } },
          al: { $ch: {
            ".write": "newData.exists() && " + preuve(3, "newData.val()") + " && (newData.val() === 'prof' || " + haut(2) + ".child('m').val() !== 'classe')",
            ".validate": "newData.isString() && " + haut(2) + ".child('g').child($ch).exists()"
          } },
          $autre: FERME
        },
        s: {
          cle: { ".validate": "newData.val() === root.child('cle').val()" },
          // s'inscrire : un nom libre, tant que les inscriptions sont ouvertes. Renvoyer la même clé est permis : la réponse a pu se perdre
          i: { $id: {
            ".write": "(!newData.exists() && " + preuve(3, "'prof'") + ") || (newData.exists() && (!data.exists() || data.val() === newData.val()) && " + ANNEE + " && " + V + ".child('ins').val() === true" +
              " && " + V + ".child('fin').val() !== true && " + V + ".child('verrou').val() !== true && " + V + ".child('cree').val() > now - " + LIM.annee +
              " && " + V + ".child('c').child($id).exists() && !" + V + ".child('non').child($id).exists() && !" + COFFRE + ".exists())",
            ".validate": "newData.isString() && newData.val().matches(/^[a-z0-9]{6}0{18}$/) && " + haut(3) + ".child('v/pris').child($id).val() === true"
          } },
          k: { $id: {
            ".write": "newData.child('t').val() === now && newData.child('m').val() !== data.child('m').val() && newData.child('m').val().beginsWith(newData.child('c').val())" +
              " && " + V + ".child('fin').val() !== true && !" + V + ".child('non').child($id).exists()" +
              // une ville ouverte toute l'année : la clé de la carte, aux heures d'ouverture, sauf pause
              " && ((" + ANNEE + " && " + V + ".child('cree').val() > now - " + LIM.annee + " && newData.child('c').val() === " + CARTE + " && (!data.exists() || now - data.child('t').val() >= 100)" +
              " && ($id === 'prof' || (" + V + ".child('verrou').val() !== true && (" + aHeure(3600000) + " || " + aHeure(7200000) + "))))" +
              // une séance : elle dure douze heures au plus, et s'arrête sans le professeur
              " || (!(" + ANNEE + ") && " + V + ".child('cree').val() > now - " + LIM.duree +
              " && ($id === 'prof' || " + V + ".child('m').val() !== 'classe' || " + V + ".child('vu').val() > now - " + LIM.sansProf + ")" +
              " && ((newData.child('c').val() === data.child('c').val() && now - data.child('t').val() >= 100)" +
              " || ($id !== 'prof' && " + V + ".child('verrou').val() !== true && (!" + V + ".child('j').child($id).exists() || " + V + ".child('j').child($id).child('v').val() < now - " + LIM.oubli + ")))))",
            ".validate": "$id.matches(" + PLACE + ") && newData.hasChildren(['c', 'm', 't'])",
            c: texte("/^[a-z0-9]{24}$/"),
            m: texte("/^[a-z0-9]{32}$/"),
            t: { ".validate": "newData.isNumber()" },
            g: { ".validate": "newData.val() === now && (!data.exists() || now - data.val() >= 8000)" },
            $autre: FERME
          } },
          $autre: FERME
        },
        $autre: FERME
      } }
    } };
  }
  var CLE_SEANCES = "reviser-ville-base-v1";       // (appareil du professeur) les séances ouvertes, pour effacer celles qu'on a oubliées
  var CLES_PERSO = ["peau", "coiffure", "cheveux", "barbe", "tenue", "couleur", "chapeau", "objet", "compagnon"];
  var LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", HEURE = { ".sv": "timestamp" };

  function hoteValide(h) { return typeof h === "string" && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebasedatabase\.app|firebaseio\.com)$/.test(h); }
  function codeValide(c) { return typeof c === "string" && /^[A-Z0-9]{6}$/.test(c); }
  function idValide(s) { return typeof s === "string" && /^(prof|e0[1-9]|e[123][0-9]|e4[0-5])$/.test(s); }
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
  function auSort(l) { return l[Math.floor(Math.random() * l.length)]; }
  function pseudoConnu(s) { var m = /^(\S+) (\S+)$/.exec(String(s || "")); return !!m && ANIMAUX.indexOf(m[1]) >= 0 && QUALITES.indexOf(m[2]) >= 0; }
  function pseudoAuSort(sauf) { for (var i = 0, p; i < 60; i++) { p = auSort(ANIMAUX) + " " + auSort(QUALITES); if (!sauf || sauf.indexOf(p.toLowerCase()) < 0) return p; } return p; }

  // Les noms d'une classe : on ne reprend un animal que lorsque tous ont servi, pour que deux élèves ne se confondent pas. pris : ceux déjà donnés
  function nomsDeClasse(nb, pris) {
    var l = (pris || []).slice(), neufs = [];
    function usage(liste, rang, x) { return l.filter(function (n) { return n.split(" ")[rang] === x; }).length; }
    function moinsPris(liste, rang) { var u = liste.map(function (x) { return usage(liste, rang, x); }), min = Math.min.apply(null, u); return auSort(liste.filter(function (x, i) { return u[i] === min; })); }
    while (neufs.length < nb) {
      var n = moinsPris(ANIMAUX, 0) + " " + moinsPris(QUALITES, 1);
      if (l.indexOf(n) >= 0) n = pseudoAuSort(l.map(function (x) { return x.toLowerCase(); }));
      l.push(n); neufs.push(n);
    }
    return neufs;
  }
  // Un nom montré à toute une classe : s'il ne vient pas de la liste (un élève a bricolé son envoi) ou s'il est déjà pris, on en tire un autre
  function nomSur(p, pris) { p = String(p || ""); return pseudoConnu(p) && pris.indexOf(p) < 0 ? p : pseudoAuSort(pris.map(function (x) { return String(x).toLowerCase(); })); }

  // ---------- le nom de l'élève sur cet appareil ----------
  // Le même dans la ville, le jeu en direct et l'Arène. Avec une carte, il est fixé par le professeur ; sans carte, il est tiré au sort.
  var CLE_NOM = "reviser-nom-v1", CLE_CARTE = "reviser-carte-v1", CLE_INSCRIPTION = "reviser-inscription-v1";
  function garde(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function poserGarde(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // { code, carte (les 14 signes), nom, n, h } ou null
  function maCarte() { var x = garde(CLE_CARTE), c = x && lireCarte(x.carte); return c && pseudoConnu(x.nom) && mot(x.n) ? { code: c.code, carte: c.texte, nom: x.nom, n: x.n, h: horairesSurs(x.h) } : null; }
  function garderCarte(x) { poserGarde(CLE_CARTE, x); }
  function monNom() {
    var c = maCarte(), n = garde(CLE_NOM);
    if (c) return { nom: c.nom, fixe: true };
    if (!pseudoConnu(n)) poserGarde(CLE_NOM, n = pseudoAuSort());
    return { nom: n, fixe: false };
  }
  function garderNom(n) { if (pseudoConnu(n) && !maCarte()) poserGarde(CLE_NOM, n); }
  function autreNom(pris) { var n = pseudoAuSort([monNom().nom.toLowerCase()].concat((pris || []).map(function (x) { return String(x).toLowerCase(); }))); garderNom(n); return n; }

  // ---------- les cartes et les horaires d'une ville ouverte toute l'année ----------
  // Une carte tient en 14 signes : le code de la ville (6), le numéro (2 chiffres), la clé (6). « K4PX7M-07-9QTR6W »
  var BOURRE = "000000000000000000";
  function lireCarte(s) {
    s = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    var num = s.slice(6, 8).replace(/O/g, "0").replace(/[IL]/g, "1");
    if (!/^[A-Z0-9]{14}$/.test(s) || !/^\d\d$/.test(num) || !idValide("e" + num)) return null;
    return { code: s.slice(0, 6), place: "e" + num, cle: s.slice(8).toLowerCase() + BOURRE, texte: s.slice(0, 6) + num + s.slice(8) };
  }
  function ecrireCarte(s) { return s.slice(0, 6) + "-" + s.slice(6, 8) + "-" + s.slice(8); }
  function horairesSurs(h) { return h && typeof h === "object" && h.d % 1 === 0 && h.f % 1 === 0 && h.d >= 0 && h.f <= 1440 && h.d < h.f ? { d: h.d, f: h.f } : null; }
  // les minutes depuis minuit, à Paris, où que soit l'appareil
  function minutesParis(t) {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach(function (x) { p[x.type] = +x.value; });
      if (p.hour >= 0 && p.minute >= 0) return (p.hour % 24) * 60 + p.minute;
    } catch (e) {}
    var d = new Date(t); return d.getHours() * 60 + d.getMinutes();
  }
  function dansHoraires(h, t) { h = horairesSurs(h); if (!h) return true; var m = minutesParis(t === undefined ? Date.now() : t); return m >= h.d && m < h.f; }
  function heure(m) { return Math.floor(m / 60) + "\u00a0h" + (m % 60 ? "\u00a0" + ("0" + m % 60).slice(-2) : ""); }
  function direHoraires(h) { h = horairesSurs(h); return !h ? "" : h.d === 0 && h.f === 1440 ? "jour et nuit" : "de " + heure(h.d) + " à " + (h.f === 1440 ? "minuit" : heure(h.f)); }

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

  // tous les envois sont des POST « simples » : pas de demande préalable du navigateur, et ils partent même quand la page se ferme
  function envoyer(url, methode, valeur, enPartant) {
    return fetch(url + ".json?x-http-method-override=" + methode + (methode === "DELETE" ? "" : "&print=silent"), {
      method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(valeur === undefined ? null : valeur), cache: "no-store", credentials: "omit", keepalive: !!enPartant
    }).then(function (r) { if (!r.ok) { var e = new Error("base " + r.status); e.statut = r.status; throw e; } });
  }
  function lireBase(url) {
    return fetch(url + ".json", { cache: "no-store", credentials: "omit" }).then(function (r) { if (!r.ok) { var e = new Error("base " + r.status); e.statut = r.status; throw e; } return r.json(); });
  }
  function villeDe(h, c) { return "https://" + h + "/villes/" + c; }
  function hasardCode(n) { return hasard(n, "abcdefghijklmnopqrstuvwxyz0123456789"); }
  function attendre(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  // la preuve que c'est bien cette place qui écrit
  function prouver(m, id, secret) { m["s/k/" + id + "/m"] = secret + hasardCode(8); m["s/k/" + id + "/t"] = HEURE; return m; }
  function seul(k, v) { var m = {}; m[k] = v; return m; }

  // ---------- les séances ouvertes depuis cet appareil : pour effacer celles qu'on a oubliées ----------
  // c code, h base, k secret du professeur, m mode, p son nom, o ouverture, t dernier signe (0 : fermée sans réseau, reste à effacer)
  function seances() { try { var l = JSON.parse(localStorage.getItem(CLE_SEANCES) || "[]"); return Array.isArray(l) ? l.filter(function (x) { return x && codeValide(x.c) && hoteValide(x.h); }) : []; } catch (e) { return []; } }
  function garderSeances(l) { try { if (l.length) localStorage.setItem(CLE_SEANCES, JSON.stringify(l)); else localStorage.removeItem(CLE_SEANCES); } catch (e) {} }
  function noter(x) { garderSeances(seances().filter(function (y) { return y.c !== x.c; }).concat([x])); }
  function signaler(c, t) { garderSeances(seances().map(function (x) { if (x.c === c) x.t = t; return x; })); }
  function oublier(c) { garderSeances(seances().filter(function (x) { return x.c !== c; })); }
  // la séance de cet appareil encore vivante : pour y revenir après avoir fermé l'onglet
  function enCours(h) {
    var x = seances().filter(function (y) { return y.h === h && y.k && y.t && Date.now() - y.o < LIM.duree && Date.now() - y.t < LIM.sansProf; }).pop();
    return x ? { code: x.c, jeton: "prof." + x.k + "." + encodeURIComponent(x.p || PROF) } : null;
  }
  function effacer(x) {
    if (!x.k) return envoyer("https://" + x.h + "/parties/" + x.c, "DELETE").then(function () { oublier(x.c); });      // une séance de la première version
    var url = villeDe(x.h, x.c), vieille = Date.now() - x.o > LIM.duree;
    return (vieille ? Promise.resolve() : envoyer(url, "PATCH", prouver({ "v/fin": true }, "prof", x.k))).then(function () { return envoyer(url, "DELETE"); }).then(function () { oublier(x.c); });
  }
  // sauf : la séance de cet onglet, qu'on est peut-être en train de retrouver
  function nettoyer(sauf) {
    seances().forEach(function (x) {
      if (x.c === sauf) return;
      var age = Date.now() - (x.o || x.t);
      if (!x.t || age > LIM.duree || (x.m === "classe" && Date.now() - x.t > LIM.sansProf + 300000)) effacer(x).catch(function (e) { if (e.statut && age > LIM.duree * 2) oublier(x.c); });
    });
  }

  // On quitte la page : ma fiche s'efface tout de suite (et revient si la page revient). C'est à part de la connexion, parce que le
  // navigateur coupe d'abord le flux, et n'annonce le départ qu'ensuite.
  var trace = null;                  // { base, id, secret } : la fiche que j'ai dans une base
  window.addEventListener("pagehide", function () { if (trace) envoyer(trace.base, "PATCH", prouver(seul("v/j/" + trace.id, null), trace.id, trace.secret), true).catch(function () {}); });

  // ---------- les étoiles gagnées, jusqu'à ce que la base les ait comptées ----------
  // Une étape réussie pendant une coupure n'est pas perdue : elle attend ici, même si la page est rechargée. « vise » est le total que
  // l'envoi doit laisser dans la base : si on l'y retrouve après une coupure, le gain était bien arrivé, et ne compte pas deux fois.
  var CLE_GAINS = "reviser-ville-gains-v1", gains = null, active = null;
  function lireGains(code) {
    if (!gains) { try { gains = JSON.parse(sessionStorage.getItem(CLE_GAINS) || "null"); } catch (e) {} }
    if (!gains || gains.code !== code || !Array.isArray(gains.file)) gains = { code: code, file: [], dernier: 0 };
    return gains;
  }
  function garderGains() { try { if (gains && gains.file.length) sessionStorage.setItem(CLE_GAINS, JSON.stringify(gains)); else sessionStorage.removeItem(CLE_GAINS); } catch (e) {} }
  function gagner(code, chapitre, etoiles) {
    if (!codeValide(code) || !mot(chapitre) || [1, 2, 3].indexOf(etoiles) < 0) return;
    lireGains(code).file.push({ c: chapitre, e: etoiles }); garderGains();
    if (active) active();
  }

  // ---------- la clé du professeur, et l'examen de la base ----------
  function empreinte(phrase) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode("reviser-ville:" + String(phrase).trim())).then(function (b) {
      return [].map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }
  // Essaie pour de bon ce qui doit marcher et ce qui doit être refusé. Rend "ok", "regles", "ouverte", "cle" ou "reseau".
  function verifier(hote, cle) {
    var racine = "https://" + hote, c = hasard(6, LETTRES), url = villeDe(hote, c), k = hasardCode(24), ouvert = false;
    function passe(p) { return p.then(function () { return true; }, function (e) { if (!e.statut) throw e; return false; }); }
    function seance(c1) { return { v: { n: "essai", m: "classe", cree: HEURE, vu: HEURE }, s: { cle: c1, k: { prof: { c: k, m: k + hasardCode(8), t: 1 } } } }; }
    function ranger() { return ouvert ? passe(envoyer(url, "PATCH", prouver({ "v/fin": true }, "prof", k))).then(function () { return passe(envoyer(url, "DELETE")); }) : Promise.resolve(); }
    function dit(x) { return ranger().then(function () { return x; }); }
    return fetch(racine + "/regles-ville-2.json", { cache: "no-store", credentials: "omit" }).then(function (r) {
      if (!r.ok) return "regles";
      return passe(envoyer(racine + "/cle", "PUT", cle)).then(function () { return passe(envoyer(url, "PUT", seance(new Array(65).join("0")))); }).then(function (entre) {
        if (entre) { ouvert = true; return dit("ouverte"); }
        return passe(envoyer(url, "PUT", seance(cle))).then(function (ok) {
          if (!ok) return "cle";
          ouvert = true;
          return passe(envoyer(url, "PATCH", { "v/j/e01": { p: PROF, v: HEURE, s: "essai000" } })).then(function (force) {
            if (force) return dit("ouverte");
            // le coffre ne s'ouvre qu'avec la clé
            return Promise.all([passe(lireBase(racine + "/coffre/" + new Array(65).join("0"))), passe(lireBase(racine + "/coffre/" + cle))]).then(function (x) { return dit(x[0] ? "ouverte" : x[1] ? "ok" : "regles"); });
          });
        });
      });
    }).catch(function () { return "reseau"; });
  }

  // ---------- les villes ouvertes toute l'année : le professeur les crée et les règle avec sa clé, depuis n'importe quel appareil ----------
  // cle : l'empreinte de la clé. Une ville : { code, n classe, nom, h horaires, pause, ins (inscriptions ouvertes), prof (son secret), allumes, finie,
  // eleves [{ place, num, nom, pris, arret, carte (seulement si le professeur l'a refaite) }] }
  function resumer(code, x, v) {
    var c = x.c || {}, noms = (v && v.c) || {}, non = (v && v.non) || {}, pris = (v && v.pris) || {};
    return { code: code, n: mot(x.n) || "", nom: texte(x.nom, 20) || code, cree: +x.cree || 0, h: horairesSurs(v && v.h), pause: !!v && v.verrou === true, ins: !!v && v.ins === true, prof: c.prof || "",
      allumes: cles(v && v.al).length, presents: cles(v && v.j).filter(function (id) { var j = v.j[id]; return id !== "prof" && idValide(id) && j && Date.now() - j.v < LIM.absent; }).length,
      finie: !v || v.fin === true || Date.now() - x.cree > LIM.annee,
      eleves: PLACES.filter(function (id) { return pseudoConnu(noms[id]); }).map(function (id) {
        return { place: id, num: +id.slice(1), nom: noms[id], pris: pris[id] === true, carte: typeof c[id] === "string" ? code + id.slice(1) + c[id].slice(0, 6).toUpperCase() : null, arret: non[id] === true };
      }) };
  }
  function lesVilles(hote, cle) {
    return lireBase("https://" + hote + "/coffre/" + cle).then(function (o) {
      return Promise.all(cles(o).filter(codeValide).map(function (code) { return lireBase(villeDe(hote, code) + "/v").then(function (v) { return resumer(code, o[code], v); }); }));
    }).then(function (l) { return l.sort(function (x, y) { return x.cree - y.cree; }); });
  }
  function cleDeCarte() { return hasard(6, LETTRES).toLowerCase() + BOURRE; }
  // x : { n classe, nom, nb élèves, h horaires }
  function creerVille(hote, cle, x) {
    var code = hasard(6, LETTRES), kprof = hasardCode(24), noms = {}, nb = Math.max(1, Math.min(LIM.joueurs, x.nb)), tires = nomsDeClasse(nb), m = {};
    PLACES.slice(0, nb).forEach(function (id, i) { noms[id] = tires[i]; });
    m["coffre/" + cle + "/" + code] = { n: x.n, nom: texte(x.nom, 20) || x.n, cree: HEURE, c: { prof: kprof } };
    m["villes/" + code] = { v: { n: x.n, m: "annee", cree: HEURE, vu: HEURE, h: { d: x.h.d, f: x.h.f }, c: noms, ins: true }, s: { cle: cle, k: { prof: { c: kprof, m: kprof + hasardCode(8), t: 1 } } } };
    return envoyer("https://" + hote + "/", "PATCH", m).then(function () { return code; });
  }
  // deux envois trop rapprochés (le professeur est aussi dans la ville) : la base refuse le second, on recommence une fois
  function reglerVille(hote, ville, change) {
    function va() { return envoyer(villeDe(hote, ville.code), "PATCH", prouver(copieDe(change), "prof", ville.prof)); }
    return va().catch(function (e) { if (e.statut !== 401) throw e; return attendre(400).then(va); });
  }
  function copieDe(o) { return JSON.parse(JSON.stringify(o)); }
  function horairesVille(hote, ville, h) { return reglerVille(hote, ville, { "v/h": { d: h.d, f: h.f } }); }
  function pauseVille(hote, ville, oui) { return reglerVille(hote, ville, { "v/verrou": oui ? true : null }); }
  function pauseCarte(hote, ville, place, oui) { var m = seul("v/non/" + place, oui ? true : null); if (oui) m["v/j/" + place] = null; return reglerVille(hote, ville, m); }
  function inscriptions(hote, ville, oui) { return reglerVille(hote, ville, { "v/ins": oui ? true : null }); }
  // ce qui touche au coffre et à la ville d'un seul envoi
  function reglerCarte(hote, cle, ville, place, secret, change) {
    var V = "villes/" + ville.code + "/";
    function va() {
      var m = seul("coffre/" + cle + "/" + ville.code + "/c/" + place, secret), x = prouver(copieDe(change), "prof", ville.prof);
      cles(x).forEach(function (k) { m[V + k] = x[k]; });
      return envoyer("https://" + hote + "/", "PATCH", m);
    }
    return va().catch(function (e) { if (e.statut !== 401) throw e; return attendre(400).then(va); });
  }
  // un appareil perdu, une carte prêtée : même nom, nouvelle clé ; l'ancienne ne marche plus
  function carteNeuve(hote, cle, ville, place) { return reglerCarte(hote, cle, ville, place, cleDeCarte(), seul("v/pris/" + place, true)); }
  // le nom redevient libre : le prochain élève qui s'inscrit pourra le recevoir
  function libererNom(hote, cle, ville, place) {
    var m = {}; ["v/pris/", "v/j/", "v/non/", "s/i/"].forEach(function (k) { m[k + place] = null; });
    return reglerCarte(hote, cle, ville, place, null, m);
  }
  function ajouterEleve(hote, ville) {
    var libre = PLACES.filter(function (id) { return !ville.eleves.some(function (e) { return e.place === id; }); })[0];
    if (!libre) return Promise.reject(new Error("complet"));
    return reglerVille(hote, ville, seul("v/c/" + libre, nomsDeClasse(1, ville.eleves.map(function (e) { return e.nom; }))[0])).then(function () { return libre; });
  }
  // tout le monde sort, puis la ville et ses cartes s'effacent
  function fermerVille(hote, cle, ville) {
    return reglerVille(hote, ville, { "v/fin": true }).catch(function (e) { if (!e.statut) throw e; }).then(function () { return attendre(LIM.souffle); }).then(function () {
      var m = {}; m["villes/" + ville.code] = null; m["coffre/" + cle + "/" + ville.code] = null;
      return envoyer("https://" + hote + "/", "PATCH", m);
    });
  }
  // ce que voit l'élève qui scanne le QR code de sa classe. Rend null si ce n'est pas (ou plus) une ville ouverte toute l'année
  function voirClasse(hote, code) {
    return lireBase(villeDe(hote, code) + "/v").then(function (v) {
      if (!v || v.m !== "annee" || v.fin === true || !mot(v.n)) return null;
      var pris = v.pris || {}, non = v.non || {};
      return { code: code, n: v.n, h: horairesSurs(v.h), pause: v.verrou === true, ins: v.ins === true, libres: PLACES.filter(function (id) { return pseudoConnu((v.c || {})[id]) && pris[id] !== true && !a(non, id); }) };
    });
  }
  // S'inscrire : prendre un nom libre au hasard et y déposer une clé. La demande est notée avant de partir : si la réponse se perd en route,
  // la suivante reprend la même place au lieu d'en prendre une seconde. Rend la carte (comme voirCarte).
  function inscrire(hote, code) {
    var essais = 0, avant = garde(CLE_INSCRIPTION);
    function demander(x) {
      poserGarde(CLE_INSCRIPTION, x);
      var m = {}; m["s/i/" + x.place] = x.cle + BOURRE; m["v/pris/" + x.place] = true;
      return envoyer(villeDe(hote, code), "PATCH", m).then(function () { return voirCarte(hote, code + x.place.slice(1) + x.cle); })
        .then(function (c) { poserGarde(CLE_INSCRIPTION, null); if (!c) throw new Error("introuvable"); return c; }, function (e) { if (!e.statut) throw e; poserGarde(CLE_INSCRIPTION, null); return choisir(); });
    }
    function choisir() {
      return voirClasse(hote, code).then(function (v) {
        var non = !v ? "introuvable" : v.pause ? "pause" : !v.ins ? "inscriptions" : !v.libres.length ? "complet" : ++essais > 15 ? "reseau" : "";
        if (non) throw new Error(non);
        return demander({ code: code, place: auSort(v.libres), cle: hasard(6, LETTRES).toLowerCase() });
      });
    }
    return avant && avant.code === code && idValide(avant.place) && /^[a-z0-9]{6}$/.test(avant.cle) ? demander(avant) : choisir();
  }
  // ce que l'élève voit de sa carte avant d'entrer. Rend null si la ville n'existe plus
  function voirCarte(hote, carte) {
    var c = lireCarte(carte), v = c && villeDe(hote, c.code) + "/v/";
    if (!c) return Promise.resolve(null);
    return Promise.all(["n", "c/" + c.place, "h", "verrou", "non/" + c.place, "m", "fin"].map(function (k) { return lireBase(v + k); })).then(function (x) {
      return x[5] === "annee" && x[6] !== true && mot(x[0]) && pseudoConnu(x[1]) ? { carte: c.texte, code: c.code, n: x[0], nom: x[1], h: horairesSurs(x[2]), pause: x[3] === true, arret: x[4] === true } : null;
    });
  }

  // ---------- la connexion ----------
  function ouvrir(hote) {
    var ws = { readyState: 0, onopen: null, onmessage: null, onclose: null, send: recevoir, close: function () { finir(false); } };
    var code = null, base = "", source = null, arbre, premier = false, dedans = false, entree = null;
    var secret = "", essayees = [], prise = null, gainEnVol = null, minuterieGain = null, derniereReaction = 0;
    var moi = null, connexion = hasard(8, "abcdefghijklmnopqrstuvwxyz0123456789"), fiche = null, decalage = 0, refaite = 0;
    var connus = {}, chapitres = {}, verrou = false, estProf = false;
    var attente = {}, minuterie = null, enVol = null, dernierEnvoi = 0, numero = 0;
    var signe = Date.now(), pouls = Date.now(), horloge = null, delai = null;

    setTimeout(function () { if (ws.readyState !== 0) return; ws.readyState = 1; if (ws.onopen) ws.onopen(); }, 0);
    function dire(m) { if (ws.readyState === 1 && ws.onmessage) ws.onmessage({ data: JSON.stringify(m) }); }
    function finir(prevenir) {
      if (ws.readyState === 3) return;
      ws.readyState = 3; dedans = false;
      clearInterval(horloge); clearTimeout(delai); clearTimeout(minuterie); clearTimeout(minuterieGain); clearTimeout(prise);
      if (active === donner) active = null;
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
      if (a(attente, "v/j/" + moi)) { attente["v/j/" + moi] = copie(fiche); planifier(vite); }        // la fiche entière attend déjà : la base refuse un chemin et son parent
      else noterEnvoi("v/j/" + moi + "/" + k, v, vite);
    }
    function poserFiche() {
      Object.keys(attente).forEach(function (k) { if (k.indexOf("v/j/" + moi + "/") === 0) delete attente[k]; });
      trace = { base: base, id: moi, secret: secret };
      attente["s/k/" + moi + "/c"] = secret;
      if (estProf) attente["v/vu"] = HEURE;
      noterEnvoi("v/j/" + moi, copie(fiche), true);
    }
    function sorti(m) { trace = null; dire(m); finir(false); }
    function copie(o) { return JSON.parse(JSON.stringify(o)); }
    function rythme() { return 260 + 18 * cles(connus).length; }       // plus on est nombreux, plus les pas partent groupés : l'offre gratuite compte ce qui est reçu
    function planifier(vite) {
      if (enVol || ws.readyState !== 1) return;
      if (minuterie) { if (!vite) return; clearTimeout(minuterie); }
      minuterie = setTimeout(vider, Math.max(0, dernierEnvoi + (vite ? LIM.souffle : rythme()) - Date.now()));
    }
    function vider() {
      minuterie = null;
      var m = attente;
      if (enVol || ws.readyState !== 1 || !Object.keys(m).length) return;
      attente = {};
      enVol = envoyer(base, "PATCH", prouver(m, moi, secret)).then(function () {
        enVol = null; dernierEnvoi = Date.now();
        if (gainEnVol && a(m, "s/k/" + moi + "/g")) { gains.file.shift(); gains.dernier = Date.now(); garderGains(); gainEnVol = null; donner(); }
        if (Object.keys(attente).length) planifier();
      }, function (e) {
        enVol = null; dernierEnvoi = Date.now();
        // la place vient d'être prise par quelqu'un d'autre, ou la porte est fermée : on en essaie une autre
        if (e.statut === 401 && !dedans && ws.readyState === 1) { attente = {}; trace = null; prise = setTimeout(prendre, LIM.souffle + Math.random() * 350); }
        else couper();
      });
    }
    // les étoiles en attente partent une par une
    function donner() {
      if (!dedans || gainEnVol) return;
      clearTimeout(minuterieGain);
      var g = lireGains(code), x = g.file[0];
      if (!x) return;
      var reste = g.dernier + LIM.gain - Date.now();
      if (reste > 0) { minuterieGain = setTimeout(donner, reste); return; }
      var deja = arbre.g && a(arbre.g, x.c) && arbre.g[x.c] && a(arbre.g[x.c], moi) && typeof arbre.g[x.c][moi] === "number" ? arbre.g[x.c][moi] : 0;
      if ((x.id === connexionDe() && deja >= x.vise) || deja >= 99) { g.file.shift(); g.dernier = Date.now(); garderGains(); donner(); return; }
      x.id = connexionDe(); x.vise = Math.min(99, deja + x.e); garderGains();
      gainEnVol = x; attente["s/k/" + moi + "/g"] = HEURE;
      noterEnvoi("v/g/" + x.c + "/" + moi, x.vise, true);
    }
    function connexionDe() { return moi + secret; }

    // ----- lire -----
    function ecouter() {
      signe = Date.now();
      delai = setTimeout(function () { if (!dedans) couper(); }, LIM.attente);
      try { source = new EventSource(base + "/v.json"); } catch (e) { couper(); return; }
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
      if (Date.now() - pouls >= LIM.pouls - 500) { pouls = Date.now(); noterFiche("v", HEURE, true); if (estProf) { noterEnvoi("v/vu", HEURE, true); signaler(code, Date.now()); } }
      comparer();
      donner();
      if (estProf && dedans) cles(arbre && arbre.j).forEach(function (id) { var v = arbre.j[id] && arbre.j[id].v; if (id !== moi && idValide(id) && !(typeof v === "number" && maintenant() - v < LIM.oubli)) noterEnvoi("v/j/" + id, null); });
    }
    // page mise de côté par le navigateur (retour en arrière) : on lâche la connexion, on la reprend si la page revient
    function surDepart() { dedans = false; if (source) source.close(); clearInterval(horloge); }
    function surRetour(e) { if (e.persisted) couper(); }

    // ----- entrer -----
    function maintenant() { return Date.now() + decalage; }
    function present(j) { return !!j && typeof j === "object" && typeof j.p === "string" && typeof j.v === "number" && maintenant() - j.v < LIM.absent; }
    function presents() { return cles(arbre && arbre.j).filter(function (id) { return id !== moi && idValide(id) && present(arbre.j[id]); }).slice(0, LIM.joueurs + 15); }
    function ouverte() { return !!arbre && typeof arbre === "object" && !!mot(arbre.n) && arbre.fin !== true; }
    function classe() { return !!arbre && (arbre.m === "classe" || arbre.m === "annee"); }
    function annee() { return !!arbre && arbre.m === "annee"; }
    function sansProf() { return !!arbre && arbre.m === "classe" && !estProf && !(typeof arbre.vu === "number" && maintenant() - arbre.vu < LIM.sansProf); }
    function refuser(c) { dire({ t: "refus", code: c, h: annee() ? horairesSurs(arbre.h) : null }); }
    // une ville ouverte toute l'année : pourquoi on n'y entre pas (ou plus) maintenant
    function porte() { return !annee() || estProf || entree && entree.place === "prof" ? "" : arbre.verrou === true ? "pause" : dansHoraires(arbre.h, maintenant()) ? "" : "horaires"; }
    function pseudoLibre(voulu) {
      if (annee()) return estProf ? PROF : texte(arbre.c && arbre.c[moi], 16);
      var pris = presents().map(function (id) { return texte(arbre.j[id].p, 16).toLowerCase(); }), p = voulu, k = 2;
      if (classe()) return estProf ? PROF : pseudoConnu(p) && pris.indexOf(p.toLowerCase()) < 0 ? p : pseudoAuSort(pris);
      while (pris.indexOf(p.toLowerCase()) >= 0) p = voulu.slice(0, 13) + " " + k++;
      return p;
    }
    // le premier état de la base est arrivé : la séance existe-t-elle, peut-on y entrer ?
    function seance() {
      if (!ouverte() || (typeof arbre.cree === "number" && Date.now() - arbre.cree > (annee() ? LIM.annee : LIM.duree) + 3600000)) { refuser("introuvable"); return; }
      // l'heure de la base, au plus près : la plus récente qu'on y lise (la bonne arrive avec ma fiche)
      decalage = cles(arbre.j).reduce(function (h, id) { var v = arbre.j[id] && arbre.j[id].v; return typeof v === "number" && v > h ? v : h; }, Math.max(+arbre.cree || 0, +arbre.vu || 0)) - Date.now();
      // le jeton d'un joueur qui revient : sa place, son secret et son pseudo
      var j = /^([a-z0-9]{3,4})\.([a-z0-9]{24})\.(.*)$/.exec(entree.jeton || "");
      if (j && idValide(j[1])) {
        entree.place = j[1]; secret = j[2]; entree.retour = true;
        if (a(arbre.non, entree.place)) { dire({ t: "ecarte" }); return; }
        try { entree.pseudo = decodeURIComponent(j[3]); } catch (e) {}
      } else if (!entree.place) secret = hasardCode(24);
      if (annee()) {
        if (!entree.place) { refuser("carte-demandee"); return; }
        if (entree.place !== "prof" && !a(arbre.c, entree.place)) { refuser("carte"); return; }
        if (a(arbre.non, entree.place)) { dire({ t: "ecarte" }); return; }
        if (porte()) { refuser(porte()); return; }
      } else if (entree.carte) { refuser("carte"); return; }
      entree.pseudo = texte(entree.pseudo, 16);
      if (!entree.pseudo && !entree.place && !classe()) { refuser("pseudo"); return; }
      if (!entree.place) {
        if (arbre.verrou === true) { refuser("verrou"); return; }
        if (presents().filter(function (id) { return id !== "prof"; }).length >= LIM.joueurs) { refuser("complet"); return; }
      }
      prendre();
    }
    // Prendre une place : la mienne si je reviens, sinon une place libre au hasard. Si la base refuse (trente élèves scannent en même
    // temps), on en essaie une autre.
    function prendre() {
      if (ws.readyState !== 1 || dedans) return;
      if (!ouverte()) { refuser("introuvable"); return; }
      var place = entree.place;
      if (place && essayees.indexOf(place) >= 0) {
        if (a(arbre.non, place)) { dire({ t: "ecarte" }); return; }
        if (annee()) {
          // la même place, encore deux fois : l'envoi a pu suivre un autre de trop près. Sinon, c'est que la clé de la carte a changé
          if (porte()) { refuser(porte()); return; }
          if (essayees.length > 2) { refuser(place === "prof" ? "introuvable" : "carte"); return; }
        } else {
          if (place === "prof") { refuser("introuvable"); return; }
          if (arbre.verrou === true) { refuser("verrou"); return; }
          place = entree.place = null;
        }
      }
      if (!place) {
        if (arbre.verrou === true) { refuser("verrou"); return; }
        var libres = PLACES.filter(function (id) {
          var f = a(arbre.j, id) ? arbre.j[id] : null;
          return essayees.indexOf(id) < 0 && !a(arbre.non, id) && !(f && typeof f.v === "number" && maintenant() - f.v < LIM.oubli);
        });
        if (essayees.length > 11) { refuser("introuvable"); return; }                // douze refus : la ville ne prend plus personne (le professeur est parti)
        if (!libres.length) { refuser("complet"); return; }
        place = auSort(libres);
      }
      essayees.push(place); moi = place; estProf = moi === "prof";
      var avant = entree.retour && a(arbre.j, moi) ? arbre.j[moi] : null;
      fiche = { p: pseudoLibre(entree.pseudo || PROF) || "Anonyme", a: apparence(entree.perso), v: HEURE, s: connexion };
      // après une coupure, je suis encore là où j'étais
      if (avant) ["x", "b"].forEach(function (k) { if (typeof avant[k] === "string") fiche[k] = avant[k]; });
      poserFiche();
    }
    // ma fiche est revenue par le flux : je suis dans la ville, et je connais l'heure de la base
    function confirmer() {
      var f = arbre && arbre.j && arbre.j[moi];
      if (!f || f.s !== connexion || typeof f.v !== "number") return;
      decalage = f.v - Date.now(); pouls = Date.now(); clearTimeout(delai); dedans = true; active = donner;
      verrou = arbre.verrou === true;
      connus = {}; presents().forEach(function (id) { connus[id] = lireJoueur(id); });
      chapitres = lireChapitres();
      // deux personnes entrées au même instant avec le même pseudo : la seconde arrivée dans la base change le sien
      var libre = pseudoLibre(fiche.p); if (libre !== fiche.p) noterFiche("p", libre, true);
      dire({ t: "entre", code: code, n: arbre.n, id: moi, m: classe() ? "classe" : "collegues", annee: annee(), h: annee() ? horairesSurs(arbre.h) : null, jeton: moi + "." + secret + "." + encodeURIComponent(fiche.p), pseudo: fiche.p, prof: estProf, verrou: verrou,
        joueurs: cles(connus).map(function (id) { return montrer(id); }), ville: { objectif: objectif(), chapitres: copie(chapitres) } });
      cles(chapitres).forEach(function (c) { rallumer(c, chapitres[c], objectif()); });
      donner();
    }

    // ----- ce qui a changé devient des messages -----
    // tout ce qui vient de la base est vérifié et borné, comme le ferait le serveur
    function lireJoueur(id) {
      var j = arbre.j[id], p = /^(\d{1,3}(?:\.\d{1,2})?) (\d{1,3}(?:\.\d{1,2})?) ([0-3])$/.exec(typeof j.x === "string" ? j.x : ""), ap = apparence(j.a);
      return { p: texte(j.p, 16) || "Anonyme", a: ap, cleA: JSON.stringify(ap), x: p ? p[0] : "", pos: p && +p[1] <= 400 && +p[2] <= 400 ? [+p[1], +p[2], +p[3]] : null, b: mot(j.b), r: /^[0-3]:\d{1,9}$/.test(j.r) ? j.r : "" };
    }
    function montrer(id) { var j = connus[id]; return { id: id, pseudo: j.p, perso: j.a, x: j.pos ? j.pos[0] : null, y: j.pos ? j.pos[1] : null, d: j.pos ? j.pos[2] : 0, b: j.b, prof: id === "prof" }; }
    // comme le serveur : deux étoiles par joueur présent (hors professeur), entre 4 et 40
    // toute l'année, le but ne dépend pas de qui est là : deux étoiles par carte d'élève, entre 4 et 90
    function objectif() { if (annee()) return Math.min(90, Math.max(4, cles(arbre.c).length * 2)); var n = presents().filter(function (id) { return id !== "prof"; }).length + (estProf ? 0 : 1); return Math.min(40, Math.max(4, n * 2)); }
    function lireChapitres() {
      var r = {};
      cles(arbre.g).filter(mot).slice(0, 60).forEach(function (c) {
        var e = 0;
        cles(arbre.g[c]).forEach(function (id) { var v = arbre.g[c][id]; if (idValide(id) && typeof v === "number" && v > 0) e += Math.min(99, Math.floor(v)); });
        r[c] = { e: e, allume: !!arbre.al && a(arbre.al, c) && idValide(arbre.al[c]) };
      });
      return r;
    }
    // assez d'étoiles : le bâtiment se rallume pour de bon, même si d'autres arrivent ensuite. Pendant une séance de classe, seul l'appareil du
    // professeur le décide ; toute l'année, il n'est pas toujours là : l'appareil d'un élève le fait aussi
    function rallumer(c, x, o) { if (!x.allume && x.e >= o && (estProf || arbre.m !== "classe")) noterEnvoi("v/al/" + c, moi, true); }
    function comparer() {
      if (!dedans) return;
      if (!ouverte()) { oublier(code); sorti({ t: "fermee", raison: "professeur" }); return; }
      if (a(arbre.non, moi)) { sorti({ t: "ecarte" }); return; }
      if (sansProf()) { sorti({ t: "fermee", raison: "absent" }); return; }
      if (porte()) { sorti({ t: "fermee", raison: porte(), h: horairesSurs(arbre.h) }); return; }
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
        rallumer(c, x, o);
        dire({ t: "chapitre", c: c, e: x.e, allume: x.allume, premier: x.allume && !v.allume, objectif: o });
      });
    }

    // ----- les messages de la page, les mêmes que pour le serveur -----
    var ACTIONS = {
      ouvrir: function (m) {
        if (!mot(m.n) || !/^[0-9a-f]{64}$/.test(m.cle)) { refuser(mot(m.n) ? "base" : "message"); return; }
        var mode = m.m === "classe" ? "classe" : "collegues", t = Date.now();
        code = hasard(6, LETTRES); base = villeDe(hote, code); secret = hasardCode(24);
        entree = { pseudo: m.pseudo, perso: m.perso, place: "prof" };
        noter({ c: code, h: hote, k: secret, m: mode, p: texte(m.pseudo, 16), o: t, t: t });
        envoyer(base, "PUT", { v: { n: m.n, m: mode, cree: HEURE, vu: HEURE }, s: { cle: m.cle, k: { prof: { c: secret, m: secret + hasardCode(8), t: 1 } } } }).then(function () { if (ws.readyState === 1) ecouter(); },
          function (e) { oublier(code); if (e.statut) refuser("base"); else couper(); });
      },
      entrer: function (m) {
        code = String(m.code || "").toUpperCase();
        if (!codeValide(code)) { refuser("introuvable"); return; }
        base = villeDe(hote, code);
        entree = { pseudo: m.pseudo, perso: m.perso, jeton: typeof m.jeton === "string" ? m.jeton : "" };
        var c = m.carte ? lireCarte(m.carte) : null;
        if (m.carte && (!c || c.code !== code)) { refuser("carte"); return; }
        if (c) { entree.carte = true; entree.place = c.place; secret = c.cle; }
        ecouter();
      },
      partir: function () {
        if (!dedans) return;
        dedans = false; trace = null; attente = {}; clearTimeout(minuterie);
        var url = base, m = seul("v/j/" + moi, null), id = moi, k = secret;
        (enVol || Promise.resolve()).then(function () { return attendre(LIM.souffle); }).then(function () { return envoyer(url, "PATCH", prouver(m, id, k), true); }).catch(function () {});
      },
      fermer: function () {
        if (!dedans || !estProf || annee()) return;                    // une ville de l'année se ferme depuis l'Espace professeur
        var c = code;
        attente = {}; clearTimeout(minuterie);
        // la marque de fin d'abord : tout le monde sort, et la base ne laisse effacer qu'une séance terminée
        (enVol || Promise.resolve()).then(function () { return attendre(LIM.souffle); }).then(function () { return effacer(seances().filter(function (x) { return x.c === c; })[0] || { c: c, h: hote, k: secret, o: Date.now() }); })
          .catch(function () { signaler(c, 0); });                       // pas de réseau : la séance sera effacée à la prochaine visite
        sorti({ t: "fermee", raison: "professeur" });
      },
      verrou: function (m) { if (dedans && estProf) noterEnvoi("v/verrou", m.v === true ? true : null, true); },
      ecarter: function (m) {
        if (!dedans || !estProf || !idValide(m.id) || m.id === moi) return;
        attente["v/non/" + m.id] = true; noterEnvoi("v/j/" + m.id, null, true);
      },
      perso: function (m) { var ap = apparence(m.perso); if (dedans && JSON.stringify(ap) !== JSON.stringify(fiche.a)) noterFiche("a", ap, true); },
      pos: function (m) {
        if (!dedans || !(m.x >= 0 && m.x <= 400 && m.y >= 0 && m.y <= 400)) return;
        noterFiche("x", +(+m.x).toFixed(2) + " " + +(+m.y).toFixed(2) + " " + ([0, 1, 2, 3].indexOf(m.d) < 0 ? 0 : m.d));
      },
      dedans: function (m) { var b = mot(m.b); if (dedans && (fiche.b || null) !== b) noterFiche("b", b, true); },
      reaction: function (m) {
        if (!dedans || [0, 1, 2, 3].indexOf(m.k) < 0 || Date.now() - derniereReaction < 700) return;
        derniereReaction = Date.now(); noterFiche("r", m.k + ":" + (Date.now() % 1e8 + numero++), true);
      }
    };
    function recevoir(t) { var m; try { m = JSON.parse(t); } catch (e) { return; } if (ws.readyState === 1 && m && a(ACTIONS, m.t)) ACTIONS[m.t](m); }
    return ws;
  }

  window.VilleBase = { ouvrir: ouvrir, hoteValide: hoteValide, nettoyer: nettoyer, enCours: enCours, gagner: gagner, empreinte: empreinte, verifier: verifier,
    pseudo: pseudoAuSort, pseudoConnu: pseudoConnu, nomSur: nomSur, monNom: monNom, garderNom: garderNom, autreNom: autreNom, PROF: PROF,
    lireCarte: lireCarte, ecrireCarte: ecrireCarte, voirCarte: voirCarte, maCarte: maCarte, garderCarte: garderCarte, dansHoraires: dansHoraires, direHoraires: direHoraires,
    lesVilles: lesVilles, creerVille: creerVille, horairesVille: horairesVille, pauseVille: pauseVille, pauseCarte: pauseCarte, carteNeuve: carteNeuve, ajouterEleve: ajouterEleve,
    voirClasse: voirClasse, inscrire: inscrire, inscriptions: inscriptions, libererNom: libererNom, fermerVille: fermerVille, REGLES: JSON.stringify(ecrireRegles(), null, 2) };
})();
