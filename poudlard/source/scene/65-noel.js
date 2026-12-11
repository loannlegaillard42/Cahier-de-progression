  /* ================= Noël : neige, guirlandes, sapins, bonshommes de neige, traîneau, Hagrid et son sapin ================= */
  /* Décor actif en décembre et jusqu'à l'Épiphanie, ou forcé dans les réglages (prefs.noel = "oui" / "non") */
  function estNoel(P) { if (P.noel === "oui") return true; if (P.noel === "non") return false; const d = new Date(), m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); }

  /* Neige posée sur un matériau : blanchit les faces tournées vers le ciel (toits, créneaux, branches, rochers) */
  function neiger(m, force = 1, seuil = 0.34) {
    if (!NOEL || m.userData.neige) return m; m.userData.neige = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNeige = { value: force }; sh.uniforms.uSeuil = { value: seuil };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vNeigeN; varying vec3 vNeigeP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 np = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n np = instanceMatrix * np;\n#endif\n np = modelMatrix * np; vNeigeP = np.xyz; vNeigeN = inverseTransformDirection(transformedNormal, viewMatrix).y; }");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vNeigeN; varying vec3 vNeigeP; uniform float uNeige; uniform float uSeuil;\nfloat hNeige(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat bNeige(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hNeige(i), hNeige(i + vec2(1.0, 0.0)), f.x), mix(hNeige(i + vec2(0.0, 1.0)), hNeige(i + vec2(1.0, 1.0)), f.x), f.y); }")
        .replace("#include <color_fragment>", "#include <color_fragment>\nfloat kNeige = smoothstep(uSeuil, uSeuil + 0.22, vNeigeN + (bNeige(vNeigeP.xz * 1.7) - 0.5) * 0.3 + (bNeige(vNeigeP.xz * 0.23) - 0.5) * 0.25) * uNeige * step(0.3, vNeigeP.y);\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.95), kNeige);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.8, kNeige);")
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, kNeige);");
    };
    m.customProgramCacheKey = () => "neige";
    return m;
  }

  /* ---------- Guirlandes lumineuses : des points qui scintillent, visibles de près comme de loin ---------- */
  const LUMIERES = [];
  const TEINTES_GUIRLANDE = [[1, 0.86, 0.55], [1, 0.86, 0.55], [1, 0.86, 0.55], [1, 0.32, 0.24], [0.42, 1, 0.5], [1, 0.78, 0.25], [0.45, 0.7, 1]];
  function lumiere(x, y, z, teinte) { LUMIERES.push(x, y, z, teinte == null ? Math.floor(rnd() * TEINTES_GUIRLANDE.length) : teinte); }
  /* Fil tendu entre deux points, avec un léger creux entre les attaches */
  function guirlande(x1, y1, z1, x2, y2, z2, { pas = 0.42, creux = 0.22, portee = 2.6, teinte } = {}) {
    if (!NOEL) return; const lg = Math.hypot(x2 - x1, y2 - y1, z2 - z1), n = Math.max(1, Math.round(lg / pas)), nb = Math.max(1, Math.round(lg / portee));
    for (let i = 0; i <= n; i++) { const f = i / n, s = (f * nb) % 1; lumiere(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f - creux * Math.sin(Math.PI * s), z1 + (z2 - z1) * f, teinte); }
  }
  function anneauLumineux(x, y, z, r, { pas = 0.42, creux = 0.16, teinte } = {}) {
    if (!NOEL) return; const n = Math.max(6, Math.round((2 * Math.PI * r) / pas)), nb = Math.max(3, Math.round(n / 6));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, s = ((i / n) * nb) % 1; lumiere(x + Math.cos(a) * r, y - creux * Math.sin(Math.PI * s), z + Math.sin(a) * r, teinte); }
  }
  /* Spirale qui monte autour d'un cône (toit de tour, sapin) */
  function spiraleLumineuse(x, y, z, r, h, tours = 4, { pas = 0.4, retrait = 0.08, teinte } = {}) {
    if (!NOEL) return; let a = 0;
    for (let f = 0; f < 0.97;) { const rr = r * (1 - f) + retrait; lumiere(x + Math.cos(a) * rr, y + h * f, z + Math.sin(a) * rr, teinte); const da = pas / Math.max(0.25, rr); a += da; f += (da / (Math.PI * 2)) / tours; }
  }
  function materiauLueurs() {
    return new THREE.ShaderMaterial({
      uniforms: { map: { value: dessin("halo") }, uTemps: { value: 0 }, uEchelle: { value: 400 }, uTaille: { value: 0.55 }, uMin: { value: 2.2 } },
      vertexShader: "attribute vec3 teinte; attribute float phase; attribute float alpha; uniform float uTemps; uniform float uEchelle; uniform float uTaille; uniform float uMin; varying vec3 vC; varying float vA;\nvoid main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vA = alpha * (0.62 + 0.38 * sin(uTemps * 2.3 + phase * 6.2832)); vC = teinte; gl_PointSize = clamp(uTaille * uEchelle / -mv.z, uMin, 34.0); }",
      fragmentShader: "uniform sampler2D map; varying vec3 vC; varying float vA;\nvoid main() { float a = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(vC * a * vA * 1.35 + vec3(a * a * a * vA * 0.7), 1.0); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
  }
  function pointsLueurs(n, materiau) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("teinte", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("phase", new THREE.BufferAttribute(new Float32Array(n), 1)); g.setAttribute("alpha", new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    const p = new THREE.Points(g, materiau || materiauLueurs()); p.frustumCulled = false; p.renderOrder = 4; return p;
  }
  /* Un bouquet de lumières (liste x, y, z, teinte…) posé dans un parent : il suit ses mouvements */
  function grappe(liste, parent) {
    const n = liste.length / 4; if (!n) return null; S.matLueurs = S.matLueurs || materiauLueurs();
    const pts = pointsLueurs(n, S.matLueurs), g = pts.geometry, P = g.attributes.position.array, C = g.attributes.teinte.array, F = g.attributes.phase.array;
    for (let i = 0; i < n; i++) { P.set(liste.slice(i * 4, i * 4 + 3), i * 3); C.set(TEINTES_GUIRLANDE[liste[i * 4 + 3]], i * 3); F[i] = rnd(); }
    g.computeBoundingSphere(); parent.add(pts); return pts;
  }
  function poserLumieres() { if (LUMIERES.length) S.lumieres = grappe(LUMIERES, scene); }
  const auHasard = () => Math.floor(rnd() * TEINTES_GUIRLANDE.length);

  /* ---------- Petits objets de fête ---------- */
  const COULEURS_BOULES = [0xC4161C, 0xE9BE55, 0x2456B8, 0xE4E9F0, 0x1F7A4A, 0xB0187A];
  /* Boules et paquets : couleurs portées par les sommets, pour tout dessiner en un seul objet par matériau */
  const colore = (geo, hex) => { const c = lin(hex); return teinter(geo, (k) => k.copy(c)); };
  function matCouleurs(nom, o) { if (MAT[nom]) return MAT[nom]; const m = std({ vertexColors: true, ...o }); m.userData.lin = true; return (MAT[nom] = m); }
  const matBoule = () => matCouleurs("boulesNoel", { roughness: 0.22, metalness: 0.75, envMapIntensity: 1.6 });
  const matPapier = () => matCouleurs("papierNoel", { roughness: 0.5, metalness: 0.15 });
  const boule = (r, i) => colore(new THREE.SphereGeometry(r, 10, 8), COULEURS_BOULES[i % COULEURS_BOULES.length]);
  function etoileGeo(r, ep) {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const g = new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelThickness: ep * 0.6, bevelSize: r * 0.09, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -ep / 2); return g;
  }
  function etoile(r) {
    const g = new THREE.Group(), m = MAT.etoile || (MAT.etoile = std({ color: 0xFFD45E, emissive: 0xFFB020, emissiveIntensity: 1.5, metalness: 0.5, roughness: 0.3 }));
    g.add(new THREE.Mesh(etoileGeo(r, r * 0.22), m)); const h = halo(0xFFD88A, r * 6, 0.75); g.add(h); (S.etoilesNoel || (S.etoilesNoel = [])).push(g); return g;
  }
  function cadeau(L, x, y, z, w, h, ry, i) {
    const papier = [0xB3131B, 0x1E6B3A, 0x2A5CB8, 0xE3B341, 0xF2EEE6][i % 5], ruban = i % 5 === 3 ? 0xB3131B : 0xE9BE55, m = matPapier();
    L.add(colore(new THREE.BoxGeometry(w, h, w), papier), m, x, y + h / 2, z, ry);
    L.add(colore(new THREE.BoxGeometry(w + 0.02, h + 0.02, w * 0.16), ruban), m, x, y + h / 2, z, ry); L.add(colore(new THREE.BoxGeometry(w * 0.16, h + 0.02, w + 0.02), ruban), m, x, y + h / 2, z, ry);
    for (const s of [-1, 1]) L.add(colore(new THREE.TorusGeometry(w * 0.16, w * 0.05, 6, 12), ruban), m, x + Math.cos(ry) * s * w * 0.13, y + h + w * 0.12, z - Math.sin(ry) * s * w * 0.13, ry + Math.PI / 2, 0, s * 0.5);
  }
  /* Couronne de houx avec son nœud rouge, face vers +z */
  function couronne(L, x, y, z, r, ry = 0) {
    const t = new THREE.TorusGeometry(r, r * 0.3, 8, 26), p = t.attributes.position; for (let k = 0; k < p.count; k++) { const j = 0.85 + fbm(p.getX(k) * 9 + 3, p.getY(k) * 9 + p.getZ(k) * 7, 2, 64) * 0.4; p.setZ(k, p.getZ(k) * j); p.setX(k, p.getX(k) * (0.96 + j * 0.05)); p.setY(k, p.getY(k) * (0.96 + j * 0.05)); }
    t.computeVertexNormals(); L.add(t, mat("houx"), x, y, z, ry);
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4; L.add(new THREE.SphereGeometry(r * 0.08, 6, 5), mat("noelRouge"), x + Math.cos(a) * r * Math.cos(ry) + Math.sin(ry) * r * 0.25, y + Math.sin(a) * r, z - Math.cos(a) * r * Math.sin(ry) + Math.cos(ry) * r * 0.25); }
    for (const s of [-1, 1]) L.add(new THREE.ConeGeometry(r * 0.22, r * 0.5, 6), mat("noelRouge"), x + Math.cos(ry) * s * r * 0.2 + Math.sin(ry) * r * 0.3, y - r, z - Math.sin(ry) * s * r * 0.2 + Math.cos(ry) * r * 0.3, ry, 0, s * (Math.PI / 2 + 0.3));
    L.add(new THREE.SphereGeometry(r * 0.14, 8, 6), mat("noelRouge"), x + Math.sin(ry) * r * 0.3, y - r, z + Math.cos(ry) * r * 0.3);
  }

  /* Sapin décoré : boules, guirlande en spirale, étoile au sommet */
  function sapinDecore(x, y, z, haut, rayon, graine, { tronc = true, cadeaux = 5, parent = scene } = {}) {
    const g = new THREE.Group(), L = lot(), geo = conifere(6, rayon, haut, graine);
    const s = new THREE.Mesh(geo, matSapin()); s.castShadow = true; s.receiveShadow = true; if (!tronc) s.position.y = -haut * 0.12; g.add(s);
    const r = MONDE_RND(graine * 7 + 1);
    for (let k = 0; k < Math.round(haut * 4.2); k++) { const f = r() * 0.85, a = r() * 6.28, rr = rayon * (1 - f * 0.86) * 0.82; L.add(boule(0.11 + haut * 0.012, k), matBoule(), Math.cos(a) * rr, haut * (0.22 + f * 0.72) + s.position.y, Math.sin(a) * rr); }
    if (cadeaux) for (let k = 0; k < cadeaux; k++) { const a = (k / cadeaux) * 6.28 + 0.4, d = rayon * 0.75 + r() * 0.5, w = 0.38 + r() * 0.3; cadeau(L, Math.cos(a) * d, -0.05, Math.sin(a) * d, w, w * (0.7 + r() * 0.5), r() * 3, k); }
    L.poser(g, { recoit: false });
    const e = etoile(0.32 + haut * 0.025); e.position.y = haut * 1.1 + 0.14 + s.position.y; g.add(e);
    g.position.set(x, y, z); parent.add(g);
    const lum = []; let a = 0; const tours = 4.5;
    for (let f = 0; f < 0.95;) { const rr = rayon * (1 - f * 0.9) * 0.86 + 0.06; lum.push(Math.cos(a) * rr, haut * (0.2 + f * 0.82) + s.position.y, Math.sin(a) * rr, auHasard()); const da = 0.38 / Math.max(0.3, rr); a += da; f += da / (Math.PI * 2) / tours; }
    grappe(lum, g);
    return g;
  }
  function matSapin() { if (MAT.sapin) return MAT.sapin; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide }); m.userData.lin = true; return (MAT.sapin = neiger(m, 0.9, 0.28)); }

  /* Bonnet du Père Noël : cône rouge qui retombe, bord et pompon de fourrure ; (x, y, z) = centre de la base */
  function bonnetNoel(L, r, h, x, y, z, rx = 0, rz = 0) {
    const m4 = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(1, 1, 1));
    const c = new THREE.ConeGeometry(r, h, 14, 6), p = c.attributes.position;
    for (let k = 0; k < p.count; k++) { const f = (p.getY(k) + h / 2) / h; p.setX(k, p.getX(k) + f * f * r * 1.5); p.setY(k, p.getY(k) - f * f * f * h * 0.22); }
    c.translate(0, h / 2 + r * 0.1, 0); c.computeVertexNormals(); c.applyMatrix4(m4); L.brut(c, mat("bonnet"));
    const tip = new THREE.Vector3(r * 1.5, h * 0.78 + r * 0.1, 0).applyMatrix4(m4); L.add(new THREE.SphereGeometry(r * 0.38, 10, 8), mat("fourrure"), tip.x, tip.y, tip.z);
    const b = new THREE.TorusGeometry(r * 1.03, r * 0.32, 8, 22); b.rotateX(Math.PI / 2); b.translate(0, r * 0.18, 0); b.applyMatrix4(m4); L.brut(b, mat("fourrure"));
  }
  /* Pull tricoté de Noël aux couleurs de la maison (bande blanche à motifs, côtes en bas) */
  function pullNoel(maison) {
    const k = "pull-" + maison; if (MAT[k]) return MAT[k]; const M = MAISONS[maison];
    const t = toile(128, 64, (g) => {
      g.fillStyle = M.c; g.fillRect(0, 0, 128, 64);
      g.fillStyle = "rgba(0,0,0,.12)"; for (let x = 0; x < 128; x += 4) g.fillRect(x, 0, 1, 64);
      g.fillStyle = "#F4F1EA"; g.fillRect(0, 0, 128, 7); g.fillRect(0, 27, 128, 14);
      g.fillStyle = M.c2; for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x + 8, 28); g.lineTo(x + 14, 34); g.lineTo(x + 8, 40); g.lineTo(x + 2, 34); g.fill(); }
      g.fillStyle = M.c; for (let x = 0; x < 128; x += 16) g.fillRect(x + 7, 33, 2, 2);
      g.fillStyle = "#F4F1EA"; for (let x = 4; x < 128; x += 8) { g.fillRect(x, 16, 2, 2); g.fillRect(x + 4, 50, 2, 2); }
    }, { repete: true });
    return (MAT[k] = std({ map: t, roughness: 0.95 }));
  }

  /* Le Saule cogneur en sapin de Noël : boules et guirlande sur chaque branche (elles suivent ses coups), cadeaux au pied, sapin étoilé au sommet */
  function decorerBranche(br, lg, k, feuilles) {
    const L = lot(), lum = [], r = MONDE_RND(90 + k);
    feuilles.forEach((f, j) => { if (j % 2 && j < 4) return; const a = r() * 6.28; L.add(boule(0.17, k + j), matBoule(), f.x + Math.cos(a) * 0.62, f.y - 0.25, f.z + Math.sin(a) * 0.62); });
    let a = k; for (let f = 0.3; f <= 1.0; f += 0.045) { const y = lg * f, rr = 0.55 + 0.25 * Math.sin(f * 9); a += 0.85; lum.push(Math.sin(y * 0.8 + k) * 0.22 + Math.cos(a) * rr, y, (y * y) / lg * 0.16 + Math.sin(a) * rr, auHasard()); }
    L.poser(br, { recoit: false }); grappe(lum, br);
  }
  function decorerSaule(saule) {
    const L = lot(), lum = [], r = MONDE_RND(55);
    for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.28 + 0.3, d = 1.55 + r() * 0.7, w = 0.42 + r() * 0.35; cadeau(L, Math.cos(a) * d, hauteur(-8 + Math.cos(a) * d, 28.5 + Math.sin(a) * d) - saule.position.y - 0.06, Math.sin(a) * d, w, w * (0.7 + r() * 0.6), r() * 3, k); }
    const hel = []; for (let f = 0; f <= 1; f += 0.01) { const y = 0.5 + f * 3.6, a = f * Math.PI * 2 * 3.2, rr = melange(1.12, 0.58, f) + 0.06; hel.push(new THREE.Vector3(Math.cos(a) * rr + Math.sin(y * 0.9) * 0.28, y, Math.sin(a) * rr + Math.cos(y * 0.7) * 0.18 - 0.18)); if (Math.round(f * 100) % 3 === 0) lum.push(Math.cos(a + 0.5) * (rr + 0.05) + Math.sin(y * 0.9) * 0.28, y + 0.12, Math.sin(a + 0.5) * (rr + 0.05) + Math.cos(y * 0.7) * 0.18 - 0.18, auHasard()); }
    L.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel), 160, 0.07, 6, false), "or");
    L.poser(saule, { recoit: false }); grappe(lum, saule);
    sapinDecore(0.25, 3.7, -0.1, 3.6, 1.35, 77, { tronc: false, cadeaux: 0, parent: saule });
  }

  /* Bonhomme de neige : trois boules, écharpe aux couleurs d'une maison, chapeau, nez-carotte, bras de bois */
  function bonhomme(x, z, maison, ry) {
    const L = lot(), F = matFeutre(), C = (geo, hex) => [colore(geo, hex), F], M = MAISONS[maison], y = hauteur(x, z) - 0.15, neige = MAT.boule0neige || (MAT.boule0neige = std({ color: 0xF6F8FC, roughness: 0.9 }));
    const tas = (r, h) => { const g = new THREE.SphereGeometry(r, 18, 14), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const j = 0.95 + fbm(p.getX(k) * 4 + h, p.getY(k) * 4 + p.getZ(k) * 3, 2, 64) * 0.1; p.setXYZ(k, p.getX(k) * j, p.getY(k) * j, p.getZ(k) * j); } g.computeVertexNormals(); return g; };
    L.add(tas(0.75, 1), neige, 0, 0.62, 0); L.add(tas(0.55, 2), neige, 0, 1.6, 0); L.add(tas(0.4, 3), neige, 0, 2.38, 0);
    for (const s of [-1, 1]) L.add(...C(new THREE.SphereGeometry(0.045, 8, 6), 0x1B1B20), s * 0.13, 2.47, 0.35);
    L.add(...C(new THREE.ConeGeometry(0.06, 0.38, 8), 0xE8741E), 0, 2.38, 0.55, 0, Math.PI / 2);
    for (let k = 0; k < 5; k++) { const a = -0.7 + k * 0.35; L.add(...C(new THREE.SphereGeometry(0.03, 6, 5), 0x1B1B20), Math.sin(a) * 0.3, 2.22 + Math.cos(a) * 0.02 - Math.abs(a) * 0.08, 0.3 + Math.cos(a) * 0.04); }
    for (let k = 0; k < 3; k++) L.add(...C(new THREE.SphereGeometry(0.05, 8, 6), 0x1B1B20), 0, 1.85 - k * 0.22, 0.53 - k * 0.02);
    const tissu = M.c, bande = M.c2;
    L.add(...C(new THREE.TorusGeometry(0.4, 0.09, 8, 20), tissu), 0, 2.05, 0, 0, Math.PI / 2); L.add(...C(new THREE.BoxGeometry(0.17, 0.55, 0.07), tissu), 0.22, 1.82, 0.38, 0, 0.15, 0.2); L.add(...C(new THREE.BoxGeometry(0.17, 0.08, 0.075), bande), 0.24, 1.62, 0.4, 0, 0.15, 0.2);
    L.add(...C(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 18), 0x1B1B20), 0, 2.7 + 0.04 / 2, 0); L.add(...C(new THREE.CylinderGeometry(0.25, 0.25, 0.45, 18), 0x1B1B20), 0, 2.72 + 0.45 / 2, 0); L.add(...C(new THREE.CylinderGeometry(0.255, 0.255, 0.09, 18), tissu), 0, 2.76 + 0.09 / 2, 0);
    for (const s of [-1, 1]) { L.add(...C(new THREE.CylinderGeometry(0.025, 0.04, 1.1, 5), 0x4A3A2C), s * 0.85, 1.9, 0, 0, 0, s * -1.05); L.add(...C(new THREE.CylinderGeometry(0.015, 0.02, 0.3, 4), 0x4A3A2C), s * 1.25, 2.2, 0.05, 0, 0, s * -0.3); }
    const g = L.poser(scene); g.position.set(x, y, z); g.rotation.y = ry; return g;
  }

  /* ---------- Le traîneau du Père Noël et ses rennes (avant vers +z) ---------- */
  const matFeutre = () => matCouleurs("feutre", { roughness: 0.8 });
  let patteRenne = null;
  const PATTE_RENNE = () => patteRenne || (patteRenne = fusion([colore(new THREE.CylinderGeometry(0.035, 0.05, 0.62, 6).translate(0, -0.3, 0), 0x7A5232), colore(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 6).translate(0, -0.62, 0), 0x1B1B20)]));
  function renne(nez) {
    const g = new THREE.Group(), L = lot(), F = matFeutre(), C = (geo, hex) => [colore(geo, hex), F], brun = 0x7A5232, clair = 0xD2B08A, bois = 0xE0CFA6;
    const corps = new THREE.SphereGeometry(1, 16, 12); corps.scale(0.3, 0.3, 0.58); L.add(...C(corps, brun), 0, 0, 0);
    const ventre = new THREE.SphereGeometry(1, 12, 10); ventre.scale(0.24, 0.2, 0.45); L.add(...C(ventre, clair), 0, -0.1, 0.03);
    L.add(...C(new THREE.CylinderGeometry(0.11, 0.16, 0.6, 10), brun), 0, 0.3, 0.48, 0, 0.75);
    const tete = new THREE.SphereGeometry(1, 12, 10); tete.scale(0.15, 0.15, 0.24); L.add(...C(tete, brun), 0, 0.55, 0.78);
    L.add(...C(new THREE.SphereGeometry(0.1, 10, 8), clair), 0, 0.5, 0.98);
    for (const s of [-1, 1]) {
      L.add(...C(new THREE.SphereGeometry(0.03, 8, 6), 0x1B1B20), s * 0.1, 0.62, 0.9); L.add(...C(new THREE.ConeGeometry(0.05, 0.16, 6), brun), s * 0.13, 0.7, 0.68, 0, 0, s * -1.1);
      L.add(...C(new THREE.CylinderGeometry(0.018, 0.026, 0.42, 5), bois), s * 0.12, 0.86, 0.66, 0, -0.35, s * -0.35);
      L.add(...C(new THREE.CylinderGeometry(0.014, 0.02, 0.2, 5), bois), s * 0.2, 1.0, 0.7, 0, 0.5, s * -0.6); L.add(...C(new THREE.CylinderGeometry(0.014, 0.02, 0.18, 5), bois), s * 0.15, 1.03, 0.58, 0, -0.9, s * -0.2); L.add(...C(new THREE.CylinderGeometry(0.012, 0.018, 0.16, 5), bois), s * 0.26, 0.92, 0.62, 0, -0.3, s * -1.2);
    }
    L.add(...C(new THREE.TorusGeometry(0.31, 0.035, 6, 18), 0xB3131B), 0, 0, 0.18); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.5; L.add(...C(new THREE.SphereGeometry(0.035, 6, 5), 0xE9BE55), Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.2); }
    L.add(...C(new THREE.SphereGeometry(0.07, 8, 6), clair), 0, 0.12, -0.56);
    L.poser(g, { recoit: false });
    if (nez) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), std({ color: 0xFF2A1A, emissive: 0xFF1A0A, emissiveIntensity: 2.4 })); n.position.set(0, 0.52, 1.08); g.add(n); const h = halo(0xFF4A3A, 0.9, 0.8); h.position.copy(n.position); g.add(h); }
    const pattes = []; for (const [px, pz] of [[-0.15, 0.36], [0.15, 0.36], [-0.15, -0.36], [0.15, -0.36]]) {
      const piv = new THREE.Group(); piv.position.set(px, -0.12, pz); piv.add(new THREE.Mesh(PATTE_RENNE(), F)); g.add(piv); pattes.push(piv);
    }
    g.userData.pattes = pattes; return g;
  }
  function traineau() {
    const g = new THREE.Group(), L = lot(), rouge = mat("laqueRouge");
    const prof = new THREE.Shape(); prof.moveTo(-1.1, 0.2); prof.lineTo(-1.18, 1.25); prof.quadraticCurveTo(-1.12, 1.48, -0.86, 1.32); prof.lineTo(-0.55, 0.98); prof.lineTo(0.55, 0.82); prof.quadraticCurveTo(0.98, 0.8, 1.08, 1.18); prof.quadraticCurveTo(1.18, 1.5, 0.92, 1.45); prof.quadraticCurveTo(0.8, 1.42, 0.86, 1.3); prof.lineTo(0.9, 0.42); prof.quadraticCurveTo(0.86, 0.2, 0.55, 0.2); prof.lineTo(-1.1, 0.2);
    const caisse = new THREE.ExtrudeGeometry(prof, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 8 }); caisse.translate(0, 0, -0.575); caisse.rotateY(-Math.PI / 2); L.add(caisse, rouge);
    for (const s of [-1, 1]) {
      const pts = [[-1.25, 0, 0], [0.6, 0, 0], [1.15, 0.12, 0], [1.42, 0.5, 0], [1.3, 0.78, 0], [1.12, 0.66, 0]].map(([zz, yy]) => new THREE.Vector3(s * 0.52, yy - 0.12, zz));
      L.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.045, 6, false), "or");
      for (const zz of [-0.8, 0, 0.6]) L.add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 5), "or", s * 0.52, 0.06, zz);
      L.add(new THREE.BoxGeometry(0.05, 0.08, 1.7), "or", s * 0.64, 0.86, -0.15, 0, -0.18);
    }
    // le Père Noël, assis à l'avant de la caisse
    const F = matFeutre(), C = (geo, hex) => [colore(geo, hex), F], manteau = 0xB3131B, blanc = 0xF7F5F0;
    const corps = [[0.38, 0], [0.42, 0.25], [0.4, 0.5], [0.36, 0.8], [0.25, 0.98], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x, y)); L.add(...C(new THREE.LatheGeometry(corps, 16), manteau), 0, 0.9, -0.05);
    L.add(...C(new THREE.TorusGeometry(0.4, 0.05, 6, 18), 0x1B1B20), 0, 1.22, -0.2, 0, Math.PI / 2); L.add(...C(new THREE.BoxGeometry(0.14, 0.12, 0.04), 0xE9BE55), 0, 1.22, 0.2);
    L.add(...C(new THREE.SphereGeometry(0.21, 14, 10), 0xEBC9A8), 0, 2.08, -0.2); L.add(...C(new THREE.SphereGeometry(0.045, 8, 6), 0xF09A8A), 0, 2.07, 0.02);
    for (const s of [-1, 1]) { L.add(...C(new THREE.SphereGeometry(0.022, 6, 5), 0x1B1B20), s * 0.07, 2.13, -0.02); L.add(...C(new THREE.SphereGeometry(0.06, 8, 6), blanc), s * 0.06, 2.0, -0.01); }
    const barbe = new THREE.IcosahedronGeometry(0.24, 2), pb = barbe.attributes.position; for (let k = 0; k < pb.count; k++) { const j = 0.8 + fbm(pb.getX(k) * 6, pb.getY(k) * 6 + pb.getZ(k) * 5, 3, 64) * 0.5; pb.setXYZ(k, pb.getX(k) * j, pb.getY(k) * j * 1.3, pb.getZ(k) * j * 0.8); } barbe.computeVertexNormals(); L.add(...C(barbe, blanc), 0, 1.86, -0.08);
    L.add(...C(new THREE.TorusGeometry(0.21, 0.06, 8, 18), blanc), 0, 2.2, -0.2, 0, Math.PI / 2); L.add(...C(new THREE.ConeGeometry(0.2, 0.5, 12), manteau), 0.05, 2.42, -0.28, 0, -0.5, -0.35); L.add(...C(new THREE.SphereGeometry(0.08, 8, 6), blanc), 0.22, 2.56, -0.45);
    L.add(...C(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), manteau), 0.3, 1.55, -0.02, 0, 1.1, -0.35); L.add(...C(new THREE.SphereGeometry(0.075, 8, 6), 0x1B1B20), 0.36, 1.42, 0.22);
    // la hotte pleine de cadeaux
    const sac = new THREE.SphereGeometry(0.42, 14, 10); sac.scale(1.05, 1.15, 0.9); L.add(...C(sac, 0x8A5E36), 0, 1.4, -0.92);
    for (let k = 0; k < 4; k++) cadeau(L, -0.22 + (k % 2) * 0.42, 1.74 + (k > 1 ? 0.05 : 0), -1.02 + (k > 1 ? 0.2 : -0.05), 0.22, 0.2, k, k + 1);
    L.poser(g, { recoit: false });
    const bras = new THREE.Group(); bras.position.set(-0.32, 1.7, -0.15); const mb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 8), mat("noelRouge")); mb.position.y = 0.25; bras.add(mb); const main = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat("noir")); main.position.y = 0.55; bras.add(main); g.add(bras); g.userData.bras = bras;
    // l'attelage : quatre rennes en paires, un cinquième en tête au nez rouge
    const rennes = [], reins = [];
    [[-0.45, 2.4], [0.45, 2.4], [-0.45, 3.85], [0.45, 3.85], [0, 5.3]].forEach(([x, z], i) => { const r = renne(i === 4); r.position.set(x, 0.85, z); r.userData.i = i; g.add(r); rennes.push(r); });
    const fil = mat("or"); for (const [x, z] of [[-0.45, 2.4], [0.45, 2.4], [0, 5.3]]) { const d = Math.hypot(x - (x > 0 ? 0.36 : -0.36), z - 0.22), c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d, 4), fil); c.position.set(x * 0.6, 1.2, (z + 0.22) / 2); c.rotation.x = Math.PI / 2 - 0.1; c.rotation.z = -x * 0.05; g.add(c); reins.push(c); }
    g.userData.rennes = rennes;
    if (Q !== "basse") { const h = halo(0xFFE2A0, 3.5, 0.35); h.position.set(0, 1.4, 0); g.add(h); }
    g.scale.setScalar(2.1); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });   // vole trop haut pour que son ombre se voie
    return g;
  }
  /* Le traîneau en (p) dans la direction (d) ; galop des rennes, bras qui salue */
  const _v = new THREE.Vector3();
  function placerTraineau(p, d, t) {
    const g = S.traineau; g.position.copy(p);
    const lh = Math.hypot(d.x, d.z) || 1, cap = Math.atan2(d.x, d.z), pente = Math.atan2(d.y, lh);
    const vir = S.capTr == null ? 0 : Math.atan2(Math.sin(cap - S.capTr), Math.cos(cap - S.capTr)); S.capTr = cap; S.roulis = melange(S.roulis || 0, Math.max(-0.4, Math.min(0.4, -vir * 30)), 0.05);
    g.rotation.set(-pente * 0.6, cap, S.roulis, "YXZ"); g.updateMatrixWorld();
    g.userData.rennes.forEach((r) => { const ph = t * 7 + r.userData.i * 1.3; r.position.y = 0.85 + Math.sin(ph) * 0.08; r.userData.pattes.forEach((pt, j) => (pt.rotation.x = (j < 2 ? 1 : -1) * (0.55 + Math.sin(ph + (j % 2) * 0.4) * 0.5))); });
    g.userData.bras.rotation.z = 0.6 + Math.sin(t * 6) * 0.35;
    // traînée d'étincelles dorées
    const T = S.traineeNoel; if (!T) return; const P = T.geometry.attributes.position.array;
    T.userData.reste = (T.userData.reste || 0) + 70 * (S.dtNoel || 0.016);
    while (T.userData.reste >= 1) { T.userData.reste -= 1; const i = T.userData.i = (T.userData.i + 1) % T.userData.n; _v.set((Math.random() - 0.5) * 1.4, 0.1 + Math.random() * 0.5, -1.4 - Math.random() * 0.8); g.localToWorld(_v); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z; T.userData.age[i] = 0; }
  }
  function majTrainee(dt) {
    const T = S.traineeNoel; if (!T) return; const a = T.geometry.attributes, P = a.position.array, A = a.alpha.array, age = T.userData.age;
    for (let i = 0; i < T.userData.n; i++) { age[i] += dt; const k = age[i] / 2.6; A[i] = k < 1 ? (1 - k) * (1 - k) : 0; P[i * 3 + 1] -= dt * 0.7; }
    a.position.needsUpdate = true; a.alpha.needsUpdate = true;
  }

  /* ---------- Hagrid tire le grand sapin de la Grande Salle, de la forêt jusqu'à la porte du château ---------- */
  const ROUTE_HAGRID = [[-40, 9.5], [-31, 8.6], [-25.5, 6.8], [-17.5, 4.6], [-11, -1], [-6.2, -8.5], [-2.6, -14.5], [-0.4, -19], [0, -21.2], [0, -24]];
  let pisteHagrid = null;
  function surPisteHagrid(x, z) {                      // une trouée dans la forêt pour le passage du convoi
    if (!NOEL) return false;
    pisteHagrid = pisteHagrid || new THREE.CatmullRomCurve3(ROUTE_HAGRID.map(([a, b]) => new THREE.Vector3(a, 0, b)), false, "centripetal").getSpacedPoints(90);
    return pisteHagrid.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 10.5);
  }
  function convoiHagrid() {
    const g = new THREE.Group(), h = construireHagrid({ lanterne: false }); h.rotation.x = 0.16; g.add(h);
    const nu = MAT.sapinNu || (MAT.sapinNu = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide })); nu.userData.lin = true;
    const s = new THREE.Mesh(conifere(6, 1.8, 7.6, 21), nu); s.castShadow = true; s.rotation.x = -Math.PI / 2 + 0.06; s.position.set(-0.15, 0.95, -1.6);
    const queue = new THREE.Group(); queue.add(s); g.add(queue);
    const corde = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), mat("corde")); g.add(corde);
    const a = new THREE.Vector3(-1.02, 1.12, 0.12), b = new THREE.Vector3(-0.15, 0.95, -1.75), m = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a);
    corde.position.copy(m); corde.scale.y = d.length(); corde.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.userData = { hagrid: h, queue }; scene.add(g);
    S.routeHagrid = new THREE.CatmullRomCurve3(ROUTE_HAGRID.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
    return g;
  }
  function placerConvoi(u, t) {
    const g = S.convoi; if (u < 0 || u > 1) { g.visible = false; return; } g.visible = true;
    const r = S.routeHagrid, p = r.getPointAt(u), d = r.getTangentAt(u), cap = Math.atan2(d.x, d.z);
    const y = hauteur(p.x, p.z) - 0.05, yq = hauteur(p.x - d.x * 7, p.z - d.z * 7);
    g.position.set(p.x, y, p.z); g.rotation.y = cap;
    g.userData.queue.rotation.x = -Math.atan2(yq - y, 7) * 0.9; g.userData.queue.rotation.z = Math.sin(t * 2.6) * 0.03;
    const h = g.userData.hagrid; h.position.y = Math.abs(Math.sin(t * 2.6)) * 0.09; h.rotation.z = Math.sin(t * 2.6) * 0.05;
  }

  /* ---------- Flocons qui tombent autour de la caméra ---------- */
  function coucheFlocons(n, taille, B, H, proche) {
    const P = new Float32Array(n * 3), V = new Float32Array(n);
    for (let i = 0; i < n; i++) { P[i * 3] = (rnd() - 0.5) * 2 * B[0] + B[1]; P[i * 3 + 1] = rnd() * H; P[i * 3 + 2] = (rnd() - 0.5) * 2 * B[2] + B[3]; V[i] = 1.1 + rnd() * 1.3; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dessin("halo"), color: 0xF4F7FF, size: taille, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, fog: false }));
    pts.material.userData.lin = true; pts.frustumCulled = false; pts.userData = { V, B, H, proche }; scene.add(pts); return pts;
  }
  function flocons() {
    const k = { haute: 1, moyenne: 0.7, basse: 0.32 }[Q];
    S.flocons = [coucheFlocons(Math.round(7000 * k), 0.36, [40, 0, 40, 0], 56, true),                  // autour de la caméra : gros flocons tout proches
      coucheFlocons(Math.round(14000 * k), 1.05, [105, 8, 95, -4], 75, false)];                           // sur tout le domaine : le rideau de neige vu de loin
  }
  function majFlocons(t, dt) {
    const c = camera.position, vx = Math.sin(t * 0.13) * 0.8 + 0.4;
    for (const f of S.flocons) {
      f.visible = !S.sous; if (!f.visible) continue;
      const a = f.geometry.attributes.position, P = a.array, { V, B, H, proche } = f.userData;
      const cx = proche ? c.x : B[1], cz = proche ? c.z : B[3], y0 = proche ? c.y - 32 : -2;
      for (let i = 0; i < V.length; i++) {
        let x = P[i * 3] + (Math.sin(t * 0.9 + i) * 0.35 + vx) * dt, y = P[i * 3 + 1] - V[i] * dt, z = P[i * 3 + 2] + Math.cos(t * 0.7 + i * 1.7) * 0.3 * dt;
        if (x - cx > B[0]) x -= 2 * B[0]; else if (x - cx < -B[0]) x += 2 * B[0];
        if (z - cz > B[2]) z -= 2 * B[2]; else if (z - cz < -B[2]) z += 2 * B[2];
        if (y < y0) y += H; else if (y > y0 + H) y -= H;
        P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      }
      a.needsUpdate = true;
    }
  }
  /* Bord du lac gelé : une couronne de glace au contour irrégulier, saupoudrée de neige */
  function glaceLac() {
    const n = 160, P = [], I = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, ri = 0.84 + fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, 3, 64) * 0.12; P.push(Math.cos(a) * ri, Math.sin(a) * ri, 0, Math.cos(a) * 1.03, Math.sin(a) * 1.03, 0); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = neiger(std({ color: 0xD4E4EE, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.94, envMapIntensity: 1.4 }), 0.75, 0.3);
    const glace = new THREE.Mesh(g, m); glace.rotation.x = -Math.PI / 2; glace.scale.set(18.5, 14.5, 1); glace.position.set(22, EAU + 0.025, 6); glace.renderOrder = 2; glace.receiveShadow = true; scene.add(glace);
  }
  /* Congères : bosses de neige un peu partout (hors sentier, lac, château) */
  function congeres() {
    const pts = [], prochesChemin = (x, z) => echantillonsChemin.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 6.5);
    for (let k = 0; k < 2500 && pts.length < 190; k++) {
      const x = -62 + rnd() * 128, z = -52 + rnd() * 108, y = hauteur(x, z);
      if (dansLac(x, z) || Math.hypot((x - 22) / 17, (z - 6) / 13) < 1.12 || Math.hypot(x / 1.25, z + 33) < 19 || surPlateau(x, z) || distVoie(x, z) < 3.5 || Math.hypot((x - 42) / 12.5, (z + 14) / 7.5) < 1.1 || y > 14 || prochesChemin(x, z) || surPisteHagrid(x, z) || VILLAGE.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < 3)) continue;
      pts.push([x, y, z]);
    }
    const m = std({ color: 0xF2F5FA, roughness: 0.9 }), im = new THREE.InstancedMesh(rocher(), m, pts.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), Yv = new THREE.Vector3(0, 1, 0);
    pts.forEach(([x, y, z], i) => { const r = 0.8 + rnd() * 2.2; q.setFromAxisAngle(Yv, rnd() * 6.28); s.set(r * (1 + rnd()), r * 0.32, r); v.set(x, y - r * 0.08, z); M4.compose(v, q, s); im.setMatrixAt(i, M4); });
    im.receiveShadow = true; im.castShadow = Q === "haute"; scene.add(im);
  }

  /* ---------- Mise en place de tout le décor ---------- */
  function construireNoel() {
    if (!NOEL) return;
    const b = hauteur(0, -33) - 0.6, LD = lot();
    // devant la Grande Salle : deux grands sapins, couronnes sur la porte et le pignon
    for (const s of [-1, 1]) { const x = s * 5.4, z = -19.4; sapinDecore(x, hauteur(x, z) - 0.1, z, 6.2, 1.9, 30 + s); }
    couronne(LD, 0, b + 2.55, -21.66, 0.52); couronne(LD, 0, b + 5.75, -21.78, 0.38);
    for (const x of [-3.3, 3.3]) couronne(LD, x, b + 6.1, -22.42, 0.34);
    // un sapin sur la place de Pré-au-Lard, un autre près de la cabane de Hagrid
    sapinDecore(55.5, hauteur(55.5, 13.5) - 0.1, 13.5, 5.2, 1.6, 41);
    sapinDecore(-17.2, hauteur(-17.2, 16.5) - 0.1, 16.5, 3.6, 1.15, 43, { cadeaux: 3 });
    // bonshommes de neige aux couleurs des quatre maisons
    [[-1.5, 24.5, "gry", 2.6], [-13.5, -6.5, "ser", 0.6], [46, 7, "pou", 3.4], [-29.5, 27.5, "sep", 1.2]].forEach(([x, z, m, r]) => bonhomme(x, z, m, r));
    // des lumières aux maisons du village
    VILLAGE.forEach(([x, z, r], i) => { const w = 2.6 + (i % 3) * 0.5, d = 2.5 + ((i + 1) % 2) * 0.5, h = 2.9 + (i % 2) * 0.7, y = hauteur(x, z) - 0.3 + h + 0.12, c = Math.cos(r), s = Math.sin(r), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
      const k = [P(-w / 2 - 0.2, -d / 2 - 0.2), P(w / 2 + 0.2, -d / 2 - 0.2), P(w / 2 + 0.2, d / 2 + 0.2), P(-w / 2 - 0.2, d / 2 + 0.2)]; for (let j = 0; j < 4; j++) guirlande(k[j][0], y, k[j][1], k[(j + 1) % 4][0], y, k[(j + 1) % 4][1], { portee: 1.3, creux: 0.18 }); });
    // le quai de la gare et le ponton
    { const [a, c] = PONTON; guirlande(a[0] - 0.75, EAU + 1.5, a[1], c[0] - 0.75, EAU + 1.5, c[1], { creux: 0.35 }); guirlande(a[0] + 0.75, EAU + 1.5, a[1], c[0] + 0.75, EAU + 1.5, c[1], { creux: 0.35 }); }
    LD.poser(scene, { recoit: false });
    flocons(); congeres(); glaceLac();
    S.traineau = traineau(); scene.add(S.traineau);
    const tr = pointsLueurs(170); tr.material.uniforms.uTaille.value = 0.5; tr.material.uniforms.uMin.value = 1.6; tr.userData = { n: 170, i: 0, age: new Float32Array(170).fill(9) };
    const C = tr.geometry.attributes.teinte.array, F = tr.geometry.attributes.phase.array; for (let i = 0; i < 170; i++) { C.set(i % 4 ? [1, 0.82, 0.4] : [1, 1, 0.9], i * 3); F[i] = Math.random(); }
    scene.add(tr); S.traineeNoel = tr;
    S.convoi = convoiHagrid();
    poserLumieres();
  }
  /* Le traîneau tourne autour du domaine ; Hagrid fait l'aller de la forêt au château en boucle */
  const CYCLE_HAGRID = 56, MARCHE_HAGRID = 42;
  function majNoel(t, dt, scn) {
    S.dtNoel = dt;
    if (S.matLueurs) { const u = S.matLueurs.uniforms; u.uTemps.value = t; u.uEchelle.value = renderer.domElement.height / 2; }
    if (S.traineeNoel) { const u = S.traineeNoel.material.uniforms; u.uTemps.value = t * 3; u.uEchelle.value = renderer.domElement.height / 2; }
    if (S.etoilesNoel) S.etoilesNoel.forEach((e, i) => (e.rotation.y = t * 0.9 + i));
    if (S.flocons) majFlocons(t, dt);
    if (S.traineau && scn !== "noel") {
      const a = S.traineauA != null ? S.traineauA : t * 0.085, p = new THREE.Vector3(6 + Math.cos(a) * 84, 44 + Math.sin(a * 2) * 6, -6 + Math.sin(a) * 68), d = new THREE.Vector3(-Math.sin(a) * 84, Math.cos(a * 2) * 12, Math.cos(a) * 68);
      placerTraineau(p, d, t);
    }
    majTrainee(dt);
    if (S.convoi && scn !== "noel") { const k = S.convoiU != null ? S.convoiU : (t % CYCLE_HAGRID) / MARCHE_HAGRID; placerConvoi(k > 1 ? -1 : k, t); }
  }
