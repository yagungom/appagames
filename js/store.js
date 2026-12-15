// 유료판: 한 번 사면 배움 게임(한글·영어·숫자)과 앞으로 나올 새 게임을 모두 열어 줌.
// 앱(플레이 스토어)에서는 구글 플레이 결제(Digital Goods API + Payment Request)로 사고,
// 서버(/api/entitle)가 구글에 구매를 확인한 뒤 통행증 쿠키를 줌. 웹에서는 살 수 없고 앱을 안내함.
import { inPlayApp } from './play-app.js';

export const SKU = 'full_unlock';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.yagungom.appagames';
const BILLING = 'https://play.google.com/billing';

let unlocked = false;
let service = null;
export const isUnlocked = () => unlocked;
export const canBuy = () => Boolean(service);

async function api(method, body) {
  try {
    const r = await fetch('/api/entitle', {
      method, cache: 'no-store', credentials: 'same-origin',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, paid: Boolean(j.paid), error: j.error };
  } catch {
    return { ok: false, paid: false, error: 'network' };
  }
}

// 시작할 때: 통행증 확인 → 앱이면 구글 플레이 구매 목록으로 다시 맞춤(환불되면 잠김, 폰 바꿔도 풀림)
export async function initStore() {
  const now = await api('GET');
  unlocked = now.paid;
  if (inPlayApp() && 'getDigitalGoodsService' in window) {
    try { service = await window.getDigitalGoodsService(BILLING); } catch { service = null; }
  }
  if (service) {
    try {
      const bought = (await service.listPurchases()).find((p) => p.itemId === SKU);
      if (bought) unlocked = (await api('POST', { token: bought.purchaseToken })).paid || unlocked;
      else if (unlocked && now.kind === 'buy') unlocked = (await api('DELETE')).paid; // 무료 코드로 연 건 그대로
    } catch { /* 구매 목록을 못 읽으면 지금 상태 그대로 */ }
  }
  return unlocked;
}

// 가격 글자 (예: '₩4,900'). 못 읽으면 빈 글자
export async function priceText() {
  if (!service) return '';
  try {
    const [d] = await service.getDetails([SKU]);
    if (!d?.price) return '';
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: d.price.currency }).format(Number(d.price.value));
  } catch { return ''; }
}

// 사기. 'ok' | 'cancel' | 'fail'
export async function buy() {
  if (!service || !window.PaymentRequest) return 'fail';
  let res;
  try {
    const req = new PaymentRequest(
      [{ supportedMethods: BILLING, data: { sku: SKU } }],
      { total: { label: '아빠표 게임 전체', amount: { currency: 'KRW', value: '0' } } },
    );
    res = await req.show();
  } catch { return 'cancel'; }
  const r = await api('POST', { token: res.details.purchaseToken });
  try { await res.complete(r.paid ? 'success' : 'fail'); } catch { /* noop */ }
  unlocked = r.paid;
  return r.paid ? 'ok' : 'fail';
}

// 무료 코드 (숫자 6자리, 아빠가 /admin.html 에서 만들어 줌). 'ok' | 'bad' | 'locked' | 'used'(3번 다 씀)
export async function useCode(code) {
  const r = await api('POST', { code });
  if (r.paid) unlocked = true;
  return r.paid ? 'ok' : r.error === 'locked' || r.error === 'used' ? r.error : 'bad';
}
