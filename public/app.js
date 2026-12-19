// 모든 페이지가 같이 쓰는 함수 모음
// 계정 · 보드 · 카드 · 사진은 Supabase(서버)에 저장한다. 그래서 링크만 있으면 누구나 같은 보드를 본다.

// ---------- Supabase 연결 ----------

// 공개용 주소와 키. 웹페이지에 넣어도 되는 값이다 (누가 무엇을 할 수 있는지는 Supabase의 RLS 규칙이 정한다).
// ⚠️ secret / service_role 키는 절대 여기에 넣지 않는다.
const SUPABASE_URL = "https://slpeorpsspsuzluijwae.supabase.co";
const SUPABASE_KEY = "sb_publishable_iA65l_2pxK39njamWCqmqA_7S4Myk7_";
const PHOTO_BUCKET = "card-photos";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Supabase가 돌려준 영어 오류를 화면에 보여 줄 한국어로 바꾼다
function koreanError(error, fallback = "잠시 후 다시 시도해 주세요") {
  const text = String(error?.message || error || "");
  const rules = [
    [/invalid login credentials/i, "이메일 또는 비밀번호가 맞지 않습니다."],
    [/email not confirmed/i, "아직 메일 확인을 하지 않았습니다. 받은 메일의 링크를 누른 뒤 로그인해 주세요."],
    [/already registered|already exists/i, "이미 가입된 이메일입니다. 로그인 탭에서 들어오세요."],
    [/rate limit|too many/i, "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요."],
    [/password should be at least|weak password|password should contain/i, PASSWORD_RULE],
    [/invalid email|unable to validate email|email address .* is invalid/i, "이메일 주소를 다시 확인해 주세요."],
    [/row-level security|violates|permission denied/i, "이 작업을 할 권한이 없습니다."],
    [/payload too large|exceeded the maximum allowed size|maximum allowed size/i, "사진이 너무 큽니다. 다른 사진을 골라 주세요."],
    [/failed to fetch|network|load failed/i, "인터넷 연결을 확인해 주세요."],
  ];
  const hit = rules.find(([re]) => re.test(text));
  return hit ? hit[1] : fallback;
}

function fail(error, fallback) {
  console.error(error);
  return new Error(koreanError(error, fallback));
}

// ---------- 계정 ----------

// 가입 비밀번호 규칙 (Supabase 설정과 같게: 8자 이상, 영문과 숫자를 모두 넣기)
// 예전에 6~7자로 가입한 사람도 로그인은 그대로 된다. 이 규칙은 새로 가입할 때만 본다
const PASSWORD_RULE = "비밀번호는 8자 이상, 영문과 숫자를 섞어서 정해 주세요.";
function passwordOk(password) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);
}

// 가입. 메일 확인을 켜 두었으므로 보통은 { needsConfirm: true }를 돌려준다
async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (!passwordOk(password)) throw new Error(PASSWORD_RULE);
  const { data, error } = await db.auth.signUp({
    email, password,
    options: { emailRedirectTo: new URL("login.html", location.href).href },
  });
  if (error) throw fail(error, "가입하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  // 이미 가입된 이메일이면 Supabase는 오류 대신 identities가 빈 사용자를 돌려준다
  if (data.user && data.user.identities?.length === 0) {
    throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  }
  return { needsConfirm: !data.session, email };
}

async function signIn(email, password) {
  email = email.trim().toLowerCase();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw fail(error, "로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  return { id: data.user.id, email: data.user.email };
}

async function signOut() {
  await db.auth.signOut();
}

// 로그인한 사람. 없으면 null
async function currentUser() {
  const { data } = await db.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await db.from("boards")
    .select("id, owner, title, description, created_at, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) throw fail(error, "보드 목록을 불러오지 못했습니다.");
  return data.map(({ cards, ...b }) => ({ ...b, card_count: cards?.[0]?.count ?? 0 }));
}

async function createBoard({ title, description }) {
  const { data, error } = await db.from("boards")
    .insert({ title, description: description || null })
    .select()
    .single();
  if (error) throw fail(error, "보드를 만들지 못했습니다.");
  return data;
}

// 보드 이름·설명 고치기 (보드 주인만. 남의 보드면 바뀐 것이 없어서 오류)
async function updateBoard(id, { title, description }) {
  const { data, error } = await db.from("boards")
    .update({ title, description: description || null })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw fail(error, "보드를 고치지 못했습니다.");
  if (!data) throw new Error("보드 주인만 고칠 수 있습니다.");
  return data;
}

// 없는 보드면 null
async function getBoard(id) {
  if (!UUID_RE.test(id)) return null;
  const { data, error } = await db.from("boards").select().eq("id", id).maybeSingle();
  if (error) throw fail(error, "보드를 불러오지 못했습니다.");
  return data;
}

// ---------- 카드 ----------

// 화면에서 쓰는 모양으로 맞춘다 (사진 주소는 image).
// 우리 사진 저장소 주소가 아니면 사진을 보여 주지 않는다 (서버 규칙과 같은 이중 잠금)
const PHOTO_PREFIX = SUPABASE_URL + "/storage/v1/object/public/" + PHOTO_BUCKET + "/";
function toCard(row) {
  const ok = typeof row.image_url === "string" && row.image_url.startsWith(PHOTO_PREFIX);
  return { ...row, image: ok ? row.image_url : null };
}

// ponytail: 최근 300장만 돌려준다. 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  const { data, error } = await db.from("cards")
    .select()
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw fail(error, "카드를 불러오지 못했습니다.");
  return data.map(toCard);
}

// photo: 줄인 사진(Blob, JPEG) 또는 null
async function addCard({ board_id, author_name, content, color, photo }) {
  let image_url = null;
  if (photo) {
    const path = board_id + "/" + crypto.randomUUID() + ".jpg";
    const { error } = await db.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: "image/jpeg" });
    if (error) throw fail(error, "사진을 올리지 못했습니다.");
    image_url = db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { data, error } = await db.from("cards")
    .insert({ board_id, author_name, content, color, image_url })
    .select()
    .single();
  if (error) throw fail(error, "카드를 붙이지 못했습니다.");
  return toCard(data);
}

// 보드 주인만 지울 수 있다 (Supabase 규칙이 막는다). 사진도 함께 지운다
async function deleteCard(card) {
  const { data, error } = await db.from("cards").delete().eq("id", card.id).select("id");
  if (error) throw fail(error, "카드를 지우지 못했습니다.");
  if (!data.length) throw new Error("보드 주인만 지울 수 있습니다");
  const marker = "/" + PHOTO_BUCKET + "/";
  if (card.image && card.image.includes(marker)) {
    const path = decodeURIComponent(card.image.split(marker)[1]);
    const { error: photoError } = await db.storage.from(PHOTO_BUCKET).remove([path]);
    if (photoError) console.warn("사진은 지우지 못했습니다", photoError);
  }
}

// 이 보드에 카드가 붙거나 지워지면 바로 알려 준다 (다른 사람, 다른 기기 포함)
function watchCards(boardId, { onAdd, onRemove, onStatus }) {
  return db.channel("cards:" + boardId)
    .on("postgres_changes",
      { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onAdd(toCard(payload.new)))
    // 지우기 알림은 보드로 거를 수 없어서 id만 받는다. 화면에 없는 id는 무시된다
    .on("postgres_changes",
      { event: "DELETE", schema: "public", table: "cards" },
      payload => payload.old?.id && onRemove(payload.old.id))
    .subscribe(status => onStatus?.(status));
}

// ---------- 그 밖에 ----------

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
