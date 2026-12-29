-- Accounts: the album that goes with a person to another device.
--
-- Supabase keeps the email address and the sign-in codes in its own schema "auth". Here we add as little as possible:
-- a name chosen from our list (its number), the language, when the person agreed to which terms, and the visits they chose to keep.
-- No typed text, no real name, no birthday, no place where the person is.
--
-- Nobody reads these tables. The functions below are the only way in, and each one works for the person who is signed in and no other.
-- On a plain Postgres run database/tests/supabase_stub.sql first.

create table account_people (
  person uuid primary key references auth.users (id) on delete cascade,
  mark uuid not null unique default gen_random_uuid(),  -- a random number the device may keep, to know whose album it holds
  name smallint check (name between 0 and 15),          -- number in the list of names from nature
  language text not null check (language in ('en', 'zh-Hans', 'fr', 'es', 'th', 'ja')),
  agreed_to text not null check (agreed_to ~ '^\d{4}-\d\d-\d\d$'),
  agreed_at timestamptz not null default now(),
  since date not null default current_date
);
create table account_visits (
  person uuid not null references account_people (person) on delete cascade,
  activity text not null check (activity ~ '^[a-z-]{2,30}$'),
  day date not null,
  visit jsonb not null check (jsonb_typeof(visit) = 'object' and pg_column_size(visit) <= 260),
  primary key (person, activity, day)
);
-- How often a code was asked for or tried for one email address. The address itself is not here, only a mark made from it, for a day at most.
create table account_tries (
  mark text primary key check (length(mark) between 1 and 80),
  times integer not null,
  until timestamptz not null
);
create index account_tries_until_idx on account_tries (until);
alter table account_people enable row level security;
alter table account_visits enable row level security;
alter table account_tries enable row level security;

-- May this address go on? Counts the call: p_most in a quarter of an hour, p_day in a day, so that patience does not help either.
-- Works without a sign-in, because it is asked before one.
create function account_try(p_mark text, p_most integer, p_day integer) returns boolean
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  n integer;
begin
  delete from public.account_tries where mark in (select t.mark from public.account_tries t where t.until < now() limit 200 for update skip locked);
  -- An email address that was typed in but never confirmed is not kept for longer than a day.
  delete from auth.users where id in (
    select u.id from auth.users u where u.email_confirmed_at is null and u.created_at < now() - interval '1 day' limit 50 for update skip locked
  );
  insert into public.account_tries as t (mark, times, until) values (p_mark, 1, now() + interval '15 minutes')
    on conflict (mark) do update set times = t.times + 1 returning times into n;
  if n > least(p_most, 50) then return false; end if; -- what is refused here does not use up the day
  insert into public.account_tries as t (mark, times, until) values ('day:' || p_mark, 1, now() + interval '1 day')
    on conflict (mark) do update set times = t.times + 1 returning times into n;
  return n <= least(p_day, 200);
end;
$$;

-- Everything Foobow keeps about the person who is signed in, or null when they have not agreed to anything yet.
create function account_me() returns jsonb
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select jsonb_build_object('mark', p.mark, 'name', p.name, 'language', p.language, 'agreed', p.agreed_to, 'since', p.since,
    'visits', coalesce((select jsonb_agg(v.visit order by v.day desc, v.activity) from public.account_visits v where v.person = p.person), '[]'::jsonb))
  from public.account_people p where p.person = auth.uid();
$$;

-- The first time: the person has agreed. Later: the language they read now.
create function account_open(p_language text, p_terms text) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = 'insufficient_privilege'; end if;
  insert into public.account_people as p (person, language, agreed_to) values (auth.uid(), p_language, p_terms)
    on conflict (person) do update set language = excluded.language,
      agreed_at = case when p.agreed_to = excluded.agreed_to then p.agreed_at else now() end, agreed_to = excluded.agreed_to;
  return public.account_me();
end;
$$;

create function account_name(p_name integer) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  update public.account_people set name = p_name where person = auth.uid();
  return public.account_me();
end;
$$;

-- Visits to keep, and visits to take out again: [{"activity": "...", "date": "2026-12-28"}].
create function account_visits(p_keep jsonb, p_drop jsonb) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  if not exists (select 1 from public.account_people where person = auth.uid()) then raise exception 'no account' using errcode = 'check_violation'; end if;
  delete from public.account_visits v using jsonb_array_elements(p_drop) d
    where v.person = auth.uid() and v.activity = d ->> 'activity' and v.day = (d ->> 'date')::date;
  insert into public.account_visits (person, activity, day, visit)
    select auth.uid(), k ->> 'activity', (k ->> 'date')::date, k from jsonb_array_elements(p_keep) k
    on conflict (person, activity, day) do nothing;
  if (select count(*) from public.account_visits where person = auth.uid()) > 5000 then raise exception 'the album is full' using errcode = 'check_violation'; end if;
  return public.account_me();
end;
$$;

-- For good: the email address, the sign-ins on every device, the name and the album. The rows here go with the row in auth.users.
create function account_delete() returns void
language sql security definer set search_path = pg_catalog, public, pg_temp as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on account_people, account_visits, account_tries from public, anon, authenticated;
revoke all on function account_try(text, integer, integer), account_me(), account_open(text, text), account_name(integer), account_visits(jsonb, jsonb), account_delete() from public, anon, authenticated;
grant execute on function account_try(text, integer, integer) to anon;
grant execute on function account_me(), account_open(text, text), account_name(integer), account_visits(jsonb, jsonb), account_delete() to authenticated;
