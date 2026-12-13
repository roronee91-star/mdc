-- =====================================================================
-- 물댄동산교회 가상 성전: 셀프 출석부 (🙋 출석했어요)
--
-- 하는 법 (한 번만):
--   Supabase 대시보드 → 이 교회 프로젝트 → 왼쪽 메뉴 'SQL Editor'
--   → 'New query' → 이 글 전체를 붙여 넣기 → 'Run'
--   ("Success. No rows returned" 가 나오면 끝. 여러 번 실행해도 괜찮아요)
--
-- 어떻게 지켜지나요:
--   · 날짜는 한국 시간 기준. 한 휴대폰은 하루에 한 번만 기록돼요 (여러 번 눌러도 한 줄)
--   · 읽기는 누구나 (날짜, 이름, 누른 시각만). 휴대폰 확인용 값은 못 읽어요
--   · 기록은 아래 check_in 함수로만 할 수 있고, 표를 직접 고치는 건 막혀 있어요
--   · 관리자는 대시보드 'Table Editor' → attendance 에서 날짜별 출석을 보고, 엑셀(CSV)로 내려받을 수 있어요
--   · 비밀 키(secret / service_role)는 필요 없어요. 화면은 공개용(Publishable) 키만 써요
-- =====================================================================

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  day date not null default ((now() at time zone 'Asia/Seoul')::date),
  name text not null default '' check (char_length(name) <= 12),
  owner_hash text not null,
  created_at timestamptz not null default now(),
  unique (day, owner_hash)
);
create index if not exists attendance_day_idx on public.attendance (day, created_at);

alter table public.attendance enable row level security;

revoke all on public.attendance from anon, authenticated;
grant select (id, day, name, created_at) on public.attendance to anon, authenticated;
drop policy if exists "attendance readable by everyone" on public.attendance;
create policy "attendance readable by everyone" on public.attendance for select to anon, authenticated using (true);

-- 출석: 오늘(한국 시간) 이 휴대폰 기록이 없으면 새로 적고, 있으면 이름만 고침. 오늘 출석한 사람 수를 돌려줌
create or replace function public.check_in(p_name text, p_owner text)
returns integer language plpgsql security definer set search_path = public as $$
declare
  d date := (now() at time zone 'Asia/Seoul')::date;
  h text := md5(coalesce(p_owner, ''));
  n integer;
begin
  if char_length(coalesce(p_owner, '')) < 16 then raise exception 'bad owner key'; end if;
  insert into public.attendance (day, name, owner_hash)
  values (d, left(coalesce(nullif(btrim(p_name), ''), '성도'), 12), h)
  on conflict (day, owner_hash) do update set name = excluded.name;
  select count(*) into n from public.attendance where day = d;
  return n;
end $$;

revoke all on function public.check_in(text, text) from public;
grant execute on function public.check_in(text, text) to anon, authenticated;

-- 화면이 새 표와 함수를 바로 알아보게
notify pgrst, 'reload schema';
