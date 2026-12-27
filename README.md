# 무브잼 (MoveJam)

온 가족이 몸으로 같이 하는 카메라 게임들을 한곳에 모은 첫 화면이에요.
게임 그림을 누르면 그 게임으로 넘어가요.

## 들어 있는 게임

| 게임 | 주소 |
|---|---|
| 와르르 캐치 | https://wareureu.vercel.app/ |
| 통통 테니스 | https://tongtennis.vercel.app/ |
| 뻥! 승부차기 | https://ppeong.vercel.app/ |
| 딱! 홈런 | https://ttakhomerun.vercel.app/ |
| 꼼짝! 무궁화 | https://kkomjjak.vercel.app/ |
| 푸덕! 새가 되어 | https://pudeok.vercel.app/ |
| 가나다 글자 잡기 | https://ganada-tau.vercel.app/ |
| 틱탁! 시계탑 | https://tiktaktower.vercel.app/ |
| 콕콕! 영어 몸짚기 | https://kokkok-gamma-seven.vercel.app/ |

## 포털 안에서 게임 열기 (/play/)

포털을 폰 홈 화면에 추가해 앱처럼 쓰면, 다른 주소로 넘어갈 때 위에 주소 바가 생겨요.
그래서 게임을 포털과 같은 주소 아래 `/play/<id>/` 로 엽니다 (`vercel.json` 의 rewrites 가 각 게임 사이트를 그대로 보여 줌).
게임 사이트는 그대로라서 게임만 따로 열거나 설치해도 똑같이 돼요. 같은 주소라 카메라 허락도 한 번이면 돼요.

## 게임 추가·공개하기

`games.js` 한 파일만 고치면 돼요.

- 새 게임: 한 줄 추가 + `icons/<id>.webp` 아이콘 추가 (원본은 `art/icons/<id>.png`, 320px webp로 줄여 씀)
- 준비 중 → 공개: 그 게임의 `site` 에 주소를 넣고, `vercel.json` rewrites 에 `/play/<id>/:path*` 줄을 추가하면 '준비 중'이 풀려요
- `released` 에 포털에 나온 날(`'2026-12-23'`)을 적으면 일주일 동안 '새 게임' 딱지가 붙었다가 저절로 떨어져요
- `updated` 에 눈에 띄게 바뀐 날을 적으면 3일 동안 '업데이트' 딱지가 붙어요. 게임 저장소를 고쳐 올릴 때 같이 고쳐 주세요
- `tag` 에 '한글'·'숫자'·'영어'를 넣으면 학습 게임 표시가 붙어요

## 만든 방식

- 빌드 도구 없는 정적 사이트(HTML + CSS + JS 모듈), Vercel 배포
- 보안 헤더·CSP는 `vercel.json` (외부 스크립트·인라인 스크립트 없음)
- 아이콘은 모두 직접 그린 SVG
- 이 화면은 아무것도 저장하거나 보내지 않아요. 방문 수만 Vercel 방문 통계로 셉니다
  (Vercel 대시보드 → 프로젝트 → Analytics → Enable 을 켜야 동작)
- 나중에 앱으로 낼 때를 위해 화면 아래에 빈 하단 바 자리(`#bottom-bar`, `--bar-h`)를 남겨 두었어요. 지금은 숨김

## ✋ 손으로 고르기

- 오른쪽 위 '손으로 고르기'를 누르면 카메라가 켜지고, 손을 들면 화면에 손 커서가 나와요. 게임 위에 1.1초 멈추거나, 주먹을 꼭 쥐면 바로 들어가요 (주먹 인식은 손 근처만 잘라서 MediaPipe 손 인식으로 봄)
- 한 번 켜 두면 다음에 열 때 자동으로 켜져요 (카메라 허락을 받아 둔 경우)
- 인식: MediaPipe 자세 인식(lite)을 이 사이트에 같이 넣어 기기 안에서만 처리 (`vendor/mediapipe`, `models/`, 라이선스 파일 포함). 영상 저장·전송 없음
- 손이 움직이는 범위·멈추는 시간은 `js/hand.js` 의 `BOX`, `DWELL_MS`, `FIST_FRAMES` / 주먹 기준은 `js/pose-engine.js` 의 `handShape`
- PC 확인용: `?fakecam` → 콘솔에서 `__hand.to(0.5, 0.3)` 로 가짜 손 이동, `__hand.fist(true)` 주먹
