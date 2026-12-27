// 게임마다 '이렇게 놀아요' 장면. 게임을 고르면 크게 열리는 화면(js/launch.js)에서 차례대로 저절로 보여 줌
//  say = 화면 글이자 읽어 주는 말 (고치면 voice/guide 의 녹음도 다시: docs/VOICE.md)
//  sec = 한 장면 길이(초), draw(c, t, art) = t 초의 그림. 무대는 800x500
//  art.bg() = 게임 배경, art.pic(번호, x, y, 크기, 기울기) = 게임 그림 (guide/<id>.webp, 순서는 tools/guide-art.py)
import { W, H, INK, at, pop, within, clamp, disc, box, word, bubble, star, spark, score, heart, cross, kid, reach, finger, phone } from './guide-kid.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
const RED = '#ff6b5e', BLUE = '#2fa8ff', GREEN = '#40c057', ORANGE = '#ff922b', PINK = '#ff7eb0', YELLOW = '#ffd23f';
const idle = (t, a = 3) => ({ L: [-58, 74 + sin(t * 4) * a], R: [58, 74 + sin(t * 4 + 0.6) * a] });
const fall = (t, a, b, y0, y1) => y0 + (y1 - y0) * clamp((t - a) / (b - a)) ** 1.25;
// 던져진 것이 a→b 동안 두 점 사이를 포물선으로
const arc = (t, a, b, p, q, up) => { const k = clamp((t - a) / (b - a)); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - up * 4 * k * (1 - k)]; };
const tap = (t, ...times) => Math.max(0, ...times.map((a) => 1 - abs(t - a) / 0.16)); // 손가락이 닿는 순간들
const ring = (c, x, y, r, color, w = 7) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
const mat = (c, x, y, color) => { c.beginPath(); c.ellipse(x, y, 92, 24, 0, 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); };

// ───────── 코드로 그리는 배경 ─────────
function court(c) {
  c.fillStyle = '#7bd3ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f9e5b'; c.fillRect(0, 250, W, 250); c.fillStyle = '#3fb56c'; c.fillRect(0, 372, W, 128);
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 398); c.lineTo(W, 398); c.moveTo(0, 252); c.lineTo(W, 252); c.stroke();
  box(c, 394, 300, 12, 132, 4, '#fff', 4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(397, 318, 6, 112);
}
function goal(c, keeper = 0, dive = 0) {
  c.fillStyle = '#6cc9ff'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffb3c1'; c.fillRect(0, 60, W, 70); for (let i = 0; i < 27; i++) for (let j = 0; j < 2; j++) disc(c, 15 + i * 31 + j * 14, 84 + j * 30, 11, ['#ffe066', '#ff8787', '#74c0fc', '#fff', '#8ce99a'][(i * 2 + j) % 5], 0);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#4cbf57' : '#5ccf66'; c.fillRect(0, 210 + i * 50, W, 50); }
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(170, 62, 460, 176); c.strokeStyle = 'rgba(27,31,59,.28)'; c.lineWidth = 2; c.beginPath(); for (let x = 194; x < 630; x += 24) { c.moveTo(x, 62); c.lineTo(x, 238); } for (let y = 86; y < 238; y += 24) { c.moveTo(170, y); c.lineTo(630, y); } c.stroke();
  c.lineCap = c.lineJoin = 'round'; for (const [w, s] of [[19, INK], [10, '#fff']]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(170, 240); c.lineTo(170, 60); c.lineTo(630, 60); c.lineTo(630, 240); c.stroke(); }
  c.save(); c.translate(400 + dive * keeper * 140, 244 - dive * 46); c.rotate(dive * keeper * 1.15); kid(c, { x: 0, y: 0, s: 0.62, who: 'dad', shirt: '#ffd23f', pants: '#2b2f55', L: dive ? [-70, -60] : [-66, 20], R: dive ? [70, -60] : [66, 20], look: keeper * dive, face: dive ? 'oh' : 'smile', shade: !dive }); c.restore();
}
function soccer(c, x, y, r, rot) { disc(c, x, y, r, '#fff', Math.max(3, r * 0.17)); c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(cos(i * 1.257) * r * 0.36, sin(i * 1.257) * r * 0.36); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cos(i * 1.257) * r * 0.86, sin(i * 1.257) * r * 0.86, r * 0.2, 0, 7); c.save(); c.clip(); c.beginPath(); c.arc(0, 0, r * 0.93, 0, 7); c.fill(); c.restore(); } c.restore(); }
function field(c, off = 0) {
  c.fillStyle = '#59bdff'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; for (const [x, y, r] of [[120, 78, 28], [158, 70, 36], [198, 82, 26], [610, 58, 24], [646, 48, 32], [684, 62, 22]]) { c.beginPath(); c.arc(((x - off * 0.3) % 900 + 900) % 900 - 50, y, r, 0, 7); c.fill(); }
  c.fillStyle = '#2b8a4b'; c.fillRect(0, 186, W, 46); c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 186); c.lineTo(W, 186); c.stroke();
  c.fillStyle = '#69c95a'; c.fillRect(0, 232, W, 268); c.fillStyle = '#5bbd4e'; for (let i = -1; i < 7; i++) { const x = i * 200 - off % 200; c.beginPath(); c.moveTo(x + 40, 232); c.lineTo(x + 130, 232); c.lineTo(x + 60, 500); c.lineTo(x - 80, 500); c.fill(); }
}
function baseball(c, x, y, r, rot = 0) { disc(c, x, y, r, '#fff', Math.max(3, r * 0.2)); c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = '#e5484d'; c.lineWidth = Math.max(2, r * 0.13); for (const q of [-1, 1]) { c.beginPath(); c.arc(q * r * 1.15, 0, r * 0.75, q > 0 ? PI - 0.85 : -0.85, q > 0 ? PI + 0.85 : 0.85); c.stroke(); } c.restore(); }
const bat = (c) => { c.save(); c.rotate(-0.1); c.beginPath(); c.moveTo(-14, -6); c.lineTo(20, -6); c.lineTo(84, -13); c.quadraticCurveTo(98, 0, 84, 13); c.lineTo(20, 6); c.lineTo(-14, 6); c.closePath(); c.fillStyle = '#e8a659'; c.fill(); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.restore(); };
const racket = (c) => { c.save(); c.lineCap = 'round'; c.lineWidth = 17; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 0); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#3b5bdb'; c.stroke(); c.beginPath(); c.ellipse(64, 0, 34, 27, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#ff4d5e'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#8a90b0'; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(64 + i * 10, -20); c.lineTo(64 + i * 10, 20); c.moveTo(42, i * 8); c.lineTo(86, i * 8); } c.stroke(); c.restore(); };
const tennis = (c, x, y, r) => { disc(c, x, y, r, '#d9f24b', 4); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x - r * 1.1, y, r * 0.8, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(x + r * 1.1, y, r * 0.8, PI - 0.8, PI + 0.8); c.stroke(); };
function bomb(c, x, y, r, t) { c.lineWidth = 7; c.strokeStyle = '#a5794f'; c.beginPath(); c.moveTo(x + r * 0.4, y - r * 0.8); c.quadraticCurveTo(x + r * 0.7, y - r * 1.5, x + r * 1.15, y - r * 1.25); c.stroke(); star(c, x + r * 1.2, y - r * 1.25, r * (0.36 + sin(t * 30) * 0.08), '#ffd23f', t * 6, 4); disc(c, x, y, r, '#3a3f63', 5); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.15, -0.7, 0, 7); c.fill(); c.fillStyle = '#fff'; for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * r * 0.3, y + r * 0.05, r * 0.14, 0, 7); c.fill(); } c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.25); c.lineTo(x - r * 0.18, y - r * 0.1); c.moveTo(x + r * 0.5, y - r * 0.25); c.lineTo(x + r * 0.18, y - r * 0.1); c.stroke(); }
function letter(c, s, x, y, r, fill = '#fff', color = INK) { disc(c, x, y, r, fill, 5); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - r * 0.45, y - r * 0.55, r * 0.2, r * 0.11, -0.7, 0, 7); c.fill(); word(c, s, x, y + r * 0.06, s.length > 2 ? r * 0.62 : r * 1.05, color, 1, 0); }
function clock(c, x, y, r, hour, ok = 0) {
  disc(c, x, y, r + 14, '#e5484d', 6); disc(c, x, y, r, ok ? '#fff3bf' : '#fffdf5', 5);
  for (let i = 1; i <= 12; i++) { const a = i * PI / 6 - PI / 2; word(c, String(i), x + cos(a) * r * 0.8, y + sin(a) * r * 0.8 + 2, r * 0.2, i === 3 && hour === 3 ? '#e5484d' : INK, 1, 0); }
}
function hand(c, x, y, len, a, w, color) { c.lineCap = 'round'; for (const [lw, s] of [[w + 9, INK], [w, color]]) { c.lineWidth = lw; c.strokeStyle = s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * len, y + sin(a) * len); c.stroke(); } }
const mud = (c, x, y, k) => { for (const [dx, dy, r] of [[-26, 20, 30], [22, 36, 34], [4, -4, 26], [-40, -46, 22], [38, -30, 20], [-10, 66, 24]]) { const q = clamp(k * 1.6 - (dx + 40) / 130); if (q > 0) { c.beginPath(); c.ellipse(x + dx, y + dy, r * q, r * 0.8 * q, 0.3, 0, 7); c.fillStyle = '#8a5a35'; c.fill(); } } };
function road(c, A, stripes = true) { A.bgIn(0, -172, W, H); c.fillStyle = '#767c9a'; c.fillRect(0, 330, W, 170); c.fillStyle = '#e9e4d6'; c.fillRect(0, 318, W, 14); c.fillStyle = INK; c.fillRect(0, 331, W, 4); if (stripes) { c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) c.fillRect(262 + i * 42, 340, 24, 160); } }
function lamp(c, x, y, on) { box(c, x - 7, y + 60, 14, 160, 5, '#5c6385', 5); box(c, x - 34, y - 62, 68, 128, 20, '#2b2f55', 5); disc(c, x, y - 28, 23, on === 'r' ? '#ff4d4d' : '#59304a', 4); disc(c, x, y + 30, 23, on === 'g' ? '#3ddc68' : '#25503f', 4); if (on) { c.save(); c.globalAlpha = 0.35; disc(c, x, on === 'r' ? y - 28 : y + 30, 37, on === 'r' ? '#ff4d4d' : '#3ddc68', 0); c.restore(); } }
// 쇠틀 (붕어빵): k = 뚜껑이 닫힌 정도
function iron(c, x, y, w, h) { box(c, x, y, w, h, 18, '#454b6b', 6); box(c, x + 14, y + 14, w - 28, h - 28, 12, '#5a6188', 4); }
const fish = (c, x, y, s, fill) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-52, 0); c.bezierCurveTo(-40, -40, 20, -40, 36, -8); c.lineTo(60, -28); c.quadraticCurveTo(54, 0, 60, 28); c.lineTo(36, 8); c.bezierCurveTo(20, 40, -40, 40, -52, 0); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 5 / s; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.restore(); };

export const GUIDE = {
  wareureu: [
    { say: '떨어지는 친구를 손으로 잡아요!', sec: 4.4, draw(c, t, A) {
      A.bg(); const K = { x: 400, y: 470, s: 1.12 }, p = [278, 250], q = [522, 250];
      kid(c, { ...K, shirt: BLUE, L: at(t, 0.5, [-58, 74], 1.15, reach(K, ...p), 1.7, reach(K, ...p), 2.2, [-58, 74]), R: at(t, 2.2, [58, 74], 2.85, reach(K, ...q), 3.5, reach(K, ...q), 4, [58, 74]), look: at(t, 0.3, 0, 0.7, -0.8, 1.6, -0.8, 2.1, 0.8, 3.4, 0.8, 4, 0), face: within(t, 1.2, 2) || within(t, 2.9, 3.9) ? 'open' : 'smile' });
      if (t < 1.2) A.pic(0, 270, fall(t, 0, 1.2, -60, 240), 120, sin(t * 5) * 0.2);
      if (t > 1.3 && t < 2.9) A.pic(1, 530, fall(t, 1.4, 2.9, -70, 240), 124, sin(t * 5) * 0.2);
      A.pic(2, 120, fall((t + 1.6) % 4.4, 0, 3.4, -70, 580), 104, 0.1); A.pic(3, 690, fall((t + 3) % 4.4, 0, 3.4, -70, 580), 104, -0.1);
      spark(c, t, 1.2, ...p); score(c, t, 1.2, '+10', 278, 180); spark(c, t, 2.9, ...q); score(c, t, 2.9, '+11', 522, 180); } },
    { say: '폭탄은 만지면 안 돼요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const d = at(t, 0.5, 0, 1.2, 1, 2.3, 1, 2.9, 0);
      kid(c, { x: 400 - d * 70, y: 470, s: 1.12, shirt: BLUE, lean: -d * 0.24, L: [-58 - d * 14, 74 - d * 50], R: [58 - d * 40, 74 - d * 60], look: d, face: d > 0.4 ? 'oh' : 'smile', tilt: -d * 0.1 });
      const y = fall(t, 0.2, 2.6, -80, 580); if (t < 2.6) bomb(c, 520, y, 54, t);
      if (within(t, 1, 2.3)) cross(c, 640, 180, 34, pop(t, 1)); if (t > 2.7) score(c, t, 2.7, '휴~', 400, 190, 46, '#fff'); } },
    { say: '연달아 잡으면 점수가 더 커져요!', sec: 4, draw(c, t, A) {
      A.bg(); const K = { x: 400, y: 470, s: 1.12 }, hits = [[0.8, 280, 250], [1.4, 520, 240], [2, 300, 190], [2.6, 500, 190]];
      kid(c, { ...K, shirt: BLUE, L: at(t, 0.3, [-58, 74], 0.8, reach(K, 280, 250), 1.4, reach(K, 300, 250), 2, reach(K, 300, 200), 3.2, reach(K, 300, 200), 3.8, [-58, 74]), R: at(t, 0.8, [58, 74], 1.4, reach(K, 520, 240), 2, reach(K, 510, 250), 2.6, reach(K, 500, 200), 3.2, reach(K, 500, 200), 3.8, [58, 74]), face: 'open' });
      hits.forEach(([a, x, y], i) => { if (t < a) A.pic(i, x, fall(t, a - 1.1, a, -90, y), 116, sin(t * 6 + i) * 0.2); spark(c, t, a, x, y, 1 + i * 0.12); score(c, t, a, ['+10', '+12', '+14', '+16'][i], x, y - 60, 38 + i * 6); });
      const n = [0, 10, 22, 36, 52][hits.filter((h) => t >= h[0]).length]; box(c, 320, 22, 160, 66, 33, '#fff'); star(c, 358, 55, 19); word(c, String(n), 418, 58, 40, INK, 1, 0); } },
    { say: '폰은 손가락으로 톡 눌러요!', sec: 3.6, draw(c, t, A) { phone(c, (c, w, h) => {
      A.bgIn(0, 0, w, h); if (t < 1.1) A.pic(1, 180, fall(t, -0.4, 1.1, -60, 180), 104); if (t < 2.4) A.pic(0, 390, fall(t, 0.8, 2.4, -60, 190), 104); A.pic(2, 500, fall((t + 1) % 3.6, 0, 3, -60, 400), 84); spark(c, t, 1.1, 180, 180); spark(c, t, 2.4, 390, 190); score(c, t, 1.1, '+10', 180, 110); score(c, t, 2.4, '+11', 390, 120); });
      const p = at(t, 0.4, [420, 400], 1, [300, 262], 1.4, [300, 262], 2.2, [510, 272], 2.8, [510, 272], 3.5, [420, 400]); finger(c, p[0], p[1], tap(t, 1.1, 2.4)); } },
  ],
  tongtong: [
    { say: '둘이 나란히 서면 손이 라켓이 돼요!', sec: 4, draw(c, t) {
      court(c); c.setLineDash([16, 14]); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(400, 20); c.lineTo(400, 290); c.stroke(); c.setLineDash([]);
      const h = t > 1.2, a = at(t, 0.6, [58, 74], 1.2, [86, 6]), b = at(t, 0.6, [-58, 74], 1.2, [-86, 6]);
      kid(c, { x: 210, y: 456, s: 1.12, who: 'dad', shirt: BLUE, pants: '#2b2f55', R: [a[0], a[1] + sin(t * 5) * 5], face: h ? 'open' : 'smile', hold: h ? { Runder: racket } : {} }); kid(c, { x: 596, y: 456, s: 1.06, shirt: RED, L: [b[0], b[1] + sin(t * 5 + 1) * 5], face: h ? 'open' : 'smile', hold: h ? { Lunder: racket } : {} });
      spark(c, t, 1.2, 330, 300, 1.2); spark(c, t, 1.2, 480, 310, 1.2); } },
    { say: '공이 오면 팔을 휘둘러 쳐요!', sec: 3.6, draw(c, t) {
      court(c); const q = t % 1.8, right = t < 1.8;
      const sw = (on) => (on ? at(q, 0, [80, -10], 0.12, [70, -50], 0.5, [92, 20], 1.2, [96, 34], 1.7, [86, 10]) : at(q, 0, [86, 10], 1.2, [96, 34], 1.65, [96, 26], 1.8, [80, -10]));
      const l = sw(right), r = sw(!right);
      kid(c, { x: 170, y: 456, s: 1.12, who: 'dad', shirt: BLUE, pants: '#2b2f55', R: l, look: 0.8, hold: { Runder: racket } }); kid(c, { x: 640, y: 456, s: 1.06, shirt: RED, L: [-r[0], r[1]], look: -0.8, face: 'open', hold: { Lunder: racket } });
      const P = [322, 270], Q = [488, 284], b = right ? arc(q, 0, 1.8, P, Q, 150) : arc(q, 0, 1.8, Q, P, 150); tennis(c, b[0], b[1], 19); spark(c, q, 0, ...(right ? P : Q), 0.9); if (q < 0.7) word(c, '팡!', right ? 330 : 480, 160 - q * 30, 46, YELLOW, pop(q, 0)); } },
    { say: '세게 휘두르면 스매시가 돼요!', sec: 3.4, draw(c, t) {
      court(c); const hit = 1.3; if (within(t, hit, hit + 0.25)) c.translate(sin(t * 90) * 6, 0);
      kid(c, { x: 610, y: 456, s: 1.14, shirt: RED, L: at(t, 0.5, [-80, 10], 1, [-26, -92], 1.18, [-30, -90], 1.38, [-92, 34], 2.4, [-92, 40], 3.2, [-80, 10]), lean: at(t, 0.5, 0, 1, 0.14, 1.38, -0.2, 2.2, -0.12, 3, 0), look: -0.8, face: t > 1 ? 'open' : 'smile', hold: { Lunder: racket } });
      kid(c, { x: 180, y: 456, s: 1.12, who: 'dad', shirt: BLUE, pants: '#2b2f55', R: at(t, 1.3, [80, 20], 1.6, [40, -60], 3, [70, 30]), look: 0.8, face: t > 1.3 && t < 2.8 ? 'oh' : 'smile', lean: at(t, 1.3, 0, 1.6, -0.2, 2.8, 0), hold: { Runder: racket } });
      const b = t < hit ? arc(t, 0, hit, [330, 260], [478, 236], 130) : [478 - (t - hit) * 1000, 236 + (t - hit) * 330]; if (t > hit && b[0] > -200) { for (let i = 5; i > 0; i--) { c.globalAlpha = 0.16 * (6 - i); disc(c, b[0] + i * 26, b[1] - i * 9, 19 - i * 2, i % 2 ? '#ff922b' : YELLOW, 0); } c.globalAlpha = 1; } if (b[0] > -40) tennis(c, b[0], b[1], 19); spark(c, t, hit, 478, 236, 1.6); if (t > hit) word(c, '스매시!', 400, 120, 70, YELLOW, pop(t, hit)); } },
    { say: '폰은 내 쪽 화면을 눌러요!', sec: 3.6, draw(c, t) { const q = t % 1.8, right = t < 1.8; phone(c, (c) => {
      c.scale(0.7, 0.66); court(c); const P = [210, 330], Q = [600, 330], b = right ? arc(q, 0, 1.8, P, Q, 220) : arc(q, 0, 1.8, Q, P, 220); for (const [p, a] of [[P, -PI / 2 - 0.2], [Q, -PI / 2 + 0.2]]) { c.save(); c.translate(p[0], p[1] + 60); c.rotate(a); racket(c); c.restore(); } tennis(c, b[0], b[1], 22); spark(c, q, 0, ...(right ? P : Q)); });
      finger(c, 268, 352, tap(t, 0, 3.6), 0.86); finger(c, 540, 352, tap(t, 1.8), 0.86); } },
  ],
  ppeong: [
    { say: '손으로 찰 곳을 골라요!', sec: 4, draw(c, t) {
      goal(c); const K = { x: 400, y: 492, s: 0.82 }, bx = [246, 400, 554], on = t > 1.7;
      ['왼쪽', '가운데', '오른쪽'].forEach((s, i) => { const y = (i === 1 ? 250 : 290) + sin(t * 3 + i) * 5, hot = on && i === 0; { c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(bx[i], y + 38); c.lineTo(bx[i] + 4, y + 66); c.stroke(); } disc(c, bx[i], y, hot ? 48 : 41, hot ? YELLOW : ['#ff8787', '#8ce99a', '#74c0fc'][i], 5); word(c, s, bx[i], y + 2, 25, INK, 1, 0); });
      soccer(c, 470, 472, 23, 0); kid(c, { ...K, back: true, shirt: RED, L: at(t, 0.7, [-58, 74], 1.5, reach(K, 296, 326), 3.2, reach(K, 296, 326), 3.8, [-58, 74]) });
      if (within(t, 1.1, 1.7)) { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(246, 290, 56, -PI / 2, -PI / 2 + (t - 1.1) / 0.6 * 6.28); c.stroke(); } spark(c, t, 1.7, 246, 290, 1.3); } },
    { say: '발로 공을 뻥 차요!', sec: 3.8, draw(c, t) {
      const hit = 1.1, k = clamp((t - hit) / 0.6), dv = at(t, hit, 0, hit + 0.45, 1); goal(c, 1, dv);
      if (k > 0) soccer(c, 440 + (232 - 440) * k, 462 + (112 - 462) * k - sin(k * PI) * 30, 26 - k * 12, t * 12);
      kid(c, { x: 400, y: 486, s: 1.02, back: true, shirt: RED, L: at(t, 0.6, [-58, 74], 1, [-80, 10], 1.6, [-70, 30], 2.2, [-60, -70]), R: at(t, 0.6, [58, 74], 1, [70, 50], 1.6, [80, 10], 2.2, [60, -70]), kick: t < 2 ? at(t, 0.5, [23, -6, 1], 0.9, [40, -14, 1.15], 1.1, [34, -38, 0.85], 1.5, [30, -44, 0.8], 1.9, [23, -6, 1]) : null, lean: at(t, 0.5, 0, 0.9, 0.12, 1.2, -0.12, 1.9, 0) });
      if (k <= 0) soccer(c, 440, 462, 26, 0); spark(c, t, hit, 440, 460, 1.1); if (t > hit && t < 1.8) word(c, '뻥!', 560, 380, 76, YELLOW, pop(t, hit)); spark(c, t, 1.75, 232, 112, 1.4); if (t > 1.9) word(c, '골!', 400, 160, 110, YELLOW, pop(t, 1.9)); } },
    { say: '구석에 넣으면 점수를 더 받아요!', sec: 3.6, draw(c, t) {
      const hit = 0.8, k = clamp((t - hit) / 0.6); goal(c, -1, at(t, hit, 0, hit + 0.45, 1));
      for (const x of [214, 586]) star(c, x, 104, 25 + sin(t * 6) * 4, YELLOW, sin(t * 3) * 0.2);
      kid(c, { x: 400, y: 486, s: 1.02, back: true, who: 'girl', shirt: PINK, L: at(t, 0.5, [-70, 20], 1.6, [-70, 30], 2.1, [-60, -70]), R: at(t, 0.5, [70, 50], 1.6, [80, 10], 2.1, [60, -70]), kick: t < 1.7 ? at(t, 0.2, [23, -6, 1], 0.6, [40, -14, 1.15], 0.8, [34, -38, 0.85], 1.2, [30, -44, 0.8], 1.6, [23, -6, 1]) : null });
      soccer(c, 440 + (586 - 440) * k, 462 + (104 - 462) * k - sin(k * PI) * 30, 26 - k * 12, k * 9); spark(c, t, 1.4, 586, 104, 1.6); score(c, t, 1.45, '+100', 420, 170, 60, '#fff'); score(c, t, 2.1, '구석 +50', 420, 170, 60); } },
    { say: '폰은 공을 위로 쓱 밀어요!', sec: 3.4, draw(c, t) { const k = clamp((t - 1.5) / 0.5); phone(c, (c, w) => {
      c.save(); c.scale(0.7, 0.66); goal(c, 1, at(t, 1.5, 0, 1.9, 1)); c.restore(); disc(c, w * 0.27, 190, 28, t > 0.6 ? YELLOW : '#ff8787'); disc(c, w * 0.5, 190, 22, '#8ce99a'); disc(c, w * 0.73, 190, 28, '#74c0fc'); word(c, '왼쪽', w * 0.27, 191, 19, INK, 1, 0); soccer(c, 280 + (162 - 280) * k, 276 + (76 - 276) * k, 24 - k * 9, k * 9); spark(c, t, 0.6, w * 0.27, 190); spark(c, t, 2, 162, 76, 1.3); });
      if (t > 2) word(c, '골!', 400, 210, 90, YELLOW, pop(t, 2)); const p = at(t, 0.2, [330, 380], 0.55, [271, 274], 0.75, [271, 274], 1.2, [400, 366], 1.4, [400, 366], 1.7, [370, 262], 2.4, [420, 380]); finger(c, p[0], p[1], t < 1 ? tap(t, 0.6) : at(t, 1.2, 0, 1.35, 1, 1.65, 1, 1.8, 0)); } },
  ],
  ttak: [
    { say: '손을 머리 위로 들었다가 던져요!', sec: 3.8, draw(c, t, A) {
      field(c); const rel = 1.7, up = within(t, 0.9, 1.6);
      kid(c, { x: 300, y: 470, s: 1.2, shirt: BLUE, R: at(t, 0.3, [58, 74], 0.9, [50, -96], 1.55, [54, -96], 1.8, [40, 66], 2.6, [40, 74], 3.4, [58, 74]), lean: at(t, 0.9, 0, 1.5, 0.08, 1.8, -0.1, 2.6, 0), face: t > rel ? 'open' : 'smile', hold: t < rel ? { R: (c) => baseball(c, 18, 0, 15) } : {} });
      A.pic(1, 640, 330, at(t, 2.3, 150, 2.4, 174, 2.6, 150), 0); const k = clamp((t - rel) / 0.65); if (k > 0) baseball(c, 366 + (640 - 366) * k, 200 + (330 - 200) * k - sin(k * PI) * 50, 16 + k * 4, t * 14); spark(c, t, 2.35, 640, 330, 1.4);
      if (up) { ring(c, 366, 206, 38 + sin(t * 14) * 4, '#3ddc68', 9); word(c, '준비!', 470, 170, 40, '#8ce99a', pop(t, 0.9)); } if (t > rel && t < 2.3) word(c, '휙!', 470, 170, 56, '#fff', pop(t, rel)); if (t > 2.35) word(c, '스트라이크!', 560, 170, 46, YELLOW, pop(t, 2.35)); } },
    { say: '공이 오면 몸 앞으로 휘둘러요!', sec: 3.6, draw(c, t) {
      field(c); const hit = 1.5, K = { x: 300, y: 470, s: 1.2 };
      kid(c, { ...K, shirt: RED, R: at(t, 0, [78, -34], 1.2, [80, -40], 1.42, [84, 10], 1.6, [40, 40], 2.4, [20, 36], 3.4, [78, -34]), L: at(t, 0, [30, -10], 1.2, [30, -14], 1.6, [0, 48], 2.4, [-10, 40], 3.4, [30, -10]), lean: at(t, 1.1, 0.1, 1.6, -0.12, 2.6, 0), look: 0.8, face: t > hit ? 'open' : 'smile',
        hold: { Runder: (c) => { c.save(); c.rotate(at(t, 1.2, -0.7, 1.45, 0, 1.65, 1.1, 2.4, 1.3, 3.4, -0.7)); bat(c); c.restore(); } } });
      const k = clamp((t - 0.5) / (hit - 0.5)); if (t > 0.5 && t < hit) baseball(c, 780 + (478 - 780) * k, 240 + 112 * k, 12 + k * 6, -t * 12); if (t >= hit) baseball(c, 478 + (t - hit) * 560, 352 - (t - hit) * 520, 18, t * 14);
      spark(c, t, hit, 478, 352, 1.6); if (t > hit) word(c, '딱!', 560, 180, 96, YELLOW, pop(t, hit)); } },
    { say: '멀리 날아간 만큼 점수예요!', sec: 3.6, draw(c, t) {
      const k = clamp(t / 2.4), e = 1 - (1 - k) ** 1.6; field(c, e * 1300); const y = 340 - sin(k * PI) * 230; c.save(); c.globalAlpha = 0.25; c.fillStyle = INK; c.beginPath(); c.ellipse(400, 420, 30, 8, 0, 0, 7); c.fill(); c.restore();
      if (k < 1) for (let i = 1; i < 6; i++) { c.globalAlpha = 0.5 - i * 0.08; disc(c, 400 - i * 34, y + cos(k * PI) * i * 20, 22 - i * 3, '#fff', 0); } c.globalAlpha = 1; baseball(c, 400, k < 1 ? y : 404, 28, t * 9);
      word(c, `${Math.round(e * 128)}m`, 400, k < 1 ? 440 : 250, k < 1 ? 62 : 120, k < 1 ? '#fff' : YELLOW, k < 1 ? 1 : pop(t, 2.4)); if (k >= 1) { spark(c, t, 2.4, 250, 250, 2); spark(c, t, 2.5, 560, 250, 2); } } },
    { say: '폰은 공을 톡 눌러요!', sec: 3.2, draw(c, t) { const hit = 1.4; phone(c, (c) => {
      c.save(); c.scale(0.7, 0.66); field(c); c.restore(); ring(c, 280, 190, at(t, 0.2, 110, hit, 36), '#fff', 7); const k = clamp((t - 0.3) / (hit - 0.3)); if (t < hit) baseball(c, 280, 110 + 80 * k, 8 + k * 24, t * 9); else baseball(c, 280 + (t - hit) * 330, 190 - (t - hit) * 330, 26, t * 12); spark(c, t, hit, 280, 190, 1.5); });
      if (t > hit) word(c, '딱!', 260, 160, 80, YELLOW, pop(t, hit)); const p = at(t, 0.6, [480, 380], 1.3, [400, 272], 1.7, [400, 272], 2.8, [480, 380]); finger(c, p[0], p[1], tap(t, hit)); } },
  ],
  kkomjjak: [
    { say: '술래가 노래하면 앞으로 가요!', sec: 3.8, draw(c, t, A) {
      A.bg(); A.pic(0, 400, 118 + sin(t * 5) * 3, 150); const k = clamp(t / 3.6);
      for (const [x, who, sh, d] of [[290, 'girl', ORANGE, 0.5], [510, 'boy', GREEN, 0]]) kid(c, { x: x + (400 - x) * k * 0.42, y: 480 - k * 130, s: 1 - k * 0.34, who, shirt: sh, back: true, step: t * 9 + d, L: [-56 + sin(t * 9 + d) * 12, 58], R: [56 + sin(t * 9 + d) * 12, 58] });
      word(c, '♪ 무궁화 꽃이~', 400, 32, 38, '#fff', 1 + sin(t * 8) * 0.03); } },
    { say: '내 색 별을 잡으면 더 빨리 가요!', sec: 3.8, draw(c, t, A) {
      A.bg(); A.pic(0, 400, 118 + sin(t * 5) * 3, 150); const K = { x: 400, y: 476, s: 1.1 }, b = t > 2.4 ? clamp((t - 2.4) / 1.2) : 0;
      const k2 = { x: 400, y: 476 - b * 140, s: 1.1 - b * 0.4 };
      if (b) { c.globalAlpha = 0.6; c.lineWidth = 8; c.strokeStyle = '#fff'; for (const q of [-90, -40, 40, 90]) { c.beginPath(); c.moveTo(400 + q, 488); c.lineTo(400 + q * 0.8, 430); c.stroke(); } c.globalAlpha = 1; }
      kid(c, { ...k2, back: true, shirt: GREEN, step: t * (b ? 16 : 8), L: at(t, 0.5, [-58, 60], 1.05, reach(K, 296, 270), 1.5, [-58, 60]), R: at(t, 1.5, [58, 60], 2.05, reach(K, 510, 250), 2.6, [58, 60]) });
      if (t < 1.05) star(c, 290, 262, 32 * pop(t, 0.1), GREEN, sin(t * 4) * 0.2); if (t < 2.05) star(c, 516, 242, 32 * pop(t, 0.7), GREEN, sin(t * 4) * 0.2); star(c, 170, 330, 24, ORANGE, 0.2); spark(c, t, 1.05, 290, 262); spark(c, t, 2.05, 516, 242); if (b) word(c, '슝!', 580, 330, 62, YELLOW, pop(t, 2.4)); } },
    { say: '돌아보면 꼼짝 말아요!', sec: 4.6, draw(c, t, A) {
      A.bg(); const f = t < 0.7 ? 0 : t < 0.95 ? 1 : 2; A.pic(f, 400, 118, 150); const stop = t > 0.95, mv = stop && t < 3.2;
      if (stop) { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(385, 100); c.lineTo(120, 500); c.lineTo(680, 500); c.lineTo(415, 100); c.fill(); c.restore(); }
      const wob = mv ? sin(t * 22) * 0.12 : 0, bk = t > 3.2 ? clamp((t - 3.2) / 0.5) : 0;
      kid(c, { x: 520, y: 450, s: 0.98, shirt: GREEN, back: !stop, step: stop ? 0 : t * 9, L: stop ? [-70, -44] : [-56, 58], R: stop ? [62, 20] : [56, 58], face: 'shut' });
      if (bk < 1) kid(c, { x: 280 - bk * 80, y: 450 + bk * 200, s: 0.98, who: 'girl', shirt: ORANGE, back: !stop, step: stop ? 0 : t * 9, lean: wob, L: stop ? [-80, wob * 160] : [-56, 58], R: stop ? [80, -wob * 160] : [56, 58], face: 'oh' });
      if (mv) { const g = clamp((t - 1.3) / 1.8); box(c, 222, 196, 116, 24, 12, '#fff', 4); box(c, 226, 200, 108 * g + 0.1, 16, 8, '#ff4d5e', 0); } if (stop) word(c, '꼼짝!', 400, 32, 50, YELLOW, pop(t, 0.95)); if (t > 3.2) word(c, '앗!', 250, 330, 62, '#ff8787', pop(t, 3.2)); if (t > 1.8) { disc(c, 610, 250, 28 * pop(t, 1.8), '#3ddc68'); if (t > 2) { c.lineWidth = 9; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath(); c.moveTo(597, 251); c.lineTo(607, 261); c.lineTo(624, 241); c.stroke(); } } } },
    { say: '폰은 별을 누르고, 돌아보면 손을 떼요!', sec: 4, draw(c, t, A) { const stop = t > 2.1; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(stop ? 2 : 0, 280, 84, 104); kid(c, { x: 280, y: 312, s: 0.62, shirt: GREEN, back: !stop, step: stop ? 0 : t * 10 }); if (t < 0.8) star(c, 180, 210, 27, GREEN, sin(t * 4) * 0.2); if (t < 1.6) star(c, 390, 220, 27, GREEN, sin(t * 4) * 0.2); spark(c, t, 0.8, 180, 210); spark(c, t, 1.6, 390, 220); });
      if (stop) word(c, '손 떼기!', 400, 452, 60, YELLOW, pop(t, 2.1)); const p = at(t, 0.2, [360, 390], 0.7, [300, 292], 0.95, [300, 292], 1.5, [510, 302], 1.7, [510, 302], 2.1, [660, 400]); finger(c, p[0], p[1], tap(t, 0.8, 1.6)); } },
  ],
  pongpong: [
    { say: '자기 색 자리에 서요!', sec: 3.6, draw(c, t, A) {
      A.bg(); mat(c, 250, 452, RED); mat(c, 550, 452, BLUE); const k = at(t, 0.2, 0, 1.4, 1), w = k < 1 ? t * 10 : 0;
      kid(c, { x: 90 + 160 * k, y: 452, s: 1.12, who: 'dad', shirt: RED, pants: '#2b2f55', step: w, R: t > 1.6 ? [74, -60 + sin(t * 9) * 10] : [58, 74], L: [-58, 74], face: t > 1.5 ? 'open' : 'smile', look: k < 1 ? 0.7 : 0 }); kid(c, { x: 710 - 160 * k, y: 452, s: 1, who: 'girl', shirt: BLUE, step: w, L: t > 1.8 ? [-74, -60 + sin(t * 9) * 10] : [-58, 74], face: t > 1.5 ? 'open' : 'smile', look: k < 1 ? -0.7 : 0 }); spark(c, t, 1.4, 250, 440, 1.2); spark(c, t, 1.4, 550, 440, 1.2); } },
    { say: '풍선을 톡톡 쳐 올려요!', sec: 4, draw(c, t, A) {
      A.bg(); mat(c, 250, 456, RED); mat(c, 550, 456, BLUE); const q = t % 2, right = t < 2; const Kl = { x: 250, y: 456, s: 1.12 * 1 }, up = (on, sgn) => (on ? at(q, 0, [44 * sgn, -100], 0.25, [48 * sgn, -112], 0.7, [60 * sgn, 30], 1.4, [60 * sgn, 60]) : at(q, 1.2, [60 * sgn, 60], 1.75, [50 * sgn, -30], 2, [44 * sgn, -100]));
      kid(c, { ...Kl, who: 'dad', shirt: RED, pants: '#2b2f55', R: up(right, 1), look: 0.6, face: 'open' }); kid(c, { x: 550, y: 456, s: 1.12, who: 'girl', shirt: BLUE, L: up(!right, -1), look: -0.6, face: 'open' });
      const P = [306, 216], Q = [494, 216], b = right ? arc(q, 0, 2, P, Q, 96) : arc(q, 0, 2, Q, P, 96); A.pic(0, b[0], b[1] - 40, 130, sin(t * 3) * 0.12); spark(c, q, 0, ...(right ? P : Q), 0.9); word(c, `${right ? 7 : 8}번`, 400, 440, 46, '#fff', 1 + 0.3 * clamp(1 - q * 5)); } },
    { say: '바닥에 닿으면 펑! 하트가 줄어요', sec: 3.6, draw(c, t, A) {
      A.bg(); const hit = 1.7; kid(c, { x: 230, y: 456, s: 1.1, shirt: RED, R: at(t, 0.6, [58, 74], 1.5, [92, 24], 2.6, [92, 30], 3.2, [58, 74]), lean: at(t, 0.6, 0, 1.5, 0.22, 2.5, 0.2, 3.2, 0), look: 0.9, face: t > 1 ? 'oh' : 'smile' });
      if (t < hit) A.pic(0, 500 + sin(t * 3) * 14, fall(t, -0.6, hit, 40, 400), 136); else if (t < 2.5) A.pic(5, 500, 400, 150 + (t - hit) * 90); if (t > hit) word(c, '펑!', 500, 270, 90, '#fff', pop(t, hit));
      for (let i = 0; i < 3; i++) heart(c, 610 + i * 62, 60, 23 * (i === 2 && t > hit ? 1 : 1 + 0.05 * sin(t * 5)), i === 2 && t > hit ? '#e9ecf5' : '#ff4d5e'); } },
    { say: '폰은 풍선을 톡 눌러요!', sec: 3.4, draw(c, t, A) { const q = t % 1.7; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); const y = 190 - 4 * 110 * (q / 1.7) * (1 - q / 1.7); A.pic(3, 270 + sin(t * 1.85) * 30, y, 118, sin(t * 3) * 0.1); A.pic(2, 440, 90 + sin(t * 2) * 20, 84); spark(c, q, 0, 270, 210); });
      const p = at(q, 0, [390, 296], 0.3, [390, 296], 0.8, [440, 372], 1.2, [440, 372], 1.7, [390, 296]); finger(c, p[0], p[1], Math.max(tap(q, 0), tap(q, 1.7))); } },
  ],
  wajang: [
    { say: '내려오는 블록을 손으로 받아요!', sec: 3.6, draw(c, t, A) {
      A.bg(); const K = { x: 330, y: 466, s: 1.15 }, g = 1.6, y = at(t, 0, -60, g, 184), h = at(t, g, [0, 0], 2.4, [16, -4], 3.4, [16, -4]);
      kid(c, { ...K, shirt: BLUE, L: at(t, 0.6, [-58, 74], g, reach(K, 274, 226), 3.4, reach(K, 290, 222)), R: at(t, 0.6, [58, 74], g, reach(K, 386, 226), 3.4, reach(K, 402, 222)), look: 0, face: t > g ? 'open' : 'smile' });
      if (t < g + 0.25) { c.save(); c.globalAlpha = t < g ? 1 : 1 - (t - g) * 4; A.pic(6, 330, y - 90, 150, sin(t * 3) * 0.05); c.restore(); } A.pic(0, 330 + h[0], y + h[1], 176, t < g ? sin(t * 3) * 0.05 : 0); spark(c, t, g, 330, 190, 1.4);
      A.pic(3, 620, 430, 176); } },
    { say: '탑 위에 올리고 가만히 있어요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const drop = 2.2, x = at(t, 0.2, 350, 1.3, 592), K = { x: at(t, 0.2, 350, 1.3, 536), y: 466, s: 1.15 }, by = t < drop ? 184 : at(t, drop, 184, drop + 0.2, 270);
      for (const [i, yy] of [[3, 430], [4, 350]]) A.pic(i, 640, yy, 176); kid(c, { ...K, shirt: BLUE, step: t < 1.3 ? t * 9 : 0, L: at(t, 0, reach(K, x - 60, 226), drop, reach(K, x - 60, 226), 2.6, [-70, -40], 3.6, [-74, -64]), R: at(t, 0, reach(K, x + 10, 226), drop, reach(K, x + 10, 226), 2.6, [30, -80], 3.6, [40, -84]), look: 0.8, face: t > drop ? 'open' : 'smile' }); A.pic(0, t < drop ? x + (x - 350) * 0.2 : 640, by, 176);
      if (within(t, 1.3, drop)) { c.lineWidth = 10; c.strokeStyle = '#fff'; c.beginPath(); c.arc(640, 90, 26, -PI / 2, -PI / 2 + (t - 1.3) / 0.9 * 6.28); c.stroke(); } spark(c, t, drop + 0.15, 640, 290, 1.3); if (t > drop + 0.15) word(c, '툭!', 650, 170, 64, YELLOW, pop(t, drop + 0.15)); } },
    { say: '탑이 흔들리면 몸을 반대로 기울여요!', sec: 4, draw(c, t, A) {
      A.bg(); const a = at(t, 0, 0, 0.9, 0.2, 1.5, 0.22, 2.4, 0, 4, 0) + sin(t * 14) * at(t, 0, 0.03, 2.3, 0.02, 2.6, 0), b = at(t, 0.9, 0, 1.6, -0.34, 2.6, -0.3, 3.2, 0);
      c.save(); c.translate(400, 470); for (let i = 0; i < 5; i++) A.pic([3, 4, 0, 1, 2][i], sin(a) * i * 78 * (0.4 + i * 0.16), -36 - i * 76 * cos(a * 0.6), 168, a * (0.3 + i * 0.2)); c.restore();
      kid(c, { x: 170, y: 466, s: 1.1, who: 'dad', shirt: RED, pants: '#2b2f55', lean: b, L: [-84, 0], R: [80, 0], face: t < 2.5 ? 'oh' : 'open' }); kid(c, { x: 640, y: 466, s: 1.05, who: 'girl', shirt: YELLOW, lean: b, L: [-80, 0], R: [84, 0], face: t < 2.5 ? 'oh' : 'open' }); if (t > 2.6) word(c, '휴, 살았다!', 400, 50, 50, YELLOW, pop(t, 2.6)); else word(c, '흔들흔들~', 400, 50, 46, '#fff', 1 + sin(t * 9) * 0.04); } },
    { say: '다 쌓으면 와장창 무너뜨려요!', sec: 3.6, draw(c, t, A) {
      A.bg(); const hit = 1.1; for (let i = 0; i < 6; i++) { const k = Math.max(0, t - hit), s = [-1, 1, -0.6, 0.8, -1.2, 0.5][i], y0 = 434 - i * 70; A.pic(i, 400 + s * k * 330, Math.min(440, y0 - k * 260 + k * k * 620), 158, s * k * 5); }
      const L = at(t % 0.8, 0, [-80, -60], 0.4, [-90, 30], 0.8, [-80, -60]), R = at(t % 0.8, 0, [90, 30], 0.4, [80, -60], 0.8, [90, 30]); kid(c, { x: 170, y: 466, s: 1.1, who: 'dad', shirt: RED, pants: '#2b2f55', L, R, face: 'open' }); kid(c, { x: 640, y: 466, s: 1.05, who: 'girl', shirt: YELLOW, L, R, face: 'open' });
      if (within(t, hit, hit + 0.35)) A.pic(7, 400, 270, 320 + (t - hit) * 500, t); spark(c, t, hit, 400, 260, 2.4); if (t > hit) word(c, '와장창!', 400, 100, 96, YELLOW, pop(t, hit)); } },
    { say: '폰은 손가락으로 끌어요!', sec: 3.6, draw(c, t, A) { const p = at(t, 0.6, [170, 90], 1.8, [380, 134]), y = t > 2 ? at(t, 2, 134, 2.2, 164) : p[1]; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(3, 380, 280, 128); A.pic(4, 380, 222, 128); if (t < 0.6) A.pic(6, 170, 24, 104); A.pic(0, p[0], y, 128); spark(c, t, 2.2, 380, 190, 1.1); }); finger(c, 120 + p[0], 81 + p[1] + (t > 2.1 ? 40 : 0), t < 2 && t > 0.4 ? 1 : 0); } },
  ],
  ting: [
    { say: '별똥별이 오는 쪽으로 팔을 뻗어요!', sec: 4, draw(c, t, A) {
      A.bg(); const K = { x: 400, y: 480, s: 1.2 }, q = t % 2, r = t >= 2, sg = r ? 1 : -1, hit = 1.15, S = [400 + sg * 150, 300], arm = at(q, 0.4, [58 * sg, 74], 0.9, [121 * sg, -10], 1.6, [121 * sg, -10], 1.95, [58 * sg, 74]);
      kid(c, { ...K, shirt: RED, [r ? 'R' : 'L']: arm, look: sg * at(q, 0.1, 0, 0.4, 0.9, 1.6, 0.9, 1.9, 0), face: q > hit ? 'open' : 'smile' });
      if (within(q, 0.8, 1.75)) { c.save(); c.translate(400, 312); c.scale(sg, 1); for (const [lw, s] of [[24, INK], [14, '#5ff0ff']]) { c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = s; c.beginPath(); c.arc(0, 0, 148, -0.55, 0.5); c.stroke(); } c.restore(); }
      const k = clamp((q - 0.1) / (hit - 0.1)); const m = q < hit ? [400 + sg * (460 - 270 * k), 110 + 190 * k] : [400 + sg * (190 + (q - hit) * 640), 300 - (q - hit) * 560]; A.pic(r ? 1 : 0, m[0], m[1], 112, q * 4 * sg); spark(c, q, hit, S[0] + sg * 14, S[1], 1.5); if (q > hit) word(c, '팅!', S[0], 130, 84, YELLOW, pop(q, hit)); } },
    { say: '큰 별똥별은 두 팔을 엑스자로 막아요!', show: '큰 별똥별은 두 팔 X자로 막아요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const hit = 1.9, X = at(t, 0.6, 0, 1.2, 1, 2.8, 1, 3.3, 0); if (within(t, hit, hit + 0.3)) c.translate(sin(t * 90) * 8, 0);
      const y = t < hit ? at(t, 0, -120, hit, 78) : 78 - (t - hit) * 700; kid(c, { x: 400, y: 482, s: 1.24, shirt: RED, crossed: X, face: t < 0.7 ? 'oh' : t < hit ? 'shut' : 'open' });
      if (within(t, 1, 2.8)) { ring(c, 400, 320, 178, INK, 24); ring(c, 400, 320, 178, YELLOW, 13); } A.pic(3, 400, y, 230, sin(t * 8) * 0.06); if (within(t, hit, hit + 0.4)) A.pic(4, 400, 140, 260 + (t - hit) * 400); spark(c, t, hit, 400, 150, 2.2); if (t > hit) word(c, '쾅!', 610, 170, 104, YELLOW, pop(t, hit)); } },
    { say: '막은 별똥별이 우주선 연료가 돼요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const go = at(t, 1.7, 0, 3, 1), n = Math.min(3, Math.floor(t / 0.5)); A.pic(6, 670, 380, 170); A.pic(5, 190 + go * 330, 300 - sin(go * PI) * 120, 200, go > 0 && go < 1 ? 1.1 : 0);
      for (let i = 0; i < 3; i++) { const k = (t - i * 0.5) / 0.5; if (k > 0 && k < 1) A.pic(i, 520 - 330 * k, 60 + i * 50 + 220 * k, 80 * (1 - k * 0.5), t * 6); spark(c, t, i * 0.5 + 0.5, 190, 290, 0.9); } box(c, 70, 432, 240, 34, 17, '#fff'); box(c, 77, 439, Math.max(14, 226 * n / 3), 20, 10, ORANGE, 0); if (t > 3) word(c, '도착!', 560, 180, 76, YELLOW, pop(t, 3)); } },
    { say: '폰은 별똥별을 톡 눌러요!', sec: 3.4, draw(c, t, A) { const hit = 1.3; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(5, 280, 180, 110); if (t > hit - 0.15 && t < 2.2) for (const [lw, s] of [[19, INK], [11, '#5ff0ff']]) { c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = s; c.beginPath(); c.arc(280, 180, 92, -0.75, 0.35); c.stroke(); } const k = clamp((t - 0.1) / (hit - 0.1)); const m = t < hit ? [560 - 150 * k, 30 + 105 * k] : [410 + (t - hit) * 420, 135 - (t - hit) * 380]; A.pic(0, m[0], m[1], 80, t * 5); spark(c, t, hit, 384, 150, 1.3); });
      if (t > hit) word(c, '팅!', 330, 160, 70, YELLOW, pop(t, hit)); const p = at(t, 0.4, [600, 380], 1, [500, 232], 1.8, [500, 232], 2.8, [600, 380]); finger(c, p[0], p[1], at(t, 1, 0, 1.15, 1, 1.7, 1, 1.9, 0)); } },
  ],
  pudeok: [
    { say: '두 팔을 올렸다가 힘껏 내려요!', sec: 3.6, draw(c, t, A) {
      A.bg(); const q = t % 0.9, a = at(q, 0, [98, -72], 0.28, [98, 44], 0.9, [98, -72]), y = at(t, 0, 350, 3.3, 110) + at(q, 0, 8, 0.3, -10, 0.9, 8); kid(c, { x: 230, y: 474, s: 1.2, shirt: GREEN, L: [-a[0], a[1]], R: a, look: 0.7, face: 'open' });
      A.pic(q < 0.14 ? 1 : q < 0.42 ? 2 : 0, 560, y, 250); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#fff'; if (q > 0.12 && q < 0.6) for (const s of [-1, 1]) { c.beginPath(); c.arc(560 + s * 110, y + 40, 26, s > 0 ? -0.6 : PI - 0.6, s > 0 ? 0.6 : PI + 0.6); c.stroke(); } word(c, '푸덕!', 420, 90, 56, YELLOW, 0.8 + 0.3 * clamp(1 - q * 3)); } },
    { say: '팔을 벌리고 몸을 기울이면 돌아요!', sec: 4, draw(c, t, A) {
      A.bg(); const a = at(t, 0.3, 0, 1, -0.3, 1.8, -0.3, 2.6, 0.3, 3.4, 0.3, 4, 0), x = at(t, 0.5, 560, 1.8, 440, 2.4, 440, 3.6, 690); kid(c, { x: 210, y: 474, s: 1.2, shirt: GREEN, lean: a * 0.6, L: [-118, -a * 60], R: [118, a * 60], look: a * 3, face: 'open' }); A.pic(0, x, 210, 260, a * 1.4); if (t > 0.9 && t < 1.9) word(c, '← 슝~', 540, 90, 54, '#fff', pop(t, 0.9)); if (t > 2.6) word(c, '슝~ →', 540, 90, 54, '#fff', pop(t, 2.6)); } },
    { say: '고리 속으로 쏙 지나가요!', sec: 3.6, draw(c, t, A) {
      A.bg(); const hit = 1.6, k = clamp(t / hit), bx = at(t, 0, 300, 1.2, 400), s = 60 + k * k * 460; const back = t < hit; if (back) A.pic(5, 400, 200 + k * 30, s * 1.15); A.pic(t % 0.5 < 0.25 ? 0 : 2, bx, 250, 220, (400 - bx) * 0.002); if (!back && t < 2) { c.save(); c.globalAlpha = 1 - (t - hit) / 0.4; A.pic(5, 400, 230, s * 1.15 + (t - hit) * 900); c.restore(); }
      spark(c, t, hit, 400, 230, 2); score(c, t, hit, '+10', 400, 130, 70); if (t > 2.2) A.pic(3, 400 + (t - 2.2) * 20, 130, 150 * pop(t, 2.2), sin(t * 4) * 0.2); if (t > 2.4) word(c, '별은 30점!', 400, 420, 56, YELLOW, pop(t, 2.4)); } },
    { say: '폰은 톡 누르면 날갯짓해요!', sec: 3.2, draw(c, t, A) { const q = t % 0.8, y = 150 - at(q, 0, 0, 0.3, 34, 0.8, 0) ; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(4, 470, 130, 150); A.pic(q < 0.12 ? 1 : q < 0.35 ? 2 : 0, 250, y, 170); }); word(c, '푸덕!', 300, 130, 46, YELLOW, 0.8 + 0.3 * clamp(1 - q * 3)); finger(c, 520, 330, Math.max(tap(q, 0), tap(q, 0.8))); } },
  ],
  kkakkung: [
    { say: '두 손으로 얼굴을 가려요!', sec: 3.4, draw(c, t, A) {
      A.bg(); const k = at(t, 0.5, 0, 1.1, 1), b = 1 + 0.02 * sin(t * 6); A.pic(0, 610, 400 + (t > 1.4 ? sin(t * 20) * 3 : 0), 260 * b); kid(c, { x: 270, y: 474, s: 1.24, shirt: ORANGE, L: [-58 + k * 40, 74 - k * 130], R: [58 - k * 40, 74 - k * 130], face: 'smile', palm: 1 + k * 0.75 }); if (t > 1.4) word(c, '누구지?', 610, 210, 50, '#fff', pop(t, 1.4)); } },
    { say: '손을 열면 동물이 까꿍 나와요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const o = 0.9, k = at(t, 0.7, 1, 1.05, 0), up = pop(t, o + 0.2, 0.4); if (up > 0) { c.save(); c.translate(600, 380 - up * 150); c.rotate(sin(t * 4) * 0.05); box(c, -112, -112, 224, 224, 28, '#fff', 6); c.beginPath(); c.roundRect(-100, -100, 200, 200, 20); c.clip(); A.pic(2, 0, 0, 200); c.restore(); } A.pic(0, 600, 416, 260);
      kid(c, { x: 230, y: 474, s: 1.24, shirt: ORANGE, L: [-84 + k * 66, 0 - k * 56], R: [84 - k * 66, 0 - k * 56], face: k < 0.5 ? 'open' : 'smile', look: k < 0.5 ? 0.7 : 0, palm: 1 + k * 0.75 }); spark(c, t, o, 230, 240, 1.5); if (within(t, o, 1.6)) word(c, '짠!', 400, 120, 84, YELLOW, pop(t, o)); if (t > 1.6) word(c, '까꿍!', 400, 90, 84, YELLOW, pop(t, 1.6)); } },
    { say: '팔을 흔들면 나뭇잎이 날려요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const s = sin(t * 7); kid(c, { x: 400, y: 474, s: 1.24, shirt: ORANGE, L: [-74 + s * 14, -56 - s * 14], R: [74 + s * 14, -56 + s * 14], face: 'open', tilt: s * 0.06 }); for (let i = 0; i < 12; i++) { const y = ((t * 130 + i * 97) % 620) - 60, x = (i * 71 + 30) % 800 + sin(t * 2.4 + i) * 34; A.pic(4 + i % 3, x, y, 62, sin(t * 3 + i) * 0.8); } } },
    { say: '폰은 덤불을 톡 눌러요!', sec: 3.4, draw(c, t, A) { const o = 1, up = pop(t, o, 0.4); phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); if (up > 0) { c.save(); c.translate(300, 262 - up * 120); box(c, -74, -74, 148, 148, 20, '#fff', 5); c.beginPath(); c.roundRect(-66, -66, 132, 132, 14); c.clip(); A.pic(3, 0, 0, 132); c.restore(); } A.pic(0, 300, 270, 180); A.pic(1, 90, 280, 130); A.pic(1, 500, 284, 120); spark(c, t, o, 300, 262, 1.2); }); if (t > 1.3) word(c, '까꿍!', 420, 70, 70, YELLOW, pop(t, 1.3)); const p = at(t, 0.4, [560, 400], 0.9, [440, 346], 1.2, [440, 346], 2, [600, 400]); finger(c, p[0], p[1], tap(t, o)); } },
  ],
  ganada: [
    { say: '그림을 보고 소리를 잘 들어요!', sec: 3.6, draw(c, t, A) {
      A.bg(); box(c, 420, 90, 270, 250, 40, '#fff', 6); A.pic(0, 555, 215, 190 * (pop(t, 0.2) || 0.01), sin(t * 3) * 0.05); kid(c, { x: 220, y: 480, s: 1.2, shirt: ORANGE, R: at(t, 0.5, [58, 74], 1, [58, -52]), look: 0.8, tilt: 0.1, face: t > 1.8 ? 'open' : 'smile' }); if (t > 0.9) bubble(c, '사과!', 550, 410, 54, pop(t, 0.9), 555, 320, YELLOW); if (t > 1) { c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#fff'; for (let i = 0; i < 3; i++) { c.globalAlpha = clamp(((t * 2 - i * 0.4) % 2)); c.beginPath(); c.arc(400, 215, 26 + i * 24, PI - 0.7, PI + 0.7); c.stroke(); } c.globalAlpha = 1; } } },
    { say: '맞는 글자를 손으로 톡 잡아요!', sec: 4, draw(c, t, A) {
      A.bg(); const K = { x: 400, y: 484, s: 1.18 }, a = 1.1, b = 2.3; box(c, 290, 16, 220, 92, 26, '#fff', 5); A.pic(0, 346, 62, 74); word(c, (t > a ? '사' : '_') + (t > b ? '과' : '_'), 444, 66, 44, INK, 1, 0); kid(c, { ...K, shirt: ORANGE, L: at(t, 0.5, [-58, 74], a, reach(K, 262, 250), 1.6, [-58, 74]), R: at(t, 1.7, [58, 74], b, reach(K, 538, 250), 2.9, [58, 74]), look: at(t, 0.4, 0, 0.8, -0.8, 1.5, -0.8, 2, 0.8, 2.8, 0.8, 3.4, 0), face: t > b ? 'open' : 'smile' });
      const y = sin(t * 2.4) * 7; if (t < a) letter(c, '사', 236, 214 + y, 50, '#ffe066'); if (t < b) letter(c, '과', 564, 214 - y, 50, '#ffc9de'); letter(c, '나', 120, 330 - y, 42, '#c3f0ca'); letter(c, '모', 690, 340 + y, 42, '#bfe3ff'); spark(c, t, a, 236, 214, 1.4); spark(c, t, b, 564, 214, 1.4); if (t > 2.7) word(c, '사과!', 400, 170, 76, YELLOW, pop(t, 2.7)); } },
    { say: '한글, 숫자, 영어 중에 골라요!', sec: 3.4, draw(c, t, A) {
      A.bg(); const K = { x: 400, y: 486, s: 1.1 }, sel = 1.6; [['가나다', '#ffe066'], ['123', '#c3f0ca'], ['ABC', '#ffc9de']].forEach(([s, f], i) => { const x = 206 + i * 194, y = (i === 1 ? 110 : 160) + sin(t * 2.4 + i) * 7; c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y + 70); c.quadraticCurveTo(x + 10, y + 100, x, y + 130); c.stroke(); letter(c, s, x, y, i === 0 && t > sel ? 84 : 74, f); }); kid(c, { ...K, shirt: ORANGE, L: at(t, 0.8, [-58, 74], sel, reach(K, 238, 212), 2.6, reach(K, 238, 212), 3.2, [-58, 74]), look: -0.6, face: t > sel ? 'open' : 'smile' }); spark(c, t, sel, 206, 160, 2); } },
    { say: '폰은 글자를 톡 눌러요!', sec: 3.4, draw(c, t, A) { const a = 1, b = 2.1; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); box(c, 206, 12, 148, 78, 22, '#fff', 5); A.pic(1, 280, 51, 66); const y = sin(t * 2.4) * 5; if (t < a) letter(c, '딸', 130, 190 + y, 44, '#ffe066'); if (t < b) letter(c, '기', 420, 190 - y, 44, '#ffc9de'); letter(c, '무', 276, 240, 38, '#bfe3ff'); spark(c, t, a, 130, 190, 1.2); spark(c, t, b, 420, 190, 1.2); }); if (t > 2.4) word(c, '딸기!', 400, 262, 70, YELLOW, pop(t, 2.4)); const p = at(t, 0.4, [360, 400], 0.9, [250, 272], 1.2, [250, 272], 2, [540, 272], 2.3, [540, 272], 3, [600, 400]); finger(c, p[0], p[1], tap(t, a, b)); } },
  ],
  kokkok: [
    { say: '앵무새 콕콕이가 영어로 말해요!', sec: 3.4, draw(c, t, A) { A.bg(); A.pic(t > 0.6 && t % 0.4 < 0.2 ? 1 : 0, 270, 330, 330); bubble(c, 'Head!', 560, 160, 76, pop(t, 0.6), 340, 270, YELLOW); if (t > 1.4) { box(c, 494, 262, 140, 140, 28, '#fff', 5); c.save(); c.beginPath(); c.roundRect(497, 265, 134, 134, 25); c.clip(); kid(c, { x: 564, y: 512, s: 0.92, shirt: BLUE, shade: false }); c.restore(); ring(c, 564, 342, 58, '#ff4d5e', 7); } } },
    { say: '말한 곳을 손으로 콕 짚어요!', sec: 4.6, draw(c, t, A) {
      A.bg(); const a = 1.1, b = 2.9, K = { x: 470, y: 484, s: 1.24 }; A.pic(within(t, 0.1, 0.7) || within(t, 1.9, 2.5) ? 1 : 0, 120, 390, 210); if (t < 1.8) bubble(c, 'Head!', 200, 190, 56, pop(t, 0.1), 140, 310); else bubble(c, 'Tummy!', 200, 190, 56, pop(t, 1.9), 140, 310);
      const h = [[-34, -98], [34, -98]], m = [[-22, 44], [22, 44]]; kid(c, { ...K, shirt: BLUE, L: at(t, 0.6, [-58, 74], a, h[0], 1.8, h[0], 2.3, [-58, 74], b, m[0], 3.9, m[0], 4.4, [-58, 74]), R: at(t, 0.6, [58, 74], a, h[1], 1.8, h[1], 2.3, [58, 74], b, m[1], 3.9, m[1], 4.4, [58, 74]), face: within(t, a, 1.9) || t > b ? 'open' : 'smile' }); spark(c, t, a, 470, 200, 1.8); spark(c, t, b, 470, 400, 1.8); if (within(t, a, 1.9)) word(c, '콕!', 660, 190, 72, YELLOW, pop(t, a)); if (within(t, b, 4.4)) word(c, '콕!', 660, 330, 72, YELLOW, pop(t, b)); } },
    { say: '그림과 말이 다르면 꾹 참아요!', sec: 4, draw(c, t, A) {
      A.bg(); A.pic(within(t, 0.2, 0.9) ? 1 : t > 2.5 ? 2 : 0, 120, 390, 210); bubble(c, 'Knees!', 200, 200, 54, pop(t, 0.2), 140, 310); box(c, 330, 26, 124, 124, 26, '#fff', 5); c.save(); c.beginPath(); c.roundRect(333, 29, 118, 118, 23); c.clip(); kid(c, { x: 392, y: 252, s: 0.8, shirt: BLUE, shade: false }); c.restore(); ring(c, 392, 106, 47, '#ff4d5e', 6); if (t > 1) word(c, '?', 300, 90, 66, YELLOW, pop(t, 1));
      const w = t > 1.2 && t < 2.6 ? sin(t * 26) * 2 : 0; kid(c, { x: 560 + w, y: 484, s: 1.2, shirt: BLUE, L: [-46, 60], R: [46, 60], face: t < 1 ? 'smile' : t < 2.6 ? 'shut' : 'open' }); if (within(t, 1.2, 2.6)) word(c, '꾹…', 700, 220, 60, '#fff', pop(t, 1.2)); if (t > 2.6) { star(c, 700, 200, 46 * pop(t, 2.6), YELLOW, sin(t * 4) * 0.2); word(c, '잘 참았어요!', 626, 60, 42, YELLOW, pop(t, 2.7)); } spark(c, t, 2.6, 700, 200, 1.4); } },
    { say: '폰은 화면 속 친구를 톡 눌러요!', sec: 3.2, draw(c, t, A) { const a = 1.2; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(t < 0.8 ? 1 : 0, 90, 250, 140); bubble(c, 'Head!', 130, 110, 38, pop(t, 0.1), 96, 200); kid(c, { x: 350, y: 322, s: 1.08, shirt: BLUE, face: t > a ? 'open' : 'smile' }); spark(c, t, a, 350, 120, 1.4); }); if (t > a) word(c, '콕!', 640, 130, 66, YELLOW, pop(t, a)); const p = at(t, 0.5, [600, 400], 1.1, [470, 200], 1.6, [470, 200], 2.6, [600, 400]); finger(c, p[0], p[1], tap(t, a)); } },
  ],
  ppodeuk: [
    { say: '손으로 뽀득뽀득 문질러요!', sec: 4, draw(c, t, A) {
      A.bg(); const k = clamp(t / 3), rx = 500 + sin(t * 9) * 22, ry = 326 + cos(t * 6) * 44, K = { x: 372, y: 484, s: 1.15 }; A.pic(k > 0.9 ? 1 : 0, 560, 300, 350); mud(c, 552, 330, 1 - k); kid(c, { ...K, shirt: YELLOW, R: reach(K, rx, ry), L: [-50 + sin(t * 9) * 10, 50], look: 0.9, face: 'open' });
      A.pic(2, rx + 6, ry, 108, sin(t * 9) * 0.2); for (let i = 0; i < 9; i++) { const q = (t * 0.8 + i / 9) % 1; disc(c, 500 + (i * 47) % 160, 380 - q * 190, 8 + (i % 3) * 7, 'rgba(255,255,255,.85)', 3); } if (k >= 1) word(c, '깨끗!', 560, 80, 70, YELLOW, pop(t, 3)); else word(c, '뽀득뽀득', 300, 90, 54, '#fff', 1 + sin(t * 9) * 0.05); } },
    { say: '두 팔을 들었다 내리면 물이 나와요!', sec: 3.8, draw(c, t, A) {
      A.bg(); const d = 1.7, u = at(t, 0.4, [58, 74], 1.1, [56, -84], d - 0.1, [56, -84], d + 0.2, [66, 60]), w = clamp((t - d) / 0.5) * clamp((3.4 - t) / 0.4); A.pic(t > 2.4 ? 1 : 0, 580, 320, 320, t > 2.5 && t < 3.2 ? sin(t * 40) * 0.05 : 0); kid(c, { x: 230, y: 484, s: 1.2, shirt: YELLOW, L: [-u[0], u[1]], R: u, face: t > d ? 'open' : 'smile', look: 0.7 });
      if (w > 0) { c.save(); c.globalAlpha = 0.85 * w; c.fillStyle = '#6fd3ff'; c.beginPath(); c.moveTo(520, 90); c.lineTo(640, 90); c.quadraticCurveTo(700, 260, 720, 470); c.lineTo(440, 470); c.quadraticCurveTo(470, 260, 520, 90); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; for (let i = 0; i < 5; i++) { const y = (t * 700 + i * 90) % 360; c.beginPath(); c.moveTo(500 + i * 40, 100 + y * 0.8); c.lineTo(496 + i * 42, 140 + y * 0.8); c.stroke(); } c.restore(); } A.pic(3, 560, 78, 200, at(t, d - 0.1, 0, d + 0.2, 0.7, 3.2, 0.7, 3.6, 0)); if (t > d) word(c, '쏴아!', 330, 100, 76, '#8fe0ff', pop(t, d)); } },
    { say: '깨끗해지면 알파벳이 나와요!', sec: 3.6, draw(c, t, A) { A.bg(); A.pic(1, 270, 300, 380, sin(t * 5) * 0.04); word(c, 'D', 270, 350, 110, '#ff6b5e', pop(t, 0.6)); spark(c, t, 0.6, 270, 350, 2); if (t > 1.3) bubble(c, 'Dog!', 580, 170, 84, pop(t, 1.3), 380, 230, YELLOW); if (t > 1.9) word(c, '강아지!', 590, 330, 60, '#fff', pop(t, 1.9)); } },
    { say: '폰은 손가락으로 문질러요!', sec: 3.4, draw(c, t, A) { const x = 290 + sin(t * 8) * 50, y = 190 + cos(t * 5) * 40, k = clamp(t / 2.7); phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); A.pic(k >= 1 ? 1 : 0, 290, 180, 270); c.save(); c.translate(290, 190); c.scale(0.8, 0.8); mud(c, 0, 0, 1 - k); c.restore(); for (let i = 0; i < 6; i++) disc(c, x + sin(i * 2 + t) * 46, y + cos(i * 2 + t) * 34, 7 + i % 3 * 5, 'rgba(255,255,255,.9)', 3); }); if (k >= 1) word(c, '깨끗!', 400, 100, 70, YELLOW, pop(t, 2.7)); finger(c, 120 + x, 81 + y, 0.9); } },
  ],
  tiktak: [
    { say: '시계탑이 시각을 말해요!', sec: 3.2, draw(c, t, A) { A.bg(); box(c, 150, 260, 200, 230, 16, '#ffb866', 6); clock(c, 250, 190, 130, 3); hand(c, 250, 190, 62, -PI / 2 + sin(t * 3) * 0.5, 15, '#e5484d'); hand(c, 250, 190, 90, -PI / 2, 9, '#3b5bdb'); disc(c, 250, 190, 12, YELLOW, 4); bubble(c, '세 시!', 570, 190, 84, pop(t, 0.6), 400, 190, YELLOW); if (t > 1.4) A.pic(1, 600, 400, 170 * pop(t, 1.4)); } },
    { say: '팔을 쭉 뻗으면 시곗바늘이 돼요!', sec: 4, draw(c, t, A) {
      A.bg(); const hit = 2, r = 178; clock(c, 400, 292, r, 3, t > hit); const K = { x: 400, y: 392, s: 0.85 }, a = at(t, 0.6, PI * 0.35, 1.7, 0); kid(c, { ...K, shirt: '#22b8a6', R: [31 + cos(a) * 90, 4 + sin(a) * 90], L: [-46, 62], look: 0.8, face: t > hit ? 'open' : 'smile', shade: false });
      if (within(t, 1.7, hit)) ring(c, 543, 294, 30, '#3ddc68', 9); spark(c, t, hit, 543, 294, 1.8); if (t > hit) word(c, '세 시!', 400, 48, 70, YELLOW, pop(t, hit)); } },
    { say: '맞추면 동물 친구가 깨어나요!', sec: 3.6, draw(c, t, A) { A.bg(); const q = sin(t * 9) * at(t, 0, 0.35, 2.4, 0.05); c.save(); c.translate(400, 40); c.rotate(q); c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-46, 90, -80, 118); c.lineTo(80, 118); c.quadraticCurveTo(46, 90, 30, 0); c.quadraticCurveTo(0, -22, -30, 0); c.closePath(); c.fillStyle = YELLOW; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); disc(c, -q * 40, 130, 17, ORANGE); c.restore(); if (t < 1.4) word(c, '댕!', 600, 110, 90, '#fff', pop(t, 0.1)); [0, 1, 2].forEach((i) => { const a = 0.8 + i * 0.5; if (t > a) A.pic(i, 200 + i * 200, 370 - abs(sin((t - a) * 6)) * 24, 190 * pop(t, a)); spark(c, t, a, 200 + i * 200, 350, 1.3); }); } },
    { say: '폰은 손가락으로 바늘을 돌려요!', sec: 3.4, draw(c, t, A) { const a = at(t, 0.5, -PI / 2, 1.8, 0), p = [280 + cos(a) * 84, 168 + sin(a) * 84]; phone(c, (c, w, h) => { A.bgIn(0, 0, w, h); clock(c, 280, 168, 128, 3, t > 2); hand(c, 280, 168, 84, a, 15, '#e5484d'); disc(c, 280, 168, 12, YELLOW, 4); spark(c, t, 2, 364, 168, 1.4); }); if (t > 2) word(c, '댕!', 220, 130, 76, YELLOW, pop(t, 2)); finger(c, 120 + p[0], 81 + p[1], t < 2 ? 1 : 0); } },
  ],
  allok: [
    { say: '손을 들면 손이 붓이 돼요!', sec: 3.4, draw(c, t, A) { easel(c, A, 0); const K = { x: 190, y: 484, s: 1.18 }; kid(c, { ...K, who: 'girl', shirt: PINK, R: at(t, 0.5, [58, 74], 1.1, [74, -46]), look: 0.7, face: t > 1.1 ? 'open' : 'smile', hold: t > 1.1 ? { Runder: (c) => brush(c, '#ff4d5e') } : {} }); spark(c, t, 1.1, 280, 200, 1.5); } },
    { say: '물감을 고르고 쓱쓱 칠해요!', sec: 4.4, draw(c, t, A) {
      const k = clamp((t - 1.5) / 2.4), K = { x: 300, y: 484, s: 1.1 }; easel(c, A, k); ['#ff4d5e', '#ffd23f', '#40c057', '#2fa8ff'].forEach((f, i) => { const y = 120 + i * 92; box(c, 24, y, 92, 76, 18, '#fff', 5); disc(c, 70, y + 38, i === 0 && t > 0.9 ? 30 : 25, f, 4); }); spark(c, t, 0.9, 70, 158);
      const R = t < 1.4 ? [58, 74] : [92, -20 + sin(t * 8) * 40]; kid(c, { ...K, who: 'girl', shirt: PINK, L: at(t, 0.3, [-58, 74], 0.85, reach(K, 130, 170), 1.2, reach(K, 130, 170), 1.7, [-58, 74]), R: at(t, 1.2, [58, 74], 1.5, R), look: t < 1.2 ? -0.7 : 0.8, face: 'open', hold: { Runder: (c) => brush(c, t > 0.9 ? '#ff4d5e' : '#fff') } }); if (t < 1.5 && t > 0.9) word(c, '빨강!', 230, 90, 56, '#ff8787', pop(t, 0.9)); } },
    { say: '다 칠하면 그림이 살아나요!', sec: 3.4, draw(c, t, A) { c.fillStyle = '#bfe8ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe9a8'; c.fillRect(0, 400, W, 100); const h = abs(sin(t * 5)) * 40; A.pic(3, 270, 280 - h, 380, sin(t * 5) * 0.06); A.pic(2, 610, 330 - abs(sin(t * 5 + 1)) * 30, 210, sin(t * 6) * 0.08); if (t > 0.5) word(c, '크앙!', 480, 90, 92, YELLOW, pop(t, 0.5) * (1 + sin(t * 12) * 0.03)); spark(c, t, 0.4, 270, 260, 2.4); } },
    { say: '폰은 손가락으로 문질러요!', sec: 3.4, draw(c, t, A) { const k = clamp(t / 2.6); phone(c, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 560, 330); paint(c, A, 0, 2, 280, 168, 300, k); spark(c, t, 2.6, 280, 168, 2); }); if (k >= 1) word(c, '사과!', 400, 90, 72, YELLOW, pop(t, 2.6)); finger(c, 400 + sin(t * 8) * 70, 170 + k * 150, 0.9); } },
  ],
  ppippo: [
    { say: '빨간불엔 멈춰요!', sec: 3.6, draw(c, t, A) { road(c, A); const x = 900 - t * 330; A.pic(0, x, 400, 190); lamp(c, 90, 180, 'r'); A.pic(4, 400, 90, 130 * pop(t, 0.3)); for (const [q, who, sh] of [[330, 'dad', RED], [490, 'girl', PINK]]) kid(c, { x: q, y: 340 + 146, s: 0.98, who, shirt: sh, L: [-50, 66], R: [50, 66], face: 'smile' }); if (t > 1.6) { A.pic(3, 336, 190 - 10 * abs(sin(t * 7)), 84 * pop(t, 1.6)); } } },
    { say: '초록불엔 손을 번쩍!', sec: 3.4, draw(c, t, A) { road(c, A); const u = at(t, 0.7, [58, 74], 1.2, [46, -88]); A.pic(0, 690, 400 + (t < 0.4 ? sin(t * 40) * 3 : 0), 190); lamp(c, 90, 180, t > 0.4 ? 'g' : 'r'); if (t > 0.4) A.pic(5, 400, 86, 130 * pop(t, 0.4)); for (const [q, who, sh] of [[280, 'dad', RED], [440, 'girl', PINK]]) kid(c, { x: q, y: 486, s: 0.98, who, shirt: sh, R: u, L: [-56, 70], face: t > 1 ? 'open' : 'smile' }); spark(c, t, 1.2, 330, 200, 1.2); spark(c, t, 1.2, 486, 230, 1.2); } },
    { say: '왼쪽, 오른쪽 살피고 건너요!', sec: 4.4, draw(c, t, A) { road(c, A); lamp(c, 90, 180, 'g'); const go = clamp((t - 2) / 2.2), l = at(t, 0.1, 0, 0.4, -1, 0.9, -1, 1.2, 1, 1.7, 1, 2, 0); if (t < 2) A.pic(6, 400, 86, 130 * pop(t, 0.05)); for (const [q, who, sh, d] of [[320, 'dad', RED, 0], [470, 'girl', PINK, 1]]) kid(c, { x: q + (400 - q) * go * 0.15, y: 486 - go * 120, s: 0.98 - go * 0.24, who, shirt: sh, back: t > 2, look: l, step: go > 0 ? t * 8 + d : 0, L: [-56 + (go ? sin(t * 8 + d) * 16 : 0), 60], R: [56 + (go ? sin(t * 8 + d) * 16 : 0), 60] }); if (t < 2) word(c, l < -0.5 ? '← 왼쪽!' : l > 0.5 ? '오른쪽! →' : '', l < 0 ? 262 : 610, 176, 50, YELLOW); } },
    { say: '소방차가 오면 멈춰서 비켜 줘요!', sec: 3.8, draw(c, t, A) { road(c, A, false); const x = -160 + t * 330, s = at(t, 0.4, 0, 1, 1); if (t % 0.4 < 0.2) { c.fillStyle = 'rgba(255,70,70,.16)'; c.fillRect(0, 0, W, H); } for (const [q, who, sh] of [[570, 'dad', RED], [710, 'girl', PINK]]) kid(c, { x: q - 20 + s * 20, y: 330, s: 0.8, who, shirt: sh, L: [-70, 10], R: [50, 66], look: -0.8, face: t > 2 ? 'open' : 'oh' }); A.pic(2, x, 400 + sin(t * 30) * 2, 260); word(c, '삐뽀삐뽀!', 300, 80, 74, YELLOW, 1 + sin(t * 14) * 0.05); } },
    { say: '폰은 손가락으로 톡 눌러요!', sec: 3.2, draw(c, t, A) { const a = 1.2; phone(c, (c, w, h) => { c.save(); c.scale(0.7, 0.66); road(c, A); lamp(c, 90, 180, 'g'); c.restore(); kid(c, { x: 280, y: 318, s: 0.8, who: 'girl', shirt: PINK, R: at(t, a, [58, 74], a + 0.25, [46, -88]), face: t > a ? 'open' : 'smile' }); spark(c, t, a, 280, 220, 1.3); }); if (t > a) word(c, '번쩍!', 560, 150, 66, YELLOW, pop(t, a)); const p = at(t, 0.5, [560, 400], 1.1, [400, 290], 1.5, [400, 290], 2.6, [560, 400]); finger(c, p[0], p[1], tap(t, a)); } },
  ],
  bungeo: [
    { say: '반죽을 붓고 팥을 올려요!', sec: 4.6, draw(c, t, A) { shop(c, A); iron(c, 230, 210, 340, 190); const b = clamp((t - 0.7) / 0.9), k = at(t, 0.2, [610, 110], 0.7, [500, 150], 1.7, [500, 150], 2.2, [690, 90]); fish(c, 400, 305, 2.2, b > 0 ? '#ffe9b0' : '#3b4060'); if (b > 0 && b < 1) { c.lineWidth = 18; c.lineCap = 'round'; c.strokeStyle = '#ffe9b0'; c.beginPath(); c.moveTo(446, 178); c.quadraticCurveTo(414, 200, 408, 290); c.stroke(); } A.pic(3, k[0], k[1], 240, at(t, 0.5, 0, 0.8, -0.4, 1.6, -0.4, 2, 0)); const r = at(t, 2.2, [130, 420], 2.9, [390, 230], 3.3, [390, 230], 4, [130, 420]); if (t > 3.1) { c.fillStyle = '#7a2e2e'; for (const [x, y] of [[-34, 0], [0, -10], [30, 4], [-10, 12]]) disc(c, 386 + x, 305 + y, 21, '#7a2e2e', 4); } A.pic(2, r[0], r[1], 190); const f = t < 2 ? [k[0] + 50, k[1] + 20] : [r[0] + 40, r[1] + 20]; finger(c, f[0], f[1], 0.8, 0.8); spark(c, t, 3.1, 390, 300, 1.3); } },
    { say: '폰을 접어서 덮고, 휙 뒤집어요!', sec: 4.4, draw(c, t) { fold(c, t); } },
    { say: '초록색일 때 꺼내요!', sec: 3.6, draw(c, t, A) { shop(c, A); iron(c, 90, 190, 340, 210); const g = clamp(t / 2.2), out = at(t, 1.7, 0, 2.4, 1); box(c, 160, 90, 480, 46, 23, '#fff'); [['#ffe08a', 0, 0.42], ['#3ddc68', 0.42, 0.74], ['#8a5a4a', 0.74, 1]].forEach(([f, a, b]) => { c.fillStyle = f; c.fillRect(182 + a * 436, 102, (b - a) * 436, 22); }); const m = 182 + Math.min(g, 0.58) * 436; c.fillStyle = INK; c.beginPath(); c.moveTo(m, 100); c.lineTo(m - 16, 72); c.lineTo(m + 16, 72); c.fill(); A.pic(0, 260 + out * 330, 300 - sin(out * PI) * 80, 250); spark(c, t, 1.7, 260, 295, 1.8); if (t > 1.7) word(c, '노릇노릇!', 590, 200, 56, YELLOW, pop(t, 2.2)); } },
    { say: '손님이 말한 개수만큼 담아요!', sec: 4.4, draw(c, t, A) { shop(c, A); A.pic(4, 170, 280 - (t > 3.5 ? abs(sin(t * 9)) * 12 : 0), 230); bubble(c, '세 개요!', 210, 110, 52, pop(t, 0.2), 180, 200); const n = [1, 1.7, 2.4].filter((a) => t > a).length; for (let i = 0; i < 3; i++) { const a = 1 + i * 0.7, p = arc(t, a - 0.5, a, [380 + i * 130, 440], [560, 250], 90); if (t < a) A.pic(0, p[0], p[1], 130); spark(c, t, a, 560, 230, 0.9); } A.pic(1, at(t, 3, 560, 3.6, 330), 280, 250); if (n) word(c, `${n}개`, 690, 180, 70, YELLOW, pop(t, 0.3 + n * 0.7)); if (t > 3.5) word(c, '고마워요!', 470, 90, 56, '#fff', pop(t, 3.5)); } },
  ],
};

// ───────── 색칠·붕어빵에서 쓰는 큰 그림 ─────────
function brush(c, color) { c.save(); c.lineCap = 'round'; c.lineWidth = 17; c.strokeStyle = INK; c.beginPath(); c.moveTo(-16, 0); c.lineTo(48, 0); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#e8a659'; c.stroke(); c.beginPath(); c.moveTo(48, -13); c.quadraticCurveTo(76, -15, 92, 0); c.quadraticCurveTo(76, 15, 48, 13); c.closePath(); c.fillStyle = color; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore(); }
// 선 그림 위로 색이 위에서부터 차오름 (붓이 지나간 것처럼 물결 끝)
function paint(c, A, line, done, x, y, s, k) { A.pic(line, x, y, s); if (k <= 0) return; c.save(); c.beginPath(); const Y = y - s / 2 + s * k * 1.08; c.moveTo(x - s, y - s); c.lineTo(x + s, y - s); c.lineTo(x + s, Y); for (let i = 10; i >= -10; i--) c.lineTo(x + i * s * 0.1, Y + (k < 1 ? sin(i * 1.7 + k * 20) * 9 : 9)); c.closePath(); c.clip(); A.pic(done, x, y, s); c.restore(); }
function easel(c, A, k) { c.fillStyle = '#ffe3ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffc9da'; for (let i = 0; i < 9; i++) c.fillRect(i * 100, 0, 50, 400); c.fillStyle = '#e8b878'; c.fillRect(0, 400, W, 100); c.fillStyle = INK; c.fillRect(0, 398, W, 5); box(c, 420, 44, 330, 380, 24, '#fff', 6); paint(c, A, 0, 2, 585, 230, 290, k); }
function shop(c, A) { A.bg(); c.save(); c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); c.fillStyle = '#d98f4e'; c.fillRect(0, 380, W, 120); c.fillStyle = INK; c.fillRect(0, 378, W, 5); c.fillStyle = '#c27b3c'; for (let i = 0; i < 5; i++) c.fillRect(0, 404 + i * 24, W, 4); }
// 접히는 폰: 펼침 → 접음 → 통째로 휙 뒤집힘
function fold(c, t) {
  c.fillStyle = YELLOW; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 0.3; for (let i = 0; i < 40; i++) disc(c, (i % 8) * 110 + (i >> 3) % 2 * 55, (i >> 3) * 110 + 20, 14, '#fff', 0); c.restore();
  const k = at(t, 0.7, 0, 1.5, 1), f = at(t, 2.3, 0, 2.95, 1), w = 210, h = 330, cx = at(t, 0.7, 400, 1.5, 400 + w / 2 - 105), flip = cos(f * PI), lift = sin(f * PI) * 70;
  c.save(); c.translate(cx, 262 - lift); if (k >= 1) c.scale(1, Math.abs(flip) < 0.06 ? 0.06 : abs(flip)); c.rotate(sin(f * PI) * 0.12);
  const side = (x, W2, dark, inside) => { box(c, x, -h / 2, W2, h, Math.min(26, W2 / 2), '#2b2f55', 6); if (W2 > 40) { box(c, x + 10, -h / 2 + 12, W2 - 20, h - 24, 16, dark ? '#454b6b' : '#5a6188', 0); if (inside) fish(c, x + W2 / 2, 0, W2 / 150, '#ffcf70'); } };
  if (k < 1) { side(-105 + 105 * (1 - k), w, false, true); const v = cos(k * PI), x0 = -105 + 105 * (1 - k); if (v > 0) side(x0 - w * v, w * v, false, false); else side(x0, w * -v, true, false); } else { side(-105, w, true, false); c.lineWidth = 5; c.strokeStyle = '#7f88b8'; c.beginPath(); c.arc(0, f > 0.5 ? 110 : -110, 14, 0, 7); c.stroke(); word(c, f > 0.5 ? '뒷면' : '앞면', 0, 0, 44, '#fff', 1, 0); }
  c.restore();
  if (within(t, 1.5, 2.3)) word(c, '척!', 620, 170, 80, '#fff', pop(t, 1.5)); if (t > 2.6) word(c, '휙!', 620, 170, 90, '#fff', pop(t, 2.6)); if (t > 3.1) for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = 0.8; c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.beginPath(); const x = 340 + i * 60, y = 80 - ((t * 30 + i * 9) % 26); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 14, x, y - 28); c.stroke(); c.restore(); }
}
