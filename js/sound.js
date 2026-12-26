// 포털 소리: 게임 이름 목소리 + 열릴 때 짧은 음악
// 이름 목소리는 /voice/<id>.mp3 (타입캐스트로 미리 만든 것). 없으면 기기 음성으로
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// 처음 누를 때 소리를 깨워 둠 (브라우저는 사람이 한 번 눌러야 소리를 냄)
window.addEventListener('pointerdown', () => audio(), { once: true, capture: true });

export const soundOn = () => localStorage.getItem('appa.sound') !== 'off';

// 딴-따-따-단! 네 음 (장난감 실로폰 느낌)
export function jingle() {
  if (!soundOn()) return;
  const a = audio(); if (!a) return;
  const t0 = a.currentTime + 0.02;
  [[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.3]].forEach(([f, d], i) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const len = i === 3 ? 0.45 : 0.14;
    g.gain.setValueAtTime(0, t0 + d);
    g.gain.linearRampToValueAtTime(0.22, t0 + d + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + d + len);
    o.connect(g).connect(a.destination);
    o.start(t0 + d); o.stop(t0 + d + len + 0.02);
  });
}

// 손이 게임팩 위에 올라가면 '톡'
export function tick() {
  if (!soundOn()) return;
  const a = audio(); if (!a) return;
  const t = a.currentTime + 0.005;
  const o = a.createOscillator(), g = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.06);
  g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.1);
}

let voiceList = null;   // 있는 mp3 목록 (/voice/index.json). 소개 장면은 'guide/<게임>-<번호>'
const listReady = fetch('/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((l) => { voiceList = new Set(l); }).catch(() => { voiceList = new Set(); });
let playing = null, turn = 0;
export function stopSay() { turn++; try { playing?.pause(); playing = null; window.speechSynthesis?.cancel(); } catch { /* noop */ } }

// 읽기. 끝나면(또는 못 읽으면) 풀리는 약속을 돌려줌
function read(file, text) {
  stopSay();
  if (!soundOn()) return Promise.resolve();
  return new Promise((done) => {
    if (voiceList?.has(file)) {
      playing = new Audio('/voice/' + file + '.mp3');
      playing.onended = playing.onerror = done;
      playing.play().catch(done);
      return;
    }
    if (!('speechSynthesis' in window)) { done(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; u.rate = 1.05; u.pitch = 1.15; u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}
export const sayName = (g) => read(g.id, g.say || g.name);

// 소개 장면 읽기. 녹음 길이(초)를 돌려줘서 말이 끝난 뒤 다음 장면으로 넘어가게 함
export async function sayGuide(id, i, text) {
  const my = ++turn; await listReady; if (my !== turn) return 0;
  read(`guide/${id}-${i + 1}`, text);
  const a = playing; if (!a) return 0;
  if (!Number.isFinite(a.duration)) await new Promise((r) => { a.addEventListener('loadedmetadata', r, { once: true }); a.addEventListener('error', r, { once: true }); });
  return Number.isFinite(a.duration) ? a.duration : 0;
}
