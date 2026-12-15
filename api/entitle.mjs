// 유료 게임 통행증 주고받기
//  GET    /api/entitle            → { paid, kind }  (지금 통행증이 있는지. kind: buy|code|owner|old)
//                                   아빠·무료 코드 통행증은 열 때마다 1년으로 다시 늘림(기한 없음). 지운 코드면 여기서 지움
//  POST   /api/entitle {token}    → 구글 플레이 구매 토큰을 구글에 확인하고, 맞으면 통행증 쿠키를 줌
//  POST   /api/entitle {code}     → 무료 코드(숫자 6자리, 아빠가 /admin.html 에서 만듦)가 맞으면 통행증.
//                                   코드 하나로 3번(기기 3대)까지. 같은 곳에서 15분에 5번 틀리면 잠깐 막힘. 아빠용 OWNER_CODE 도 받음
//  DELETE /api/entitle            → 결제 통행증만 지움 (구매가 취소·환불됐을 때). 무료 코드·아빠 통행증은 그대로
// 환경 변수: ENTITLE_SECRET, GOOGLE_SERVICE_ACCOUNT(서비스 계정 JSON 통째로), OWNER_CODE(선택)
import { PACKAGE, SKU } from '../lib/paid.mjs';
import { codeAlive, redeem } from '../lib/codes.mjs';
import { checkPass, clearCookie, makePass, passCookie, readCookie } from '../lib/pass.mjs';

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

const KIND_NAME = { b: 'buy', o: 'owner', old: 'old' };
const kindName = (k) => KIND_NAME[k] || 'code';

export async function GET(request) {
  const secret = process.env.ENTITLE_SECRET;
  const pass = await checkPass(secret, readCookie(request));
  if (!pass) return json({ paid: false });
  const k = pass.kind;
  if (k === 'o') {
    if ((process.env.OWNER_CODE || '').length < 8) return json({ paid: false }, 200, { 'set-cookie': clearCookie });
    return json({ paid: true, kind: 'owner' }, 200, { 'set-cookie': passCookie(await makePass(secret, 'o')) });
  }
  if (k.startsWith('c')) {
    let alive = true;
    try { alive = await codeAlive(k.slice(1)); } catch (e) { console.error('코드 확인 실패', e?.message); }
    if (!alive) return json({ paid: false }, 200, { 'set-cookie': clearCookie });
    return json({ paid: true, kind: 'code' }, 200, { 'set-cookie': passCookie(await makePass(secret, k)) });
  }
  return json({ paid: true, kind: kindName(k) });
}

export async function DELETE(request) {
  const pass = await checkPass(process.env.ENTITLE_SECRET, readCookie(request));
  if (pass && pass.kind !== 'b') return json({ paid: true, kind: kindName(pass.kind) });
  return json({ paid: false }, 200, { 'set-cookie': clearCookie });
}

export async function POST(request) {
  const secret = process.env.ENTITLE_SECRET;
  if (!secret) return json({ paid: false, error: 'not_configured' }, 503);
  let body = {};
  try { body = await request.json(); } catch { /* 빈 몸 */ }

  if (typeof body.code === 'string') {
    const code = body.code.replace(/\s/g, '');
    const owner = process.env.OWNER_CODE || '';
    let kind = owner.length >= 8 && await sameText(code, owner) ? 'o' : '';
    if (!kind && /^[0-9]{6}$/.test(code)) {
      let who;
      try { who = await redeem(request, code); } catch (e) {
        console.error('코드 확인 실패', e?.message);
        return json({ paid: false, error: 'verify_failed' }, 502);
      }
      if (who === '!locked') return json({ paid: false, error: 'locked' }, 429);
      if (who === '!used') return json({ paid: false, error: 'used' }, 409);
      if (who) kind = 'c' + code;
    }
    if (!kind) return json({ paid: false, error: 'bad_code' }, 403);
    return json({ paid: true, kind: kindName(kind) }, 200, { 'set-cookie': passCookie(await makePass(secret, kind)) });
  }

  const token = typeof body.token === 'string' ? body.token : '';
  if (!token || token.length > 1000) return json({ paid: false, error: 'no_token' }, 400);
  let state;
  try { state = await checkPurchase(token); } catch (e) {
    console.error('구매 확인 실패', e?.message);
    return json({ paid: false, error: 'verify_failed' }, 502);
  }
  if (!state.paid) return json({ paid: false, error: 'not_purchased' }, 402, { 'set-cookie': clearCookie });
  return json({ paid: true, kind: 'buy' }, 200, { 'set-cookie': passCookie(await makePass(secret, 'b')) });
}

// 길이 차이 말고는 시간이 같게 비교
async function sameText(a, b) {
  const h = async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

// ── 구글 플레이 개발자 API ──
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/products/${SKU}/tokens/`;

async function checkPurchase(token) {
  const access = await googleToken();
  const auth = { authorization: 'Bearer ' + access };
  const r = await fetch(API + encodeURIComponent(token), { headers: auth });
  if (r.status === 404 || r.status === 410) return { paid: false };
  if (!r.ok) throw new Error('purchase ' + r.status);
  const p = await r.json();
  if (p.purchaseState !== 0) return { paid: false }; // 0 = 구매 완료, 1 = 취소, 2 = 대기
  if (p.acknowledgementState === 0) {
    // 3일 안에 확인(acknowledge)하지 않으면 구글이 자동 환불함
    const a = await fetch(API + encodeURIComponent(token) + ':acknowledge', {
      method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: '{}',
    });
    if (!a.ok) throw new Error('acknowledge ' + a.status);
  }
  return { paid: true };
}

let cached = { token: '', exp: 0 };
async function googleToken() {
  if (cached.token && cached.exp > Date.now() + 60_000) return cached.token;
  const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT || '{}');
  if (!sa.client_email || !sa.private_key) throw new Error('GOOGLE_SERVICE_ACCOUNT 없음');
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  });
  const der = Buffer.from(sa.private_key.replace(/-----[^-]+-----|\s/g, ''), 'base64');
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + sig }),
  });
  if (!r.ok) throw new Error('google token ' + r.status);
  const j = await r.json();
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return cached.token;
}
