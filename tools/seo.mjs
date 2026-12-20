// 검색(SEO)·답변(AEO)·AI 검색(GEO) 대응 글. `node tools/make-game-pages.mjs` 가 이 글로
// 첫 화면(index.html)의 머리글·소개·자주 묻는 질문, llms.txt, 구조화 데이터(JSON-LD)를 다시 만듦.
// 원칙: 질문 하나에 첫 문장이 바로 답이 되게, 숫자·이름은 실제와 똑같이, 화면에 보이는 글과 구조화 데이터는 같은 글.
// 게임 이름·개수는 js/games.js, 게임별 나이·인원은 tools/game-info.mjs 에서 가져오므로 여기 숫자를 따로 적지 않음.

export const SITE = 'https://movejam.app';
export const NAME = '무브잼 MoveJam';

// 검색 결과 제목(60자 안쪽)과 설명(150자 안쪽). 사람들이 실제로 찾는 말(가족 게임·카메라·몸놀이·아이)을 앞에
export const TITLE = '무브잼 MoveJam – 온 가족 카메라 몸놀이 게임 | 컨트롤러 없이 TV 앞에서';
export const DESC = '무브잼은 폰 카메라가 몸 움직임을 알아보는 가족 게임 모음이에요. 컨트롤러도 앱 설치도 없이 TV 앞에서 손을 뻗고 팔을 펄럭이며 3살 아이부터 어른까지 같이 놀아요.';
export const OG_IMAGE = '/icons/og.png';

// 첫 화면 아래 소개 (AI가 "무브잼이 뭐야?"에 그대로 쓸 수 있는 한 문단)
export const LEAD = '무브잼(MoveJam)은 폰 카메라로 온 가족이 몸으로 같이 하는 게임 모음이에요. 컨트롤러도 앱 설치도 없이, 인터넷 창에서 열고 TV 앞에서 손을 뻗고 팔을 펄럭이며 놀아요.';
export const POINTS = [
  { k: '컨트롤러 없이', v: '폰 카메라가 손·팔·발 움직임을 알아봐요.' },
  { k: '3살부터 어른까지', v: '아기 모드, 어른·아이 규칙으로 같이 겨뤄요.' },
  { k: '카메라는 기기 안에서만', v: '화면을 저장하거나 보내지 않아요.' },
];

// 자주 묻는 질문. 화면(첫 화면 아래)과 FAQPage 구조화 데이터에 똑같이 들어감
export function faq(games, info) {
  const free = games.filter((g) => !g.paid);
  const paid = games.filter((g) => g.paid);
  const name = (id) => games.find((g) => g.id === id)?.name || id;
  return [
    {
      q: '무브잼은 어떤 게임인가요?',
      a: `무브잼은 폰 카메라가 몸 움직임을 알아보는 가족 게임 모음이에요. 컨트롤러 없이 손을 뻗어 잡고, 팔을 펄럭이고, 발로 차면서 TV 앞에서 같이 놀아요. 지금 게임 ${games.length}개가 있어요.`,
    },
    {
      q: '무엇이 필요한가요?',
      a: '카메라가 있는 폰·태블릿·노트북 하나면 돼요. 앱을 깔지 않아도 인터넷 창에서 바로 열려요. 폰을 가로로 세워 두고 두세 걸음 떨어지면 되고, 폰 화면을 TV에 띄우면(미러링) 더 크게 볼 수 있어요.',
    },
    {
      q: '몇 살부터 할 수 있나요?',
      a: `${name('pudeok')}는 ${info.pudeok.age} 할 수 있고, 한글·영어·시계를 배우는 게임은 4~8살에 맞춰져 있어요. 느리고 너그러운 아기 모드가 있는 게임도 있고, 어른은 어른 규칙으로 아이와 비슷하게 겨룰 수 있어요.`,
    },
    {
      q: '무료인가요?',
      a: `몸으로 노는 게임 ${free.length}개(${free.map((g) => g.name).join('·')})는 무료예요. 나머지 ${paid.length}개(${paid.map((g) => g.name).join('·')})는 한 번 사면 계속 쓰는 전체판에 들어 있어요. 회원 가입은 필요 없어요.`,
    },
    {
      q: '카메라 영상이 저장되나요?',
      a: '아니요. 카메라 화면은 그 기기 안에서 몸 위치를 알아보는 데만 쓰고, 저장하거나 서버로 보내지 않아요. 랭킹에는 실명 대신 별명만 적어요.',
    },
    {
      q: '아파트에서 해도 시끄럽지 않나요?',
      a: `${name('wareureu')}·${name('pudeok')}처럼 제자리에서 손과 팔만 쓰는 게임은 뛰지 않아서 층간소음 걱정이 적어요.`,
    },
    {
      q: '몇 명이 같이 할 수 있나요?',
      a: `혼자서도 되고, ${name('tongtong')}·${name('ttak')}은 둘이 겨루고, ${name('kkomjjak')}·${name('kokkok')}는 ${info.kkomjjak.players.replace('최대 ', '')}까지 같이 해요.`,
    },
  ];
}

// AI 검색 로봇 이름 (robots.txt 에 하나씩 적어 '들어와도 된다'를 분명히 함). 2026-12 기준
export const AI_BOTS = [
  'OAI-SearchBot', 'ChatGPT-User', 'GPTBot',          // ChatGPT 검색·답변·학습
  'Claude-SearchBot', 'Claude-User', 'ClaudeBot',     // Claude
  'PerplexityBot', 'Perplexity-User',                 // Perplexity
  'Google-Extended', 'Applebot-Extended',             // Gemini·애플 AI
  'Yeti', 'Daumoa', 'Bingbot',                        // 네이버·다음·빙(코파일럿)
];
