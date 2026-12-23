// 유료 게임 문지기: /play/<유료 게임>/ 요청은 통행증 쿠키가 있어야 게임 사이트에서 가져다 줌.
// 게임 사이트는 GATE_KEY 머리글이 없는 요청을 막으므로(각 게임 저장소 middleware.js), 웹에서 바로 열 수 없음.
// 환경 변수: ENTITLE_SECRET(통행증 서명), GATE_KEY(게임 사이트와 같은 값)
import { PAID } from './lib/paid.mjs';
import { codeAlive } from './lib/codes.mjs';
import { checkPass, clearCookie, readCookie } from './lib/pass.mjs';

export const config = {
  runtime: 'nodejs',
  matcher: ['/play/ganada/:path*', '/play/kokkok/:path*', '/play/ppodeuk/:path*', '/play/tiktak/:path*', '/play/bungeo/:path*', '/play/kkakkung/:path*', '/play/allok/:path*', '/play/pongpong/:path*', '/play/ting/:path*', '/play/wajang/:path*', '/play/ppippo/:path*'],
};

const PASS_HEADERS = ['accept', 'accept-language', 'range', 'if-none-match', 'if-modified-since', 'user-agent'];
const DROP = new Set(['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie']);

export default async function middleware(request) {
  const url = new URL(request.url);
  const m = url.pathname.match(/^\/play\/([a-z]+)(\/.*)?$/);
  const id = m && m[1];
  const site = id && PAID[id];
  if (!site) return new Response('Not found', { status: 404 });

  const pass = await checkPass(process.env.ENTITLE_SECRET, readCookie(request));
  const html = (request.headers.get('accept') || '').includes('text/html');
  // 무료 코드 통행증은 게임 화면(HTML)을 열 때마다 코드가 아직 있는지 봄 → 아빠가 지우면 바로 잠김
  if (pass && html && pass.kind.startsWith('c')) {
    let alive = true;
    try { alive = await codeAlive(pass.kind.slice(1)); } catch (e) { console.error('코드 확인 실패', e?.message); }
    if (!alive) {
      return new Response(null, { status: 302, headers: { location: new URL('/?locked=' + id, url).href, 'set-cookie': clearCookie } });
    }
  }
  if (!pass) {
    if (html) return Response.redirect(new URL('/?locked=' + id, url), 302);
    return new Response('Locked', { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });

  if (!m[2]) return Response.redirect(new URL('/play/' + id + '/index.html', url), 302);
  const path = m[2] === '/' ? '/index.html' : m[2];
  const headers = new Headers({ 'x-appagames-gate': process.env.GATE_KEY || '' });
  for (const h of PASS_HEADERS) { const v = request.headers.get(h); if (v) headers.set(h, v); }
  const up = await fetch(site + path + url.search, { method: request.method, headers, redirect: 'manual' });

  const out = new Headers();
  up.headers.forEach((v, k) => { if (!DROP.has(k)) out.set(k, v); });
  // 돈 낸 사람만 보는 것이라 공용 캐시에 남지 않게
  const cc = out.get('cache-control');
  out.set('cache-control', cc ? cc.replace(/\bpublic\b/, 'private') : 'private, no-cache');
  const loc = out.get('location');
  if (loc && loc.startsWith('/')) out.set('location', '/play/' + id + loc);
  return new Response(request.method === 'HEAD' ? null : up.body, { status: up.status, headers: out });
}
