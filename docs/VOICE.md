# 게임 목소리 만들기 (TTS AI) — Codex 작업 지시서

기기에 들어 있는 기계 음성 대신, 미리 TTS AI로 밝고 상냥한 목소리 파일(mp3)을 만들어 게임에 넣는 작업이에요.
게임은 `assets/voice/` 에 파일이 있으면 그걸 틀고, 없는 문장은 예전처럼 기기 음성으로 읽어요. 그래서 일부만 만들어도 게임은 그대로 돌아가요.

## 지금 목소리 (2026-12-24)

게임 11개와 포털 게임 이름, 모두 1,352문장을 타입캐스트로 새로 만들었어요. 아래의 ElevenLabs·OpenAI 순서는 문장 몇 개를 급히 더 만들 때만 써요. 그 문장만 목소리가 달라지니, 되도록 타입캐스트로 같은 목소리를 써 주세요.

## 목소리를 쓰는 게임

| 게임 | 저장소 | 문장 수 | 글자 수 | 대사표 |
|---|---|---|---|---|
| 가나다 글자 잡기 | yagungom/ganada | 494 | 3,472 | `docs/VOICE-LINES.md` |
| 틱탁! 시계탑 | yagungom/tiktak | 128 | 2,260 | `docs/VOICE-LINES.md` |
| 콕콕! 영어 몸짚기 | yagungom/kokkok | 30 | 230 | `docs/VOICE-LINES.md` |
| 합계 | | 652 | 약 6,000 | |

와르르 캐치·통통 테니스·뻥! 승부차기·딱! 홈런·꼼짝! 무궁화·푸덕! 새가 되어는 말하는 목소리가 없어요 (효과음만).

## 파일 이름 규칙 (코드와 약속)

- 파일 이름 = `언어-8자리` (예: `ko-59d00069.mp3` = 「사과를 찾아요」). 언어 + 문장으로 정해지는 값이라 각 게임의 `js/voice.js` 의 `voiceId()` 와 같아야 해요
- 위치: 각 게임 저장소 `assets/voice/<파일 이름>.mp3`
- 목록: `assets/voice/index.json` = `{"provider": "elevenlabs", "files": ["ko-59d00069", ...]}` (게임은 여기 적힌 파일만 틀어요)
- 문장을 고치면 이름이 바뀌어요 → 그 문장만 기기 음성으로 나오다가, 대사표를 다시 만들고 스크립트를 돌리면 새 파일이 생겨요

## 한 번에 하기 (VS Code Codex에 붙여넣기)

먼저 아래 'API 키 넣기'를 한 번 해 두세요. 그다음 Codex에게:

> appagames 저장소의 docs/VOICE.md 대로 게임 목소리를 만들어 줘. ganada, tiktak, kokkok 세 저장소 모두.

Codex가 할 일 (아래 순서 그대로):

1. 네 저장소(appagames, ganada, tiktak, kokkok)가 같은 폴더에 나란히 있게 받기. 이미 있으면 각각 `git pull --rebase`
2. Node 22 이상인지 확인 (`node --version`)
3. API 키 환경 변수(`ELEVENLABS_API_KEY` 또는 `OPENAI_API_KEY`)가 있는지만 확인. **키 값을 화면에 출력하거나 파일에 적거나 커밋하지 않기**
4. 게임 저장소마다 대사표를 최신으로: 그 저장소 폴더에서 `node tools/voice-lines.mjs`
5. appagames 폴더에서 게임마다 목소리 만들기
   ```
   node tools/make-voices.mjs ../kokkok
   node tools/make-voices.mjs ../tiktak
   node tools/make-voices.mjs ../ganada
   ```
   - 중간에 끊겨도 다시 돌리면 없는 것만 이어서 만들어요
   - 401·402·403 오류(키·크레딧 문제)가 나면 멈추고 알려 주기
6. 결과 확인: 각 저장소 `assets/voice/index.json` 의 files 수가 대사표 문장 수와 같은지. 몇 개를 골라 들어 보기 (`ko-` 한국어, `en-` 영어)
7. 게임 저장소마다 커밋·push (커밋 이메일 `165270616+yagungom@users.noreply.github.com`, 이름 `yagungom`)
   - 넣는 파일: `assets/voice/*.mp3`, `assets/voice/index.json`, (4번에서 바뀌었으면) `docs/voice-lines.json`, `docs/VOICE-LINES.md`
   - 커밋 메시지 예: `AI 목소리 넣기 (ElevenLabs, 494문장)`
   - **코드(js/·index.html)는 고치지 않기**
8. appagames 의 `voice-samples/` 는 커밋하지 않기 (.gitignore 에 있음)

## API 키 넣기 (상민이형이 한 번)

키는 저장소에 절대 넣지 않고 PC 환경 변수로만 둬요.

**ElevenLabs (추천)**
1. https://elevenlabs.io 가입 (무료 플랜: 한 달 1만 크레딧 ≈ 1만 자, 세 게임 다 합쳐 약 6천 자라 충분)
2. 오른쪽 위 프로필 → API Keys → Create API Key → 복사
3. Windows PowerShell: `setx ELEVENLABS_API_KEY "복사한키"` → VS Code를 껐다 켜기
4. 무료 플랜은 출처 표기가 필요해요 → 게임 설정 화면에 'ElevenLabs로 만듦'이 자동으로 나와요 (index.json 의 provider 로)

**OpenAI**
1. https://platform.openai.com → Billing 에서 충전 (ChatGPT 구독과 별개, 최소 5달러. 세 게임 전체 1달러 안쪽)
2. API keys → Create new secret key → 복사
3. `setx OPENAI_API_KEY "복사한키"` → VS Code 껐다 켜기
4. `tools/voice-config.json` 의 `"provider"` 를 `"openai"` 로
5. 참고: OpenAI 의 이 음성 모델(gpt-4o-mini-tts)은 2027-01-06 종료 예정이에요. 만들어 둔 파일은 계속 써요

## 목소리 고르기 (샘플)

```
node tools/make-voices.mjs ../tiktak --sample
```
→ `voice-samples/tiktak/` 에 후보 목소리마다 문장 몇 개가 생겨요. 들어 보고 마음에 드는 걸 `tools/voice-config.json` 에 넣어요.

- ElevenLabs: `elevenlabs.voices` 의 `ko`·`en` 에 목소리 ID. 기본값은 Jessica(밝은 젊은 여성)
  - 더 고르고 싶으면 ElevenLabs 웹 → Voices → Voice Library 에서 'Korean', 'kids', 'cheerful' 로 찾아 **My Voices 에 추가** → `node tools/make-voices.mjs --list-voices` 로 ID 확인
  - 동물 친구 대사만 다른 목소리로: `"styleVoices": { "friend": "목소리ID" }`
  - 목소리 ID가 틀리면(404) `--list-voices` 로 확인해서 고치기
- OpenAI: `openai.voices` 에 이름 (coral, nova, shimmer, marin 등). 말투는 `styles` 의 영어 지시문으로 조절
- 목소리를 바꾼 뒤 이미 만든 파일까지 바꾸려면 `--force`

## 분위기(style) 종류

대사표의 '분위기' 칸. 스크립트가 서비스 설정으로 바꿔 써요.

| style | 쓰는 곳 | 느낌 |
|---|---|---|
| teacher | 문제 읽기, 글자·숫자, 단어 | 밝고 또박또박한 유치원 선생님 |
| coach | 콕콕 영어 명령 (Touch your head!) | 신나는 체육 선생님 |
| friend | 틱탁 동물 친구 대사 | 귀엽고 통통 튀는 만화 친구 |
| cheer | 다 맞혔을 때 | 아주 기쁘게 축하 |
| sleepy | 틱탁 하품 (아직 졸려요~) | 졸린 아기 동물 |

## 손으로 만들 때 (타입캐스트·클로바더빙 등)

스크립트 없이 웹사이트에서 만들 수도 있지만 문장이 650개가 넘어 오래 걸려요. 꼭 그렇게 할 때는:
1. 게임 저장소의 `docs/VOICE-LINES.md` 표에서 문장을 복사해 만들고
2. 파일을 표의 '파일 이름'으로 저장해 `assets/voice/` 에 넣은 뒤
3. appagames 폴더에서 `node tools/make-voices.mjs ../ganada --index` → index.json 이 만들어져요 (API 키 필요 없음)

## 주의

- AI 목소리라는 걸 게임 화면(설정·개인정보 안내)에 적어 두었어요. 실제 사람 목소리를 흉내 내는 '목소리 복제'는 쓰지 않기
- 실존 연예인·캐릭터 목소리 흉내 금지
- mp3 하나는 보통 10~40KB, 세 게임 합쳐 약 15MB 안쪽
