# 무브잼 SNS 자동 운영

GPT 팀원(형 컴퓨터의 ChatGPT 앱 예약 작업)이 쓰고 → Claude 팀장이 검수하고 → 정해진 시간에 자동으로 올라간다.

| 단계 | 누가 | 언제(한국 시간) | 무엇 |
| --- | --- | --- | --- |
| 키워드 | `sns-draft` 작업 | 일요일 19:03 | 네이버 데이터랩 추세·검색광고 월간 검색량을 모음 (sns-queue 의 keywords/latest.json) |
| 초안 | GPT (ChatGPT 앱 예약 작업, `codex-task.md`) | 일요일 19:30 | 지난 글 숫자·키워드를 보고 다음 주 글 초안을 `sns-queue` 브랜치에 넣음. 형 컴퓨터와 ChatGPT 앱이 켜져 있어야 함. OPENAI_API_KEY 를 넣으면 `sns-draft` 작업이 대신 씀 |
| 검수 | Claude 팀장 (예약 작업) | 일요일 21시쯤 | `review.md` 순서대로 고치고 글 전문을 형에게 보여 줌. **형이 OK한 글만 승인** |
| 시간 맞추기 | `sns-timer` 작업 | 하루 종일 틈틈이 켜짐 | 올릴 시간까지 기다렸다가 `sns-publish` 를 깨움 (GitHub 예약이 몇 시간씩 늦어서) |
| 발행 | `sns-publish` 작업 | 위 작업이 깨울 때 + 틈틈이 | 승인된 글을 올리고 링크 답글까지. 6시간 넘게 늦으면 안 올림 |
| 토큰 | `sns-token` 작업 | 월요일 12:41 | 스레드 토큰 연장 |

- 규칙: `guide.md`(공통), `channels/<채널>.md`(채널별 지시문), 설정: `config.json`
- 큐: `sns-queue` 브랜치 `queue/<채널>/<날짜>-<번호>.json`. 상태 draft → approved → published (또는 rejected·missed·failed)
- 채널은 하나씩 연다: 스레드(지금) → 네이버 블로그(2027-01-04) → 인스타그램(2027-01-18)
- 이번 주에 GPT 에게 알려줄 게 있으면 Actions 의 「SNS 초안 (GPT)」을 직접 실행하면서 notes 칸에 적는다

## 처음 한 번 형이 할 일 (저장소 Settings → Secrets and variables → Actions)
1. ChatGPT 앱에서 appagames 폴더로 예약 작업 만들기: 매주 일요일 19:30, 프롬프트 "marketing/codex-task.md 대로 해". git push 가 되도록 네트워크 허용 권한 필요 (OpenAI API 키 방식은 안 씀. 넣으면 GitHub 작업이 대신 씀)
2. `THREADS_TOKEN`: Meta 개발자 앱(Threads 사용 사례)에서 형 계정을 테스터로 넣고 `threads_basic`·`threads_content_publish`·`threads_manage_insights` 권한으로 만든 장기 토큰
3. `SECRETS_PAT`: 이 저장소 Secrets 쓰기 권한만 준 fine-grained 토큰 (토큰 자동 연장용)
4. (선택, 블로그 전에) 키워드 조사용: `NAVER_CLIENT_ID`·`NAVER_CLIENT_SECRET`(네이버 클라우드 콘솔 → NAVER API HUB → 검색어 트렌드. 개발자센터 데이터랩은 2026-07-31부터 새 신청 막힘), `NAVER_AD_API_KEY`·`NAVER_AD_SECRET`·`NAVER_AD_CUSTOMER_ID`(네이버 검색광고 → 도구 → API 사용 관리). 없으면 이 단계만 건너뜀
5. (선택) Variables 에 `OPENAI_MODEL` 로 모델 바꾸기, `SNS_PAUSED=true` 로 전체 멈춤
