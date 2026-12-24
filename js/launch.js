// 고르면 크게 열리는 화면 (Wii 메뉴처럼): 게임팩이 화면 가운데로 커지며 빛살·음악·이름 목소리 → [시작!] [돌아가기]
// 손으로 고르기에서 잘못 골라 바로 게임이 시작되는 일도 막아 줌. 버튼에 data-hand 가 있어 손으로도 누를 수 있음
import { sayName, jingle } from './sound.js';

const el = document.getElementById('launch');
const card = el.querySelector('.launch-card');
const icon = el.querySelector('.launch-icon');
const nameEl = el.querySelector('.launch-name');
const descEl = el.querySelector('.launch-desc');
const warnEl = el.querySelector('.launch-warn');
const goBtn = el.querySelector('.launch-go');
const backBtn = el.querySelector('.launch-back');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let current = null;
let onGo = null;
let fromTile = null;

export const isLaunchOpen = () => !el.hidden;

export function openLaunch(g, tile, go) {
  current = g; onGo = go; fromTile = tile;
  el.className = 'launch c-' + g.color;
  icon.src = '/icons/' + g.id + '.webp';
  nameEl.textContent = g.name;
  descEl.textContent = g.desc;
  warnEl.textContent = g.warn || '';
  warnEl.hidden = !g.warn;
  el.hidden = false;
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
      { transform: 'translate(0, -4%) scale(1.06)', offset: 0.7 },
      { transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.2, .9, .3, 1.15)' });
  }
  el.classList.add('in');
  jingle();
  setTimeout(() => { if (current === g) sayName(g); }, 380);
  setTimeout(() => goBtn.focus({ preventScroll: true }), 50);
}

export function closeLaunch() {
  if (el.hidden) return;
  el.hidden = true;
  el.classList.remove('in');
  document.body.classList.remove('launching');
  current = null;
  fromTile?.focus?.({ preventScroll: true });
}

goBtn.addEventListener('click', () => { if (current) { const go = onGo; const g = current; go?.(g); } });
backBtn.addEventListener('click', closeLaunch);
el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('launch-rays')) closeLaunch(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Backspace' && !el.hidden) closeLaunch(); });
window.addEventListener('pageshow', closeLaunch);
