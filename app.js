// 필요한 화면 요소를 찾아 둡니다
const form = document.getElementById('form');
const dateInput = document.getElementById('date');
const nameInput = document.getElementById('name');
const statusInput = document.getElementById('status');
const memoInput = document.getElementById('memo');
const message = document.getElementById('message');
const list = document.getElementById('list');
const empty = document.getElementById('empty');

// 점검 날짜 칸은 오늘 날짜로 미리 채워 둡니다
function setToday() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  dateInput.value = now.getFullYear() + '-' + m + '-' + d;
}
setToday();

// 점검 한 건을 목록의 맨 위에 추가합니다 (최신순)
function addItem(date, name, status, memo) {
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

  list.insertBefore(li, list.firstChild); // 맨 위에 넣기
  empty.style.display = 'none';
}

// [등록]을 눌렀을 때
form.addEventListener('submit', function (e) {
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
  message.textContent = '';

  addItem(date, name, status, memo);

  // 다음 입력을 위해 칸을 비웁니다
  nameInput.value = '';
  memoInput.value = '';
  statusInput.value = '정상';
  nameInput.focus();
});
