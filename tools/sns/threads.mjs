// 스레드 발행·숫자 모으기·토큰 연장.
// 사용: THREADS_TOKEN=... QUEUE_DIR=queue node tools/sns/threads.mjs publish|metrics|refresh
// publish: 팀장 검수와 형 확인을 거친(status approved + review.by + review.owner_ok) 글 중 올릴 시간이 된 것만 올림
import { appendFileSync } from 'node:fs';
import { paused, listPosts, savePost, sleep } from './lib.mjs';

const API = process.env.THREADS_API || 'https://graph.threads.net/v1.0';
const TOKEN = process.env.THREADS_TOKEN;
const USER = process.env.THREADS_USER_ID || 'me';
const LATE_LIMIT = 6 * 3600 * 1000; // 6시간 넘게 늦으면 올리지 않고 missed

if (!TOKEN) {
  console.log('::warning::THREADS_TOKEN 이 아직 없어 건너뜀');
  process.exit(process.argv[2] === 'check' ? 1 : 0);
}

async function call(method, path, params = {}) {
  const url = new URL(`${API}/${path}`);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  let res;
  if (method === 'GET') {
    for (const [k, v] of body) url.searchParams.set(k, v);
    res = await fetch(url);
  } else {
    res = await fetch(url, { method, body });
  }
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(`${path}: ${data?.error?.message || res.status}`);
  return data;
}

async function post(params) {
  const { id: creation_id } = await call('POST', `${USER}/threads`, params);
  await sleep(30000); // 문서 권장: 만들고 30초 쉬고 발행
  const { id } = await call('POST', `${USER}/threads_publish`, { creation_id });
  return id;
}

async function publish() {
  if (paused()) return console.log('일시정지 상태라 올리지 않음');
  const now = Date.now();
  for (const { file, post: p } of listPosts('threads')) {
    if (p.status !== 'approved' || !p.review?.by || !p.review?.owner_ok) continue;
    const at = Date.parse(p.publish_at);
    if (at > now) continue;
    if (now - at > LATE_LIMIT) {
      savePost(file, { ...p, status: 'missed' });
      console.log('시간 지나서 안 올림:', file);
      continue;
    }
    try {
      const params = p.image_url
        ? { media_type: 'IMAGE', image_url: p.image_url, text: p.text }
        : { media_type: 'TEXT', text: p.text };
      if (p.topic_tag) params.topic_tag = p.topic_tag;
      const id = await post(params);
      const { permalink } = await call('GET', id, { fields: 'permalink' });
      let reply_id = null;
      if (p.reply_text) reply_id = await post({ media_type: 'TEXT', text: p.reply_text, reply_to_id: id });
      savePost(file, { ...p, status: 'published', result: { id, reply_id, permalink, at: new Date().toISOString() } });
      console.log('올림:', permalink);
    } catch (e) {
      savePost(file, { ...p, status: 'failed', error: e.message });
      console.error('실패:', file, e.message);
      process.exitCode = 1;
    }
  }
}

async function metrics() {
  const since = Date.now() - 21 * 86400000;
  for (const { file, post: p } of listPosts('threads')) {
    if (p.status !== 'published' || !p.result?.id || Date.parse(p.publish_at) < since) continue;
    try {
      const { data } = await call('GET', `${p.result.id}/insights`, { metric: 'views,likes,replies,reposts,quotes' });
      const m = {};
      for (const d of data) m[d.name] = d.total_value?.value ?? d.values?.[0]?.value ?? 0;
      savePost(file, { ...p, metrics: { ...m, at: new Date().toISOString() } });
    } catch (e) {
      console.warn('숫자 못 가져옴:', file, e.message);
    }
  }
}

// 장기 토큰(60일)을 연장. 새 토큰은 GITHUB_OUTPUT 으로만 넘기고 화면엔 찍지 않음
async function refresh() {
  const url = new URL(`${API.replace(/\/v[\d.]+$/, '')}/refresh_access_token`);
  url.searchParams.set('grant_type', 'th_refresh_token');
  url.searchParams.set('access_token', TOKEN);
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || !data.access_token) throw new Error(`토큰 연장 실패: ${data?.error?.message || res.status}`);
  console.log(`::add-mask::${data.access_token}`);
  console.log(`연장됨. 남은 날: ${Math.round(data.expires_in / 86400)}일`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `token=${data.access_token}\n`);
}

// 토큰이 제대로 들어갔는지만 확인 (글은 안 올림)
async function check() {
  const me = await call('GET', 'me', { fields: 'username' });
  console.log(`연결됨: @${me.username}`);
}

const cmd = process.argv[2];
if (cmd === 'publish') await publish();
else if (cmd === 'metrics') await metrics();
else if (cmd === 'refresh') await refresh();
else if (cmd === 'check') await check();
else throw new Error('publish | metrics | refresh | check 중 하나');
