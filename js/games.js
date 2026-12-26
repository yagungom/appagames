// 게임 목록. site = 게임이 실제로 올라가 있는 주소, play = 포털 안에서 여는 주소.
// 포털 앱(홈 화면에 추가)에서 게임을 열 때 주소 바가 안 뜨게, 게임을 포털과 같은 주소 아래(/play/<id>/)로 엶.
// → vercel.json 의 rewrites 에 같은 게임이 있어야 함 (새 게임을 넣으면 두 곳 다 추가). site 를 비우면 '준비 중'.
// tag: 학습 게임 표시 (한글·숫자·영어) 또는 꼭 필요한 폰 (폴드폰 전용)
// warn: 고르면 크게 열리는 화면에 보여 줄 주의 문구 (없으면 안 보임)
// released: 포털에 나온 날(한국 날짜 'YYYY-MM-DD'). 이날부터 NEW_DAYS 일 동안 게임팩에 '새 게임' 딱지가 붙었다가 저절로 떨어짐. 새 게임은 꼭 적기
// group: 첫 화면에서 묶이는 줄 (SECTIONS 의 id). 노는 방법으로 나눔
// 소개 페이지: 새 게임은 tools/game-info.mjs 에 소개 글을 적고 `node tools/make-game-pages.mjs` (game/<id>.html·sitemap.xml 다시 만듦)
// paid: 유료판 게임 (한 번 사면 열림). 새 게임도 paid: true 로 넣고, lib/paid.mjs 와 middleware.js matcher 에도 추가
//       → 유료 게임은 vercel.json rewrites 가 아니라 middleware.js 가 통행증을 보고 열어 줌
// 첫 화면 줄: 노는 방법으로 나눔 (과목별 아님). 순서대로 위에서 아래로
export const SECTIONS = [
  { id: 'body', name: '몸으로 놀기', hint: 'TV 앞에서 온몸으로' },
  { id: 'learn', name: '배우며 놀기', hint: '글자·영어·시계·안전' },
  { id: 'phone', name: '폰으로 놀기', hint: '손에 들고' },
];
export const GAMES = [
  { id: 'wareureu', group: 'body', name: '와르르 캐치', desc: '떨어지는 친구 잡기', color: 'yellow', site: 'https://wareureu.vercel.app/' },
  { id: 'tongtong', group: 'body', name: '통통 테니스', desc: '둘이서 랠리', color: 'green', site: 'https://tongtennis.vercel.app/' },
  { id: 'ppeong', group: 'body', name: '뻥! 승부차기', desc: '발로 슛', color: 'blue', site: 'https://ppeong.vercel.app/' },
  { id: 'ttak', group: 'body', name: '딱! 홈런', desc: '던지고 치기', color: 'red', site: 'https://ttakhomerun.vercel.app/' },
  { id: 'kkomjjak', group: 'body', name: '꼼짝! 무궁화', desc: '돌아보면 멈춰요', color: 'pink', site: 'https://kkomjjak.vercel.app/' },
  { id: 'pongpong', group: 'body', name: '퐁퐁! 풍선 띄우기', desc: '다 같이 톡톡 띄우기', color: 'red', site: 'https://pongpongballoon.vercel.app/', paid: true, released: '2026-12-21' },
  { id: 'wajang', group: 'body', name: '와장창! 블록 탑', desc: '다 같이 쌓고 와장창', color: 'orange', site: 'https://wajang.vercel.app/', paid: true, released: '2026-12-23' },
  { id: 'ting', group: 'body', name: '팅! 우주 방패', desc: '별똥별을 팔로 팅!', color: 'blue', site: 'https://tingshield.vercel.app/', paid: true, released: '2026-12-23' },
  { id: 'pudeok', group: 'body', name: '푸덕! 새가 되어', desc: '팔을 펄럭펄럭', color: 'sky', site: 'https://pudeok.vercel.app/' },
  { id: 'ganada', group: 'learn', name: '가나다 글자 잡기', desc: '한글 낱말 잡기', color: 'orange', site: 'https://ganada-tau.vercel.app/', tag: '한글', paid: true },
  { id: 'kokkok', group: 'learn', name: '콕콕! 영어 몸짚기', desc: '말하는 곳을 콕', color: 'purple', site: 'https://kokkok-gamma-seven.vercel.app/', tag: '영어', paid: true },
  { id: 'ppodeuk', group: 'learn', name: '뽀득뽀득! 동물 목욕탕', desc: '문질러 씻기고 영어', color: 'green', site: 'https://ppodeukbath.vercel.app/', tag: '영어', paid: true, released: '2026-12-23' },
  { id: 'tiktak', group: 'learn', name: '틱탁! 시계탑', desc: '팔로 시계 바늘', color: 'teal', site: 'https://tiktaktower.vercel.app/', tag: '숫자', paid: true },
  { id: 'allok', group: 'learn', name: '알록달록! 컬러링북', desc: '팔 휘둘러 색칠', color: 'pink', site: 'https://allokdallok.vercel.app/', tag: '색깔', paid: true, released: '2026-12-21' },
  { id: 'ppippo', group: 'learn', name: '삐뽀! 신호등 건너기', desc: '초록불에 손 번쩍', color: 'green', site: 'https://ppippo.vercel.app/', tag: '안전', paid: true, released: '2026-12-23' },
  { id: 'kkakkung', group: 'body', name: '까꿍! 숲속 친구', desc: '가렸다가 짠!', color: 'leaf', site: 'https://kkakkung-bice.vercel.app/', paid: true, released: '2026-12-21' },
  { id: 'bungeo', group: 'phone', name: '맛있는 붕어빵', desc: '접고 뒤집어 굽기', color: 'brown', site: 'https://bungeosaseyo.vercel.app/', tag: '폴드폰 전용', warn: '폴드폰 전용 게임이에요. 접히지 않는 폰에서는 접는 재미를 느낄 수 없어요.', paid: true, released: '2026-12-18' },
  // 숨은 게임: 목록에 안 보이고, 제목 '무브잼'을 길게 누르거나 5번 연달아 누르면 나옴 (어른용)
  { id: 'mukrok', name: '묵록', desc: '아빠들을 위한 수묵 액션 RPG', color: 'ink', site: 'https://mukrok.vercel.app/', hidden: true },
];
// '/play/<id>/' 처럼 슬래시로 끝나는 주소는 Vercel 에서 404 → index.html 까지 적음
for (const g of GAMES) g.url = g.site ? `/play/${g.id}/index.html` : '';

// '새 게임' 딱지: 나온 날 다음 날부터 세어 NEW_DAYS 일째 밤 12시(한국 시간)까지. 늦은 시간에 나온 게임도 일주일을 꽉 채움
export const NEW_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
export const isNew = (g, now = Date.now()) =>
  Boolean(g.site && g.released) && now < Date.parse(`${g.released}T00:00:00+09:00`) + (NEW_DAYS + 1) * DAY_MS;
