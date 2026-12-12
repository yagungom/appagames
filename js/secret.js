// 숨은 입구: 제목 '아빠표 게임'을 길게(1.5초) 누르거나 3초 안에 5번 누르면 어른용 게임 창이 열림
// 아이들이 실수로 들어가지 않게 창에서 한 번 더 '들어가기'를 눌러야 함
export function setupSecret(games, open) {
  const title = document.querySelector('.title');
  if (!title || !games.length) return;

  const box = document.createElement('div');
  box.className = 'secret'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '어른용 게임');
  const card = document.createElement('div'); card.className = 'secret-card';
  const head = document.createElement('p'); head.className = 'secret-head'; head.textContent = '쉿! 어른용';
  card.append(head);
  for (const g of games) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'secret-game';
    const img = document.createElement('img'); img.src = '/icons/' + g.id + '.webp'; img.alt = ''; img.width = 96; img.height = 96;
    const t = document.createElement('span'); t.className = 'secret-name'; t.textContent = g.name;
    const d = document.createElement('span'); d.className = 'secret-desc'; d.textContent = g.desc;
    b.append(img, t, d);
    b.addEventListener('click', () => { box.hidden = true; open(g); });
    card.append(b);
  }
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'secret-close'; close.textContent = '닫기';
  close.addEventListener('click', () => { box.hidden = true; });
  card.append(close);
  box.append(card);
  box.addEventListener('click', (e) => { if (e.target === box) box.hidden = true; });
  document.body.append(box);

  const reveal = () => { box.hidden = false; card.querySelector('.secret-game')?.focus(); };
  let taps = [], pressT = 0;
  title.addEventListener('pointerdown', () => {
    clearTimeout(pressT);
    pressT = setTimeout(reveal, 1500);
    const now = performance.now();
    taps = taps.filter((t) => now - t < 3000); taps.push(now);
    if (taps.length >= 5) { taps = []; clearTimeout(pressT); reveal(); }
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => title.addEventListener(t, () => clearTimeout(pressT)));
  title.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
}
