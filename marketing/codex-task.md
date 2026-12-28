# ChatGPT(Codex) 예약 작업 지시문 — GPT 팀원

형 컴퓨터의 ChatGPT 앱 예약 작업이 매주 일요일 19:30(한국 시간)에 이 파일대로 한다.
작업 폴더는 형 컴퓨터의 appagames 저장소. 예약 작업 프롬프트에는 "marketing/codex-task.md 대로 해" 한 줄만 넣는다.

## 할 일
1. `git fetch origin` 후 main 을 최신으로, `sns-queue` 브랜치는 별도 작업 폴더로 꺼낸다
   (`git worktree add ../sns-queue origin/sns-queue` 이미 있으면 그 폴더에서 `git pull`)
2. 읽을 것: `marketing/guide.md`(공통 규칙), `marketing/config.json`(채널·요일·시간),
   켜진 채널의 `marketing/channels/<채널>.md`, `js/games.js`·`tools/game-info.mjs`(게임 정보),
   sns-queue 의 `keywords/latest.json`(네이버 키워드, 있으면), `queue/<채널>/` 의 지난 글과 metrics
3. 켜진(enabled) 채널마다 다음 주 월요일부터 slots 순서대로 글을 하나씩 쓴다
4. 글 하나 = `queue/<채널>/<YYYY-MM-DD>-<슬롯번호>.json`. 이미 있는 파일은 건드리지 않는다
5. sns-queue 에서 커밋(작성자 yagungom, 165270616+yagungom@users.noreply.github.com, 메시지 "GPT 초안: 다음 주 SNS 글") 후 `git push origin HEAD:sns-queue`
6. main 브랜치나 다른 파일은 고치지 않는다

## 파일 모양
```json
{
  "channel": "threads",
  "kind": "만드는 이야기",
  "publish_at": "2026-12-28T12:00:00+09:00",
  "status": "draft",
  "text": "본글 (스레드는 500자 안쪽, 링크 없음)",
  "reply_text": "바로 다는 답글, 링크 포함. 없으면 빈 문자열",
  "topic_tag": "육아",
  "image_url": "",
  "game_id": "다룬 게임 id 또는 빈 문자열",
  "writer": { "by": "chatgpt-예약작업", "at": "쓴 시각(ISO)", "note": "팀장에게: 이렇게 쓴 이유, 필요한 사진·영상" },
  "review": null,
  "result": null
}
```
- status 는 반드시 "draft". 승인(approved)은 형이 글을 보고 OK한 뒤 Claude 팀장만 적는다. review 는 비워 둔다
- publish_at 은 config.json 의 요일·시간 그대로, +09:00 붙여서
