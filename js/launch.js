// 고르면 크게 열리는 화면 (Wii 메뉴처럼): 게임팩이 화면 가운데로 커지며 빛살·음악·이름 목소리
//  → 어떤 게임인지 짧은 소개 + '이렇게 놀아요' 움직이는 설명(js/guide.js) → [시작!] [돌아가기]
// 설명을 다 안 봐도 [시작!]은 언제나 바로 눌림. 버튼에 data-hand 가 있어 손으로도 누를 수 있음
import { sayName, jingle } from './sound.js';
import { GuidePlayer } from './guide.js';
import { GUIDE_INFO } from './guide-info.js';

const el = document.getElementById('launch');
const card = el.querySelector('.launch-card');
const icon = el.querySelector('.launch-icon');
const nameEl = el.querySelector('.launch-name');
const descEl = el.querySelector('.launch-desc');
const chips = el.querySelector('.launch-chips');
const warnEl = el.querySelector('.launch-warn');
const goBtn = el.querySelector('.launch-go');
const backBtn = el.querySelector('.launch-back');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const guide = new GuidePlayer({ canvas: el.querySelector('.guide-stage'), text: el.querySelector('.guide-text'), dots: el.querySelector('.guide-dots') });

let current = null;
let onGo = null;
let fromTile = null;

export const isLaunchOpen = () => !el.hidden;

// locked: 아직 안 산 게임. 소개는 똑같이 보여 주고 [시작!] 대신 [전체 게임 열기]
export function openLaunch(g, tile, go, { locked = false } = {}) {
  current = g; onGo = go; fromTile = tile;
  const info = GUIDE_INFO[g.id];
  el.className = 'launch c-' + g.color + (locked ? ' locked' : '');
  icon.src = '/icons/' + g.id + '.webp';
  nameEl.textContent = g.name;
  descEl.textContent = info?.summary || g.desc;
  chips.replaceChildren(...(info ? [['나이', info.age], ['같이', info.players], ['시간', info.time]] : []).map(([k, v]) => {
    const li = document.createElement('li'), b = document.createElement('b'); b.textContent = k; li.append(b, v); return li;
  }));
  warnEl.textContent = g.warn || '';
  warnEl.hidden = !g.warn;
  goBtn.textContent = locked ? '전체 게임 열기' : '시작!';
  el.hidden = false; el.scrollTop = 0;
  document.body.classList.add('launching');
  // 누른 게임팩 자리에서 가운데로 커지는 것처럼 (FLIP)
  if (tile && !reduceMotion) {
    const a = tile.getBoundingClientRect();
    const b = card.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const s = a.width / b.width;
    card.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
      { transform: 'translate(0, -2%) scale(1.03)', offset: 0.7 },
      { transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.2, .9, .3, 1.15)' });
  }
  el.classList.add('in');
  jingle();
  card.classList.toggle('no-guide', !guide.open(g.id));
  // 음악 → 게임 이름 → 첫 설명 읽기 (읽는 동안 장면은 이미 움직이고 있음)
  setTimeout(() => {
    if (current !== g) return;
    sayName(g).then(() => { if (current === g && guide.id === g.id && guide.i === 0) guide.go(0, true); });
  }, 380);
  setTimeout(() => goBtn.focus({ preventScroll: true }), 50);
}

export function closeLaunch() {
  if (el.hidden) return;
  guide.close();
  el.hidden = true;
  el.classList.remove('in');
  document.body.classList.remove('launching');
  current = null;
  fromTile?.focus?.({ preventScroll: true });
}

goBtn.addEventListener('click', () => { if (current) { const go = onGo; const g = current; guide.close(); go?.(g); } });
backBtn.addEventListener('click', closeLaunch);
el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('launch-rays')) closeLaunch(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Backspace' && !el.hidden) closeLaunch(); });
window.addEventListener('pageshow', closeLaunch);
