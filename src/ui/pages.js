/**
 * ASTRA UI — Multi-Page Controllers (Home, Labs Hub, Labs 01-03, Work, Case Detail, Method, About, Insights, Contact)
 */
(function (root) {
  "use strict";

  const Shell = root.ASTRA_SHELL;
  const Charts = root.ASTRA_CHARTS;

  /* ---------- Reusable Triptych & Chapter Visual Helpers ---------- */
  function renderTriptychBanner() {
    const T = root.ASTRA_PROFILE.triptych;
    if (!T) return "";
    return `
      <figure class="triptych-banner">
        <div class="triptych-frame">
          <img src="${Shell.esc(Shell.url(T.image))}" width="1400" height="933" alt="${Shell.esc(Shell.pick(T.eyebrow))}" loading="lazy">
          <div class="triptych-scrim" aria-hidden="true"></div>
          <div class="triptych-top-tag">
            <span class="tag"><span class="dot"></span> ${Shell.esc(Shell.pick(T.eyebrow))}</span>
          </div>
          <div class="triptych-captions">
            ${T.panels
              .map(
                (p) => `
                <div class="triptych-cap">
                  <span class="mono">${Shell.esc(p.code)}</span>
                  <strong>${Shell.esc(Shell.pick(p.title))}</strong>
                  <span>${Shell.esc(Shell.pick(p.sub))}</span>
                </div>
              `
              )
              .join("")}
          </div>
        </div>
        <figcaption class="triptych-note">${Shell.esc(Shell.pick(T.note))}</figcaption>
      </figure>
    `;
  }

  function renderCareerChaptersHtml(chapters) {
    return chapters
      .map(
        (ch) => `
        <article class="career-chapter">
          <div class="chapter-meta-col">
            <span class="mono">${Shell.esc(Shell.pick(ch.period))}</span>
            ${
              ch.image
                ? `<div class="chapter-thumb">
                    <img src="${Shell.esc(Shell.url(ch.image))}" width="1200" height="675" alt="${Shell.esc(Shell.pick(ch.location || ch.title))}" loading="lazy">
                    <span class="chapter-loc-tag">${Shell.esc(Shell.pick(ch.location))}</span>
                  </div>`
                : ""
            }
          </div>
          <div>
            <h3>${Shell.esc(Shell.pick(ch.title))}</h3>
            <p>${Shell.esc(Shell.pick(ch.text))}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  /* ---------- Reusable Story Widget («Одна заявка. Два исхода») ---------- */
  function mountStoryWidget(container) {
    if (!container) return;
    let step = 0;
    let inRisk = false;

    function render() {
      const L = Shell.getLocale().story;
      const stepsHtml = L.steps
        .map(
          (st, idx) => `
          <button type="button" class="story-step" data-story-step="${idx}" aria-pressed="${!inRisk && step === idx}">
            <span class="mono">${Shell.esc(st[0])}</span>
            <div>
              <strong>${Shell.esc(st[1])}</strong>
              <span>${Shell.esc(st[2])}</span>
            </div>
          </button>
        `
        )
        .join("");

      const cardTitle = inRisk ? L.riskTitle : L.details[step][0];
      const cardText = inRisk ? L.riskText : L.details[step][1];
      const nextLabel = inRisk ? L.btnReturn : step === 4 ? L.btnRestart : L.btnNext;

      container.innerHTML = `
        <div class="story-timeline" role="group" aria-label="${Shell.esc(L.title)}">${stepsHtml}</div>
        <div class="story-card ${inRisk ? "is-risk" : ""}">
          <div>
            <span class="eyebrow">${Shell.esc(L.quote)}</span>
            <h3 style="margin:10px 0">${Shell.esc(cardTitle)}</h3>
            <p>${Shell.esc(cardText)}</p>
          </div>
          <div class="hero-actions" style="margin-top:0">
            ${step <= 2 && !inRisk ? `<button type="button" class="btn btn-ghost" data-story-risk>${Shell.esc(L.btnRisk)}</button>` : ""}
            <button type="button" class="btn btn-primary" data-story-next>${Shell.esc(nextLabel)}</button>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-story-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          inRisk = false;
          step = Number(btn.dataset.storyStep);
          render();
        });
      });
      container.querySelector("[data-story-risk]")?.addEventListener("click", () => {
        inRisk = true;
        render();
      });
      container.querySelector("[data-story-next]")?.addEventListener("click", () => {
        if (inRisk) {
          inRisk = false;
          step = 2;
        } else {
          step = (step + 1) % 5;
        }
        render();
      });
    }

    render();
    Shell.onLangChange(render);
  }

  /* ---------- Reusable Operating Atlas Block (Scene C) ---------- */
  function mountAtlasWidget(container) {
    if (!container) return null;
    let activeNode = 0;
    let camPreset = 0;
    let mode = "demo";
    let statuses = ["exceeded", "exceeded", "unknown", "critical", "critical", "unknown", "unknown"];
    let sceneApi = null;

    function buildShell() {
      const L = Shell.getLocale().atlas;
      container.innerHTML = `
        <div class="atlas-shell">
          <div class="atlas-visual" id="atlasStageEl">
            <canvas role="img" aria-label="${Shell.esc(L.title)}"></canvas>
            <div class="stage-hud-top">
              <span class="tag" id="atlasModeTag"><span class="dot"></span> ${Shell.esc(mode === "demo" ? L.badgeDemo : L.badgeCustom)}</span>
            </div>
            <div class="atlas-cam-bar" role="group" aria-label="Camera">
              ${L.cams
                .map(
                  (c, idx) =>
                    `<button type="button" class="atlas-cam-btn" data-cam="${idx}" aria-pressed="${camPreset === idx}">${Shell.esc(c)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div class="atlas-panel" id="atlasPanelMount"></div>
        </div>
      `;

      const stage = container.querySelector("#atlasStageEl");
      if (root.ASTRA_ATLAS_SCENE && stage) {
        sceneApi = root.ASTRA_ATLAS_SCENE.mount(stage, {
          onSelectNode: (idx) => {
            activeNode = idx;
            renderPanel();
          },
        });
        if (sceneApi) sceneApi.setStatuses(statuses);
      }

      container.querySelectorAll("[data-cam]").forEach((btn) => {
        btn.addEventListener("click", () => {
          camPreset = Number(btn.dataset.cam);
          container.querySelectorAll("[data-cam]").forEach((b) =>
            b.setAttribute("aria-pressed", String(Number(b.dataset.cam) === camPreset))
          );
          if (sceneApi) sceneApi.setCameraPreset(camPreset);
        });
      });

      renderPanel();
    }

    function renderPanel() {
      const L = Shell.getLocale().atlas;
      const mount = container.querySelector("#atlasPanelMount");
      if (!mount) return;
      const node = L.nodes[activeNode] || L.nodes[0];

      const badge = container.querySelector("#atlasModeTag");
      if (badge) {
        badge.innerHTML = `<span class="dot"></span> ${Shell.esc(mode === "demo" ? L.badgeDemo : L.badgeCustom)}`;
      }
      container.querySelectorAll("[data-cam]").forEach((b, idx) => {
        b.textContent = L.cams[idx];
      });

      const buttonsHtml = L.nodes
        .map((n, idx) => {
          const st = statuses[idx] || "unknown";
          return `
            <button type="button" class="atlas-node-btn" data-atlas-node="${idx}" aria-pressed="${idx === activeNode}">
              <span>${Shell.esc(n.code)} · ${Shell.esc(n.name)}</span>
              <span class="status-pip is-${st}" title="${st}" aria-hidden="true"></span>
            </button>
          `;
        })
        .join("");

      mount.innerHTML = `
        <div>
          <span class="eyebrow">${Shell.esc(node.code)} · ${Shell.esc(node.name)}</span>
          <h3 style="margin:10px 0">${Shell.esc(node.title)}</h3>
          <p style="font-size:14.5px">${Shell.esc(node.text)}</p>
          <p class="mono" style="margin-top:12px">${Shell.esc(L.roleLabel)} ${Shell.esc(node.role)}</p>
        </div>
        <div class="atlas-nodes-grid" role="group" aria-label="${Shell.esc(L.title)}">${buttonsHtml}</div>
        <div>
          <div class="callout" style="margin-top:0"><strong>${Shell.esc(L.checkLabel)}</strong> ${Shell.esc(node.check)}</div>
          <a class="text-link" style="margin-top:10px" href="${Shell.esc(Shell.url(node.href))}">${Shell.esc(node.next)} →</a>
        </div>
      `;

      mount.querySelectorAll("[data-atlas-node]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeNode = Number(btn.dataset.atlasNode);
          if (sceneApi) sceneApi.setNode(activeNode);
          renderPanel();
        });
      });
    }

    buildShell();
    Shell.onLangChange(renderPanel);

    return {
      updateFromAudit(opsRes, nextMode) {
        if (opsRes && opsRes.atlasStatuses) {
          statuses = opsRes.atlasStatuses;
          mode = nextMode || "demo";
          if (sceneApi) sceneApi.setStatuses(statuses);
          renderPanel();
        }
      },
    };
  }

  /* ---------- Reusable Contact Builder ---------- */
  function mountContactWidget(container) {
    if (!container) return;
    let topicIdx = 0;
    let userMsg = "";
    let includeLab = false; // STRICT: OFF by default per Section 4.10 & Section 13!
    let statusMsg = "";

    function buildPreview(L) {
      const topic = L.contact.topics[topicIdx] || L.contact.topics[0];
      const base =
        Shell.state.lang === "en"
          ? `Hello Sarvar! Topic: ${topic}.`
          : Shell.state.lang === "uz"
          ? `Salom, Sarvar! Mavzu: ${topic}.`
          : `Здравствуйте, Сарвар! Тема: ${topic}.`;
      let out = base;
      if (userMsg.trim()) out += "\n" + userMsg.trim();
      if (includeLab && Shell.state.lastLabSummary) {
        out += "\n\n" + Shell.state.lastLabSummary;
      }
      return out;
    }

    function render() {
      const L = Shell.getLocale();
      const P = root.ASTRA_PROFILE.contacts;
      const resumeHref = Shell.url(P.resumeByLang[Shell.state.lang] || P.resumeByLang.ru);
      const hasLab = Boolean(Shell.state.lastLabSummary);
      const previewText = buildPreview(L);

      container.innerHTML = `
        <div class="contact-grid">
          <div>
            <span class="eyebrow">${Shell.esc(L.contact.eyebrow)}</span>
            <h2 style="margin:14px 0 18px">${Shell.esc(L.contact.title)}</h2>
            <p style="max-width:520px">${Shell.esc(L.contact.desc)}</p>

            <h3 class="result-subhead" style="margin-top:32px">${Shell.esc(L.contact.directTitle)}</h3>
            <ul class="direct-links">
              <li><a href="${Shell.esc(P.telegramUrl)}" target="_blank" rel="noopener"><span>Telegram</span><strong>${Shell.esc(P.telegramDisplay)} ↗</strong></a></li>
              <li><a href="mailto:${Shell.esc(P.email)}"><span>Email</span><strong>${Shell.esc(P.email)}</strong></a></li>
              <li><a href="tel:${Shell.esc(P.phoneHref)}"><span>Tel</span><strong>${Shell.esc(P.phoneDisplay)}</strong></a></li>
              <li><a href="${Shell.esc(resumeHref)}" download><span>${Shell.esc(L.contact.resumeLabel)}</span><strong>PDF ↓</strong></a></li>
              <li><a href="${Shell.esc(P.thecrmUrl)}" target="_blank" rel="noopener"><span>TheCRM</span><strong>thecrm.uz ↗</strong></a></li>
            </ul>
          </div>

          <div class="contact-box">
            <label class="field">
              <span class="field-label">${Shell.esc(L.contact.topicLabel)}</span>
              <select id="contactTopicSel">
                ${L.contact.topics
                  .map((t, i) => `<option value="${i}"${i === topicIdx ? " selected" : ""}>${Shell.esc(t)}</option>`)
                  .join("")}
              </select>
            </label>

            <label class="field">
              <span class="field-label">${Shell.esc(L.contact.msgLabel)}</span>
              <textarea id="contactMsgInput" rows="3" placeholder="${Shell.esc(L.contact.msgPlaceholder)}">${Shell.esc(userMsg)}</textarea>
            </label>

            <label class="checkbox-row">
              <input type="checkbox" id="contactIncludeLab"${includeLab && hasLab ? " checked" : ""}${hasLab ? "" : " disabled"}>
              <span>${Shell.esc(L.contact.includeLabel)}${hasLab ? ` (${Shell.esc(Shell.state.lastLabName)})` : ` — ${Shell.esc(L.contact.noLabHint)}`}</span>
            </label>

            <div>
              <span class="mono" style="display:block;margin-bottom:6px">${Shell.esc(L.contact.previewLabel)}</span>
              <div class="preview-box" id="contactPreview">${Shell.esc(previewText)}</div>
            </div>

            <div class="lab-actions" style="margin-top:4px">
              <button type="button" class="btn btn-primary" id="contactTgBtn">${Shell.esc(L.contact.btnTg)}</button>
              <button type="button" class="btn btn-ghost" id="contactMailBtn">${Shell.esc(L.contact.btnMail)}</button>
              <button type="button" class="btn btn-ghost" id="contactCopyBtn">${Shell.esc(L.contact.btnCopy)}</button>
            </div>
            <p class="lab-note" id="contactStatus" role="status" style="margin-top:4px">${Shell.esc(statusMsg)}</p>
          </div>
        </div>
      `;

      const updatePreview = () => {
        const box = container.querySelector("#contactPreview");
        if (box) box.textContent = buildPreview(Shell.getLocale());
      };

      container.querySelector("#contactTopicSel")?.addEventListener("change", (e) => {
        topicIdx = Number(e.target.value);
        updatePreview();
      });
      container.querySelector("#contactMsgInput")?.addEventListener("input", (e) => {
        userMsg = e.target.value;
        updatePreview();
      });
      container.querySelector("#contactIncludeLab")?.addEventListener("change", (e) => {
        includeLab = e.target.checked;
        updatePreview();
      });

      const copyAndNotify = async (text, msg) => {
        try {
          await navigator.clipboard.writeText(text);
          statusMsg = msg;
        } catch (_) {
          statusMsg = text;
        }
        const st = container.querySelector("#contactStatus");
        if (st) st.textContent = statusMsg;
      };

      container.querySelector("#contactCopyBtn")?.addEventListener("click", () => {
        copyAndNotify(buildPreview(Shell.getLocale()), Shell.getLocale().contact.copiedText);
      });
      container.querySelector("#contactTgBtn")?.addEventListener("click", async () => {
        await copyAndNotify(buildPreview(Shell.getLocale()), Shell.getLocale().contact.copiedTg);
        window.open(P.telegramUrl, "_blank", "noopener");
      });
      container.querySelector("#contactMailBtn")?.addEventListener("click", () => {
        const loc = Shell.getLocale();
        const subj = encodeURIComponent(loc.contact.topics[topicIdx] || "TheCRM");
        const body = encodeURIComponent(buildPreview(loc));
        window.location.href = `mailto:${P.email}?subject=${subj}&body=${body}`;
      });
    }

    render();
    Shell.onLangChange(render);
  }

  /* ---------- HOME PAGE (10-Screen Executive Overview) ---------- */
  function initHomePage() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    let coreApi = null;
    let activeLayer = 0;

    function renderStaticSections() {
      const L = Shell.getLocale();
      document.title = L.meta.homeTitle;
      const P = root.ASTRA_PROFILE;

      // Update Hero Copy
      const heroCopy = document.getElementById("heroCopyMount");
      if (heroCopy) {
        heroCopy.innerHTML = `
          <div class="eyebrow"><span class="dot"></span> ${Shell.esc(L.hero.eyebrow)}</div>
          <h1>${Shell.esc(L.hero.first)}<br><em>${Shell.esc(L.hero.last)}</em></h1>
          <p class="hero-lead">${Shell.esc(L.hero.lead)}</p>
          <p class="hero-desc">${Shell.esc(L.hero.desc)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#lab">${Shell.esc(L.hero.primaryCta)} ↗</a>
            <a class="btn btn-ghost" href="${Shell.esc(Shell.url("method/"))}">${Shell.esc(L.hero.secondaryCta)}</a>
          </div>
          <a class="hero-portrait-chip" href="${Shell.esc(Shell.url("about/"))}">
            <picture>
              <source type="image/webp" srcset="${Shell.esc(Shell.url(P.portrait.webp480))}">
              <img src="${Shell.esc(Shell.url(P.portrait.fallback))}" width="46" height="46" alt="${Shell.esc(L.meta.siteName)}" fetchpriority="high">
            </picture>
            <div>
              <strong>${Shell.esc(L.hero.portraitRole)}</strong>
              <span>${Shell.esc(L.hero.portraitSub)}</span>
            </div>
          </a>
        `;
      }

      // Update Core HUD text
      const coreTitle = document.getElementById("coreTitle");
      const coreDesc = document.getElementById("coreDesc");
      if (coreTitle && coreDesc) {
        coreTitle.textContent = L.hero.layers[activeLayer][0];
        coreDesc.textContent = L.hero.layers[activeLayer][1];
      }

      // Proof strip
      const proofMount = document.getElementById("proofBandMount");
      if (proofMount) {
        proofMount.innerHTML = L.hero.proof
          .map((item) => `<div class="proof-item"><strong>${Shell.esc(item[0])}</strong><span>${Shell.esc(item[1])}</span></div>`)
          .join("");
      }

      // Value Architecture (4.2)
      const valHead = document.getElementById("valueHeadMount");
      const valGrid = document.getElementById("valueGridMount");
      if (valHead && valGrid) {
        valHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.value.eyebrow)}</span><h2>${Shell.esc(L.value.title)}</h2></div>
          <p>${Shell.esc(L.value.desc)}</p>
        `;
        valGrid.innerHTML = L.value.cards
          .map(
            (c, i) => `
            <article class="value-card">
              <div>
                <span class="mono" style="color:var(--mint)">${Shell.esc(c.idx)}</span>
                <h3>${Shell.esc(c.title)}</h3>
                <p>${Shell.esc(c.text)}</p>
                <p class="value-meta">${Shell.esc(c.meta)}</p>
              </div>
              <a class="btn btn-ghost btn-sm" href="${Shell.esc(Shell.url(c.href))}">${Shell.esc(c.cta)}</a>
              ${Charts.renderValueArt(i)}
            </article>
          `
          )
          .join("");
      }

      // Director Lab Header (4.3)
      const labHead = document.getElementById("labHeadMount");
      if (labHead) {
        labHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.lab.eyebrow)}</span><h2>${Shell.esc(L.lab.title)}</h2></div>
          <div>
            <p>${Shell.esc(L.lab.desc)}</p>
            <a class="text-link" style="margin-top:8px" href="${Shell.esc(Shell.url("labs/"))}">${Shell.esc(L.lab.hubCta)}</a>
          </div>
        `;
      }

      // Story Header (4.4)
      const storyHead = document.getElementById("storyHeadMount");
      if (storyHead) {
        storyHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.story.eyebrow)}</span><h2>${Shell.esc(L.story.title)}</h2></div>
          <p>${Shell.esc(L.story.desc)}</p>
        `;
      }

      // Atlas Header (4.5)
      const atlasHead = document.getElementById("atlasHeadMount");
      if (atlasHead) {
        atlasHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.atlas.eyebrow)}</span><h2>${Shell.esc(L.atlas.title)}</h2></div>
          <p>${Shell.esc(L.atlas.desc)}</p>
        `;
      }

      // Work Section (4.6)
      const workHead = document.getElementById("workHeadMount");
      const workGrid = document.getElementById("workGridMount");
      if (workHead && workGrid) {
        workHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.work.eyebrow)}</span><h2>${Shell.esc(L.work.title)}</h2></div>
          <p>${Shell.esc(L.work.desc)}</p>
        `;
        workGrid.innerHTML = root.ASTRA_CASES.map((c) => {
          const stText = L.work.statusMap[c.status] || c.status;
          return `
            <article class="case-card ${c.featured ? "is-featured" : ""}">
              <div class="case-art">${Charts.renderCaseArt(c.artType, c.image ? Shell.url(c.image) : "")}</div>
              <div class="case-body">
                <div class="case-meta-row">
                  <span class="tag">${Shell.esc(Shell.pick(c.tag))}</span>
                  <span class="tag">${Shell.esc(stText)}</span>
                </div>
                <h3>${Shell.esc(Shell.pick(c.publicTitle))}</h3>
                <p>${Shell.esc(Shell.pick(c.summary))}</p>
                <dl class="case-dl">
                  <div><dt>${Shell.esc(L.work.labels.role)}</dt><dd>${Shell.esc(Shell.pick(c.role))}</dd></div>
                  <div><dt>${Shell.esc(L.work.labels.limitation)}</dt><dd>${Shell.esc(Shell.pick(c.limitation))}</dd></div>
                </dl>
                <a class="text-link" href="${Shell.esc(Shell.url("work/" + c.slug + "/"))}">${Shell.esc(L.work.labels.openCase)}</a>
              </div>
            </article>
          `;
        }).join("");
      }

      // Method Section (4.7)
      const methodHead = document.getElementById("methodHeadMount");
      const methodGrid = document.getElementById("methodGridMount");
      if (methodHead && methodGrid) {
        methodHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.method.eyebrow)}</span><h2>${Shell.esc(L.method.title)}</h2></div>
          <div>
            <p>${Shell.esc(L.method.desc)}</p>
            <a class="text-link" style="margin-top:8px" href="${Shell.esc(Shell.url("method/"))}">${Shell.esc(L.method.openFull)}</a>
          </div>
        `;
        methodGrid.innerHTML = L.method.steps
          .map(
            (st) => `
            <article class="method-step">
              <span class="mono">${Shell.esc(st[0])}</span>
              <h3>${Shell.esc(st[1])}</h3>
              <p>${Shell.esc(st[2])}</p>
              <div class="method-q">${Shell.esc(st[3])}</div>
            </article>
          `
          )
          .join("");
      }

      // Career Section (4.8)
      const aboutHead = document.getElementById("aboutHeadMount");
      const careerMount = document.getElementById("careerMount");
      if (aboutHead && careerMount) {
        aboutHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.about.eyebrow)}</span><h2>${Shell.esc(L.about.title)}</h2></div>
          <div>
            <p>${Shell.esc(L.about.desc)}</p>
            <a class="text-link" style="margin-top:8px" href="${Shell.esc(Shell.url("about/"))}">${Shell.esc(L.about.moreBtn)}</a>
          </div>
        `;
        const resumeHref = Shell.url(P.contacts.resumeByLang[Shell.state.lang] || P.contacts.resumeByLang.ru);
        careerMount.innerHTML = `
          ${renderTriptychBanner()}
          <div class="career-layout">
            <div class="editorial-portrait-card">
              <picture>
                <source type="image/webp" srcset="${Shell.esc(Shell.url(P.portrait.webp480))} 480w, ${Shell.esc(Shell.url(P.portrait.webp600))} 600w">
                <img src="${Shell.esc(Shell.url(P.portrait.fallback))}" width="600" height="600" alt="${Shell.esc(L.meta.siteName)}" loading="lazy">
              </picture>
              <div class="editorial-portrait-caption">
                <span class="eyebrow">SARVAR TURSUNOV</span>
                <h3>${Shell.esc(L.meta.siteName)}</h3>
                <p>${Shell.esc(L.about.portraitCaption)}</p>
                <a class="btn btn-primary btn-sm" style="margin-top:14px" href="${Shell.esc(resumeHref)}" download>${Shell.esc(L.about.resumeBtn)} ↓</a>
              </div>
            </div>
            <div>
              ${renderCareerChaptersHtml(P.chapters)}
            </div>
          </div>
        `;
      }

      // Insights Preview (4.9)
      const insHead = document.getElementById("insightsHeadMount");
      const insGrid = document.getElementById("insightsGridMount");
      if (insHead && insGrid) {
        insHead.innerHTML = `
          <div><span class="eyebrow">${Shell.esc(L.insights.eyebrow)}</span><h2>${Shell.esc(L.insights.title)}</h2></div>
          <div>
            <p>${Shell.esc(L.insights.desc)}</p>
            <a class="text-link" style="margin-top:8px" href="${Shell.esc(Shell.url("insights/"))}">${Shell.esc(L.insights.allBtn)}</a>
          </div>
        `;
        insGrid.innerHTML = root.ASTRA_INSIGHTS.slice(0, 3)
          .map(
            (n) => `
            <article class="insight-card">
              <div>
                <span class="mono">${Shell.esc(n.date)} · ${Shell.esc(Shell.pick(n.readTime))}</span>
                <h3 style="margin:10px 0 8px">${Shell.esc(Shell.pick(n.title))}</h3>
                <p style="font-size:14px">${Shell.esc(Shell.pick(n.thesis))}</p>
              </div>
              <a class="text-link" href="${Shell.esc(Shell.url("insights/" + n.slug + "/"))}">${Shell.esc(L.insights.readBtn)}</a>
            </article>
          `
          )
          .join("");
      }
    }

    // Mount Scene A (ASTRA CORE)
    const coreStage = document.getElementById("coreStageEl");
    if (coreStage && root.ASTRA_CORE_SCENE) {
      coreApi = root.ASTRA_CORE_SCENE.mount(coreStage);
      coreStage.querySelectorAll("[data-layer]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeLayer = Number(btn.dataset.layer);
          coreStage.querySelectorAll("[data-layer]").forEach((b) =>
            b.setAttribute("aria-pressed", String(Number(b.dataset.layer) === activeLayer))
          );
          if (coreApi) coreApi.setLayer(activeLayer);
          const L = Shell.getLocale().hero.layers[activeLayer];
          document.getElementById("coreTitle").textContent = L[0];
          document.getElementById("coreDesc").textContent = L[1];
        });
      });
    }

    // Mount Scene C (Atlas) + Director Lab (linked!) + Story + Contact
    const atlasWidget = mountAtlasWidget(document.getElementById("atlasMount"));
    const labMount = document.getElementById("directorLabMount");
    if (labMount && root.ASTRA_LAB) {
      root.ASTRA_LAB.mount(labMount, {
        showTabs: true,
        initialLab: "pipeline",
        onOperationsUpdate: (res, mode) => {
          if (atlasWidget) atlasWidget.updateFromAudit(res, mode);
        },
      });
    }

    mountStoryWidget(document.getElementById("storyMount"));
    mountContactWidget(document.getElementById("contactMount"));

    renderStaticSections();
    Shell.onLangChange(renderStaticSections);
  }

  /* ---------- LABS HUB (/labs/) ---------- */
  function initLabsHub() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    function render() {
      const L = Shell.getLocale();
      document.title = L.meta.labsTitle;
      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> / <span>${Shell.esc(L.nav.labs)}</span></nav>
            <span class="eyebrow">${Shell.esc(L.lab.eyebrow)}</span>
            <h1>${Shell.esc(L.lab.title)}</h1>
            <p class="page-hero-lead">${Shell.esc(L.lab.desc)}</p>
          </div>
        </section>
        <section class="section">
          <div class="wrap">
            <div class="value-grid">
              <article class="value-card">
                <div>
                  <span class="mono" style="color:var(--mint)">LAB 01 · PIPELINE</span>
                  <h3>${Shell.esc(L.lab.tabs.pipeline)}</h3>
                  <p>${Shell.esc(L.value.cards[0].text)}</p>
                  <p class="value-meta">${Shell.esc(L.value.cards[0].meta)}</p>
                </div>
                <a class="btn btn-primary btn-sm" href="${Shell.esc(Shell.url("labs/pipeline/"))}">${Shell.esc(L.lab.openFull)}</a>
                ${Charts.renderValueArt(0)}
              </article>
              <article class="value-card">
                <div>
                  <span class="mono" style="color:var(--mint)">LAB 02 · FORECAST</span>
                  <h3>${Shell.esc(L.lab.tabs.forecast)}</h3>
                  <p>${Shell.esc(L.lab.f.resultHead)}</p>
                  <p class="value-meta">${Shell.esc(L.lab.f.howList[0])}</p>
                </div>
                <a class="btn btn-primary btn-sm" href="${Shell.esc(Shell.url("labs/forecast/"))}">${Shell.esc(L.lab.openFull)}</a>
                ${Charts.renderValueArt(2)}
              </article>
              <article class="value-card">
                <div>
                  <span class="mono" style="color:var(--mint)">LAB 03 · OPERATIONS</span>
                  <h3>${Shell.esc(L.lab.tabs.operations)}</h3>
                  <p>${Shell.esc(L.value.cards[1].text)}</p>
                  <p class="value-meta">${Shell.esc(L.value.cards[1].meta)}</p>
                </div>
                <a class="btn btn-primary btn-sm" href="${Shell.esc(Shell.url("labs/operations/"))}">${Shell.esc(L.lab.openFull)}</a>
                ${Charts.renderValueArt(1)}
              </article>
            </div>
            <div class="callout" style="margin-top:28px">${Shell.esc(L.lab.privacyNote)}</div>
          </div>
        </section>
      `;
    }
    render();
    Shell.onLangChange(render);
  }

  /* ---------- STANDALONE LAB PAGES (/labs/pipeline/, /forecast/, /operations/) ---------- */
  function initStandaloneLab(labType) {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    let atlasWidget = null;

    function renderShell() {
      const L = Shell.getLocale();
      document.title =
        labType === "pipeline"
          ? L.meta.pipelineTitle
          : labType === "forecast"
          ? L.meta.forecastTitle
          : L.meta.operationsTitle;

      const labTitle = L.lab.tabs[labType];
      const subHead =
        labType === "pipeline" ? L.lab.p.resultHead : labType === "forecast" ? L.lab.f.resultHead : L.lab.o.resultHead;

      const heroMount = document.getElementById("labPageHero");
      if (heroMount) {
        heroMount.innerHTML = `
          <div class="wrap">
            <nav class="breadcrumbs" aria-label="Breadcrumb">
              <a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> /
              <a href="${Shell.esc(Shell.url("labs/"))}">${Shell.esc(L.nav.labs)}</a> /
              <span>${Shell.esc(labTitle)}</span>
            </nav>
            <span class="eyebrow">${Shell.esc(L.lab.eyebrow)}</span>
            <h1>${Shell.esc(labTitle)}</h1>
            <p class="page-hero-lead">${Shell.esc(subHead)}</p>
          </div>
        `;
      }
    }

    mount.innerHTML = `
      <section class="page-hero" id="labPageHero"></section>
      <section class="section">
        <div class="wrap">
          <div id="standaloneLabMount"></div>
        </div>
      </section>
      ${
        labType === "operations"
          ? `<section class="section section-subtle"><div class="wrap"><div id="labAtlasMount"></div></div></section>`
          : ""
      }
    `;

    renderShell();
    Shell.onLangChange(renderShell);

    if (labType === "operations") {
      atlasWidget = mountAtlasWidget(document.getElementById("labAtlasMount"));
    }

    root.ASTRA_LAB.mount(document.getElementById("standaloneLabMount"), {
      showTabs: false,
      initialLab: labType,
      onOperationsUpdate: (res, mode) => {
        if (atlasWidget) atlasWidget.updateFromAudit(res, mode);
      },
    });
  }

  /* ---------- WORK HUB (/work/) ---------- */
  function initWorkHub() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    let filter = "all";

    function render() {
      const L = Shell.getLocale();
      document.title = L.meta.workTitle;
      const items =
        filter === "all"
          ? root.ASTRA_CASES
          : root.ASTRA_CASES.filter((c) => c.category === filter);

      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs"><a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> / <span>${Shell.esc(L.nav.work)}</span></nav>
            <span class="eyebrow">${Shell.esc(L.work.eyebrow)}</span>
            <h1>${Shell.esc(L.work.title)}</h1>
            <p class="page-hero-lead">${Shell.esc(L.work.desc)}</p>
          </div>
        </section>
        <section class="section surface-paper">
          <div class="wrap">
            <div class="filter-row" role="group">
              ${L.work.filters
                .map(
                  (f) =>
                    `<button type="button" class="filter-pill" data-wf="${f.id}" aria-pressed="${filter === f.id}">${Shell.esc(f.label)}</button>`
                )
                .join("")}
            </div>
            <div class="work-grid">
              ${items
                .map(
                  (c) => `
                  <article class="case-card ${items.length === 3 && c.featured ? "is-featured" : ""}">
                    <div class="case-art">${Charts.renderCaseArt(c.artType, c.image ? Shell.url(c.image) : "")}</div>
                    <div class="case-body">
                      <div class="case-meta-row">
                        <span class="tag">${Shell.esc(Shell.pick(c.tag))}</span>
                        <span class="tag">${Shell.esc(L.work.statusMap[c.status] || c.status)}</span>
                      </div>
                      <h3>${Shell.esc(Shell.pick(c.publicTitle))}</h3>
                      <p>${Shell.esc(Shell.pick(c.summary))}</p>
                      <dl class="case-dl">
                        <div><dt>${Shell.esc(L.work.labels.role)}</dt><dd>${Shell.esc(Shell.pick(c.role))}</dd></div>
                        <div><dt>${Shell.esc(L.work.labels.limitation)}</dt><dd>${Shell.esc(Shell.pick(c.limitation))}</dd></div>
                      </dl>
                      <a class="text-link" href="${Shell.esc(Shell.url("work/" + c.slug + "/"))}">${Shell.esc(L.work.labels.openCase)}</a>
                    </div>
                  </article>
                `
                )
                .join("")}
            </div>
          </div>
        </section>
      `;

      mount.querySelectorAll("[data-wf]").forEach((btn) => {
        btn.addEventListener("click", () => {
          filter = btn.dataset.wf;
          render();
        });
      });
    }

    render();
    Shell.onLangChange(render);
  }

  /* ---------- CASE DETAIL (/work/[case-id]/) ---------- */
  function initCaseDetail() {
    const mount = document.getElementById("pageMain");
    const caseId = document.documentElement.getAttribute("data-case");
    const c = root.ASTRA_CASES.find((x) => x.id === caseId) || root.ASTRA_CASES[0];
    if (!mount || !c) return;

    function render() {
      const L = Shell.getLocale();
      document.title = Shell.pick(c.publicTitle) + " · " + L.meta.siteName;
      const lbl = L.work.labels;

      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs">
              <a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> /
              <a href="${Shell.esc(Shell.url("work/"))}">${Shell.esc(L.nav.work)}</a> /
              <span>${Shell.esc(Shell.pick(c.tag))}</span>
            </nav>
            <div class="case-meta-row" style="margin-bottom:12px">
              <span class="tag tag-accent">${Shell.esc(L.work.statusMap[c.status] || c.status)}</span>
              <span class="tag">${Shell.esc(Shell.pick(c.period))}</span>
              <span class="mono">as of ${Shell.esc(c.asOf)}</span>
            </div>
            <h1>${Shell.esc(Shell.pick(c.publicTitle))}</h1>
            <p class="page-hero-lead">${Shell.esc(Shell.pick(c.summary))}</p>
          </div>
        </section>
        <section class="section surface-paper">
          <div class="wrap">
            <div class="case-art" style="height:310px;border-radius:12px;margin-bottom:32px">${Charts.renderCaseArt(c.artType, c.image ? Shell.url(c.image) : "")}</div>
            <div class="article-prose">
              <dl class="case-dl" style="border-top-width:2px">
                <div><dt>${Shell.esc(lbl.role)}</dt><dd><strong>${Shell.esc(Shell.pick(c.role))}</strong></dd></div>
                <div><dt>${Shell.esc(lbl.status)}</dt><dd>${Shell.esc(L.work.statusMap[c.status] || c.status)}</dd></div>
                <div><dt>${Shell.esc(lbl.problem)}</dt><dd>${Shell.esc(Shell.pick(c.problem))}</dd></div>
                <div>
                  <dt>${Shell.esc(lbl.actions)}</dt>
                  <dd><ol style="margin:0;padding-left:18px">${Shell.pick(c.actions).map((a) => `<li style="margin-bottom:6px">${Shell.esc(a)}</li>`).join("")}</ol></dd>
                </div>
                <div><dt>${Shell.esc(lbl.outcome)}</dt><dd>${Shell.esc(Shell.pick(c.outcome))}</dd></div>
                <div><dt>${Shell.esc(lbl.limitation)}</dt><dd>${Shell.esc(Shell.pick(c.limitation))}</dd></div>
                <div>
                  <dt>${Shell.esc(lbl.evidence)}</dt>
                  <dd>${c.evidence
                    .map(
                      (ev) =>
                        `<div><a class="text-link" style="min-height:34px" href="${Shell.esc(Shell.url(ev.href))}">${Shell.esc(Shell.pick(ev.label))} →</a></div>`
                    )
                    .join("")}</dd>
                </div>
                <div><dt>${Shell.esc(lbl.next)}</dt><dd>${Shell.esc(Shell.pick(c.nextStep))}</dd></div>
              </dl>

              <div class="hero-actions">
                <a class="btn btn-primary" href="${Shell.esc(Shell.url("contact/"))}">${Shell.esc(L.nav.cta)} ↗</a>
                <a class="btn btn-ghost" href="${Shell.esc(Shell.url("work/"))}">${Shell.esc(lbl.backAll)}</a>
              </div>
            </div>
          </div>
        </section>
      `;
    }
    render();
    Shell.onLangChange(render);
  }

  /* ---------- METHOD PAGE (/method/) ---------- */
  function initMethodPage() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;

    function renderStatic() {
      const L = Shell.getLocale();
      document.title = L.meta.methodTitle;
      const heroEl = document.getElementById("methodPageHero");
      if (heroEl) {
        heroEl.innerHTML = `
          <div class="wrap">
            <nav class="breadcrumbs"><a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> / <span>${Shell.esc(L.nav.method)}</span></nav>
            <span class="eyebrow">${Shell.esc(L.method.eyebrow)}</span>
            <h1>${Shell.esc(L.method.title)}</h1>
            <p class="page-hero-lead">${Shell.esc(L.method.desc)}</p>
          </div>
        `;
      }
      const stepsEl = document.getElementById("methodPageSteps");
      if (stepsEl) {
        stepsEl.innerHTML = L.method.steps
          .map(
            (st) => `
            <article class="method-step">
              <span class="mono">${Shell.esc(st[0])}</span>
              <h3>${Shell.esc(st[1])}</h3>
              <p>${Shell.esc(st[2])}</p>
              <div class="method-q">${Shell.esc(st[3])}</div>
            </article>
          `
          )
          .join("");
      }
      const faqEl = document.getElementById("methodPageFaq");
      if (faqEl) {
        faqEl.innerHTML = `
          <h2 style="margin-bottom:24px">${Shell.esc(L.method.faqTitle)}</h2>
          ${L.method.faq
            .map(
              (f) => `
              <details class="formula-details" open>
                <summary>${Shell.esc(f[0])}</summary>
                <p style="margin-top:10px;font-size:14.5px">${Shell.esc(f[1])}</p>
              </details>
            `
            )
            .join("")}
        `;
      }
    }

    mount.innerHTML = `
      <section class="page-hero" id="methodPageHero"></section>
      <section class="section">
        <div class="wrap">
          <div class="method-grid" id="methodPageSteps"></div>
        </div>
      </section>
      <section class="section section-subtle">
        <div class="wrap">
          <div id="methodStoryMount"></div>
        </div>
      </section>
      <section class="section">
        <div class="wrap" style="max-width:880px" id="methodPageFaq"></div>
      </section>
    `;

    renderStatic();
    mountStoryWidget(document.getElementById("methodStoryMount"));
    Shell.onLangChange(renderStatic);
  }

  /* ---------- ABOUT PAGE (/about/) ---------- */
  function initAboutPage() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    function render() {
      const L = Shell.getLocale();
      const P = root.ASTRA_PROFILE;
      document.title = L.meta.aboutTitle;
      const resumeHref = Shell.url(P.contacts.resumeByLang[Shell.state.lang] || P.contacts.resumeByLang.ru);

      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs"><a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> / <span>${Shell.esc(L.nav.about)}</span></nav>
            <span class="eyebrow">${Shell.esc(L.about.eyebrow)}</span>
            <h1>${Shell.esc(L.about.title)}</h1>
            <p class="page-hero-lead">${Shell.esc(L.about.desc)}</p>
          </div>
        </section>
        <section class="section surface-paper">
          <div class="wrap">
            ${renderTriptychBanner()}
            <div class="career-layout">
              <div class="editorial-portrait-card">
                <picture>
                  <source type="image/webp" srcset="${Shell.esc(Shell.url(P.portrait.webp480))} 480w, ${Shell.esc(Shell.url(P.portrait.webp600))} 600w">
                  <img src="${Shell.esc(Shell.url(P.portrait.fallback))}" width="600" height="600" alt="${Shell.esc(L.meta.siteName)}">
                </picture>
                <div class="editorial-portrait-caption">
                  <span class="eyebrow">TASHKENT · THECRM</span>
                  <h3>${Shell.esc(L.meta.siteName)}</h3>
                  <p>${Shell.esc(L.about.portraitCaption)}</p>
                  <a class="btn btn-primary btn-sm" style="margin-top:14px" href="${Shell.esc(resumeHref)}" download>${Shell.esc(L.about.resumeBtn)} ↓</a>
                </div>
              </div>
              <div>
                ${renderCareerChaptersHtml(P.chapters)}
              </div>
            </div>
          </div>
        </section>
        <section class="section">
          <div class="wrap">
            <div class="sec-head">
              <div><span class="eyebrow">SKILLS · ARTIFACTS</span><h2>${Shell.esc(L.about.compTitle)}</h2></div>
              <p>${Shell.esc(L.about.compDesc)}</p>
            </div>
            <div class="competency-grid">
              ${P.competencies
                .map(
                  (c) => `
                  <article class="comp-card">
                    <h4>${Shell.esc(Shell.pick(c.title))}</h4>
                    <p>${Shell.esc(Shell.pick(c.desc))}</p>
                    <div class="comp-artifact">${Shell.esc(Shell.pick(c.artifact))}</div>
                  </article>
                `
                )
                .join("")}
            </div>

            <div class="career-layout" style="margin-top:44px">
              <div class="comp-card">
                <span class="eyebrow">${Shell.esc(L.about.langTitle)}</span>
                <ul class="direct-links" style="margin-top:14px">
                  ${P.languages
                    .map(
                      (lg) =>
                        `<li><div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)"><span>${Shell.esc(Shell.pick(lg.name))}</span><strong style="color:var(--mint)">${Shell.esc(Shell.pick(lg.level))}</strong></div></li>`
                    )
                    .join("")}
                </ul>
              </div>
              <div class="comp-card creative-card">
                ${
                  P.creativeLab.image
                    ? `<div class="creative-photo"><img src="${Shell.esc(Shell.url(P.creativeLab.image))}" width="1200" height="675" alt="${Shell.esc(Shell.pick(P.creativeLab.title))}" loading="lazy"></div>`
                    : ""
                }
                <span class="eyebrow">CREATIVE LAB</span>
                <h3 style="margin:10px 0">${Shell.esc(Shell.pick(P.creativeLab.title))}</h3>
                <p>${Shell.esc(Shell.pick(P.creativeLab.text))}</p>
              </div>
            </div>
          </div>
        </section>
      `;
    }
    render();
    Shell.onLangChange(render);
  }

  /* ---------- INSIGHTS HUB & ARTICLES (/insights/ & /insights/[slug]/) ---------- */
  function initInsightsHub() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    function render() {
      const L = Shell.getLocale();
      document.title = L.meta.insightsTitle;
      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs"><a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> / <span>${Shell.esc(L.nav.insights)}</span></nav>
            <span class="eyebrow">${Shell.esc(L.insights.eyebrow)}</span>
            <h1>${Shell.esc(L.insights.title)}</h1>
            <p class="page-hero-lead">${Shell.esc(L.insights.desc)}</p>
          </div>
        </section>
        <section class="section surface-paper">
          <div class="wrap">
            <div class="insights-grid">
              ${root.ASTRA_INSIGHTS.map(
                (n) => `
                <article class="insight-card">
                  <div>
                    <span class="mono">${Shell.esc(n.date)} · ${Shell.esc(Shell.pick(n.readTime))}</span>
                    <h3 style="margin:10px 0 8px">${Shell.esc(Shell.pick(n.title))}</h3>
                    <p style="font-size:14.5px">${Shell.esc(Shell.pick(n.thesis))}</p>
                  </div>
                  <a class="text-link" href="${Shell.esc(Shell.url("insights/" + n.slug + "/"))}">${Shell.esc(L.insights.readBtn)}</a>
                </article>
              `
              ).join("")}
            </div>
          </div>
        </section>
      `;
    }
    render();
    Shell.onLangChange(render);
  }

  function initInsightDetail() {
    const mount = document.getElementById("pageMain");
    const slug = document.documentElement.getAttribute("data-insight");
    const n = root.ASTRA_INSIGHTS.find((x) => x.slug === slug) || root.ASTRA_INSIGHTS[0];
    if (!mount || !n) return;

    function render() {
      const L = Shell.getLocale();
      document.title = Shell.pick(n.title) + " · " + L.meta.siteName;
      const head = Shell.pick(n.tableHead);
      const rows = Shell.pick(n.tableRows);

      mount.innerHTML = `
        <section class="page-hero">
          <div class="wrap">
            <nav class="breadcrumbs">
              <a href="${Shell.esc(Shell.url("index.html"))}">${Shell.esc(L.nav.home)}</a> /
              <a href="${Shell.esc(Shell.url("insights/"))}">${Shell.esc(L.nav.insights)}</a> /
              <span>${Shell.esc(n.date)}</span>
            </nav>
            <span class="eyebrow">${Shell.esc(n.date)} · ${Shell.esc(Shell.pick(n.readTime))}</span>
            <h1>${Shell.esc(Shell.pick(n.title))}</h1>
            <p class="page-hero-lead">${Shell.esc(Shell.pick(n.thesis))}</p>
          </div>
        </section>
        <section class="section surface-paper">
          <div class="wrap">
            <article class="article-prose">
              ${Shell.pick(n.body).map((p) => `<p>${Shell.esc(p)}</p>`).join("")}
              <div class="table-wrap" style="background:var(--paper-surface);border-color:var(--paper-line)">
                <table class="data-table">
                  <thead><tr>${head.map((h) => `<th scope="col" style="background:var(--paper-bg);color:var(--paper-accent)">${Shell.esc(h)}</th>`).join("")}</tr></thead>
                  <tbody>${rows.map((r) => `<tr>${r.map((cell) => `<td style="white-space:normal;color:var(--paper-ink);border-color:var(--paper-line)">${Shell.esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
                </table>
              </div>
              <div class="callout" style="border-left-color:var(--paper-accent);background:var(--paper-accent-soft);color:var(--paper-ink)">
                <strong style="color:var(--paper-accent)">${Shell.esc(L.insights.tomorrowTitle)}:</strong> ${Shell.esc(Shell.pick(n.tomorrow))}
              </div>
              <div class="hero-actions">
                <a class="btn btn-primary" href="${Shell.esc(Shell.url(n.labLink))}">${Shell.esc(Shell.pick(n.labLabel))}</a>
                <a class="btn btn-ghost" href="${Shell.esc(Shell.url("insights/"))}">${Shell.esc(L.insights.backAll)}</a>
              </div>
            </article>
          </div>
        </section>
      `;
    }
    render();
    Shell.onLangChange(render);
  }

  /* ---------- CONTACT PAGE (/contact/) ---------- */
  function initContactPage() {
    const mount = document.getElementById("pageMain");
    if (!mount) return;
    mount.innerHTML = `<section class="section contact-band"><div class="wrap" id="contactPageMount"></div></section>`;
    const updateTitle = () => {
      document.title = Shell.getLocale().meta.contactTitle;
    };
    updateTitle();
    Shell.onLangChange(updateTitle);
    mountContactWidget(document.getElementById("contactPageMount"));
  }

  /* ---------- Boot Dispatcher ---------- */
  function boot() {
    Shell.init();
    const page = Shell.state.page;
    if (page === "home") initHomePage();
    else if (page === "labs") initLabsHub();
    else if (page === "lab-pipeline") initStandaloneLab("pipeline");
    else if (page === "lab-forecast") initStandaloneLab("forecast");
    else if (page === "lab-operations") initStandaloneLab("operations");
    else if (page === "work") initWorkHub();
    else if (page === "case-detail") initCaseDetail();
    else if (page === "method") initMethodPage();
    else if (page === "about") initAboutPage();
    else if (page === "insights") initInsightsHub();
    else if (page === "insight-detail") initInsightDetail();
    else if (page === "contact") initContactPage();
    Shell.refreshReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
