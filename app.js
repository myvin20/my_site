// 필요한 화면 요소를 찾아 둡니다
const form = document.getElementById('form');
const dateInput = document.getElementById('date');
const nameInput = document.getElementById('name');
const statusInput = document.getElementById('status');
const memoInput = document.getElementById('memo');
const message = document.getElementById('message');
const list = document.getElementById('list');
const empty = document.getElementById('empty');

const TABLE = 'equipment_checks'; // Supabase 표 이름

// 주소나 키를 아직 안 넣었으면 '여기에_'로 시작합니다
const keysMissing = SUPABASE_URL.startsWith('여기에_') || SUPABASE_KEY.startsWith('여기에_');
const db = keysMissing ? null : supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 점검 날짜 칸은 오늘 날짜로 미리 채워 둡니다
function setToday() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  dateInput.value = now.getFullYear() + '-' + m + '-' + d;
}
setToday();

// 점검 한 건의 화면 조각을 만듭니다
function makeItem(date, name, status, memo) {
  const li = document.createElement('li');
  if (status === '이상') li.className = 'bad'; // 이상이면 빨간색

  // 첫 줄: 설비 이름 + 상태
  const row = document.createElement('div');
  row.className = 'row';
  const nameEl = document.createElement('span');
  nameEl.className = 'item-name';
  nameEl.textContent = name;
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = status;
  row.appendChild(nameEl);
  row.appendChild(badge);
  li.appendChild(row);

  // 둘째 줄: 점검 날짜
  const dateEl = document.createElement('div');
  dateEl.className = 'item-date';
  dateEl.textContent = date;
  li.appendChild(dateEl);

  // 셋째 줄: 메모 (있을 때만)
  if (memo) {
    const memoEl = document.createElement('div');
    memoEl.className = 'item-memo';
    memoEl.textContent = memo;
    li.appendChild(memoEl);
  }
  return li;
}

// 표에서 읽은 줄들로 목록을 새로 그립니다 (이미 최신순으로 받아 옴)
function showRows(rows) {
  list.textContent = '';
  rows.forEach(function (r) {
    list.appendChild(makeItem(r.checked_on, r.equipment_name, r.status, r.memo));
  });
  empty.textContent = '아직 등록한 점검이 없습니다.';
  empty.style.display = rows.length ? 'none' : 'block';
}

// 페이지를 열 때 최근 50개를 최신순으로 읽어 옵니다
async function loadRows() {
  if (keysMissing) {
    message.textContent = 'config.js에 주소와 키를 넣어 주세요.';
    empty.textContent = '아직 등록한 점검이 없습니다.';
    return;
  }
  // 읽어 오는 동안 "불러오는 중…"을 보여 줍니다
  empty.textContent = '불러오는 중…';
  empty.style.display = 'block';
  const { data, error } = await db
    .from(TABLE)
    .select('checked_on, equipment_name, status, memo')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) {
    console.error('읽기 실패:', error); // 자세한 오류는 콘솔에만
    message.textContent = '잠시 뒤 다시 시도해 주세요.';
    empty.textContent = '아직 등록한 점검이 없습니다.';
    return;
  }
  showRows(data);
}

// [등록]을 눌렀을 때
form.addEventListener('submit', async function (e) {
  e.preventDefault();
  const date = dateInput.value;
  const name = nameInput.value.trim();
  const status = statusInput.value;
  const memo = memoInput.value.trim();

  // 날짜와 설비 이름이 비어 있으면 안내만 보여 줍니다
  if (!date || !name) {
    message.textContent = '점검 날짜와 설비 이름을 적어 주세요.';
    return;
  }
  if (keysMissing) {
    message.textContent = 'config.js에 주소와 키를 넣어 주세요.';
    return;
  }
  message.textContent = '';

  // 표에 한 줄 저장
  const { error } = await db.from(TABLE).insert({
    checked_on: date,
    equipment_name: name,
    status: status,
    memo: memo
  });
  if (error) {
    console.error('저장 실패:', error);
    message.textContent = '잠시 뒤 다시 시도해 주세요.';
    return;
  }

  // 저장되면 칸을 비우고 목록을 다시 읽어 옵니다
  nameInput.value = '';
  memoInput.value = '';
  statusInput.value = '정상';
  nameInput.focus();
  loadRows();
});

loadRows();
