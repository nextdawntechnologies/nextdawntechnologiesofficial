// App Store page (App Store ID from AppConfig.swift).
const APP_STORE_URL = 'https://apps.apple.com/app/id6849021173';
const EMAIL = 'nextdawntechnologies@gmail.com';
const STORAGE_KEY = 'photocleaner-language';

const page = document.body.dataset.page;
const main = document.querySelector('main');
const picker = document.querySelector('#language');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const url = new URL(location.href);

function matchLang(tag) {
  if (!tag) return;
  if (Object.hasOwn(languages, tag)) return tag;
  if (/^zh(-|$)/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
  return Object.keys(languages).find(code => code === tag.toLowerCase().split('-')[0]);
}

let saved;
try { saved = localStorage.getItem(STORAGE_KEY); } catch {}
let lang = [url.searchParams.get('lang'), saved, ...(navigator.languages || [navigator.language])].map(matchLang).find(Boolean) || 'en';

for (const [code, data] of Object.entries(languages)) picker.add(new Option(data.native, code));

const href = (name, hash = '') => `${name}.html?lang=${lang}${hash}`;
const linkify = text => text
  .replaceAll(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`)
  .replaceAll('reportaproblem.apple.com', '<a href="https://reportaproblem.apple.com" rel="noopener">reportaproblem.apple.com</a>')
  .replaceAll('GeoNames', '<a href="https://www.geonames.org" rel="noopener">GeoNames</a>');

const SVG = {
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chevL: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  chevR: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  trash: '<path d="M4.5 6.5h15M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7M6.5 6.5l.9 12.2c.1 1 .9 1.8 1.9 1.8h5.4c1 0 1.8-.8 1.9-1.8l.9-12.2M10 10.5v6M14 10.5v6"/>',
  undo: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5h9a5.5 5.5 0 0 1 0 11H11"/>',
  shuffle: '<path d="M3.5 7h3.2c1.6 0 3 .8 3.9 2.1l2.8 4.3c.9 1.3 2.3 2.1 3.9 2.1h3.2M17.5 13l3 2.5-3 2.5M3.5 17h3.2c1.2 0 2.4-.5 3.2-1.4M13.5 8.4c.8-.9 2-1.4 3.2-1.4h3.8M17.5 4.5l3 2.5-3 2.5"/>',
  swipe: '<path d="M12 21V9.5"/><path d="m8 13.5 4-4 4 4"/><path d="M5 5.5h3M16 5.5h3M3.5 5.5l1.5-1.5M3.5 5.5 5 7M20.5 5.5 19 4M20.5 5.5 19 7"/>',
  tray: '<path d="M4.5 6.5h15M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7M6.5 6.5l.9 12.2c.1 1 .9 1.8 1.9 1.8h5.4c1 0 1.8-.8 1.9-1.8l.9-12.2"/><circle cx="18.5" cy="17.5" r="3.6" fill="currentColor" stroke="none"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M10.5 8v5M8 10.5h5"/>',
  restore: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 8v4.5l3 1.8"/>',
  layers: '<rect x="4" y="7" width="12" height="13" rx="2.5"/><path d="M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16"/>',
  aperture: '<circle cx="12" cy="12" r="8.5"/><path d="m9.6 3.9 5.6 9.6M17.3 5.4l-5.6 9.6M20.4 12.6H9.3M14.4 20.1 8.8 10.5M6.7 18.6l5.6-9.6M3.6 11.4h11.1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  cloudOff: '<path d="M3 3l18 18M9.5 6.3A5.5 5.5 0 0 1 18.4 10 3.8 3.8 0 0 1 20 17M6.5 9A4.5 4.5 0 0 0 6.5 18h9.8"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.5 3 8.1 7 9.5 4-1.4 7-5 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  sparkle: '<path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z"/><path d="M19 15.5c.2 1.6 1 2.3 2.5 2.5-1.5.2-2.3 1-2.5 2.5-.2-1.5-1-2.3-2.5-2.5 1.5-.2 2.3-.9 2.5-2.5Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  replay: '<path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5"/><path d="M20 3.5v5h-5"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[name]}</svg>`;
const EXPLORE_ICONS = ['shuffle', 'swipe', 'tray', 'pin', 'zoom', 'restore'];
const PIPE_ICONS = ['layers', 'aperture', 'pin', 'check', 'restore'];

function plural(forms, n) {
  if (typeof forms === 'string') return forms.replace('{n}', new Intl.NumberFormat(lang).format(n));
  const key = new Intl.PluralRules(lang).select(n);
  return (forms[key] ?? forms.other).replace('{n}', new Intl.NumberFormat(lang).format(n));
}

function countUp(el, target) {
  const fmt = new Intl.NumberFormat(lang);
  if (calmMotion.matches || target === 0) { el.textContent = fmt.format(target); return; }
  const t0 = performance.now(), dur = 1300;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = fmt.format(Math.round(target * e));
    if (p < 1 && el.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Home ---------- */
let deck = null, sweep = null, dupLab = null, blurLab = null, places = null;
let revealObserver = null, statsCounted = false;

function buildHomeShell() {
  main.innerHTML = `
  <section class="hero" id="top">
    <div class="wash" aria-hidden="true"><i class="wash-layer"></i><i class="wash-layer"></i></div>
    <canvas class="sparkles" aria-hidden="true"></canvas>
    <div class="wrap hero-grid">
      <div class="pitch">
        <p class="eyebrow"><img src="apple-touch-icon.png" alt="" width="26" height="26"><span data-t="eyebrow"></span></p>
        <h1><span data-t="headline"></span> <em data-t="headlineAccent"></em></h1>
        <p class="lead" data-t="intro"></p>
        <div class="actions">
          <span class="store"></span>
          <a class="button quiet" href="#explore"><span data-t="ctaLearn"></span>${icon('arrow')}</a>
        </div>
        <ul class="hero-badges"></ul>
      </div>
      <div class="deck">
        <div class="deck-tilt">
          <div class="deck-bar">
            <button type="button" class="round-btn deck-undo" disabled>${icon('undo')}</button>
            <span class="demo-chip" data-t="deckDemo"></span>
            <button type="button" class="pending-pill" hidden>${icon('trash')}<b>0</b></button>
          </div>
          <div class="deck-stage" tabindex="0" role="group">
            <div class="deck-cue" aria-hidden="true"></div>
            <p class="deck-empty" hidden></p>
            <div class="deck-tools">
              <button type="button" class="tool prev">${icon('chevL')}</button>
              <button type="button" class="tool bin">${icon('trash')}</button>
              <button type="button" class="tool next">${icon('chevR')}</button>
            </div>
          </div>
          <p class="deck-hint"></p>
        </div>
        <dialog class="ios-alert">
          <form method="dialog">
            <h3></h3>
            <p></p>
            <div class="alert-actions"><button value="cancel"></button><button value="delete" class="destructive"></button></div>
          </form>
        </dialog>
      </div>
    </div>
  </section>

  <section class="section wrap reveal" id="explore">
    <header class="section-head">
      <p class="kicker" data-t="exploreKicker"></p>
      <h2 data-t="exploreTitle"></h2>
      <p class="lead" data-t="exploreBody"></p>
    </header>
    <ul class="bento"></ul>
  </section>

  <section class="section cleanup" id="cleanup">
    <div class="wrap">
      <header class="section-head reveal">
        <p class="kicker" data-t="cleanupKicker"></p>
        <h2 data-t="cleanupTitle"></h2>
        <p class="lead" data-t="cleanupBody"></p>
      </header>
      <div class="sweep reveal">
        <div class="sweep-frame">
          <div class="sweep-grid"></div>
          <div class="sweep-beam" aria-hidden="true"></div>
        </div>
        <div class="sweep-side">
          <dl class="sweep-stats">
            <div class="dup"><dt>${icon('layers')}<span></span></dt><dd>–</dd></div>
            <div class="blur"><dt>${icon('aperture')}<span></span></dt><dd>–</dd></div>
            <div class="free"><dt><span></span></dt><dd>–</dd></div>
          </dl>
          <button type="button" class="button quiet sweep-replay">${icon('replay')}<span></span></button>
          <p class="fine" data-t="sweepNote"></p>
        </div>
      </div>

      <div class="lab-block reveal" id="duplicates">
        <div class="lab-copy">
          <p class="lab-icon">${icon('layers')}</p>
          <h3 data-t="dupTitle"></h3>
          <p data-t="dupBody"></p>
          <ul class="ticks dup-points"></ul>
        </div>
        <div class="lab dup-lab">
          <div class="seg" role="radiogroup">
            <button type="button" role="radio" data-variant="recompressed" aria-checked="true"></button>
            <button type="button" role="radio" data-variant="downscaled" aria-checked="false"></button>
            <button type="button" role="radio" data-variant="burst" aria-checked="false"></button>
            <button type="button" role="radio" data-variant="blurred" aria-checked="false"></button>
          </div>
          <div class="lab-pair">
            <figure class="lab-print a"><canvas aria-hidden="true"></canvas><figcaption><b></b><small></small></figcaption><span class="keep-mark" aria-hidden="true">${icon('check')}</span></figure>
            <figure class="lab-print b"><canvas aria-hidden="true"></canvas><figcaption><b></b><small></small></figcaption></figure>
          </div>
          <div class="hash-row" aria-hidden="true">
            <figure><div class="bits a"></div><figcaption class="bits-label"></figcaption></figure>
            <figure><div class="bits x"></div><figcaption class="bits-label"></figcaption></figure>
            <figure><div class="bits b"></div><figcaption class="bits-label"></figcaption></figure>
          </div>
          <p class="bits-caption"></p>
          <ol class="stages">
            <li class="stage"><span class="stage-state" role="img"></span><span class="stage-name"></span><span class="stage-value"></span><span class="stage-rule"></span></li>
            <li class="stage"><span class="stage-state" role="img"></span><span class="stage-name"></span><span class="stage-value"></span><span class="stage-rule"></span></li>
            <li class="stage"><span class="stage-state" role="img"></span><span class="stage-name"></span><span class="stage-value"></span><span class="stage-rule"></span></li>
          </ol>
          <div class="lab-foot">
            <p class="dup-verdict" aria-live="polite"></p>
            <button type="button" class="button quiet small lab-shuffle">${icon('shuffle')}<span></span></button>
          </div>
          <p class="fine" data-t="dupNote"></p>
        </div>
      </div>

      <div class="lab-block flip reveal" id="blur">
        <div class="lab-copy">
          <p class="lab-icon">${icon('aperture')}</p>
          <h3 data-t="blurTitle"></h3>
          <p data-t="blurBody"></p>
          <ul class="ticks blur-points"></ul>
        </div>
        <div class="lab blur-lab">
          <div class="seg" role="radiogroup">
            <button type="button" role="radio" data-mode="focus" aria-checked="true"></button>
            <button type="button" role="radio" data-mode="motion" aria-checked="false"></button>
          </div>
          <figure class="lab-print focus">
            <canvas class="view" aria-hidden="true"></canvas>
            <div class="focus-tiles" aria-hidden="true"></div>
            <span class="verdict-chip" aria-live="polite"></span>
          </figure>
          <label class="range-label"><span></span><input type="range" min="0" max="100" value="0" step="1"></label>
          <div class="meters">
            <div class="meter whole"><span></span><output></output><i></i></div>
            <div class="meter tile"><span></span><output></output><i></i></div>
            <div class="meter dir"><span></span><output></output><i></i></div>
          </div>
          <div class="lab-foot">
            <p class="fine" data-t="blurNote"></p>
            <button type="button" class="button quiet small lab-shuffle">${icon('shuffle')}<span></span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap places reveal" id="places">
    <div class="places-copy">
      <p class="kicker" data-t="placesKicker"></p>
      <h2 data-t="placesTitle"></h2>
      <p class="lead" data-t="placesBody"></p>
      <dl class="place-stats"></dl>
      <p class="fine credit"></p>
    </div>
    <div class="places-visual">
      <svg class="rings" viewBox="0 0 360 300" aria-hidden="true">
        <defs>
          <radialGradient id="pc-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
          <clipPath id="pc-sea"><path d="M248 0C226 60 268 96 236 150s30 92 6 150h118V0Z"/></clipPath>
        </defs>
        <path class="land" d="M0 0h248C226 60 268 96 236 150s30 92 6 150H0Z"/>
        <g class="sea-lines" clip-path="url(#pc-sea)">
          <path d="M228 40h140M240 70h130M236 100h130M232 130h140M230 160h140M236 190h130M240 220h130M244 250h130M246 280h130"/>
        </g>
        <path class="coastline" d="M248 0C226 60 268 96 236 150s30 92 6 150"/>
        <circle class="ring-glow" cx="150" cy="130" r="110" fill="url(#pc-glow)"/>
        <circle class="ring ring-region" cx="150" cy="130" r="110"/>
        <circle class="ring ring-city" cx="150" cy="130" r="40"/>
        <circle class="city-dot" cx="150" cy="130" r="5"/>
        <g class="ring-pin"><path d="M0 0C-8-11-12-17-12-24a12 12 0 1 1 24 0c0 7-4 13-12 24Z"/><circle cx="0" cy="-24" r="4.5"/></g>
      </svg>
      <div class="place-card"><b></b><span></span></div>
      <ol class="ring-legend">
        <li><button type="button" data-zone="0"><i></i><span><b></b><small></small></span></button></li>
        <li><button type="button" data-zone="1"><i></i><span><b></b><small></small></span></button></li>
        <li><button type="button" data-zone="2"><i></i><span><b></b><small></small></span></button></li>
      </ol>
      <ul class="place-langs" aria-hidden="true"></ul>
    </div>
  </section>

  <section class="privacy-band reveal" id="privacy">
    <div class="wrap">
      <header class="section-head">
        <p class="kicker" data-t="privacyKicker"></p>
        <h2 data-t="privacyTitle"></h2>
        <p class="lead" data-t="privacyBody"></p>
      </header>
      <div class="sandbox">
        <div class="perimeter">
          <p class="perimeter-head">${icon('lock')}<b data-t="pipelinePerimeter"></b></p>
          <ol class="pipeline"></ol>
        </div>
        <p class="outside">${icon('cloudOff')}<span data-t="pipelineOutside"></span></p>
      </div>
      <div class="pillars"></div>
    </div>
  </section>

  <section class="final wrap reveal">
    <div class="final-icon"><i aria-hidden="true"></i><img src="app-icon.png" alt="" width="132" height="132"></div>
    <h2 data-t="ctaTitle"></h2>
    <p class="lead" data-t="ctaBody"></p>
    <span class="store"></span>
    <ul class="specs"></ul>
  </section>`;

  const hero = main.querySelector('.hero');
  const washLayers = [...hero.querySelectorAll('.wash-layer')];
  let washFlip = 0;
  const fx = Prints.startSparkles(hero.querySelector('.sparkles'), hero);
  deck = Prints.startDeck({
    root: hero.querySelector('.deck'),
    sparkles: { host: hero, fx },
    onFront(scene) {
      if (!scene) return;
      const [a, b, c] = Prints.SCENES[scene].palette;
      const next = washLayers[washFlip ^= 1], prev = washLayers[washFlip ^ 1];
      next.style.setProperty('--c1', a);
      next.style.setProperty('--c2', b);
      next.style.setProperty('--c3', c);
      next.classList.add('on');
      prev.classList.remove('on');
    }
  });

  const sweepRoot = main.querySelector('.sweep');
  sweep = Prints.startSweep({
    root: sweepRoot,
    onStats(s) {
      const dds = sweepRoot.querySelectorAll('.sweep-stats dd');
      const t = languages[lang];
      if (!s) { dds.forEach(dd => { dd.textContent = '–'; }); return; }
      dds[0].textContent = plural(t.sweepGroups, s.groups);
      dds[1].textContent = plural(t.sweepPhotos, s.blurCount);
      dds[2].textContent = new Intl.NumberFormat(lang, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(s.mb);
    }
  });
  dupLab = Prints.startDupLab({ root: main.querySelector('.dup-lab') });
  blurLab = Prints.startBlurLab({ root: main.querySelector('.blur-lab') });
  places = Prints.startPlaces({ root: main.querySelector('.places-visual'), languages });

  // Pointer tilt on the hero deck (desktop / trackpad only)
  const tilt = hero.querySelector('.deck-tilt');
  hero.addEventListener('pointermove', e => {
    if (!finePointer.matches || calmMotion.matches || e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    tilt.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`);
    tilt.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
  });
  hero.addEventListener('pointerleave', () => {
    tilt.style.setProperty('--rx', '0deg');
    tilt.style.setProperty('--ry', '0deg');
  });

  // Scroll-linked depth for the hero
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
      hero.style.setProperty('--hp', p.toFixed(3));
    });
  };
  if (!calmMotion.matches) addEventListener('scroll', onScroll, { passive: true });

  // Scroll reveal
  const statsEl = main.querySelector('.place-stats');
  const revealIn = el => {
    el.classList.add('is-in');
    if (el.id === 'places' && !statsCounted) {
      statsCounted = true;
      statsEl.querySelectorAll('dt').forEach(dt => countUp(dt, Number(dt.dataset.value)));
    }
  };
  if (!calmMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) { revealIn(entry.target); revealObserver.unobserve(entry.target); }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    main.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  } else {
    main.querySelectorAll('.reveal').forEach(revealIn);
  }
}

function renderHome(t) {
  if (!main.firstElementChild) buildHomeShell();

  main.querySelectorAll('[data-t]').forEach(el => {
    const val = t[el.dataset.t];
    if (typeof val === 'string') el.textContent = val;
  });

  main.querySelectorAll('.store').forEach(el => {
    el.innerHTML = `<a class="button primary store-btn" href="${APP_STORE_URL}" target="_blank" rel="noopener">${icon('download')}<span>${t.download}</span></a>`;
  });

  main.querySelector('.hero-badges').innerHTML = t.heroBadges.map(b => `<li>${icon('check')}<span>${b}</span></li>`).join('');

  main.querySelector('.bento').innerHTML = t.exploreCards.map(([h, p], i) => `
    <li class="bento-card">
      <span class="bento-icon">${icon(EXPLORE_ICONS[i])}</span>
      <h3>${h}</h3>
      <p>${p}</p>
    </li>`).join('');

  const statsDl = main.querySelectorAll('.sweep-stats dt');
  t.sweepStats.forEach((s, i) => { statsDl[i].querySelector('span').textContent = s; });

  main.querySelector('.dup-points').innerHTML = t.dupPoints.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('');
  main.querySelector('.blur-points').innerHTML = t.blurPoints.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('');
  main.querySelector('.dup-lab .seg').setAttribute('aria-label', t.dupTitle);
  main.querySelector('.blur-lab .seg').setAttribute('aria-label', t.blurTitle);

  const STAT_VALUES = [31855, 3803, 7, 0];
  const nf = new Intl.NumberFormat(lang);
  main.querySelector('.place-stats').innerHTML = t.placeStats.map((label, i) =>
    `<div><dt data-value="${STAT_VALUES[i]}">${statsCounted || calmMotion.matches ? nf.format(STAT_VALUES[i]) : nf.format(0)}</dt><dd>${label}</dd></div>`).join('');
  main.querySelector('.credit').innerHTML = linkify(t.placesCredit);
  main.querySelectorAll('.ring-legend button').forEach((btn, i) => {
    btn.querySelector('b').textContent = t.ringLabels[i][0];
    btn.querySelector('small').textContent = t.ringLabels[i][1];
  });

  main.querySelector('.pipeline').innerHTML = t.pipelineSteps.map(([h, s], i) =>
    `<li><span class="node">${icon(PIPE_ICONS[i])}</span><b>${h}</b><small>${s}</small></li>`).join('');
  main.querySelector('.pillars').innerHTML = t.privacyCards.map(([h, p]) => `<div class="pillar"><h3>${h}</h3><p>${p}</p></div>`).join('');

  main.querySelector('.specs').innerHTML = t.specs.map(s => `<li>${s}</li>`).join('');

  deck.localize(t, lang);
  sweep.localize(t, lang);
  dupLab.localize(t, lang);
  blurLab.localize(t, lang);
  places.localize(t, lang);
}

/* ---------- Support & Privacy ---------- */
function renderSupport(t) {
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`${t.name} Feedback`)}`;
  main.innerHTML = `<article class="doc">
    <h1>${t.support}</h1>
    <p class="lead">${t.supportLead}</p>
    <div class="faq">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${linkify(a)}</p></details>`).join('')}</div>
    <section class="contact-card">
      <h2>${t.contact}</h2>
      <p>${t.contactBody}</p>
      <div class="email-box"><span>${EMAIL}</span></div>
      <div class="contact-actions">
        <a class="button primary" href="${mailto}">${icon('mail')}<span>${t.openMail}</span></a>
        <button type="button" class="button quiet copy-email-btn">${icon('copy')}<span>${t.copyEmail}</span></button>
      </div>
    </section>
  </article>`;

  const copyBtn = main.querySelector('.copy-email-btn');
  let timer = null;
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copyBtn.classList.add('copied');
    copyBtn.innerHTML = `${icon('check')}<span>${t.copiedEmail}</span>`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      copyBtn.classList.remove('copied');
      copyBtn.innerHTML = `${icon('copy')}<span>${t.copyEmail}</span>`;
    }, 2200);
  };
}

function renderPrivacy(t) {
  main.innerHTML = `<article class="doc">
    <h1>${t.privacy}</h1>
    <small class="date">${t.updated}</small>
    ${t.policy.map(([h, p]) => (h ? `<h2>${h}</h2><p>${linkify(p)}</p>` : `<p class="lead">${linkify(p)}</p>`)).join('')}
  </article>`;
}

/* ---------- Shared chrome & language switching ---------- */
function render() {
  const t = languages[lang];
  document.documentElement.lang = lang;
  const gap = /^(zh|ja)/.test(lang) ? '' : ' ';
  document.title = page === 'index' ? `${t.name} · ${t.headline}${gap}${t.headlineAccent}` : `${t[page]} · ${t.name}`;
  const desc = document.querySelector('meta[name=description]');
  if (desc) desc.content = page === 'support' ? t.supportLead : t.meta;

  picker.value = lang;
  picker.setAttribute('aria-label', t.language);

  const brand = document.querySelector('#brand');
  brand.href = href('index');
  brand.querySelector('b').textContent = t.name;

  const renderLinks = items => items
    .map(([to, label, key]) => `<a href="${to}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');
  const homeNav = [
    [href('index', '#explore'), t.navExplore, 'explore'],
    [href('index', '#cleanup'), t.navCleanup, 'cleanup'],
    [href('index', '#privacy'), t.navPrivacySection, 'privacy-section'],
    [href('support'), t.support, 'support']
  ];
  const docNav = [[href('index'), t.navOverview, 'index'], [href('support'), t.support, 'support'], [href('privacy'), t.privacy, 'privacy']];

  document.querySelector('header nav').innerHTML = renderLinks(page === 'index' ? homeNav : docNav);
  document.querySelector('footer').innerHTML = `
    <div class="wrap">
      <nav aria-label="Footer">${renderLinks(docNav)}</nav>
      <small>© 2026 NextDawn Technologies</small>
    </div>`;

  ({ index: renderHome, support: renderSupport, privacy: renderPrivacy })[page](t);
}

picker.onchange = () => {
  lang = picker.value;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
  url.searchParams.set('lang', lang);
  url.hash = '';
  history.replaceState(null, '', url);
  render();
};

render();
if (page === 'index' && location.hash) document.querySelector(location.hash)?.scrollIntoView();
