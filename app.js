(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const ICONS = {
    briefcase:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path><path d="M2 12h20"></path></svg>',
    users:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    bolt:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
    video:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>',
  };

  let state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    filter: "all",
  };

  let toastTimer = null;

  function getInitialLang() {
    try {
      const saved = localStorage.getItem("sarvar_bio_lang");
      if (saved && DATA.locales[saved]) return saved;
    } catch (_) {}
    return "ru";
  }

  function getInitialTheme() {
    try {
      const saved = localStorage.getItem("sarvar_bio_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return "light";
  }

  function getNested(obj, path) {
    return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("sarvar_bio_theme", theme);
    } catch (_) {}
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyToClipboard(text, locale) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      showToast(locale.contact.copiedToast);
    } catch (_) {
      showToast(text);
    }
  }

  function renderTextNodes(locale) {
    document.title = locale.metaTitle;
    document.documentElement.lang = state.lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "hero.headline") {
        el.innerHTML = locale.hero.headlineHtml;
        return;
      }
      const value = getNested(locale, key);
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isActive = btn.dataset.lang === state.lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function renderMetrics(locale) {
    const el = document.getElementById("metricsStrip");
    if (!el) return;
    el.innerHTML = locale.metrics
      .map(
        (m) => `
        <div class="metric-card">
          <div class="metric-value">${escapeHtml(m.value)}</div>
          <div class="metric-label">${escapeHtml(m.label)}</div>
        </div>
      `
      )
      .join("");
  }

  function renderClients(locale) {
    const el = document.getElementById("clientsGrid");
    if (!el) return;
    el.innerHTML = locale.clients.items
      .map(
        (c) => `
        <article class="client-card">
          <div class="client-top">
            <span class="client-monogram" aria-hidden="true">${escapeHtml(c.initials)}</span>
            <span class="client-tag">${escapeHtml(c.category)}</span>
          </div>
          <div>
            <h3 class="client-name">${escapeHtml(c.name)}</h3>
            <p class="client-role">${escapeHtml(c.role)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderAbout(locale) {
    const storyEl = document.getElementById("aboutStory");
    const factsEl = document.getElementById("profileFacts");

    if (storyEl) {
      const paragraphsHtml = locale.about.paragraphs
        .map((p) => `<p class="about-paragraph">${escapeHtml(p)}</p>`)
        .join("");
      const principlesHtml = `
        <div class="about-principles">
          ${locale.about.principles
            .map(
              (pr) => `
            <div class="principle-chip">
              <span class="principle-title">${escapeHtml(pr.title)}</span>
              <span class="principle-text">${escapeHtml(pr.text)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `;
      storyEl.innerHTML = paragraphsHtml + principlesHtml;
    }

    if (factsEl) {
      factsEl.innerHTML = locale.about.facts
        .map(
          (f) => `
          <div class="profile-fact-row">
            <dt>${escapeHtml(f.label)}</dt>
            <dd>${escapeHtml(f.value)}</dd>
          </div>
        `
        )
        .join("");
    }
  }

  function renderTimelineFilters(locale) {
    const el = document.getElementById("timelineFilters");
    if (!el) return;
    el.innerHTML = locale.experience.filters
      .map(
        (f) => `
        <button
          type="button"
          class="filter-btn ${state.filter === f.id ? "is-active" : ""}"
          role="tab"
          aria-selected="${state.filter === f.id}"
          data-filter="${escapeHtml(f.id)}"
        >
          ${escapeHtml(f.label)}
        </button>
      `
      )
      .join("");

    el.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        renderTimelineFilters(locale);
        renderTimeline(locale);
      });
    });
  }

  function renderTimeline(locale) {
    const el = document.getElementById("timelineList");
    if (!el) return;

    const items =
      state.filter === "all"
        ? locale.experience.items
        : locale.experience.items.filter((item) => item.category === state.filter);

    el.innerHTML = items
      .map((item) => {
        const orgHtml = item.orgUrl
          ? `<a href="${escapeHtml(item.orgUrl)}" target="_blank" rel="noopener noreferrer" class="inline-accent-link">${escapeHtml(item.org)}</a>`
          : escapeHtml(item.org);

        const badgeHtml = item.badge
          ? `<span class="timeline-badge ${item.badgeType === "growth" ? "timeline-badge-growth" : ""}">${escapeHtml(item.badge)}</span>`
          : "";

        return `
          <article class="timeline-item ${item.isCurrent ? "is-current" : ""}">
            <span class="timeline-node" aria-hidden="true"></span>
            <div class="timeline-header">
              <div>
                <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
                <div class="timeline-org">
                  <span>${orgHtml}</span>
                  <span class="timeline-location">· ${escapeHtml(item.location)}</span>
                </div>
              </div>
              <div class="timeline-meta">
                ${badgeHtml}
                <span class="timeline-period">${escapeHtml(item.period)}</span>
              </div>
            </div>
            <ul class="timeline-points">
              ${item.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
            </ul>
            <div class="timeline-tags">
              ${item.tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderSkills(locale) {
    const skillsEl = document.getElementById("skillsGrid");
    const langsEl = document.getElementById("languagesGrid");

    if (skillsEl) {
      skillsEl.innerHTML = locale.skills.items
        .map(
          (skill) => `
          <article class="skill-card">
            <div class="skill-icon">${ICONS[skill.icon] || ""}</div>
            <h3 class="skill-title">${escapeHtml(skill.title)}</h3>
            <p class="skill-desc">${escapeHtml(skill.desc)}</p>
            <div class="skill-list">
              ${skill.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}
            </div>
          </article>
        `
        )
        .join("");
    }

    if (langsEl) {
      langsEl.innerHTML = locale.languages.items
        .map(
          (lang) => `
          <div class="lang-card">
            <div class="lang-card-top">
              <span class="lang-name">${escapeHtml(lang.name)}</span>
              <span class="lang-level">${escapeHtml(lang.level)}</span>
            </div>
            <p class="lang-detail">${escapeHtml(lang.detail)}</p>
          </div>
        `
        )
        .join("");
    }
  }

  function renderContactCards(locale) {
    const el = document.getElementById("contactCards");
    if (!el) return;

    el.innerHTML = locale.contact.cards
      .map((card, idx) => {
        const valueHtml = card.href
          ? `<a href="${escapeHtml(card.href)}" ${card.external ? 'target="_blank" rel="noopener noreferrer"' : ""} class="contact-item-value">${escapeHtml(card.value)}</a>`
          : `<span class="contact-item-value">${escapeHtml(card.value)}</span>`;

        const copyBtnHtml = card.copyValue
          ? `<button type="button" class="copy-btn" data-copy-index="${idx}">${escapeHtml(locale.contact.copyBtn)}</button>`
          : "";

        return `
          <div class="contact-item">
            <div class="contact-item-main">
              <span class="contact-item-label">${escapeHtml(card.label)}</span>
              ${valueHtml}
            </div>
            ${copyBtnHtml}
          </div>
        `;
      })
      .join("");

    el.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.copyIndex);
        const card = locale.contact.cards[idx];
        if (card && card.copyValue) {
          copyToClipboard(card.copyValue, locale);
        }
      });
    });
  }

  function renderAll() {
    const locale = DATA.locales[state.lang] || DATA.locales.ru;
    renderTextNodes(locale);
    renderMetrics(locale);
    renderClients(locale);
    renderAbout(locale);
    renderTimelineFilters(locale);
    renderTimeline(locale);
    renderSkills(locale);
    renderContactCards(locale);
  }

  function initControls() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.dataset.lang;
        if (!lang || !DATA.locales[lang] || lang === state.lang) return;
        state.lang = lang;
        try {
          localStorage.setItem("sarvar_bio_lang", lang);
        } catch (_) {}
        renderAll();
      });
    });

    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        applyTheme(state.theme === "light" ? "dark" : "light");
      });
    }

    const printBtn = document.getElementById("printResumeBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    if (menuToggle && mobileNav) {
      const setMenuOpen = (open) => {
        menuToggle.setAttribute("aria-expanded", String(open));
        mobileNav.hidden = !open;
      };

      menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        setMenuOpen(!isOpen);
      });

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setMenuOpen(false);
      });
    }
  }

  function initRevealAndScrollSpy() {
    const revealEls = Array.from(document.querySelectorAll(".reveal"));
    const revealInViewOrAbove = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 80) {
          el.classList.add("is-visible");
        }
      });
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px 80px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
      window.addEventListener("hashchange", () => setTimeout(revealInViewOrAbove, 80));
      revealInViewOrAbove();
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => spy.observe(sec));
    }
  }

  // Boot
  applyTheme(state.theme);
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }
  renderAll();
  initControls();
  initRevealAndScrollSpy();
})();
