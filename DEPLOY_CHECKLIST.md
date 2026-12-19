# 모아보드 배포 체크리스트 (수업 방식)

**GitHub**에 코드를 올리고, **Cloudflare Workers**로 사이트를 띄우고, **Supabase**에 데이터를 모아서 다른 사람이 링크로 같이 쓰게 합니다.

- `[x]` 끝난 일 · `[ ]` 남은 일
- **[모아]** 표시는 본인이 직접 해야 하는 일입니다 (로그인, 비밀번호, 허용 버튼, 결제·약관 동의 등). 나머지는 Claude가 합니다.
- 브라우저 작업은 **Aside**에서 합니다.

```
내 컴퓨터 (moa-board 폴더)
   │  git push
   ▼
GitHub  ── 코드 보관 (korea625-jpg/moa-board-webapp)
   │  wrangler deploy
   ▼
Cloudflare Workers ── 사이트 주소 (moa-board.<계정>.workers.dev)
   │  브라우저에서 직접 읽고 씀
   ▼
Supabase ── 계정 · 보드 · 카드 · 사진 저장, 실시간 알림
```

---

## 0단계. 준비 (프로그램과 계정)

### 프로그램 (Windows)

- [x] Git 2.55
- [x] GitHub CLI(`gh`) 2.102
- [x] Node.js 24 + npm 11
- [x] Python 3.12 (내 컴퓨터에서 미리보기용)
- [x] Wrangler 4.176 설치 (`npm install -g wrangler`)

### GitHub 계정

- [x] GitHub CLI가 쓰는 계정을 저장소 주인 `korea625-jpg`로 전환 (`gh auth switch -u korea625-jpg`)
- [x] moa-board 폴더에서만 커밋 작성자를 `korea625-jpg`로 설정 (다른 프로젝트의 설정은 그대로)
- [x] `korea625-jpg/moa-board-webapp` 저장소에 올릴 권한 있는지 확인
- [x] Aside에서 GitHub 웹 로그인

### 사이트 계정

- [x] Supabase 로그인 (Aside)
- [x] Google Search Console 로그인 (Aside)
- [x] Microsoft Clarity 로그인 (Aside)
- [x] **[모아]** Cloudflare 계정 로그인 (Aside)
  - 진행 기록: 처음엔 "Incorrect email or password."와 재설정 "Too many requests"(잠시 차단)로 막힘 → 가입 시도로 계정이 있는 걸 확인 → 계정 정리 후 로그인
- [x] **[모아]** Cloudflare 이메일 인증 (가입 메일의 링크 누르기. 안 하면 workers.dev 주소를 만들 수 없음)

---

## 1단계. 폴더 정리하고 GitHub에 올리기

지금은 HTML 파일이 저장소 맨 위에 있어서 그대로 올리면 `README.md`, `DEPLOY_CHECKLIST.md`까지 사이트에서 열립니다. 사이트 파일만 `public/` 폴더로 모읍니다.

- [x] `index.html`, `login.html`, `dashboard.html`, `board.html`, `app.js`, `style.css` → `public/` 폴더로 옮기기 (`git mv`로 옮겨 기록 유지)
- [x] Cloudflare 설정 파일 `wrangler.jsonc` 만들기
  ```jsonc
  {
    "name": "moa-board",
    "compatibility_date": "2026-12-19",
    "assets": { "directory": "./public" }
  }
  ```
- [x] `.gitignore` 만들기 (`.wrangler/`, `node_modules/`, `.env*` 등이 GitHub에 올라가지 않게)
- [x] `README.md`의 "내 컴퓨터에서 열기"를 `public` 폴더 기준으로 고치기
- [x] 체크리스트 이름을 수업 자료와 같은 `DEPLOY_CHECKLIST.md`로 바꾸기 (원래 `DEPLOY.md`)
- [x] 내 컴퓨터에서 `public` 폴더를 띄워 4개 페이지가 다 열리는지 확인 (`wrangler dev`로 Cloudflare와 같은 방식으로 확인)
  - 가입 → 보드 만들기 → 카드 붙이기 → 보드 화면에 카드 표시까지 확인
  - `README.md`, `DEPLOY_CHECKLIST.md`, `wrangler.jsonc`는 사이트에서 열리지 않음(404)
  - 알아 둘 점: Cloudflare는 `login.html`을 `/login`처럼 `.html` 없는 주소로 바꿔 보여 줍니다. 보드 링크의 `?id=...`는 그대로 유지됩니다
- [x] 커밋하고 `git push` → GitHub 저장소 화면에서 `public/` 폴더가 보이는지 확인
  - 커밋 작성자 이메일은 GitHub 가림 이메일(`…@users.noreply.github.com`)로 해서 실제 이메일이 공개되지 않게 함

---

## 2단계. Cloudflare Workers에 배포하기

- [x] **[모아]** Wrangler가 내 Cloudflare 계정을 쓰도록 허용
  - Claude가 `wrangler login`을 실행하면 Aside에 "Wrangler wants to access your account" 화면이 열립니다.
  - 계정이 맞는지 보고 맨 아래 **Authorize**를 누릅니다. **몇 분 안에** 눌러야 합니다 (늦으면 "Timed out"으로 끝나서 다시 열어야 함).
  - 이 버튼은 내 계정에 권한을 주는 일이라 Claude가 대신 누를 수 없습니다.
- [x] `wrangler whoami`로 계정 연결 확인
- [x] workers.dev 하위 주소: 이메일 인증 뒤 Cloudflare가 자동으로 `korea625.workers.dev`를 만들어 줌
  - 처음 시도한 `moa-board.workers.dev`는 다른 사람이 쓰고 있어 쓸 수 없었음
  - 바꾸려면 Cloudflare → Workers & Pages → Account details → Subdomain의 연필 아이콘 (바꾸면 이 계정의 모든 Workers 주소가 바뀜)
- [x] `wrangler deploy`로 배포 → 사이트 주소 https://moa-board.korea625.workers.dev
  - 새 주소는 보안 인증서(HTTPS) 발급에 2분쯤 걸려서, 바로는 안 열릴 수 있음
- [x] 사이트 주소를 이 문서 맨 아래 "주소 모음"에 적기
- [x] 사이트 주소에서 첫 화면, 로그인 화면, 보드 화면이 열리는지 확인
  - 가입 → 보드 만들기 → 카드 붙이기 → 보드 화면에 카드 표시까지 확인 (테스트 데이터는 지움)
  - `README.md`, `DEPLOY_CHECKLIST.md`, `wrangler.jsonc`, `.git`은 사이트에서 열리지 않음(404)
- [x] **[모아]** 폰에서도 열어 보기 (https://moa-board.korea625.workers.dev, 5단계에서 함께 확인함)

> 여기까지 하면 링크로 사이트는 열리지만, 데이터는 아직 각자 브라우저에만 저장됩니다. **같이 쓰려면 3~4단계**가 필요합니다.

---

## 3단계. Supabase 준비하기

### 3-0. Supabase MCP 연결 (Claude가 Supabase를 직접 다루게)

- [x] **[모아]** 공식 `supabase` 플러그인 설치 (claude.ai 플러그인 페이지에서 추가)
- [x] 연결 확인: 설치 후 이 대화에도 Supabase 도구가 들어와서 새 대화 없이 진행함 (조직 `moa`, 무료 플랜)
  - 도구가 안 보이면: 새 대화를 열고 입력창에 `/mcp` → `supabase` → 로그인(Authenticate) → 브라우저의 Supabase 권한 화면에서 조직을 고르고 **Authorize**

> 아래 SQL은 Claude가 Supabase MCP로 직접 실행했습니다. MCP 없이 할 때는 Supabase 화면의 **SQL Editor**에 붙여 넣으면 됩니다.

### 3-1. 프로젝트 만들기

- [x] **[모아]** 어느 프로젝트를 쓸지 정하기 → 원래 있던 빈 프로젝트(영국 런던)는 두고 **서울에 새로 만들기**로 정함
- [x] 새 프로젝트 `moa-board` 만들기: 조직 `moa`, 지역 Seoul(`ap-northeast-2`), 무료
- [x] `Project URL`, 공개용 키(`sb_publishable_…`) 확인 → 4단계에서 코드에 넣음
  - ⚠️ `secret`/`service_role` 키는 모든 데이터를 지울 수 있는 관리자 키라서 **코드, GitHub, 채팅 어디에도 넣지 않습니다.**
- [ ] **[모아]** (선택) 안 쓰는 런던 프로젝트 정리: 무료 플랜은 활성 프로젝트가 2개까지라, 나중에 칸이 필요하면 Supabase 화면에서 일시 정지(Pause)하거나 지웁니다

### 3-2. 표 만들기

글자 수 제한은 화면의 입력칸(이름 20자, 내용 1000자, 보드 제목 60자, 설명 200자)과 같습니다.

- [x] `boards`, `cards` 표 만들기 (마이그레이션 `create_boards_and_cards`)
  ```sql
  create table public.boards (
    id          uuid primary key default gen_random_uuid(),
    owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
    title       text not null check (char_length(title) between 1 and 60),
    description text check (char_length(description) <= 200),
    created_at  timestamptz not null default now()
  );
  create index boards_owner_created_idx on public.boards (owner, created_at desc);

  create table public.cards (
    id          uuid primary key default gen_random_uuid(),
    board_id    uuid not null references public.boards(id) on delete cascade,
    author_name text not null check (char_length(author_name) between 1 and 20),
    content     text not null check (char_length(content) between 1 and 1000),
    color       text not null default 'paper'
                check (color in ('butter','peach','mint','sky','lilac','paper')),
    image_url   text check (image_url is null or char_length(image_url) <= 500),
    created_at  timestamptz not null default now()
  );
  create index cards_board_created_idx on public.cards (board_id, created_at desc);
  ```

### 3-3. 누가 무엇을 할 수 있는지 정하기 (RLS, 꼭 해야 함)

RLS를 켜지 않으면 공개 키만 있으면 누구나 모든 보드와 카드를 지울 수 있습니다.

- [x] 권한 규칙 넣기 (마이그레이션 `rls_boards_and_cards`)
  ```sql
  alter table public.boards enable row level security;
  alter table public.cards  enable row level security;

  -- 보드: 링크가 있으면 누구나 보기, 만들기·고치기·지우기는 주인만
  create policy "보드 보기"   on public.boards for select to anon, authenticated using (true);
  create policy "보드 만들기" on public.boards for insert to authenticated with check (owner = (select auth.uid()));
  create policy "보드 고치기" on public.boards for update to authenticated
    using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
  create policy "보드 지우기" on public.boards for delete to authenticated using (owner = (select auth.uid()));

  -- 카드: 누구나 보고 붙이기(가입 없이, 있는 보드에만), 지우기는 보드 주인만. 고치기는 없음
  create policy "카드 보기"   on public.cards for select to anon, authenticated using (true);
  create policy "카드 붙이기" on public.cards for insert to anon, authenticated
    with check (exists (select 1 from public.boards b where b.id = board_id));
  create policy "카드 지우기" on public.cards for delete to authenticated
    using (exists (select 1 from public.boards b where b.id = cards.board_id and b.owner = (select auth.uid())));
  ```
- [x] 두 표 모두 RLS 켜짐 확인 (boards 규칙 4개, cards 규칙 3개), Supabase 보안 점검(Advisors) 경고 0개
- [x] 규칙이 실제로 지켜지는지 시험 (테스트 데이터는 모두 되돌림)

  | 시험 | 결과 |
  |---|---|
  | 로그인한 주인이 보드 만들기 | 됨 |
  | 비로그인이 보드 만들기 | 막힘 |
  | 비로그인이 카드 붙이기 | 됨 |
  | 없는 보드에 카드 붙이기 | 막힘 |
  | 비로그인이 카드 지우기 | 0건 (막힘) |
  | 다른 사람이 카드 지우기 | 0건 (막힘) |
  | 보드 주인이 카드 지우기 | 1건 (됨) |

> 알아 둘 점: "보드 보기 = 누구나"라서, 마음먹고 API를 직접 부르면 보드 목록 전체를 읽을 수 있습니다. 보드 제목에 개인정보를 적지 않도록 안내합니다.

### 3-4. 실시간, 사진, 로그인 설정

- [x] 실시간 켜기: `cards` 표 (마이그레이션 `realtime_and_card_photos`)
- [x] 사진 저장소 `card-photos` 만들기: 공개, 파일 1 MB 이하, `image/jpeg`만
  ```sql
  alter publication supabase_realtime add table public.cards;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('card-photos', 'card-photos', true, 1048576, array['image/jpeg']);

  -- 누구나 올리기만 가능 (목록 보기·덮어쓰기·지우기는 안 됨)
  -- 파일 이름은 '<보드id>/<파일>.jpg', 그 보드가 실제로 있어야 함
  create policy "카드 사진 올리기" on storage.objects for insert to anon, authenticated
    with check (
      bucket_id = 'card-photos'
      and exists (select 1 from public.boards b where b.id::text = (storage.foldername(name))[1])
    );
  ```
- [x] Authentication → URL Configuration (Aside에서 설정, 새로고침 후에도 저장 확인)
  - Site URL: `https://moa-board.korea625.workers.dev` (원래 `http://localhost:3000`)
  - Redirect URLs: `https://moa-board.korea625.workers.dev/**`, `http://localhost:8787/**`
- [x] **[모아]** 가입 확인 메일을 쓸지 정하기 → **켜 두기**로 정함 (Supabase 화면에서 Confirm email ON, Email 로그인 켜짐 확인)
  - 켜 두면(기본값) 가입 후 받은 메일의 링크를 눌러야 로그인됩니다. 안전하지만 수업 중 테스트가 느려집니다.
  - 무료 플랜은 확인 메일을 시간당 몇 통만 보낼 수 있습니다.

---

## 4단계. 코드를 Supabase에 연결하기

- [x] 모든 페이지에 Supabase 라이브러리 넣기 (`app.js` 바로 위, 버전 고정)
  ```html
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.min.js"></script>
  ```
- [x] `app.js` 맨 위에 `Project URL`과 공개용 키(`sb_publishable_…`) 넣기 (공개해도 되는 값. 권한은 3-3의 RLS 규칙이 지킴)
- [x] `app.js`의 저장 함수를 Supabase로 바꾸기

  | 함수 | 바뀐 내용 |
  |---|---|
  | `signUp` | `db.auth.signUp`. 확인 메일을 켜 두어서 `{ needsConfirm: true }`를 돌려줌. 이미 가입된 이메일도 알아챔 |
  | `signIn` / `signOut` | `db.auth.signInWithPassword` / `db.auth.signOut` (`hashPassword` 삭제) |
  | `currentUser` | `db.auth.getSession()` |
  | `listMyBoards` | `boards`에서 내 보드 + `cards(count)`로 카드 수 |
  | `createBoard` / `getBoard` | `boards` insert / id로 select (주소의 id 모양이 틀리면 바로 "없음") |
  | `listCards` / `addCard` | `cards` select(최신 300장) / insert |
  | 사진 | data URL 대신 JPEG 파일로 줄여 `card-photos/<보드id>/<번호>.jpg`에 올리고 주소를 `image_url`에 저장 |
  | `deleteCard` | `cards` delete. 지워진 게 없으면 "보드 주인만 지울 수 있습니다". 사진 파일도 함께 지움 |
  | `watchCards` (새로 만듦) | Supabase 실시간 구독. 다른 사람·다른 기기에서 붙이거나 지운 카드가 바로 반영 |
  | `koreanError` (새로 만듦) | Supabase 영어 오류를 한국어 안내로 바꿈 |

- [x] 보드 주인이 카드를 지울 때 사진도 지울 수 있게 Supabase 규칙 추가 (마이그레이션 `card_photos_owner_delete`)
- [x] `login.html`, `dashboard.html`, `board.html`에서 부르는 곳마다 `await` 붙이기
- [x] 가입 후 "확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요" 안내, 메일 링크로 돌아오면 자동 로그인
- [x] 보드 화면에 "실시간 연결됨" 표시, 불러오는 동안 회색 칸, 없는 보드면 "링크 주소가 맞는지 확인해 주세요"
- [x] "이 브라우저에만 저장됩니다" 안내 띄우는 부분(`showSetupNotice`) 지우기
- [x] `README.md` 설명과 "알아 둘 한계" 고치기

---

## 5단계. 확인하고 다시 배포하기

### 내 컴퓨터에서 먼저 (`wrangler dev`, Aside에서 주인 창과 로그인 안 한 손님 창 두 개로 확인)

시험용 계정은 확인 메일을 받을 수 없어서 Supabase에 직접 만들어 쓰고, 끝난 뒤 계정·보드·카드·사진을 모두 지웠습니다.

- [x] 로그인 → 보드 만들기 → 사진 카드 붙이기 (사진이 1KB JPEG로 줄어 올라가고 화면에 보임)
- [x] **로그인 안 한 다른 창**에서 보드 링크를 열어 카드와 사진이 보이는지
- [x] 손님 창에서 붙인 카드가 주인 창에 새로고침 없이 뜨는지
- [x] 손님 창에는 "내 보드" 표시와 카드 지우기 버튼이 없는지
- [x] 주인이 카드를 지우면 손님 창에서도 바로 사라지는지, 사진 파일도 지워지는지
- [x] 없는 보드 주소에서 "보드를 찾을 수 없습니다"가 나오는지
- [x] 로그아웃
- [x] 콘솔에 오류·경고가 없는지, Supabase 보안 점검 경고 0개
- [x] **[모아]** 실제 이메일로 가입 → 확인 메일 링크 누르기 → 로그인 (직접 확인함)

### 배포

- [x] 커밋하고 `git push` (4단계 끝에 함께 올림)
- [x] `wrangler deploy` → https://moa-board.korea625.workers.dev 에 새 버전 반영
- [x] 배포 사이트에서 주인 창·손님 창으로 다시 확인 (시험 계정·보드·카드·사진은 끝난 뒤 모두 지움)
  - 옛 "이 브라우저에만 저장됩니다" 안내 띠가 없어짐
  - 틀린 비밀번호 → "이메일 또는 비밀번호가 맞지 않습니다."
  - 로그인 → 보드 만들기 → 사진 카드 붙이기, 사진 보임
  - 손님 창: 카드가 보이고 지우기 버튼 없음, "실시간 연결됨"
  - 손님이 붙인 카드가 주인 화면에 바로 뜨고, 주인이 지우면 손님 화면에서도 바로 사라짐
  - 콘솔 오류·경고 없음
  - 알아 둘 점: 계정을 지우면 보드·카드는 함께 지워지지만 사진 파일은 저장소에 남습니다. 사진은 카드를 지울 때 함께 지워집니다
- [x] **[모아]** 폰과 노트북 두 기기로 같은 보드를 열어 카드 붙이기가 서로 보이는지 확인 (직접 확인함)

---

## 6단계. 공개 전 마지막 점검

### 보안

- [x] GitHub에 `secret`/`service_role` 키, DB 비밀번호가 없다 (모든 커밋을 뒤져 확인. 코드에는 공개용 `sb_publishable_` 키만 있음)
- [x] 두 표 모두 RLS가 켜져 있다 (Supabase 보안 점검 경고 0개)
- [x] 공개 키만 가지고 API를 직접 불러 보는 공격 시험 (점검용 보드로 시험하고 지움)

  | 시험 (로그인 안 한 사람이 API로 직접) | 결과 |
  |---|---|
  | 보드 만들기 | 🚫 막힘 (RLS) |
  | 남의 보드 제목 바꾸기 / 지우기 | 🚫 0건 |
  | 카드 고치기 / 모두 지우기 | 🚫 0건 |
  | 1000자 넘는 카드 | 🚫 막힘 (글자 수 규칙) |
  | 바깥 사이트 주소를 사진으로 넣은 카드 | 🚫 막힘 (새로 추가한 규칙) |
  | 없는 보드 폴더에 사진 올리기 | 🚫 막힘 |
  | 사진 목록 훔쳐보기 | 🚫 빈 목록 |

- [x] 카드 글은 `textContent`로 그려 HTML이 실행되지 않는다: `<img src=x onerror=alert(1)>`를 넣은 카드가 글자 그대로 보이고 경고창이 뜨지 않음
- [x] (추가) 카드 사진 주소는 우리 Supabase 사진 저장소 주소만 허용: 바깥 사이트 이미지로 보는 사람의 정보(IP 등)를 빼가지 못하게, DB 규칙(마이그레이션 `cards_image_url_own_storage_only`)과 화면 코드 두 곳에서 막음. 배포함

### 악용 대비

- [x] 이상한 카드는 보드 주인이 지울 수 있다 (5단계에서 주인 창으로 손님 카드 지우기 확인)
- [x] 사진 크기 제한(1 MB, JPEG)이 걸려 있다: 1.1MB 파일 → "Payload too large"로 막힘, PNG → "mime type is not supported"로 막힘
- [x] Supabase 사용량 보는 곳 알아 두기
  - 프로젝트 사용량: https://supabase.com/dashboard/project/slpeorpsspsuzluijwae/reports
  - 조직 전체 무료 한도: https://supabase.com/dashboard/org/apwgkpjkhyuwbzrmvcks/usage (DB 500MB, 사진 저장소 1GB 등)
  - Cloudflare 요청 수: Cloudflare → Workers & Pages → `moa-board` → Metrics
- [x] (나중에) 도배 막기 → 10단계에서 **지금은 두기**로 정함. 도배가 실제로 생기면 10단계의 나·다를 다시 봅니다

### 개인정보

- [x] **[모아]** 개인정보 처리 수준 정하기 → **첫 화면 안내 한 줄**로 정함 (수업·지인끼리 쓰는 정도). 첫 화면 아래에 "카드는 링크를 받은 누구나 볼 수 있어요. 이름·연락처 같은 개인정보는 적지 말아 주세요. 지우고 싶은 카드는 보드 주인에게 말해 주세요."를 넣고 배포함. 누구나 가입하는 공개 서비스로 키울 때는 개인정보 처리방침 페이지를 따로 둡니다
- [x] **[모아]** 탈퇴·삭제 요청을 어떻게 처리할지 정하기 → 카드는 보드 주인이 지우고, 계정 삭제 요청은 아래 방법대로 운영자가 Supabase에서 지움

정할 때 참고할 사실 (지금 모아보드가 모으는 것)

| 무엇 | 누가 적나 | 어디에 |
|---|---|---|
| 이메일, 비밀번호(암호화됨) | 보드 주인 (가입할 때) | Supabase 서울 (`auth.users`) |
| 보드 제목·설명 | 보드 주인 | Supabase 서울 (`boards`) |
| 카드 이름·내용·색 | 링크를 받은 누구나 (가입 없이) | Supabase 서울 (`cards`) |
| 카드 사진 | 링크를 받은 누구나 | Supabase 서울 사진 저장소 (`card-photos`), 주소를 아는 사람은 누구나 볼 수 있음 |
| 접속 기록(IP 등) | 자동 | Cloudflare, Supabase가 서비스 운영을 위해 짧게 보관 |

- 지금은 탈퇴 버튼이 없습니다. 요청이 오면 Supabase → Authentication → Users에서 그 계정을 지우면 보드와 카드가 함께 지워집니다. 사진 파일은 남으므로 Storage → `card-photos` → 그 보드 id 폴더도 지웁니다.
- 카드를 붙인 손님은 계정이 없어서 스스로 지울 수 없습니다. 보드 주인에게 부탁하거나 운영자에게 요청해야 합니다.
- 수업이나 지인끼리 쓰는 정도라면 첫 화면 아래에 "카드에 개인정보를 적지 마세요"와 연락처 한 줄을 두는 것으로 시작해도 됩니다. 누구나 가입하는 공개 서비스로 키울 때는 개인정보 처리방침 페이지를 따로 둡니다.

### 화면

- [x] 폰 세로 화면에서 카드 붙이기가 편하다 (모아가 5단계에서 폰으로 카드 붙이기를 직접 해 봄. 폰 폭 375px에서 첫 화면·로그인·보드 모두 옆으로 넘치지 않음)
- [x] 첫 화면 문구("가입 없이 폰으로 카드를 붙이고…")가 실제 동작과 맞다 (4단계 뒤로 사실이 됨: 손님 창에서 가입 없이 카드를 붙이고 주인 화면에 바로 뜨는 것 확인)
- [x] 카카오톡 등에 링크를 붙였을 때 제목이 잘 보이게 `og:title`·`og:description` 추가 (첫 화면, 보드 화면). 배포함
  - 보드 링크는 보드마다 제목을 다르게 보여 주지 못하고 "모아보드 — 카드를 붙여 주세요"로 같게 나옵니다 (미리보기는 서버가 만든 HTML만 읽기 때문)
  - 카카오톡은 미리보기를 한동안 저장해 둡니다. 예전 모습이 보이면 시간이 지나면 바뀝니다
- [ ] **[모아]** 카카오톡 나와의 채팅에 보드 링크를 붙여 제목이 보이는지 확인

---

## 7단계. 내 도메인(aiyoon.com)에 붙이기

- [x] Cloudflare에서 aiyoon.com 상태 확인: 모아보드와 같은 계정에 있고 **Active**(무료 플랜), DNS 레코드 0개라 어떤 서브도메인 이름도 겹치지 않음
- [x] **[모아]** 서브도메인 이름 정하기 → **`moaboard`** (앱 이름과 같아 헷갈리지 않음. `moa`는 프로젝트 모음용으로 남겨 둠)
- [x] `wrangler.jsonc`에 `routes`로 커스텀 도메인(`moaboard.aiyoon.com`) 추가 → `wrangler deploy`. DNS 레코드와 HTTPS 인증서는 Cloudflare가 자동으로 만들었고, 배포 직후 바로 열림. `workers_dev: true`로 예전 주소도 계속 열리게 둠
- [x] Supabase **Site URL**을 `https://moaboard.aiyoon.com`으로 바꾸고, **Redirect URLs**에 `https://moaboard.aiyoon.com/**` 추가 (workers.dev, localhost 주소는 그대로 둠, 모두 3개)
- [x] 첫 화면의 `og:url`, README, 주소 모음을 새 주소로 고치기
- [x] 새 주소에서 확인 (주인 창 + 로그인 안 한 손님 창, 시험 계정·보드·사진은 끝난 뒤 지움)
  - 로그인 → 보드 만들기 → 사진 카드 붙이기, 사진 보임
  - 손님 창에서 붙인 카드가 주인 화면에 바로 뜨고, 주인이 지우면 손님 화면에서도 바로 사라짐
  - README.md, wrangler.jsonc는 404 (사이트에 안 보임), 콘솔 오류·경고 없음
- [ ] **[모아]** 새 주소(https://moaboard.aiyoon.com)에서 실제 이메일로 가입 → 확인 메일 링크가 새 주소로 돌아오는지 확인

---

## 8단계. GitHub push로 자동 배포

- [x] **[모아]** Cloudflare 앱 GitHub 로그인 허용 (Authorize)
- [x] **[모아]** Cloudflare GitHub 앱을 `moa-board-webapp` 저장소에 설치 (Install & Authorize)
- [x] Cloudflare → Workers & Pages → `moa-board` → Settings → Builds 에서 저장소 연결
  - 저장소 `korea625-jpg/moa-board-webapp`, 브랜치 `main`
  - Build command 없음, Deploy command `npx wrangler deploy`, Root directory `/`
  - API 토큰은 Cloudflare가 자동으로 만듦 ("Workers Builds"). 다른 브랜치는 미리보기(`npx wrangler preview`)로 기본값 그대로
- [x] 이 체크리스트를 push해서 자동 배포가 도는지 확인

## 10단계. 공개 전 · 운영 점검 (보드 고치기 기능을 넣은 뒤 다시 점검)

### AI가 확인

- [x] 코드에 비밀 키가 없다: 모든 커밋과 지금 파일을 뒤져 `sb_secret_`/`service_role` 키, 토큰(`eyJ…`), DB 접속 주소가 없음. 걸린 것은 "넣지 말라"는 안내 문구뿐. 코드에는 공개용 `sb_publishable_` 키만 있음
- [x] 두 표 모두 권한 규칙(RLS)이 켜져 있다: `boards` 규칙 4개(보기·만들기·고치기·지우기), `cards` 규칙 3개(보기·붙이기·지우기)
- [x] 카드 글이 안전하게 화면에 들어간다: 사람이 쓴 글은 모두 `textContent`로 넣음. `innerHTML`은 고정된 아이콘 2곳뿐. 새로 만든 보드 고치기도 이름에 HTML을 넣으면 글자로만 보임
- [x] Supabase 보안 점검: 경고 1개 ("Leaked Password Protection Disabled", 아래 [모아] 항목)

### [모아] 정할 것

- [x] **[모아]** 스팸 대책이 필요한지 → **가. 지금은 두기**로 정함 (수업·지인용. 이상한 카드는 보드 주인이 지움. 도배가 실제로 생기면 나 또는 다를 다시 검토)
  - 지금: 링크를 아는 사람은 가입 없이 카드를 몇 장이든 붙일 수 있고, 지우는 건 보드 주인만 함
  - 가. 지금은 두기: 수업·지인용이면 충분. 이상한 카드는 보드 주인이 지움
  - 나. 보드마다 1분에 붙일 수 있는 카드 수 제한 (Supabase 규칙): 도배는 막지만, 수업처럼 한꺼번에 붙이면 정상 사용자도 막힐 수 있어 숫자를 넉넉히 잡아야 함
  - 다. 사람 확인(Cloudflare Turnstile) 붙이기: 가장 확실하지만 카드 붙일 때마다 확인 한 번이 생기고 작업이 큼
- [x] **[모아]** 보안 점검의 「유출된 비밀번호 막기」를 어떻게 할지 → **가. 무료로 대신 비밀번호 규칙 강화**로 정함
  - Supabase: 최소 길이 6 → **8**, 문자 조건 없음 → **Letters and digits**(영문+숫자). 유출 비밀번호 막기는 꺼 둔 채(유료 기능), 확인 메일은 켜 둔 채
  - 가입 화면: 회원가입 탭에서만 "· 8자 이상, 영문+숫자" 안내, 규칙에 안 맞으면 "비밀번호는 8자 이상, 영문과 숫자를 섞어서 정해 주세요."
  - 확인: 서버가 `abc123`, `abcdefgh`, `12345678` 가입을 모두 거절(weak_password). 예전 규칙(6자)으로 가입한 계정도 로그인은 그대로 됨
  - 보안 점검의 경고("Leaked Password Protection Disabled")는 무료 플랜에서는 계속 남습니다
  - 뜻: 다른 사이트에서 새어 나간 비밀번호(HaveIBeenPwned 목록)로는 가입하지 못하게 막는 기능
  - 이 기능은 **Pro 플랜(유료)부터** 쓸 수 있음. 지금은 무료라 켜도 동작하지 않음
  - 가. 무료로 대신: 비밀번호 규칙을 강화 (최소 8자 + 영문·숫자 섞기 등). 지금은 문자 조합 규칙이 없음
  - 나. 그대로 두기: 경고는 계속 남음. 수업·지인용이면 큰 문제는 아님
  - 다. Pro로 올리고 켜기: 월 요금이 생김

### 알아 둘 것

- **무료 프로젝트 일시정지**: Supabase 무료 프로젝트는 한동안(약 1주일) 쓰는 사람이 없으면 자동으로 일시정지됩니다. 그러면 사이트는 열리지만 로그인·보드·카드가 안 됩니다. 데이터는 지워지지 않고, Supabase 대시보드에서 **Restore**를 누르면 다시 켜집니다. 수업 전날 한 번 열어 보면 안전합니다
- **확인 메일은 시간당 2통**: Supabase 기본 메일 서버는 프로젝트 전체에서 가입 확인 메일을 시간당 2통만 보냅니다(Rate Limits 화면에서 확인, 무료에서는 못 바꿈). 수업에서 여럿이 한꺼번에 가입하면 대부분 메일을 못 받습니다. 그때는 수업 동안 "Confirm email"을 잠시 끄거나, 직접 메일 서버(SMTP, 예: Resend)를 연결해야 합니다
- **지운 카드의 사진 파일**: 화면에서 카드를 지우면 사진 파일도 함께 지워집니다. 하지만 계정을 지우거나 Supabase 표에서 카드·보드를 직접 지우면 사진 파일은 저장소(`card-photos/보드id/`)에 남으니 Storage에서 따로 지웁니다
- **개인정보 안내 문구**: 첫 화면 아래에만 있습니다. 손님이 실제로 글을 쓰는 곳은 보드의 「카드 붙이기」 창이라, 필요하면 그 창에도 같은 한 줄을 넣을 수 있습니다

---

## 11단계. Clarity 연결 (선택)

Microsoft Clarity: 방문자가 어디를 누르고 어디까지 스크롤하는지 보여 주는 무료 분석 도구

- [x] Clarity에 `moa5` 프로젝트 만들기 (사이트 주소 `https://moaboard.aiyoon.com`, 분류 "경력 및 교육"). 프로젝트 ID `zvf34q42yo`
- [x] 추적 코드를 HTML 네 파일(`index`, `login`, `dashboard`, `board`)의 `<head>`에 넣고 push → 자동 배포
  - 실제 사이트 주소(`aiyoon.com`, `workers.dev`)에서만 켜지게 함. 내 컴퓨터(`localhost`)에서 시험한 것은 섞이지 않음
- [x] 코드가 도는지 확인: 사이트를 열면 Clarity 스크립트를 불러오고 방문 데이터를 `n.clarity.ms/collect`로 보냄. Clarity 대시보드에 "1 user is online"이 뜸
  - Aside 브라우저는 추적 차단 기능 때문에 Clarity가 데이터를 보내지 않습니다. 확인은 다른 브라우저(앱 내장 브라우저, 크롬 등)로 합니다
- [ ] **[모아]** 몇 시간 뒤 Clarity 대시보드에서 세션 수·녹화(Recordings)·히트맵이 보이는지 확인 (https://clarity.microsoft.com/projects/view/zvf34q42yo/dashboard)
- [x] **[모아]** 가입 안내 옆에 「방문 분석 도구 사용」 안내를 더할지 정하기 → **더함**. 첫 화면 아래 개인정보 안내 다음 줄: "사이트를 고치는 데 쓰려고 Microsoft Clarity로 방문 기록(누른 곳, 스크롤)을 모읍니다. 입력한 글자는 가려서 기록돼요."
  - Clarity 이용 약관은 사이트가 방문자에게 분석 도구를 쓴다고 알리도록 요구합니다
  - 마스킹은 기본값 **Balanced**(균형)입니다. 입력 칸에 친 글자 같은 민감한 내용은 가려서 기록합니다. 설정은 Clarity → Settings → 마스킹

---

## 최종 점검 (2026-12-19, Aside로 화면을 하나씩 열어 확인)

| 어디 | 확인한 것 | 결과 |
|---|---|---|
| GitHub | 공개 저장소, 맨 위에 `public/`·`.gitignore`·`DEPLOY_CHECKLIST.md`·`README.md`·`wrangler.jsonc`만, 최신 커밋 `04b47c2` | ✅ |
| GitHub | `public/`에 HTML 4개 + `app.js` + `style.css` | ✅ |
| GitHub | Cloudflare 앱은 `moa-board-webapp` 저장소에만 접근 (Only select repositories) | ✅ |
| Cloudflare | 커스텀 도메인 `moaboard.aiyoon.com`, workers.dev 주소 켜짐 | ✅ |
| Cloudflare | 자동 배포: `main` 브랜치, `npx wrangler deploy`, 최근 Git 빌드 모두 성공 | ✅ |
| Cloudflare | aiyoon.com DNS: `moaboard` 레코드 1개(Worker가 자동으로 만듦)뿐 | ✅ |
| Supabase | `moa-board`(서울)와 예전 런던 프로젝트 둘 다 켜져 있음 | ✅ |
| Supabase | Site URL `https://moaboard.aiyoon.com`, Redirect URLs 3개 | ✅ |
| Supabase | 확인 메일 켜짐, 비밀번호 8자 이상 + 영문·숫자 | ✅ |
| Supabase | `card-photos` 저장소: 공개, 1MB, JPEG만, 규칙 3개 | ✅ |
| Supabase | `cards` 표 실시간 켜짐 | ✅ |
| Supabase | 보안 점검: 오류 0, 경고 1 ("유출된 비밀번호 막기", 유료 기능이라 무료에서는 남음) | ⚠️ 알고 둔 것 |
| Clarity | `moa5` 대시보드는 아직 "거의 완료" 화면(데이터 집계 전), "1명 온라인"은 보임 | ⏳ 시간이 지나야 함 |
| 사이트 | 첫 화면 제목·`og:url`·개인정보 안내, 옛 안내 띠 없음 | ✅ |
| 사이트 | 가입 탭 "8자 이상, 영문+숫자" 안내 | ✅ |
| 사이트 | 보드 화면 "실시간 연결됨", 카드 붙이기 버튼, 없는 보드 안내 | ✅ |
| 사이트 | 로그인 안 하고 대시보드 → 로그인 화면으로 보냄 | ✅ |
| 사이트 | `README.md`, `DEPLOY_CHECKLIST.md`, `wrangler.jsonc`, `.git/config` → 404 | ✅ |
| 사이트 | 예전 주소(workers.dev)도 열림, 폰 폭에서 넘침 없음 | ✅ |

남은 일은 모두 **[모아]** 항목입니다: 카톡 미리보기 확인, 새 주소로 실제 가입 확인, Clarity 데이터 확인, (선택) 런던 프로젝트 정리.

---

## 기능 추가 기록

- [x] 보드 고치기: 대시보드의 보드마다 「고치기」 버튼 → 이름·설명을 바꿔 저장 (보드 링크는 그대로)
  - 서버 규칙: 3단계에서 만든 "보드 고치기" 규칙(주인만)을 그대로 씀. 새 규칙 없음
  - 확인: 고친 이름이 대시보드·새로고침·보드 화면에 반영, 빈 이름은 저장 안 됨, 이름에 HTML을 넣어도 글자로만 보임, 다른 계정이 직접 고치려 하면 "보드 주인만 고칠 수 있습니다"로 막힘, 폰 폭에서 넘침 없음

---

## 업데이트하는 법 (배포 후)

1. 코드를 고친다
2. `git push` → Cloudflare가 1~2분 안에 자동으로 배포한다
3. 진행 상황은 Cloudflare → Workers & Pages → `moa-board` → Deployments(또는 Builds)에서 본다. 실패하면 거기서 로그를 확인한다
4. 급할 때는 예전처럼 `wrangler deploy`로 직접 올려도 된다

---

## 주소 모음

| 무엇 | 주소 |
|---|---|
| GitHub 저장소 | https://github.com/korea625-jpg/moa-board-webapp |
| 사이트 | https://moaboard.aiyoon.com (내 도메인) |
| 사이트 (예전 주소, 계속 열림) | https://moa-board.korea625.workers.dev |
| Supabase 프로젝트 | `moa-board` (서울) · https://supabase.com/dashboard/project/slpeorpsspsuzluijwae |
| Supabase API 주소 | https://slpeorpsspsuzluijwae.supabase.co |

---

## 문제가 생기면

| 증상 | 먼저 볼 곳 |
|---|---|
| `git push`가 권한 없음(403) | `gh auth status`에서 Active account가 `korea625-jpg`인지 |
| `wrangler deploy`가 로그인하라고 함 | `wrangler login` 다시, `wrangler whoami`로 확인 |
| 사이트에 README가 보임 / 404 | `wrangler.jsonc`의 `assets.directory`가 `./public`인지 |
| 고쳤는데 사이트가 그대로 | `wrangler deploy` 했는지, 브라우저 강력 새로고침(Ctrl+Shift+R) |
| 로그인 후 이상한 주소로 감 | Supabase → Authentication → URL Configuration |
| 카드가 안 붙음 (`row-level security`) | 3-3 권한 규칙이 다 들어갔는지 |
| 다른 사람 카드가 실시간으로 안 뜸 | 3-4 실시간 켰는지 |
| 사진이 안 올라감 | 버킷 `card-photos`, 공개 여부, 업로드 권한 규칙 |
