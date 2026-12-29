'use strict';

const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
const sections = links.map(link => document.querySelector(link.hash));

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

function updateNav() {
  const top = document.querySelector('header').offsetHeight + 12;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= top) active = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = links.length - 1;
  links.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
updateNav();

const film = document.querySelector('#film');
const player = film.parentElement;
const qr = document.querySelector('#qr');
document.querySelectorAll('[data-qr]').forEach(link => {
  link.addEventListener('click', event => {
    if (!qr.showModal) return;
    event.preventDefault();
    film.pause();
    qr.showModal();
  });
});
qr.addEventListener('click', event => {
  if (event.target !== qr) return;
  const bounds = qr.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom) qr.close();
});

const chapters = Array.from(document.querySelectorAll('[data-time]'));
const tip = document.querySelector('#play-tip');
const vertical = matchMedia(film.querySelector('source').media).matches;
if (vertical) {
  player.classList.add('vertical');
  film.poster = './intro/preview-mobile.jpg';
}
// 本地双击打开时浏览器会阻止跨文件读取字幕，画面内另有逐步操作说明。
if (location.protocol !== 'file:') {
  const captions = document.createElement('track');
  Object.assign(captions, { kind: 'captions', label: '中文', srclang: 'zh', src: './intro/guide.vtt' });
  film.append(captions);
}
film.addEventListener('loadedmetadata', () => {
  player.classList.toggle('vertical', film.videoHeight > film.videoWidth);
});
film.addEventListener('timeupdate', () => {
  const time = film.currentTime;
  chapters.forEach((button, i) => {
    const next = chapters[i + 1];
    if (time >= Number(button.dataset.time) - .02 && (!next || time < Number(next.dataset.time) - .02)) {
      button.setAttribute('aria-current', 'step');
    } else {
      button.removeAttribute('aria-current');
    }
  });
});
film.addEventListener('playing', () => { tip.hidden = true; });
film.addEventListener('error', () => { tip.hidden = false; });

function playFrom(seconds) {
  film.currentTime = seconds;
  film.play().catch(error => {
    if (error.name !== 'AbortError') tip.hidden = false;
  });
  const rect = player.getBoundingClientRect();
  if (rect.top < document.querySelector('header').offsetHeight || rect.bottom > innerHeight) {
    player.scrollIntoView({ block: 'center' });
  }
}
document.querySelector('#watch').addEventListener('click', event => {
  event.preventDefault();
  playFrom(0);
});
chapters.forEach(button => {
  button.addEventListener('click', () => playFrom(Number(button.dataset.time)));
});
