// 별도 처리(Web Worker): 몸 인식을 여기서 돌려 화면이 끊기지 않게
let engine = null;
let hands = null;
self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      const { createEngine } = await import('./pose-engine.js');
      engine = await createEngine(m.cfg, (msg) => self.postMessage({ type: 'progress', msg }));
      // 주먹 인식은 있으면 좋은 것: 실패해도 손 커서는 그대로 씀
      try { const { createHandEngine } = await import('./pose-engine.js'); hands = await createHandEngine(m.cfg); } catch (err) { hands = null; }
      self.postMessage({ type: 'ready', delegate: engine.delegate, hands: Boolean(hands) });
    } catch (err) {
      self.postMessage({ type: 'error', message: String(err?.message || err) });
    }
  } else if (m.type === 'frame' && engine) {
    let people = [];
    try { people = engine.detect(m.bitmap); } catch (err) { /* 한 프레임 실패는 넘어감 */ }
    try { m.bitmap.close(); } catch { /* noop */ }
    let shape = null;
    if (m.crop) {
      if (hands) { try { shape = hands.detect(m.crop); } catch (err) { /* noop */ } }
      try { m.crop.close(); } catch { /* noop */ }
    }
    self.postMessage({ type: 'result', people, shape, hadCrop: Boolean(m.crop) }, people.map((a) => a.buffer));
  }
};
