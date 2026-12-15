// 유료 게임 통행증(쿠키). 서버(api/, middleware.js)에서만 씀.
// 값 = '<만료 초>.<HMAC-SHA256 서명>' — ENTITLE_SECRET 으로 서명해서 손으로 만들 수 없음
export const COOKIE = 'ag_pass';
export const DAYS = 30;

const enc = new TextEncoder();
async function key(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const b64u = (buf) => Buffer.from(buf).toString('base64url');

export async function makePass(secret, now = Date.now()) {
  const exp = String(Math.floor(now / 1000) + DAYS * 86400);
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(exp));
  return exp + '.' + b64u(sig);
}

export async function checkPass(secret, value, now = Date.now()) {
  if (!secret || !value) return false;
  const [exp, sig] = value.split('.');
  if (!/^\d+$/.test(exp || '') || !sig) return false;
  if (Number(exp) * 1000 < now) return false;
  try {
    return await crypto.subtle.verify('HMAC', await key(secret), Buffer.from(sig, 'base64url'), enc.encode(exp));
  } catch {
    return false;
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
  return `${COOKIE}=${value}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
export const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
