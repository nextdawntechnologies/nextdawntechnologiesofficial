const page = document.body.dataset.page;
const picker = document.querySelector('#language');
const main = document.querySelector('main');
const url = new URL(location.href);
const system = navigator.language.toLowerCase();
const defaultLang = system.startsWith('zh') ? (/hant|tw|hk|mo/.test(system) ? 'zh-Hant' : 'zh-Hans') : system.split('-')[0];
let saved;
try { saved = localStorage.getItem('bamboo-language'); } catch {}
let lang = [url.searchParams.get('lang'), saved, defaultLang, 'en'].find(key => Object.hasOwn(languages, key));
let edition = url.searchParams.get('edition') === 'wechat' ? 'wechat' : 'ios';
let captured = false;
for (const [code, data] of Object.entries(languages)) picker.add(new Option(data.native, code));
const href = p => p + '.html?lang=' + lang + '&edition=' + edition;
function demo() {
  const t = languages[lang];
  const table = document.querySelector('.hand');
  table.classList.toggle('captured', captured);
  table.lastElementChild.textContent = captured ? '7 ♥' : '';
  document.querySelector('#flip').textContent = captured ? t.again : t.try;
  document.querySelector('.result').textContent = captured ? t.won : '';
}
function render() {
  const t = languages[lang];
  const pages = {index:t.home, support:t.support, privacy:t.policy, terms:t.terms};
  document.documentElement.lang = lang;
  document.title = t.name + ' · ' + pages[page];
  picker.value = lang;
  picker.setAttribute('aria-label',t.gameLanguage);
  document.querySelector('#brand').href = href('index');
  document.querySelector('#brand b').textContent = t.name;
  document.querySelector('footer').innerHTML = '<b>Next Dawn</b><nav>' + Object.entries(pages).map(([p,title]) => `<a href="${href(p)}">${title}</a>`).join('') + '</nav>';
  if (page === 'index') {
    main.innerHTML = `<section class="hero"><div class="pitch"><h1>${t.headline}</h1><p>${t.intro}</p><button id="flip"></button><span class="result" role="status"></span></div><div class="scene" aria-hidden="true"><img class="panda" src="art/mascot_panda.png" alt=""><div class="hand"><i>7 ♣</i><i>4 ♦</i><i></i></div></div></section><section class="modes"><h2>${t.modes}</h2><div class="columns">${['classic','strategy','daily'].map((k,i)=>`<section><span aria-hidden="true">${['♧','♤','♢'][i]}</span><h3>${t[k]}</h3><p>${t[k+'Blurb']}</p></section>`).join('')}</div><a href="${href('support')}">${t.rules} →</a></section>`;
    demo();
    document.querySelector('#flip').onclick = () => { captured = !captured; demo(); };
  } else if (page === 'support') {
    main.innerHTML = `<article><h1>${t.support}</h1><h2>${t.rules}</h2>${['Classic','Strategy'].map(k=>`<details><summary>${t[k.toLowerCase()]}</summary>${[1,2,3].map(n=>`<p>${t['rule'+k+n]}</p>`).join('')}</details>`).join('')}<h2>${t.contact}</h2><a href="mailto:nextdawntechnologies@gmail.com">nextdawntechnologies@gmail.com</a></article>`;
  } else {
    const doc = t.docs[edition][page];
    main.innerHTML = `<article><h1>${doc.title}</h1><nav class="editions">${['ios','wechat'].map(k=>`<a ${edition===k?'aria-current="page"':''} href="${page}.html?lang=${lang}&edition=${k}">${k==='ios'?'iOS':t.wechat}</a>`).join('')}</nav><small>${doc.updated}</small>${doc.sections.map(s=>(s.h?`<h2>${s.h}</h2>`:'')+s.p.map(p=>`<p>${p}</p>`).join('')).join('')}</article>`;
  }
}
picker.onchange = () => {
  lang = picker.value;
  try { localStorage.setItem('bamboo-language',lang); } catch {}
  url.searchParams.set('lang',lang);
  history.replaceState(null,'',url);
  render();
};
render();
