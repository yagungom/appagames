// 게임 목소리 만들기 — 게임 저장소의 대사표(docs/voice-lines.json)를 읽어 TTS AI로 mp3를 만들어요
//  자세한 순서: docs/VOICE.md
//
//  node tools/make-voices.mjs ../ganada              → 없는 파일만 만들기 (이미 있는 건 건너뜀, 중간에 끊겨도 다시 돌리면 이어서)
//  node tools/make-voices.mjs ../ganada --sample     → 목소리 고르기용 샘플만 (voice-samples/ 폴더, 저장소에 안 올림)
//  node tools/make-voices.mjs ../ganada --force      → 전부 새로 만들기 (목소리를 바꿨을 때)
//  node tools/make-voices.mjs ../ganada --index      → 만들지 않고 assets/voice/index.json 만 다시 쓰기
//  node tools/make-voices.mjs --list-voices          → (ElevenLabs) 내 계정에서 쓸 수 있는 목소리 이름·ID 보기
//
//  API 키는 환경 변수로만 받아요 (파일에 적거나 커밋하지 않기)
//    ElevenLabs: ELEVENLABS_API_KEY   ·   OpenAI: OPENAI_API_KEY
//  어느 서비스·목소리를 쓸지는 tools/voice-config.json
//  Node 22 이상 (fetch 내장)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const repoArg = args.find((a) => !a.startsWith('--'));
const CONFIG = JSON.parse(readFileSync(new URL('./voice-config.json', import.meta.url), 'utf8'));
const provider = (args.find((a) => a.startsWith('--provider='))?.split('=')[1]) || CONFIG.provider;
const P = CONFIG[provider];
if (!P) die(`voice-config.json 에 "${provider}" 설정이 없어요`);

function die(msg) { console.error(`❌ ${msg}`); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function apiKey() {
  const name = provider === 'openai' ? 'OPENAI_API_KEY' : 'ELEVENLABS_API_KEY';
  const k = process.env[name];
  if (!k) die(`${name} 환경 변수가 없어요. docs/VOICE.md 의 'API 키 넣기'를 보세요`);
  return k;
}

// 줄 하나에 쓸 목소리: 분위기(style)별 목소리가 있으면 그것, 없으면 언어별 기본
function voiceFor(line) {
  return P.styleVoices?.[`${line.lang}.${line.style}`] || P.styleVoices?.[line.style] || P.voices[line.lang] || P.voices.default;
}

// ── 서비스별 요청 ──
async function ttsElevenLabs(line, key, voiceOverride) {
  const voiceId = voiceOverride || voiceFor(line);
  if (!voiceId || voiceId.startsWith('<')) die('voice-config.json 의 elevenlabs.voices 에 목소리 ID를 넣어 주세요 (--list-voices 로 확인)');
  const body = { text: line.text, model_id: P.model, voice_settings: { ...P.settings, ...(P.styleSettings?.[line.style] || {}) } };
  if (P.languageCode) body.language_code = line.lang;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${P.format || 'mp3_44100_128'}`, {
    method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify(body),
  });
  if (!r.ok) throw Object.assign(new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`), { status: r.status });
  return Buffer.from(await r.arrayBuffer());
}

async function ttsOpenAI(line, key, voiceOverride) {
  const style = P.styles?.[line.style] || P.styles?.teacher || '';
  const langNote = P.languageNotes?.[line.lang] || '';
  const r = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: P.model, voice: voiceOverride || voiceFor(line), input: line.text, instructions: `${style} ${langNote}`.trim(), response_format: 'mp3' }),
  });
  if (!r.ok) throw Object.assign(new Error(`OpenAI ${r.status}: ${(await r.text()).slice(0, 300)}`), { status: r.status });
  return Buffer.from(await r.arrayBuffer());
}

const tts = provider === 'openai' ? ttsOpenAI : ttsElevenLabs;

// 잠깐 막히면(429·5xx) 기다렸다 다시
async function ttsRetry(line, key, voiceOverride) {
  for (let i = 0; ; i++) {
    try { return await tts(line, key, voiceOverride); }
    catch (e) {
      const again = (e.status === 429 || e.status >= 500 || !e.status) && i < 4;
      if (!again) throw e;
      const wait = 3000 * 2 ** i; console.log(`   … ${e.message.slice(0, 80)} → ${wait / 1000}초 뒤 다시`); await sleep(wait);
    }
  }
}

// ── 목소리 목록 (ElevenLabs) ──
if (flag('--list-voices')) {
  if (provider !== 'elevenlabs') die('--list-voices 는 ElevenLabs 용이에요 (OpenAI 목소리 이름은 docs/VOICE.md)');
  const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': apiKey() } });
  if (!r.ok) die(`목록을 못 받았어요 ${r.status}: ${await r.text()}`);
  const { voices } = await r.json();
  for (const v of voices) console.log(`${v.voice_id}  ${v.name}  ${Object.values(v.labels || {}).join(', ')}`);
  process.exit(0);
}

if (!repoArg) die('게임 저장소 폴더를 알려 주세요. 예: node tools/make-voices.mjs ../ganada');
const repo = resolve(repoArg);
const linesPath = join(repo, 'docs', 'voice-lines.json');
if (!existsSync(linesPath)) die(`${linesPath} 가 없어요. 게임 저장소에서 먼저 node tools/voice-lines.mjs 를 실행하세요`);
const data = JSON.parse(readFileSync(linesPath, 'utf8'));
const outDir = join(repo, 'assets', 'voice');

function writeIndex() {
  mkdirSync(outDir, { recursive: true });
  const have = new Set(readdirSync(outDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
  const files = data.lines.map((l) => l.id).filter((id) => have.has(id));
  const extra = [...have].filter((id) => !data.lines.some((l) => l.id === id));
  writeFileSync(join(outDir, 'index.json'), `${JSON.stringify({ provider, model: P.model, made: new Date().toISOString().slice(0, 10), files }, null, 0)}\n`);
  console.log(`📄 assets/voice/index.json: ${files.length}/${data.lines.length}개${extra.length ? ` · 대사표에 없는 옛 파일 ${extra.length}개 (지워도 됨: ${extra.slice(0, 5).join(', ')}${extra.length > 5 ? ' …' : ''})` : ''}`);
  return files.length;
}

if (flag('--index')) { writeIndex(); process.exit(0); }

const key = apiKey();

// ── 샘플: 몇 문장을 여러 목소리로 ──
if (flag('--sample')) {
  const dir = resolve(new URL('../voice-samples', import.meta.url).pathname, data.repo);
  mkdirSync(dir, { recursive: true });
  const pickStyle = (st, lang) => data.lines.find((l) => l.style === st && l.lang === lang);
  const picks = [...new Set([pickStyle('teacher', 'ko'), pickStyle('teacher', 'en'), pickStyle('friend', 'ko'), pickStyle('coach', 'en'), pickStyle('cheer', 'ko'), data.lines[1]].filter(Boolean))].slice(0, 4);
  const candidates = P.sampleVoices?.length ? P.sampleVoices : [...new Set(Object.values(P.voices))];
  for (const v of candidates) {
    const vid = typeof v === 'string' ? v : v.id, name = typeof v === 'string' ? v : v.name;
    for (const [i, l] of picks.entries()) {
      const f = join(dir, `${provider}-${name}-${i + 1}-${l.lang}.mp3`.replace(/[^\w.-]+/g, '_'));
      try { writeFileSync(f, await ttsRetry(l, key, vid)); console.log(`🎧 ${f}  「${l.text}」`); }
      catch (e) { console.error(`❌ 목소리 ${name}: ${e.message}`); break; }
    }
  }
  console.log(`\n샘플을 들어 보고 마음에 드는 목소리를 tools/voice-config.json 의 ${provider}.voices 에 넣으세요 (voice-samples/ 는 커밋하지 않아요)`);
  process.exit(0);
}

// ── 전체 만들기 ──
mkdirSync(outDir, { recursive: true });
const force = flag('--force');
const todo = data.lines.filter((l) => force || !existsSync(join(outDir, `${l.id}.mp3`)));
const chars = todo.reduce((n, l) => n + l.text.length, 0);
console.log(`🎙️ ${data.title}: ${data.lines.length}문장 중 ${todo.length}개 만들기 (글자 ${chars}자) · ${provider} ${P.model}`);
let made = 0;
for (const l of todo) {
  try {
    const buf = await ttsRetry(l, key);
    if (buf.length < 500) throw new Error(`파일이 너무 작아요 (${buf.length}바이트)`);
    writeFileSync(join(outDir, `${l.id}.mp3`), buf);
    made++;
    if (made % 20 === 0 || made === todo.length) console.log(`   ${made}/${todo.length} …「${l.text}」`);
    if (P.delayMs) await sleep(P.delayMs);
  } catch (e) {
    console.error(`❌ 「${l.text}」(${l.id}) 실패: ${e.message}`);
    if (e.status === 401 || e.status === 402 || e.status === 403) { console.error('   키·남은 크레딧을 확인하세요. 만든 것까지는 저장돼요'); break; }
  }
}
const n = writeIndex();
console.log(n === data.lines.length ? '✅ 다 만들었어요. 들어 보고 커밋하세요' : `⚠️ ${data.lines.length - n}개가 아직 없어요. 다시 실행하면 없는 것만 이어서 만들어요 (없는 문장은 게임에서 기기 음성으로 나와요)`);
