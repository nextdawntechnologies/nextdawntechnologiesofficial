const picker = document.querySelector('#language');
const page = document.body.dataset.page;
const main = document.querySelector('main');
const pages = { index: 'overview', privacy: 'privacy', support: 'support' };
const modes = ['pip', 'rows', 'cols'];
let selectedMode = 'pip';

function matchLanguage(tag) {
  if (!tag) return;
  const locale = new Intl.Locale(tag);
  if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans';
  return Object.hasOwn(translations, locale.language) ? locale.language : undefined;
}

function chooseMode(mode) {
  selectedMode = mode;
  main.querySelector('.finder').className = 'finder ' + mode;
  for (const button of main.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
}

function render(lang) {
  const t = translations[lang];
  picker.value = lang;
  picker.setAttribute('aria-label', t.language);
  document.documentElement.lang = lang;
  document.title = page === 'index' ? 'ND DualCam · ' + t.title + ' ' + t.accent : t[pages[page]] + ' · ND DualCam';
  const link = (target) => target + '.html?lang=' + encodeURIComponent(lang);
  document.querySelector('.brand').href = link('index');
  document.querySelector('footer').innerHTML = Object.entries(pages).map(([target, key]) =>
    '<a href="' + link(target) + '"' + (target === page ? ' aria-current="page"' : '') + '>' + t[key] + '</a>'
  ).join('');
  const section = (key) => '<section><h2>' + t[key] + '</h2><p>' + t[key + 'Body'] + '</p></section>';
  if (page === 'index') {
    main.innerHTML = `<div class="hero"><div><div class="platform">iPhone · iPad</div><h1>${t.title}<span>${t.accent}</span></h1><p>${t.intro}</p></div>
      <div class="stage"><div class="finder"><img class="rear" src="rear.jpg" alt=""><img class="front" src="front.jpg" alt=""><i class="focus"></i></div>
      <div class="modes" role="group" aria-label="${t.framing}">${modes.map(mode => '<button type="button" data-mode="' + mode + '">' + t[mode] + '</button>').join('')}</div></div></div>
      <div class="features">${['exports', 'framing', 'playback'].map(section).join('')}</div>`;
    chooseMode(selectedMode);
  } else {
    const sections = page === 'privacy' ? ['permissions', 'photos'] : ['compatible', 'library'];
    main.innerHTML = `<article><h1>${t[page]}</h1>${sections.map(section).join('')}<h2>${t.contact}</h2><a href="mailto:nextdawntechnologies@gmail.com">nextdawntechnologies@gmail.com</a></article>`;
  }
}

for (const [lang, t] of Object.entries(translations)) picker.add(new Option(t.name, lang));
const requested = new URLSearchParams(location.search).get('lang');
let saved;
try { saved = localStorage.getItem('nddualcam-language'); } catch {}
render([requested, saved].find(lang => Object.hasOwn(translations, lang)) || navigator.languages.map(matchLanguage).find(Boolean) || 'en');
picker.addEventListener('change', () => {
  const lang = picker.value;
  try { localStorage.setItem('nddualcam-language', lang); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  render(lang);
});
main.addEventListener('click', event => {
  const button = event.target.closest('[data-mode]');
  if (button) chooseMode(button.dataset.mode);
});
