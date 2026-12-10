// 손으로 고르기: 카메라로 손을 찾아 화면에 손 커서를 띄우고, 아이콘 위에 잠깐 멈추면 선택
// 개인정보: 카메라 영상은 이 기기의 메모리 안에서만 처리되고, 저장·전송되지 않습니다.

const abs = (p) => new URL(p, document.baseURI).href;
const CFG = {
  bundleUrl: abs('/vendor/mediapipe/vision_bundle.mjs'),
  wasmBase: abs('/vendor/mediapipe/wasm'),
  model: abs('/models/pose_landmarker_lite.task'),
  maxPeople: 3,
};
const FW = 480, FH = 270;          // 인식에 보내는 프레임 크기 (16:9)
export const DWELL_MS = 1300;      // 아이콘 위에 이만큼 멈추면 선택
// 손이 움직이는 범위(어깨 폭 단위) → 화면 전체. 팔을 크게 안 뻗어도 화면 끝까지 닿게
export const BOX = { w: 3.0, h: 1.7, dx: 0.75, dy: -0.35 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// 사람 하나에서 '들고 있는 손' 찾기. 반환: { x, y (화면 0~1), side, lift } 또는 null
export function pickHand(lm, aspect) {
  const P = (i) => ({ x: lm[i * 3], y: lm[i * 3 + 1] / aspect, v: lm[i * 3 + 2] }); // y를 x와 같은 단위로
  const ls = P(11), rs = P(12);
  if (ls.v < 0.4 || rs.v < 0.4) return null;
  const sw = Math.hypot(ls.x - rs.x, ls.y - rs.y);
  if (sw < 0.03) return null;
  const scx = (ls.x + rs.x) / 2, scy = (ls.y + rs.y) / 2;
  let best = null;
  for (const [w, f] of [[15, 19], [16, 20]]) {
    const a = P(w), b = P(f);
    if (a.v < 0.5) continue;
    const hx = (a.x + b.x) / 2, hy = (a.y + b.y) / 2;
    const lift = (scy - hy) / sw;              // 어깨보다 높을수록 큼
    if (lift < -0.6) continue;                 // 손을 내리고 있으면 무시
    const side = hx >= scx ? 1 : -1;
    const bw = BOX.w * sw, bh = BOX.h * sw;
    const cx = scx + side * BOX.dx * sw, cy = scy + BOX.dy * sw;
    const u = clamp((hx - (cx - bw / 2)) / bw, 0, 1);
    const v = clamp((hy - (cy - bh / 2)) / bh, 0, 1);
    if (!best || lift > best.lift) best = { x: u, y: v, lift, side, hx, hy: hy * aspect };
  }
  return best;
}

export class HandPicker {
  // hooks: { hover(el, x, y), leave(el), select(el), status(text) }
  constructor(hooks, { fake = false } = {}) {
    this.hooks = hooks;
    this.fake = fake;
    this.on = false;
    this.cursor = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, seen: 0, shown: false };
    this.target = null; this.dwellStart = 0; this.locked = false;
    this.facing = localStorage.getItem('appa.hand.facing') || 'environment';
    this._buildDom();
  }

  _buildDom() {
    const c = document.createElement('div');
    c.className = 'hand-cursor'; c.hidden = true;
    c.innerHTML = '<span class="hand-ring"></span><span class="hand-icon">✋</span>';
    document.body.append(c);
    this.cursorEl = c;

    const p = document.createElement('div');
    p.className = 'hand-preview'; p.hidden = true;
    this.video = document.createElement('video');
    this.video.muted = true; this.video.playsInline = true; this.video.setAttribute('playsinline', '');
    this.dots = document.createElement('canvas'); this.dots.width = FW; this.dots.height = FH;
    this.statusEl = document.createElement('p'); this.statusEl.className = 'hand-status';
    const flip = document.createElement('button');
    flip.type = 'button'; flip.className = 'hand-flip'; flip.textContent = '🔄 카메라';
    flip.addEventListener('click', () => this.flip());
    p.append(this.video, this.dots, this.statusEl, flip);
    document.body.append(p);
    this.previewEl = p;

    this.frameCv = document.createElement('canvas'); this.frameCv.width = FW; this.frameCv.height = FH;
    this.fctx = this.frameCv.getContext('2d');
  }

  _status(t) { this.statusEl.textContent = t; this.hooks.status?.(t); }

  async start() {
    if (this.on) return;
    this.on = true; this.locked = false;
    this.previewEl.hidden = false;
    this._status('카메라 켜는 중…');
    try {
      if (this.fake) await this._startFake();
      else {
        await this._startCamera();
        await this._initEngine();
      }
      this._status('손을 들어 보세요 ✋');
      this._raf = requestAnimationFrame((t) => this._tick(t));
      if (!this.fake) this._loop();
      return true;
    } catch (e) {
      console.warn(e);
      const denied = e?.name === 'NotAllowedError' || e?.name === 'SecurityError';
      this._status(denied ? '카메라 사용을 허락해 주세요' : '카메라를 켤 수 없어요');
      this.stop(false);
      this.previewEl.hidden = false;
      setTimeout(() => { if (!this.on) this.previewEl.hidden = true; }, 2500);
      throw e;
    }
  }

  stop(hidePreview = true) {
    this.on = false;
    cancelAnimationFrame(this._raf);
    clearInterval(this._fakeTimer);
    if (this.stream) { this.stream.getTracks().forEach((t) => t.stop()); this.stream = null; }
    this.video.srcObject = null;
    this.cursorEl.hidden = true; this.cursor.shown = false;
    this._setTarget(null);
    if (hidePreview) this.previewEl.hidden = true;
  }

  async flip() {
    this.facing = this.facing === 'environment' ? 'user' : 'environment';
    localStorage.setItem('appa.hand.facing', this.facing);
    if (!this.on || this.fake) return;
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    try { await this._startCamera(); this._loop(); } catch (e) { this._status('카메라를 바꿀 수 없어요'); }
  }

  async _startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no-camera'), { name: 'NotSupportedError' });
    const video = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 }, facingMode: { ideal: this.facing } };
    this.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    this.video.srcObject = this.stream;
    await this.video.play();
  }

  _initEngine() {
    if (this.engineReady) return Promise.resolve();
    const useWorker = typeof Worker !== 'undefined' && typeof createImageBitmap === 'function';
    const viaPage = async () => {
      const { createEngine } = await import('./pose-engine.js');
      this.engine = await createEngine(CFG, (m) => this._status(m));
      this.engineReady = true;
    };
    if (!useWorker) return viaPage();
    return new Promise((resolve, reject) => {
      const w = new Worker(new URL('./hand-worker.js', import.meta.url));
      const timer = setTimeout(() => { w.terminate(); viaPage().then(resolve, reject); }, 60000);
      w.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'progress') this._status(m.msg);
        else if (m.type === 'ready') { clearTimeout(timer); this.worker = w; this.engineReady = true; w.onmessage = (ev) => this._onResult(ev.data.people); resolve(); }
        else if (m.type === 'error') { clearTimeout(timer); w.terminate(); viaPage().then(resolve, reject); }
      };
      w.onerror = (ev) => { ev.preventDefault?.(); clearTimeout(timer); w.terminate(); viaPage().then(resolve, reject); };
      w.postMessage({ type: 'init', cfg: CFG });
    });
  }

  _loop() {
    if (!this.on || !this.stream) return;
    const v = this.video;
    const next = () => this._loop();
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => { this._frame(); next(); });
    else requestAnimationFrame(() => { this._frame(); next(); });
  }

  // 카메라 영상을 16:9 가운데로 잘라 좌우 반전 (거울처럼)
  _frame() {
    const v = this.video;
    if (!this.on || !v.videoWidth) return;
    if (this.busy && performance.now() - this.busySince < 1500) return;
    const tr = FW / FH, vr = v.videoWidth / v.videoHeight;
    let sx = 0, sy = 0, sw = v.videoWidth, sh = v.videoHeight;
    if (vr > tr) { sw = sh * tr; sx = (v.videoWidth - sw) / 2; } else { sh = sw / tr; sy = (v.videoHeight - sh) / 2; }
    const c = this.fctx;
    c.save(); c.translate(FW, 0); c.scale(-1, 1); c.drawImage(v, sx, sy, sw, sh, 0, 0, FW, FH); c.restore();
    this.busy = true; this.busySince = performance.now();
    if (this.worker) {
      createImageBitmap(this.frameCv).then((bmp) => {
        if (!this.on || !this.worker) { bmp.close(); this.busy = false; return; }
        this.worker.postMessage({ type: 'frame', bitmap: bmp }, [bmp]);
      }, () => { this.busy = false; });
    } else {
      let people = [];
      try { people = this.engine.detect(this.frameCv); } catch (e) { /* noop */ }
      this._onResult(people);
    }
  }

  _onResult(people) {
    this.busy = false;
    if (!this.on) return;
    const aspect = FW / FH;
    let best = null;
    for (const lm of people || []) {
      const h = pickHand(lm, aspect);
      if (!h) continue;
      // 지금 따라가던 손과 가까우면 우선 (여러 명이 손을 들어도 커서가 튀지 않게)
      const near = this.cursor.shown ? Math.hypot(h.x - this.cursor.tx, h.y - this.cursor.ty) : 1;
      const score = h.lift - near * 1.5;
      if (!best || score > best.score) best = { ...h, score };
    }
    this._drawDots(people, best);
    if (best) {
      this.cursor.tx = best.x; this.cursor.ty = best.y; this.cursor.seen = performance.now();
      if (!this.cursor.shown) { this.cursor.x = best.x; this.cursor.y = best.y; }
    }
  }

  _drawDots(people, best) {
    const c = this.dots.getContext('2d');
    c.clearRect(0, 0, FW, FH);
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const lm of people || []) for (const i of [11, 12, 15, 16]) { c.beginPath(); c.arc(lm[i * 3] * FW, lm[i * 3 + 1] * FH, 5, 0, 7); c.fill(); }
    if (best) { c.fillStyle = '#ffe066'; c.beginPath(); c.arc(best.hx * FW, best.hy * FH, 12, 0, 7); c.fill(); }
  }

  _tick(now) {
    if (!this.on) return;
    this._raf = requestAnimationFrame((t) => this._tick(t));
    const cur = this.cursor;
    const visible = now - cur.seen < 600;
    if (visible !== cur.shown) { cur.shown = visible; this.cursorEl.hidden = !visible; if (!visible) this._setTarget(null); }
    if (!visible) return;
    // 부드럽게 따라가기 (멀리 움직이면 빠르게, 가만히 있으면 흔들림 줄이기)
    const dx = cur.tx - cur.x, dy = cur.ty - cur.y, d = Math.hypot(dx, dy);
    const k = d > 0.08 ? 0.35 : d > 0.02 ? 0.2 : 0.08;
    cur.x += dx * k; cur.y += dy * k;
    const px = cur.x * window.innerWidth, py = cur.y * window.innerHeight;
    this.cursorEl.style.setProperty('transform', `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`);

    if (this.locked) return;
    this.cursorEl.hidden = true;
    const under = document.elementFromPoint(px, py);
    this.cursorEl.hidden = false;
    const tile = under?.closest?.('.tile') || null;
    if (tile !== this.target) { this._setTarget(tile); this.dwellStart = now; }
    if (tile) {
      this.hooks.hover?.(tile, px, py);
      const p = Math.min(1, (now - this.dwellStart) / DWELL_MS);
      this.cursorEl.style.setProperty('--p', p.toFixed(3));
      if (p >= 1) { this.locked = true; this.cursorEl.classList.add('done'); this.hooks.select?.(tile, px, py); }
    }
  }

  _setTarget(el) {
    if (this.target && this.target !== el) this.hooks.leave?.(this.target);
    this.target = el;
    this.cursorEl.style.setProperty('--p', '0');
    this.cursorEl.classList.toggle('over', Boolean(el));
    this.cursorEl.classList.remove('done');
  }

  // 확인용 가짜 손 (?fakecam): window.__hand.to(x, y) 화면 비율 0~1, null 이면 손 내림
  async _startFake() {
    this.engineReady = true;
    const aspect = FW / FH;
    let target = null;
    window.__hand = { to: (x, y) => { target = x == null ? null : [x, y]; } };
    clearInterval(this._fakeTimer);
    this._fakeTimer = setInterval(() => {
      // 어깨 가운데 (0.5, 0.42), 어깨 폭 0.1 인 사람이 오른손을 들어 target 을 가리키는 자세를 만듦
      const lm = new Float32Array(99).fill(0);
      const set = (i, x, y) => { lm[i * 3] = x; lm[i * 3 + 1] = y; lm[i * 3 + 2] = 0.95; };
      const sw = 0.1, scx = 0.5, scy = 0.42 / aspect;
      set(11, scx - sw / 2, scy * aspect); set(12, scx + sw / 2, scy * aspect);
      set(15, scx - sw * 0.6, (scy + sw * 1.2) * aspect); set(19, scx - sw * 0.6, (scy + sw * 1.3) * aspect);
      if (target) {
        const bw = BOX.w * sw, bh = BOX.h * sw;
        const cx = scx + BOX.dx * sw, cy = scy + BOX.dy * sw;
        const hx = cx - bw / 2 + target[0] * bw, hy = (cy - bh / 2 + target[1] * bh) * aspect;
        set(16, hx, hy); set(20, hx, hy);
      } else { set(16, scx + sw * 0.6, (scy + sw * 1.2) * aspect); set(20, scx + sw * 0.6, (scy + sw * 1.3) * aspect); }
      this._onResult([lm]);
    }, 66);
  }
}
