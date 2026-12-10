// 아빠표 게임 포털: 게임 목록을 그리고, 누르면 게임으로 이동
import { GAMES } from './games.js';

const list = document.getElementById('games');
const note = document.getElementById('note');
let noteTimer = 0;

function showNote(text) {
  note.textContent = text;
  note.classList.add('on');
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => note.classList.remove('on'), 2200);
}

GAMES.forEach((g, i) => {
  const li = document.createElement('li');
  li.style.setProperty('--i', String(i)); // CSSOM 은 CSP 'unsafe-inline' 없이도 됨
  const ready = Boolean(g.url);
  const el = document.createElement(ready ? 'a' : 'button');
  el.className = 'tile c-' + g.color + (ready ? '' : ' soon');
  if (ready) {
    el.href = g.url;
    el.rel = 'noopener';
  } else {
    el.type = 'button';
    el.setAttribute('aria-disabled', 'true');
    el.addEventListener('click', () => showNote(`${g.name}은(는) 만드는 중이에요. 조금만 기다려 주세요!`));
  }

  const icon = document.createElement('img');
  icon.className = 'icon';
  icon.src = '/icons/' + g.id + '.svg';
  icon.alt = '';
  icon.width = 120;
  icon.height = 120;
  icon.decoding = 'async';

  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = g.name;

  const desc = document.createElement('span');
  desc.className = 'desc';
  desc.textContent = g.desc;

  const glare = document.createElement('span');
  glare.className = 'glare';

  el.append(icon, name, desc, glare);
  if (!ready) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = '준비 중';
    el.append(badge);
  }
  if (g.tag) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = g.tag;
    el.append(tag);
  }
  li.append(el);
  list.append(li);
});

// 누른 느낌: 살짝 눌렸다가 넘어감
list.addEventListener('pointerdown', (e) => {
  const t = e.target.closest('.tile');
  if (t) t.classList.add('press');
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((type) =>
  list.addEventListener(type, () => list.querySelectorAll('.press').forEach((t) => t.classList.remove('press')), true)
);

// 게임에서 뒤로가기로 돌아왔을 때(bfcache) 눌림 표시 지우기
window.addEventListener('pageshow', () => list.querySelectorAll('.press').forEach((t) => t.classList.remove('press')));

// ── 기울기 + 반짝임 (Tilted Card / Glare) ──
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX_TILT = 14; // 도

function tiltTo(tile, e) {
  const r = tile.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  tile.style.setProperty('--ry', ((x - 0.5) * 2 * MAX_TILT).toFixed(2) + 'deg');
  tile.style.setProperty('--rx', ((0.5 - y) * 2 * MAX_TILT).toFixed(2) + 'deg');
  tile.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
  tile.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  tile.style.setProperty('--go', '1');
}
function untilt(tile) {
  tile.classList.remove('tilting');
  tile.style.setProperty('--rx', '0deg');
  tile.style.setProperty('--ry', '0deg');
  tile.style.setProperty('--go', '0');
}

if (!reduceMotion) {
  let pending = null;
  let frame = 0;
  list.addEventListener('pointermove', (e) => {
    const t = e.target.closest('.tile');
    if (!t) return;
    // 마우스는 올리기만 해도, 손가락은 누른 채 움직일 때
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    pending = { t, e };
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (!pending) return;
      pending.t.classList.add('tilting');
      tiltTo(pending.t, pending.e);
      pending = null;
    });
  });
  list.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.tile');
    if (t) { t.classList.add('tilting'); tiltTo(t, e); }
  });
  const reset = (e) => {
    const t = e.target.closest && e.target.closest('.tile');
    if (t && (e.type !== 'pointerup' || e.pointerType !== 'mouse')) untilt(t);
  };
  ['pointerleave', 'pointerout', 'pointercancel', 'pointerup'].forEach((type) =>
    list.addEventListener(type, (e) => {
      if (type === 'pointerout' && e.relatedTarget && e.target.closest('.tile')?.contains(e.relatedTarget)) return;
      reset(e);
    })
  );
  window.addEventListener('pageshow', () => list.querySelectorAll('.tile').forEach(untilt));

  // 아무도 안 만질 때 가끔 한 장씩 반짝 (TV 미러링 화면용)
  let lastTouch = 0;
  list.addEventListener('pointerdown', () => { lastTouch = performance.now(); });
  list.addEventListener('pointermove', () => { lastTouch = performance.now(); });
  setInterval(() => {
    if (document.hidden || performance.now() - lastTouch < 4000) return;
    const ready = list.querySelectorAll('.tile:not(.soon)');
    if (!ready.length) return;
    const t = ready[Math.floor(Math.random() * ready.length)];
    t.classList.remove('shine');
    void t.offsetWidth;
    t.classList.add('shine');
    setTimeout(() => t.classList.remove('shine'), 1200);
  }, 2600);
}
