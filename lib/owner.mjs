// 아빠 비밀 문구(OWNER_CODE) 확인. api/entitle.mjs 와 api/admin.mjs 가 같이 씀.
// 비교하기 전에 횟수부터 세므로, 같은 곳에서 15분에 5번 틀리면 맞는 문구를 넣어도 15분 동안 안 열림
import { ipTag, rpc } from './codes.mjs';

// 'ok' | 'bad' | 'locked'. 횟수를 셀 수 없으면(DB 오류) 던짐 → 부르는 쪽에서 열어 주지 않음
export async function checkOwner(request, text) {
  const id = await rpc('ag_try_begin', { p_ip: await ipTag(request) });
  if (id === null) return 'locked';
  const owner = process.env.OWNER_CODE || '';
  if (owner.length < 8 || typeof text !== 'string' || !(await sameText(text, owner))) return 'bad';
  await rpc('ag_try_ok', { p_id: id });
  return 'ok';
}

// 어디까지 맞았는지 걸린 시간으로 알 수 없게 비교
async function sameText(a, b) {
  const h = async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
