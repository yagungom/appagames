// 게임 소개 페이지 만들기: node tools/make-game-pages.mjs
// js/games.js(이름·아이콘·유료) + tools/game-info.mjs(소개 글) → game/<id>.html, game/index.html, sitemap.xml
// 검색 로봇이 바로 읽을 수 있게 스크립트 없는 그냥 HTML 로 만듦 (CSP 그대로, 인라인 스크립트·스타일 없음)
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GAMES } from '../js/games.js';
import { INFO } from './game-info.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://movejam.app';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const games = GAMES.filter((g) => !g.hidden && g.site);
for (const g of games) if (!INFO[g.id]) throw new Error(`tools/game-info.mjs 에 ${g.id} 소개가 없어요`);

function head({ title, desc, path, image }) {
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
  <link rel="manifest" href="/manifest.webmanifest">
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
  return `${head({ title: `${g.name} – ${g.desc} | 무브잼`, desc, path: `/game/${g.id}.html`, image: `/art/icons/${g.id}.png` })}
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
      <p>카메라 화면은 이 기기 안에서만 보고, 저장하거나 보내지 않아요. 랭킹에는 실명 대신 별명만 적어요.</p>
    </section>

    <section>
      <h2>준비물</h2>
      <ul class="ready">
        <li>폰 하나 (가로로 세워 두기)</li>
        <li>있으면 더 좋아요: TV에 폰 화면 띄우기(미러링)</li>
        <li>화면에서 두세 걸음 떨어질 공간</li>
      </ul>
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
  return `${head({ title: '게임 소개 | 무브잼 MoveJam', desc, path: '/game/', image: '/icons/icon-512.png' })}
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

mkdirSync(join(ROOT, 'game'), { recursive: true });
for (const g of games) writeFileSync(join(ROOT, 'game', `${g.id}.html`), gamePage(g));
writeFileSync(join(ROOT, 'game', 'index.html'), indexPage());

const urls = ['/', '/game/', ...games.map((g) => `/game/${g.id}.html`)];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`소개 페이지 ${games.length}개 + 모아 보기 + sitemap.xml 만듦`);
