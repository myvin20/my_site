-- 설비 점검 기록을 저장할 표를 만드는 글입니다.
-- Supabase의 SQL Editor에 전체를 붙여 넣고 Run을 한 번만 누르세요.
-- 누구나 읽고 새로 쓸 수 있고, 고치기와 지우기는 허락하지 않습니다.

-- 1. 표 만들기
create table public.equipment_checks (
  id bigint generated always as identity primary key,   -- 자동 번호
  created_at timestamptz not null default now(),         -- 등록 시각
  checked_on date not null,                              -- 점검 날짜
  equipment_name text not null check (char_length(equipment_name) between 1 and 30), -- 설비 이름
  status text not null check (status in ('정상', '이상')),  -- 상태
  memo text not null default '' check (char_length(memo) <= 200) -- 메모
);

-- 2. 행 단위 보안(RLS) 켜기
alter table public.equipment_checks enable row level security;

-- 3. 누구나 읽기
create policy "누구나 읽기"
  on public.equipment_checks
  for select to anon, authenticated
  using (true);

-- 4. 누구나 새로 쓰기
create policy "누구나 새로 쓰기"
  on public.equipment_checks
  for insert to anon, authenticated
  with check (true);

-- 5. 읽기와 새로 쓰기 권한만 주기 (고치기, 지우기는 없음)
grant select, insert on public.equipment_checks to anon, authenticated;
