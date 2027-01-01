-- Checks migration 0004 on a fresh database: psql "$PSQL_DATABASE_URL" -v ON_ERROR_STOP=1 -f database/tests/lake_of_lamps.sql
-- Everything happens in one transaction that is rolled back.
begin;
do $$
declare
  me uuid := gen_random_uuid();
  friend uuid := gen_random_uuid();
begin
  delete from lake_lamps;
  assert lake_of_lamps() = 0, 'an empty lake';
  assert lake_of_lamps(me) = 0, 'my own lamp is not one of the others';
  assert lake_of_lamps(friend) = 1, 'a second person sees one';
  assert lake_of_lamps(friend) = 1, 'keeping a lamp burning does not double it';
  assert (select count(*) from lake_lamps) = 2, 'keeping a lamp burning does not double it';
  insert into lake_lamps select gen_random_uuid(), now() + interval '1 minute' from generate_series(1, 40);
  assert lake_of_lamps() = 35, 'forty-two are told as thirty-five: rounded, and always down';
  update lake_lamps set burns_until = now() - interval '1 second' where lamp <> me;
  assert lake_of_lamps(me) = 0, 'a lamp goes out by itself and leaves nothing behind';
  assert (select count(*) from lake_lamps) = 1, 'a lamp goes out by itself and leaves nothing behind';
  assert lake_of_lamps(me, true) = 0, 'leaving puts it out at once';
  assert (select count(*) from lake_lamps) = 0, 'leaving puts it out at once';
  insert into lake_lamps select gen_random_uuid(), now() + interval '1 minute' from generate_series(1, 5000);
  assert lake_of_lamps(me) = 500, 'nobody can fill the table';
  assert (select count(*) from lake_lamps) = 5000, 'nobody can fill the table';
  assert (select relrowsecurity from pg_class where oid = 'public.lake_lamps'::regclass), 'rows are locked';
  assert not exists (select 1 from information_schema.role_table_grants where table_name = 'lake_lamps' and grantee in ('PUBLIC', 'anon', 'authenticated')), 'no web role may read the table';
end;
$$;
rollback;
