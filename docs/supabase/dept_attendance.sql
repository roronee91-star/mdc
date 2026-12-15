-- =====================================================================
-- 물댄동산교회 가상 성전: 부서별 출석부 (청년부 · 학생부 · 아동부)
--
-- 하는 법 (한 번만):
--   Supabase 대시보드 → 이 교회 프로젝트 → 왼쪽 메뉴 'SQL Editor'
--   → 'New query' → 이 글 전체를 붙여 넣기 → 'Run'
--   ("Success. No rows returned" 가 나오면 끝. 여러 번 실행해도 괜찮아요)
--
-- 어떻게 지켜지나요:
--   · 부서마다 선생님 암호가 있어요. 처음 출석부를 여는 선생님이 암호를 정해요
--   · 재적 명단(이름)과 출석 기록은 암호를 아는 사람만 볼 수 있어요 (아이들 이름 보호)
--   · 표를 직접 읽거나 고치는 건 막혀 있고, 아래 함수로만 쓸 수 있어요 (함수가 암호를 확인해요)
--   · 암호를 10분 안에 10번 틀리면 그 부서는 10분 동안 잠겨요 (암호 맞히기 막기)
--   · 암호를 잊으면: 대시보드 'Table Editor' → dept_pins 에서 그 부서 줄을 지우면 다시 정할 수 있어요
--     (명단·출석 기록은 그대로 남아요)
--   · 비밀 키(secret / service_role)는 필요 없어요. 화면은 공개용(Publishable) 키만 써요
-- =====================================================================

create table if not exists public.dept_pins (
  dept text primary key check (dept in ('youth', 'student', 'child')),
  pin_hash text not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.dept_pin_fails (
  id bigserial primary key,
  dept text not null,
  at timestamptz not null default now()
);
create index if not exists dept_pin_fails_idx on public.dept_pin_fails (dept, at);

create table if not exists public.dept_members (
  id uuid primary key default gen_random_uuid(),
  dept text not null check (dept in ('youth', 'student', 'child')),
  name text not null check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);
create index if not exists dept_members_idx on public.dept_members (dept, created_at);

create table if not exists public.dept_attendance (
  dept text not null check (dept in ('youth', 'student', 'child')),
  day date not null,
  member_id uuid not null references public.dept_members (id) on delete cascade,
  primary key (dept, day, member_id)
);

alter table public.dept_pins enable row level security;
alter table public.dept_pin_fails enable row level security;
alter table public.dept_members enable row level security;
alter table public.dept_attendance enable row level security;
revoke all on public.dept_pins, public.dept_pin_fails, public.dept_members, public.dept_attendance from anon, authenticated;

-- (예전 모양의 함수가 있으면 지우고 다시 만듦)
drop function if exists public._dept_check(text, text);
drop function if exists public.dept_set_pin(text, text, text);
drop function if exists public.dept_book(text, text);
drop function if exists public.dept_add_member(text, text, text);
drop function if exists public.dept_remove_member(text, text, uuid);
drop function if exists public.dept_set_day(text, text, date, uuid[]);

-- 암호 확인 (안쪽에서만 씀) → 'ok' · 'nopin'(아직 안 정함) · 'badpin'(틀림) · 'locked'(너무 많이 틀림)
--  틀린 횟수가 지워지지 않게 오류를 일으키지 않고 글자로 돌려줌 (각 함수는 {"error": ...} 로 알려 줌)
create or replace function public._dept_check(p_dept text, p_pin text)
returns text language plpgsql security definer set search_path = public as $$
declare h text;
begin
  if p_dept not in ('youth', 'student', 'child') then return 'baddept'; end if;
  select pin_hash into h from public.dept_pins where dept = p_dept;
  if h is null then return 'nopin'; end if;
  if (select count(*) from public.dept_pin_fails where dept = p_dept and at > now() - interval '10 minutes') >= 10 then
    return 'locked';
  end if;
  if h <> md5('mdc-dept:' || p_dept || ':' || coalesce(p_pin, '')) then
    insert into public.dept_pin_fails (dept) values (p_dept);
    delete from public.dept_pin_fails where at < now() - interval '1 day';
    return 'badpin';
  end if;
  return 'ok';
end $$;
revoke all on function public._dept_check(text, text) from public, anon, authenticated;

-- 암호 정하기 · 바꾸기 (처음이면 p_old 는 아무거나, 이미 있으면 지금 암호가 맞아야 함)
create or replace function public.dept_set_pin(p_dept text, p_old text, p_new text)
returns json language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if p_dept not in ('youth', 'student', 'child') then return json_build_object('error', 'baddept'); end if;
  if char_length(coalesce(p_new, '')) < 4 or char_length(p_new) > 20 then return json_build_object('error', 'shortpin'); end if;
  if exists (select 1 from public.dept_pins where dept = p_dept) then
    c := public._dept_check(p_dept, p_old);
    if c <> 'ok' then return json_build_object('error', c); end if;
    update public.dept_pins set pin_hash = md5('mdc-dept:' || p_dept || ':' || p_new), updated_at = now() where dept = p_dept;
  else
    insert into public.dept_pins (dept, pin_hash) values (p_dept, md5('mdc-dept:' || p_dept || ':' || p_new));
  end if;
  return json_build_object('ok', true);
end $$;

-- 암호가 정해졌는지 (이름·기록은 안 보여 줌)
create or replace function public.dept_has_pin(p_dept text)
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.dept_pins where dept = p_dept);
$$;

-- 출석부 전체: { members: [{id, name}], days: { '2026-12-14': [id, ...] } }
create or replace function public.dept_book(p_dept text, p_pin text)
returns json language plpgsql security definer set search_path = public as $$
declare c text := public._dept_check(p_dept, p_pin);
begin
  if c <> 'ok' then return json_build_object('error', c); end if;
  return json_build_object(
    'members', coalesce((select json_agg(json_build_object('id', id, 'name', name) order by created_at)
                         from public.dept_members where dept = p_dept), '[]'::json),
    'days', coalesce((select json_object_agg(d, ids) from (
                        select day::text as d, json_agg(member_id) as ids from public.dept_attendance
                        where dept = p_dept group by day) x), '{}'::json));
end $$;

-- 재적 명단에 한 명 더하기 → { id }
create or replace function public.dept_add_member(p_dept text, p_pin text, p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare c text := public._dept_check(p_dept, p_pin); new_id uuid;
begin
  if c <> 'ok' then return json_build_object('error', c); end if;
  if char_length(btrim(coalesce(p_name, ''))) = 0 then return json_build_object('error', 'noname'); end if;
  if (select count(*) from public.dept_members where dept = p_dept) >= 300 then return json_build_object('error', 'toomany'); end if;
  insert into public.dept_members (dept, name) values (p_dept, left(btrim(p_name), 20)) returning id into new_id;
  return json_build_object('id', new_id);
end $$;

-- 재적 명단에서 빼기 (그 사람의 지난 출석 기록도 같이 지워짐)
create or replace function public.dept_remove_member(p_dept text, p_pin text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare c text := public._dept_check(p_dept, p_pin);
begin
  if c <> 'ok' then return json_build_object('error', c); end if;
  delete from public.dept_members where dept = p_dept and id = p_id;
  return json_build_object('ok', true);
end $$;

-- 그날 출석한 사람을 통째로 정하기 (빈 목록이면 그날 기록을 지움) → { n: 출석 수 }
create or replace function public.dept_set_day(p_dept text, p_pin text, p_day date, p_ids uuid[])
returns json language plpgsql security definer set search_path = public as $$
declare c text := public._dept_check(p_dept, p_pin); n integer;
begin
  if c <> 'ok' then return json_build_object('error', c); end if;
  delete from public.dept_attendance where dept = p_dept and day = p_day;
  insert into public.dept_attendance (dept, day, member_id)
    select p_dept, p_day, m.id from public.dept_members m where m.dept = p_dept and m.id = any (coalesce(p_ids, '{}'));
  get diagnostics n = row_count;
  return json_build_object('n', n);
end $$;

revoke all on function public.dept_set_pin(text, text, text), public.dept_has_pin(text), public.dept_book(text, text),
  public.dept_add_member(text, text, text), public.dept_remove_member(text, text, uuid), public.dept_set_day(text, text, date, uuid[]) from public;
grant execute on function public.dept_set_pin(text, text, text), public.dept_has_pin(text), public.dept_book(text, text),
  public.dept_add_member(text, text, text), public.dept_remove_member(text, text, uuid), public.dept_set_day(text, text, date, uuid[]) to anon, authenticated;

-- 화면이 새 표와 함수를 바로 알아보게
notify pgrst, 'reload schema';
