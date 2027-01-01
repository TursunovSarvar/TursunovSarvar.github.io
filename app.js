(function () {
  "use strict";

  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const SUPPORTED = DATA.supportedLangs || ["ru", "uz", "en"];
  const STORAGE_KEY = "st_portfolio_lang";

  let currentLang = detectInitialLang();
  let currentStep = 1;
  let menuOpen = false;

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = (params.get("lang") || "").toLowerCase();
      if (SUPPORTED.includes(fromUrl)) return fromUrl;
    } catch (_) {}

    try {
      const fromStorage = localStorage.getItem(STORAGE_KEY);
      if (fromStorage && SUPPORTED.includes(fromStorage)) return fromStorage;
    } catch (_) {}

    return DATA.defaultLang || "ru";
  }

  function getLocale(lang) {
    return DATA.locales[lang] || DATA.locales[DATA.defaultLang] || DATA.locales.ru;
  }

  function getPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => {
        if (attrs[key] !== undefined && attrs[key] !== null) {
          node.setAttribute(key, String(attrs[key]));
        }
      });
    }
    if (typeof text === "string") {
      node.textContent = text;
    }
    return node;
  }

  function updateContacts(lang) {
    const c = DATA.contacts;
    if (!c) return;

    document.querySelectorAll('[data-contact="telegram"]').forEach((a) => {
      a.setAttribute("href", c.telegramUrl);
    });
    document.querySelectorAll('[data-contact-text="telegram"]').forEach((s) => {
      s.textContent = c.telegramDisplay;
    });

    document.querySelectorAll('[data-contact="email"]').forEach((a) => {
      a.setAttribute("href", "mailto:" + c.email);
    });
    document.querySelectorAll('[data-contact-text="email"]').forEach((s) => {
      s.textContent = c.email;
    });

    document.querySelectorAll('[data-contact="phone"]').forEach((a) => {
      a.setAttribute("href", "tel:" + c.phoneHref);
    });
    document.querySelectorAll('[data-contact-text="phone"]').forEach((s) => {
      s.textContent = c.phoneDisplay;
    });

    const resumeUrl = (c.resumeByLang && c.resumeByLang[lang]) || (c.resumeByLang && c.resumeByLang.ru);
    if (resumeUrl) {
      document.querySelectorAll('[data-contact="resume"]').forEach((a) => {
        a.setAttribute("href", resumeUrl);
      });
    }
  }

  function buildMediaFigure(media, labels) {
    const figure = el("figure", { class: "project-figure" });
    if (!media) return figure;

    if (media.type === "lead-path" && Array.isArray(media.steps)) {
      const ol = el("ol", { class: "lead-path" });
      media.steps.forEach((step) => {
        const li = el("li", step.key ? { class: "is-key" } : null, step.text);
        ol.appendChild(li);
      });
      figure.appendChild(ol);
    } else if (media.type === "image") {
      const picture = el("picture");
      if (media.src) {
        picture.appendChild(el("source", { type: "image/webp", srcset: media.src }));
      }
      const img = el("img", {
        src: media.fallbackSrc || media.src,
        width: media.width || 1200,
        height: media.height || 800,
        alt: media.alt || "",
        loading: "lazy",
        decoding: "async",
      });
      picture.appendChild(img);
      figure.appendChild(picture);
    } else if (media.type === "video") {
      const btn = el("button", {
        type: "button",
        class: "video-cover",
        "aria-label": media.playLabel || labels.playVideo || "Watch video",
      });
      const cover = el("img", {
        src: media.poster,
        width: media.width || 1280,
        height: media.height || 720,
        alt: media.alt || "",
        loading: "lazy",
        decoding: "async",
      });
      const badge = el("span", { class: "video-cover-label" }, media.playLabel || labels.playVideo);
      btn.appendChild(cover);
      btn.appendChild(badge);
      btn.addEventListener("click", () => {
        const video = el("video", {
          controls: "",
          playsinline: "",
          preload: "metadata",
          poster: media.poster,
          width: media.width || 1280,
          height: media.height || 720,
        });
        video.appendChild(el("source", { src: media.videoSrc, type: media.videoType || "video/mp4" }));
        if (media.captionsSrc) {
          video.appendChild(
            el("track", {
              kind: "subtitles",
              src: media.captionsSrc,
              srclang: currentLang,
              default: "",
            })
          );
        }
        btn.replaceWith(video);
        video.play().catch(() => {});
      });
      figure.appendChild(btn);
    }

    if (media.caption) {
      figure.appendChild(el("figcaption", null, media.caption));
    }

    return figure;
  }

  function renderProjects(locale) {
    const container = document.getElementById("projectList");
    if (!container || !locale.projects || !Array.isArray(locale.projects.items)) return;

    const labels = locale.projects.labels;
    container.textContent = "";

    locale.projects.items.forEach((item) => {
      const article = el("article", { class: "project", id: "project-" + item.id });
      const body = el("div", { class: "project-body" });

      const meta = el("p", { class: "project-meta" });
      if (item.period) meta.appendChild(el("span", null, item.period));
      if (item.role) meta.appendChild(el("span", null, item.role));
      body.appendChild(meta);

      body.appendChild(el("h3", { class: "project-name" }, item.name));

      if (item.subtitle) {
        const sub = el("p", { class: "project-sub" });
        if (item.subtitleUrl) {
          sub.appendChild(
            el(
              "a",
              { href: item.subtitleUrl, target: "_blank", rel: "noopener" },
              item.subtitle
            )
          );
        } else {
          sub.textContent = item.subtitle;
        }
        body.appendChild(sub);
      }

      const dl = el("dl", { class: "project-facts" });

      if (item.task) {
        const row = el("div");
        row.appendChild(el("dt", null, labels.task));
        row.appendChild(el("dd", null, item.task));
        dl.appendChild(row);
      }

      if (Array.isArray(item.actions) && item.actions.length) {
        const row = el("div");
        row.appendChild(el("dt", null, labels.actions));
        const dd = el("dd");
        const ol = el("ol");
        item.actions.forEach((act) => ol.appendChild(el("li", null, act)));
        dd.appendChild(ol);
        row.appendChild(dd);
        dl.appendChild(row);
      }

      if (item.stage) {
        const row = el("div");
        row.appendChild(el("dt", null, labels.stage));
        row.appendChild(el("dd", null, item.stage));
        dl.appendChild(row);
      }

      if (item.proof) {
        const row = el("div");
        row.appendChild(el("dt", null, labels.proof));
        const dd = el("dd");
        if (item.proofUrl) {
          dd.appendChild(
            el("a", { href: item.proofUrl, target: "_blank", rel: "noopener" }, item.proof)
          );
        } else {
          dd.textContent = item.proof;
        }
        row.appendChild(dd);
        dl.appendChild(row);
      }

      body.appendChild(dl);

      if (item.note) {
        body.appendChild(el("p", { class: "project-note" }, item.note));
      }

      article.appendChild(body);
      article.appendChild(buildMediaFigure(item.media, labels));
      container.appendChild(article);
    });
  }

  function applyLanguage(lang, opts) {
    const options = opts || {};
    if (!SUPPORTED.includes(lang)) lang = DATA.defaultLang || "ru";
    currentLang = lang;
    const locale = getLocale(lang);

    // Keep current vertical position when switching languages mid-page
    const savedScrollY = options.preserveScroll ? window.scrollY : null;

    document.documentElement.lang = lang;
    if (locale.meta) {
      document.title = locale.meta.title;
      const desc = document.querySelector('meta[name="description"]');
      if (desc && locale.meta.description) {
        desc.setAttribute("content", locale.meta.description);
      }
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle && locale.meta.title) ogTitle.setAttribute("content", locale.meta.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc && locale.meta.description) ogDesc.setAttribute("content", locale.meta.description);
    }

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = getPath(locale, key);
      if (typeof val === "string") {
        node.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const key = node.getAttribute("data-i18n-aria");
      const val = getPath(locale, key);
      if (typeof val === "string") {
        node.setAttribute("aria-label", val);
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
      const key = node.getAttribute("data-i18n-alt");
      const val = getPath(locale, key);
      if (typeof val === "string") {
        node.setAttribute("alt", val);
      }
    });

    const langCurrentBtn = document.getElementById("langCurrent");
    if (langCurrentBtn) {
      langCurrentBtn.textContent = lang.toUpperCase();
    }

    const menuBtn = document.getElementById("menuBtn");
    if (menuBtn) {
      menuBtn.textContent = menuOpen ? locale.header.menuClose : locale.header.menu;
    }

    document.querySelectorAll(".lang-link").forEach((link) => {
      const isCurrent = link.getAttribute("data-lang") === lang;
      if (isCurrent) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    updateContacts(lang);
    renderProjects(locale);

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}

    if (options.updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(null, "", url.pathname + url.search + window.location.hash);
      } catch (_) {}
    }

    if (savedScrollY !== null) {
      window.scrollTo(0, savedScrollY);
    }
  }

  /* ---------- Интерактивный учебный пример (доступные вкладки) ---------- */
  function initExampleTabs() {
    const tablist = document.getElementById("exampleTabs");
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll(".step-tab"));
    const panels = tabs.map((tab) => {
      const step = tab.getAttribute("data-step");
      return document.getElementById("step-panel-" + step);
    });

    tablist.setAttribute("role", "tablist");
    tabs.forEach((tab, idx) => {
      const step = tab.getAttribute("data-step");
      const panel = panels[idx];
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "step-panel-" + step);
      if (panel) {
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
        panel.setAttribute("tabindex", "0");
      }
    });

    function activateStep(stepNumber, moveFocusToTab) {
      const step = Math.max(1, Math.min(tabs.length, Number(stepNumber) || 1));
      currentStep = step;

      tabs.forEach((tab, idx) => {
        const isActive = idx + 1 === step;
        tab.setAttribute("aria-selected", String(isActive));
        tab.setAttribute("tabindex", isActive ? "0" : "-1");
        const panel = panels[idx];
        if (panel) {
          panel.hidden = !isActive;
        }
        if (isActive && moveFocusToTab) {
          tab.focus();
        }
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        activateStep(idx + 1, false);
      });

      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          activateStep(((idx + 1) % tabs.length) + 1, true);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          activateStep(((idx - 1 + tabs.length) % tabs.length) + 1, true);
        } else if (e.key === "Home") {
          e.preventDefault();
          activateStep(1, true);
        } else if (e.key === "End") {
          e.preventDefault();
          activateStep(tabs.length, true);
        }
      });
    });

    document.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.getAttribute("data-go"));
        activateStep(target, true);
      });
    });

    activateStep(1, false);
  }

  /* ---------- Мобильное меню ---------- */
  function initMobileMenu() {
    const menuBtn = document.getElementById("menuBtn");
    const langCurrentBtn = document.getElementById("langCurrent");
    const menu = document.getElementById("mobileMenu");
    if (!menuBtn || !menu) return;

    function setOpen(nextOpen, returnFocusTo) {
      menuOpen = Boolean(nextOpen);
      menu.hidden = !menuOpen;
      menuBtn.setAttribute("aria-expanded", String(menuOpen));
      if (langCurrentBtn) {
        langCurrentBtn.setAttribute("aria-expanded", String(menuOpen));
      }
      const locale = getLocale(currentLang);
      menuBtn.textContent = menuOpen ? locale.header.menuClose : locale.header.menu;
      if (!menuOpen && returnFocusTo) {
        returnFocusTo.focus();
      }
    }

    menuBtn.addEventListener("click", () => setOpen(!menuOpen));
    if (langCurrentBtn) {
      langCurrentBtn.addEventListener("click", () => setOpen(!menuOpen));
    }

    menu.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuOpen) {
        setOpen(false, menuBtn);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768 && menuOpen) {
        setOpen(false);
      }
    });
  }

  /* ---------- Переключение языков (без потери текущего раздела) ---------- */
  function initLanguageSwitcher() {
    document.querySelectorAll(".lang-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const lang = link.getAttribute("data-lang");
        if (!lang) return;
        applyLanguage(lang, { updateUrl: true, preserveScroll: true });

        // Close mobile drawer after picking a language on mobile
        const menu = document.getElementById("mobileMenu");
        const menuBtn = document.getElementById("menuBtn");
        const langCurrentBtn = document.getElementById("langCurrent");
        if (menuOpen && menu && menuBtn) {
          menuOpen = false;
          menu.hidden = true;
          menuBtn.setAttribute("aria-expanded", "false");
          if (langCurrentBtn) langCurrentBtn.setAttribute("aria-expanded", "false");
          menuBtn.textContent = getLocale(currentLang).header.menu;
        }
      });
    });
  }

  // Старт
  initExampleTabs();
  initMobileMenu();
  initLanguageSwitcher();
  applyLanguage(currentLang, { updateUrl: false, preserveScroll: false });
})();
