// 잠긴 게임을 눌렀을 때 뜨는 창: 앱이면 사기, 웹이면 앱 받기 안내. 둘 다 '코드가 있어요'(무료 코드)
// 앱에서 코드는 공짜로 나눠 주는 것만. 코드를 팔거나 다른 데서 사라고 적으면 구글 플레이 결제 정책 위반
import { buy, canBuy, PLAY_URL, priceText, useCode } from './store.js';
import { GAMES } from './games.js';

const PAID = GAMES.filter((g) => g.paid && g.url).length;   // 지금 잠겨 있는 게임 수
let box = null;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export function openShop(game, onUnlock) {
  box?.remove();
  box = el('div', 'shop');
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '전체 게임 열기');
  const card = el('div', 'shop-card');
  const img = el('img', 'shop-icon'); img.src = '/icons/' + game.id + '.webp'; img.alt = ''; img.width = 96; img.height = 96;
  const head = el('p', 'shop-head', `🔒 ${game.name}`);
  const text = el('p', 'shop-text', `한 번만 사면 잠긴 게임 ${PAID}개와 앞으로 나올 새 게임까지 모두 할 수 있어요.`);
  const msg = el('p', 'shop-msg'); msg.setAttribute('role', 'status');
  card.append(img, head, text);
  // 사기 전에 꼭 알아야 할 것 (폴드폰 전용 같은 것)
  if (game.warn) card.append(el('p', 'shop-warn', game.warn));
  const close = () => { box?.remove(); box = null; };

  if (canBuy()) {
    const btn = el('button', 'shop-buy', '전체 게임 열기'); btn.type = 'button';
    priceText().then((p) => { if (p) btn.textContent = `${p}에 전체 게임 열기`; });
    const hint = el('p', 'shop-hint', '어른이 눌러 주세요. 구글 플레이로 결제해요.');
    btn.addEventListener('click', async () => {
      btn.disabled = true; msg.textContent = '';
      const r = await buy();
      btn.disabled = false;
      if (r === 'ok') { close(); onUnlock(); }
      else if (r === 'fail') msg.textContent = '결제를 확인하지 못했어요. 잠시 뒤 다시 해 주세요.';
    });
    card.append(btn, hint);
  } else {
    const get = el('a', 'shop-buy', '플레이 스토어에서 앱 받기'); get.href = PLAY_URL; get.rel = 'noopener'; get.target = '_blank';
    const hint = el('p', 'shop-hint', '이 게임은 「무브잼」 앱에서 할 수 있어요.');
    card.append(get, hint);
  }
  const more = el('button', 'shop-link', '코드가 있어요'); more.type = 'button';
  const form = el('form', 'shop-code'); form.hidden = true;
  const input = el('input'); input.type = 'text'; input.inputMode = 'numeric'; input.maxLength = 6; input.autocomplete = 'one-time-code'; input.placeholder = '숫자 6자리'; input.setAttribute('aria-label', '코드 숫자 6자리');
  const go = el('button', 'shop-go', '열기'); go.type = 'submit';
  form.append(input, go);
  more.addEventListener('click', () => { form.hidden = false; more.hidden = true; input.focus(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); msg.textContent = '';
    const r = await useCode(input.value.trim());
    if (r === 'ok') { close(); onUnlock(); }
    else msg.textContent = r === 'locked' ? '너무 많이 틀렸어요. 15분 뒤에 다시 해 주세요.'
      : r === 'used' ? '이 코드는 3번 다 썼어요. 코드를 준 분께 새 코드를 받아 주세요.' : '코드가 맞지 않아요.';
  });
  card.append(more, form);
  const x = el('button', 'shop-close', '닫기'); x.type = 'button'; x.addEventListener('click', close);
  card.append(msg, x);
  box.append(card);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.body.append(box);
  card.querySelector('.shop-buy')?.focus();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { box?.remove(); box = null; } });
