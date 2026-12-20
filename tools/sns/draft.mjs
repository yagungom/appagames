// GPT 팀원: 다음 주에 올릴 글 초안을 써서 큐에 넣음 (status: draft).
// 사용: OPENAI_API_KEY=... QUEUE_DIR=queue node tools/sns/draft.mjs
// 초안은 Claude 팀장이 검수해서 status 를 approved 로 바꿔야만 올라감.
import { join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { GAMES } from '../../js/games.js';
import { INFO } from '../game-info.mjs';
import { config, QUEUE, paused, readText, listPosts, savePost, nextMonday, ymd, slotTime } from './lib.mjs';

const KEY = process.env.OPENAI_API_KEY;
if (!KEY) {
  console.log('::warning::OPENAI_API_KEY 가 아직 없어 건너뜀');
  process.exit(0);
}
if (paused()) {
  console.log('일시정지 상태라 초안을 쓰지 않음');
  process.exit(0);
}

const games = GAMES.filter((g) => !g.hidden).map((g) => ({
  id: g.id,
  name: g.name,
  desc: g.desc,
  paid: !!g.paid,
  page: `https://appagames.vercel.app/game/${g.id}.html`,
  info: INFO[g.id] || null,
}));

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['posts'],
  properties: {
    posts: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['slot', 'text', 'reply_text', 'game_id', 'note'],
        properties: {
          slot: { type: 'integer', description: '슬롯 번호(0부터)' },
          text: { type: 'string', description: '본글. 500자 안쪽, 링크 없음' },
          reply_text: { type: 'string', description: '바로 다는 답글(링크 포함). 필요 없으면 빈 문자열' },
          game_id: { type: 'string', description: '다룬 게임 id, 없으면 빈 문자열' },
          note: { type: 'string', description: '팀장에게: 이 글을 이렇게 쓴 이유, 필요한 사진·영상' },
        },
      },
    },
  },
};

async function ask(model, instructions, input) {
  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      instructions,
      input,
      text: { format: { type: 'json_schema', name: 'sns_drafts', schema: SCHEMA, strict: true } },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${model}: ${res.status} ${data?.error?.message || ''}`);
  const text =
    data.output_text ||
    (data.output || []).flatMap((o) => o.content || []).find((c) => c.type === 'output_text')?.text;
  return { model, result: JSON.parse(text) };
}

async function askAny(instructions, input) {
  let last;
  for (const m of [process.env.OPENAI_MODEL || config.model, ...(config.fallbackModels || [])]) {
    try {
      return await ask(m, instructions, input);
    } catch (e) {
      console.warn('모델 실패:', e.message);
      last = e;
    }
  }
  throw last;
}

const monday = nextMonday();
const kwFile = join(dirname(QUEUE), 'keywords', 'latest.json');
const keywords = existsSync(kwFile) ? JSON.parse(readFileSync(kwFile, 'utf8')) : null;

for (const [channel, ch] of Object.entries(config.channels)) {
  if (!ch.enabled || !ch.slots) continue;
  const brief = readText(`marketing/channels/${channel}.md`);
  const past = listPosts(channel)
    .filter(({ post }) => post.status === 'published')
    .slice(-15)
    .map(({ post }) => ({ at: post.publish_at, text: post.text, game_id: post.game_id, metrics: post.metrics || null }));
  const slots = ch.slots.map((s, i) => ({ slot: i, kind: s.kind, publish_at: slotTime(monday, s.weekday, s.time) }));

  const instructions = `${readText('marketing/guide.md')}\n\n${brief}`;
  const input = JSON.stringify({
    week_of: ymd(monday),
    slots,
    games,
    recent_posts_with_metrics: past,
    naver_keywords: keywords,
    owner_notes: process.env.OWNER_NOTES || '',
  });

  const { model, result } = await askAny(instructions, input);
  for (const d of result.posts) {
    const s = slots[d.slot];
    if (!s) continue;
    const file = join(QUEUE, channel, `${s.publish_at.slice(0, 10)}-${d.slot}.json`);
    if (existsSync(file)) {
      console.log('이미 있음, 건너뜀:', file);
      continue;
    }
    savePost(file, {
      channel,
      kind: s.kind,
      publish_at: s.publish_at,
      status: 'draft',
      text: d.text,
      reply_text: d.reply_text,
      topic_tag: ch.topicTag || '',
      image_url: '',
      game_id: d.game_id,
      writer: { by: model, at: new Date().toISOString(), note: d.note },
      review: null,
      result: null,
    });
    console.log('초안:', file);
  }
}
