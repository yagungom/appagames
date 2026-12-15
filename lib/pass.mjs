// 유료 게임 통행증(쿠키). 서버(api/, middleware.js)에서만 씀.
// 값 = '<만료 초>.<종류>.<HMAC-SHA256 서명>' — ENTITLE_SECRET 으로 서명해서 손으로 만들 수 없음
// 종류: 'b' 구글 결제, 'o' 아빠(OWNER_CODE), 'c123456' 무료 코드
// 결제는 30일(앱이 켤 때마다 구글에 다시 확인). 아빠·무료 코드는 기한 없음: 포털을 열 때마다 1년으로 다시 늘림
// (브라우저가 쿠키를 400일 넘게 못 두게 해서 1년). 무료 코드는 늘릴 때 코드가 아직 있는지 확인 → 지우면 다음에 열 때 잠김
// 예전 형식 '<만료 초>.<서명>' 도 만료까지는 받아 줌 (종류 'old')
export const COOKIE = 'ag_pass';
export const BUY_DAYS = 30;
export const KEEP_DAYS = 365;

const enc = new TextEncoder();
async function key(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const KIND = /^(b|o|c[0-9]{6})$/;

export async function makePass(secret, kind = 'b', now = Date.now()) {
  if (!KIND.test(kind)) throw new Error('bad pass kind');
  const days = kind === 'b' ? BUY_DAYS : KEEP_DAYS;
  const body = String(Math.floor(now / 1000) + days * 86400) + '.' + kind;
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(body));
  return body + '.' + b64u(sig);
}

// 맞으면 { kind, exp }, 아니면 null
export async function checkPass(secret, value, now = Date.now()) {
  if (!secret || !value) return null;
  const parts = value.split('.');
  let exp, kind, sig;
  if (parts.length === 3) [exp, kind, sig] = parts;
  else if (parts.length === 2) { [exp, sig] = parts; kind = 'old'; }
  else return null;
  if (!/^\d+$/.test(exp) || !sig || (kind !== 'old' && !KIND.test(kind))) return null;
  if (Number(exp) * 1000 < now) return null;
  const body = kind === 'old' ? exp : exp + '.' + kind;
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(secret), Buffer.from(sig, 'base64url'), enc.encode(body));
    return ok ? { kind, exp: Number(exp) } : null;
  } catch {
    return null;
  }
}

export function readCookie(request, name = COOKIE) {
  const raw = request.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}

export function passCookie(value) {
  const exp = Number(value.split('.')[0]);
  const age = Math.max(0, exp - Math.floor(Date.now() / 1000));
  return `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
}
export const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
