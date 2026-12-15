// 고른 사람 무료 코드 (숫자 6자리). 코드는 Supabase(wareureu 프로젝트)의 private.ag_codes 에 있고,
// 함수(ag_redeem 등)는 서버만 아는 비밀값(ENTITLE_SECRET 에서 만듦)이 있어야 돌아감. supabase/free-codes.sql 참고
const URL_ = 'https://hofykldrsauhmwepehnf.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_JzCBAjrAhOgG9ZOqKhwz4Q_92R80GrW'; // 공개 키 (게임들도 씀)

async function dbSecret() {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.ENTITLE_SECRET || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Buffer.from(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('free-codes'))).toString('base64url');
}

export async function rpc(name, args) {
  const r = await fetch(URL_ + name, {
    method: 'POST',
    headers: { apikey: KEY, authorization: 'Bearer ' + KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ p_secret: await dbSecret(), ...args }),
  });
  if (!r.ok) throw new Error(name + ' ' + r.status);
  return r.status === 204 ? null : r.json();
}

// 누가 몇 번 틀렸는지 세려고 IP 를 그대로 두지 않고 바꿔서(해시) 넘김
export async function ipTag(request) {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((process.env.ENTITLE_SECRET || '') + '|' + ip));
  return Buffer.from(d).toString('base64url').slice(0, 22);
}

// 맞으면 이름, 틀리면 null, 너무 많이 틀리면 '!locked', 3번 다 쓴 코드면 '!used'
export async function redeem(request, code) {
  return rpc('ag_redeem', { p_code: code, p_ip: await ipTag(request) });
}

// 통행증 늘릴 때: 코드가 아직 있는지(아빠가 안 지웠는지)
export async function codeAlive(code) {
  return (await rpc('ag_code_alive', { p_code: code })) === true;
}
