/**
 * Sarvar Tursunov — Dual Interactive 3D WebGL Engine (Three.js)
 * 1) HeroScene3D: Morphing 3D Quantum Core + Gyroscopic Rings + Synaptic Constellation
 * 2) EcosystemScene3D: 360° Interactive 3D Client Network (thecrm.uz <-> Major Schools)
 */
(function () {
  "use strict";

  const isReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isMobileViewport = () => window.innerWidth < 768;

  // Helper: create soft radial glow sprite texture via offscreen canvas
  function createGlowTexture(colorHex) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, colorHex);
    grad.addColorStop(0.6, "rgba(59,130,246,0.18)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  /* =========================================================================
     1. HERO 3D SCENE — Morphing Quantum Core & CRM Constellation
     ========================================================================= */
  class HeroScene3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.mode = "orbital"; // 'orbital' | 'network' | 'vortex'
      this.theme = document.documentElement.getAttribute("data-theme") || "dark";
      this.running = true;
      this.visible = true;
      this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      this.scrollRatio = 0;
      this.pulse = 0;
      this.clock = new THREE.Clock();

      this.init();
      this.bindEvents();
      this.animate();
    }

    getPalette() {
      if (this.theme === "light") {
        return {
          corePrimary: 0x1d4ed8,
          coreEmissive: 0x1e40af,
          wireframe: 0x2563eb,
          ring1: 0x1d4ed8,
          ring2: 0x0ea5e9,
          ring3: 0x059669,
          particleA: new THREE.Color(0x1d4ed8),
          particleB: new THREE.Color(0x0284c7),
          particleC: new THREE.Color(0x059669),
          lineColor: 0x3b82f6,
          lineOpacity: 0.22,
          light1: 0x3b82f6,
          light2: 0x06b6d4,
          light3: 0x10b981,
          ambientIntensity: 0.85,
        };
      }
      return {
        corePrimary: 0x3b82f6,
        coreEmissive: 0x1d4ed8,
        wireframe: 0x60a5fa,
        ring1: 0x60a5fa,
        ring2: 0x22d3ee,
        ring3: 0x34d399,
        particleA: new THREE.Color(0x60a5fa),
        particleB: new THREE.Color(0x22d3ee),
        particleC: new THREE.Color(0x34d399),
        lineColor: 0x60a5fa,
        lineOpacity: 0.2,
        light1: 0x60a5fa,
        light2: 0x22d3ee,
        light3: 0x34d399,
        ambientIntensity: 0.55,
      };
    }

    init() {
      const width = this.canvas.clientWidth || window.innerWidth;
      const height = this.canvas.clientHeight || 720;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
      this.camera.position.set(0, 0.2, 12.5);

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

      // Lighting rig
      this.ambientLight = new THREE.AmbientLight(0xffffff, pal.ambientIntensity);
      this.scene.add(this.ambientLight);

      this.light1 = new THREE.PointLight(pal.light1, 2.8, 30);
      this.light1.position.set(6, 5, 8);
      this.scene.add(this.light1);

      this.light2 = new THREE.PointLight(pal.light2, 2.4, 30);
      this.light2.position.set(-7, -4, 6);
      this.scene.add(this.light2);

      this.light3 = new THREE.PointLight(pal.light3, 1.8, 25);
      this.light3.position.set(0, 6, -5);
      this.scene.add(this.light3);

      // Master group shifted subtly for balanced editorial framing
      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);

      // Sculptural 3D Quantum Core
      this.coreGroup = new THREE.Group();
      this.rootGroup.add(this.coreGroup);

      // Outer geodesic wireframe shell
      const icoGeo = new THREE.IcosahedronGeometry(2.35, 1);
      this.wireMat = new THREE.MeshBasicMaterial({
        color: pal.wireframe,
        wireframe: true,
        transparent: true,
        opacity: 0.26,
      });
      this.outerWire = new THREE.Mesh(icoGeo, this.wireMat);
      this.coreGroup.add(this.outerWire);

      // Faceted crystalline inner core
      const innerGeo = new THREE.OctahedronGeometry(1.38, 1);
      this.coreMat = new THREE.MeshStandardMaterial({
        color: pal.corePrimary,
        emissive: pal.coreEmissive,
        emissiveIntensity: 0.45,
        metalness: 0.72,
        roughness: 0.18,
        flatShading: true,
        transparent: true,
        opacity: 0.85,
      });
      this.innerCore = new THREE.Mesh(innerGeo, this.coreMat);
      this.coreGroup.add(this.innerCore);

      // Radiant core halo sprite
      const haloTex = createGlowTexture("rgba(96,165,250,0.75)");
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.coreHalo = new THREE.Sprite(haloMat);
      this.coreHalo.scale.set(6.4, 6.4, 1);
      this.coreGroup.add(this.coreHalo);

      // 3 Precision Gyroscopic Rings + Orbiting Satellites
      this.rings = [];
      const ringSpecs = [
        { radius: 3.15, tube: 0.022, color: pal.ring1, tiltX: 1.15, tiltY: 0.35, speed: 0.32 },
        { radius: 3.95, tube: 0.018, color: pal.ring2, tiltX: -0.78, tiltY: 0.9, speed: -0.24 },
        { radius: 4.7, tube: 0.015, color: pal.ring3, tiltX: 0.42, tiltY: -1.1, speed: 0.18 },
      ];

      ringSpecs.forEach((spec, idx) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(spec.tiltX, spec.tiltY, idx * 0.6);

        const torusGeo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, 110);
        const torusMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.42,
        });
        const ringMesh = new THREE.Mesh(torusGeo, torusMat);
        pivot.add(ringMesh);

        // Glowing satellite node riding on the ring
        const satGeo = new THREE.SphereGeometry(0.11, 14, 14);
        const satMat = new THREE.MeshBasicMaterial({ color: spec.color });
        const sat = new THREE.Mesh(satGeo, satMat);
        sat.position.set(spec.radius, 0, 0);
        pivot.add(sat);

        const satGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: haloTex,
            color: spec.color,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        satGlow.scale.set(0.85, 0.85, 1);
        sat.add(satGlow);

        this.coreGroup.add(pivot);
        this.rings.push({ pivot, ringMat: torusMat, satMat, speed: spec.speed });
      });

      // Morphing 3D Constellation (3 Formations!)
      this.particleCount = isMobileViewport() ? 180 : 360;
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
        size: isMobileViewport() ? 0.14 : 0.16,
        map: haloTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      this.points = new THREE.Points(pGeo, this.pMat);
      this.rootGroup.add(this.points);

      // Dynamic Synaptic Connection Lines (subset of nearest nodes for crisp 60fps)
      this.maxLinkNodes = isMobileViewport() ? 48 : 85;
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

      // Shockwave expanding ring on click
      const pulseGeo = new THREE.RingGeometry(0.9, 1.05, 64);
      this.pulseMat = new THREE.MeshBasicMaterial({
        color: pal.ring2,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      this.pulseRing = new THREE.Mesh(pulseGeo, this.pulseMat);
      this.rootGroup.add(this.pulseRing);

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

        // 1) ORBITAL SPHERE CLOUD
        const phi = Math.acos(1 - (2 * (i + 0.5)) / this.particleCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const rOrb = 3.2 + (i % 7) * 0.65;
        this.targets.orbital[i3] = rOrb * Math.sin(phi) * Math.cos(theta);
        this.targets.orbital[i3 + 1] = rOrb * Math.cos(phi) * 0.82;
        this.targets.orbital[i3 + 2] = rOrb * Math.sin(phi) * Math.sin(theta);

        // 2) NETWORK WAVE LATTICE (3D CRM data grid)
        const cols = Math.ceil(Math.sqrt(this.particleCount));
        const gx = (i % cols) - cols / 2;
        const gz = Math.floor(i / cols) - cols / 2;
        const spacing = isMobileViewport() ? 0.85 : 0.72;
        this.targets.network[i3] = gx * spacing;
        this.targets.network[i3 + 1] =
          Math.sin(gx * 0.45) * 1.15 + Math.cos(gz * 0.45) * 1.15;
        this.targets.network[i3 + 2] = gz * spacing * 0.8;

        // 3) GROWTH VORTEX / EDTECH FUNNEL SPIRAL
        const t = i / this.particleCount;
        const angle = t * Math.PI * 14;
        const funnelR = 0.85 + Math.pow(t, 0.85) * 5.6;
        const funnelY = (t - 0.5) * 7.2;
        this.targets.vortex[i3] = Math.cos(angle) * funnelR;
        this.targets.vortex[i3 + 1] = funnelY;
        this.targets.vortex[i3 + 2] = Math.sin(angle) * funnelR;
      }
    }

    updateLayoutOffset() {
      const wide = window.innerWidth >= 980;
      this.baseOffsetX = wide ? 1.15 : 0;
      this.baseOffsetY = wide ? 0.1 : 0.35;
      this.rootGroup.position.x = this.baseOffsetX;
      this.rootGroup.position.y = this.baseOffsetY;
    }

    setMode(mode) {
      if (!this.targets[mode]) return;
      this.mode = mode;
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
      this.coreMat.color.setHex(pal.corePrimary);
      this.coreMat.emissive.setHex(pal.coreEmissive);
      this.wireMat.color.setHex(pal.wireframe);
      this.lineMat.color.setHex(pal.lineColor);
      this.lineMat.opacity = pal.lineOpacity;
      this.pulseMat.color.setHex(pal.ring2);

      const ringColors = [pal.ring1, pal.ring2, pal.ring3];
      this.rings.forEach((r, i) => {
        r.ringMat.color.setHex(ringColors[i]);
        r.satMat.color.setHex(ringColors[i]);
      });

      this.pMat.blending =
        theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.coreHalo.material.opacity = theme === "light" ? 0.25 : 0.55;

      const paletteChoices = [pal.particleA, pal.particleB, pal.particleC];
      const colorAttr = this.points.geometry.attributes.color;
      for (let i = 0; i < this.particleCount; i++) {
        const c = paletteChoices[i % paletteChoices.length];
        colorAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colorAttr.needsUpdate = true;
    }

    bindEvents() {
      window.addEventListener("pointermove", (e) => {
        this.mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        this.mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      const heroEl = this.canvas.closest(".hero");
      if (heroEl) {
        heroEl.addEventListener("click", (e) => {
          if (e.target.closest("a, button")) return;
          this.triggerPulse();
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
      const height = this.canvas.clientHeight || 720;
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
      const speedMul = isReducedMotion() ? 0.2 : 1.0;

      // Smooth cursor damping
      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;

      // Camera subtle parallax + scroll drift
      this.camera.position.x = this.mouse.x * 1.15;
      this.camera.position.y = 0.2 - this.mouse.y * 0.85 - this.scrollRatio * 1.4;
      this.camera.lookAt(this.baseOffsetX * 0.35, -this.scrollRatio * 0.5, 0);

      // Core rotation & breathing
      const pulseBoost = 1 + this.pulse * 0.22;
      const coreScale =
        (this.mode === "network" ? 0.62 : this.mode === "vortex" ? 0.82 : 1.0) * pulseBoost;
      this.coreGroup.scale.lerp(new THREE.Vector3(coreScale, coreScale, coreScale), 0.06);

      this.outerWire.rotation.y += dt * 0.26 * speedMul;
      this.outerWire.rotation.x += dt * 0.14 * speedMul;
      this.innerCore.rotation.y -= dt * 0.42 * speedMul;
      this.innerCore.rotation.z += dt * 0.22 * speedMul;

      this.rings.forEach((r) => {
        r.pivot.rotation.z += dt * r.speed * speedMul;
        r.pivot.rotation.x += dt * r.speed * 0.2 * speedMul;
      });

      // Morph particle positions smoothly toward active formation
      const targetArr = this.targets[this.mode];
      const posAttr = this.points.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < this.particleCount; i++) {
        const i3 = i * 3;
        let tx = targetArr[i3];
        let ty = targetArr[i3 + 1];
        let tz = targetArr[i3 + 2];

        if (this.mode === "network") {
          ty += Math.sin(t * 1.4 + tx * 0.6 + tz * 0.5) * 0.38;
        } else if (this.mode === "vortex") {
          const rot = t * 0.45 * speedMul;
          const cosR = Math.cos(rot);
          const sinR = Math.sin(rot);
          const rx = tx * cosR - tz * sinR;
          const rz = tx * sinR + tz * cosR;
          tx = rx;
          tz = rz;
        } else {
          ty += Math.sin(t * 0.9 + i * 0.17) * 0.14;
        }

        // Click shockwave radial push
        if (this.pulse > 0.01) {
          const push = 1 + this.pulse * 0.28;
          tx *= push;
          ty *= push;
          tz *= push;
        }

        arr[i3] += (tx - arr[i3]) * 0.065;
        arr[i3 + 1] += (ty - arr[i3 + 1]) * 0.065;
        arr[i3 + 2] += (tz - arr[i3 + 2]) * 0.065;
      }
      posAttr.needsUpdate = true;

      // Gentle group spin
      this.points.rotation.y += dt * 0.08 * speedMul;
      this.lines.rotation.y = this.points.rotation.y;

      // Rebuild synaptic connections among subset of particles
      let segIdx = 0;
      const maxDistSq = this.mode === "network" ? 2.4 : 4.2;
      const maxSegs = this.maxLinkNodes * 3;

      for (let a = 0; a < this.maxLinkNodes && segIdx < maxSegs; a++) {
        const a3 = a * 3;
        const ax = arr[a3], ay = arr[a3 + 1], az = arr[a3 + 2];
        for (let b = a + 1; b < this.maxLinkNodes && segIdx < maxSegs; b++) {
          const b3 = b * 3;
          const dx = ax - arr[b3];
          const dy = ay - arr[b3 + 1];
          const dz = az - arr[b3 + 2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < maxDistSq) {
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

      // Update expanding shockwave ring
      if (this.pulse > 0.005) {
        this.pulse = Math.max(0, this.pulse - dt * 1.45);
        const s = 1 + (1 - this.pulse) * 6.5;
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
     2. INTERACTIVE 3D ECOSYSTEM GALAXY — thecrm.uz <-> Major Educational Clients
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

      // Drag orbit state
      this.isDragging = false;
      this.lastPointer = { x: 0, y: 0 };
      this.yaw = 0.35;
      this.targetYaw = 0.35;
      this.pitch = 0.34;
      this.targetPitch = 0.34;

      this.clientSpecs = [
        { id: "nekov", name: "Nekov School", initials: "NS", angle: 0.35, radius: 4.15, y: 0.75, color: 0x3b82f6 },
        { id: "myschool", name: "My School", initials: "MS", angle: 1.92, radius: 4.35, y: -0.55, color: 0x06b6d4 },
        { id: "grantedu", name: "Grant Edu", initials: "GE", angle: 3.5, radius: 4.05, y: 0.65, color: 0x10b981 },
        { id: "qorakol", name: "Qorakol Ziyo", initials: "QZ", angle: 5.05, radius: 4.45, y: -0.45, color: 0x8b5cf6 },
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

      // Lights
      this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
      const p1 = new THREE.PointLight(0x60a5fa, 2.8, 30);
      p1.position.set(6, 7, 7);
      this.scene.add(p1);
      const p2 = new THREE.PointLight(0x22d3ee, 2.2, 30);
      p2.position.set(-7, -4, 6);
      this.scene.add(p2);

      this.orbitGroup = new THREE.Group();
      this.scene.add(this.orbitGroup);

      const haloTex = createGlowTexture("rgba(96,165,250,0.85)");

      // Subtle architectural floor grid rings
      [2.3, 4.25, 5.8].forEach((rad, i) => {
        const ringGeo = new THREE.RingGeometry(rad - 0.015, rad + 0.015, 96);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x60a5fa,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: i === 1 ? 0.24 : 0.11,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -1.1;
        this.orbitGroup.add(ring);
      });

      // Central thecrm.uz Hub
      const hubGeo = new THREE.TorusKnotGeometry(0.92, 0.26, 96, 16);
      this.hubMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.65,
        metalness: 0.78,
        roughness: 0.16,
      });
      this.centralHub = new THREE.Mesh(hubGeo, this.hubMat);
      this.orbitGroup.add(this.centralHub);

      const hubGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTex,
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      hubGlow.scale.set(4.5, 4.5, 1);
      this.centralHub.add(hubGlow);

      // Build 4 Client 3D Satellites + Curved Data Streams + Packets + Floating Labels
      this.nodes = [];
      this.packets = [];
      this.pickables = [];
      this.labels = [];

      if (this.labelContainer) {
        this.labelContainer.innerHTML = "";

        // Center hub pill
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

        // Crystal planet mesh
        const geo = new THREE.DodecahedronGeometry(0.54, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.35,
          metalness: 0.65,
          roughness: 0.22,
          flatShading: true,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { clientIndex: idx };
        group.add(mesh);
        this.pickables.push(mesh);

        // Orbit halo ring around node
        const nRingGeo = new THREE.TorusGeometry(0.82, 0.02, 10, 48);
        const nRingMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.5,
        });
        const nRing = new THREE.Mesh(nRingGeo, nRingMat);
        nRing.rotation.x = Math.PI / 2.6;
        group.add(nRing);

        // Glow sprite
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

        // Curved 3D Bezier Data Conduit from centralHub to client
        const mid = pos.clone().multiplyScalar(0.5);
        mid.y += 1.05;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, pos);
        const curvePts = curve.getPoints(36);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
        const lineMat = new THREE.LineBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.38,
        });
        const conduit = new THREE.Line(lineGeo, lineMat);
        this.orbitGroup.add(conduit);

        // Travelling Data Packets (2 per client)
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

        // 3D-tracked floating HTML button label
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
            if (typeof this.onSelectClient === "function") {
              this.onSelectClient(idx);
            }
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

      // Ambient starfield around the galaxy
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
        new THREE.PointsMaterial({
          color: 0x93c5fd,
          size: 0.08,
          transparent: true,
          opacity: 0.55,
        })
      );
      this.orbitGroup.add(this.stars);

      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();
      this.focusClient(0);
    }

    focusClient(index) {
      if (index < 0 || index >= this.nodes.length) return;
      this.activeIndex = index;
      const spec = this.clientSpecs[index];
      // Gently orient orbit so focused node faces viewer
      this.targetYaw = Math.PI / 2 - spec.angle;
      this.targetPitch = 0.28;

      this.nodes.forEach((n, idx) => {
        const active = idx === index;
        n.mat.emissiveIntensity = active ? 0.85 : 0.28;
        n.ringMat.opacity = active ? 0.95 : 0.35;
        n.conduitMat.opacity = active ? 0.85 : 0.25;
        if (n.labelEl) {
          n.labelEl.classList.toggle("is-active", active);
        }
      });
    }

    setTheme(theme) {
      this.theme = theme;
      this.stars.material.opacity = theme === "light" ? 0.25 : 0.55;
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

        // Treat short click as 3D raycast pick
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist < 6) {
          const rect = this.canvas.getBoundingClientRect();
          this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          this.raycaster.setFromCamera(this.pointerNDC, this.camera);
          const hits = this.raycaster.intersectObjects(this.pickables, false);
          if (hits.length > 0) {
            const idx = hits[0].object.userData.clientIndex;
            this.focusClient(idx);
            if (typeof this.onSelectClient === "function") {
              this.onSelectClient(idx);
            }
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

    updateCameraFraming(width) {
      const isNarrow = width < 520;
      this.camera.position.set(0, isNarrow ? 2.1 : 2.35, isNarrow ? 15.6 : 12.2);
      this.camera.lookAt(0, 0.05, 0);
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

      // Gentle auto-drift when not dragging
      if (!this.isDragging) {
        this.targetYaw += dt * 0.1 * speedMul;
      }

      this.yaw += (this.targetYaw - this.yaw) * 0.075;
      this.pitch += (this.targetPitch - this.pitch) * 0.075;

      this.orbitGroup.rotation.y = this.yaw;
      this.orbitGroup.rotation.x = this.pitch;

      this.centralHub.rotation.y += dt * 0.48 * speedMul;
      this.centralHub.rotation.x += dt * 0.25 * speedMul;

      const width = this.canvas.clientWidth || 720;
      const height = this.canvas.clientHeight || 440;

      // Project center hub label
      if (this.hubLabelEl) {
        const hubWorld = new THREE.Vector3(0, -1.25, 0);
        this.orbitGroup.localToWorld(hubWorld);
        const pt = this.projectToScreen(hubWorld, width, height);
        const cx = Math.max(58, Math.min(width - 58, pt.x));
        const cy = Math.max(58, Math.min(height - 26, pt.y));
        this.hubLabelEl.style.transform = `translate(-50%, -50%) translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      }

      // Animate client nodes + sync projected 2D HUD pills (safely clamped inside card)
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

      // Animate travelling light packets along curved conduits
      this.packets.forEach((pkt) => {
        const raw = (t * pkt.speed * speedMul + pkt.offset) % 1;
        const u = pkt.reverse ? 1 - raw : raw;
        const pos = pkt.curve.getPoint(u);
        pkt.mesh.position.copy(pos);
      });

      this.renderer.render(this.scene, this.camera);
    }
  }

  /* =========================================================================
     Public Bootstrap Controller (with graceful fallback if Three.js offline)
     ========================================================================= */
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
          this.hero = new HeroScene3D(heroCanvas);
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

    setHeroMode(mode) {
      if (this.hero) this.hero.setMode(mode);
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
