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

  const state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    avatarAction: "cruise",
    selectedClient: 0,
    filter: "all",
    sim: {
      leads: 400,
      check: 700,
      branches: 2,
      modules: { aiCalls: true, socialBot: true, payments: true },
    },
    activeTopic: "crm",
    cmdOpen: false,
    cmdFocusedIdx: 0,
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
      const saved = localStorage.getItem("sarvar_bio_v2_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return "dark";
  }

  function getLocale() {
    return DATA.locales[state.lang] || DATA.locales.ru;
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
    if (window.Sarvar3D) {
      window.Sarvar3D.setTheme(theme);
    }
    try {
      localStorage.setItem("sarvar_bio_v2_theme", theme);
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
    }, 2500);
  }

  async function copyToClipboard(text, message) {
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
      showToast(message || getLocale().contact.copiedToast);
    } catch (_) {
      showToast(text);
    }
  }

  /* =========================================================================
     Renderers
     ========================================================================= */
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

    const composerInput = document.getElementById("composerInput");
    if (composerInput) {
      composerInput.placeholder = locale.contact.composerPlaceholder;
    }
    const cmdInput = document.getElementById("cmdInput");
    if (cmdInput) {
      cmdInput.placeholder = locale.cmd.placeholder;
    }
  }

  function renderSceneDock(locale) {
    const group = document.getElementById("avatarActionGroup");
    if (!group || !locale.hero.avatarActions) return;
    group.innerHTML = locale.hero.avatarActions
      .map(
        (m) => `
        <button
          type="button"
          class="scene-mode-btn ${state.avatarAction === m.id ? "is-active" : ""}"
          data-action="${escapeHtml(m.id)}"
          aria-pressed="${state.avatarAction === m.id}"
        >
          ${escapeHtml(m.label)}
        </button>
      `
      )
      .join("");

    group.querySelectorAll(".scene-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setAvatarAction(btn.dataset.action);
      });
    });

    updateAvatarHudText(locale);
  }

  function updateAvatarHudText(locale) {
    const hudText = document.getElementById("avatarHudText");
    if (!hudText || !locale.hero.avatarStatus) return;
    hudText.textContent =
      locale.hero.avatarStatus[state.avatarAction] || locale.hero.avatarStatus.cruise;
  }

  function setAvatarAction(action) {
    state.avatarAction = action;
    if (window.Sarvar3D) {
      window.Sarvar3D.setAvatarAction(action);
    }
    renderSceneDock(getLocale());
    if (action === "trick") {
      setTimeout(() => {
        if (state.avatarAction === "trick") {
          state.avatarAction = "cruise";
          renderSceneDock(getLocale());
        }
      }, 1500);
    }
  }

  function renderMetrics(locale) {
    const el = document.getElementById("metricsStrip");
    if (!el) return;
    el.innerHTML = locale.metrics
      .map(
        (m) => `
        <div class="metric-card glow-card">
          <div class="metric-value">${escapeHtml(m.value)}</div>
          <div class="metric-label">${escapeHtml(m.label)}</div>
        </div>
      `
      )
      .join("");
  }

  function renderClientSpotlight(locale) {
    const el = document.getElementById("clientSpotlight");
    if (!el) return;
    const client = locale.clients.items[state.selectedClient] || locale.clients.items[0];
    if (!client) return;

    el.innerHTML = `
      <div>
        <div class="spotlight-head">
          <span class="spotlight-eyebrow">${escapeHtml(locale.clients.spotlightEyebrow)}</span>
          <span class="client-tag">${escapeHtml(client.category)}</span>
        </div>
        <h3 class="spotlight-name">${escapeHtml(client.name)}</h3>
        <p class="spotlight-role">${escapeHtml(client.role)}</p>
        <span class="spotlight-focus-title">${escapeHtml(locale.clients.focusLabel)}</span>
        <ul class="spotlight-list">
          ${client.focus.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
      <div>
        <button type="button" class="btn btn-primary btn-block" id="spotlightCtaBtn">
          ${escapeHtml(locale.clients.spotlightCta)}
        </button>
      </div>
    `;

    const ctaBtn = document.getElementById("spotlightCtaBtn");
    if (ctaBtn) {
      ctaBtn.addEventListener("click", () => {
        const prefix =
          state.lang === "en"
            ? `Hi Sarvar! Saw your work with ${client.name} at thecrm.uz — let's discuss a similar CRM setup for us.`
            : state.lang === "uz"
            ? `Salom, Sarvar! ${client.name} bilan thecrm.uz doirasidagi tajribangni ko‘rdim — bizning markazimiz uchun ham muhokama qilsak.`
            : `Привет, Сарвар! Увидел твой опыт с ${client.name} в thecrm.uz — давай обсудим внедрение для нашего центра.`;
        prefillContactMessage(prefix);
      });
    }
  }

  function renderClients(locale) {
    const el = document.getElementById("clientsGrid");
    if (!el) return;
    el.innerHTML = locale.clients.items
      .map(
        (c, idx) => `
        <button
          type="button"
          class="client-card glow-card ${idx === state.selectedClient ? "is-selected" : ""}"
          data-client-index="${idx}"
          aria-pressed="${idx === state.selectedClient}"
        >
          <div class="client-top">
            <span class="client-monogram" aria-hidden="true">${escapeHtml(c.initials)}</span>
            <span class="client-tag">${escapeHtml(c.category)}</span>
          </div>
          <div>
            <h3 class="client-name">${escapeHtml(c.name)}</h3>
            <p class="client-role">${escapeHtml(c.role)}</p>
          </div>
        </button>
      `
      )
      .join("");

    el.querySelectorAll(".client-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectClient(Number(card.dataset.clientIndex), true);
      });
    });

    renderClientSpotlight(locale);
  }

  function selectClient(index, focus3D) {
    state.selectedClient = index;
    if (focus3D && window.Sarvar3D) {
      window.Sarvar3D.focusClient(index);
    }
    const locale = getLocale();
    renderClients(locale);
    bindGlowCards();
  }

  /* =========================================================================
     Interactive EdTech CRM Potential Simulator
     ========================================================================= */
  function renderSimulatorModules(locale) {
    const wrap = document.getElementById("simModules");
    if (!wrap) return;
    wrap.innerHTML = locale.simulator.modules
      .map((m) => {
        const isOn = !!state.sim.modules[m.id];
        return `
          <button
            type="button"
            class="sim-toggle-row ${isOn ? "is-on" : ""}"
            data-mod-id="${escapeHtml(m.id)}"
            aria-pressed="${isOn}"
          >
            <span>${escapeHtml(m.label)}</span>
            <span class="sim-switch-pill" aria-hidden="true"></span>
          </button>
        `;
      })
      .join("");

    wrap.querySelectorAll(".sim-toggle-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.modId;
        state.sim.modules[id] = !state.sim.modules[id];
        renderSimulatorModules(getLocale());
        updateSimulatorResults();
      });
    });
  }

  function updateSimulatorResults() {
    const locale = getLocale();
    const { leads, check, branches, modules } = state.sim;

    const leadsVal = document.getElementById("simLeadsVal");
    const checkVal = document.getElementById("simCheckVal");
    const branchesVal = document.getElementById("simBranchesVal");
    if (leadsVal) leadsVal.textContent = String(leads);
    if (checkVal) checkVal.textContent = String(check);
    if (branchesVal) branchesVal.textContent = String(branches);

    let boost = 0.02;
    let baseHours = 10;
    locale.simulator.modules.forEach((m) => {
      if (modules[m.id]) {
        boost += m.boost;
        baseHours += m.hours;
      }
    });

    const convBefore = 18;
    const convAfter = Math.min(44, Math.round(convBefore + boost * 100));
    const recoveredLeads = Math.max(4, Math.round(leads * boost));
    const savedHours = Math.round(baseHours * (1 + (branches - 1) * 0.55));
    const extraRevenueMln = ((recoveredLeads * check) / 1000).toFixed(1);

    const resLeads = document.getElementById("simResLeads");
    const resHours = document.getElementById("simResHours");
    const resRev = document.getElementById("simResRev");
    const convBeforeEl = document.getElementById("simConvBefore");
    const convAfterEl = document.getElementById("simConvAfter");
    const barBefore = document.getElementById("simBarBefore");
    const barAfter = document.getElementById("simBarAfter");

    if (resLeads) resLeads.textContent = `+${recoveredLeads}`;
    if (resHours) resHours.textContent = `${savedHours} ${locale.simulator.resHoursUnit}`;
    if (resRev) resRev.textContent = `+${extraRevenueMln} ${locale.simulator.resRevUnit}`;
    if (convBeforeEl) convBeforeEl.textContent = `${convBefore}%`;
    if (convAfterEl) convAfterEl.textContent = `${convAfter}%`;
    if (barBefore) barBefore.style.width = `${Math.round((convBefore / 45) * 100)}%`;
    if (barAfter) barAfter.style.width = `${Math.round((convAfter / 45) * 100)}%`;
  }

  function initSimulatorControls() {
    const leadsInput = document.getElementById("simLeads");
    const checkInput = document.getElementById("simCheck");
    const branchesInput = document.getElementById("simBranches");
    const sendBtn = document.getElementById("simSendBtn");

    if (leadsInput) {
      leadsInput.addEventListener("input", () => {
        state.sim.leads = Number(leadsInput.value);
        updateSimulatorResults();
      });
    }
    if (checkInput) {
      checkInput.addEventListener("input", () => {
        state.sim.check = Number(checkInput.value);
        updateSimulatorResults();
      });
    }
    if (branchesInput) {
      branchesInput.addEventListener("input", () => {
        state.sim.branches = Number(branchesInput.value);
        updateSimulatorResults();
      });
    }
    if (sendBtn) {
      sendBtn.addEventListener("click", () => {
        const tpl = getLocale().simulator.prefillTemplate;
        const msg = tpl
          .replace("{leads}", String(state.sim.leads))
          .replace("{check}", String(state.sim.check))
          .replace("{branches}", String(state.sim.branches));
        prefillContactMessage(msg);
      });
    }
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
            <div class="principle-chip glow-card">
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
        renderTimelineFilters(getLocale());
        renderTimeline(getLocale());
        bindGlowCards();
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
          <article class="timeline-item glow-card ${item.isCurrent ? "is-current" : ""}">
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
          <article class="skill-card glow-card">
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

  function renderComposerTopics(locale) {
    const wrap = document.getElementById("composerTopics");
    const input = document.getElementById("composerInput");
    if (!wrap) return;

    wrap.innerHTML = locale.contact.composerTopics
      .map(
        (t) => `
        <button
          type="button"
          class="topic-chip ${state.activeTopic === t.id ? "is-active" : ""}"
          data-topic-id="${escapeHtml(t.id)}"
        >
          ${escapeHtml(t.label)}
        </button>
      `
      )
      .join("");

    wrap.querySelectorAll(".topic-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTopic = btn.dataset.topicId;
        const found = locale.contact.composerTopics.find((t) => t.id === state.activeTopic);
        if (found && input) {
          input.value = found.draft;
          input.focus();
        }
        renderComposerTopics(getLocale());
      });
    });
  }

  function prefillContactMessage(text) {
    const input = document.getElementById("composerInput");
    const contactSec = document.getElementById("contact");
    if (input) {
      input.value = text;
    }
    if (contactSec) {
      contactSec.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        if (input) input.focus();
      }, 450);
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
          copyToClipboard(card.copyValue, locale.contact.copiedToast);
        }
      });
    });
  }

  function renderAll() {
    const locale = getLocale();
    renderTextNodes(locale);
    renderSceneDock(locale);
    renderMetrics(locale);
    renderClients(locale);
    renderSimulatorModules(locale);
    updateSimulatorResults();
    renderAbout(locale);
    renderTimelineFilters(locale);
    renderTimeline(locale);
    renderSkills(locale);
    renderComposerTopics(locale);
    renderContactCards(locale);
    if (state.cmdOpen) renderCmdList();
    bindGlowCards();
  }

  /* =========================================================================
     Command Palette (Ctrl+K / Cmd+K)
     ========================================================================= */
  function openCmdPalette() {
    const backdrop = document.getElementById("cmdPalette");
    const input = document.getElementById("cmdInput");
    if (!backdrop || !input) return;
    state.cmdOpen = true;
    state.cmdFocusedIdx = 0;
    backdrop.hidden = false;
    backdrop.setAttribute("aria-hidden", "false");
    input.value = "";
    renderCmdList();
    setTimeout(() => input.focus(), 20);
  }

  function closeCmdPalette() {
    const backdrop = document.getElementById("cmdPalette");
    if (!backdrop) return;
    state.cmdOpen = false;
    backdrop.hidden = true;
    backdrop.setAttribute("aria-hidden", "true");
  }

  function getFilteredCmdActions() {
    const locale = getLocale();
    const input = document.getElementById("cmdInput");
    const q = (input ? input.value : "").trim().toLowerCase();
    if (!q) return locale.cmd.actions;
    return locale.cmd.actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }

  function runCmdAction(id) {
    closeCmdPalette();
    switch (id) {
      case "go-clients":
        document.getElementById("clients")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "go-simulator":
        document.getElementById("simulator")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "go-experience":
        document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "go-contact":
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "3d-orbital":
        window.scrollTo({ top: 0, behavior: "smooth" });
        setAvatarAction("cruise");
        break;
      case "3d-network":
        window.scrollTo({ top: 0, behavior: "smooth" });
        setAvatarAction("work");
        break;
      case "3d-vortex":
        window.scrollTo({ top: 0, behavior: "smooth" });
        setAvatarAction("trick");
        break;
      case "toggle-theme":
        applyTheme(state.theme === "dark" ? "light" : "dark");
        break;
      case "copy-phone":
        copyToClipboard(DATA.contact.phoneHref);
        break;
      case "copy-email":
        copyToClipboard(DATA.contact.email);
        break;
      case "print-pdf":
        window.print();
        break;
    }
  }

  function renderCmdList() {
    const listEl = document.getElementById("cmdList");
    if (!listEl) return;
    const actions = getFilteredCmdActions();
    if (!actions.length) {
      listEl.innerHTML = `<div class="cmd-empty">${escapeHtml(getLocale().cmd.empty)}</div>`;
      return;
    }
    state.cmdFocusedIdx = Math.max(0, Math.min(state.cmdFocusedIdx, actions.length - 1));
    listEl.innerHTML = actions
      .map(
        (a, idx) => `
        <button
          type="button"
          class="cmd-item ${idx === state.cmdFocusedIdx ? "is-focused" : ""}"
          data-cmd-id="${escapeHtml(a.id)}"
          role="option"
          aria-selected="${idx === state.cmdFocusedIdx}"
        >
          <span>${escapeHtml(a.label)}</span>
          <span class="cmd-item-group">${escapeHtml(a.group)}</span>
        </button>
      `
      )
      .join("");

    listEl.querySelectorAll(".cmd-item").forEach((btn) => {
      btn.addEventListener("click", () => runCmdAction(btn.dataset.cmdId));
    });
  }

  /* =========================================================================
     Tactile Micro-Interactions (3D Tilt, Spotlight Glow, Magnetic Buttons, Scroll)
     ========================================================================= */
  function bindGlowCards() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".glow-card").forEach((card) => {
      if (card.dataset.glowBound) return;
      card.dataset.glowBound = "1";
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initPortrait3DTilt() {
    const card = document.getElementById("portraitTiltCard");
    if (!card || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)) return;

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 14;
      const rotX = (0.5 - py) * 14;
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }

  function initMagneticAndCursorAura() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;

    const aura = document.getElementById("cursorAura");
    if (aura) {
      let shown = false;
      window.addEventListener(
        "pointermove",
        (e) => {
          aura.style.left = `${e.clientX}px`;
          aura.style.top = `${e.clientY}px`;
          if (!shown) {
            shown = true;
            aura.style.opacity = "1";
          }
        },
        { passive: true }
      );
    }

    document.querySelectorAll(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function initScrollEffects() {
    const progressBar = document.getElementById("scrollProgress");
    const timelineWrap = document.getElementById("timelineWrap");
    const timelineFill = document.getElementById("timelineProgress");

    const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
        progressBar.style.width = `${pct.toFixed(1)}%`;
      }

      if (window.scrollY < 240 && navLinks.length) {
        navLinks.forEach((link) => link.classList.remove("is-active"));
      }

      if (timelineWrap && timelineFill) {
        const rect = timelineWrap.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.min(1, Math.max(0, (vh * 0.62 - rect.top) / Math.max(rect.height, 1)));
        timelineFill.style.height = `${(progress * 100).toFixed(1)}%`;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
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
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    }

    const pulseBtn = document.getElementById("scenePulseBtn");
    if (pulseBtn) {
      pulseBtn.addEventListener("click", () => {
        if (window.Sarvar3D) window.Sarvar3D.triggerHeroPulse();
      });
    }

    const printBtn = document.getElementById("printResumeBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    // Quick Message Composer Actions
    const tgBtn = document.getElementById("composerTgBtn");
    const mailBtn = document.getElementById("composerMailBtn");
    const composerInput = document.getElementById("composerInput");

    if (tgBtn) {
      tgBtn.addEventListener("click", async () => {
        const locale = getLocale();
        const text =
          (composerInput && composerInput.value.trim()) ||
          locale.contact.composerTopics[0].draft;
        await copyToClipboard(text, locale.contact.composerCopiedTg);
        window.open(DATA.contact.telegramHref, "_blank", "noopener,noreferrer");
      });
    }

    if (mailBtn) {
      mailBtn.addEventListener("click", () => {
        const locale = getLocale();
        const text =
          (composerInput && composerInput.value.trim()) ||
          locale.contact.composerTopics[0].draft;
        const subject = encodeURIComponent("Message from Sarvar Tursunov Portfolio");
        const body = encodeURIComponent(text);
        window.location.href = `mailto:${DATA.contact.email}?subject=${subject}&body=${body}`;
      });
    }

    // Command Palette Triggers & Keyboard Navigation
    document.getElementById("cmdOpenBtn")?.addEventListener("click", openCmdPalette);
    document.getElementById("cmdCloseBtn")?.addEventListener("click", closeCmdPalette);

    const cmdBackdrop = document.getElementById("cmdPalette");
    if (cmdBackdrop) {
      cmdBackdrop.addEventListener("click", (e) => {
        if (e.target === cmdBackdrop) closeCmdPalette();
      });
    }

    const cmdInput = document.getElementById("cmdInput");
    if (cmdInput) {
      cmdInput.addEventListener("input", () => {
        state.cmdFocusedIdx = 0;
        renderCmdList();
      });
    }

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (state.cmdOpen) closeCmdPalette();
        else openCmdPalette();
        return;
      }

      if (state.cmdOpen) {
        const actions = getFilteredCmdActions();
        if (e.key === "Escape") {
          e.preventDefault();
          closeCmdPalette();
        } else if (e.key === "ArrowDown" && actions.length) {
          e.preventDefault();
          state.cmdFocusedIdx = (state.cmdFocusedIdx + 1) % actions.length;
          renderCmdList();
        } else if (e.key === "ArrowUp" && actions.length) {
          e.preventDefault();
          state.cmdFocusedIdx = (state.cmdFocusedIdx - 1 + actions.length) % actions.length;
          renderCmdList();
        } else if (e.key === "Enter" && actions[state.cmdFocusedIdx]) {
          e.preventDefault();
          runCmdAction(actions[state.cmdFocusedIdx].id);
        }
      }
    });

    // Mobile menu drawer
    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    if (menuToggle && mobileNav) {
      const setMenuOpen = (open) => {
        menuToggle.setAttribute("aria-expanded", String(open));
        mobileNav.hidden = !open;
      };

      menuToggle.addEventListener("click", () => {
        setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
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
        if (el.getBoundingClientRect().top <= vh + 90) {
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
        { threshold: 0.02, rootMargin: "0px 0px 90px 0px" }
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

  function boot3DWhenReady(attempt) {
    if (window.THREE && window.Sarvar3D) {
      window.Sarvar3D.init({
        onSelectClient: (idx) => selectClient(idx, false),
        onAvatarStatus: (action) => {
          state.avatarAction = action;
          renderSceneDock(getLocale());
        },
      });
      window.Sarvar3D.setTheme(state.theme);
      return;
    }
    if (attempt < 20) {
      setTimeout(() => boot3DWhenReady(attempt + 1), 150);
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
  initSimulatorControls();
  initPortrait3DTilt();
  initMagneticAndCursorAura();
  initScrollEffects();
  initRevealAndScrollSpy();
  boot3DWhenReady(0);
})();
