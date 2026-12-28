// 따라 하기 틀을 모든 게임 저장소에 복사: node tools/coach/sync.mjs   (이 저장소와 나란히 놓인 게임 폴더에만)
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url)), top = here + '../../../';
const GAMES = ['wareureu', 'tongtong', 'ppeong', 'ttak', 'kkomjjak', 'pudeok', 'ganada', 'kokkok', 'tiktak', 'pongpong', 'wajang', 'kkakkung', 'ppodeuk', 'ppippo', 'allok', 'bungeo'];
for (const g of GAMES) {
  if (!existsSync(top + g + '/js/learn.js')) { console.log('건너뜀(js/learn.js 없음)', g); continue; }
  mkdirSync(top + g + '/assets/voice/coach', { recursive: true });
  copyFileSync(here + 'coach.js', top + g + '/js/coach.js');
  copyFileSync(here + 'coach.css', top + g + '/css/coach.css');
  copyFileSync(here + '../../js/guide-kid.js', top + g + '/js/guide-kid.js');
  console.log('복사', g);
}
