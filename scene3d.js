/**
 * Sarvar Tursunov — v3 Interactive 3D Engine (Three.js / WebGL)
 * 1) HeroScene3D:
 *    - Stylized 3D Flying Sarvar Avatar (real face portrait inside sleek Cyber-Pilot visor,
 *      articulated limbs, twin plasma jetpack with 3D exhaust trail, floating 3D holographic
 *      CRM dashboard, cursor head-tracking, click-to-fly & 360° flip/wave trick!)
 *    - Morphing Obsidian / Solar Gold / Electric Violet / Cyber Mint 3D Constellation
 * 2) EcosystemScene3D:
 *    - 360° Draggable 3D Client Galaxy (thecrm.uz <-> Nekov School, My School, Grant Edu, Qorakol Ziyo)
 */
(function () {
  "use strict";

  const isReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isMobileViewport = () => window.innerWidth < 768;

  function createGlowTexture(innerRgba, midRgba) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.24, innerRgba || "rgba(245,158,11,0.85)");
    grad.addColorStop(0.58, midRgba || "rgba(168,85,247,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Loads Sarvar's real photo, tightly crops onto his face with crisp studio framing
   * and subtle warm rim vignette so it looks super sharp inside the 3D visor.
   */
  function createFaceTexture(src, onReady) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Clean warm placeholder until image finishes loading
    const bg = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size / 2);
    bg.addColorStop(0, "#2b2147");
    bg.addColorStop(1, "#120d21");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Portrait crop tuned closely onto Sarvar's face inside his 600x600 headshot
      const w = img.naturalWidth || 600;
      const h = img.naturalHeight || 600;
      const cropW = w * 0.66;
      const cropH = h * 0.66;
      const cropX = (w - cropW) * 0.5;
      const cropY = h * 0.1;
      ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, size, size);

      // Clean subtle warm-obsidian edge framing only at outer 14% so face stays 100% vivid
      const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.39, size / 2, size / 2, size * 0.5);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(0.84, "rgba(245,158,11,0.06)");
      vig.addColorStop(1, "rgba(18,12,34,0.45)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();
      tex.needsUpdate = true;
      if (typeof onReady === "function") onReady(tex);
    };
    img.src = src;
    return tex;
  }

  /* =========================================================================
     Stylized 3D Flying Sarvar Avatar Builder
     ========================================================================= */
  class SarvarAvatar3D {
    constructor(faceSrc, glowTex) {
      this.group = new THREE.Group();
      this.pickables = [];
      this.action = "cruise"; // 'cruise' | 'work' | 'trick'
      this.trickTimer = 0;
      this.waveAmount = 0;

      // Materials — High-craft Matte Obsidian Suit + Solar Gold Trim + Cyber Mint Core
      const suitDark = new THREE.MeshStandardMaterial({
        color: 0x1e1933,
        metalness: 0.42,
        roughness: 0.38,
      });
      const suitLight = new THREE.MeshStandardMaterial({
        color: 0xf4efe6,
        metalness: 0.18,
        roughness: 0.36,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.18,
      });
      const violetMat = new THREE.MeshStandardMaterial({
        color: 0x9333ea,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.4,
        metalness: 0.55,
        roughness: 0.25,
      });
      const mintGlowMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
      const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

      this.bodyRoot = new THREE.Group();
      this.group.add(this.bodyRoot);

      // --- 1. HEAD + TRUE OPEN-FACE CYBER-PILOT HELMET + SARVAR'S REAL FACE ---
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 1.18, 0);
      this.bodyRoot.add(this.headGroup);

      // Open-face sculpted spherical dome: opening faces straight +Z at z = +0.447, r = 0.615
      const helmetGeo = new THREE.SphereGeometry(0.76, 36, 36, 0, Math.PI * 2, 0, Math.PI * 0.7);
      const helmetShell = new THREE.Mesh(helmetGeo, suitLight);
      helmetShell.rotation.x = -Math.PI / 2;
      this.headGroup.add(helmetShell);
      this.pickables.push(helmetShell);

      // Solid dark inner backing disc directly behind face so helmet interior never shows
      const innerBack = new THREE.Mesh(new THREE.CircleGeometry(0.61, 48), suitDark);
      innerBack.position.set(0, 0, 0.445);
      this.headGroup.add(innerBack);

      // Solar Gold Visor Bezel Ring sitting flush on the open aperture rim
      const visorRing = new THREE.Mesh(new THREE.TorusGeometry(0.615, 0.058, 16, 48), goldMat);
      visorRing.position.set(0, 0, 0.455);
      this.headGroup.add(visorRing);

      // Inner Cyber Mint HUD Ring
      const hudRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.575, 0.014, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.82 })
      );
      hudRing.position.set(0, 0, 0.495);
      this.headGroup.add(hudRing);

      // SARVAR'S REAL FACE DISC — 100% unobstructed in front of the open aperture!
      const faceTex = createFaceTexture(faceSrc);
      const faceGeo = new THREE.CircleGeometry(0.572, 64);
      const faceMat = new THREE.MeshBasicMaterial({
        map: faceTex,
        transparent: true,
      });
      this.faceMesh = new THREE.Mesh(faceGeo, faceMat);
      this.faceMesh.position.set(0, 0, 0.485);
      this.headGroup.add(this.faceMesh);
      this.pickables.push(this.faceMesh);

      // Ear comms pods (Left & Right) + Mini Tech Antenna
      [-1, 1].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 20), suitDark);
        pod.rotation.z = Math.PI / 2;
        pod.position.set(side * 0.75, 0.04, 0.02);
        this.headGroup.add(pod);

        const podLight = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 10, 24), mintGlowMat);
        podLight.rotation.y = Math.PI / 2;
        podLight.position.set(side * 0.825, 0.04, 0.02);
        this.headGroup.add(podLight);
      });

      const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.34, 8), goldMat);
      antennaStem.position.set(0.68, 0.36, -0.04);
      antennaStem.rotation.z = -0.22;
      this.headGroup.add(antennaStem);

      this.beaconTip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), mintGlowMat);
      this.beaconTip.position.set(0.72, 0.53, -0.04);
      this.headGroup.add(this.beaconTip);

      // --- 2. TORSO + CHEST REACTOR + GOLDEN COLLAR ---
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 14, 32), goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.44, 0);
      this.bodyRoot.add(collar);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.96, 24), suitDark);
      torso.position.set(0, -0.06, 0);
      torso.scale.set(1.08, 1.0, 0.78);
      this.bodyRoot.add(torso);
      this.pickables.push(torso);

      // Chest tech vest plate
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.16), suitLight);
      vest.position.set(0, 0.04, 0.31);
      this.bodyRoot.add(vest);

      // Glowing CRM Reactor Core on chest
      const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 12, 28), goldMat);
      chestRing.position.set(0, 0.08, 0.4);
      this.bodyRoot.add(chestRing);

      this.chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mintGlowMat);
      this.chestCore.position.set(0, 0.08, 0.41);
      this.bodyRoot.add(this.chestCore);

      // Belt accent
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.4, 0.12, 24), violetMat);
      belt.position.set(0, -0.49, 0);
      belt.scale.set(1.06, 1, 0.79);
      this.bodyRoot.add(belt);

      // --- 3. ARTICULATED ARMS (LEFT & RIGHT) ---
      const makeArm = (side) => {
        const shoulder = new THREE.Group();
        shoulder.position.set(side * 0.62, 0.28, 0);

        const shoulderPad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), goldMat);
        shoulder.add(shoulderPad);

        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.105, 0.48, 14), suitLight);
        upperArm.position.set(0, -0.26, 0);
        shoulder.add(upperArm);

        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 20), mintGlowMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, -0.5, 0);
        shoulder.add(cuff);

        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), suitDark);
        hand.position.set(0, -0.6, 0.04);
        shoulder.add(hand);

        this.bodyRoot.add(shoulder);
        return shoulder;
      };

      this.leftArm = makeArm(-1);
      this.rightArm = makeArm(1);

      // --- 4. ARTICULATED LEGS + FUTURISTIC SNEAKERS ---
      const makeLeg = (side) => {
        const hip = new THREE.Group();
        hip.position.set(side * 0.23, -0.56, 0);

        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.115, 0.66, 16), suitDark);
        leg.position.set(0, -0.33, 0);
        hip.add(leg);

        const kneeRing = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.02, 8, 20), goldMat);
        kneeRing.rotation.x = Math.PI / 2;
        kneeRing.position.set(0, -0.35, 0);
        hip.add(kneeRing);

        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.42), suitLight);
        shoe.position.set(0, -0.71, 0.09);
        hip.add(shoe);

        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 0.44), amberGlowMat);
        sole.position.set(0, -0.8, 0.09);
        hip.add(sole);

        this.bodyRoot.add(hip);
        return hip;
      };

      this.leftLeg = makeLeg(-1);
      this.rightLeg = makeLeg(1);

      // --- 5. TWIN-THRUSTER PLASMA JETPACK ---
      this.jetpack = new THREE.Group();
      this.jetpack.position.set(0, 0.02, -0.45);
      this.bodyRoot.add(this.jetpack);

      const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.28), suitDark);
      this.jetpack.add(packBody);

      const packTrim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.31), goldMat);
      packTrim.position.set(0, 0.14, -0.02);
      this.jetpack.add(packTrim);

      this.flames = [];
      this.nozzleOffsets = [new THREE.Vector3(-0.22, -0.52, -0.47), new THREE.Vector3(0.22, -0.52, -0.47)];

      [-0.22, 0.22].forEach((nx) => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.62, 16), violetMat);
        tank.position.set(nx, -0.02, -0.06);
        this.jetpack.add(tank);

        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.16, 16), goldMat);
        nozzle.position.set(nx, -0.38, -0.06);
        this.jetpack.add(nozzle);

        // Plasma flame cone
        const flameGeo = new THREE.ConeGeometry(0.11, 0.68, 14);
        flameGeo.translate(0, -0.34, 0);
        const flameMat = new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.9,
        });
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(nx, -0.44, -0.06);
        this.jetpack.add(flame);

        const flameSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        flameSprite.scale.set(0.95, 1.15, 1);
        flameSprite.position.set(0, -0.25, 0);
        flame.add(flameSprite);

        this.flames.push(flame);
      });

      // --- 6. FLOATING 3D HOLOGRAPHIC CRM DASHBOARD (appears in 'work' mode!) ---
      this.holoGroup = new THREE.Group();
      this.holoGroup.position.set(0, 0.12, 1.35);
      this.holoGroup.scale.set(0.001, 0.001, 0.001);
      this.bodyRoot.add(this.holoGroup);

      const panelGeo = new THREE.PlaneGeometry(1.75, 1.05);
      const panelMat = new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      });
      const holoPanel = new THREE.Mesh(panelGeo, panelMat);
      this.holoGroup.add(holoPanel);

      // Glowing wireframe border around hologram
      const borderEdges = new THREE.EdgesGeometry(panelGeo);
      const holoBorder = new THREE.LineSegments(
        borderEdges,
        new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.85 })
      );
      this.holoGroup.add(holoBorder);

      // 4 Animated 3D CRM Growth Bars popping out of hologram
      this.holoBars = [];
      const barColors = [0xa855f7, 0x2dd4bf, 0xf59e0b, 0xfb7185];
      barColors.forEach((col, i) => {
        const bGeo = new THREE.BoxGeometry(0.18, 0.48, 0.14);
        bGeo.translate(0, 0.24, 0);
        const bar = new THREE.Mesh(
          bGeo,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 })
        );
        bar.position.set(-0.52 + i * 0.34, -0.34, 0.08);
        this.holoGroup.add(bar);
        this.holoBars.push(bar);
      });

      // Floating mini orbit ring around hologram
      this.holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.012, 8, 60),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.5 })
      );
      this.holoRing.rotation.x = 1.25;
      this.holoGroup.add(this.holoRing);
    }

    setAction(action) {
      this.action = action;
      if (action === "trick") {
        this.trickTimer = 1.35;
      }
    }

    update(dt, t, mouse, speedMul) {
      this.chestCore.rotation.y += dt * 2.1 * speedMul;
      this.chestCore.rotation.x += dt * 1.4 * speedMul;
      this.beaconTip.scale.setScalar(0.85 + Math.sin(t * 5) * 0.22);

      // Smooth head tracking toward cursor
      const targetHeadY = mouse.x * 0.48;
      const targetHeadX = mouse.y * 0.26;
      this.headGroup.rotation.y += (targetHeadY - this.headGroup.rotation.y) * 0.1;
      this.headGroup.rotation.x += (targetHeadX - this.headGroup.rotation.x) * 0.1;

      // Jetpack plasma flicker
      const boostMul = this.trickTimer > 0 ? 1.85 : this.action === "work" ? 0.65 : 1.0;
      this.flames.forEach((f, idx) => {
        const flicker = 0.8 + Math.sin(t * 28 + idx * 3.1) * 0.22;
        f.scale.set(0.92, flicker * boostMul, 0.92);
      });

      // Action-driven poses & hologram visibility
      const isWork = this.action === "work" && this.trickTimer <= 0;
      const holoTarget = isWork ? 1.0 : 0.001;
      const curH = this.holoGroup.scale.x;
      const nextH = curH + (holoTarget - curH) * 0.1;
      this.holoGroup.scale.set(nextH, nextH, nextH);

      if (isWork) {
        this.holoGroup.rotation.y = Math.sin(t * 1.2) * 0.16;
        this.holoRing.rotation.z += dt * 0.9;
        this.holoBars.forEach((bar, i) => {
          bar.scale.y = 0.45 + Math.abs(Math.sin(t * 2.4 + i * 0.95)) * 1.15;
        });

        // Typing / manipulating hologram pose
        this.leftArm.rotation.x += (-1.28 + Math.sin(t * 5.2) * 0.16 - this.leftArm.rotation.x) * 0.14;
        this.leftArm.rotation.z += (0.28 - this.leftArm.rotation.z) * 0.14;
        this.rightArm.rotation.x += (-1.28 + Math.cos(t * 5.6) * 0.16 - this.rightArm.rotation.x) * 0.14;
        this.rightArm.rotation.z += (-0.28 - this.rightArm.rotation.z) * 0.14;
        this.leftLeg.rotation.x += (0.28 + Math.sin(t * 2) * 0.08 - this.leftLeg.rotation.x) * 0.1;
        this.rightLeg.rotation.x += (-0.12 - Math.sin(t * 2) * 0.08 - this.rightLeg.rotation.x) * 0.1;
      } else if (this.trickTimer > 0) {
        // 360° Flip + Excited Wave!
        this.trickTimer = Math.max(0, this.trickTimer - dt);
        const progress = 1 - this.trickTimer / 1.35;
        if (progress < 0.62) {
          const p = progress / 0.62;
          this.bodyRoot.rotation.x = Math.sin(p * Math.PI) * 0.35;
          this.bodyRoot.rotation.y = p * Math.PI * 2;
          this.bodyRoot.rotation.z = Math.sin(p * Math.PI) * 0.45;
        } else {
          this.bodyRoot.rotation.x *= 0.85;
          this.bodyRoot.rotation.y *= 0.85;
          this.bodyRoot.rotation.z *= 0.85;
          // Friendly wave with right hand!
          this.rightArm.rotation.z = -2.55 + Math.sin(t * 18) * 0.35;
          this.rightArm.rotation.x = -0.35;
        }
        if (this.trickTimer === 0 && this.action === "trick") {
          this.action = "cruise";
        }
      } else {
        // Dynamic zero-gravity Jetpack Cruise
        this.bodyRoot.rotation.x += (0.14 - this.bodyRoot.rotation.x) * 0.08;
        this.bodyRoot.rotation.y += (0 - this.bodyRoot.rotation.y) * 0.08;
        this.bodyRoot.rotation.z += (0 - this.bodyRoot.rotation.z) * 0.08;

        this.leftArm.rotation.x += (0.28 + Math.sin(t * 2.1) * 0.14 - this.leftArm.rotation.x) * 0.1;
        this.leftArm.rotation.z += (0.42 + Math.sin(t * 1.6) * 0.1 - this.leftArm.rotation.z) * 0.1;
        this.rightArm.rotation.x += (-0.42 + Math.cos(t * 2.3) * 0.18 - this.rightArm.rotation.x) * 0.1;
        this.rightArm.rotation.z += (-0.52 + Math.cos(t * 1.7) * 0.12 - this.rightArm.rotation.z) * 0.1;

        this.leftLeg.rotation.x += (0.25 + Math.sin(t * 2.6) * 0.18 - this.leftLeg.rotation.x) * 0.1;
        this.rightLeg.rotation.x += (0.05 - Math.sin(t * 2.6) * 0.18 - this.rightLeg.rotation.x) * 0.1;
      }
    }
  }

  /* =========================================================================
     1. HERO 3D SCENE — Flying Sarvar + Morphing Solar-Violet Constellation
     ========================================================================= */
  class HeroScene3D {
    constructor(canvas, onAvatarStatus) {
      this.canvas = canvas;
      this.onAvatarStatus = onAvatarStatus;
      this.formation = "orbital"; // 'orbital' | 'network' | 'vortex'
      this.avatarMode = "cruise"; // 'cruise' | 'work' | 'trick'
      this.theme = document.documentElement.getAttribute("data-theme") || "dark";
      this.running = true;
      this.visible = true;
      this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      this.scrollRatio = 0;
      this.pulse = 0;
      this.targetFlyOffset = new THREE.Vector3(0, 0, 0);
      this.flyOffset = new THREE.Vector3(0, 0, 0);
      this.clock = new THREE.Clock();

      this.init();
      this.bindEvents();
      this.animate();
    }

    getPalette() {
      if (this.theme === "light") {
        return {
          ring1: 0xd97706,
          ring2: 0x7c3aed,
          ring3: 0x0d9488,
          particleA: new THREE.Color(0xd97706),
          particleB: new THREE.Color(0x7c3aed),
          particleC: new THREE.Color(0x0d9488),
          lineColor: 0x9333ea,
          lineOpacity: 0.18,
          light1: 0xf59e0b,
          light2: 0x8b5cf6,
          light3: 0x14b8a6,
          ambientIntensity: 0.95,
        };
      }
      return {
        ring1: 0xf59e0b,
        ring2: 0xa855f7,
        ring3: 0x2dd4bf,
        particleA: new THREE.Color(0xfbbf24),
        particleB: new THREE.Color(0xc084fc),
        particleC: new THREE.Color(0x2dd4bf),
        lineColor: 0xa855f7,
        lineOpacity: 0.19,
        light1: 0xf59e0b,
        light2: 0xa855f7,
        light3: 0x2dd4bf,
        ambientIntensity: 0.68,
      };
    }

    init() {
      const width = this.canvas.clientWidth || window.innerWidth;
      const height = this.canvas.clientHeight || 740;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      this.camera.position.set(0, 0.35, 11.8);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height, false);
      this.renderer.setClearColor(0x000000, 0);

      const pal = this.getPalette();

      // Cinematic 3-point Solar-Gold / Violet / Mint Lighting Rig
      this.ambientLight = new THREE.AmbientLight(0xfff7ed, pal.ambientIntensity);
      this.scene.add(this.ambientLight);

      this.light1 = new THREE.PointLight(pal.light1, 2.8, 34);
      this.light1.position.set(7, 6, 9);
      this.scene.add(this.light1);

      this.light2 = new THREE.PointLight(pal.light2, 2.6, 34);
      this.light2.position.set(-7, -3, 7);
      this.scene.add(this.light2);

      this.light3 = new THREE.PointLight(pal.light3, 2.0, 28);
      this.light3.position.set(1, 5, -6);
      this.scene.add(this.light3);

      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);

      const amberGlowTex = createGlowTexture("rgba(251,191,36,0.92)", "rgba(168,85,247,0.22)");

      // --- 3D FLYING SARVAR AVATAR ---
      this.avatar = new SarvarAvatar3D("assets/sarvar-photo.jpg", amberGlowTex);
      this.avatarAnchor = new THREE.Group();
      this.avatarAnchor.add(this.avatar.group);
      this.rootGroup.add(this.avatarAnchor);

      // Subtle glowing halo ring orbiting behind Flying Sarvar
      this.rings = [];
      const ringSpecs = [
        { radius: 2.95, tube: 0.02, color: pal.ring1, tiltX: 1.18, tiltY: 0.3, speed: 0.34 },
        { radius: 3.75, tube: 0.016, color: pal.ring2, tiltX: -0.82, tiltY: 0.88, speed: -0.24 },
        { radius: 4.55, tube: 0.014, color: pal.ring3, tiltX: 0.45, tiltY: -1.12, speed: 0.18 },
      ];

      this.ringGroup = new THREE.Group();
      this.rootGroup.add(this.ringGroup);

      ringSpecs.forEach((spec, idx) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(spec.tiltX, spec.tiltY, idx * 0.65);

        const torusMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.34,
        });
        const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, spec.tube, 10, 100), torusMat);
        pivot.add(ringMesh);

        const satMat = new THREE.MeshBasicMaterial({ color: spec.color });
        const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), satMat);
        sat.position.set(spec.radius, 0, 0);
        pivot.add(sat);

        this.ringGroup.add(pivot);
        this.rings.push({ pivot, ringMat: torusMat, satMat, speed: spec.speed });
      });

      // --- LIVE 3D JETPACK PLASMA EXHAUST TRAIL ---
      this.trailCount = isMobileViewport() ? 45 : 84;
      this.trailPos = new Float32Array(this.trailCount * 3);
      this.trailLife = new Float32Array(this.trailCount);
      this.trailVel = new Float32Array(this.trailCount * 3);
      this.trailCursor = 0;

      for (let i = 0; i < this.trailCount; i++) {
        this.trailLife[i] = 0;
        this.trailPos[i * 3 + 1] = -99;
      }

      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(this.trailPos, 3));
      this.trailMat = new THREE.PointsMaterial({
        size: 0.34,
        map: amberGlowTex,
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.trailPoints = new THREE.Points(trailGeo, this.trailMat);
      this.scene.add(this.trailPoints);

      // --- MORPHING 3D CONSTELLATION ---
      this.particleCount = isMobileViewport() ? 160 : 320;
      this.positions = new Float32Array(this.particleCount * 3);
      this.colors = new Float32Array(this.particleCount * 3);

      this.targets = {
        orbital: new Float32Array(this.particleCount * 3),
        network: new Float32Array(this.particleCount * 3),
        vortex: new Float32Array(this.particleCount * 3),
      };

      this.buildFormationTargets(pal);
      this.positions.set(this.targets.orbital);

      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
      pGeo.setAttribute("color", new THREE.BufferAttribute(this.colors, 3));

      this.pMat = new THREE.PointsMaterial({
        size: isMobileViewport() ? 0.15 : 0.17,
        map: amberGlowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.points = new THREE.Points(pGeo, this.pMat);
      this.rootGroup.add(this.points);

      // Synaptic lines
      this.maxLinkNodes = isMobileViewport() ? 42 : 72;
      const maxSegments = this.maxLinkNodes * 3;
      this.linePositions = new Float32Array(maxSegments * 2 * 3);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.BufferAttribute(this.linePositions, 3));
      lineGeo.setDrawRange(0, 0);

      this.lineMat = new THREE.LineBasicMaterial({
        color: pal.lineColor,
        transparent: true,
        opacity: pal.lineOpacity,
      });
      this.lines = new THREE.LineSegments(lineGeo, this.lineMat);
      this.rootGroup.add(this.lines);

      // Click shockwave ring
      this.pulseMat = new THREE.MeshBasicMaterial({
        color: pal.ring1,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      this.pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.04, 64), this.pulseMat);
      this.rootGroup.add(this.pulseRing);

      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();
      this.hudEl = document.getElementById("avatarHudPin");

      this.updateLayoutOffset();
    }

    buildFormationTargets(pal) {
      const paletteChoices = [pal.particleA, pal.particleB, pal.particleC];

      for (let i = 0; i < this.particleCount; i++) {
        const i3 = i * 3;
        const c = paletteChoices[i % paletteChoices.length];
        this.colors[i3] = c.r;
        this.colors[i3 + 1] = c.g;
        this.colors[i3 + 2] = c.b;

        // 1) Orbital galaxy halo
        const phi = Math.acos(1 - (2 * (i + 0.5)) / this.particleCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const rOrb = 3.5 + (i % 7) * 0.65;
        this.targets.orbital[i3] = rOrb * Math.sin(phi) * Math.cos(theta);
        this.targets.orbital[i3 + 1] = rOrb * Math.cos(phi) * 0.78;
        this.targets.orbital[i3 + 2] = rOrb * Math.sin(phi) * Math.sin(theta);

        // 2) CRM Data Matrix wave
        const cols = Math.ceil(Math.sqrt(this.particleCount));
        const gx = (i % cols) - cols / 2;
        const gz = Math.floor(i / cols) - cols / 2;
        const sp = isMobileViewport() ? 0.85 : 0.75;
        this.targets.network[i3] = gx * sp;
        this.targets.network[i3 + 1] = Math.sin(gx * 0.45) * 1.1 + Math.cos(gz * 0.45) * 1.1;
        this.targets.network[i3 + 2] = gz * sp * 0.8;

        // 3) Growth Funnel Vortex
        const t = i / this.particleCount;
        const angle = t * Math.PI * 14;
        const fR = 1.2 + Math.pow(t, 0.85) * 5.2;
        const fY = (t - 0.5) * 7.0;
        this.targets.vortex[i3] = Math.cos(angle) * fR;
        this.targets.vortex[i3 + 1] = fY;
        this.targets.vortex[i3 + 2] = Math.sin(angle) * fR;
      }
    }

    updateLayoutOffset() {
      const wide = window.innerWidth >= 980;
      this.baseOffsetX = wide ? 3.25 : 0;
      this.baseOffsetY = wide ? 0.25 : -1.15;
      this.rootGroup.position.x = this.baseOffsetX;
      this.rootGroup.position.y = this.baseOffsetY;
      this.camera.position.z = wide ? 11.8 : 13.8;

      const avatarScale = wide ? 1.12 : 0.82;
      this.avatar.group.scale.setScalar(avatarScale);
    }

    setAvatarAction(action) {
      this.avatarMode = action;
      this.avatar.setAction(action);
      if (action === "work") {
        this.formation = "network";
        this.targetFlyOffset.set(0, 0.15, 0.55);
      } else if (action === "trick") {
        this.triggerPulse();
        this.formation = "vortex";
      } else {
        this.formation = "orbital";
        this.targetFlyOffset.set(0, 0, 0);
      }
      if (typeof this.onAvatarStatus === "function") {
        this.onAvatarStatus(action);
      }
    }

    setFormation(mode) {
      if (!this.targets[mode]) return;
      this.formation = mode;
      this.triggerPulse();
    }

    triggerPulse() {
      this.pulse = 1.0;
    }

    setTheme(theme) {
      this.theme = theme;
      const pal = this.getPalette();
      this.ambientLight.intensity = pal.ambientIntensity;
      this.light1.color.setHex(pal.light1);
      this.light2.color.setHex(pal.light2);
      this.light3.color.setHex(pal.light3);
      this.lineMat.color.setHex(pal.lineColor);
      this.lineMat.opacity = pal.lineOpacity;
      this.pulseMat.color.setHex(pal.ring1);

      const ringColors = [pal.ring1, pal.ring2, pal.ring3];
      this.rings.forEach((r, i) => {
        r.ringMat.color.setHex(ringColors[i]);
        r.satMat.color.setHex(ringColors[i]);
      });

      this.pMat.blending = theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.trailMat.blending = theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;

      const paletteChoices = [pal.particleA, pal.particleB, pal.particleC];
      const colorAttr = this.points.geometry.attributes.color;
      for (let i = 0; i < this.particleCount; i++) {
        const c = paletteChoices[i % paletteChoices.length];
        colorAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colorAttr.needsUpdate = true;
    }

    spawnJetpackParticle(worldOrigin) {
      const i = this.trailCursor;
      this.trailCursor = (this.trailCursor + 1) % this.trailCount;
      const i3 = i * 3;
      this.trailPos[i3] = worldOrigin.x + (Math.random() - 0.5) * 0.14;
      this.trailPos[i3 + 1] = worldOrigin.y + (Math.random() - 0.5) * 0.1;
      this.trailPos[i3 + 2] = worldOrigin.z + (Math.random() - 0.5) * 0.14;
      this.trailVel[i3] = (Math.random() - 0.5) * 0.45;
      this.trailVel[i3 + 1] = -1.6 - Math.random() * 0.9;
      this.trailVel[i3 + 2] = -0.35 + (Math.random() - 0.5) * 0.4;
      this.trailLife[i] = 1.0;
    }

    bindEvents() {
      window.addEventListener("pointermove", (e) => {
        this.mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        this.mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      const heroEl = this.canvas.closest(".hero");
      if (heroEl) {
        heroEl.addEventListener("click", (e) => {
          if (e.target.closest("a, button, input, .scene-dock")) return;

          const rect = this.canvas.getBoundingClientRect();
          this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

          this.raycaster.setFromCamera(this.pointerNDC, this.camera);
          const hits = this.raycaster.intersectObjects(this.avatar.pickables, false);

          if (hits.length > 0) {
            // Direct click on 3D Sarvar -> Trigger 360° Flip & Wave!
            this.setAvatarAction("trick");
          } else {
            // Click anywhere in space -> Swoop over slightly + shockwave!
            this.targetFlyOffset.set(
              Math.max(-1.6, Math.min(1.6, this.pointerNDC.x * 1.4)),
              Math.max(-1.1, Math.min(1.2, this.pointerNDC.y * 1.1)),
              0.3
            );
            this.triggerPulse();
          }
        });
      }

      window.addEventListener(
        "scroll",
        () => {
          this.scrollRatio = Math.min(1.4, window.scrollY / Math.max(window.innerHeight, 600));
        },
        { passive: true }
      );

      window.addEventListener("resize", () => this.onResize());

      if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(
          (entries) => {
            this.visible = entries[0] ? entries[0].isIntersecting : true;
          },
          { threshold: 0.01 }
        );
        obs.observe(this.canvas);
      }
    }

    onResize() {
      const width = this.canvas.clientWidth || window.innerWidth;
      const height = this.canvas.clientHeight || 740;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.updateLayoutOffset();
    }

    animate() {
      if (!this.running) return;
      requestAnimationFrame(() => this.animate());
      if (!this.visible) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const t = this.clock.getElapsedTime();
      const speedMul = isReducedMotion() ? 0.25 : 1.0;

      // Smooth cursor damping
      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;

      this.camera.position.x = this.mouse.x * 0.85;
      this.camera.position.y = 0.35 - this.mouse.y * 0.55 - this.scrollRatio * 1.1;
      this.camera.lookAt(this.baseOffsetX * 0.32, 0.15 - this.scrollRatio * 0.4, 0);

      // Smooth flight path for Flying 3D Sarvar (narrow-viewport safe amplitude)
      this.flyOffset.lerp(this.targetFlyOffset, 0.05);
      const wide = window.innerWidth >= 980;
      const isCruise = this.avatar.action === "cruise";
      const ampX = wide ? 0.72 : 0.22;
      const mouseXMul = wide ? 0.45 : 0.08;
      const figX = isCruise ? Math.sin(t * 0.85 * speedMul) * ampX : Math.sin(t * 0.5 * speedMul) * 0.14;
      const figY = Math.sin(t * 1.55 * speedMul) * 0.32;
      const figZ = isCruise ? Math.cos(t * 0.85 * speedMul) * 0.45 : 0.35;

      const prevX = this.avatarAnchor.position.x;
      this.avatarAnchor.position.set(
        figX + (wide ? this.flyOffset.x : this.flyOffset.x * 0.25) + this.mouse.x * mouseXMul,
        figY + this.flyOffset.y - this.mouse.y * (wide ? 0.32 : 0.12),
        figZ + this.flyOffset.z
      );
      const vx = (this.avatarAnchor.position.x - prevX) / Math.max(dt, 0.016);
      const bankZ = Math.max(-0.28, Math.min(0.28, -vx * 0.14));
      this.avatarAnchor.rotation.z += (bankZ - this.avatarAnchor.rotation.z) * 0.1;
      this.avatarAnchor.rotation.y += (this.mouse.x * 0.25 - this.avatarAnchor.rotation.y) * 0.08;

      this.avatar.update(dt, t, this.mouse, speedMul);

      // Emit glowing plasma trail from both jetpack nozzles
      const nozzleWorld = new THREE.Vector3();
      this.avatar.nozzleOffsets.forEach((off) => {
        nozzleWorld.copy(off);
        this.avatar.bodyRoot.localToWorld(nozzleWorld);
        this.spawnJetpackParticle(nozzleWorld);
      });

      for (let i = 0; i < this.trailCount; i++) {
        if (this.trailLife[i] > 0) {
          this.trailLife[i] -= dt * 1.85;
          const i3 = i * 3;
          this.trailPos[i3] += this.trailVel[i3] * dt;
          this.trailPos[i3 + 1] += this.trailVel[i3 + 1] * dt;
          this.trailPos[i3 + 2] += this.trailVel[i3 + 2] * dt;
          if (this.trailLife[i] <= 0) {
            this.trailPos[i3 + 1] = -99;
          }
        }
      }
      this.trailPoints.geometry.attributes.position.needsUpdate = true;

      // Sync optional floating 3D HUD speech/status bubble above Flying Sarvar
      if (this.hudEl) {
        const headWorld = new THREE.Vector3(0, 2.25, 0);
        this.avatar.bodyRoot.localToWorld(headWorld);
        const projected = headWorld.project(this.camera);
        const w = this.canvas.clientWidth || window.innerWidth;
        const h = this.canvas.clientHeight || 740;
        const sx = (projected.x * 0.5 + 0.5) * w;
        const sy = (-projected.y * 0.5 + 0.5) * h;
        const clampedX = Math.max(110, Math.min(w - 110, sx));
        const clampedY = Math.max(82, Math.min(h - 90, sy));
        this.hudEl.style.transform = `translate(-50%, -50%) translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
        this.hudEl.style.opacity = window.innerWidth >= 980 ? "1" : "0";
      }

      // Spin orbital rings
      this.rings.forEach((r) => {
        r.pivot.rotation.z += dt * r.speed * speedMul;
        r.pivot.rotation.x += dt * r.speed * 0.18 * speedMul;
      });

      // Morph particle constellation
      const targetArr = this.targets[this.formation];
      const posAttr = this.points.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < this.particleCount; i++) {
        const i3 = i * 3;
        let tx = targetArr[i3];
        let ty = targetArr[i3 + 1];
        let tz = targetArr[i3 + 2];

        if (this.formation === "network") {
          ty += Math.sin(t * 1.4 + tx * 0.6 + tz * 0.5) * 0.35;
        } else if (this.formation === "vortex") {
          const rot = t * 0.5 * speedMul;
          const c = Math.cos(rot);
          const s = Math.sin(rot);
          const rx = tx * c - tz * s;
          const rz = tx * s + tz * c;
          tx = rx;
          tz = rz;
        } else {
          ty += Math.sin(t * 0.9 + i * 0.17) * 0.15;
        }

        if (this.pulse > 0.01) {
          const push = 1 + this.pulse * 0.28;
          tx *= push;
          ty *= push;
          tz *= push;
        }

        arr[i3] += (tx - arr[i3]) * 0.06;
        arr[i3 + 1] += (ty - arr[i3 + 1]) * 0.06;
        arr[i3 + 2] += (tz - arr[i3 + 2]) * 0.06;
      }
      posAttr.needsUpdate = true;

      this.points.rotation.y += dt * 0.07 * speedMul;
      this.lines.rotation.y = this.points.rotation.y;

      // Synaptic links
      let segIdx = 0;
      const maxDistSq = this.formation === "network" ? 2.4 : 4.2;
      const maxSegs = this.maxLinkNodes * 3;
      for (let a = 0; a < this.maxLinkNodes && segIdx < maxSegs; a++) {
        const a3 = a * 3;
        const ax = arr[a3], ay = arr[a3 + 1], az = arr[a3 + 2];
        for (let b = a + 1; b < this.maxLinkNodes && segIdx < maxSegs; b++) {
          const b3 = b * 3;
          const dx = ax - arr[b3];
          const dy = ay - arr[b3 + 1];
          const dz = az - arr[b3 + 2];
          if (dx * dx + dy * dy + dz * dz < maxDistSq) {
            const p = segIdx * 6;
            this.linePositions[p] = ax;
            this.linePositions[p + 1] = ay;
            this.linePositions[p + 2] = az;
            this.linePositions[p + 3] = arr[b3];
            this.linePositions[p + 4] = arr[b3 + 1];
            this.linePositions[p + 5] = arr[b3 + 2];
            segIdx++;
          }
        }
      }
      this.lines.geometry.attributes.position.needsUpdate = true;
      this.lines.geometry.setDrawRange(0, segIdx * 2);

      // Shockwave ring
      if (this.pulse > 0.005) {
        this.pulse = Math.max(0, this.pulse - dt * 1.4);
        const s = 1 + (1 - this.pulse) * 6.8;
        this.pulseRing.scale.set(s, s, 1);
        this.pulseRing.lookAt(this.camera.position);
        this.pulseMat.opacity = this.pulse * 0.55;
      } else {
        this.pulseMat.opacity = 0;
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  /* =========================================================================
     2. INTERACTIVE 3D ECOSYSTEM GALAXY — Solar Gold / Violet / Mint Edition
     ========================================================================= */
  class EcosystemScene3D {
    constructor(canvas, labelContainer, onSelectClient) {
      this.canvas = canvas;
      this.labelContainer = labelContainer;
      this.onSelectClient = onSelectClient;
      this.theme = document.documentElement.getAttribute("data-theme") || "dark";
      this.visible = true;
      this.running = true;
      this.activeIndex = 0;
      this.clock = new THREE.Clock();

      this.isDragging = false;
      this.lastPointer = { x: 0, y: 0 };
      this.yaw = 0.35;
      this.targetYaw = 0.35;
      this.pitch = 0.32;
      this.targetPitch = 0.32;

      this.clientSpecs = [
        { id: "nekov", name: "Nekov School", initials: "NS", angle: 0.35, radius: 4.1, y: 0.72, color: 0xf59e0b },
        { id: "myschool", name: "My School", initials: "MS", angle: 1.92, radius: 4.3, y: -0.5, color: 0x2dd4bf },
        { id: "grantedu", name: "Grant Edu", initials: "GE", angle: 3.5, radius: 4.0, y: 0.65, color: 0xfb7185 },
        { id: "qorakol", name: "Qorakol Ziyo", initials: "QZ", angle: 5.05, radius: 4.35, y: -0.42, color: 0xa855f7 },
      ];

      this.init();
      this.bindEvents();
      this.animate();
    }

    init() {
      const width = this.canvas.clientWidth || 720;
      const height = this.canvas.clientHeight || 440;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      this.updateCameraFraming(width);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height, false);
      this.renderer.setClearColor(0x000000, 0);

      this.scene.add(new THREE.AmbientLight(0xfff7ed, 0.72));
      const p1 = new THREE.PointLight(0xf59e0b, 3.0, 32);
      p1.position.set(6, 7, 7);
      this.scene.add(p1);
      const p2 = new THREE.PointLight(0xa855f7, 2.5, 32);
      p2.position.set(-7, -4, 6);
      this.scene.add(p2);

      this.orbitGroup = new THREE.Group();
      this.scene.add(this.orbitGroup);

      const haloTex = createGlowTexture("rgba(251,191,36,0.9)", "rgba(168,85,247,0.22)");

      [2.3, 4.2, 5.7].forEach((rad, i) => {
        const ringGeo = new THREE.RingGeometry(rad - 0.016, rad + 0.016, 96);
        const ringMat = new THREE.MeshBasicMaterial({
          color: i === 1 ? 0xf59e0b : 0xa855f7,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: i === 1 ? 0.28 : 0.14,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -1.05;
        this.orbitGroup.add(ring);
      });

      // Central thecrm.uz Solar-Gold Torus Knot Hub
      this.hubMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xb45309,
        emissiveIntensity: 0.62,
        metalness: 0.82,
        roughness: 0.16,
      });
      this.centralHub = new THREE.Mesh(new THREE.TorusKnotGeometry(0.9, 0.25, 96, 16), this.hubMat);
      this.orbitGroup.add(this.centralHub);

      const hubGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTex,
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      hubGlow.scale.set(4.5, 4.5, 1);
      this.centralHub.add(hubGlow);

      this.nodes = [];
      this.packets = [];
      this.pickables = [];

      if (this.labelContainer) {
        this.labelContainer.innerHTML = "";
        this.hubLabelEl = document.createElement("div");
        this.hubLabelEl.className = "eco-pin eco-pin-core";
        this.hubLabelEl.innerHTML = '<span class="eco-pin-dot"></span><span>thecrm.uz</span>';
        this.labelContainer.appendChild(this.hubLabelEl);
      }

      this.clientSpecs.forEach((spec, idx) => {
        const x = Math.cos(spec.angle) * spec.radius;
        const z = Math.sin(spec.angle) * spec.radius;
        const pos = new THREE.Vector3(x, spec.y, z);

        const group = new THREE.Group();
        group.position.copy(pos);

        const mat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.36,
          metalness: 0.68,
          roughness: 0.2,
          flatShading: true,
        });
        const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.54, 0), mat);
        mesh.userData = { clientIndex: idx };
        group.add(mesh);
        this.pickables.push(mesh);

        const nRingMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.55,
        });
        const nRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.02, 10, 48), nRingMat);
        nRing.rotation.x = Math.PI / 2.6;
        group.add(nRing);

        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: haloTex,
            color: spec.color,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        glow.scale.set(2.1, 2.1, 1);
        group.add(glow);

        this.orbitGroup.add(group);

        const mid = pos.clone().multiplyScalar(0.5);
        mid.y += 1.05;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, pos);
        const lineMat = new THREE.LineBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.4,
        });
        this.orbitGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)), lineMat));

        for (let p = 0; p < 2; p++) {
          const pkt = new THREE.Mesh(
            new THREE.SphereGeometry(0.085, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
          );
          const pktGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: haloTex,
              color: spec.color,
              transparent: true,
              opacity: 0.9,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          pktGlow.scale.set(0.65, 0.65, 1);
          pkt.add(pktGlow);
          this.orbitGroup.add(pkt);
          this.packets.push({
            mesh: pkt,
            curve,
            offset: p * 0.5 + idx * 0.17,
            speed: 0.28 + idx * 0.03,
            reverse: p === 1,
          });
        }

        let labelEl = null;
        if (this.labelContainer) {
          labelEl = document.createElement("button");
          labelEl.type = "button";
          labelEl.className = "eco-pin";
          labelEl.dataset.clientIndex = String(idx);
          labelEl.innerHTML = `<span class="eco-pin-badge">${spec.initials}</span><span class="eco-pin-name">${spec.name}</span>`;
          labelEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.focusClient(idx);
            if (typeof this.onSelectClient === "function") this.onSelectClient(idx);
          });
          this.labelContainer.appendChild(labelEl);
        }

        this.nodes.push({
          group,
          mesh,
          mat,
          ring: nRing,
          ringMat: nRingMat,
          conduitMat: lineMat,
          basePos: pos,
          spec,
          labelEl,
        });
      });

      const starCount = 120;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 6.2 + Math.random() * 6;
        const a = Math.random() * Math.PI * 2;
        starPos[i * 3] = Math.cos(a) * r;
        starPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
        starPos[i * 3 + 2] = Math.sin(a) * r;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      this.stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xfde68a, size: 0.08, transparent: true, opacity: 0.55 })
      );
      this.orbitGroup.add(this.stars);

      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();
      this.focusClient(0);
    }

    updateCameraFraming(width) {
      const isNarrow = width < 520;
      this.camera.position.set(0, isNarrow ? 2.1 : 2.35, isNarrow ? 15.6 : 12.2);
      this.camera.lookAt(0, 0.05, 0);
    }

    focusClient(index) {
      if (index < 0 || index >= this.nodes.length) return;
      this.activeIndex = index;
      const spec = this.clientSpecs[index];
      this.targetYaw = Math.PI / 2 - spec.angle;
      this.targetPitch = 0.28;

      this.nodes.forEach((n, idx) => {
        const active = idx === index;
        n.mat.emissiveIntensity = active ? 0.85 : 0.28;
        n.ringMat.opacity = active ? 0.95 : 0.35;
        n.conduitMat.opacity = active ? 0.88 : 0.26;
        if (n.labelEl) n.labelEl.classList.toggle("is-active", active);
      });
    }

    setTheme(theme) {
      this.theme = theme;
      this.stars.material.opacity = theme === "light" ? 0.32 : 0.55;
    }

    bindEvents() {
      const stage = this.canvas.parentElement;
      if (!stage) return;

      let downPos = { x: 0, y: 0 };

      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        this.isDragging = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        downPos = { x: e.clientX, y: e.clientY };
        stage.classList.add("is-dragging");
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.targetYaw += dx * 0.0085;
        this.targetPitch = Math.max(-0.25, Math.min(0.85, this.targetPitch + dy * 0.006));
        this.lastPointer = { x: e.clientX, y: e.clientY };
      });

      window.addEventListener("pointerup", (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        stage.classList.remove("is-dragging");
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < 6) {
          const rect = this.canvas.getBoundingClientRect();
          this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          this.raycaster.setFromCamera(this.pointerNDC, this.camera);
          const hits = this.raycaster.intersectObjects(this.pickables, false);
          if (hits.length > 0) {
            const idx = hits[0].object.userData.clientIndex;
            this.focusClient(idx);
            if (typeof this.onSelectClient === "function") this.onSelectClient(idx);
          }
        }
      });

      window.addEventListener("resize", () => this.onResize());

      if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(
          (entries) => {
            this.visible = entries[0] ? entries[0].isIntersecting : true;
          },
          { threshold: 0.01 }
        );
        obs.observe(this.canvas);
      }
    }

    onResize() {
      const width = this.canvas.clientWidth || 720;
      const height = this.canvas.clientHeight || 440;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.updateCameraFraming(width);
      this.renderer.setSize(width, height, false);
    }

    projectToScreen(worldVec, width, height) {
      const v = worldVec.clone().project(this.camera);
      return {
        x: (v.x * 0.5 + 0.5) * width,
        y: (-v.y * 0.5 + 0.5) * height,
        z: v.z,
      };
    }

    animate() {
      if (!this.running) return;
      requestAnimationFrame(() => this.animate());
      if (!this.visible) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const t = this.clock.getElapsedTime();
      const speedMul = isReducedMotion() ? 0.2 : 1.0;

      if (!this.isDragging) {
        this.targetYaw += dt * 0.1 * speedMul;
      }

      this.yaw += (this.targetYaw - this.yaw) * 0.075;
      this.pitch += (this.targetPitch - this.pitch) * 0.075;
      this.orbitGroup.rotation.y = this.yaw;
      this.orbitGroup.rotation.x = this.pitch;

      this.centralHub.rotation.y += dt * 0.48 * speedMul;
      this.centralHub.rotation.x += dt * 0.24 * speedMul;

      const width = this.canvas.clientWidth || 720;
      const height = this.canvas.clientHeight || 440;

      if (this.hubLabelEl) {
        const hubWorld = new THREE.Vector3(0, -1.25, 0);
        this.orbitGroup.localToWorld(hubWorld);
        const pt = this.projectToScreen(hubWorld, width, height);
        const cx = Math.max(58, Math.min(width - 58, pt.x));
        const cy = Math.max(58, Math.min(height - 26, pt.y));
        this.hubLabelEl.style.transform = `translate(-50%, -50%) translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      }

      const padX = width < 480 ? 74 : 84;
      this.nodes.forEach((n, idx) => {
        const bob = Math.sin(t * 1.6 + idx * 1.5) * 0.16;
        n.group.position.y = n.basePos.y + bob;
        n.mesh.rotation.y += dt * 0.6 * speedMul;
        n.mesh.rotation.x += dt * 0.35 * speedMul;
        n.ring.rotation.z -= dt * 0.7 * speedMul;

        const targetScale = idx === this.activeIndex ? 1.24 : 0.96;
        const curr = n.group.scale.x;
        const next = curr + (targetScale - curr) * 0.09;
        n.group.scale.set(next, next, next);

        if (n.labelEl) {
          const worldPos = n.group.position.clone();
          worldPos.y += 0.98;
          this.orbitGroup.localToWorld(worldPos);
          const pt = this.projectToScreen(worldPos, width, height);
          const cx = Math.max(padX, Math.min(width - padX, pt.x));
          const cy = Math.max(58, Math.min(height - 26, pt.y));
          const depthOpacity = pt.z < 1 ? Math.max(0.48, Math.min(1, 1.35 - pt.z * 0.45)) : 0;
          n.labelEl.style.transform = `translate(-50%, -50%) translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
          n.labelEl.style.opacity = String(depthOpacity.toFixed(2));
          n.labelEl.style.zIndex = idx === this.activeIndex ? "12" : String(Math.round((1 - pt.z) * 10));
        }
      });

      this.packets.forEach((pkt) => {
        const raw = (t * pkt.speed * speedMul + pkt.offset) % 1;
        const u = pkt.reverse ? 1 - raw : raw;
        pkt.mesh.position.copy(pkt.curve.getPoint(u));
      });

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.Sarvar3D = {
    hero: null,
    ecosystem: null,

    init(options = {}) {
      if (typeof window.THREE === "undefined") {
        document.documentElement.classList.add("no-webgl");
        return false;
      }

      try {
        const heroCanvas = document.getElementById("heroCanvas3D");
        if (heroCanvas) {
          this.hero = new HeroScene3D(heroCanvas, options.onAvatarStatus);
        }

        const ecoCanvas = document.getElementById("ecosystemCanvas3D");
        const ecoLabels = document.getElementById("ecosystemLabels");
        if (ecoCanvas) {
          this.ecosystem = new EcosystemScene3D(ecoCanvas, ecoLabels, options.onSelectClient);
        }
        return true;
      } catch (err) {
        console.warn("WebGL 3D init fallback:", err);
        document.documentElement.classList.add("no-webgl");
        return false;
      }
    },

    setAvatarAction(action) {
      if (this.hero) this.hero.setAvatarAction(action);
    },

    setHeroMode(mode) {
      if (this.hero) this.hero.setFormation(mode);
    },

    triggerHeroPulse() {
      if (this.hero) this.hero.triggerPulse();
    },

    focusClient(index) {
      if (this.ecosystem) this.ecosystem.focusClient(index);
    },

    setTheme(theme) {
      if (this.hero) this.hero.setTheme(theme);
      if (this.ecosystem) this.ecosystem.setTheme(theme);
    },
  };
})();
