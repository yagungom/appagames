// 하단 바 광고 (무료판만). 유료판(전체 게임 열기)이나 무료 코드가 있으면 안 보임.
// 게임 화면에는 넣지 않고 포털(게임 고르는 화면)에만. 아이도 쓰는 앱이라 맞춤 광고는 끔.
// AD_CLIENT·AD_SLOT 중 하나라도 비어 있으면 광고를 아예 안 불러옴 (애드센스 승인 뒤에 채우기).
// 채울 때 vercel.json CSP 도 같이 열어야 함 → docs/PLAY-STORE.md '광고' 참고
import { inPlayApp } from './play-app.js';

const AD_CLIENT = 'ca-pub-3467633173794257'; // 형 애드센스 계정
const AD_SLOT = '7963707651'; // 하단 바 가로형 광고 단위 (12-15)
const BAR_H = '60px';

let shown = false;

export function showAds() {
  if (shown || !AD_CLIENT || !AD_SLOT) return;
  // 플레이 스토어 앱(TWA)에서는 광고 안 냄: 가족 정책상 아이 대상 앱은 구글 인증 광고 SDK만 됨(애드센스 아님). 웹(크롬)만 광고
  if (inPlayApp()) return;
  shown = true;
  const bar = document.getElementById('bottom-bar');
  if (!bar) return;
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle bar-ad';
  ins.dataset.adClient = AD_CLIENT;
  ins.dataset.adSlot = AD_SLOT;
  ins.dataset.adFormat = 'horizontal';
  ins.dataset.fullWidthResponsive = 'false';
  ins.dataset.tagForAgeTreatment = '1'; // 아이 대상(child-directed) 광고만: 애드센스 화면엔 이 설정이 없어 코드로 붙임
  bar.append(ins);
  bar.hidden = false;
  document.documentElement.style.setProperty('--bar-h', BAR_H);
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1; // 맞춤 광고 끔
  const s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(AD_CLIENT);
  document.head.append(s);
  window.adsbygoogle.push({});
}

export function hideAds() {
  const bar = document.getElementById('bottom-bar');
  if (bar) { bar.hidden = true; bar.textContent = ''; }
  document.documentElement.style.setProperty('--bar-h', '0px');
}
