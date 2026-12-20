// 무브잼 포털: 게임 목록을 그리고, 누르면 게임으로 이동
import { GAMES, SECTIONS } from './games.js';
import { HandPicker } from './hand.js';
import { setupSecret } from './secret.js';
import { inPlayApp } from './play-app.js';
import { initStore, isUnlocked } from './store.js';
import { openShop } from './shop.js';
import { hideAds, showAds } from './ads.js';
import { openLaunch, closeLaunch, isLaunchOpen } from './launch.js';
import { sayName, tick } from './sound.js';

const list = document.getElementById('games');
let hand = null;

// 게임으로 이동 (별가루를 잠깐 보여 준 뒤). 손 고르기 카메라는 먼저 끔
// 포털 주소 안(/play/)에서 열리는지 먼저 확인하고, 안 되면 게임 주소로 바로 감 (게임이 안 열리는 일이 없게)
// 유료 게임은 게임 주소로 바로 가면 막혀 있으므로 빼 둠
const SITE_OF = new Map(GAMES.filter((g) => g.site && !g.paid).map((g) => [new URL(g.url, location.href).href, g.site]));
async function playable(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    const r = await fetch(url, { method: 'GET', cache: 'no-store', signal: ctl.signal });
    const ok = r.ok && (r.headers.get('content-type') || '').includes('text/html');
    try { await r.body?.cancel(); } catch { /* noop */ }
    return ok;
  } catch { return false; } finally { clearTimeout(timer); }
}
function goTo(url) {
  hand?.stop();
  const abs = new URL(url, location.href).href;
  const site = SITE_OF.get(abs);
  const wait = new Promise((r) => setTimeout(r, 320));
  Promise.all([site ? playable(abs) : true, wait]).then(([ok]) => {
    window.location.href = ok ? abs : site;
  });
}
const note = document.getElementById('note');
let noteTimer = 0;

function showNote(text) {
  note.textContent = text;
  note.classList.add('on');
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => note.classList.remove('on'), 2200);
}

// 줄(섹션)마다 제목 + 카드 목록. 게임이 하나도 없는 줄은 안 그림
const gridOf = new Map();
for (const s of SECTIONS) {
  const games = GAMES.filter((g) => !g.hidden && g.group === s.id);
  if (!games.length) continue;
  const sec = document.createElement('section');
  sec.className = 'sec sec-' + s.id;
  sec.style.setProperty('--n', String(games.length));
  sec.setAttribute('aria-labelledby', 'sec-' + s.id);
  const h = document.createElement('h2');
  h.className = 'sec-head';
  h.id = 'sec-' + s.id;
  const nm = document.createElement('span');
  nm.className = 'sec-name'; nm.textContent = s.name;
  const hi = document.createElement('span');
  hi.className = 'sec-hint'; hi.textContent = s.hint;
  h.append(nm, hi);
  const ul = document.createElement('ul');
  ul.className = 'grid';
  const al = document.createElement('span'); al.className = 'shelf-arrow l'; al.textContent = '◀'; al.setAttribute('aria-hidden', 'true');
  const ar = document.createElement('span'); ar.className = 'shelf-arrow r'; ar.textContent = '▶'; ar.setAttribute('aria-hidden', 'true');
  sec.append(h, ul, al, ar);
  ul.addEventListener('scroll', () => updateShelfArrows(sec, ul), { passive: true });
  // 화살표를 눌러도 선반이 옆으로 밀림
  for (const [a, dir] of [[al, -1], [ar, 1]]) a.addEventListener('click', () => ul.scrollBy({ left: dir * ul.clientWidth * 0.7, behavior: 'smooth' }));
  list.append(sec);
  gridOf.set(s.id, ul);
}

SECTIONS.flatMap((s) => GAMES.filter((g) => !g.hidden && g.group === s.id)).forEach((g, i) => {
  const li = document.createElement('li');
  li.style.setProperty('--i', String(i)); // CSSOM 은 CSP 'unsafe-inline' 없이도 됨
  const ready = Boolean(g.url);
  const el = document.createElement(ready ? 'a' : 'button');
  el.className = 'tile c-' + g.color + (ready ? '' : ' soon');
  el.dataset.id = g.id;
  if (ready) {
    el.href = g.url;
    el.rel = 'noopener';
    el.addEventListener('click', (e) => {
      // 새 탭·가운데 클릭은 그대로. 보통 누르기는 별가루를 보여 주고 살짝 뒤에 이동
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      choose(g, el);
    });
  } else {
    el.type = 'button';
    el.setAttribute('aria-disabled', 'true');
    el.addEventListener('click', () => showNote(`${g.name}은(는) 만드는 중이에요. 조금만 기다려 주세요!`));
  }

  const icon = document.createElement('img');
  icon.className = 'icon';
  icon.src = '/icons/' + g.id + '.webp';
  icon.alt = '';
  icon.width = 120;
  icon.height = 120;
  icon.decoding = 'async';
  icon.draggable = false; // 마우스로 끌 때 그림이 따로 끌려 나오지 않게

  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = g.name;

  const desc = document.createElement('span');
  desc.className = 'desc';
  desc.textContent = g.desc;

  const glare = document.createElement('span');
  glare.className = 'glare';

  // 게임팩 앞면에 붙은 스티커 (그림 + 이름 + 한 줄 설명)
  const label = document.createElement('span');
  label.className = 'label';
  label.append(icon, name, desc);
  el.append(label, glare);
  if (!ready) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = '준비 중';
    el.append(badge);
  }
  if (g.paid) {
    const lock = document.createElement('span');
    lock.className = 'lock';
    lock.textContent = '🔒';
    lock.setAttribute('aria-label', '잠김');
    el.append(lock);
  }
  if (g.tag) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = g.tag;
    el.append(tag);
  }
  li.append(el);
  // 게임 소개 페이지 (/game/<id>.html): 나이·시간·하는 법. 손으로 고르기는 카드만 고르고 이건 손가락용
  if (ready) {
    const about = document.createElement('a');
    about.className = 'about';
    about.href = `/game/${g.id}.html`;
    about.textContent = '소개';
    about.setAttribute('aria-label', `${g.name} 소개 보기`);
    about.title = '게임 소개';
    li.append(about);
  }
  gridOf.get(g.group).append(li);
});

// 선반이 옆으로 넘칠 때 양 끝 화살표
function updateShelfArrows(sec, ul) {
  const max = ul.scrollWidth - ul.clientWidth;
  sec.classList.toggle('can-l', max > 4 && ul.scrollLeft > 4);
  sec.classList.toggle('can-r', max > 4 && ul.scrollLeft < max - 4);
}
const refreshShelves = () => list.querySelectorAll('.sec').forEach((sec) => updateShelfArrows(sec, sec.querySelector('.grid')));
window.addEventListener('resize', refreshShelves);
setTimeout(refreshShelves, 100); setTimeout(refreshShelves, 1500);

// PC 마우스로 게임팩을 잡고 옆으로 끌어 선반 밀기 (손가락은 브라우저가 알아서 밀어 줌)
// 6px 넘게 끌었으면 놓을 때 게임이 열리지 않게 그 클릭은 버림
let drag = null;
list.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  const ul = e.target.closest('.grid');
  if (!ul || ul.scrollWidth <= ul.clientWidth + 4) return;
  drag = { ul, x: e.clientX, left: ul.scrollLeft, moved: false, id: e.pointerId };
});
window.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 6) return;
  if (!drag.moved) { drag.moved = true; drag.ul.classList.add('dragging'); }
  drag.ul.scrollLeft = drag.left - dx;
});
const endDrag = () => {
  if (!drag) return;
  const d = drag; drag = null;
  d.ul.classList.remove('dragging');
  if (d.moved) {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    window.addEventListener('click', eat, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 50);
  }
};
// 링크·그림을 브라우저가 따로 끌어 가지 않게 (그러면 끌기가 중간에 끊김)
list.addEventListener('dragstart', (e) => e.preventDefault());
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
// 마우스 휠: 선반 위에서 위아래로 굴리면 선반이 옆으로 (끝에 닿으면 화면이 위아래로)
list.addEventListener('wheel', (e) => {
  const ul = e.target.closest('.grid');
  if (!ul || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const max = ul.scrollWidth - ul.clientWidth;
  if (max <= 4) return;
  if ((e.deltaY > 0 && ul.scrollLeft < max - 1) || (e.deltaY < 0 && ul.scrollLeft > 1)) {
    e.preventDefault();
    ul.scrollLeft += e.deltaY;
  }
}, { passive: false });

// 게임 고르기: 잠긴 게임은 사기 창, 아니면 크게 열리는 화면 → [시작!] 누르면 이동
function choose(g, tile) {
  if (g.paid && !isUnlocked()) { openShop(g, unlockAll); return; }
  openLaunch(g, tile, (game) => goTo(game.url));
}
const GAME_OF = new Map(GAMES.map((g) => [g.id, g]));

// ── 유료판: 잠금 표시와 사기 ──
function unlockAll() {
  list.classList.add('unlocked');
  hideAds();
  showNote('전체 게임이 열렸어요! 고마워요 😊');
}
initStore().then((paid) => {
  list.classList.toggle('unlocked', paid);
  if (paid) hideAds(); else showAds(); // 무료판만 하단 바 광고
  // 잠긴 게임 주소로 들어왔다가 돌아온 경우 (/?locked=<id>)
  const q = new URLSearchParams(location.search);
  const locked = GAMES.find((g) => g.paid && g.id === q.get('locked'));
  if (locked) {
    q.delete('locked');
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''));
    if (!paid) openShop(locked, unlockAll);
  }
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
    t.classList.remove('hop');
    void t.offsetWidth;
    t.classList.add('hop');
    setTimeout(() => t.classList.remove('hop'), 800);
  }, 2600);
}

// ── 누를 때 별가루 (Click Spark) ──
const canvas = document.getElementById('sparks');
const ctx = canvas.getContext('2d');
const SPARK_COLORS = ['#ffe066', '#ffffff', '#ff8fab', '#8ce99a', '#74c0fc'];
let sparks = [];
let sparkFrame = 0;

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function drawStar(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function burst(x, y) {
  const now = performance.now();
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    sparks.push({
      x, y, a, t0: now,
      v: 320 + Math.random() * 260,         // px/초
      life: 520 + Math.random() * 200,      // ms
      r: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 10,
      line: i % 2 === 0,                    // 반은 선(불꽃), 반은 별
      c: SPARK_COLORS[i % SPARK_COLORS.length],
    });
  }
  if (!sparkFrame) sparkFrame = requestAnimationFrame(drawSparks);
}

function drawSparks(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sparks = sparks.filter((s) => now - s.t0 < s.life);
  for (const s of sparks) {
    const p = (now - s.t0) / s.life;            // 0 → 1
    const ease = 1 - Math.pow(1 - p, 3);        // 처음 빠르고 끝에 느리게
    const d = ease * s.v * (s.life / 1000);
    const x = s.x + Math.cos(s.a) * d;
    const y = s.y + Math.sin(s.a) * d + p * p * 40; // 살짝 아래로 떨어짐
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = s.c;
    ctx.strokeStyle = s.c;
    if (s.line) {
      const len = 22 * (1 - p);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(s.a) * len, y - Math.sin(s.a) * len);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      drawStar(x, y, s.r * (1 - p * 0.5), s.rot + p * s.spin);
    }
  }
  ctx.globalAlpha = 1;
  sparkFrame = sparks.length ? requestAnimationFrame(drawSparks) : 0;
  if (!sparks.length) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

document.addEventListener('pointerdown', (e) => {
  if (reduceMotion) return;
  if (e.target.closest('.info')) return;
  burst(e.clientX, e.clientY);
});

// ── 돌아가는 글자 (Rotating Text) ──
const ROT_WORDS = ['몸으로', '가족이랑', '손가락으로', '한글이랑', '숫자랑', '영어랑'];
const rot = document.getElementById('rot');

function makeWord(text) {
  const w = document.createElement('span');
  w.className = 'rot-word';
  [...text].forEach((ch, i) => {
    const c = document.createElement('span');
    c.className = 'rot-ch';
    c.textContent = ch;
    c.style.setProperty('--d', i * 45 + 'ms');
    w.append(c);
  });
  return w;
}
function setRotWidth(word) {
  const pad = parseFloat(getComputedStyle(rot).paddingLeft) * 2;
  rot.style.setProperty('width', word.getBoundingClientRect().width + pad + 'px');
}

if (rot) {
  let idx = 0;
  let cur = makeWord(ROT_WORDS[0]);
  cur.classList.add('still');
  rot.replaceChildren(cur);
  setRotWidth(cur);
  window.addEventListener('resize', () => setRotWidth(cur));
  if (!reduceMotion) {
    setInterval(() => {
      if (document.hidden) return;
      idx = (idx + 1) % ROT_WORDS.length;
      const old = cur;
      old.classList.remove('still', 'in');
      old.classList.add('out');
      setTimeout(() => old.remove(), 700);
      cur = makeWord(ROT_WORDS[idx]);
      cur.classList.add('in');
      rot.append(cur);
      setRotWidth(cur);
    }, 2200);
  }
}

// ── 화면 넘기기 ──
// 손가락은 그냥 쓸어 넘기면 되고, 손으로 고르기 중에는 위·아래 띠가 나옴 (넘칠 때만)
const scrollZones = [...document.querySelectorAll('.hand-scroll')];
function updateScrollZones() {
  const on = document.body.classList.contains('hand-on');
  const el = document.scrollingElement || document.documentElement;
  const max = el.scrollHeight - window.innerHeight;
  for (const z of scrollZones) {
    const dir = Number(z.dataset.dir);
    const can = dir < 0 ? window.scrollY > 4 : window.scrollY < max - 4;
    z.hidden = !(on && can);
  }
}
window.addEventListener('scroll', updateScrollZones, { passive: true });
window.addEventListener('resize', updateScrollZones);
// 손가락·마우스로 띠를 눌러도 넘어감
for (const z of scrollZones) z.addEventListener('click', () => window.scrollBy({ top: Number(z.dataset.dir) * window.innerHeight * 0.7, behavior: 'smooth' }));

// 폰: 마지막 선반이 화면 아래로 잘리면 '아래에 게임이 더 있어요'. 한 번 내려 보면 다시 안 나옴
const moreBelow = document.getElementById('more-below');
let moreSeen = false;
function updateMoreBelow() {
  const last = list.querySelector('.sec:last-of-type');
  if (!moreBelow || !last) return;
  if (window.scrollY > 30) moreSeen = true;
  const cut = last.getBoundingClientRect().bottom > window.innerHeight - 10;
  moreBelow.hidden = moreSeen || !cut;
}
window.addEventListener('scroll', updateMoreBelow, { passive: true });
window.addEventListener('resize', updateMoreBelow);
setTimeout(updateMoreBelow, 900); // 게임팩이 선반에 떨어져 자리 잡은 뒤
moreBelow?.addEventListener('click', () => {
  moreSeen = true; moreBelow.hidden = true;
  list.querySelector('.sec:last-of-type')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
});

// ── 손으로 고르기 ──
const handBtn = document.getElementById('hand-btn');
const FAKE = /[?&]fakecam/.test(location.search);
const HAND_KEY = 'appa.hand';

function setHandBtn(on) {
  handBtn.classList.toggle('on', on);
  handBtn.setAttribute('aria-pressed', String(on));
  handBtn.textContent = on ? '✋ 손 끄기' : '✋ 손으로 고르기';
}

let hoverId = null, sayTimer = 0;
hand = new HandPicker({
  hover(tile, x, y) {
    if (tile.dataset.hand != null) { tile.classList.add('hand-over'); return; }
    tile.classList.add('hand-focus');
    if (!reduceMotion) { tile.classList.add('tilting'); tiltTo(tile, { clientX: x, clientY: y }); }
    // 손을 올리면 '톡' + 잠깐 머무르면 게임 이름을 불러 줌 (글 못 읽는 아이도 고를 수 있게)
    if (hoverId !== tile.dataset.id) {
      hoverId = tile.dataset.id; tick();
      // 선반 끝에 살짝 보이는 게임팩에 손을 올리면 그 게임팩이 다 보이게 선반을 밀어 줌
      tile.closest('li')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
      clearTimeout(sayTimer);
      const g = GAME_OF.get(hoverId);
      if (g && g.url) sayTimer = setTimeout(() => { if (hoverId === g.id && !isLaunchOpen()) sayName(g); }, 350);
    }
  },
  leave(tile) { tile.classList.remove('hand-over'); if (tile.dataset.hand == null) { tile.classList.remove('hand-focus'); untilt(tile); hoverId = null; clearTimeout(sayTimer); } },
  select(tile, x, y) {
    burst(x, y);
    const unlock = () => setTimeout(() => { hand.locked = false; }, 900);
    if (tile.dataset.hand != null) { tile.click(); unlock(); return; }
    const g = GAME_OF.get(tile.dataset.id);
    if (g && g.url) choose(g, tile); else tile.click();
    unlock();
  },
  // 넘기기 띠에 손을 올려 두면 1초에 화면 0.8장씩 스르륵
  scroll(dir, ms) { window.scrollBy(0, dir * window.innerHeight * 0.8 * (ms / 1000)); },
  started() { document.body.classList.add('hand-on'); updateScrollZones(); },
  stopped() { document.body.classList.remove('hand-on'); updateScrollZones(); },
}, { fake: FAKE });

async function startHand() {
  setHandBtn(true);
  try { await hand.start(); localStorage.setItem(HAND_KEY, 'on'); }
  catch { setHandBtn(false); }
}
handBtn.addEventListener('click', () => {
  if (hand.on) { hand.stop(); setHandBtn(false); localStorage.removeItem(HAND_KEY); }
  else startHand();
});

// 지난번에 손으로 골랐고 카메라 허락도 받아 두었으면 바로 켬 (TV 앞에서 폰을 안 만져도 되게)
(async () => {
  if (FAKE) { startHand(); return; }
  if (localStorage.getItem(HAND_KEY) !== 'on') return;
  try {
    const st = await navigator.permissions?.query({ name: 'camera' });
    if (st?.state === 'granted') startHand();
  } catch { /* 권한 조회를 못 하는 브라우저는 버튼으로 켬 */ }
})();

// 게임에서 뒤로가기로 돌아오면 다시 켜기
window.addEventListener('pageshow', (e) => {
  if (e.persisted && localStorage.getItem(HAND_KEY) === 'on' && !hand.on) startHand();
});
window.addEventListener('pagehide', () => hand.stop());

// ── 숨은 입구 (어른용 게임) ──
// 플레이 스토어 앱에서는 넣지 않음: 앱은 가족·아이용으로 올리고, 숨긴 기능은 스토어 정책에 걸림
if (!inPlayApp()) setupSecret(GAMES.filter((g) => g.hidden), (g) => { burst(window.innerWidth / 2, window.innerHeight / 2); goTo(g.url); });
