  /* ================= Style « plateau de jeu » (essai) =================
     Figurines aux proportions de jouet (grosse tête, grosses mains, bottes), contour encré,
     hippogriffe à plumes, cases hexagonales sur le relief et couleurs plus vives.
     Activé par prefs.style === "plateau". */

  /* Contour encré : une coque retournée, gonflée le long des normales, d'épaisseur à peu près constante à l'écran */
  const MAT_CONTOUR = {};
  function matContour(ep, couleur) {
    const k = ep + "-" + couleur; if (MAT_CONTOUR[k]) return MAT_CONTOUR[k];
    const m = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.BackSide }); m.userData.lin = true; m.color.convertSRGBToLinear();
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uEp = { value: ep };
      sh.vertexShader = "uniform float uEp;\n" + sh.vertexShader.replace("#include <project_vertex>",
        "vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); vec3 nv = normalize(normalMatrix * normal); mvPosition.xyz += nv * uEp * clamp(-mvPosition.z, 8.0, 36.0); gl_Position = projectionMatrix * mvPosition;");
    };
    m.customProgramCacheKey = () => "contour";
    return (MAT_CONTOUR[k] = m);
  }
  function contour(g, ep = 0.0024, couleur = 0x24170D) {
    if (Q === "basse") return g;
    const liste = []; g.traverse((o) => { if (o.isMesh && !o.userData.sansContour && !o.material.transparent && o.material.side !== THREE.DoubleSide) liste.push(o); });
    liste.forEach((o) => { const c = new THREE.Mesh(o.geometry, matContour(ep, couleur)); c.userData.sansContour = true; c.castShadow = false; c.receiveShadow = false; o.add(c); });
    return g;
  }
  /* Couleurs par sommet (en sRGB, converties pour le rendu linéaire) */
  function degrade(geo, f) {
    const p = geo.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { f(c, p.getX(i), p.getY(i), p.getZ(i)); c.convertSRGBToLinear(); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); return geo;
  }
  const ellipsoide = (rx, ry, rz, seg = 16) => { const g = new THREE.SphereGeometry(1, seg, Math.max(8, seg * 0.7 | 0)); g.scale(rx, ry, rz); return g; };

  /* ---------- Élève sorcier aux proportions d'un enfant de 11 ans (style figurine peinte, plus réaliste) ----------
     Uniforme d'école : chemise blanche, cravate et pull gris bordé aux couleurs de la maison, robe noire ouverte devant. */
  function tissuTrame(nom, couleur, rugo = 0.85, deuxFaces = false) {
    if (MAT[nom]) return MAT[nom];
    const t = toile(64, 64, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 64, 64); const r = MONDE_RND(nom.length * 7); for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2) { const v = 112 + r() * 40 + ((x + y) % 4 ? 8 : -8); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); } }, { repete: true });
    t.encoding = THREE.LinearEncoding; t.repeat.set(3, 3);
    return (MAT[nom] = std({ color: couleur, roughness: rugo, roughnessMap: t, bumpMap: t, bumpScale: 0.004, side: deuxFaces ? THREE.DoubleSide : THREE.FrontSide }));
  }
  function figurine(maison, variante = -1) {
    const g = new THREE.Group(), M = MAISONS[maison], L = lot();
    const A = variante < 0 ? ALLURES[maison] : { cheveux: VARIANTES[variante % 6][0], peau: VARIANTES[variante % 6][1], coupe: VARIANTES[variante % 6][2] };
    const cle = (p, c, o = {}) => MAT[p + c] || (MAT[p + c] = std({ color: c, roughness: 0.62, ...o }));
    const peauC = new THREE.Color(A.peau).multiply(new THREE.Color(0.84, 0.76, 0.7)).getHex();
    const peau = cle("fig-p", peauC, { roughness: 0.58 }), levres = cle("fig-l", new THREE.Color(peauC).multiply(new THREE.Color(0.86, 0.6, 0.58)).getHex(), { roughness: 0.5 }), chev = cle("fig-c", A.cheveux, { roughness: 0.55 });
    const robe = tissuTrame("fig-robe", 0x1F1D26, 0.85, true), pull = NOEL ? pullNoel(maison) : tissuTrame("fig-pull", 0x6A6C74, 0.95), chemise = tissuTrame("fig-chemise", 0xEDEBE6, 0.8), jupe = tissuTrame("fig-pant", 0x3A3B42, 0.9);
    const bord = cle("fig-t", M.c, { roughness: 0.8 }), botte = cle("fig-b", 0x2B1E16, { roughness: 0.45 }), blanc = cle("fig-bl", 0xF2EFE8, { roughness: 0.3 }), iris = cle("fig-ir", 0x3A2616, { roughness: 0.15 }), noir = cle("fig-no", 0x120D0A, { roughness: 0.2 });
    const raye = MAT["raye-" + maison] || (MAT["raye-" + maison] = std({ map: toile(64, 16, (c) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? M.c2 : M.c; c.fillRect(k * 8, 0, 8, 16); } }, { repete: true }), roughness: 0.9 }));
    const lathe = (pts, mt, seg = 22, p0 = 0, pl = Math.PI * 2) => L.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, p0, pl), mt);
    // chaussures et jambes
    for (const s of [-1, 1]) {
      L.add(ellipsoide(0.068, 0.05, 0.12, 14), botte, s * 0.085, 0.045, 0.03); L.add(new THREE.CylinderGeometry(0.056, 0.06, 0.12, 12), botte, s * 0.085, 0.12, 0);
      L.add(new THREE.CylinderGeometry(0.07, 0.062, 0.46, 12), jupe, s * 0.088, 0.41, 0);
    }
    // pull gris bordé, chemise, cravate
    lathe([[0, 0.6], [0.165, 0.6], [0.19, 0.64], [0.2, 0.8], [0.205, 0.98], [0.2, 1.1], [0.16, 1.18], [0.07, 1.22], [0, 1.22]], pull);
    L.add(new THREE.TorusGeometry(0.185, 0.018, 6, 24), bord, 0, 0.635, 0, 0, Math.PI / 2);
    L.add(new THREE.BoxGeometry(0.11, 0.16, 0.02), chemise, 0, 1.12, 0.155, 0, -0.32); for (const s of [-1, 1]) L.add(new THREE.BoxGeometry(0.06, 0.035, 0.02), chemise, s * 0.04, 1.2, 0.13, s * 0.5, -0.5);
    L.add(new THREE.BoxGeometry(0.035, 0.2, 0.012), raye, 0, 1.06, 0.18, 0, -0.18); L.add(new THREE.BoxGeometry(0.04, 0.035, 0.02), raye, 0, 1.165, 0.158);
    for (const s of [-1, 1]) L.add(new THREE.BoxGeometry(0.012, 0.15, 0.012), bord, s * 0.045, 1.12, 0.168, 0, -0.3, -s * 0.38);
    // robe noire ouverte devant, avec capuche dans le dos
    lathe([[0.29, 0.22], [0.265, 0.4], [0.245, 0.55], [0.225, 0.7], [0.215, 0.9], [0.22, 1.05], [0.205, 1.15], [0.15, 1.22], [0.1, 1.255]], robe, 24, 0.62, Math.PI * 2 - 1.24);
    L.add(ellipsoide(0.13, 0.08, 0.07), robe, 0, 1.2, -0.17, 0, -0.5);
    // bras : manches de robe évasées, mains
    for (const s of [-1, 1]) {
      L.add(new THREE.CylinderGeometry(0.055, 0.06, 0.3, 10), robe, s * 0.235, 1.03, -0.01, 0, 0, s * 0.18);
      L.add(new THREE.CylinderGeometry(0.06, 0.085, 0.28, 12, 1, true), robe, s * 0.275, 0.77, 0.03, 0, -0.18, s * 0.08);
      L.add(new THREE.CylinderGeometry(0.035, 0.04, 0.1, 8), pull, s * 0.282, 0.66, 0.05, 0, -0.18, s * 0.08);
      L.add(ellipsoide(0.038, 0.055, 0.03, 10), peau, s * 0.29, 0.6, 0.065, s * 0.3, -0.1);
    }
    // cou et tête (environ 1/5 de la taille)
    L.add(new THREE.CylinderGeometry(0.05, 0.056, 0.1, 10), peau, 0, 1.27, 0);
    const T = 1.44; L.add(ellipsoide(0.152, 0.172, 0.158, 24), peau, 0, T, 0); L.add(ellipsoide(0.1, 0.085, 0.1, 16), peau, 0, T - 0.085, 0.035);
    for (const s of [-1, 1]) {
      L.add(ellipsoide(0.024, 0.04, 0.02, 10), peau, s * 0.14, T - 0.005, -0.005, s * 0.3);
      L.add(ellipsoide(0.027, 0.018, 0.012, 12), blanc, s * 0.052, T + 0.012, 0.135); L.add(new THREE.SphereGeometry(0.0125, 10, 8), iris, s * 0.051, T + 0.011, 0.143); L.add(new THREE.SphereGeometry(0.006, 6, 5), noir, s * 0.051, T + 0.011, 0.152);
      L.add(new THREE.BoxGeometry(0.05, 0.009, 0.012), chev, s * 0.053, T + 0.045, 0.138, 0, -0.15, -s * 0.12);
      if (A.lunettes) { L.add(new THREE.TorusGeometry(0.032, 0.005, 5, 18), noir, s * 0.052, T + 0.012, 0.152); L.add(new THREE.BoxGeometry(0.06, 0.005, 0.005), noir, s * 0.115, T + 0.018, 0.09, s * 1.3); }
    }
    const nez = new THREE.ConeGeometry(0.02, 0.05, 8); nez.rotateX(Math.PI / 2 + 0.35); L.add(nez, peau, 0, T - 0.025, 0.158); L.add(ellipsoide(0.018, 0.013, 0.014, 8), peau, 0, T - 0.045, 0.156);
    L.add(new THREE.TorusGeometry(0.026, 0.006, 5, 12, Math.PI), levres, 0, T - 0.07, 0.14, 0, 0.1, Math.PI);
    // cheveux
    L.add(new THREE.SphereGeometry(0.152, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), chev, 0, T + 0.012, -0.012, 0, -0.42);
    if (A.coupe === "long") { L.add(ellipsoide(0.15, 0.24, 0.085, 18), chev, 0, T - 0.1, -0.085); for (const s of [-1, 1]) L.add(ellipsoide(0.04, 0.17, 0.05, 10), chev, s * 0.135, T - 0.07, 0.03); L.add(ellipsoide(0.13, 0.03, 0.06), chev, 0.01, T + 0.095, 0.1, 0, -0.6, -0.1); }
    if (A.coupe === "tresses") { for (const s of [-1, 1]) for (let k = 0; k < 7; k++) L.add(new THREE.SphereGeometry(0.034 - k * 0.0025, 10, 8), chev, s * (0.135 + k * 0.004), T - 0.06 - k * 0.048, 0.01 - k * 0.004, 0, 0, 0); L.add(ellipsoide(0.13, 0.03, 0.07), chev, -0.02, T + 0.1, 0.09, 0, -0.55, 0.15); }
    if (A.coupe === "bataille") for (let k = 0; k < 14; k++) { const a = k * 0.9, r = 0.09 + (k % 3) * 0.02; L.add(new THREE.ConeGeometry(0.035, 0.1, 5), chev, Math.cos(a) * r, T + 0.13, Math.sin(a) * r, 0, Math.sin(a) * 1.0, -Math.cos(a) * 1.0); }
    if (A.coupe === "peigne") { L.add(ellipsoide(0.12, 0.04, 0.08), chev, 0.03, T + 0.13, 0.07, 0, -0.4, -0.25); }
    // chapeau pointu (ou bonnet de Noël)
    const ch = new THREE.ConeGeometry(0.16, 0.48, 16, 8), pc = ch.attributes.position; for (let k = 0; k < pc.count; k++) { const f = (pc.getY(k) + 0.24) / 0.48; pc.setX(k, pc.getX(k) + f * f * 0.1); pc.setZ(k, pc.getZ(k) - f * f * 0.04); } ch.computeVertexNormals();
    if (NOEL) bonnetNoel(L, 0.17, 0.44, 0, T + 0.13, -0.02, -0.14, 0.06);
    else { L.add(ch, robe, 0, T + 0.37, -0.01, 0, -0.06, 0.07); L.add(new THREE.CylinderGeometry(0.27, 0.28, 0.02, 24), robe, 0, T + 0.135, -0.01, 0, -0.06, 0.07); L.add(new THREE.TorusGeometry(0.158, 0.016, 6, 20), bord, 0, T + 0.16, -0.01, 0, Math.PI / 2 - 0.06, 0.07); }
    if (A.fleur) { L.add(new THREE.SphereGeometry(0.018, 8, 6), "or", 0.13, T + 0.07, 0.07); for (let k = 0; k < 6; k++) L.add(new THREE.SphereGeometry(0.017, 6, 5), blanc, 0.13 + Math.cos(k * 1.047) * 0.025, T + 0.07 + Math.sin(k * 1.047) * 0.025, 0.08); }
    // écharpe rayée et baguette
    const ge = new THREE.TorusGeometry(0.085, 0.038, 8, 18); ge.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = v * 3; }); L.add(ge, raye, 0, 1.235, 0.01, 0, Math.PI / 2);
    L.add(new THREE.BoxGeometry(0.065, 0.26, 0.025), raye, 0.07, 1.09, 0.19, 0, 0.12, 0.1);
    L.add(new THREE.CylinderGeometry(0.007, 0.012, 0.3, 6), "boisSombre", 0.32, 0.68, 0.17, 0, 0.9, -0.25);
    L.poser(g, { recoit: false });
    if (variante < 0) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("lampe")); b.position.set(0.355, 0.79, 0.3); g.add(b); if (Q !== "basse") { const h = halo(0xFFF0B0, 0.45, 0.6); h.position.copy(b.position); g.add(h); } }
    g.scale.setScalar(1.04);
    return contour(g, 0.0013, 0x1A120C);
  }

  /* ---------- Hippogriffe : tête, poitrail et serres d'aigle, arrière-train de cheval, ailes de vraies plumes ---------- */
  function hippogriffePlateau() {
    const g = new THREE.Group(), corps = new THREE.Group(); g.add(corps);
    const LC = lot(), LP = lot();
    const robe = std({ color: 0xB4B7BA, roughness: 0.68 }), plume = std({ color: 0xE9E8E4, roughness: 0.8 }), sabot = std({ color: 0x1C1D20, roughness: 0.45 }), jambe = std({ color: 0x34363B, roughness: 0.6 });
    const bec = std({ color: 0xD9A441, roughness: 0.35 }), becSombre = std({ color: 0x4A3A2A, roughness: 0.35 }), patte = std({ color: 0x2A2C31, roughness: 0.42 }), cire = std({ color: 0xE3B24A, roughness: 0.4 });
    const oeil = std({ color: 0xF2A23A, emissive: 0x7A3E08, roughness: 0.2 }), noir = std({ color: 0x15110E, roughness: 0.25 }), queue = std({ color: 0x3E4045, roughness: 0.75 });
    const matPlumes = std({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }); matPlumes.userData.lin = true;
    // corps de cheval
    LC.add(ellipsoide(1.0, 0.56, 0.5, 22), robe, -0.35, 1.3, 0); LC.add(ellipsoide(0.58, 0.6, 0.52, 18), robe, -0.98, 1.38, 0);
    // poitrail et cou emplumés
    LC.add(ellipsoide(0.62, 0.66, 0.54, 20), plume, 0.38, 1.45, 0);
    const cou = new THREE.CylinderGeometry(0.27, 0.42, 1.0, 14); LC.add(cou, plume, 0.86, 1.98, 0, 0, 0, -0.6);
    // tête
    LC.add(ellipsoide(0.36, 0.33, 0.3, 18), plume, 1.22, 2.45, 0);
    for (const s of [-1, 1]) {
      LC.add(ellipsoide(0.075, 0.08, 0.05, 12), oeil, 1.42, 2.52, s * 0.235); LC.add(new THREE.SphereGeometry(0.038, 8, 6), noir, 1.45, 2.52, s * 0.272);
      LC.add(ellipsoide(0.15, 0.045, 0.07, 12), plume, 1.4, 2.6, s * 0.215, s * -0.25, 0, -0.32);
    }
    // bec crochu : mâchoire supérieure, crochet, mâchoire inférieure, cire
    const bs = new THREE.ConeGeometry(0.15, 0.48, 12); bs.rotateZ(-Math.PI / 2); bs.scale(1, 0.9, 0.75); LC.add(bs, bec, 1.68, 2.4, 0, 0, 0, -0.18);
    const crochet = new THREE.ConeGeometry(0.07, 0.24, 8); LC.add(crochet, becSombre, 1.9, 2.29, 0, 0, 0, Math.PI + 0.45);
    const bi = new THREE.ConeGeometry(0.09, 0.32, 10); bi.rotateZ(-Math.PI / 2); bi.scale(1, 0.7, 0.7); LC.add(bi, bec, 1.62, 2.27, 0, 0, 0, 0.12);
    LC.add(new THREE.CylinderGeometry(0.16, 0.17, 0.07, 14), cire, 1.47, 2.42, 0, 0, 0, Math.PI / 2 - 0.18);
    // pattes avant d'aigle : culottes de plumes, tarses écailleux, serres
    for (const s of [-1, 1]) {
      LC.add(ellipsoide(0.2, 0.32, 0.17), plume, 0.55, 1.02, s * 0.26);
      LC.add(new THREE.CylinderGeometry(0.06, 0.075, 0.7, 10), patte, 0.62, 0.44, s * 0.26);
      for (let k = 0; k < 4; k++) LC.add(new THREE.TorusGeometry(0.068, 0.012, 5, 12), patte, 0.62, 0.22 + k * 0.13, s * 0.26, 0, Math.PI / 2);
      for (const [a, l] of [[-0.45, 0.24], [0, 0.28], [0.45, 0.24], [Math.PI, 0.18]]) {
        const dx = Math.cos(a), dz = Math.sin(a); LC.add(new THREE.CylinderGeometry(0.03, 0.04, l, 6), patte, 0.62 + dx * l * 0.5, 0.06, s * 0.26 + dz * l * 0.5, -a, 0, -Math.PI / 2);
        LC.add(new THREE.ConeGeometry(0.03, 0.12, 6), noir, 0.62 + dx * (l + 0.04), 0.04, s * 0.26 + dz * (l + 0.04), -a, 0, -Math.PI / 2 - 0.6);
      }
    }
    // pattes arrière de cheval : cuisse, canon, boulet, sabot
    for (const s of [-1, 1]) {
      LC.add(ellipsoide(0.3, 0.46, 0.2), robe, -1.05, 1.05, s * 0.3);
      LC.add(new THREE.CylinderGeometry(0.09, 0.11, 0.6, 10), jambe, -1.13, 0.48, s * 0.3, 0, 0, -0.08);
      LC.add(new THREE.SphereGeometry(0.11, 10, 8), jambe, -1.12, 0.2, s * 0.3);
      LC.add(new THREE.CylinderGeometry(0.11, 0.135, 0.14, 12), sabot, -1.1, 0.07, s * 0.3);
    }
    // queue de cheval en mèches
    for (const [dz, dy] of [[0, 0], [0.07, -0.05], [-0.07, -0.04]]) {
      const pts = [new THREE.Vector3(-1.48, 1.55, 0), new THREE.Vector3(-1.72, 1.35 + dy, dz), new THREE.Vector3(-1.85, 0.95 + dy, dz * 1.6), new THREE.Vector3(-1.82, 0.55 + dy, dz * 2.2)];
      const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.08, 7, false), p = t.attributes.position;
      for (let i = 0; i < p.count; i++) { const f = Math.floor(i / 8) / 16, c = new THREE.CatmullRomCurve3(pts).getPointAt(f); p.setXYZ(i, c.x + (p.getX(i) - c.x) * (1.1 - f * 0.7), c.y + (p.getY(i) - c.y) * (1.1 - f * 0.7), c.z + (p.getZ(i) - c.z) * (1.1 - f * 0.7)); }
      t.computeVertexNormals(); LC.add(t, queue);
    }
    LC.poser(corps);
    // plumage : petites plumes posées en écailles sur la tête, le cou et le poitrail
    const feuille = (long, large) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(long * 0.45, large, long, 0); sh.quadraticCurveTo(long * 0.45, -large, 0, 0); const gg = new THREE.ShapeGeometry(sh, 4); gg.rotateX(-Math.PI / 2); return gg; };
    const ecaille = (cx, cy, cz, rx, ry, rz, n, l, base, bout, graine) => {
      let a = graine;
      for (let i = 0; i < n; i++) {
        a = (a * 9301 + 49297) % 233280; const u = a / 233280; a = (a * 9301 + 49297) % 233280; const v = a / 233280;
        const th = u * Math.PI * 2, ph = 0.15 + v * 0.75 * Math.PI;   // pas sous le ventre
        const nx = Math.sin(ph) * Math.cos(th), ny = Math.cos(ph), nz = Math.sin(ph) * Math.sin(th);
        if (nx < -0.3) continue;                                           // l'arrière du poitrail est caché par le corps
        const ll = l * (0.8 + u * 0.4), f = feuille(ll, l * 0.34); degrade(f, (c, x) => c.set(base).lerp(new THREE.Color(bout), Math.min(1, x / ll) ** 1.6));
        f.rotateZ(0.18);                                                    // le bout se soulève un peu
        const n = new THREE.Vector3(nx / rx, ny / ry, nz / rz).normalize(), t = new THREE.Vector3(-0.35, -1, 0).addScaledVector(n, -(-0.35 * n.x - n.y)).normalize(), b = new THREE.Vector3().crossVectors(t, n);
        f.applyMatrix4(new THREE.Matrix4().makeBasis(t, n, b).setPosition(cx + nx * rx * 0.99, cy + ny * ry * 0.99, cz + nz * rz * 0.99));
        LP.brut(f, matPlumes);
      }
    };
    ecaille(0.38, 1.45, 0, 0.62, 0.66, 0.54, 170, 0.28, 0xF2EEE6, 0xA39C90, 11);
    ecaille(0.86, 1.98, 0, 0.36, 0.5, 0.36, 110, 0.22, 0xF2EEE6, 0xA8A196, 23);
    ecaille(1.18, 2.5, 0, 0.33, 0.3, 0.29, 70, 0.15, 0xFFFFFF, 0xB8B2A7, 37);
    // aigrette : plumes rabattues vers l'arrière sur le crâne
    for (let k = 0; k < 7; k++) { const f = feuille(0.42 - k * 0.03, 0.08); degrade(f, (c, x) => c.set(0xF4F1EA).lerp(new THREE.Color(0x8C877E), x / 0.42)); f.rotateY(Math.PI); f.rotateZ(-0.12 - k * 0.03); LP.add(f, matPlumes, 1.16 - k * 0.03, 2.7 - k * 0.025, (k - 3) * 0.045, (k - 3) * 0.1); }
    // collerette : longues plumes de nuque, pointes vers l'arrière
    for (let k = 0; k < 12; k++) { const a = (k / 11 - 0.5) * 2.2, f = feuille(0.34 + (k % 3) * 0.06, 0.07); degrade(f, (c, x) => c.set(0xF4F3F0).lerp(new THREE.Color(0x8E9AA6), Math.min(1, x / 0.4) ** 1.4)); f.rotateY(Math.PI - a * 0.35); f.rotateZ(0.5 + (k % 2) * 0.12); LP.add(f, matPlumes, 1.02 - Math.cos(a) * 0.08, 2.32 + (k % 2) * 0.05, Math.sin(a) * 0.26); }
    LP.poser(corps, { recoit: false });
    // ailes : rémiges primaires et secondaires séparées, couvertures claires
    const ailes = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(0.2, 1.72, s * 0.36); piv.userData.s = s; const LA = lot();
      const MI = new THREE.Color(0x7E96AC), plumeAile = (long, large, x, z, a, y, base, bout) => { const f = feuille(long, large), B = new THREE.Color(base), E = new THREE.Color(bout); degrade(f, (c, px) => { const u = Math.min(1, px / long); if (u < 0.5) c.copy(B).lerp(MI, (u / 0.5) ** 1.3); else c.copy(MI).lerp(E, ((u - 0.5) / 0.5) ** 0.9); }); f.rotateY(Math.PI + s * a); LA.add(f, matPlumes, x, y, z); };
      // voile de l'aile (pas de trou entre les plumes), dégradé blanc vers gris
      const sil = new THREE.Shape(); [[0.42, 0], [0.5, 0.9], [0.34, 1.9], [-0.05, 2.75], [-0.55, 3.05], [-1.0, 2.6], [-1.25, 1.9], [-1.1, 1.0], [-0.88, 0.25], [-0.5, 0]].forEach(([x, y], i) => (i ? sil.lineTo(x, -s * y) : sil.moveTo(x, -s * y)));
      const voile = new THREE.ShapeGeometry(sil, 6); voile.rotateX(-Math.PI / 2); degrade(voile, (c, x, y, z) => { const u = Math.min(1, Math.max(0, -x - 0.1) / 1.1 * 0.75 + Math.abs(z) / 3.1 * 0.45); if (u < 0.5) c.set(0xEDEDEA).lerp(new THREE.Color(0x7E96AC), u / 0.5); else c.set(0x7E96AC).lerp(new THREE.Color(0x1E2633), (u - 0.5) / 0.5); });
      LA.add(voile, matPlumes, 0, -0.01, 0);
      for (let k = 0; k < 10; k++) { const f = k / 9; plumeAile(1.0 + f * 0.5, 0.24, -0.05 - f * 0.2, s * (1.05 + f * 1.25), 0.2 + f * 0.9, 0.012 + k * 0.004, 0xF2F2F0, 0x1A212C); }
      for (let k = 0; k < 10; k++) { const f = k / 9; plumeAile(0.95 - f * 0.1, 0.26, -0.02, s * (0.12 + f * 1.0), 0.08 + f * 0.2, 0.006 + k * 0.003, 0xF4F4F2, 0x2A3442); }
      for (let k = 0; k < 12; k++) { const f = k / 11; plumeAile(0.55, 0.2, 0.3, s * (0.08 + f * 2.2), 0.2 + f * 0.7, 0.06 + k * 0.002, 0xFFFFFF, 0x9FB0C0); }
      for (let k = 0; k < 9; k++) { const f = k / 8; plumeAile(0.34, 0.16, 0.42, s * (0.06 + f * 1.7), 0.25 + f * 0.6, 0.085, 0xFFFFFF, 0xDDE3E8); }
      LA.poser(piv, { recoit: false });
      piv.rotation.x = s * 0.9; piv.scale.z = 0.35; corps.add(piv); ailes.push(piv);
    }
    g.userData.ailes = ailes; g.userData.corps = corps;
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return PLATEAU ? contour(g, 0.0018) : g;
  }

  /* ---------- Plateau : cases hexagonales sur le relief, teinte légèrement différente d'une case à l'autre ---------- */
  function plateauSol(m) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = "varying vec3 vMondeP; varying float vPlat;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvMondeP = (modelMatrix * vec4(transformed, 1.0)).xyz; vPlat = smoothstep(0.82, 0.93, normalize(mat3(modelMatrix) * objectNormal).y);");
      sh.fragmentShader = "varying vec3 vMondeP; varying float vPlat;\n" + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec2 p = vMondeP.xz / 2.6; vec2 s = vec2(1.0, 1.7320508);
          vec4 hc = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
          vec4 h = vec4(p - hc.xy * s, p - (hc.zw + 0.5) * s);
          vec4 cell = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, hc.xy) : vec4(h.zw, hc.zw + 0.5);
          vec2 q = abs(cell.xy); float e = max(dot(q, s * 0.5), q.x);
          float id = fract(sin(dot(cell.zw, vec2(12.9898, 78.233))) * 43758.5453);
          float sec = smoothstep(${(EAU - 0.1).toFixed(2)}, ${(EAU + 0.3).toFixed(2)}, vMondeP.y) * vPlat;
          float bord = smoothstep(0.47, 0.5, e) * sec, biseau = smoothstep(0.41, 0.46, e) * (1.0 - smoothstep(0.46, 0.475, e)) * sec;
          diffuseColor.rgb *= mix(1.0, 0.9 + 0.2 * id, sec);
          diffuseColor.rgb *= 1.0 - bord * 0.34;
          diffuseColor.rgb += biseau * 0.05;
        }`);
    };
    m.customProgramCacheKey = () => "plateau-sol";
    m.needsUpdate = true;
  }
  /* Couleurs plus franches et lumière plus chaude, à la manière d'une figurine peinte */
  function ambiancePlateau() {
    renderer.domElement.style.filter = "saturate(1.18) contrast(1.05)";
  }
