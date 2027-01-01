/**
 * ASTRA Scene A — ASTRA CORE («Архитектура роста»)
 * Bespoke architectural 4-layer monolith:
 * - Instant high-DPI shaded Canvas2D isometric render on frame 0 (zero blank flash)
 * - Seamless upgrade to Three.js PBR anodized-graphite + frosted glass + light circuits on desktop
 * - Scroll-driven slab separation, interactive layers 01..04, restrained pointer parallax (<= 8 deg)
 */
(function (root) {
  "use strict";

  function mountCoreScene(stageEl, options) {
    if (!stageEl) return null;
    const opts = options || {};
    const LC = root.ASTRA_SCENE_CORE;
    const canvas = stageEl.querySelector("canvas");
    if (!canvas) return null;

    let activeLayer = 0;
    let scrollFactor = 0;
    let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let mode = "2d";
    let webgl = null;
    let loop = null;

    /* ---------- Crisp Canvas2D Architectural Renderer (Instant + Fallback) ---------- */
    const ctx2d = canvas.getContext("2d");

    function proj2d(w, h, yaw, pitch, scale, cx, cy) {
      const sy = Math.sin(yaw), cyaw = Math.cos(yaw);
      const sp = Math.sin(pitch), cp = Math.cos(pitch);
      return (pt) => {
        const x1 = pt[0] * cyaw - pt[2] * sy;
        const z1 = pt[0] * sy + pt[2] * cyaw;
        const y1 = pt[1] * cp - z1 * sp;
        const depth = pt[1] * sp + z1 * cp;
        const persp = 5.4 / (5.4 + depth * 0.16);
        return { x: cx + x1 * scale * persp, y: cy - y1 * scale * persp, z: depth };
      };
    }

    function boxFaces2d(x, y, z, w, h, d, proj, palette) {
      const pts = [
        [x - w / 2, y - h / 2, z - d / 2], [x + w / 2, y - h / 2, z - d / 2],
        [x + w / 2, y + h / 2, z - d / 2], [x - w / 2, y + h / 2, z - d / 2],
        [x - w / 2, y - h / 2, z + d / 2], [x + w / 2, y - h / 2, z + d / 2],
        [x + w / 2, y + h / 2, z + d / 2], [x - w / 2, y + h / 2, z + d / 2],
      ].map(proj);
      const idx = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [3, 2, 6, 7], [1, 5, 6, 2], [0, 3, 7, 4]];
      return idx.map((f, i) => {
        const poly = f.map((k) => pts[k]);
        return { poly, z: (poly[0].z + poly[1].z + poly[2].z + poly[3].z) / 4, fill: palette[i] };
      });
    }

    function draw2D(now) {
      if (!ctx2d || mode !== "2d") return;
      const rect = canvas.getBoundingClientRect();
      const dpr = LC.getCappedDpr();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx2d.clearRect(0, 0, w, h);
      const t = LC.isReducedMotion() ? 0 : now * 0.0004;
      const yaw = 0.66 + Math.sin(t) * 0.1 + pointer.x * 0.14;
      const pitch = 0.45 + pointer.y * 0.08;
      const scale = Math.min(w / 5.7, h / 5.6);
      const p = proj2d(w, h, yaw, pitch, scale, w * 0.5, h * 0.44);

      // Subtle architectural coordinate grid
      ctx2d.strokeStyle = "rgba(184, 243, 216, 0.08)";
      ctx2d.lineWidth = 1;
      for (let i = -3.5; i <= 3.5; i += 0.7) {
        const a = p([i, -1.85, -3.5]), b = p([i, -1.85, 3.5]);
        ctx2d.beginPath(); ctx2d.moveTo(a.x, a.y); ctx2d.lineTo(b.x, b.y); ctx2d.stroke();
        const c = p([-3.5, -1.85, i]), d = p([3.5, -1.85, i]);
        ctx2d.beginPath(); ctx2d.moveTo(c.x, c.y); ctx2d.lineTo(d.x, d.y); ctx2d.stroke();
      }

      const spread = 0.8 + scrollFactor * 0.24;
      const basePal = ["#18292c", "#122124", "#0a1518", "#2d4947", "#15272a", "#22393b"];
      const actPal = ["#2c5a52", "#1e4540", "#112c29", "#69b098", "#235049", "#427a6c"];

      const faces = [];
      faces.push(...boxFaces2d(0, -1.68, 0, 3.65, 0.14, 3.05, p, ["#142427", "#101e20", "#091315", "#243b3b", "#122023", "#1d3032"]));
      for (let k = 0; k < 4; k++) {
        const lift = k === activeLayer ? 0.12 : 0;
        const y = -1.16 + k * spread + lift;
        const sw = 3.12 - k * 0.18;
        const sd = 2.4 - k * 0.1;
        faces.push(...boxFaces2d(0, y, 0, sw, 0.26, sd, p, k === activeLayer ? actPal : basePal));
      }

      faces.sort((a, b) => b.z - a.z);
      faces.forEach((f) => {
        ctx2d.beginPath();
        f.poly.forEach((pt, idx) => (idx ? ctx2d.lineTo(pt.x, pt.y) : ctx2d.moveTo(pt.x, pt.y)));
        ctx2d.closePath();
        ctx2d.fillStyle = f.fill;
        ctx2d.fill();
        ctx2d.strokeStyle = "rgba(184, 243, 216, 0.28)";
        ctx2d.lineWidth = 1;
        ctx2d.stroke();
      });

      // Central vertical light conduit & per-layer mint circuit lines
      const b0 = p([0, -1.55, 0]), b1 = p([0, -1.16 + 3 * spread + 0.55, 0]);
      ctx2d.strokeStyle = "rgba(184, 243, 216, 0.45)";
      ctx2d.lineWidth = 1.8;
      ctx2d.beginPath(); ctx2d.moveTo(b0.x, b0.y); ctx2d.lineTo(b1.x, b1.y); ctx2d.stroke();

      for (let k = 0; k < 4; k++) {
        const lift = k === activeLayer ? 0.12 : 0;
        const y = -1.16 + k * spread + lift + 0.15;
        const sw = 3.12 - k * 0.18;
        const sd = 2.4 - k * 0.1;
        const route = [
          [-sw * 0.36, y, -sd * 0.28],
          [-sw * 0.36, y, sd * 0.26],
          [sw * 0.28, y, sd * 0.26],
          [sw * 0.28, y, -sd * 0.12],
          [0, y, -sd * 0.12],
        ].map(p);

        ctx2d.strokeStyle = k === activeLayer ? "#d4ff9c" : "rgba(184, 243, 216, 0.42)";
        ctx2d.lineWidth = k === activeLayer ? 2.2 : 1.1;
        ctx2d.beginPath();
        route.forEach((pt, idx) => (idx ? ctx2d.lineTo(pt.x, pt.y) : ctx2d.moveTo(pt.x, pt.y)));
        ctx2d.stroke();

        // Layer index numeral
        const lbl = p([sw * 0.54, y - 0.08, sd * 0.45]);
        ctx2d.fillStyle = k === activeLayer ? "#d4ff9c" : "#88aba2";
        ctx2d.font = "700 " + Math.max(11, Math.round(w / 58)) + "px ui-monospace, Consolas, monospace";
        ctx2d.fillText("0" + (k + 1), lbl.x + 8, lbl.y + 4);
      }
    }

    /* ---------- Three.js WebGL PBR Architectural Monolith Upgrade ---------- */
    function initWebGL(THREE) {
      // Replace 2d canvas cleanly with a fresh WebGL canvas (cannot get both contexts on one element)
      const glCanvas = document.createElement("canvas");
      glCanvas.setAttribute("role", "img");
      glCanvas.setAttribute("aria-label", canvas.getAttribute("aria-label") || "ASTRA CORE 3D");
      canvas.replaceWith(glCanvas);

      const rect = stageEl.getBoundingClientRect();
      const width = Math.max(300, rect.width);
      const height = Math.max(360, rect.height);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(5.4, 3.85, 6.4);
      camera.lookAt(0, 0.18, 0);

      const renderer = new THREE.WebGLRenderer({
        canvas: glCanvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(LC.getCappedDpr());
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);

      // Studio 3-point architectural lighting (restrained, sculptural)
      scene.add(new THREE.AmbientLight(0xd9ece6, 0.52));

      const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
      keyLight.position.set(6, 9, 6);
      scene.add(keyLight);

      const rimMint = new THREE.PointLight(0xb8f3d8, 2.2, 22);
      rimMint.position.set(-5, 3.5, 4);
      scene.add(rimMint);

      const underTeal = new THREE.PointLight(0x2dd4bf, 1.1, 16);
      underTeal.position.set(3, -3, -4);
      scene.add(underTeal);

      const metalTex = LC.createBrushedMetalTexture(THREE);
      const glowTex = LC.createGlowSpriteTex(THREE, "rgba(184,243,216,0.9)");

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // Drafting coordinate grid on plinth plane
      const gridHelper = new THREE.GridHelper(9.5, 18, 0x3b635c, 0x1d3133);
      gridHelper.position.y = -1.92;
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.42;
      rootGroup.add(gridHelper);

      // Pedestal plinth
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x142024,
        metalness: 0.72,
        roughness: 0.42,
        bumpMap: metalTex,
        bumpScale: 0.015,
      });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.16, 3.2), plinthMat);
      plinth.position.y = -1.82;
      rootGroup.add(plinth);

      // Central vertical translucent telemetry spine
      const spine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 3.85, 16),
        new THREE.MeshBasicMaterial({ color: 0xb8f3d8, transparent: true, opacity: 0.45 })
      );
      spine.position.y = 0.1;
      rootGroup.add(spine);

      // 4 Chamfered-look Anodized Slabs + Frosted Glass Interlayers + Circuit Packets
      const slabs = [];
      const packets = [];

      for (let k = 0; k < 4; k++) {
        const slabGroup = new THREE.Group();
        const sw = 3.2 - k * 0.22;
        const sd = 2.48 - k * 0.14;

        // Main machined graphite slab
        const slabMat = new THREE.MeshStandardMaterial({
          color: 0x19292d,
          emissive: 0x0b1f1c,
          emissiveIntensity: 0.2,
          metalness: 0.76,
          roughness: 0.34,
          bumpMap: metalTex,
          bumpScale: 0.012,
        });
        const slabGeo = new THREE.BoxGeometry(sw, 0.25, sd);
        const slabMesh = new THREE.Mesh(slabGeo, slabMat);
        slabGroup.add(slabMesh);

        // Crisp hairline edge wireframe
        const edgeMat = new THREE.LineBasicMaterial({
          color: 0x6ea895,
          transparent: true,
          opacity: 0.55,
        });
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), edgeMat);
        slabGroup.add(edges);

        // Frosted glass upper plate sitting cleanly above slab
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0x2a4f4a,
          emissive: 0x163832,
          emissiveIntensity: 0.25,
          metalness: 0.18,
          roughness: 0.15,
          transparent: true,
          opacity: 0.42,
        });
        const glassPlate = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.92, 0.04, sd * 0.9), glassMat);
        glassPlate.position.y = 0.145;
        slabGroup.add(glassPlate);

        // Engraved mint circuit path along top of slab
        const pts = [
          new THREE.Vector3(-sw * 0.36, 0.175, -sd * 0.28),
          new THREE.Vector3(-sw * 0.36, 0.175, sd * 0.26),
          new THREE.Vector3(sw * 0.28, 0.175, sd * 0.26),
          new THREE.Vector3(sw * 0.28, 0.175, -sd * 0.12),
          new THREE.Vector3(0, 0.175, -sd * 0.12),
        ];
        const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.08);
        const circuitMat = new THREE.LineBasicMaterial({
          color: 0xb8f3d8,
          transparent: true,
          opacity: 0.5,
        });
        const circuitLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
          circuitMat
        );
        slabGroup.add(circuitLine);

        // Travelling luminous telemetry packet on each slab
        const pkt = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xd4ff9c })
        );
        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xb8f3d8,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.scale.set(0.45, 0.45, 1);
        pkt.add(halo);
        slabGroup.add(pkt);
        packets.push({ mesh: pkt, curve, offset: k * 0.24, speed: 0.22 + k * 0.025 });

        slabGroup.position.y = -1.2 + k * 0.82;
        rootGroup.add(slabGroup);
        slabs.push({ group: slabGroup, slabMat, edgeMat, glassMat, circuitMat });
      }

      // Very restrained gallery dust motes (36 points)
      const moteCount = 36;
      const motePos = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 7.5;
        motePos[i * 3 + 1] = (Math.random() - 0.5) * 4.6;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
      const motes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({
          color: 0xb8f3d8,
          size: 0.05,
          transparent: true,
          opacity: 0.35,
        })
      );
      rootGroup.add(motes);

      const ro = new ResizeObserver(() => {
        const r = stageEl.getBoundingClientRect();
        const w = Math.max(280, r.width);
        const h = Math.max(320, r.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(LC.getCappedDpr());
        renderer.setSize(w, h, false);
      });
      ro.observe(stageEl);

      mode = "webgl";
      webgl = {
        elapsed: 0,
        render(dt) {
          const reduced = LC.isReducedMotion();
          this.elapsed += reduced ? 0 : dt;

          pointer.x += (pointer.tx - pointer.x) * 0.07;
          pointer.y += (pointer.ty - pointer.y) * 0.07;

          // Disciplined camera motion (<= 8 deg parallax)
          const baseYaw = 0.72 + (reduced ? 0 : Math.sin(this.elapsed * 0.35) * 0.14) + pointer.x * 0.14;
          const basePitch = 0.44 + pointer.y * 0.08 + scrollFactor * 0.08;
          const dist = 8.4;
          camera.position.x = Math.sin(baseYaw) * Math.cos(basePitch) * dist;
          camera.position.y = Math.sin(basePitch) * dist + 0.3;
          camera.position.z = Math.cos(baseYaw) * Math.cos(basePitch) * dist;
          camera.lookAt(0, 0.15, 0);

          const spread = 0.8 + scrollFactor * 0.28;
          slabs.forEach((s, k) => {
            const isAct = k === activeLayer;
            const targetY = -1.2 + k * spread + (isAct ? 0.15 : 0);
            s.group.position.y += (targetY - s.group.position.y) * 0.1;

            const targetScale = isAct ? 1.04 : 1.0;
            s.group.scale.x += (targetScale - s.group.scale.x) * 0.1;
            s.group.scale.z += (targetScale - s.group.scale.z) * 0.1;

            s.slabMat.emissive.setHex(isAct ? 0x164a40 : 0x091618);
            s.slabMat.emissiveIntensity = isAct ? 0.55 : 0.18;
            s.edgeMat.color.setHex(isAct ? 0xd4ff9c : 0x5c9080);
            s.edgeMat.opacity = isAct ? 0.95 : 0.42;
            s.circuitMat.color.setHex(isAct ? 0xd4ff9c : 0xb8f3d8);
            s.circuitMat.opacity = isAct ? 0.95 : 0.32;
            s.glassMat.opacity = isAct ? 0.56 : 0.28;
          });

          packets.forEach((pkt, idx) => {
            const u = (this.elapsed * pkt.speed + pkt.offset) % 1;
            pkt.mesh.position.copy(pkt.curve.getPoint(u));
            pkt.mesh.scale.setScalar(idx === activeLayer ? 1.35 : 0.85);
          });

          motes.rotation.y = this.elapsed * 0.04;
          renderer.render(scene, camera);
        },
        dispose() {
          ro.disconnect();
          renderer.dispose();
        },
      };
    }

    // Pointer parallax (desktop non-touch only, never hijacks scroll)
    stageEl.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = stageEl.getBoundingClientRect();
      pointer.tx = (e.clientX - r.left) / r.width - 0.5;
      pointer.ty = (e.clientY - r.top) / r.height - 0.5;
    });
    stageEl.addEventListener("pointerleave", () => {
      pointer.tx = 0;
      pointer.ty = 0;
    });

    // Scroll progress factor for Hero slab expansion (0..1)
    const onScroll = () => {
      const hero = stageEl.closest(".hero") || stageEl;
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height * 0.7, 360)));
      scrollFactor = progress;
      if (loop) loop.kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Start instant 2D frame immediately
    loop = LC.createLoop(stageEl, (dt, now) => {
      if (mode === "webgl" && webgl) {
        webgl.render(dt);
      } else {
        pointer.x += (pointer.tx - pointer.x) * 0.1;
        pointer.y += (pointer.ty - pointer.y) * 0.1;
        draw2D(now);
      }
    });

    // Lazy-upgrade to Three.js PBR on capable desktop viewports (non-blocking after LCP)
    if (!LC.isLowPowerMobile() && !LC.isReducedMotion() && LC.hasWebGL()) {
      setTimeout(() => {
        LC.loadThree()
          .then((THREE) => {
            initWebGL(THREE);
            if (loop) loop.kick();
          })
          .catch(() => {
            // Stay seamlessly on high-DPI Canvas2D architectural render
          });
      }, 120);
    }

    return {
      setLayer(idx) {
        activeLayer = Math.max(0, Math.min(3, Number(idx) || 0));
        if (loop) loop.kick();
      },
      dispose() {
        window.removeEventListener("scroll", onScroll);
        if (loop) loop.dispose();
        if (webgl) webgl.dispose();
      },
    };
  }

  root.ASTRA_CORE_SCENE = { mount: mountCoreScene };
})(typeof globalThis !== "undefined" ? globalThis : window);
