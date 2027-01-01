-- Locks every table of migrations 0001 to 0004 before the first real account exists.
--
-- Supabase puts a web door in front of the schema "public" and gives its web roles rights on new tables by itself.
-- Without row level security anybody who holds the publishable key could read and change every row.
-- No policies are added on purpose: with row level security on and no policy, the web roles see nothing at all.
-- The server (apps/api) connects as the owner of the tables and is not affected.
do $$
declare
  t record;
begin
  for t in select c.oid::regclass as name from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and pg_get_userbyid(c.relowner) = current_user
  loop
    execute format('alter table %s enable row level security', t.name);
  end loop;
end;
$$;
revoke all on all tables in schema public from public;
revoke all on all sequences in schema public from public;

-- (A plain Postgres, as in the tests, may not have these roles.)
do $$
declare
  web_role text;
begin
  foreach web_role in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = web_role) then
      execute format('revoke all on all tables in schema public from %I', web_role);
      execute format('revoke all on all sequences in schema public from %I', web_role);
      -- and nothing that is made later is open by itself
      execute format('alter default privileges in schema public revoke all on tables from %I', web_role);
      execute format('alter default privileges in schema public revoke all on sequences from %I', web_role);
      execute format('alter default privileges in schema public revoke execute on functions from %I', web_role);
    end if;
  end loop;
end;
$$;
