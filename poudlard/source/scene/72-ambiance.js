  /* ================= Ambiance : brume sur le lac, feuilles qui tombent, poussière dorée autour des étapes ================= */
  let brumeLac = [], feuilles = null, poussieres = null;
  function construireAmbiance() {
    if (Q === "basse" || PLATEAU) return;
    // 1. brume basse qui glisse lentement sur le lac
    const nb = Q === "haute" ? 16 : 10;
    for (let k = 0; k < nb; k++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dessin("nuage"), color: new THREE.Color(1.05, 1.08, 1.12), transparent: true, opacity: 0, depthWrite: false }));
      sp.material.userData.lin = true; const e = 8 + rnd() * 6; sp.scale.set(e * 2, e * 0.5, 1);
      sp.userData = { a: rnd() * Math.PI * 2, r: rnd() * 0.75, v: (0.012 + rnd() * 0.02) * (rnd() < 0.5 ? -1 : 1), h: EAU + 0.7 + rnd() * 0.8, o: 0.38 + rnd() * 0.2, ph: rnd() * 6 };
      scene.add(sp); brumeLac.push(sp);
    }
    // 2. feuilles d'automne qui tombent en tournoyant dans les bois (pas à Noël : il neige déjà)
    if (!NOEL) {
      const n = Q === "haute" ? 380 : 240, g = new THREE.PlaneGeometry(0.34, 0.22); g.translate(0.07, 0, 0);
      const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.75, emissive: 0x2a1406 }); m.userData.lin = true;
      feuilles = new THREE.InstancedMesh(g, m, n); feuilles.userData.f = [];
      const teintes = [0xC0612A, 0xD88A2E, 0xA8442A, 0xC9A23A, 0x8A5A2B, 0x9C7A34];
      for (let i = 0; i < n; i++) { feuilles.setColorAt(i, lin(teintes[i % teintes.length])); feuilles.userData.f.push(nouvelleFeuille({}, true)); }
      feuilles.instanceColor.needsUpdate = true; scene.add(feuilles);
    }
    // 3. poussière dorée qui monte doucement autour des étapes
    const parMarq = Q === "haute" ? 22 : 16, tot = marqueurs.length * parMarq, p = new Float32Array(tot * 3), b = [];
    marqueurs.forEach((mq, j) => { const c = mq.groupe.position; for (let k = 0; k < parMarq; k++) b.push({ x: c.x, y: c.y, z: c.z, a: rnd() * 6.3, r: 0.6 + rnd() * 1.1, ph: rnd(), v: 0.18 + rnd() * 0.2, w: 0.4 + rnd() * 0.6 }); });
    const gp = new THREE.BufferGeometry(); gp.setAttribute("position", new THREE.BufferAttribute(p, 3)); gp.userData.b = b;
    poussieres = new THREE.Points(gp, new THREE.PointsMaterial({ map: dessin("halo"), color: new THREE.Color(2.2, 1.7, 0.8), size: 0.55, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    poussieres.material.userData.lin = true; poussieres.frustumCulled = false; scene.add(poussieres); S.poussieres = poussieres;
  }
  function nouvelleFeuille(f, debut) {
    const x = -50 + rnd() * 32, z = 2 + rnd() * 34; f.x = x; f.z = z; f.sol = hauteur(x, z) + 0.05; f.y = f.sol + (debut ? rnd() * 7 : 6 + rnd() * 2);
    f.v = 0.5 + rnd() * 0.5; f.ph = rnd() * 6.3; f.rx = rnd() * 6.3; f.ry = rnd() * 6.3; f.w = 1.5 + rnd() * 2.5; f.pose = 0; return f;
  }
  const _o = new THREE.Object3D();
  function majAmbiance(t, dt) {
    brumeLac.forEach((sp) => { const u = sp.userData; u.a += u.v * dt; const r = 0.15 + u.r * 0.8;
      sp.position.set(22 + Math.cos(u.a) * r * 15, u.h + Math.sin(t * 0.3 + u.ph) * 0.15, 6 + Math.sin(u.a) * r * 11);
      sp.material.opacity = u.o * (S.nuit ? 1.4 : 1) * (0.75 + 0.25 * Math.sin(t * 0.2 + u.ph)); });
    if (feuilles) { const F = feuilles.userData.f;
      for (let i = 0; i < F.length; i++) { const f = F[i];
        if (f.y > f.sol) { f.y -= f.v * dt; f.x += Math.sin(t * 0.9 + f.ph) * dt * 0.6 + dt * 0.25; f.z += Math.cos(t * 0.7 + f.ph) * dt * 0.4; f.rx += f.w * dt; f.ry += f.w * 0.7 * dt; }
        else if ((f.pose += dt) > 6) nouvelleFeuille(f, false);
        const auSol = f.y <= f.sol; _o.position.set(f.x, Math.max(f.y, f.sol), f.z); _o.rotation.set(auSol ? -Math.PI / 2 : f.rx, f.ry, auSol ? 0 : Math.sin(t * 2 + f.ph) * 0.8);
        _o.scale.setScalar(auSol ? Math.max(0, 1 - Math.max(0, f.pose - 4) / 2) : 1); _o.updateMatrix(); feuilles.setMatrixAt(i, _o.matrix); }
      feuilles.instanceMatrix.needsUpdate = true; }
    if (poussieres) { const a = poussieres.geometry.attributes.position, b = poussieres.geometry.userData.b;
      for (let i = 0; i < b.length; i++) { const q = b[i], k = (t * q.v * 0.25 + q.ph) % 1, an = q.a + t * q.w * 0.5;
        a.array[i * 3] = q.x + Math.cos(an) * q.r; a.array[i * 3 + 1] = q.y + 0.2 + k * 3.2; a.array[i * 3 + 2] = q.z + Math.sin(an) * q.r; }
      a.needsUpdate = true; poussieres.material.opacity = 0.8 + 0.2 * Math.sin(t * 1.7); }
  }
