const sections = [...document.querySelectorAll('.locale')];
const supported = sections.map(section => section.lang);
function resolveLanguage(tag) {
  if (!tag) return;
  if (supported.includes(tag)) return tag;
  if (/^zh(?:-|$)/i.test(tag)) return /Hant|TW|HK|MO/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
  return supported.find(lang => lang === tag.split('-')[0]);
}
const requested = new URL(location.href).searchParams.get('lang');
const language = [requested, ...navigator.languages].map(resolveLanguage).find(Boolean) || 'en';
for (const section of sections) {
  section.hidden = section.lang !== language;
  section.querySelector('select').addEventListener('change', event => {
    const url = new URL(location.href);
    url.searchParams.set('lang', event.target.value);
    location.assign(url);
  });
}
document.documentElement.lang = language;
document.title = document.querySelector('.locale:not([hidden]) h1').textContent + ' — ND ZenTap';
const player = document.querySelector('audio');
for (const button of document.querySelectorAll('.locale:not([hidden]) [data-sound]')) {
  button.addEventListener('click', () => {
    if (button.classList.contains('resonator')) {
      button.classList.remove('struck');
      void button.offsetWidth;
      button.classList.add('struck');
    }
    const source = button.dataset.sound + '.wav';
    if (player.getAttribute('src') !== source) player.src = source;
    player.currentTime = 0;
    player.play().catch(error => {
      if (error.name === 'AbortError') return;
      button.after(player);
      player.controls = true;
    });
  });
}
