// 플레이 스토어 앱(TWA)으로 열렸는지 알아냄.
// 앱은 시작 주소를 '/?app=play' 로 열고, 안드로이드 앱에서 열리면 referrer 가 'android-app://...' 임.
// sessionStorage 를 씀: 앱과 폰의 크롬은 저장소를 같이 쓰므로 localStorage 면 크롬에서도 앱처럼 보임.
const KEY = 'appagames:play-app';
export function inPlayApp() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('app') === 'play' || document.referrer.startsWith('android-app://')) sessionStorage.setItem(KEY, '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
