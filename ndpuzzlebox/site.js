// App Store 地址。留空时，首页的下载按钮会换成「即将上架」。
const APP_STORE_URL = 'https://apps.apple.com/app/id6845346863';

const GROUPS = {
  logic: ['minesweeper', 'nonogram', 'starbattle', 'onestroke', 'numberlink', 'slitherlink', 'bridges', 'tents', 'boxpush', 'pipes'],
  numbers: ['sudoku', 'merge', 'slide', 'schulte', 'killersudoku', 'kakuro', 'make24'],
  tiles: ['solitaire', 'memory', 'mahjong', 'tilematch'],
  blocks: ['blockfit', 'blockfall', 'watersort']
};
const EMAIL = 'nextdawntechnologies@gmail.com';
const page = document.body.dataset.page;
const main = document.querySelector('main');
const picker = document.querySelector('#language');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const url = new URL(location.href);

function match(tag) {
  if (!tag) return;
  if (Object.hasOwn(languages, tag)) return tag;
  if (/^zh(-|$)/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
  return Object.keys(languages).find(code => code === tag.toLowerCase().split('-')[0]);
}
let saved;
try { saved = localStorage.getItem('puzzlebox-language'); } catch {}
let lang = [url.searchParams.get('lang'), saved, ...navigator.languages].map(match).find(Boolean) || 'en';
for (const [code, data] of Object.entries(languages)) picker.add(new Option(data.native, code));

const href = (name, hash = '') => `${name}.html?lang=${lang}${hash}`;
const ids = Object.keys(languages.en.games);
const cover = (id, size = '') => `<img src="art/${id}.webp" alt="" width="440" height="344" loading="lazy" decoding="async"${size}>`;
// 邮箱和网址变成链接
const link = text => text
  .replace(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`)
  .replace('reportaproblem.apple.com', '<a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>');
const ICONS = {
  undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  restart: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  star: '<path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- 首页 ---------- */
let water, filter = 'all', picked = null, waterState = null;

function shell() {
  main.innerHTML = `
  <section class="hero">
    <canvas class="scene" aria-hidden="true"></canvas>
    <div class="pitch">
      <h1 data-t="headline"></h1>
      <p class="lead" data-t="intro"></p>
      <div class="actions"><a class="button${APP_STORE_URL ? ' quiet' : ''}" href="#try" data-t="tryIt"></a><span class="store"></span></div>
    </div>
    <div class="box">
      <div class="stage" tabindex="0" role="application"></div>
      <div class="caption" aria-live="polite"></div>
    </div>
  </section>

  <section class="water" id="try">
    <div class="waves" aria-hidden="true"><i></i><i></i></div>
    <div class="wrap">
      <div class="water-text"><h2 data-t="waterTitle"></h2><p data-t="waterBody"></p></div>
      <div class="lab">
        <div class="tubes"><canvas aria-hidden="true"></canvas><div class="pad"></div></div>
        <div class="stars" role="status"><span>${icon('star').repeat(3)}</span><b></b></div>
        <div class="tools">
          <button type="button" data-act="undo">${icon('undo')}<span data-t="undo"></span></button>
          <button type="button" data-act="restart">${icon('restart')}<span data-t="restart"></span></button>
          <button type="button" class="next" data-act="next" data-t="next"></button>
        </div>
      </div>
      <p class="more" data-t="waterMore"></p>
    </div>
  </section>

  <section class="library wrap" id="games">
    <h2 data-t="gamesTitle"></h2><p class="sub" data-t="gamesBody"></p>
    <div class="filters" role="group"></div>
    <div class="grid"></div>
  </section>

  <section class="devices">
    <div class="wrap">
      <div class="device-text"><h2 data-t="deviceTitle"></h2><p data-t="deviceBody"></p><dl></dl></div>
      <div class="frames"><div class="pad-frame"><picture></picture></div><div class="phone-frame"><picture></picture></div></div>
    </div>
  </section>

  <section class="offer wrap">
    <div class="panel">
      <div class="fan" aria-hidden="true">${['sudoku', 'minesweeper', 'blockfit'].map(id => `<span>${cover(id)}</span>`).join('')}</div>
      <div class="offer-text"><h2 data-t="offerTitle"></h2><p data-t="offerBody"></p></div>
      <ol></ol>
      <p class="note" data-t="priceNote"></p>
      <ul class="facts"></ul>
      <span class="store"></span>
    </div>
  </section>

  <dialog class="sheet"><button type="button" class="shut">${icon('close')}</button><div class="sheet-body"></div></dialog>`;

  const hero = main.querySelector('.hero'), stage = main.querySelector('.stage');
  const live = startBox({ stage, canvas: hero.querySelector('.scene'), ids, onPick: id => { picked = id; caption(); }, onLost: stillBox });
  if (!live) stillBox();

  const lab = main.querySelector('.lab');
  water = startWater({
    root: main.querySelector('.tubes'), canvas: main.querySelector('.tubes canvas'), pad: main.querySelector('.pad'),
    onChange: state => { waterState = state; tubesText(); },
    onSolve: () => {}
  });
  lab.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => water[b.dataset.act](); });

  const grid = main.querySelector('.grid');
  grid.innerHTML = ids.map(id => `<button type="button" class="card" data-id="${id}" style="view-transition-name:card-${id}">${cover(id)}<b></b></button>`).join('');
  grid.onclick = event => { const card = event.target.closest('.card'); if (card) openGame(card.dataset.id); };
  if (matchMedia('(hover: hover)').matches) {
    grid.addEventListener('pointermove', event => {
      const card = event.target.closest('.card'); if (!card || calmMotion.matches) return;
      const r = card.getBoundingClientRect(), x = (event.clientX - r.left) / r.width, y = (event.clientY - r.top) / r.height;
      card.style.setProperty('--rx', `${(.5 - y) * 16}deg`); card.style.setProperty('--ry', `${(x - .5) * 18}deg`);
      card.style.setProperty('--gx', `${x * 100}%`); card.style.setProperty('--gy', `${y * 100}%`);
    });
    grid.addEventListener('pointerout', event => {
      const card = event.target.closest('.card');
      if (card && !card.contains(event.relatedTarget)) ['--rx', '--ry'].forEach(v => card.style.removeProperty(v));
    });
  }
  main.querySelector('.filters').onclick = event => {
    const b = event.target.closest('button'); if (!b) return;
    const apply = () => { filter = b.dataset.filter; showFilter(); };
    if (!document.startViewTransition || calmMotion.matches) { apply(); return; }
    // 连续点筛选时，浏览器会取消上一次转场并让 ready 拒绝，属于正常情况
    document.startViewTransition(apply).ready.catch(error => { if (error.name !== 'AbortError') throw error; });
  };
  const sheet = main.querySelector('.sheet');
  sheet.querySelector('.shut').onclick = () => sheet.close();
  sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
}
// 浏览器不支持 WebGL2 或显卡中断时，用静态图代替
function stillBox() {
  const stage = main.querySelector('.stage');
  stage.removeAttribute('tabindex'); stage.setAttribute('role', 'img');
  stage.innerHTML = '<img src="art/box.webp" alt="">';
}
function showFilter() {
  main.querySelectorAll('.filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === filter));
  main.querySelectorAll('.card').forEach(c => { c.hidden = filter !== 'all' && !GROUPS[filter].includes(c.dataset.id); });
}
function caption() {
  const t = languages[lang], el = main.querySelector('.caption');
  if (!picked) { el.innerHTML = `<p>${t.boxHint}</p>`; return; }
  el.innerHTML = `<button type="button">${t.games[picked][0]}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>`;
  el.firstChild.onclick = () => openGame(picked);
}
function tubesText() {
  if (!waterState) return;
  const t = languages[lang], { canUndo, solved, selected, tubes } = waterState;
  main.querySelectorAll('.pad button').forEach((b, i) => {
    b.setAttribute('aria-label', `${t.tube.replace('{n}', i + 1)}, ${tubes[i].length}/4`);
    b.setAttribute('aria-pressed', selected === i);
  });
  const lab = main.querySelector('.lab');
  lab.classList.toggle('solved', solved);
  lab.querySelector('[data-act=undo]').disabled = !canUndo;
  lab.querySelector('.stars b').textContent = solved ? t.solved : '';
}
function openGame(id) {
  const t = languages[lang], [name, title, body] = t.games[id], sheet = main.querySelector('.sheet');
  const group = Object.keys(GROUPS).find(g => GROUPS[g].includes(id));
  sheet.querySelector('.shut').setAttribute('aria-label', t.close);
  sheet.setAttribute('aria-label', name);
  sheet.querySelector('.sheet-body').innerHTML = `${cover(id)}<div><small>${t.filters[group]}</small><h2>${name}</h2><h3>${title}</h3><p>${body}</p></div>`;
  if (!sheet.open) sheet.showModal();
}
function shot(kind, alt) {
  const name = `art/${kind}-${lang}`;
  return `<source srcset="${name}-dark.webp" media="(prefers-color-scheme: dark)"><img src="${name}-light.webp" alt="${alt}" loading="lazy" decoding="async" ${kind === 'pad' ? 'width="1100" height="1400"' : 'width="620" height="1348"'}>`;
}
function home(t) {
  if (!main.firstElementChild) shell();
  main.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
  main.querySelector('.stage').setAttribute('aria-label', t.boxLabel);
  main.querySelectorAll('.store').forEach(el => { el.innerHTML = APP_STORE_URL ? `<a class="button" href="${APP_STORE_URL}">${t.download}</a>` : `<em>${t.soon}</em>`; });
  main.querySelector('.filters').innerHTML = Object.entries(t.filters).map(([key, label]) => `<button type="button" data-filter="${key}">${label}</button>`).join('');
  main.querySelectorAll('.card').forEach(c => { c.querySelector('b').textContent = t.games[c.dataset.id][0]; });
  main.querySelector('.devices dl').innerHTML = t.deviceFacts.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('');
  main.querySelector('.pad-frame picture').innerHTML = shot('pad', t.padAlt);
  main.querySelector('.phone-frame picture').innerHTML = shot('phone', t.phoneAlt);
  main.querySelector('.offer ol').innerHTML = t.steps.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('');
  main.querySelector('.facts').innerHTML = t.facts.map(f => `<li>${f}</li>`).join('');
  showFilter(); caption(); tubesText();
}

/* ---------- 支持与隐私 ---------- */
function support(t) {
  main.innerHTML = `<article><h1>${t.support}</h1><p class="lead">${t.supportLead}</p>
    <div class="faq">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${link(a)}</p></details>`).join('')}</div>
    <section class="contact"><h2>${t.contact}</h2><p>${t.contactBody}</p><a class="button" href="mailto:${EMAIL}?subject=${encodeURIComponent('ND PuzzleBox')}">${EMAIL}</a></section></article>`;
}
function privacy(t) {
  main.innerHTML = `<article><h1>${t.privacy}</h1><small class="date">${t.updated}</small>${t.policy.map(([h, p]) => h ? `<h2>${h}</h2><p>${link(p)}</p>` : `<p class="lead">${p}</p>`).join('')}</article>`;
}

function render() {
  const t = languages[lang];
  document.documentElement.lang = lang;
  document.title = page === 'index' ? `${t.name} · ${t.headline}` : `${t[page]} · ${t.name}`;
  document.querySelector('meta[name=description]').content = page === 'support' ? t.supportLead : t.meta;
  picker.value = lang; picker.setAttribute('aria-label', t.language);
  const brand = document.querySelector('#brand');
  brand.href = href('index'); brand.querySelector('b').textContent = t.name;
  const links = [[href('index', '#games'), t.navGames], [href('support'), t.support, 'support'], [href('privacy'), t.privacy, 'privacy']]
    .map(([to, label, key]) => `<a href="${to}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`);
  document.querySelector('header nav').innerHTML = links.slice(0, 2).join('');
  document.querySelector('footer').innerHTML = `<div class="wrap"><nav>${links.join('')}</nav><small>© 2026 NextDawn Technologies</small></div>`;
  ({ index: home, support, privacy })[page](t);
}
picker.onchange = () => {
  lang = picker.value;
  try { localStorage.setItem('puzzlebox-language', lang); } catch {}
  url.searchParams.set('lang', lang); url.hash = '';
  history.replaceState(null, '', url);
  render();
};
render();
if (page === 'index' && location.hash) document.querySelector(location.hash)?.scrollIntoView();
