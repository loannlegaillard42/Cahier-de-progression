  /* ---------- Le fond du lac et le calmar géant ---------- */
  let calmarG, bras = [], algues, poissons = [], bulles, fondLac = -7;
  function construireLac() {
    fondLac = hauteur(23, 2);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5FD6A0, emissive: 0x2FAA72, emissiveIntensity: 1.1, transparent: true, opacity: 0.5, roughness: 0.05, envMapIntensity: 1.5 }));
    dome.position.set(23, fondLac + 0.1, 2); scene.add(dome);
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.6, 20), mat("pierreSombre")); socle.position.set(23, fondLac, 2); scene.add(socle);
    const colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, -fondLac - 2.6, 10), mat("pierreSombre")); colonne.position.set(23, (fondLac + 3.1 + 0.35) / 2, 2); scene.add(colonne);
    const porte = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6), new THREE.MeshBasicMaterial({ color: 0xB8FFD8 })); porte.position.set(23, fondLac + 0.9, 5.05); scene.add(porte);
    const n = 46; algues = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 1, 7, 4), new THREE.MeshStandardMaterial({ color: 0x1F5A32 }), n); algues.userData.base = [];
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = 4.2 + rnd() * 7; const x = 23 + Math.cos(a) * r, z = 2 + Math.sin(a) * r; if (!dansLac(x, z)) { algues.userData.base.push(null); continue; } algues.userData.base.push([x, hauteur(x, z), z, 2.5 + rnd() * 3, rnd() * 6]); }
    majAlgues(0); scene.add(algues);
    const mp = new THREE.MeshStandardMaterial({ color: 0xBFD3DA, metalness: 0.6, roughness: 0.3 });
    for (let k = 0; k < 12; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 4), mp); p.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(p); g.userData = { r: 4.5 + rnd() * 2.5, h: fondLac + 1.5 + rnd() * 3, v: 0.5 + rnd() * 0.4, p: rnd() * 6 }; scene.add(g); poissons.push(g); }
    const nbu = 70, pb = new Float32Array(nbu * 3); for (let i = 0; i < nbu; i++) { pb[i * 3] = 23 + (rnd() - 0.5) * 6; pb[i * 3 + 1] = fondLac + rnd() * 6; pb[i * 3 + 2] = 2 + (rnd() - 0.5) * 6; }
    const gb = new THREE.BufferGeometry(); gb.setAttribute("position", new THREE.BufferAttribute(pb, 3));
    bulles = new THREE.Points(gb, new THREE.PointsMaterial({ color: 0xDFFFF0, size: 0.14, transparent: true, opacity: 0.8, depthWrite: false })); scene.add(bulles);
    majPoissons(0);
    // le calmar géant : couché à la surface, à moitié immergé, grands yeux ronds
    calmarG = new THREE.Group();
    const peauTex = toile(256, 256, (g) => { g.fillStyle = "#4F6E73"; g.fillRect(0, 0, 256, 256); const r = MONDE_RND(77); for (let k = 0; k < 260; k++) { const x = r() * 256, y = r() * 256, ra = 2 + r() * 7; g.fillStyle = r() < 0.6 ? "rgba(36,58,66,.55)" : "rgba(150,180,170,.35)"; g.beginPath(); g.arc(x, y, ra, 0, 6.29); g.fill(); } }, { repete: true });
    const peau = std({ map: peauTex, color: 0xFFFFFF, roughness: 0.42, metalness: 0.02, envMapIntensity: 1.1 }), ventre = std({ color: 0xC9D6CC, roughness: 0.5 });
    const corps = new THREE.SphereGeometry(1, 36, 24); corps.scale(1.45, 1.0, 3.3); const manteau = new THREE.Mesh(corps, peau); manteau.position.set(0, 0.05, -3.3); calmarG.add(manteau);
    const fin = new THREE.SphereGeometry(1, 24, 12); fin.scale(2.6, 0.12, 1.25); const nag = new THREE.Mesh(fin, peau); nag.position.set(0, 0.35, -5.6); calmarG.add(nag);
    const tete = new THREE.SphereGeometry(1, 32, 22); tete.scale(1.35, 1.0, 1.15); const mt = new THREE.Mesh(tete, peau); mt.position.set(0, 0.1, 0.2); calmarG.add(mt);
    const dessous = new THREE.SphereGeometry(1, 24, 16); dessous.scale(1.3, 0.55, 1.0); const md = new THREE.Mesh(dessous, ventre); md.position.set(0, -0.35, 0.75); calmarG.add(md);
    const blanc = std({ color: 0xF6F1E4, roughness: 0.2 }), iris = std({ color: 0xE6A93A, emissive: 0x6A4208, emissiveIntensity: 0.5, roughness: 0.15 }), noirE = std({ color: 0x0E0E12, roughness: 0.1 }), eclatE = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.95, 0.6, 0.8); g.rotation.y = s * 0.42;
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), blanc); g.add(o);
      const i = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16), iris); i.position.z = 0.24; g.add(i);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), noirE); p.position.z = 0.39; g.add(p);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), eclatE); e.position.set(0.1, 0.12, 0.57); g.add(e);
      const paup = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.07, 8, 24, Math.PI), peau); paup.rotation.z = 0.12; paup.position.z = 0.04; g.add(paup);
      calmarG.add(g);
    }
    const mb = std({ map: peauTex, color: 0xD8E2DE, roughness: 0.65, envMapIntensity: 0.6, side: THREE.DoubleSide });
    for (let j = 0; j < 10; j++) {
      const longs = j >= 8, n = longs ? 34 : 22;
      const geo = new THREE.CylinderGeometry(1, 1, 1, 8, n - 1, true); const m = new THREE.Mesh(geo, mb); m.frustumCulled = false; calmarG.add(m);
      bras.push({ m, n, longs, j, ang: longs ? (j === 8 ? -0.55 : 0.55) : -1.05 + (j / 7) * 2.1 });
    }
    calmarG.scale.setScalar(1.25); calmarG.position.set(16, -12, 11); calmarG.visible = false; calmarG.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(calmarG); S.calmar = calmarG;
    S.rides = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 40), new THREE.MeshBasicMaterial({ color: 0xDCEBFF, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(16, EAU + 0.03, 11); scene.add(r); return r; });
  }
  function majAlgues(t) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
    algues.userData.base.forEach((b, i) => { if (!b) { m.makeScale(0, 0, 0); algues.setMatrixAt(i, m); return; } const [x, y, z, h, ph] = b; e.set(Math.sin(t * 1.3 + ph) * 0.18, 0, Math.cos(t * 1.1 + ph) * 0.18); q.setFromEuler(e); s.set(1, h, 1); v.set(x, y + h / 2, z); m.compose(v, q, s); algues.setMatrixAt(i, m); });
    algues.instanceMatrix.needsUpdate = true;
  }
  function majPoissons(t) { poissons.forEach((g) => { const d = g.userData; const a = t * d.v + d.p; g.position.set(23 + Math.cos(a) * d.r, d.h + Math.sin(t * 1.4 + d.p) * 0.3, 2 + Math.sin(a) * d.r); g.rotation.y = -a; }); }
  /* Bras en tubes effilés : chaque frame recalcule leurs sommets (ondulation, salut du long tentacule) */
  function majCalmar(t, hauteurSortie, salut) {
    calmarG.position.y = hauteurSortie; calmarG.rotation.set(0.16, -0.98 + Math.sin(t * 0.4) * 0.1, Math.sin(t * 0.7) * 0.03);
    const P = [], T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    bras.forEach((b) => {
      const pos = b.m.geometry.attributes.position, lg = b.longs ? 5.6 : 3.4; P.length = 0;
      let x = Math.sin(b.ang) * 0.9, z = 1.1, y = 0.05, cap = b.ang, monte = 0;
      for (let k = 0; k < b.n; k++) {
        P.push(new THREE.Vector3(x, y, z)); const f = k / (b.n - 1), pas = lg / (b.n - 1);
        cap += 0.05 * Math.sin(t * 1.8 + b.j * 1.7 - k * 0.35) + (b.longs ? 0 : Math.sign(b.ang || 0.01) * 0.012);
        if (b.longs && f > 0.7) cap += 0.2;                                     // l'extrémité s'enroule en crosse
        x += Math.sin(cap) * pas; z += Math.cos(cap) * pas * 0.9;
        // les deux longs tentacules sortent de l'eau en arche ; l'un fait coucou
        y = b.longs ? 0.05 + Math.sin(Math.min(1, f * 1.25) * Math.PI) * (b.j === 8 ? 2.0 + salut * 0.8 * f : 1.2) + (f > 0.8 ? Math.sin(t * 3 + b.j) * 0.15 : 0)
          : 0.15 + Math.sin(t * 1.5 + k * 0.4 + b.j) * 0.07 + (f > 0.7 ? (f - 0.7) * 1.2 : 0);
      }
      const R = (f) => (b.longs ? (f > 0.75 ? 0.17 + Math.sin((f - 0.75) / 0.25 * Math.PI) * 0.1 : 0.2 - f * 0.08) : 0.3 * (1 - f) + 0.03);
      for (let k = 0; k < b.n; k++) {
        const a = P[Math.max(0, k - 1)], c = P[Math.min(b.n - 1, k + 1)]; T.subVectors(c, a).normalize(); N.crossVectors(T, up); if (N.lengthSq() < 1e-4) N.set(1, 0, 0); N.normalize(); B.crossVectors(N, T);
        const r = R(k / (b.n - 1)), row = b.n - 1 - k;
        for (let i = 0; i <= 8; i++) { const th = (i / 8) * Math.PI * 2, idx = row * 9 + i; pos.setXYZ(idx, P[k].x + (N.x * Math.cos(th) + B.x * Math.sin(th)) * r, P[k].y + (N.y * Math.cos(th) + B.y * Math.sin(th)) * r, P[k].z + (N.z * Math.cos(th) + B.z * Math.sin(th)) * r); }
      }
      pos.needsUpdate = true; b.m.geometry.computeVertexNormals();
    });
  }


