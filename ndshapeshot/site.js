/* ==========================================================================
   ND Shapeshot — Site Controller (index, privacy, support)
   Multilingual (Follow System + 7 languages) & Interactive 3D Workbench
   ========================================================================== */

(() => {
  const APP_STORE_URL = 'https://apps.apple.com/app/id6844897211';
  const EMAIL = 'nextdawntechnologies@gmail.com';
  const STORAGE_KEY = 'ndshapeshot-language';

  const page = document.body.dataset.page || 'index';
  const main = document.querySelector('main');
  const nav = document.querySelector('header nav');
  const footer = document.querySelector('footer');
  const picker = document.querySelector('#language');

  const LANG_ORDER = ['en', 'zh-Hans', 'zh-Hant', 'es', 'ja', 'ko', 'ru'];

  function matchLang(tag) {
    if (!tag) return null;
    if (Object.hasOwn(languages, tag)) return tag;
    if (/^zh(-|$)/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
    const base = tag.toLowerCase().split('-')[0];
    return LANG_ORDER.find(code => code === base) || null;
  }

  const url = new URL(location.href);
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch {}

  let lang = [
    url.searchParams.get('lang'),
    saved,
    ...(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])
  ].map(matchLang).find(Boolean) || 'en';

  function effectiveLang() {
    return lang;
  }

  const href = (file, hash = '') => `${file}?lang=${encodeURIComponent(lang)}${hash}`;

  const linkify = text => text
    .replaceAll(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`)
    .replaceAll('reportaproblem.apple.com', '<a href="https://reportaproblem.apple.com" target="_blank" rel="noopener">reportaproblem.apple.com</a>');

  const SVG = {
    apple: '<path d="M16.5 12.6c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.1-.8-2.1-3ZM14.4 6.5c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2Z" fill="currentColor" stroke="none"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>',
    ruler: '<path d="M21 7 7 21l-4-4L17 3l4 4Z"/><path d="m14.5 5.5 2 2M11.5 8.5l2 2M8.5 11.5l2 2"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-1.6A1.5 1.5 0 0 1 10.9 4h2.2a1.5 1.5 0 0 1 1.2.6L15.5 6h2A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="12.5" r="3.2"/>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    ar: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="m12 8 3.5 2v4L12 16l-3.5-2v-4L12 8Z"/>',
    layers: '<path d="m12 4 8 4.5-8 4.5-8-4.5L12 4Z"/><path d="m4 12.5 8 4.5 8-4.5M4 16.5 12 21l8-4.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    shield: '<path d="M12 3 5 6v5.5c0 4.5 3 8.1 7 9.5 4-1.4 7-5 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2.1-2.1 3.5"/><circle cx="12" cy="17.2" r="0.7" fill="currentColor" stroke="none"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[name]}</svg>`;
  const FEATURE_ICONS = ['cube', 'ruler', 'camera', 'cpu', 'ar', 'layers'];

  /* ---------- Interactive 3D State (preserved across language switches) ---------- */
  let heroGrid = null;
  let heroStage = null;
  let labStage = null;
  let revealObserver = null;

  const heroState = { subject: 'small', mode: 'split' };
  const labState = {
    detail: 'high',
    format: 'usdz',
    unit: 'm',
    upAxis: 'y',
    texture: true,
    showDims: false
  };

  function populateLanguagePicker() {
    const t = languages[lang];
    if (!picker.options.length) {
      for (const code of LANG_ORDER) {
        picker.add(new Option(languages[code].native, code));
      }
    }
    picker.value = lang;
    picker.setAttribute('aria-label', t.language);
  }

  function renderChrome(t) {
    document.documentElement.lang = effectiveLang();
    const brand = document.querySelector('#brand');
    if (brand) brand.href = href('index.html');

    if (page === 'index') {
      document.title = `${t.name} · ${t.headline}`;
      nav.innerHTML = `
        <a href="#top" aria-current="page">${t.navOverview}</a>
        <a href="#lab">${t.navLab}</a>
        <a href="#features">${t.navFeatures}</a>
        <a href="#privacy">${t.navPrivacy}</a>
        <a href="${href('support.html')}">${t.support}</a>
        <a href="${href('privacy.html')}">${t.privacy}</a>
      `;
    } else if (page === 'privacy') {
      document.title = `${t.privacy} · ${t.name}`;
      nav.innerHTML = `
        <a href="${href('index.html')}">${t.navOverview}</a>
        <a href="${href('support.html')}">${t.support}</a>
        <a href="${href('privacy.html')}" aria-current="page">${t.privacy}</a>
      `;
    } else if (page === 'support') {
      document.title = `${t.support} · ${t.name}`;
      nav.innerHTML = `
        <a href="${href('index.html')}">${t.navOverview}</a>
        <a href="${href('support.html')}" aria-current="page">${t.support}</a>
        <a href="${href('privacy.html')}">${t.privacy}</a>
      `;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.meta);

    footer.innerHTML = `
      <div class="wrap">
        <span>${t.footerCopy}</span>
        <div class="footer-links">
          <a href="${href('index.html')}">${t.footerLinks.home}</a>
          <a href="${href('support.html')}">${t.footerLinks.support}</a>
          <a href="${href('privacy.html')}">${t.footerLinks.privacy}</a>
          <a href="mailto:${EMAIL}">${EMAIL}</a>
        </div>
      </div>
    `;
  }

  /* ---------- Index Page ---------- */

  function buildIndexShell() {
    main.innerHTML = `
      <section class="hero" id="top">
        <canvas class="hero-grid-bg" aria-hidden="true"></canvas>
        <div class="wrap hero-inner">
          <div class="hero-copy">
            <div class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span><span data-t="eyebrow"></span></div>
            <h1 data-t="headline"></h1>
            <p class="lead" data-t="intro"></p>
            <div class="hero-actions">
              <span class="store-cta"></span>
              <a class="btn btn-glass" href="#lab"><span data-t="tryLab"></span>${icon('arrow')}</a>
            </div>
            <ul class="hero-badges"></ul>
          </div>

          <div class="stage-card" aria-label="Interactive 3D LiDAR Scanner Preview">
            <div class="stage-top">
              <div class="subject-switch" role="group" aria-label="Object type">
                <button type="button" data-subject="small" aria-pressed="true"></button>
                <button type="button" data-subject="large" aria-pressed="false"></button>
              </div>
              <span class="telemetry-pill" data-t="heroTelemetry.sensor"></span>
            </div>

            <div class="stage-viewport">
              <canvas class="hero-3d-canvas"></canvas>
              <div class="stage-hud-bottom">
                <strong class="hero-dims-readout"></strong>
                <small data-t="heroHint"></small>
              </div>
            </div>

            <div class="mode-bar" role="group" aria-label="Render mode">
              <button type="button" data-mode="split" aria-pressed="true"></button>
              <button type="button" data-mode="wire" aria-pressed="false"></button>
              <button type="button" data-mode="points" aria-pressed="false"></button>
              <button type="button" data-mode="solid" aria-pressed="false"></button>
            </div>
          </div>
        </div>
      </section>

      <section class="section wrap reveal" id="lab">
        <div class="section-head">
          <h2 data-t="labTitle"></h2>
          <p class="lead" data-t="labBody"></p>
        </div>

        <div class="lab-deck">
          <div class="lab-canvas-wrap">
            <div class="lab-viewport">
              <canvas class="lab-3d-canvas"></canvas>
            </div>
            <div class="lab-stats">
              <div class="stat-box">
                <small data-t="labTriangles"></small>
                <strong class="stat-tris">123,000</strong>
              </div>
              <div class="stat-box">
                <small data-t="labEstSize"></small>
                <strong class="stat-size">13.4 MB</strong>
              </div>
              <div class="stat-box">
                <small data-t="labFormatLabel"></small>
                <strong class="stat-fmt">USDZ</strong>
              </div>
            </div>
          </div>

          <div class="lab-controls">
            <div class="control-group">
              <span class="control-label" data-t="labDetailLabel"></span>
              <div class="detail-grid" role="group">
                <button type="button" class="detail-btn" data-detail="low" aria-pressed="false"></button>
                <button type="button" class="detail-btn" data-detail="medium" aria-pressed="false"></button>
                <button type="button" class="detail-btn" data-detail="high" aria-pressed="true"></button>
              </div>
              <p class="detail-desc"></p>
            </div>

            <div class="control-group">
              <span class="control-label" data-t="labFormatLabel"></span>
              <div class="format-pills" role="group">
                <button type="button" class="format-pill" data-format="usdz" aria-pressed="true">USDZ</button>
                <button type="button" class="format-pill" data-format="glb" aria-pressed="false">GLB</button>
                <button type="button" class="format-pill" data-format="gltf" aria-pressed="false">glTF</button>
                <button type="button" class="format-pill" data-format="obj" aria-pressed="false">OBJ</button>
                <button type="button" class="format-pill" data-format="stl" aria-pressed="false">STL</button>
                <button type="button" class="format-pill" data-format="ply" aria-pressed="false">PLY</button>
              </div>
              <p class="format-summary"></p>
            </div>

            <div class="control-group">
              <span class="control-label" data-t="labOptionsTitle"></span>
              <div class="params-panel">
                <div class="param-row unit-row">
                  <span data-t="labUnit"></span>
                  <div class="seg-mini unit-seg">
                    <button type="button" data-unit="m" aria-pressed="true">m</button>
                    <button type="button" data-unit="cm" aria-pressed="false">cm</button>
                    <button type="button" data-unit="mm" aria-pressed="false">mm</button>
                  </div>
                </div>
                <div class="param-row axis-row">
                  <span data-t="labUpAxis"></span>
                  <div class="seg-mini axis-seg">
                    <button type="button" data-axis="y" aria-pressed="true">Y</button>
                    <button type="button" data-axis="z" aria-pressed="false">Z</button>
                  </div>
                </div>
                <div class="param-row fixed-spec-row" hidden>
                  <span class="param-note" data-t="labFixedSpec"></span>
                </div>
                <div class="param-row tex-row">
                  <span data-t="labTexture"></span>
                  <button type="button" class="toggle-btn tex-toggle" aria-pressed="true"></button>
                </div>
                <div class="param-row">
                  <span data-t="labDimsToggle"></span>
                  <button type="button" class="toggle-btn dims-toggle" aria-pressed="false">W × D × H</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section wrap reveal" id="features">
        <div class="section-head">
          <h2 data-t="featuresTitle"></h2>
          <p class="lead" data-t="featuresBody"></p>
        </div>
        <div class="feature-grid"></div>
      </section>

      <section class="section wrap reveal" id="privacy">
        <div class="privacy-shell">
          <h2 data-t="privacyTitle"></h2>
          <p class="lead" data-t="privacyBody"></p>
          <div class="perimeter-box">
            <div class="perimeter-head">
              <span class="perimeter-in" data-t="pipelinePerimeter"></span>
              <span class="perimeter-out" data-t="pipelineOutside"></span>
            </div>
            <div class="pipeline"></div>
          </div>
          <div class="privacy-cards"></div>
        </div>
      </section>

      <section class="section wrap reveal" id="download">
        <div class="cta-banner">
          <div class="cta-copy">
            <h2 data-t="ctaTitle"></h2>
            <p class="lead" data-t="deviceNote"></p>
            <div class="facts-bar"></div>
          </div>
          <div class="cta-action">
            <span class="store-cta-bottom"></span>
          </div>
        </div>
      </section>
    `;

    // Initialize 3D canvases once
    if (window.ShapeShot3D) {
      heroGrid?.destroy();
      heroStage?.destroy();
      labStage?.destroy();

      heroGrid = window.ShapeShot3D.initHeroGrid(main.querySelector('.hero-grid-bg'));
      heroStage = window.ShapeShot3D.createScannerStage(main.querySelector('.hero-3d-canvas'), {
        subject: heroState.subject,
        mode: heroState.mode,
        detail: 'high',
        dark: true
      });
      labStage = window.ShapeShot3D.createScannerStage(main.querySelector('.lab-3d-canvas'), {
        subject: 'small',
        mode: 'solid',
        detail: labState.detail,
        showDims: labState.showDims,
        upAxis: labState.upAxis,
        unit: labState.unit,
        texture: labState.texture,
        yaw: -0.68,
        pitch: 0.36,
        dark: true
      });
    }

    // Bind Hero controls
    main.querySelectorAll('.subject-switch button').forEach(btn => {
      btn.addEventListener('click', () => {
        heroState.subject = btn.dataset.subject;
        heroStage?.update({ subject: heroState.subject });
        syncIndexUI(languages[effectiveLang()]);
      });
    });

    main.querySelectorAll('.mode-bar button').forEach(btn => {
      btn.addEventListener('click', () => {
        heroState.mode = btn.dataset.mode;
        heroStage?.update({ mode: heroState.mode });
        syncIndexUI(languages[effectiveLang()]);
      });
    });

    // Bind Lab controls
    main.querySelectorAll('.detail-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        labState.detail = btn.dataset.detail;
        syncLabStageAndUI(languages[effectiveLang()]);
      });
    });

    main.querySelectorAll('.format-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        labState.format = btn.dataset.format;
        syncLabStageAndUI(languages[effectiveLang()]);
      });
    });

    main.querySelectorAll('.unit-seg button').forEach(btn => {
      btn.addEventListener('click', () => {
        labState.unit = btn.dataset.unit;
        syncLabStageAndUI(languages[effectiveLang()]);
      });
    });

    main.querySelectorAll('.axis-seg button').forEach(btn => {
      btn.addEventListener('click', () => {
        labState.upAxis = btn.dataset.axis;
        syncLabStageAndUI(languages[effectiveLang()]);
      });
    });

    main.querySelector('.tex-toggle').addEventListener('click', () => {
      labState.texture = !labState.texture;
      syncLabStageAndUI(languages[effectiveLang()]);
    });

    main.querySelector('.dims-toggle').addEventListener('click', () => {
      labState.showDims = !labState.showDims;
      syncLabStageAndUI(languages[effectiveLang()]);
    });

    // Scroll reveal observer
    revealObserver?.disconnect();
    const reveals = main.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        }
      }, { rootMargin: '0px 0px -60px 0px', threshold: 0.06 });
      reveals.forEach(el => revealObserver.observe(el));
    } else {
      reveals.forEach(el => el.classList.add('in'));
    }
  }

  function getNested(obj, path) {
    return path.split('.').reduce((acc, k) => acc && acc[k], obj);
  }

  function syncLabStageAndUI(t) {
    const fmt = t.labFormats[labState.format];
    const effectiveTex = fmt.texture ? labState.texture : false;
    const renderMode = !effectiveTex && fmt.mode === 'solid' ? 'clay' : fmt.mode;

    const stats = labStage?.update({
      detail: labState.detail,
      mode: renderMode,
      unit: labState.unit,
      upAxis: fmt.unitAxis ? labState.upAxis : 'y',
      texture: effectiveTex,
      showDims: labState.showDims
    }) || { baseTris: 123000, estMB: 13.4 };

    // Estimate realistic file size multiplier per format & texture
    let sizeMul = 1;
    if (labState.format === 'stl') sizeMul = 0.45;
    else if (labState.format === 'glb' || labState.format === 'gltf') sizeMul = effectiveTex ? 1.35 : 0.55;
    else if (labState.format === 'obj' || labState.format === 'ply') sizeMul = effectiveTex ? 1.55 : 0.65;
    else if (labState.format === 'usdz') sizeMul = labState.detail === 'high' ? 1.0 : 0.72;

    const estMB = (stats.estMB * sizeMul).toFixed(1);
    const numFmt = new Intl.NumberFormat(effectiveLang());

    main.querySelector('.stat-tris').textContent = numFmt.format(stats.baseTris);
    main.querySelector('.stat-size').textContent = `~${estMB} MB`;
    main.querySelector('.stat-fmt').textContent = fmt.name;

    // Detail buttons
    main.querySelectorAll('.detail-btn').forEach(btn => {
      const k = btn.dataset.detail;
      const d = t.labDetails[k];
      btn.setAttribute('aria-pressed', String(labState.detail === k));
      btn.innerHTML = `
        <span class="detail-btn-top"><strong>${d.label}</strong></span>
        <small>${d.ratio}</small>
      `;
    });
    main.querySelector('.detail-desc').textContent = t.labDetails[labState.detail].desc;

    // Format pills
    main.querySelectorAll('.format-pill').forEach(btn => {
      btn.setAttribute('aria-pressed', String(labState.format === btn.dataset.format));
    });
    main.querySelector('.format-summary').textContent = fmt.summary;

    // Unit & Axis rows
    main.querySelector('.unit-row').hidden = !fmt.unitAxis;
    main.querySelector('.axis-row').hidden = !fmt.unitAxis;
    main.querySelector('.fixed-spec-row').hidden = fmt.unitAxis;
    main.querySelector('.tex-row').hidden = !fmt.texture;

    main.querySelectorAll('.unit-seg button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(labState.unit === btn.dataset.unit));
    });
    main.querySelectorAll('.axis-seg button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(labState.upAxis === btn.dataset.axis));
    });

    const texBtn = main.querySelector('.tex-toggle');
    texBtn.setAttribute('aria-pressed', String(labState.texture));
    texBtn.textContent = labState.texture ? t.labTextureYes : t.labTextureNo;

    const dimsBtn = main.querySelector('.dims-toggle');
    dimsBtn.setAttribute('aria-pressed', String(labState.showDims));
  }

  function syncIndexUI(t) {
    main.querySelectorAll('[data-t]').forEach(el => {
      const val = getNested(t, el.dataset.t);
      if (typeof val === 'string') el.textContent = val;
    });

    // Store CTA
    const storeSlot = main.querySelector('.store-cta');
    storeSlot.innerHTML = APP_STORE_URL
      ? `<a class="btn btn-primary" href="${APP_STORE_URL}" target="_blank" rel="noopener">${icon('apple')}<span>${t.download}</span></a>`
      : `<span class="btn btn-soon">${t.soon}</span>`;

    // Hero badges
    main.querySelector('.hero-badges').innerHTML = t.heroBadges.map(b => `<li>${b}</li>`).join('');

    // Hero subject buttons & telemetry
    const smallBtn = main.querySelector('[data-subject="small"]');
    const largeBtn = main.querySelector('[data-subject="large"]');
    smallBtn.textContent = t.heroSubjectSmall;
    largeBtn.textContent = t.heroSubjectLarge;
    smallBtn.setAttribute('aria-pressed', String(heroState.subject === 'small'));
    largeBtn.setAttribute('aria-pressed', String(heroState.subject === 'large'));

    main.querySelector('.hero-dims-readout').textContent = heroState.subject === 'large'
      ? t.heroTelemetry.largeDims
      : t.heroTelemetry.smallDims;

    // Hero mode buttons
    main.querySelectorAll('.mode-bar button').forEach(btn => {
      const m = btn.dataset.mode;
      btn.textContent = t.heroModes[m];
      btn.setAttribute('aria-pressed', String(heroState.mode === m));
    });

    // Lab sync
    syncLabStageAndUI(t);

    // Features grid
    main.querySelector('.feature-grid').innerHTML = t.features.map((f, idx) => `
      <article class="feature-card">
        <div class="feature-icon-row">
          <span class="feature-icon">${icon(FEATURE_ICONS[idx % FEATURE_ICONS.length])}</span>
          <span class="feature-tag">${f.tag}</span>
        </div>
        <h3>${f.title}</h3>
        <p>${f.body}</p>
      </article>
    `).join('');

    // Privacy pipeline & cards
    main.querySelector('.pipeline').innerHTML = t.pipelineSteps.map((s, idx) => `
      <div class="pipe-step">
        <div class="pipe-num">0${idx + 1}</div>
        <strong>${s[0]}</strong>
        <small>${s[1]}</small>
      </div>
    `).join('');

    main.querySelector('.privacy-cards').innerHTML = t.privacyCards.map(c => `
      <div class="privacy-card">
        <h3>${c[0]}</h3>
        <p>${c[1]}</p>
      </div>
    `).join('');

    // Bottom CTA & facts
    const storeSlotBottom = main.querySelector('.store-cta-bottom');
    if (storeSlotBottom) {
      storeSlotBottom.innerHTML = APP_STORE_URL
        ? `<a class="btn btn-primary" href="${APP_STORE_URL}" target="_blank" rel="noopener">${icon('apple')}<span>${t.download}</span></a>`
        : `<span class="btn btn-soon">${t.soon}</span>`;
    }
    main.querySelector('.facts-bar').innerHTML = t.facts.map(f => `<span>${f}</span>`).join('');
  }

  /* ---------- Privacy Page ---------- */

  function renderPrivacyPage(t) {
    main.innerHTML = `
      <section class="sub-hero wrap">
        <div class="sub-hero-card">
          <span class="icon-badge">${icon('shield')}</span>
          <h1>${t.privacyHeroTitle}</h1>
          <p>${t.privacyHeroLead}</p>
          <span class="updated-tag">${t.updated}</span>
        </div>
      </section>
      <section class="wrap doc-stack">
        ${t.policy.map(([heading, paras]) => `
          <article class="doc-card">
            <h2>${heading}</h2>
            ${paras.map(p => `<p>${linkify(p)}</p>`).join('')}
          </article>
        `).join('')}
      </section>
    `;
  }

  /* ---------- Support Page ---------- */

  function renderSupportPage(t) {
    const mailHref = `mailto:${EMAIL}?subject=${encodeURIComponent(`${t.name} Feedback`)}`;
    main.innerHTML = `
      <section class="sub-hero wrap">
        <div class="sub-hero-card">
          <span class="icon-badge">${icon('help')}</span>
          <h1>${t.supportTitle}</h1>
          <p>${t.supportLead}</p>
        </div>
      </section>
      <section class="wrap doc-stack">
        <div class="faq-list">
          ${t.faq.map(([q, a], idx) => `
            <details class="faq-item"${idx === 0 ? ' open' : ''}>
              <summary>${q}</summary>
              <div class="faq-answer">${linkify(a)}</div>
            </details>
          `).join('')}
        </div>

        <article class="contact-card">
          <h2>${t.contact}</h2>
          <p>${t.contactBody}</p>
          <div class="contact-actions">
            <span class="email-chip">${EMAIL}</span>
            <a class="btn btn-primary" href="${mailHref}">${icon('mail')}<span>${t.openMail}</span></a>
            <button type="button" class="btn btn-secondary copy-email-btn">${icon('copy')}<span>${t.copyEmail}</span></button>
          </div>
        </article>
      </section>
    `;

    const copyBtn = main.querySelector('.copy-email-btn');
    let resetTimer = null;
    copyBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = EMAIL;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const curT = languages[effectiveLang()];
      copyBtn.innerHTML = `${icon('check')}<span>${curT.copiedEmail}</span>`;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        const latestT = languages[effectiveLang()];
        copyBtn.innerHTML = `${icon('copy')}<span>${latestT.copyEmail}</span>`;
      }, 2200);
    });
  }

  /* ---------- Render Orchestrator ---------- */

  let indexBuilt = false;

  function renderAll() {
    const t = languages[effectiveLang()];
    populateLanguagePicker();
    renderChrome(t);
    if (page === 'index') {
      if (!indexBuilt) {
        buildIndexShell();
        indexBuilt = true;
      }
      syncIndexUI(t);
    } else if (page === 'privacy') {
      renderPrivacyPage(t);
    } else if (page === 'support') {
      renderSupportPage(t);
    }
  }

  picker.addEventListener('change', () => {
    lang = picker.value;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    const nextUrl = new URL(location.href);
    nextUrl.searchParams.set('lang', lang);
    history.replaceState(null, '', nextUrl.toString());
    renderAll();
  });

  renderAll();
})();
