-- Checks migrations 0005 and 0006: psql "$PSQL_DATABASE_URL" -v ON_ERROR_STOP=1 -f database/tests/accounts.sql
-- On a plain Postgres run supabase_stub.sql before 0006. Everything here happens in one transaction that is rolled back.
begin;

-- 1. Every table is locked, and no web role holds a right on any of them.
do $$
declare
  open_tables text;
begin
  select string_agg(relname, ', ') into open_tables from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity;
  assert open_tables is null, 'tables without row level security: ' || open_tables;
  select string_agg(distinct table_name || ' to ' || grantee, ', ') into open_tables from information_schema.role_table_grants
    where table_schema = 'public' and grantee in ('PUBLIC', 'anon', 'authenticated');
  assert open_tables is null, 'web roles can reach: ' || open_tables;
end;
$$;
create table made_later (id int);
do $$
begin
  assert not has_table_privilege('anon', 'made_later', 'select') and not has_table_privilege('authenticated', 'made_later', 'select'), 'a table made later is closed too';
end;
$$;
drop table made_later;

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-00000000000a', 'ana@example.test', now()),
  ('00000000-0000-4000-8000-00000000000b', 'ben@example.test', now());

-- 2. A visitor without a sign-in gets nothing.
set local role anon;
do $$
declare
  call text;
begin
  foreach call in array array['select account_me()', 'select account_open(''en'', ''v1'')', 'select account_name(1)', 'select account_visits(''[]'', ''[]'')', 'select account_delete()', 'select count(*) from account_people', 'select count(*) from account_visits'] loop
    begin
      execute call;
      raise exception 'anon was let in: %', call;
    exception when insufficient_privilege then null;
    end;
  end loop;
end;
$$;
reset role;

-- 3. Ana signs in.
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-00000000000a', true);
do $$
declare
  me jsonb;
  koi jsonb := '{"place":"lake","activity":"release-fish","fish":"kohaku","version":1,"date":"2026-12-22"}';
  lotus jsonb := '{"place":"lake","activity":"morning-lotus","version":1,"date":"2026-12-23"}';
begin
  assert account_me() is null, 'signed in, but nothing agreed to yet: nothing is kept';
  begin perform account_visits(jsonb_build_array(koi), '[]'); raise exception 'visits before the agreement'; exception when check_violation then null; end;
  me := account_open('fr', '2026-12-28');
  assert me ->> 'name' is null and me ->> 'language' = 'fr' and jsonb_array_length(me -> 'visits') = 0, 'a new account is empty';
  assert (select array_agg(k order by k) from jsonb_object_keys(me) k) = array['agreed', 'language', 'mark', 'name', 'since', 'visits'], 'and says no more than this';
  assert account_open('en', '2026-12-28') ->> 'mark' = me ->> 'mark', 'opening twice is one account';
  begin perform account_open('xx', '2026-12-28'); raise exception 'an unknown language'; exception when check_violation then null; end;
  assert account_name(3) ->> 'name' = '3', 'a name from the list';
  begin perform account_name(99); raise exception 'a name that is not on the list'; exception when check_violation then null; end;

  me := account_visits(jsonb_build_array(koi, lotus), '[]');
  assert jsonb_array_length(me -> 'visits') = 2, 'two visits kept';
  me := account_visits(jsonb_build_array(koi), '[]');
  assert jsonb_array_length(me -> 'visits') = 2, 'the same visit is kept once';
  me := account_visits('[]', '[{"activity":"release-fish","date":"2026-12-22"}]');
  assert me -> 'visits' = jsonb_build_array(lotus), 'one visit taken out again';
  begin perform account_visits(jsonb_build_array(koi || jsonb_build_object('wish', repeat('x', 400))), '[]'); raise exception 'a visit that carries a text'; exception when check_violation then null; end;
end;
$$;

-- 4. Ben sees his own things only.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-00000000000b', true);
do $$
begin
  assert account_me() is null, 'Ben does not see Ana';
  perform account_open('ja', '2026-12-28');
  assert jsonb_array_length(account_visits('[]', '[{"activity":"morning-lotus","date":"2026-12-23"}]') -> 'visits') = 0;
  begin perform count(*) from account_visits; raise exception 'the table itself'; exception when insufficient_privilege then null; end;
end;
$$;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-00000000000a', true);
do $$ begin assert jsonb_array_length(account_me() -> 'visits') = 1, 'Ben could not take out what is Ana''s'; end; $$;

-- 5. Ana leaves for good. Ben stays.
select account_delete();
do $$ begin assert account_me() is null; end; $$;
reset role;
do $$
begin
  assert not exists (select 1 from auth.users where email = 'ana@example.test'), 'the email address is gone';
  assert (select count(*) from account_visits) = 0 and (select count(*) from account_people) = 1, 'and everything kept with it';
end;
$$;

-- 6. An address that was typed in but never confirmed does not stay.
insert into auth.users (email, created_at) values ('typo@example.test', now() - interval '2 days'), ('waiting@example.test', now() - interval '1 hour');
set local role anon;
do $$
begin
  for i in 1..20 loop assert account_try('mark-a', 20, 30), 'twenty tries'; end loop;
  assert not account_try('mark-a', 20, 30), 'and not one more';
  assert account_try('mark-b', 20, 30), 'another address is not held up';
end;
$$;
reset role;
do $$
begin
  assert (select array_agg(email order by email) from auth.users) = array['ben@example.test', 'waiting@example.test'], 'unconfirmed addresses go after a day';
  assert (select max(until) from account_tries) <= now() + interval '1 day', 'no mark stays for longer than a day';
  update account_tries set until = now() - interval '1 second' where mark not like 'day:%';
  for i in 1..10 loop assert account_try('mark-a', 20, 30), 'after a quarter of an hour it starts again'; end loop;
  assert not account_try('mark-a', 20, 30), 'but thirty in a day are enough; what was refused before did not count';
  update account_tries set until = now() - interval '1 second';
  assert account_try('mark-a', 20, 30), 'the next day it starts again';
  assert (select count(*) from account_tries) = 2, 'and nothing old is left lying about';
end;
$$;
rollback;
