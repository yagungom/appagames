// 아빠용 관리: 무료 코드 만들기·보기·지우기 (/admin.html 에서 부름)
// POST { admin: OWNER_CODE, action: 'list' | 'new' | 'delete' | 'unlock', name?, code? }
import { rpc } from '../lib/codes.mjs';
import { makePass, passCookie } from '../lib/pass.mjs';

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

async function same(a, b) {
  const h = async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function POST(request) {
  let b = {};
  try { b = await request.json(); } catch { /* 빈 몸 */ }
  const owner = process.env.OWNER_CODE || '';
  if (owner.length < 8 || typeof b.admin !== 'string' || !(await same(b.admin.trim(), owner))) {
    await new Promise((r) => setTimeout(r, 800)); // 막 넣어 보기 늦추기
    return json({ error: 'forbidden' }, 403);
  }
  try {
    if (b.action === 'list') return json({ codes: await rpc('ag_code_list', {}) });
    if (b.action === 'new') {
      const name = String(b.name || '').trim().slice(0, 20);
      if (!name) return json({ error: 'no_name' }, 400);
      return json({ code: await rpc('ag_code_new', { p_name: name }) });
    }
    if (b.action === 'delete' && /^[0-9]{6}$/.test(String(b.code))) {
      await rpc('ag_code_delete', { p_code: String(b.code) });
      return json({ ok: true });
    }
    if (b.action === 'unlock') {
      return json({ ok: true }, 200, { 'set-cookie': passCookie(await makePass(process.env.ENTITLE_SECRET)) });
    }
  } catch (e) {
    console.error('관리 실패', e?.message);
    return json({ error: 'failed' }, 502);
  }
  return json({ error: 'bad_action' }, 400);
}
