// SNS 자동화 공통 도구. 큐(올릴 글 목록)는 sns-queue 브랜치를 QUEUE_DIR 에 꺼내 두고 씀.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const QUEUE = process.env.QUEUE_DIR || join(ROOT, 'queue');
export const config = JSON.parse(readFileSync(join(ROOT, 'marketing', 'config.json'), 'utf8'));

export function paused() {
  return config.paused === true || process.env.SNS_PAUSED === 'true';
}

export function readText(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}

// 한 채널의 글 파일 전부 (이름순 = 날짜순)
export function listPosts(channel) {
  const dir = join(QUEUE, channel);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: join(dir, f), post: JSON.parse(readFileSync(join(dir, f), 'utf8')) }));
}

export function savePost(file, post) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(post, null, 2) + '\n');
}

// 한국 시간(UTC+9, 서머타임 없음) 날짜 계산
const KST = 9 * 3600 * 1000;
export function kstParts(date = new Date()) {
  const d = new Date(date.getTime() + KST);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() };
}
export function ymd({ y, m, day }) {
  return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
// 다음 주 월요일(한국 날짜). 오늘이 월요일이면 다음 주 월요일
export function nextMonday(now = new Date()) {
  const p = kstParts(now);
  const add = ((8 - p.weekday) % 7) || 7;
  return kstParts(new Date(now.getTime() + add * 86400000));
}
// 월요일 기준 weekday(1=월..0=일)·"HH:MM" → ISO 시각(+09:00)
export function slotTime(monday, weekday, hhmm) {
  const offset = (weekday + 6) % 7; // 월=0
  const d = new Date(Date.UTC(monday.y, monday.m - 1, monday.day) + offset * 86400000);
  return `${ymd({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate() })}T${hhmm}:00+09:00`;
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
