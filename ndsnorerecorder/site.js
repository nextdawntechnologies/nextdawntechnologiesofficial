// App Store URL. Leave empty to show "Coming soon to the App Store".
const APP_STORE_URL = 'https://apps.apple.com/app/id6844948241';
const EMAIL = 'nextdawntechnologies@gmail.com';
const STORAGE_KEY = 'snorerecorder-language';

const page = document.body.dataset.page;
const main = document.querySelector('main');
const picker = document.querySelector('#language');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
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

for (const [code, data] of Object.entries(languages)) {
  picker.add(new Option(data.native, code));
}

const href = (name, hash = '') => `${name}.html?lang=${lang}${hash}`;
const linkify = text => text
  .replaceAll(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`)
  .replaceAll('reportaproblem.apple.com', '<a href="https://reportaproblem.apple.com" rel="noopener">reportaproblem.apple.com</a>');

const SVG = {
  mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 11a7 7 0 0 1-14 0M12 18v3m-3.5 0h7"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
  play: '<polygon points="7,4.5 19.5,12 7,19.5" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  prev: '<path d="M6 5v14"/><polygon points="18,5.5 8.5,12 18,18.5" fill="currentColor" stroke="none"/>',
  next: '<path d="M18 5v14"/><polygon points="6,5.5 15.5,12 6,18.5" fill="currentColor" stroke="none"/>',
  volOn: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  volOff: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m21 9-6 6m0-6 6 6"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.5 3 8.1 7 9.5 4-1.4 7-5 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  hand: '<path d="M18 11V6a1.5 1.5 0 0 0-3 0v4m0-5a1.5 1.5 0 0 0-3 0v5m0-4a1.5 1.5 0 0 0-3 0v5.5L7.6 10a1.5 1.5 0 0 0-2.3 1.9l3.6 5.6A5 5 0 0 0 13.1 20H15a5 5 0 0 0 5-5v-4a1.5 1.5 0 0 0-2 0Z"/>',
  restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/>',
  cloudOff: '<path d="M3 3l18 18M9.5 6.3A5.5 5.5 0 0 1 18.4 10 3.8 3.8 0 0 1 20 17M6.5 9A4.5 4.5 0 0 0 6.5 18h9.8"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[name]}</svg>`;

function formatDuration(sec, code) {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  if (code === 'zh-Hans') return m > 0 ? (s > 0 ? `${m} 分 ${s} 秒` : `${m} 分钟`) : `${s} 秒`;
  if (code === 'zh-Hant') return m > 0 ? (s > 0 ? `${m} 分 ${s} 秒` : `${m} 分鐘`) : `${s} 秒`;
  if (code === 'ja') return m > 0 ? (s > 0 ? `${m}分 ${s}秒` : `${m}分`) : `${s}秒`;
  if (code === 'ko') return m > 0 ? (s > 0 ? `${m}분 ${s}초` : `${m}분`) : `${s}초`;
  if (code === 'es') return m > 0 ? (s > 0 ? `${m} min ${s} s` : `${m} min`) : `${s} s`;
  if (code === 'ru') return m > 0 ? (s > 0 ? `${m} мин ${s} с` : `${m} мин`) : `${s} с`;
  return m > 0 ? (s > 0 ? `${m}m ${s}s` : `${m}m`) : `${s}s`;
}

/* ---------- Home Page State ---------- */
let nightField = null;
let bedside = null;
let nightLab = null;
let bedsideState = null;
let labState = null;
let revealObserver = null;

// Historical 6 prior nights for the interactive 7-night trend bar chart
const PAST_NIGHTS = [
  { day: '12', ratio: null },   // no comparable data
  { day: '13', ratio: 0 },      // zero events (baseline dot)
  { day: '14', ratio: 0.031 },
  { day: '15', ratio: 0.056 },
  { day: '16', ratio: 0.024 },
  { day: '17', ratio: 0.048 }
];

function buildHomeShell() {
  main.innerHTML = `
  <section class="hero" id="top">
    <canvas class="night-field" aria-hidden="true"></canvas>
    <div class="wrap hero-grid">
      <div class="pitch">
        <h1 data-t="headline"></h1>
        <p class="lead" data-t="intro"></p>
        <div class="actions">
          <span class="store"></span>
          <a class="button hero-secondary" href="#demo"><span data-t="tryDemo"></span>${icon('arrow')}</a>
        </div>
        <ul class="hero-badges"></ul>
      </div>

      <div class="console-shell" aria-label="Interactive bedside recording console">
        <div class="console-card">
          <div class="console-top">
            <span class="status-pill"><i class="dot" aria-hidden="true"></i><span class="status-label"></span></span>
            <button type="button" class="icon-toggle audio-toggle" aria-pressed="false"></button>
          </div>

          <div class="clock-readout">
            <output class="clock-digits" aria-live="off">00:00:00</output>
            <small class="clock-sub" data-t="bedsideStarted"></small>
          </div>

          <div class="console-wave">
            <canvas class="bedside-canvas" aria-hidden="true"></canvas>
          </div>

          <div class="console-meta">
            <span class="detected-pill" aria-live="polite"></span>
          </div>

          <div class="console-controls">
            <div class="pulse-ring-wrap">
              <i class="sonar" aria-hidden="true"></i>
              <i class="sonar delay" aria-hidden="true"></i>
              <button type="button" class="record-orb" aria-pressed="false"></button>
            </div>
            <span class="orb-label"></span>
            <small class="lock-hint" data-t="bedsideLockHint"></small>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="lab-section wrap reveal" id="demo">
    <div class="section-head">
      <h2 data-t="labTitle"></h2>
      <p class="lead" data-t="labBody"></p>
    </div>

    <div class="report-deck">
      <div class="report-top">
        <div class="metric-block">
          <span class="demo-chip" data-t="labDemoTag"></span>
          <div class="metric-pair">
            <div>
              <small data-t="labEstimated"></small>
              <strong class="metric-duration"></strong>
            </div>
            <div>
              <small data-t="labRatio"></small>
              <strong class="metric-ratio"></strong>
            </div>
          </div>
          <p class="metric-sub"><span data-t="labEffective"></span> · <span class="metric-gap" data-t="labGapLabel"></span></p>
        </div>

        <div class="trend-mini">
          <div class="trend-head">
            <b data-t="labTrendTitle"></b>
            <span class="trend-live-pct"></span>
          </div>
          <div class="trend-bars" role="img"></div>
          <small data-t="labTrendCaption"></small>
        </div>
      </div>

      <div class="timeline-stage">
        <div class="timeline-canvas-wrap">
          <canvas class="timeline-canvas"></canvas>
          <span class="scrub-tip" hidden></span>
        </div>
        <div class="timeline-ticks" aria-hidden="true">
          <span>23:15</span><span>01:12</span><span>03:10</span><span>05:07</span><span>07:05</span>
        </div>
        <div class="timeline-legend">
          <span><i class="swatch suspected"></i><em data-t="labLegendSuspected"></em></span>
          <span><i class="swatch other"></i><em data-t="labLegendOther"></em></span>
          <span><i class="swatch gap"></i><em data-t="labLegendGap"></em></span>
          <span class="scrub-hint" data-t="labScrubHint"></span>
        </div>
      </div>

      <div class="inspector-grid">
        <div class="clip-player">
          <div class="player-head">
            <div>
              <small class="clip-index"></small>
              <strong class="clip-time"></strong>
            </div>
            <span class="clip-badge"></span>
          </div>
          <p class="clip-note"></p>
          <div class="clip-wave-wrap">
            <canvas class="clip-canvas"></canvas>
          </div>
          <div class="player-transport">
            <button type="button" class="ctrl prev-clip">${icon('prev')}</button>
            <button type="button" class="ctrl play-clip">${icon('play')}</button>
            <button type="button" class="ctrl next-clip">${icon('next')}</button>
            <button type="button" class="ctrl lab-audio" aria-pressed="false">${icon('volOff')}</button>
          </div>
          <button type="button" class="correct-btn"></button>
          <small class="context-note" data-t="labContextNote"></small>
        </div>

        <div class="clip-list" role="list"></div>
      </div>
    </div>
  </section>

  <section class="craft-section wrap reveal" id="engineering">
    <div class="section-head">
      <h2 data-t="screensTitle"></h2>
      <p class="lead" data-t="screensBody"></p>
    </div>
    <dl class="device-facts"></dl>
  </section>

  <section class="privacy-band reveal" id="privacy-arch">
    <div class="wrap">
      <div class="section-head">
        <h2 data-t="privacyTitle"></h2>
        <p class="lead" data-t="privacyBody"></p>
      </div>

      <div class="sandbox-diagram">
        <div class="sandbox-perimeter">
          <div class="perimeter-head">
            ${icon('lock')}
            <b data-t="pipelinePerimeter"></b>
          </div>
          <ol class="pipeline-steps"></ol>
        </div>
        <div class="outside-barrier">
          ${icon('cloudOff')}
          <span data-t="pipelineOutside"></span>
        </div>
      </div>

      <div class="privacy-pillars"></div>
    </div>
  </section>

  <section class="offer-section wrap reveal" id="pricing">
    <div class="offer-panel">
      <div class="offer-head">
        <h2 data-t="offerTitle"></h2>
        <p data-t="offerBody"></p>
      </div>
      <ol class="offer-steps"></ol>
      <p class="price-note" data-t="priceNote"></p>
      <div class="offer-foot">
        <ul class="facts"></ul>
        <span class="store"></span>
      </div>
    </div>
  </section>`;

  // Start Hero Night Field & Interactive Bedside Console
  const heroEl = main.querySelector('.hero');
  nightField = Acoustics.startNightField(main.querySelector('.night-field'), heroEl);
  bedside = Acoustics.startBedsideConsole({
    canvas: main.querySelector('.bedside-canvas'),
    field: nightField,
    onStateChange: s => { bedsideState = s; updateBedsideUI(); }
  });

  main.querySelector('.record-orb').onclick = () => bedside.toggleRun();
  main.querySelector('.audio-toggle').onclick = () => bedside.toggleAudio();

  // Start Interactive Night Report Lab
  nightLab = Acoustics.startNightLab({
    timelineCanvas: main.querySelector('.timeline-canvas'),
    clipCanvas: main.querySelector('.clip-canvas'),
    onUpdate: s => { labState = s; updateLabUI(); }
  });

  main.querySelector('.prev-clip').onclick = () => nightLab.prev();
  main.querySelector('.next-clip').onclick = () => nightLab.next();
  main.querySelector('.play-clip').onclick = () => nightLab.togglePlay();
  main.querySelector('.lab-audio').onclick = () => nightLab.toggleAudio();
  main.querySelector('.correct-btn').onclick = () => nightLab.toggleExclude();

  // Scroll reveal choreography
  if (!calmMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    main.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  } else {
    main.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
  }
}

function updateBedsideUI() {
  if (!bedsideState) return;
  const t = languages[lang];
  const card = main.querySelector('.console-card');
  if (!card) return;

  card.classList.toggle('is-recording', bedsideState.running);
  card.classList.toggle('is-burst', bedsideState.inSnoreBurst);
  card.querySelector('.status-label').textContent = bedsideState.running ? t.bedsideRecording : t.bedsideIdle;
  card.querySelector('.clock-digits').textContent = bedsideState.clock;

  const orb = card.querySelector('.record-orb');
  orb.setAttribute('aria-pressed', bedsideState.running);
  orb.setAttribute('aria-label', bedsideState.running ? t.bedsideStop : t.bedsideStart);
  orb.innerHTML = bedsideState.running ? icon('stop') : icon('mic');
  card.querySelector('.orb-label').textContent = bedsideState.running ? t.bedsideStop : t.bedsideStart;

  const audioBtn = card.querySelector('.audio-toggle');
  audioBtn.setAttribute('aria-pressed', bedsideState.audioOn);
  audioBtn.setAttribute('aria-label', bedsideState.audioOn ? t.bedsideAudioOn : t.bedsideAudioOff);
  audioBtn.innerHTML = `${icon(bedsideState.audioOn ? 'volOn' : 'volOff')}<span>${bedsideState.audioOn ? t.bedsideAudioOn : t.bedsideAudioOff}</span>`;

  const pill = card.querySelector('.detected-pill');
  pill.textContent = t.bedsideDetected.replace('{n}', bedsideState.detected);
  pill.classList.toggle('has-events', bedsideState.detected > 0);
}

function updateLabUI() {
  if (!labState) return;
  const t = languages[lang];
  const deck = main.querySelector('.report-deck');
  if (!deck) return;

  const pct = (labState.ratio * 100).toFixed(1) + '%';
  deck.querySelector('.metric-duration').textContent = formatDuration(labState.snoreSec, lang);
  deck.querySelector('.metric-ratio').textContent = pct;
  deck.querySelector('.trend-live-pct').textContent = `${t.labTrendToday} · ${pct}`;

  // Hover tooltip
  const tip = deck.querySelector('.scrub-tip');
  if (labState.hoverTime !== null) {
    tip.hidden = false;
    tip.textContent = labState.hoverTime;
    tip.style.left = `${Math.max(8, Math.min(92, labState.hoverU * 100))}%`;
  } else {
    tip.hidden = true;
  }

  // Update 7-night trend bars
  const maxRatio = Math.max(0.065, labState.ratio * 1.15);
  const allDays = [...PAST_NIGHTS, { day: t.labTrendToday, ratio: labState.ratio, isToday: true }];
  deck.querySelector('.trend-bars').innerHTML = allDays.map(d => {
    if (d.ratio === null) {
      return `<div class="t-col"><div class="t-slot"></div><small>${d.day}</small></div>`;
    }
    if (d.ratio === 0) {
      return `<div class="t-col${d.isToday ? ' today' : ''}"><div class="t-slot"><i class="t-zero"></i></div><small>${d.day}</small></div>`;
    }
    const hPct = Math.max(8, Math.round((d.ratio / maxRatio) * 100));
    return `<div class="t-col${d.isToday ? ' today' : ''}"><div class="t-slot"><i class="t-bar" style="height:${hPct}%"></i></div><small>${d.day}</small></div>`;
  }).join('');

  // Active clip player details
  const ep = labState.episodes[labState.selectedId];
  const meta = t.labClipsMeta[labState.selectedId];
  deck.querySelector('.clip-index').textContent = t.labClipOf
    .replace('{i}', labState.selectedId + 1)
    .replace('{n}', labState.episodes.length);
  deck.querySelector('.clip-time').textContent = meta.time;
  deck.querySelector('.clip-note').textContent = `${meta.note} · ${formatDuration(ep.weightSec, lang)}`;

  const badge = deck.querySelector('.clip-badge');
  badge.textContent = ep.excluded ? t.labOther : t.labSuspected;
  badge.className = `clip-badge ${ep.excluded ? 'excluded' : 'suspected'}`;

  const playBtn = deck.querySelector('.play-clip');
  playBtn.innerHTML = icon(labState.playing ? 'pause' : 'play');
  playBtn.setAttribute('aria-label', labState.playing ? t.labPause : t.labPlay);

  const prevBtn = deck.querySelector('.prev-clip');
  const nextBtn = deck.querySelector('.next-clip');
  prevBtn.disabled = labState.selectedId === 0;
  nextBtn.disabled = labState.selectedId === labState.episodes.length - 1;
  prevBtn.setAttribute('aria-label', t.labPrev);
  nextBtn.setAttribute('aria-label', t.labNext);

  const labAudio = deck.querySelector('.lab-audio');
  labAudio.innerHTML = icon(labState.audioOn ? 'volOn' : 'volOff');
  labAudio.setAttribute('aria-pressed', labState.audioOn);
  labAudio.setAttribute('aria-label', labState.audioOn ? t.bedsideAudioOn : t.bedsideAudioOff);
  labAudio.title = t.labSoundHint;

  const correctBtn = deck.querySelector('.correct-btn');
  correctBtn.innerHTML = `${icon(ep.excluded ? 'restore' : 'hand')}<span>${ep.excluded ? t.labRestore : t.labMarkOther}</span>`;
  correctBtn.classList.toggle('is-excluded', ep.excluded);

  // Clip list rows
  const list = deck.querySelector('.clip-list');
  list.innerHTML = labState.episodes.map((item, idx) => {
    const m = t.labClipsMeta[idx];
    const active = idx === labState.selectedId;
    return `<button type="button" class="clip-row${active ? ' active' : ''}${item.excluded ? ' excluded' : ''}" data-clip="${idx}">
      <span class="clip-dot" aria-hidden="true"></span>
      <span class="clip-row-main">
        <b>${m.time}</b>
        <small>${m.note}</small>
      </span>
      <span class="clip-row-dur">${formatDuration(item.weightSec, lang)}</span>
    </button>`;
  }).join('');
  list.querySelectorAll('.clip-row').forEach(btn => {
    btn.onclick = () => nightLab.select(Number(btn.dataset.clip));
  });
}

function renderHome(t) {
  if (!main.firstElementChild) buildHomeShell();

  main.querySelectorAll('[data-t]').forEach(el => {
    const val = t[el.dataset.t];
    if (typeof val === 'string') el.textContent = val;
  });

  main.querySelectorAll('.store').forEach(el => {
    el.innerHTML = APP_STORE_URL
      ? `<a class="button store-btn" href="${APP_STORE_URL}" target="_blank" rel="noopener">${icon('download')}<span>${t.download}</span></a>`
      : `<span class="coming-pill">${t.soon}</span>`;
  });

  main.querySelector('.hero-badges').innerHTML = t.heroBadges
    .map(b => `<li>${icon('check')}<span>${b}</span></li>`).join('');

  main.querySelector('.device-facts').innerHTML = t.deviceFacts
    .map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('');

  main.querySelector('.pipeline-steps').innerHTML = t.pipelineSteps
    .map(([title, sub], i) => `<li><span class="step-node">${i + 1}</span><b>${title}</b><small>${sub}</small></li>`).join('');

  main.querySelector('.privacy-pillars').innerHTML = t.privacyCards
    .map(([h, p]) => `<div class="pillar"><h3>${h}</h3><p>${p}</p></div>`).join('');

  main.querySelector('.offer-steps').innerHTML = t.steps
    .map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('');

  main.querySelector('.facts').innerHTML = t.facts
    .map(f => `<li>${icon('check')}<span>${f}</span></li>`).join('');

  updateBedsideUI();
  updateLabUI();
}

/* ---------- Support & Privacy Pages ---------- */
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
    ${t.policy.map(([h, p]) => h ? `<h2>${h}</h2><p>${linkify(p)}</p>` : `<p class="lead">${p}</p>`).join('')}
  </article>`;
}

/* ---------- Global Page Render & Language Switching ---------- */
function render() {
  const t = languages[lang];
  document.documentElement.lang = lang;
  document.title = page === 'index' ? `${t.name} · ${t.headline}` : `${t[page]} · ${t.name}`;
  const desc = document.querySelector('meta[name=description]');
  if (desc) desc.content = page === 'support' ? t.supportLead : t.meta;

  picker.value = lang;
  picker.setAttribute('aria-label', t.language);

  const brand = document.querySelector('#brand');
  brand.href = href('index');
  brand.querySelector('b').textContent = t.name;

  const navItems = [
    [href('index', '#demo'), t.navDemo, 'demo'],
    [href('index', '#privacy-arch'), t.navPrivacySection, 'arch'],
    [href('support'), t.support, 'support'],
    [href('privacy'), t.privacy, 'privacy']
  ];
  const renderLinks = items => items
    .map(([to, label, key]) => `<a href="${to}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');

  document.querySelector('header nav').innerHTML = renderLinks(
    page === 'index' ? navItems.slice(0, 3) : [[href('index'), t.navOverview, 'index'], navItems[2], navItems[3]]
  );
  document.querySelector('footer').innerHTML = `
    <div class="wrap">
      <nav>${renderLinks([[href('index'), t.navOverview, 'index'], navItems[2], navItems[3]])}</nav>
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
if (page === 'index' && location.hash) {
  document.querySelector(location.hash)?.scrollIntoView();
}
