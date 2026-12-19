# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

보드 주인이 보드를 만들고, 보드에 카드(이름·내용·사진·색)를 붙입니다. 계정·보드·카드·사진은 Supabase(서버)에 저장되어, 보드 링크만 있으면 누구나 같은 보드를 보고 가입 없이 카드를 붙일 수 있습니다. 누가 어디서 카드를 붙이거나 지우든 새로고침 없이 바로 나타납니다.

- 사이트: https://moaboard.aiyoon.com (예전 주소 https://moa-board.korea625.workers.dev 도 계속 열림)
- 사이트는 Cloudflare Workers, 데이터는 Supabase(서울), 코드는 GitHub

## 파일

사이트에 올라가는 파일은 모두 `public/` 폴더에 있습니다.

| 파일 | 하는 일 |
|---|---|
| `public/index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `public/login.html` | 이메일·비밀번호로 가입하고 로그인 |
| `public/dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 보드 이름·설명 고치기, 링크 복사, 로그아웃 |
| `public/board.html?id=보드id` | 보드 화면. 카드를 보고 붙인다. 보드 주인은 카드를 지운다 |
| `public/app.js` | 모든 페이지가 같이 쓰는 함수: Supabase 연결, 계정 · 보드 · 카드 · 사진 저장, 실시간 알림, 오류 문구, 시간 표시 |
| `public/style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |
| `wrangler.jsonc` | Cloudflare Workers 배포 설정. `public/` 폴더를 사이트로 올린다 |
| `DEPLOY_CHECKLIST.md` | 배포 체크리스트 (GitHub + Cloudflare Workers + Supabase) |

## 내 컴퓨터에서 열기

- 이 폴더에서 `wrangler dev` 를 실행하고 `http://localhost:8787` 을 연다. 배포될 모습과 가장 비슷하다.
- 내 컴퓨터에서 열어도 데이터는 실제 Supabase 프로젝트에 저장된다. 시험한 보드·카드는 지워 둔다.
- 가입 확인 메일의 링크는 Supabase의 Redirect URLs에 등록된 주소(`moaboard.aiyoon.com`, workers.dev 주소, `http://localhost:8787`)로만 돌아온다.

## 배포

`wrangler deploy` 로 Cloudflare Workers에 올린다. 처음이라면 [DEPLOY_CHECKLIST.md](DEPLOY_CHECKLIST.md)를 따라 한다.

## 알아 둘 한계

- 가입하면 확인 메일의 링크를 눌러야 로그인된다. Supabase 무료 플랜은 확인 메일을 시간당 몇 통만 보내므로, 여럿이 한꺼번에 가입하면 메일이 늦을 수 있다.
- 보드 링크를 아는 사람은 누구나 카드를 붙일 수 있다. 이상한 카드는 보드 주인이 지운다.
- 보드 목록은 마음먹고 API를 직접 부르면 읽을 수 있다. 보드 제목·설명에 개인정보를 적지 않는다.
- 카드는 보드마다 최근 300장까지 보인다.
- 사진은 긴 변 800px JPEG로 줄여서 올리고, 1MB를 넘으면 올라가지 않는다.
