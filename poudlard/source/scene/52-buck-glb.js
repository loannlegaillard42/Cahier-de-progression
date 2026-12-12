
  /* ---------- Buck en vrai modèle 3D (modeles/buck_hippogriffe.glb) ----------
     L'ancien hippogriffe en formes simples reste affiché pendant le chargement (et si le chargement échoue),
     puis il est remplacé au même endroit. Les pièces du modèle sont regroupées par leur nom :
     tête (mouvement de tête), poitrine (respiration), aile gauche / droite (pivots à l'épaule), reste du corps. */
  const BUCK_HAUTEUR = 2.6;
  const BUCK_TETE = /^(craneau|front_tete|joue|cire_bec|bec_superieur|pointe_bec_crochu|orbite|iris|pupille|aigrette|plumes_joue|oreille)/;
  const BUCK_POITRINE = /^(torse_equine|poitrail|ventre|croupe)$/;
  const BUCK_AILE = /^(epaule_aile|voilure|remige|couverture)_(-1|1)(_|$)/;

  function buckGLB(provisoire) {
    const donnees = typeof MODELES !== "undefined" && MODELES.buck_hippogriffe;
    if (!donnees || !THREE.GLTFLoader || S.hippoAncien || S.hippoNouveau) { S.buckEtat = "formes"; return provisoire; }
    const hote = new THREE.Group();
    hote.add(provisoire); hote.userData.ailes = provisoire.userData.ailes; hote.userData.corps = provisoire.userData.corps;
    S.buckEtat = "chargement";
    let octets;
    try { const b = atob(donnees); octets = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) octets[i] = b.charCodeAt(i); }
    catch (e) { S.buckEtat = "echec"; return hote; }
    const echec = (e) => { S.buckEtat = "echec"; console.warn("Buck (GLB) : modèle non chargé, l'ancien hippogriffe reste affiché.", e); };
    try {
      new THREE.GLTFLoader().parse(octets.buffer, "", (gltf) => {
        try { const neuf = monterBuck(gltf.scene); hote.remove(provisoire); hote.add(neuf); hote.userData.ailes = neuf.userData.ailes; hote.userData.corps = neuf.userData.corps; hote.userData.anim = neuf.userData.anim; S.buckEtat = "glb"; }
        catch (e) { echec(e); }
      }, echec);
    } catch (e) { echec(e); }
    return hote;
  }

  /* Regroupe les 129 pièces en 5 objets (une seule matière à couleurs par sommet) et pose les pivots */
  function monterBuck(racine) {
    racine.updateMatrixWorld(true);
    const boite = new THREE.Box3().setFromObject(racine), k = BUCK_HAUTEUR / (boite.max.y - boite.min.y);
    const PIV = { tete: new THREE.Vector3(1.05, 2.45, 0), poitrine: new THREE.Vector3(0, 1.62, 0), corps: new THREE.Vector3(0, 0, 0), aile1: new THREE.Vector3(0.35, 2.12, 0.32), "aile-1": new THREE.Vector3(0.35, 2.12, -0.32) };
    const lots = {};
    racine.traverse((o) => {
      if (!o.isMesh) return;
      const nom = o.name || "", a = nom.match(BUCK_AILE);
      const part = a ? "aile" + a[2] : BUCK_TETE.test(nom) ? "tete" : BUCK_POITRINE.test(nom) ? "poitrine" : "corps";
      const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); g.translate(-PIV[part].x, -PIV[part].y - boite.min.y, -PIV[part].z);   // pattes posées au sol (y = 0)
      g.deleteAttribute("normal"); g.computeVertexNormals();
      const c = ((o.material && o.material.color) || new THREE.Color(1, 1, 1)).clone().convertSRGBToLinear(), n = g.attributes.position.count, col = new Float32Array(n * 3);   // l'export (trimesh) écrit les couleurs du peintre telles quelles : on les linéarise comme le reste de la scène
      for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      (lots[part] = lots[part] || []).push(g);
    });
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }); mat.userData.lin = true;
    const g = new THREE.Group(), corps = new THREE.Group(), modele = new THREE.Group(); g.add(corps); corps.add(modele); modele.scale.setScalar(k);
    const piece = (part) => { const p = new THREE.Group(); p.position.copy(PIV[part]); if (lots[part]) p.add(new THREE.Mesh(fusion(lots[part]), mat)); modele.add(p); return p; };
    piece("corps"); const poitrine = piece("poitrine"), tete = piece("tete");
    const ailes = [-1, 1].map((s) => {
      const piv = piece("aile" + s); piv.userData.s = s;
      /* même commande que l'ancien modèle (85-cinema.js) : angle -0.9 et ouverture 0.35 = ailes repliées (pose du modèle) */
      piv.userData.regler = (angle, ouverture) => {
        const f = Math.max(0, Math.min(1, (ouverture - 0.35) / 0.65));
        piv.rotation.y = s * f * 1.45;                       // l'aile se déplie vers l'extérieur
        piv.rotation.x = -s * (angle - 0.15) * 0.85 * f;     // battement autour de l'épaule
        piv.scale.setScalar(1 + 0.3 * f);
      };
      return piv;
    });
    g.userData.ailes = ailes; g.userData.corps = corps;
    /* respiration légère et mouvements de tête (appelé par la boucle d'animation) */
    g.userData.anim = (t, enScene) => {
      const r = Math.sin(t * 1.7); poitrine.scale.set(1, 1 + 0.014 * r, 1 + 0.022 * r);
      if (enScene) { tete.rotation.y *= 0.9; tete.rotation.z *= 0.9; return; }
      tete.rotation.y = 0.32 * Math.sin(t * 0.47) + 0.08 * Math.sin(t * 1.9);
      tete.rotation.z = 0.07 * Math.sin(t * 0.83) - 0.04 * Math.max(0, Math.sin(t * 0.31));
    };
    return ombres(g);
  }
