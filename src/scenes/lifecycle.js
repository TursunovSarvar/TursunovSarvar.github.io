/**
 * ASTRA Scenes — Shared WebGL Loader & Performance Lifecycle Controller
 * - Lazy-loads Three.js only when a 3D stage nears viewport (never blocks LCP)
 * - Caps DPR (1.5 desktop / 1.0 mobile), pauses when offscreen or document.hidden
 * - Respects prefers-reduced-motion cleanly
 */
(function (root) {
  "use strict";

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  let threePromise = null;

  function isReducedMotion() {
    return Boolean(reducedMotionQuery.matches);
  }

  function isLowPowerMobile() {
    return window.innerWidth < 768;
  }

  function getCappedDpr() {
    const raw = window.devicePixelRatio || 1;
    return Math.min(raw, isLowPowerMobile() ? 1.0 : 1.5);
  }

  function hasWebGL() {
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (_) {
      return false;
    }
  }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!hasWebGL()) return Promise.reject(new Error("WebGL unavailable"));
    if (threePromise) return threePromise;

    threePromise = new Promise((resolve, reject) => {
      const loadScript = (src, onFail) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => (window.THREE ? resolve(window.THREE) : onFail());
        s.onerror = onFail;
        document.head.appendChild(s);
      };

      loadScript("https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js", () => {
        loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", () => {
          reject(new Error("Three.js CDN load failed"));
        });
      });
    });

    return threePromise;
  }

  /**
   * Generates a subtle procedural brushed anodized-graphite texture for PBR metal realism.
   */
  function createBrushedMetalTexture(THREE) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 112 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 26);
      ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
      ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createGlowSpriteTex(THREE, colorStr) {
    const size = 96;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.28, colorStr || "rgba(184,243,216,0.8)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }

  /**
   * Managed animation controller tied to element visibility & tab focus.
   */
  function createLoop(element, onFrame) {
    let visible = true;
    let rafId = null;
    let lastTime = performance.now();
    let disposed = false;

    function tick(now) {
      rafId = null;
      if (disposed || document.hidden || !visible) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      onFrame(dt, now);
      if (!isReducedMotion()) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function request() {
      if (disposed || document.hidden || !visible) return;
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              visible = entries[0] ? entries[0].isIntersecting : true;
              if (visible) request();
            },
            { threshold: 0.02 }
          )
        : null;

    if (io && element) io.observe(element);

    const onVis = () => {
      if (!document.hidden && visible) request();
    };
    document.addEventListener("visibilitychange", onVis);

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", request);
    }

    request();

    return {
      kick: request,
      dispose() {
        disposed = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (io) io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
      },
    };
  }

  root.ASTRA_SCENE_CORE = {
    isReducedMotion,
    isLowPowerMobile,
    getCappedDpr,
    hasWebGL,
    loadThree,
    createBrushedMetalTexture,
    createGlowSpriteTex,
    createLoop,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
