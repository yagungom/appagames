// 게임 목록. 새 게임이 배포되면 url 만 채우면 '준비 중'이 풀림.
// tag: 학습 게임 표시 (한글·숫자·영어)
export const GAMES = [
  { id: 'wareureu', name: '와르르 캐치', desc: '떨어지는 친구 잡기', color: 'yellow', url: 'https://wareureu.vercel.app/' },
  { id: 'tongtong', name: '통통 테니스', desc: '둘이서 랠리', color: 'green', url: 'https://tongtennis.vercel.app/' },
  { id: 'ppeong', name: '뻥! 승부차기', desc: '발로 슛', color: 'blue', url: 'https://ppeong.vercel.app/' },
  { id: 'ttak', name: '딱! 홈런', desc: '던지고 치기', color: 'red', url: 'https://ttakhomerun.vercel.app/' },
  { id: 'kkomjjak', name: '꼼짝! 무궁화', desc: '돌아보면 멈춰요', color: 'pink', url: 'https://kkomjjak.vercel.app/' },
  { id: 'pudeok', name: '푸덕! 새가 되어', desc: '팔을 펄럭펄럭', color: 'sky', url: 'https://pudeok.vercel.app/' },
  { id: 'ganada', name: '가나다 글자 잡기', desc: '한글 낱말 잡기', color: 'orange', url: 'https://ganada-tau.vercel.app/', tag: '한글' },
  { id: 'kokkok', name: '콕콕! 영어 몸짚기', desc: '말하는 곳을 콕', color: 'purple', url: 'https://kokkok-yagom.vercel.app/', tag: '영어' },
  { id: 'tiktak', name: '틱탁! 시계탑', desc: '팔로 시계 바늘', color: 'teal', url: 'https://tiktaktower.vercel.app/', tag: '숫자' },
];
