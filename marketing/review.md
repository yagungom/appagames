# 팀장(Claude) 검수 순서

매주 일요일 밤, GPT 초안이 sns-queue 브랜치에 들어온 뒤 팀장이 한다.

1. `git fetch origin sns-queue` 로 받아 `queue/<채널>/` 에서 `status: draft` 글을 연다
2. `marketing/guide.md` 규칙과 채널 지시문으로 하나씩 본다
   - 말투(짧은 반말, AI티·이모지 없음), 500자 안쪽(스레드)
   - 남의 상표를 이름처럼 쓰지 않았는지, 아이 신상 없는지
   - 게임 정보가 tools/game-info.mjs·js/games.js 와 맞는지, 지어낸 사실·숫자 없는지
   - 링크 주소가 실제로 열리는지, 본글에 링크 없는지
   - 지난 글과 겹치지 않는지
3. 고칠 게 있으면 팀장이 직접 고친다. 못 살리면 `status: rejected` + `review.reason`
4. 통과한 글은 아직 `draft` 로 두고 `review: { by: "claude-팀장", at, changes }` 만 적는다. 그다음 **글 전문(본글+답글)과 올릴 시간**을 형에게 보여 준다. 첫 줄만 보여 주지 않는다
   - 형이 OK한 글만 `status: approved`, `review.owner_ok: "<OK한 시각>"` 을 적는다. 고쳐 달라면 고친 전문을 다시 보여 준다
   - `review.by` 와 `review.owner_ok` 가 둘 다 없으면 발행 작업이 절대 올리지 않는다
5. sns-queue 에 커밋·푸시. 발행은 sns-publish 작업이 시간 맞춰 한다
6. 지난주 숫자(metrics)를 형에게 짧게 알린다

멈추고 싶을 때: 저장소 Variables 에 `SNS_PAUSED=true`, 또는 config.json 의 paused 를 true 로.
