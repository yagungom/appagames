// 게임 소개 페이지 만들기: node tools/make-game-pages.mjs
// js/games.js(이름·아이콘·유료) + tools/game-info.mjs(소개 글) + tools/seo.mjs(첫 화면 소개·자주 묻는 질문)
//   → game/<id>.html, game/index.html, sitemap.xml, llms.txt, index.html 의 seo 자리(머리글·소개), js/guide-info.js(고르면 열리는 화면 소개)
// 검색 로봇이 바로 읽을 수 있게 스크립트 없는 그냥 HTML 로 만듦 (CSP 그대로, 인라인 스크립트·스타일 없음)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GAMES } from '../js/games.js';
import { INFO } from './game-info.mjs';
import { SITE, NAME, TITLE, DESC, OG_IMAGE, LEAD, POINTS, faq, AI_BOTS } from './seo.mjs';
import { SECTIONS } from '../js/games.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const games = GAMES.filter((g) => !g.hidden && g.site);
for (const g of games) {
  if (!INFO[g.id]) throw new Error(`tools/game-info.mjs 에 ${g.id} 소개가 없어요`);
  if (!INFO[g.id].play?.length) throw new Error(`tools/game-info.mjs ${g.id} 에 play(혼자·여럿)가 없어요`);
  // 공유 카드·검색 그림으로 쓰는 큰 아이콘. 없으면 구글이 404 를 받음 (2026-12-24 allok 에서 실제로 있었음)
  if (!existsSync(join(ROOT, 'art/icons', `${g.id}.png`))) throw new Error(`art/icons/${g.id}.png (1024×1024) 가 없어요`);
}

// 구조화 데이터(JSON-LD). 실행되는 스크립트가 아니라 검색 로봇이 읽는 글이라 CSP(script-src 'self')에 걸리지 않음
const jsonld = (data) => `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
const minAge = (age) => Number((String(age).match(/\d+/) || [])[0]) || undefined;
const pageUrl = (g) => `${SITE}/game/${g.id}.html`;

function head({ title, desc, path, image, ld }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#2b2d6e">
  <link rel="canonical" href="${SITE}${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="무브잼 MoveJam">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:image" content="${SITE}${image}">
  <meta property="og:locale" content="ko_KR">
  <meta name="twitter:card" content="summary_large_image">
${ld ? jsonld(ld) : ''}  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="icon" href="/icons/icon-192.png" type="image/png">
  <link rel="stylesheet" href="/fonts/fonts.css">
  <link rel="stylesheet" href="/game/game.css">
</head>`;
}

const chip = (icon, text) => `<li><span aria-hidden="true">${icon}</span> ${esc(text)}</li>`;
const list = (items) => items.map((t) => `<li>${esc(t)}</li>`).join('\n          ');

function gamePage(g) {
  const i = INFO[g.id];
  const others = games.filter((o) => o.id !== g.id);
  const kind = i.kind || (g.tag ? `${g.tag} 학습 + 몸놀이` : '몸놀이');
  const desc = `${g.name}: ${i.summary} ${i.age}, ${i.time}, ${i.players}. ${i.kind ? '무브잼 게임.' : '폰 카메라로 온 가족이 몸으로 같이 하는 무브잼 게임.'}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame', name: g.name, url: pageUrl(g), description: i.summary,
        image: `${SITE}/art/icons/${g.id}.png`, inLanguage: 'ko',
        genre: [kind, ...(g.tag ? [`${g.tag} 교육`] : [])], gamePlatform: ['웹 브라우저', 'Android', 'iOS'],
        playMode: i.play.map((m) => (m === '혼자' ? 'https://schema.org/SinglePlayer' : 'https://schema.org/MultiPlayer')),
        audience: { '@type': 'PeopleAudience', suggestedMinAge: minAge(i.age) },
        isAccessibleForFree: !g.paid,
        ...(i.learn ? { teaches: i.learn } : {}),
        isPartOf: { '@type': 'WebSite', name: NAME, url: `${SITE}/` },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: '무브잼', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: '게임 소개', item: `${SITE}/game/` },
          { '@type': 'ListItem', position: 3, name: g.name, item: pageUrl(g) },
        ],
      },
    ],
  };
  return `${head({ title: `${g.name} – ${g.desc} | 무브잼`, desc, path: `/game/${g.id}.html`, image: `/art/icons/${g.id}.png`, ld })}
<body class="info-page c-${g.color}">
  <nav class="crumbs"><a href="/">← 무브잼</a> · <a href="/game/">게임 소개 모아 보기</a></nav>
  <main class="sheet">
    <header class="hero">
      <img class="hero-icon" src="/icons/${g.id}.webp" alt="" width="160" height="160">
      <div>
        <p class="kind">${esc(kind)}${g.paid ? ' · 🔒 전체판' : ' · 무료'}</p>
        <h1>${esc(g.name)}</h1>
        <p class="summary">${esc(i.summary)}</p>
      </div>
    </header>

    <ul class="chips">
      ${chip('🎂', i.age)}
      ${chip('⏱️', i.time)}
      ${chip('👨‍👩‍👧', i.players)}
      ${chip(i.device ? '📱' : '📷', i.device || '폰 카메라 또는 손가락')}
    </ul>

    <a class="play" href="${g.url}">▶ 바로 시작하기</a>
${g.paid ? '    <p class="paid-note">🔒 전체판(한 번 사면 계속)에 들어 있는 게임이에요. 누르면 여는 방법을 알려 드려요.</p>\n' : ''}
    <section>
      <h2>이렇게 놀아요</h2>
      <ol class="how">
          ${list(i.how)}
      </ol>
    </section>
${i.learn ? `
    <section>
      <h2>배우는 것</h2>
      <ul class="pills learn">
          ${list(i.learn)}
      </ul>
    </section>
` : ''}
    <section>
      <h2>키워 주는 것</h2>
      <ul class="pills">
          ${list(i.grow)}
      </ul>
    </section>

    <section>
      <h2>고를 수 있어요</h2>
      <ul class="modes">
          ${list(i.modes)}
      </ul>
    </section>

    <section class="tip">
      <h2>부모님께</h2>
      <p>${esc(i.tip)}</p>
      <p>${i.device ? '' : '카메라 화면은 이 기기 안에서만 보고, 저장하거나 보내지 않아요. '}랭킹에는 실명 대신 별명만 적어요.</p>
    </section>

    <section>
      <h2>준비물</h2>
      <ul class="ready">
${i.ready ? `          ${list(i.ready)}\n` : `        <li>폰 하나 (가로로 세워 두기)</li>
        <li>있으면 더 좋아요: TV에 폰 화면 띄우기(미러링)</li>
        <li>화면에서 두세 걸음 떨어질 공간</li>
`}      </ul>
    </section>

    <section>
      <h2>다른 게임</h2>
      <ul class="others">
${others.map((o) => `        <li><a href="/game/${o.id}.html"><img src="/icons/${o.id}.webp" alt="" width="56" height="56"><span>${esc(o.name)}</span></a></li>`).join('\n')}
      </ul>
    </section>
  </main>
  <footer class="foot"><a href="/">무브잼 MoveJam</a> · <a href="/privacy.html">개인정보 처리방침</a></footer>
</body>
</html>
`;
}

function indexPage() {
  const desc = '무브잼은 폰 카메라로 온 가족이 몸으로 같이 하는 게임 모음이에요. 게임마다 나이·시간·하는 법·배우는 것을 모아 봤어요.';
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: '무브잼 게임 목록',
    itemListElement: games.map((g, n) => ({ '@type': 'ListItem', position: n + 1, url: pageUrl(g), name: g.name })),
  };
  return `${head({ title: '게임 소개 | 무브잼 MoveJam', desc, path: '/game/', image: OG_IMAGE, ld })}
<body class="info-page">
  <nav class="crumbs"><a href="/">← 무브잼</a></nav>
  <main class="sheet">
    <header class="hero">
      <div>
        <p class="kind">무브잼 MoveJam</p>
        <h1>게임 소개</h1>
        <p class="summary">${esc(desc)}</p>
      </div>
    </header>
    <ul class="cards">
${games.map((g) => {
    const i = INFO[g.id];
    return `      <li class="c-${g.color}"><a href="/game/${g.id}.html">
        <img src="/icons/${g.id}.webp" alt="" width="96" height="96">
        <span class="card-text"><span class="card-name"><strong>${esc(g.name)}</strong>${g.tag ? ` <em>${esc(g.tag)}</em>` : ''}${g.paid ? ' 🔒' : ''}</span>
        <span>${esc(i.summary)}</span>
        <small>${esc(i.age)} · ${esc(i.time)} · ${esc(i.players)}</small></span>
      </a></li>`;
  }).join('\n')}
    </ul>
  </main>
  <footer class="foot"><a href="/">무브잼 MoveJam</a> · <a href="/privacy.html">개인정보 처리방침</a></footer>
</body>
</html>
`;
}

// sitemap 의 lastmod = 그 페이지 글이 진짜로 바뀐 날(한국 날짜). 구글은 날짜가 실제와 맞을 때만 믿으므로,
// 만들기 전 파일과 견줘서 글이 그대로면 예전 날짜를 두고, 달라졌을 때만 오늘로 바꿈.
// 새 게임이 나올 때마다 모든 페이지가 바뀐 것처럼 되지 않게 '다른 게임' 목록은 빼고 견줌
const read = (f) => (existsSync(join(ROOT, f)) ? readFileSync(join(ROOT, f), 'utf8') : '');
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const oldDates = Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
const body = (html) => html.replace(/<h2>다른 게임<\/h2>[\s\S]*?<\/ul>/, '');
const lastmod = {};
const write = (file, html, path) => {
  const loc = SITE + path;
  lastmod[loc] = (body(read(file)) === body(html) && oldDates[loc]) || today;
  writeFileSync(join(ROOT, file), html);
};

mkdirSync(join(ROOT, 'game'), { recursive: true });
for (const g of games) write(`game/${g.id}.html`, gamePage(g), `/game/${g.id}.html`);
write('game/index.html', indexPage(), '/game/');

// ── 첫 화면(index.html): 머리글(제목·설명·공유 카드·구조화 데이터)과 아래쪽 소개·게임 목록·자주 묻는 질문 ──
const QA = faq(games, INFO);
const mainLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#site`, name: '무브잼', alternateName: ['MoveJam', '무브잼 MoveJam'], url: `${SITE}/`, inLanguage: 'ko', description: DESC },
    {
      '@type': 'WebApplication', '@id': `${SITE}/#app`, name: NAME, url: `${SITE}/`, description: LEAD,
      applicationCategory: 'GameApplication', operatingSystem: '웹 브라우저 (Android·iOS·Windows·macOS)',
      inLanguage: 'ko', image: `${SITE}${OG_IMAGE}`, browserRequirements: '카메라가 있는 기기',
      audience: { '@type': 'PeopleAudience', suggestedMinAge: Math.min(...games.map((g) => minAge(INFO[g.id].age) || 99)) },
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW', description: `몸놀이 게임 ${games.filter((g) => !g.paid).length}개 무료` },
    },
    {
      '@type': 'ItemList', name: '무브잼 게임 목록',
      itemListElement: games.map((g, n) => ({ '@type': 'ListItem', position: n + 1, url: pageUrl(g), name: g.name })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: QA.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
};
const mainHead = `  <title>${esc(TITLE)}</title>
  <meta name="description" content="${esc(DESC)}">
  <link rel="canonical" href="${SITE}/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(NAME)}">
  <meta property="og:title" content="${esc(TITLE)}">
  <meta property="og:description" content="${esc(DESC)}">
  <meta property="og:url" content="${SITE}/">
  <meta property="og:image" content="${SITE}${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="ko_KR">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
${jsonld(mainLd)}`;
const mainAbout = `  <section class="intro" aria-labelledby="intro-title">
    <div class="intro-in">
      <h2 class="intro-h" id="intro-title">무브잼은 이런 게임이에요</h2>
      <p class="intro-lead">${esc(LEAD)}</p>
      <ul class="intro-points">
${POINTS.map((p) => `        <li><strong>${esc(p.k)}</strong><span>${esc(p.v)}</span></li>`).join('\n')}
      </ul>

      <h2 class="intro-h">게임 ${games.length}개</h2>
${SECTIONS.map((sec) => {
    const gs = games.filter((g) => g.group === sec.id);
    if (!gs.length) return '';
    return `      <h3 class="intro-sec">${esc(sec.name)} <small>${esc(sec.hint)}</small></h3>
      <ul class="intro-games">
${gs.map((g) => `        <li class="c-${g.color}"><a href="/game/${g.id}.html"><img src="/icons/${g.id}.webp" alt="" width="64" height="64" loading="lazy"><span><strong>${esc(g.name)}</strong><small>${esc(g.desc)} · ${esc(INFO[g.id].age)}${g.paid ? ' · 전체판' : ' · 무료'}</small></span></a></li>`).join('\n')}
      </ul>`;
  }).filter(Boolean).join('\n')}
      <p class="intro-more"><a href="/game/">게임 소개 모아 보기 →</a></p>

      <h2 class="intro-h">자주 묻는 질문</h2>
      <div class="faq">
${QA.map(({ q, a }) => `        <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
      </div>
      <p class="intro-foot"><a href="/privacy.html">개인정보 처리방침</a></p>
    </div>
  </section>
`;
const fill = (html, key, body) => {
  const re = new RegExp(`(<!-- seo:${key}:start[^>]*-->\\n)[\\s\\S]*?(\\s*<!-- seo:${key}:end -->)`);
  if (!re.test(html)) throw new Error(`index.html 에 seo:${key} 자리가 없어요`);
  return html.replace(re, (_, a, b) => a + body.replace(/\n$/, '') + b);
};
const indexPath = join(ROOT, 'index.html');
let main = readFileSync(indexPath, 'utf8');
main = fill(main, 'head', mainHead);
main = fill(main, 'about', mainAbout);
write('index.html', main, '/');

const urls = ['/', '/game/', ...games.map((g) => `/game/${g.id}.html`)].map((u) => SITE + u);
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${lastmod[u]}</lastmod></url>`).join('\n')}
</urlset>
`);

// ── 고르면 크게 열리는 화면(js/launch.js)의 짧은 소개. 괄호 안 덧말은 뺌 ──
const short = (x) => x.replace(/\s*\([^)]*\)/g, '');
writeFileSync(join(ROOT, 'js/guide-info.js'), `// node tools/make-game-pages.mjs 가 만듦 (고치려면 tools/game-info.mjs)
export const GUIDE_INFO = ${JSON.stringify(Object.fromEntries(games.map((g) => { const i = INFO[g.id]; return [g.id, { summary: i.summary, age: i.age, players: short(i.players), time: short(i.time) }]; })), null, 2)};
`);

// ── llms.txt: AI가 사이트를 한 번에 이해하도록 쓴 요약 (https://llmstxt.org 형식) ──
writeFileSync(join(ROOT, 'llms.txt'), `# ${NAME}

> ${LEAD}

- 주소: ${SITE}/
- 대상: 3살 아이부터 어른까지, 온 가족
- 필요한 것: 카메라가 있는 폰·태블릿·노트북 (앱 설치 없음, TV 미러링 추천)
- 개인정보: 카메라 화면은 기기 안에서만 쓰고 저장·전송하지 않음
- 가격: 몸놀이 게임 ${games.filter((g) => !g.paid).length}개 무료, 나머지는 한 번 사는 전체판

## 게임
${SECTIONS.map((sec) => {
    const gs = games.filter((g) => g.group === sec.id);
    if (!gs.length) return '';
    return `\n### ${sec.name} (${sec.hint})\n${gs.map((g) => {
      const i = INFO[g.id];
      return `- [${g.name}](${pageUrl(g)}): ${i.summary} (${i.age}, ${i.time}, ${i.players}${g.paid ? ', 전체판' : ', 무료'})`;
    }).join('\n')}`;
  }).join('\n')}

## 자주 묻는 질문
${QA.map(({ q, a }) => `\n### ${q}\n${a}`).join('\n')}

## 더 보기
- [게임 소개 모아 보기](${SITE}/game/)
- [개인정보 처리방침](${SITE}/privacy.html)
`);
// ── robots.txt: 검색 로봇·AI 검색 로봇 모두 들어오게, 게임 화면·관리·서버만 빼고 ──
const block = 'Disallow: /admin.html\nDisallow: /api/\nDisallow: /play/';
writeFileSync(join(ROOT, 'robots.txt'), `# 무브잼 MoveJam — node tools/make-game-pages.mjs 가 만듦 (AI 로봇 목록은 tools/seo.mjs)
# 검색 로봇과 AI 검색 로봇 모두 환영해요. 게임 화면(/play/)·관리(/admin.html)·서버(/api/)만 빼고
# 사이트 요약은 /llms.txt

User-agent: *
${block}

${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
${block}

Sitemap: ${SITE}/sitemap.xml
`);
console.log(`소개 페이지 ${games.length}개 + 모아 보기 + sitemap.xml + llms.txt + robots.txt + 첫 화면 seo 자리 만듦`);
