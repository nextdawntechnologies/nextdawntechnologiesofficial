const picker = document.querySelector('#language');
const page = document.body.dataset.page;
const main = document.querySelector('main');
const pages = { index: 'overview', privacy: 'privacy', support: 'support' };
const modes = ['pip', 'rows', 'cols'];
let selectedMode = 'pip';
let reviewCamera = 'rear';
const previewLabels = {
  en: 'Play app preview', 'zh-Hans': '播放 App 操作演示', 'zh-Hant': '播放 App 操作示範',
  de: 'App-Vorschau abspielen', es: 'Reproducir la vista previa', fr: 'Lire la démo',
  ja: 'アプリのプレビューを再生', ko: '앱 미리보기 재생', ru: 'Посмотреть демонстрацию'
};
const studioLabels = {
  en: ['Try the layouts', 'Rear camera', 'Front camera'],
  'zh-Hans': ['体验双摄构图', '后置镜头', '前置镜头'],
  'zh-Hant': ['體驗雙鏡頭構圖', '後置鏡頭', '前置鏡頭'],
  ja: ['構図を試す', '背面カメラ', '前面カメラ'],
  ko: ['구도 체험하기', '후면 카메라', '전면 카메라'],
  fr: ['Essayer les cadrages', 'Caméra arrière', 'Caméra avant'],
  de: ['Bildaufteilung testen', 'Rückkamera', 'Frontkamera'],
  es: ['Probar los encuadres', 'Cámara trasera', 'Cámara frontal'],
  ru: ['Попробовать компоновки', 'Задняя камера', 'Передняя камера']
};

function updateReview() {
  const image = main.querySelector('.monitor img');
  image.src = reviewCamera + '.jpg';
  image.alt = studioLabels[picker.value][reviewCamera === 'rear' ? 1 : 2];
  for (const button of main.querySelectorAll('[data-camera]')) {
    button.setAttribute('aria-pressed', String(button.dataset.camera === reviewCamera));
  }
}

function matchLanguage(tag) {
  if (!tag) return;
  const locale = new Intl.Locale(tag);
  if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans';
  return Object.hasOwn(translations, locale.language) ? locale.language : undefined;
}

function chooseMode(mode) {
  selectedMode = mode;
  main.querySelector('.finder').setAttribute('aria-label', translations[picker.value][mode]);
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
    const labels = studioLabels[lang];
    const modeButtons = modes.map(mode =>
      `<button type="button" data-mode="${mode}"><i class="layout-icon ${mode}" aria-hidden="true"></i>${t[mode]}</button>`
    ).join('');
    main.innerHTML = `<section class="premiere">
      <div class="premiere-inner">
        <div class="pitch"><p class="platform">ND DualCam&nbsp; / &nbsp;iPhone + iPad</p>
          <h1>${t.title}<em>${t.accent}</em></h1><p class="intro">${t.intro}</p>
          <a class="demo-link" href="#studio">${labels[0]} <span aria-hidden="true">↓</span></a>
        </div>
        <div class="devices"><img class="handset secondary" src="media/phone-columns.jpg" alt=""><div class="handset primary"><video playsinline muted preload="none" poster="media/phone-pip.jpg" aria-label="${previewLabels[lang]}"><source src="media/preview.mp4" type="video/mp4"></video><button class="play-preview" type="button" aria-label="${previewLabels[lang]}"><span aria-hidden="true">▶</span></button></div></div>
      </div>
    </section>
    <section class="studio" id="studio">
      <div class="section-copy"><h2>${t.framing}</h2><p>${t.framingBody}</p></div>
      <div class="console"><div class="finder" role="img" aria-label="${t[selectedMode]}"><img class="rear" src="rear.jpg" alt=""><img class="front" src="front.jpg" alt=""><i class="focus"></i></div>
      <div class="modes" role="group" aria-label="${t.framing}">${modeButtons}</div></div>
    </section>
    <section class="cut-room"><div class="cut-inner">
      <div class="section-copy"><h2>${t.exports}</h2><p>${t.exportsBody}</p></div>
      <div class="stills">${['rear','front'].map((camera,i) => `<figure><img loading="lazy" src="${camera}.jpg" alt=""><figcaption><i></i>${labels[i+1]}</figcaption></figure>`).join('')}</div>
      </div></section>
    <section class="review"><div class="section-copy"><h2>${t.playback}</h2><p>${t.playbackBody}</p></div>
      <div class="review-deck"><div class="monitor"><img src="rear.jpg" alt=""></div><div class="sources" role="group" aria-label="${t.playback}">${['rear','front'].map((camera,i) => `<button type="button" data-camera="${camera}" aria-pressed="${camera===reviewCamera}">${labels[i+1]}</button>`).join('')}</div></div>
    </section>`;
    updateReview();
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
  const play = event.target.closest('.play-preview');
  if (play) {
    const video = play.previousElementSibling;
    video.controls = true;
    video.focus();
    play.hidden = true;
    video.play().catch(() => { play.hidden = false; });
  }
  const button = event.target.closest('[data-mode]');
  if (button) chooseMode(button.dataset.mode);
  const camera = event.target.closest('[data-camera]');
  if (camera) {
    reviewCamera = camera.dataset.camera;
    updateReview();
  }
});
