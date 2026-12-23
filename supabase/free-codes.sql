-- 고른 사람 무료 코드 (숫자 6자리). Supabase 프로젝트 'wareureu' 에 적용됨 (2026-12-15).
-- 서버(api/entitle.mjs·api/admin.mjs)만 부르도록 함수마다 비밀값을 확인함.
-- 비밀값 = HMAC-SHA256(ENTITLE_SECRET, 'free-codes') base64url. private.ag_secret 에 따로 넣음 (여기 적지 않음)
create schema if not exists private;

create table if not exists private.ag_secret (id int primary key default 1 check (id = 1), secret text not null);
create table if not exists private.ag_codes (
  code text primary key check (code ~ '^[0-9]{6}$'),
  name text not null check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now(),
  last_used timestamptz,
  uses int not null default 0
);
-- 2026-12-15 코드당 3번(기기 3대)까지, 기한 없음
alter table private.ag_codes add column if not exists uses int not null default 0;
create table if not exists private.ag_tries (
  id bigserial primary key,
  ip text not null,
  ok boolean not null,
  at timestamptz not null default now()
);
create index if not exists ag_tries_at on private.ag_tries (at);
alter table private.ag_secret enable row level security;
alter table private.ag_codes enable row level security;
alter table private.ag_tries enable row level security;

create or replace function private.ag_check(p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_secret is null or p_secret <> (select secret from private.ag_secret where id = 1) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;

-- 코드 쓰기: 같은 IP 15분에 틀림 5번, 전체 1시간에 틀림 60번이 넘으면 잠깐 막힘. 한 코드는 3번까지('!used')
create or replace function public.ag_redeem(p_secret text, p_code text, p_ip text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  perform private.ag_check(p_secret);
  perform pg_advisory_xact_lock(hashtext('ag_tries')); -- 한꺼번에 많이 보내서 세기 전에 빠져나가지 못하게 한 줄로 세움
  delete from private.ag_tries where at < now() - interval '1 day';
  if (select count(*) from private.ag_tries where ip = p_ip and not ok and at > now() - interval '15 minutes') >= 5
     or (select count(*) from private.ag_tries where not ok and at > now() - interval '1 hour') >= 60 then
    return '!locked';
  end if;
  if exists (select 1 from private.ag_codes where code = p_code and uses >= 3) then
    return '!used';
  end if;
  update private.ag_codes set last_used = now(), uses = uses + 1 where code = p_code and uses < 3 returning name into v_name;
  insert into private.ag_tries (ip, ok) values (p_ip, v_name is not null);
  return v_name;
end $$;

drop function if exists public.ag_code_list(text);
create or replace function public.ag_code_list(p_secret text)
returns table (code text, name text, created_at timestamptz, last_used timestamptz, uses int)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.ag_check(p_secret);
  return query select c.code, c.name, c.created_at, c.last_used, c.uses from private.ag_codes c order by c.created_at desc;
end $$;

create or replace function public.ag_code_new(p_secret text, p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  perform private.ag_check(p_secret);
  if (select count(*) from private.ag_codes) >= 200 then raise exception 'too many'; end if;
  loop
    v_code := lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::int & 2147483647) % 1000000)::text, 6, '0');
    exit when not exists (select 1 from private.ag_codes where code = v_code);
  end loop;
  insert into private.ag_codes (code, name) values (v_code, left(trim(p_name), 20));
  return v_code;
end $$;

create or replace function public.ag_code_delete(p_secret text, p_code text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.ag_check(p_secret);
  delete from private.ag_codes where code = p_code;
end $$;

revoke all on function private.ag_check(text) from public, anon, authenticated;

-- 통행증 늘릴 때·유료 게임 열 때: 코드가 아직 있는지
create or replace function public.ag_code_alive(p_secret text, p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform private.ag_check(p_secret);
  return exists (select 1 from private.ag_codes where code = p_code);
end $$;

-- 아빠 비밀 문구(OWNER_CODE) 맞춰 보기 (2026-12-23). 비교는 서버(api/)가 하고, 여기서는 횟수만 셈.
-- 비교하기 전에 틀린 것으로 먼저 적고 번호를 줌 → 맞으면 ag_try_ok 로 맞음으로 바꿈.
-- 같은 IP 15분에 틀림 5번이면 null = 막힘(맞는 문구를 넣어도 안 열림).
-- 전체 1시간 60번 제한은 여기에 안 씀: 남이 마구 틀려서 아빠까지 못 들어오게 만들 수 있어서
create or replace function public.ag_try_begin(p_secret text, p_ip text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  perform private.ag_check(p_secret);
  perform pg_advisory_xact_lock(hashtext('ag_tries'));
  if (select count(*) from private.ag_tries where ip = p_ip and not ok and at > now() - interval '15 minutes') >= 5 then
    return null;
  end if;
  insert into private.ag_tries (ip, ok) values (p_ip, false) returning id into v_id;
  return v_id;
end $$;

create or replace function public.ag_try_ok(p_secret text, p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.ag_check(p_secret);
  update private.ag_tries set ok = true where id = p_id;
end $$;
