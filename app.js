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
  const ready = Boolean(g.url);
  const el = document.createElement(ready ? 'a' : 'button');
  el.className = 'tile c-' + g.color + (ready ? '' : ' soon');
  el.style.setProperty('--i', String(i)); // CSSOM 은 CSP 'unsafe-inline' 없이도 됨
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

  el.append(icon, name, desc);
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
