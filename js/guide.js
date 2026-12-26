// '이렇게 놀아요' 틀기: 장면을 차례대로 저절로 보여 주고, 글과 목소리로 읽어 줌 (장면은 js/guide-scenes.js)
import { GUIDE } from './guide-scenes.js';
import { W, H } from './guide-kid.js';
import { sayGuide, stopSay } from './sound.js';

const C = 240; // guide/<id>.webp 의 그림 한 칸
const NO_ART = new Set(['tongtong', 'ppeong']); // 배경까지 코드로 그리는 게임
const FLAT = new Set(['ttak', 'allok']);         // 배경 없이 그림만 한 줄

export function artOf(id) {
  const img = new Image(); img.decoding = 'async';
  const A = { c: null, ready: NO_ART.has(id), img };
  if (!A.ready) { img.onload = () => { A.ready = true; }; img.src = `/guide/${id}.webp`; }
  const flat = FLAT.has(id);
  A.bg = () => A.bgIn(0, 0, W, H);
  A.bgIn = (x, y, w, h) => { const c = A.c; if (!A.ready) { c.fillStyle = '#8fd0ff'; c.fillRect(x, y, w, h); return; } const k = Math.max(w / 800, h / 500), sw = w / k, sh = h / k; c.drawImage(img, (800 - sw) / 2, 500 - sh, sw, sh, x, y, w, h); };
  A.pic = (i, x, y, size, rot = 0) => {
    if (!A.ready || size <= 1) return;
    const c = A.c, sx = flat ? i * C : (i % 3) * C, sy = flat ? 0 : 500 + Math.floor(i / 3) * C;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(img, sx, sy, C, C, -size / 2, -size / 2, size, size); c.restore();
  };
  return A;
}

// 한 장면 그리기 (시험·그림 뽑기에서도 씀)
export function drawStep(c, A, step, t) { A.c = c; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); step.draw(c, t, A); c.restore(); }

export class GuidePlayer {
  // els: { canvas, text, dots } — onStep(i) 는 장면이 바뀔 때
  constructor(els) {
    this.els = els; this.c = els.canvas.getContext('2d'); this.raf = 0;
    this.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    els.dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.go(Number(b.dataset.i), true); });
    els.canvas.addEventListener('click', () => this.go((this.i + 1) % this.steps.length, true));
  }

  open(id) {
    this.close(); this.id = id; this.steps = GUIDE[id]; if (!this.steps) return false;
    this.art = artOf(id); this.round = 0;
    this.els.dots.replaceChildren(...this.steps.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', `${i + 1}번째 설명 보기`); return b; }));
    this.fit(); this.go(0, false);
    this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.tick(t));
    return true;
  }

  fit() {
    const r = this.els.canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round((r.width || W) * dpr));
    if (this.els.canvas.width !== w) { this.els.canvas.width = w; this.els.canvas.height = Math.round(w * H / W); }
  }

  // say: 바로 읽을지. 처음 열 때는 게임 이름을 부르고 나서 읽음 (speak 로 따로 부름)
  go(i, say) {
    this.i = i; this.t = 0; this.wait = this.steps[i].sec; const s = this.steps[i];
    this.els.text.textContent = s.show || s.say;
    [...this.els.dots.children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    if (say) this.speak();
  }

  // 한 바퀴만 읽어 주고 그다음부터는 그림만 (켜 두면 계속 떠들지 않게)
  speak() {
    const i = this.i, id = this.id;
    sayGuide(id, i, this.steps[i].say).then((len) => { if (len && this.i === i && this.id === id && this.raf) this.wait = Math.max(this.wait, len + 0.35); });
  }

  tick(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.t += dt;
    const step = this.steps[this.i], c = this.c;
    if (this.t >= this.wait + 0.25) { const next = (this.i + 1) % this.steps.length; if (!next) this.round++; this.go(next, this.round < 1); }
    this.fit(); c.setTransform(this.els.canvas.width / W, 0, 0, this.els.canvas.height / H, 0, 0);
    // 읽는 말이 더 길면 마지막 모습으로 잠깐 기다림. 움직임 줄이기면 가운데 장면만
    drawStep(c, this.art, this.steps[this.i], this.still ? step.sec * 0.62 : Math.min(this.t, this.steps[this.i].sec - 0.02));
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  close() { cancelAnimationFrame(this.raf); this.raf = 0; this.id = null; stopSay(); }
}
