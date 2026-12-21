// 키워드 조사: 부모들이 네이버에서 실제로 찾는 말과 추세를 모아 GPT 초안에 넘김.
// - 네이버 검색어 트렌드 API (NAVER_CLIENT_ID / NAVER_CLIENT_SECRET, 네이버 클라우드 NAVER API HUB.
//   2026-07-31부터 개발자센터 데이터랩은 새 신청이 막혀 HUB로 옮김. 무료 월 5만 번)
// - 네이버 검색광고 키워드 도구 (NAVER_AD_API_KEY / NAVER_AD_SECRET / NAVER_AD_CUSTOMER_ID, searchad.naver.com)
// 키가 없으면 그 부분만 건너뜀. 결과: QUEUE_DIR/../keywords/latest.json
import { createHmac } from 'node:crypto';
import { join, dirname } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { config, QUEUE, kstParts, ymd } from './lib.mjs';

const seeds = config.keywords?.seeds || [];
const out = { at: new Date().toISOString(), trends: null, volumes: null };

async function trends() {
  const id = process.env.NAVER_CLIENT_ID;
  const secret = process.env.NAVER_CLIENT_SECRET;
  if (!id || !secret) return console.log('검색어 트렌드 키 없음, 건너뜀');
  const end = kstParts();
  const start = kstParts(new Date(Date.now() - 90 * 86400000));
  // 한 번에 5묶음까지라 나눠서 부름 (묶음끼리 상대값이라 나눈 묶음 사이 비교는 대략)
  const results = [];
  for (let i = 0; i < seeds.length; i += 5) {
    const groups = seeds.slice(i, i + 5).map((k) => ({ groupName: k, keywords: [k] }));
    const res = await fetch('https://naverapihub.apigw.ntruss.com/search-trend/v1/search', {
      method: 'POST',
      headers: { 'X-NCP-APIGW-API-KEY-ID': id, 'X-NCP-APIGW-API-KEY': secret, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate: ymd(start), endDate: ymd(end), timeUnit: 'week', keywordGroups: groups }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`검색어 트렌드: ${res.status} ${data.errorMessage || data.error?.message || ''}`);
    results.push(...data.results);
  }
  // 묶음별 최근 4주 평균 vs 그 전 4주 평균 (상대값 0~100)
  out.trends = results.map((r) => {
    const v = r.data.map((d) => d.ratio);
    const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
    const recent = avg(v.slice(-4));
    const before = avg(v.slice(-8, -4));
    return { keyword: r.title, recent: +recent.toFixed(1), change: before ? +((recent / before - 1) * 100).toFixed(0) : null };
  });
}

async function volumes() {
  const key = process.env.NAVER_AD_API_KEY;
  const secret = process.env.NAVER_AD_SECRET;
  const customer = process.env.NAVER_AD_CUSTOMER_ID;
  if (!key || !secret || !customer) return console.log('검색광고 키 없음, 건너뜀');
  const path = '/keywordstool';
  const all = [];
  // 한 번에 힌트 키워드 5개까지, 띄어쓰기 없이
  for (let i = 0; i < seeds.length; i += 5) {
    const ts = String(Date.now());
    const sig = createHmac('sha256', secret).update(`${ts}.GET.${path}`).digest('base64');
    const hint = seeds.slice(i, i + 5).map((s) => s.replace(/\s+/g, '')).join(',');
    const res = await fetch(`https://api.searchad.naver.com${path}?hintKeywords=${encodeURIComponent(hint)}&showDetail=1`, {
      headers: { 'X-Timestamp': ts, 'X-API-KEY': key, 'X-Customer': customer, 'X-Signature': sig },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`검색광고: ${res.status} ${data.title || data.message || ''}`);
    all.push(...data.keywordList);
  }
  const num = (x) => (typeof x === 'number' ? x : 5); // '< 10' 은 5로
  const seen = new Set();
  out.volumes = all
    .map((k) => ({ keyword: k.relKeyword, monthly: num(k.monthlyPcQcCnt) + num(k.monthlyMobileQcCnt), competition: k.compIdx }))
    .filter((k) => !seen.has(k.keyword) && seen.add(k.keyword))
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, 40);
}

for (const step of [trends, volumes]) {
  try {
    await step();
  } catch (e) {
    console.warn(e.message);
  }
}
const file = join(dirname(QUEUE), 'keywords', 'latest.json');
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
console.log('키워드 저장:', file, out.trends ? `추세 ${out.trends.length}` : '', out.volumes ? `검색량 ${out.volumes.length}` : '');
