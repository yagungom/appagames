// 곧 올릴 글이 있으면 그 시간까지 기다림. GitHub 예약 작업이 몇 시간씩 늦게 돌아서(2026-12 실제 간격 4~7시간)
// 미리 켜진 작업이 제시간까지 기다렸다가 「SNS 발행」을 깨우는 데 씀 (sns-timer.yml).
// 사용: QUEUE_DIR=queue node tools/sns/due.mjs  → GITHUB_OUTPUT 에 due=true|false
import { appendFileSync } from 'node:fs';
import { config, listPosts, paused, sleep } from './lib.mjs';

const AHEAD = 5.5 * 3600 * 1000; // GitHub 작업 하나는 6시간까지라 그 안쪽만 기다림
const LATE = 6 * 3600 * 1000;    // threads.mjs 의 LATE_LIMIT 과 같음

const now = Date.now();
const times = paused() ? [] : Object.keys(config.channels)
  .flatMap((ch) => listPosts(ch))
  .filter(({ post: p }) => p.status === 'approved' && p.review?.by && p.review?.owner_ok)
  .map(({ post: p }) => Date.parse(p.publish_at))
  .filter((at) => at > now - LATE && at <= now + AHEAD)
  .sort((a, b) => a - b);

if (times.length) {
  const wait = Math.max(0, times[0] - now);
  console.log(`올릴 시간 ${new Date(times[0]).toISOString()}, ${Math.round(wait / 60000)}분 기다림`);
  await sleep(wait + 2000);
} else {
  console.log('곧 올릴 글 없음');
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `due=${times.length > 0}\n`);
