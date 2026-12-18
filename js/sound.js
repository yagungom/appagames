// 포털 소리: 게임 이름 목소리 + 열릴 때 짧은 음악
// 이름 목소리는 /voice/<id>.mp3 (MeloTTS 로 미리 만든 것). 없으면 기기 음성으로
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

let voiceList = null;   // 있는 mp3 목록 (/voice/index.json)
fetch('/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((l) => { voiceList = new Set(l); }).catch(() => { voiceList = new Set(); });
let playing = null;
export function sayName(g) {
  if (!soundOn()) return;
  try { playing?.pause(); speechSynthesis?.cancel(); } catch { /* noop */ }
  if (voiceList?.has(g.id)) {
    playing = new Audio('/voice/' + g.id + '.mp3');
    playing.play().catch(() => {});
    return;
  }
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(g.say || g.name);
  u.lang = 'ko-KR'; u.rate = 1.05; u.pitch = 1.15;
  speechSynthesis.speak(u);
}
