/**
 * ASTRA UI — Shared Shell (Header, Mobile Drawer w/ Focus Trap, Theme, Language, Legacy Anchors)
 */
(function (root) {
  "use strict";

  const LANGS = ["ru", "uz", "en"];
  const LANG_KEY = "astra_lang";
  const THEME_KEY = "astra_theme";
  const SUMMARY_KEY = "astra_last_lab_summary";

  const listeners = [];

  function detectLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q && LANGS.includes(q.toLowerCase())) return q.toLowerCase();
    } catch (_) {}
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && LANGS.includes(saved)) return saved;
    } catch (_) {}
    return "ru";
  }

  function detectTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return "dark";
  }

  const state = {
    lang: detectLang(),
    theme: detectTheme(),
    base: document.documentElement.getAttribute("data-base") || "./",
    page: document.documentElement.getAttribute("data-page") || "home",
    drawerOpen: false,
    lastLabSummary: "",
    lastLabName: "",
  };

  try {
    const savedSum = sessionStorage.getItem(SUMMARY_KEY);
    if (savedSum) {
      const parsed = JSON.parse(savedSum);
      state.lastLabSummary = parsed.summary || "";
      state.lastLabName = parsed.lab || "";
    }
  } catch (_) {}

  function url(rel) {
    if (/^(https?:|mailto:|tel:|#)/i.test(rel)) return rel;
    const base = state.base.endsWith("/") ? state.base : state.base + "/";
    return base + rel.replace(/^\/+/, "");
  }

  function getLocale() {
    return root.ASTRA_LOCALES[state.lang] || root.ASTRA_LOCALES.ru;
  }

  function pick(localizedObj) {
    if (!localizedObj) return "";
    if (typeof localizedObj === "string") return localizedObj;
    return localizedObj[state.lang] || localizedObj.ru || "";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    if (state.theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch (_) {}
  }

  function setLang(lang) {
    if (!LANGS.includes(lang) || lang === state.lang) return;
    const scrollY = window.scrollY;
    state.lang = lang;
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (_) {}
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("lang", lang);
      window.history.replaceState(null, "", u.pathname + u.search + window.location.hash);
    } catch (_) {}

    renderHeaderAndFooter();
    listeners.forEach((fn) => fn(lang));
    window.scrollTo(0, scrollY);
  }

  function setLastLabSummary(labName, summaryText) {
    state.lastLabName = labName || "";
    state.lastLabSummary = summaryText || "";
    try {
      sessionStorage.setItem(
        SUMMARY_KEY,
        JSON.stringify({ lab: state.lastLabName, summary: state.lastLabSummary })
      );
    } catch (_) {}
  }

  function onLangChange(fn) {
    listeners.push(fn);
  }

  function getNavItems(L) {
    return [
      { key: "labs", label: L.nav.labs, href: url("labs/") },
      { key: "work", label: L.nav.work, href: url("work/") },
      { key: "method", label: L.nav.method, href: url("method/") },
      { key: "about", label: L.nav.about, href: url("about/") },
      { key: "insights", label: L.nav.insights, href: url("insights/") },
    ];
  }

  function isCurrentNav(key) {
    if (key === "labs") return state.page === "labs" || state.page.startsWith("lab-");
    if (key === "work") return state.page === "work" || state.page === "case-detail";
    if (key === "insights") return state.page === "insights" || state.page === "insight-detail";
    return state.page === key;
  }

  function renderHeaderAndFooter() {
    const L = getLocale();
    document.documentElement.lang = state.lang;

    const skipEl = document.querySelector(".skip-link");
    if (skipEl) skipEl.textContent = L.nav.skip;

    const headerMount = document.getElementById("siteHeader");
    if (headerMount) {
      const navItems = getNavItems(L);
      const navHtml = navItems
        .map(
          (item) =>
            `<a class="nav-link" href="${esc(item.href)}"${
              isCurrentNav(item.key) ? ' aria-current="page"' : ""
            }>${esc(item.label)}</a>`
        )
        .join("");

      const langBtns = LANGS.map(
        (code) =>
          `<button type="button" class="lang-btn" data-lang="${code}" aria-pressed="${
            state.lang === code
          }">${code.toUpperCase()}</button>`
      ).join("");

      const mobileNavHtml = navItems
        .concat([{ key: "contact", label: L.nav.contact, href: url("contact/") }])
        .map(
          (item) =>
            `<li><a href="${esc(item.href)}"${
              isCurrentNav(item.key) ? ' aria-current="page"' : ""
            }><span>${esc(item.label)}</span><span class="mono">→</span></a></li>`
        )
        .join("");

      headerMount.innerHTML = `
        <div class="wrap header-inner">
          <a class="brand" href="${esc(url("index.html"))}" aria-label="${esc(L.meta.siteName)} — ${esc(L.nav.home)}">
            <span class="brand-mark" aria-hidden="true">ST</span>
            <span class="brand-text">
              <span class="brand-name">${esc(L.meta.siteName.toUpperCase())}</span>
              <span class="brand-sub">${esc(L.nav.brandSub)}</span>
            </span>
          </a>

          <nav class="nav-desktop" aria-label="${esc(L.nav.home)}">${navHtml}</nav>

          <div class="header-controls">
            <div class="lang-switch" role="group" aria-label="Language">${langBtns}</div>
            <button type="button" class="icon-btn" id="themeToggleBtn" aria-label="${esc(L.nav.themeToggle)}" title="${esc(L.nav.themeToggle)}">
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            </button>
            <a class="btn btn-primary btn-sm header-cta" href="${esc(url("contact/"))}">${esc(L.nav.cta)} ↗</a>
            <button type="button" class="menu-btn" id="mobileMenuBtn" aria-expanded="${state.drawerOpen}" aria-controls="mobileDrawer">${esc(
        state.drawerOpen ? L.nav.close : L.nav.menu
      )}</button>
          </div>
        </div>
      `;

      // Mount/update drawer outside <header> so header backdrop-filter never traps position:fixed height
      let drawer = document.getElementById("mobileDrawer");
      if (!drawer) {
        drawer = document.createElement("div");
        drawer.className = "mobile-drawer";
        drawer.id = "mobileDrawer";
        headerMount.insertAdjacentElement("afterend", drawer);
      }
      drawer.hidden = !state.drawerOpen;
      drawer.innerHTML = `
        <nav aria-label="${esc(L.nav.menu)}">
          <ul class="mobile-nav-list">${mobileNavHtml}</ul>
        </nav>
        <a class="btn btn-primary" href="${esc(url("contact/"))}">${esc(L.nav.cta)} ↗</a>
      `;

      // Bind language switcher
      headerMount.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => setLang(btn.dataset.lang));
      });

      // Bind theme toggle
      const themeBtn = headerMount.querySelector("#themeToggleBtn");
      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          setTheme(state.theme === "dark" ? "light" : "dark");
        });
      }

      // Bind mobile drawer with body scroll lock + Escape + focus return
      const menuBtn = headerMount.querySelector("#mobileMenuBtn");
      if (menuBtn && drawer) {
        const setDrawer = (open, returnFocus) => {
          state.drawerOpen = Boolean(open);
          drawer.hidden = !state.drawerOpen;
          menuBtn.setAttribute("aria-expanded", String(state.drawerOpen));
          menuBtn.textContent = state.drawerOpen ? getLocale().nav.close : getLocale().nav.menu;
          document.body.classList.toggle("menu-locked", state.drawerOpen);
          if (state.drawerOpen) {
            const firstLink = drawer.querySelector("a, button");
            if (firstLink) firstLink.focus();
          } else if (returnFocus) {
            menuBtn.focus();
          }
        };

        menuBtn.addEventListener("click", () => setDrawer(!state.drawerOpen, false));

        if (!drawer.dataset.kbBound) {
          drawer.dataset.kbBound = "1";
          drawer.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setDrawer(false, true);
              return;
            }
            if (e.key === "Tab" && state.drawerOpen) {
              const focusables = Array.from(drawer.querySelectorAll("a[href], button:not([disabled])"));
              if (!focusables.length) return;
              const first = focusables[0];
              const last = focusables[focusables.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
          });
        }
      }
    }

    const footerMount = document.getElementById("siteFooter");
    if (footerMount) {
      const P = root.ASTRA_PROFILE;
      const resumeHref = url(P.contacts.resumeByLang[state.lang] || P.contacts.resumeByLang.ru);
      footerMount.innerHTML = `
        <div class="wrap footer-inner">
          <div>
            <strong>${esc(L.footer.copy)}</strong>
            <span class="mono" style="display:block;margin-top:4px">${esc(L.footer.note)}</span>
          </div>
          <div class="footer-links">
            <a href="${esc(url("labs/"))}">${esc(L.nav.labs)}</a>
            <a href="${esc(url("work/"))}">${esc(L.nav.work)}</a>
            <a href="${esc(url("method/"))}">${esc(L.nav.method)}</a>
            <a href="${esc(url("about/"))}">${esc(L.nav.about)}</a>
            <a href="${esc(url("insights/"))}">${esc(L.nav.insights)}</a>
            <a href="${esc(resumeHref)}" download>PDF</a>
            <a href="${esc(P.contacts.thecrmUrl)}" target="_blank" rel="noopener">TheCRM ↗</a>
          </div>
        </div>
      `;
    }
  }

  function initScrollAndReveal() {
    const bar = document.getElementById("scrollProgress");
    if (bar) {
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)).toFixed(1) + "%" : "0%";
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    const els = Array.from(document.querySelectorAll(".reveal"));
    const revealNearViewport = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh + 220) {
          el.classList.add("is-in");
        }
      });
    };
    revealNearViewport();

    if ("IntersectionObserver" in window && els.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0, rootMargin: "160px 0px 220px 0px" }
      );
      els.forEach((el) => {
        if (!el.classList.contains("is-in")) io.observe(el);
      });
      window.addEventListener("hashchange", () => setTimeout(revealNearViewport, 40));
    } else {
      els.forEach((el) => el.classList.add("is-in"));
    }
  }

  function initGlobalShortcuts() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.drawerOpen) {
        state.drawerOpen = false;
        document.body.classList.remove("menu-locked");
        const drawer = document.getElementById("mobileDrawer");
        const btn = document.getElementById("mobileMenuBtn");
        if (drawer) drawer.hidden = true;
        if (btn) {
          btn.setAttribute("aria-expanded", "false");
          btn.textContent = getLocale().nav.menu;
          btn.focus();
        }
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1120 && state.drawerOpen) {
        state.drawerOpen = false;
        document.body.classList.remove("menu-locked");
        const drawer = document.getElementById("mobileDrawer");
        if (drawer) drawer.hidden = true;
      }
    });
  }

  function init() {
    document.documentElement.classList.add("js");
    setTheme(state.theme);
    renderHeaderAndFooter();
    initGlobalShortcuts();
    // Defer reveal until page content mounts
    setTimeout(initScrollAndReveal, 40);
  }

  root.ASTRA_SHELL = {
    state,
    url,
    getLocale,
    pick,
    esc,
    setLang,
    setTheme,
    setLastLabSummary,
    onLangChange,
    init,
    refreshReveal: initScrollAndReveal,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
