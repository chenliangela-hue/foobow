-- The lake of lamps ("practising together"): how many people are quiet at this moment.
--
-- One row is one lamp that is burning now. It holds a random number made for a single visit and the moment the lamp goes out by itself.
-- There is no account, name, address, place or history here, and no reference to any other table.
-- Nobody reads the table. The one function below is the only way in, and its answer is always rounded down:
-- the page never shows more lamps than there are people, and never an exact large number.

create table lake_lamps (
  lamp uuid primary key,
  burns_until timestamptz not null
);
create index lake_lamps_burns_until_idx on lake_lamps (burns_until);
alter table lake_lamps enable row level security;
revoke all on lake_lamps from public;

-- p_lamp null: only look. p_lamp given: light this lamp or keep it burning, or put it out when p_leave is true.
-- Returns how many OTHER lamps are burning, rounded down.
create function lake_of_lamps(p_lamp uuid default null, p_leave boolean default false)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  others integer;
begin
  -- Lamps whose visitor went away without a word. "skip locked" keeps two visitors from waiting for each other.
  delete from public.lake_lamps where lamp in (
    select l.lamp from public.lake_lamps l where l.burns_until < now() limit 200 for update skip locked
  );

  if p_lamp is not null and p_leave then
    delete from public.lake_lamps where lamp = p_lamp;
  elsif p_lamp is not null then
    update public.lake_lamps set burns_until = now() + interval '75 seconds' where lamp = p_lamp;
    -- A ceiling, so that nobody can fill the table.
    if not found and (select count(*) from public.lake_lamps) < 5000 then
      insert into public.lake_lamps (lamp, burns_until) values (p_lamp, now() + interval '75 seconds')
      on conflict (lamp) do update set burns_until = excluded.burns_until;
    end if;
  end if;

  select count(*) into others from public.lake_lamps
    where burns_until >= now() and (p_lamp is null or lamp <> p_lamp);
  return (select max(step) from unnest(array[0, 1, 2, 4, 7, 12, 20, 35, 60, 100, 170, 300, 500]) as step where step <= others);
end;
$$;
revoke all on function lake_of_lamps(uuid, boolean) from public;

-- Supabase gives new tables and functions to its web roles by itself. Take that back, and allow the function only.
-- (A plain Postgres, as in the tests, does not have these roles.)
do $$
declare
  web_role text;
begin
  foreach web_role in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = web_role) then
      execute format('revoke all on public.lake_lamps from %I', web_role);
      execute format('revoke all on function public.lake_of_lamps(uuid, boolean) from %I', web_role);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    grant usage on schema public to anon; -- a new project may be created without it
    grant execute on function public.lake_of_lamps(uuid, boolean) to anon;
  end if;
end;
$$;
