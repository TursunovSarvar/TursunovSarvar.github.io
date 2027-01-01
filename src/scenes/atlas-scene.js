/**
 * ASTRA Scene C — OPERATING ATLAS («Учебный центр как цифровая система»)
 * 7-module isometric architectural model synced live with Lab 03 thresholds:
 * - Instant shaded Canvas2D isometric model + lazy Three.js PBR architectural campus on desktop
 * - 7 distinct building silhouettes (Intake, Sales, Scheduling, Attendance, Finance, Support, Adoption)
 * - 3 camera presets (Isometric, Top Plan, Node Focus), keyboard + click picking
 */
(function (root) {
  "use strict";

  const NODE_COORDS = [
    [-2.05, -1.35], // 01 Intake
    [0.05, -1.45],  // 02 Sales
    [2.05, -1.15],  // 03 Scheduling
    [-1.45, 0.72],  // 04 Attendance
    [0.58, 0.86],   // 05 Finance
    [2.2, 0.65],    // 06 Support
    [0.0, 2.25],    // 07 Adoption
  ];

  const LINKS = [
    [0, 1], [1, 2], [1, 4], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0],
  ];

  const STATUS_HEX = {
    unknown: 0x7d918e,
    ok: 0xb8f3d8,
    exceeded: 0xf3bf76,
    critical: 0xff817c,
  };

  const STATUS_CSS = {
    unknown: "#7d918e",
    ok: "#b8f3d8",
    exceeded: "#f3bf76",
    critical: "#ff817c",
  };

  function mountAtlasScene(stageEl, options) {
    if (!stageEl) return null;
    const opts = options || {};
    const LC = root.ASTRA_SCENE_CORE;
    const canvas = stageEl.querySelector("canvas");
    if (!canvas) return null;

    let activeNode = 0;
    let camPreset = 0; // 0=Isometric, 1=Top Plan, 2=Node Focus
    let statuses = ["exceeded", "exceeded", "unknown", "critical", "critical", "unknown", "unknown"];
    let mode = "2d";
    let webgl = null;
    let loop = null;

    /* ---------- Crisp Isometric Canvas2D Renderer (Instant + Fallback) ---------- */
    const ctx2d = canvas.getContext("2d");

    function proj2d(w, h, yaw, pitch, scale, cx, cy) {
      const sy = Math.sin(yaw), cyaw = Math.cos(yaw);
      const sp = Math.sin(pitch), cp = Math.cos(pitch);
      return (pt) => {
        const x1 = pt[0] * cyaw - pt[2] * sy;
        const z1 = pt[0] * sy + pt[2] * cyaw;
        const y1 = pt[1] * cp - z1 * sp;
        const depth = pt[1] * sp + z1 * cp;
        const persp = 6.2 / (6.2 + depth * 0.14);
        return { x: cx + x1 * scale * persp, y: cy - y1 * scale * persp, z: depth };
      };
    }

    function box2d(x, y, z, w, h, d, proj, pal) {
      const pts = [
        [x - w / 2, y - h / 2, z - d / 2], [x + w / 2, y - h / 2, z - d / 2],
        [x + w / 2, y + h / 2, z - d / 2], [x - w / 2, y + h / 2, z - d / 2],
        [x - w / 2, y - h / 2, z + d / 2], [x + w / 2, y - h / 2, z + d / 2],
        [x + w / 2, y + h / 2, z + d / 2], [x - w / 2, y + h / 2, z + d / 2],
      ].map(proj);
      const idx = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [3, 2, 6, 7], [1, 5, 6, 2], [0, 3, 7, 4]];
      return idx.map((f, i) => {
        const poly = f.map((k) => pts[k]);
        return { poly, z: (poly[0].z + poly[1].z + poly[2].z + poly[3].z) / 4, fill: pal[i] };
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

      const drift = LC.isReducedMotion() ? 0 : Math.sin(now * 0.00025) * 0.06;
      const yaw = camPreset === 1 ? 0.04 : 0.68 + drift;
      const pitch = camPreset === 1 ? 1.18 : 0.54;
      const scale = Math.min(w / 7.6, h / 6.2);
      const p = proj2d(w, h, yaw, pitch, scale, w * 0.5, h * 0.54);

      // Platform plinth
      const baseFaces = box2d(0, -0.52, 0.35, 6.2, 0.16, 5.2, p, ["#16292c", "#112022", "#0b1618", "#27413f", "#142427", "#1e3436"]);
      baseFaces.sort((a, b) => b.z - a.z).forEach((f) => {
        ctx2d.beginPath();
        f.poly.forEach((pt, idx) => (idx ? ctx2d.lineTo(pt.x, pt.y) : ctx2d.moveTo(pt.x, pt.y)));
        ctx2d.closePath();
        ctx2d.fillStyle = f.fill;
        ctx2d.fill();
        ctx2d.strokeStyle = "rgba(184,243,216,0.22)";
        ctx2d.stroke();
      });

      // Conduits
      LINKS.forEach(([a, b]) => {
        const ca = NODE_COORDS[a], cb = NODE_COORDS[b];
        const pa = p([ca[0], -0.4, ca[1]]), pb = p([cb[0], -0.4, cb[1]]);
        const hi = a === activeNode || b === activeNode;
        ctx2d.strokeStyle = hi ? "#d4ff9c" : "rgba(184,243,216,0.34)";
        ctx2d.lineWidth = hi ? 2.4 : 1.1;
        ctx2d.beginPath(); ctx2d.moveTo(pa.x, pa.y); ctx2d.lineTo(pb.x, pb.y); ctx2d.stroke();
      });

      const faces = [];
      NODE_COORDS.forEach((c, idx) => {
        const isAct = idx === activeNode;
        const bh = isAct ? 1.45 : 0.72 + (idx % 3) * 0.18;
        const pal = isAct
          ? ["#33695f", "#224f48", "#153631", "#85cbb0", "#2d6057", "#488777"]
          : ["#223c3e", "#1a3032", "#102022", "#476f67", "#1e3638", "#2d4e4f"];
        faces.push(...box2d(c[0], -0.42 + bh / 2, c[1], 0.92, bh, 0.84, p, pal));
      });
      faces.sort((a, b) => b.z - a.z).forEach((f) => {
        ctx2d.beginPath();
        f.poly.forEach((pt, idx) => (idx ? ctx2d.lineTo(pt.x, pt.y) : ctx2d.moveTo(pt.x, pt.y)));
        ctx2d.closePath();
        ctx2d.fillStyle = f.fill;
        ctx2d.fill();
        ctx2d.strokeStyle = "rgba(184,243,216,0.3)";
        ctx2d.stroke();
      });

      NODE_COORDS.forEach((c, idx) => {
        const isAct = idx === activeNode;
        const bh = isAct ? 1.45 : 0.72 + (idx % 3) * 0.18;
        const pt = p([c[0], bh - 0.15, c[1]]);
        const stCol = STATUS_CSS[statuses[idx] || "unknown"];
        ctx2d.fillStyle = stCol;
        ctx2d.beginPath();
        ctx2d.arc(pt.x, pt.y, isAct ? 5.5 : 4, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.fillStyle = isAct ? "#d4ff9c" : "#adc0bc";
        ctx2d.font = "700 " + Math.max(11, Math.round(w / 56)) + "px ui-monospace, Consolas, monospace";
        ctx2d.fillText("0" + (idx + 1), pt.x + 8, pt.y - 4);
      });
    }

    /* ---------- Three.js WebGL 7-Module Architectural Campus ---------- */
    function initWebGL(THREE) {
      const glCanvas = document.createElement("canvas");
      glCanvas.setAttribute("role", "img");
      glCanvas.setAttribute("aria-label", canvas.getAttribute("aria-label") || "Operating Atlas 3D");
      canvas.replaceWith(glCanvas);

      const rect = stageEl.getBoundingClientRect();
      const width = Math.max(300, rect.width);
      const height = Math.max(320, rect.height);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(6.4, 5.4, 7.6);
      camera.lookAt(0, 0.1, 0.25);

      const renderer = new THREE.WebGLRenderer({
        canvas: glCanvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(LC.getCappedDpr());
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);

      scene.add(new THREE.AmbientLight(0xd9ece6, 0.58));
      const key = new THREE.DirectionalLight(0xfff4e0, 1.3);
      key.position.set(7, 11, 7);
      scene.add(key);
      const mintRim = new THREE.PointLight(0xb8f3d8, 1.9, 24);
      mintRim.position.set(-6, 4, 5);
      scene.add(mintRim);

      const metalTex = LC.createBrushedMetalTexture(THREE);
      const glowTex = LC.createGlowSpriteTex(THREE, "rgba(184,243,216,0.9)");

      const campus = new THREE.Group();
      scene.add(campus);

      // Architectural Plinth + Drafting Grid
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.2, 5.6),
        new THREE.MeshStandardMaterial({
          color: 0x132024,
          metalness: 0.72,
          roughness: 0.42,
          bumpMap: metalTex,
          bumpScale: 0.015,
        })
      );
      plinth.position.set(0, -0.5, 0.35);
      campus.add(plinth);

      const grid = new THREE.GridHelper(6.6, 14, 0x3b635c, 0x1c3032);
      grid.position.set(0, -0.39, 0.35);
      grid.material.transparent = true;
      grid.material.opacity = 0.36;
      campus.add(grid);

      // Build 7 Distinct Architectural Silhouettes
      const buildings = [];
      const pickables = [];

      NODE_COORDS.forEach((coord, idx) => {
        const grp = new THREE.Group();
        grp.position.set(coord[0], -0.4, coord[1]);

        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x1d3135,
          emissive: 0x0b1d1a,
          emissiveIntensity: 0.22,
          metalness: 0.68,
          roughness: 0.34,
          bumpMap: metalTex,
          bumpScale: 0.012,
        });

        // Distinct architectural form per module
        let mainGeo;
        if (idx === 0) {
          // 01 Intake: Reception canopy pavilion
          mainGeo = new THREE.BoxGeometry(1.15, 0.75, 0.85);
          const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 1.05), bodyMat);
          canopy.position.y = 0.82;
          grp.add(canopy);
        } else if (idx === 1) {
          // 02 Sales: Stepped twin tower
          mainGeo = new THREE.BoxGeometry(0.95, 1.15, 0.9);
          const upper = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.62), bodyMat);
          upper.position.y = 1.35;
          grp.add(upper);
        } else if (idx === 2) {
          // 03 Scheduling: Modular classroom grid wing
          mainGeo = new THREE.BoxGeometry(1.25, 0.85, 0.95);
        } else if (idx === 3) {
          // 04 Attendance: Octagonal check-in amphitheater
          mainGeo = new THREE.CylinderGeometry(0.58, 0.66, 0.95, 8);
        } else if (idx === 4) {
          // 05 Finance: Vaulted ledger pavilion
          mainGeo = new THREE.BoxGeometry(1.12, 1.05, 0.95);
        } else if (idx === 5) {
          // 06 Support: Communications tower
          mainGeo = new THREE.CylinderGeometry(0.38, 0.52, 1.25, 6);
        } else {
          // 07 Adoption: Elevated integration bridge block
          mainGeo = new THREE.BoxGeometry(1.42, 0.78, 0.72);
        }

        const mesh = new THREE.Mesh(mainGeo, bodyMat);
        mesh.geometry.computeBoundingBox();
        const mh = mesh.geometry.boundingBox.max.y - mesh.geometry.boundingBox.min.y;
        mesh.position.y = mh / 2;
        mesh.userData = { nodeIndex: idx };
        grp.add(mesh);
        pickables.push(mesh);

        const edgeMat = new THREE.LineBasicMaterial({ color: 0x6ea895, transparent: true, opacity: 0.45 });
        const wire = new THREE.LineSegments(new THREE.EdgesGeometry(mainGeo), edgeMat);
        wire.position.y = mh / 2;
        grp.add(wire);

        // Status Beacon Ring + Glowing Core floating cleanly above roof
        const beaconMat = new THREE.MeshBasicMaterial({ color: STATUS_HEX[statuses[idx] || "unknown"] });
        const beacon = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 10, 28), beaconMat);
        beacon.rotation.x = Math.PI / 2;
        beacon.position.y = mh + 0.32;
        grp.add(beacon);

        const beaconDot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), beaconMat);
        beaconDot.position.y = mh + 0.32;
        grp.add(beaconDot);

        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: STATUS_HEX[statuses[idx] || "unknown"],
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.scale.set(0.7, 0.7, 1);
        beaconDot.add(halo);

        campus.add(grp);
        buildings.push({ grp, bodyMat, edgeMat, beaconMat, halo, beacon, mh });
      });

      // Glowing Conduit Lines + Animated Data Packets between processes
      const conduits = [];
      const packets = [];
      LINKS.forEach(([a, b], idx) => {
        const ca = NODE_COORDS[a], cb = NODE_COORDS[b];
        const v0 = new THREE.Vector3(ca[0], -0.34, ca[1]);
        const v1 = new THREE.Vector3(cb[0], -0.34, cb[1]);
        const mid = v0.clone().lerp(v1, 0.5);
        mid.y = -0.22;
        const curve = new THREE.QuadraticBezierCurve3(v0, mid, v1);
        const lMat = new THREE.LineBasicMaterial({ color: 0xb8f3d8, transparent: true, opacity: 0.3 });
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)), lMat);
        campus.add(line);
        conduits.push({ a, b, mat: lMat });

        const pkt = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xd4ff9c })
        );
        campus.add(pkt);
        packets.push({ mesh: pkt, curve, offset: idx * 0.13, speed: 0.24 });
      });

      // Click picking directly on 3D campus buildings
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      glCanvas.addEventListener("click", (e) => {
        const r = glCanvas.getBoundingClientRect();
        ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.nodeIndex;
          activeNode = idx;
          if (typeof opts.onSelectNode === "function") opts.onSelectNode(idx);
          if (loop) loop.kick();
        }
      });

      const ro = new ResizeObserver(() => {
        const r = stageEl.getBoundingClientRect();
        const w = Math.max(260, r.width);
        const h = Math.max(300, r.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(LC.getCappedDpr());
        renderer.setSize(w, h, false);
      });
      ro.observe(stageEl);

      const camPosTarget = new THREE.Vector3(6.4, 5.4, 7.6);
      const lookTarget = new THREE.Vector3(0, 0.1, 0.25);
      const curLook = new THREE.Vector3(0, 0.1, 0.25);

      mode = "webgl";
      webgl = {
        elapsed: 0,
        render(dt) {
          const reduced = LC.isReducedMotion();
          this.elapsed += reduced ? 0 : dt;

          const activeCoord = NODE_COORDS[activeNode] || [0, 0];
          if (camPreset === 1) {
            camPosTarget.set(0.2, 9.6, 2.2);
            lookTarget.set(0, 0, 0.35);
          } else if (camPreset === 2) {
            camPosTarget.set(activeCoord[0] + 3.2, 3.2, activeCoord[1] + 4.1);
            lookTarget.set(activeCoord[0], 0.35, activeCoord[1]);
          } else {
            const sway = reduced ? 0 : Math.sin(this.elapsed * 0.25) * 0.55;
            camPosTarget.set(6.2 + sway, 5.2, 7.4);
            lookTarget.set(0, 0.1, 0.3);
          }

          camera.position.lerp(camPosTarget, 0.07);
          curLook.lerp(lookTarget, 0.08);
          camera.lookAt(curLook);

          buildings.forEach((b, idx) => {
            const isAct = idx === activeNode;
            const stHex = STATUS_HEX[statuses[idx] || "unknown"];
            b.beaconMat.color.setHex(stHex);
            b.halo.material.color.setHex(stHex);

            const targetY = isAct ? -0.22 : -0.4;
            b.grp.position.y += (targetY - b.grp.position.y) * 0.1;
            b.bodyMat.emissive.setHex(isAct ? 0x174c41 : 0x091618);
            b.bodyMat.emissiveIntensity = isAct ? 0.58 : 0.2;
            b.edgeMat.color.setHex(isAct ? 0xd4ff9c : stHex);
            b.edgeMat.opacity = isAct ? 0.95 : 0.4;
            b.beacon.rotation.z = this.elapsed * 0.8 + idx;
          });

          conduits.forEach((c) => {
            const hi = c.a === activeNode || c.b === activeNode;
            c.mat.color.setHex(hi ? 0xd4ff9c : 0xb8f3d8);
            c.mat.opacity = hi ? 0.85 : 0.24;
          });

          packets.forEach((p) => {
            const u = (this.elapsed * p.speed + p.offset) % 1;
            p.mesh.position.copy(p.curve.getPoint(u));
          });

          renderer.render(scene, camera);
        },
        dispose() {
          ro.disconnect();
          renderer.dispose();
        },
      };
    }

    loop = LC.createLoop(stageEl, (dt, now) => {
      if (mode === "webgl" && webgl) {
        webgl.render(dt);
      } else {
        draw2D(now);
      }
    });

    if (!LC.isLowPowerMobile() && !LC.isReducedMotion() && LC.hasWebGL()) {
      const upgradeObs = new IntersectionObserver(
        (entries) => {
          if (entries[0] && entries[0].isIntersecting) {
            upgradeObs.disconnect();
            LC.loadThree()
              .then((THREE) => {
                initWebGL(THREE);
                if (loop) loop.kick();
              })
              .catch(() => {});
          }
        },
        { rootMargin: "220px" }
      );
      upgradeObs.observe(stageEl);
    }

    return {
      setNode(idx) {
        activeNode = Math.max(0, Math.min(NODE_COORDS.length - 1, Number(idx) || 0));
        if (loop) loop.kick();
      },
      setCameraPreset(idx) {
        camPreset = Math.max(0, Math.min(2, Number(idx) || 0));
        if (loop) loop.kick();
      },
      setStatuses(nextStatuses) {
        if (Array.isArray(nextStatuses) && nextStatuses.length === 7) {
          statuses = nextStatuses.slice();
          if (loop) loop.kick();
        }
      },
      dispose() {
        if (loop) loop.dispose();
        if (webgl) webgl.dispose();
      },
    };
  }

  root.ASTRA_ATLAS_SCENE = { mount: mountAtlasScene };
})(typeof globalThis !== "undefined" ? globalThis : window);
