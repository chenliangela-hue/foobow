-- Picture cards: a scene of Foobow that a person finished, one of our own sentences, their name from nature and the month. Nothing else.
--
-- Nobody can type or upload anything, so nothing harmful can be written here. The sentence is a number; its words are in the web pages, in every language.
-- A card never holds the day, the hour or a place where the person is, and no function below says whose card it is.
-- As with the accounts, nobody reads these tables: the functions are the only way in. Needs 0006_accounts.sql.

-- One row. "open" turns sharing off for everybody at once, without a new release:   select cards_switch(false);
create table card_switch (one boolean primary key default true check (one), open boolean not null default true);
insert into card_switch default values;

create table card_posts (
  id uuid primary key default gen_random_uuid(),
  place_in_line bigint generated always as identity,          -- the order on the line. It is never handed out
  person uuid not null references account_people (person) on delete cascade,
  activity text not null check (activity in ('release-fish', 'morning-lotus', 'listen-to-water', 'clear-water', 'path-in-bloom', 'plant-maple', 'sit-awhile', 'five-lamps',
    'wooden-fish', 'incense', 'breath', 'pebbles', 'wheel', 'lantern', 'send-a-blessing', 'practise-together')),
  sentence smallint not null check (sentence between 0 and 11),
  month date not null check (extract(day from month) = 1),
  state text not null default 'shown' check (state in ('shown', 'waiting', 'kept', 'removed')), -- waiting: reported, until somebody has looked
  unique (person, activity, month)                             -- one card for each scene in a month
);
create index card_posts_line_idx on card_posts (place_in_line desc) where state in ('shown', 'kept');
create table card_lamps (
  card uuid not null references card_posts (id) on delete cascade,
  person uuid not null references account_people (person) on delete cascade,
  primary key (card, person)
);
create index card_lamps_person_idx on card_lamps (person);
create table card_reports (
  card uuid not null references card_posts (id) on delete cascade,
  person uuid not null references account_people (person) on delete cascade,
  why smallint not null check (why between 0 and 2),            -- 0 it hurts or mocks · 1 somebody misuses the wall · 2 something else
  primary key (card, person)
);
create index card_reports_person_idx on card_reports (person);
create table card_blocks (
  person uuid not null references account_people (person) on delete cascade,
  other uuid not null references account_people (person) on delete cascade,
  primary key (person, other), check (person <> other)
);
create index card_blocks_other_idx on card_blocks (other);
alter table card_switch enable row level security;
alter table card_posts enable row level security;
alter table card_lamps enable row level security;
alter table card_reports enable row level security;
alter table card_blocks enable row level security;

-- May this person (or nobody, without a sign-in) see this card? Not when it is set aside, when they reported it, or when one of the two does not want to see the other.
create function card_seen(p_card card_posts, p_person uuid) returns boolean
language sql stable set search_path = pg_catalog, public, pg_temp as $$
  select p_card.state in ('shown', 'kept')
    and not exists (select 1 from public.card_reports r where r.card = p_card.id and r.person = p_person)
    and not exists (select 1 from public.card_blocks b where (b.person = p_person and b.other = p_card.person) or (b.person = p_card.person and b.other = p_person));
$$;

-- The newest cards, or the ones after a card already seen. Works without a sign-in. "lost": that card was taken back meanwhile; the page asks again with the one before it.
create function cards_wall(p_after uuid default null) returns jsonb
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select case when not s.open then jsonb_build_object('open', false, 'cards', '[]'::jsonb, 'more', false)
    when p_after is not null and not exists (select 1 from public.card_posts a where a.id = p_after) then jsonb_build_object('open', true, 'cards', '[]'::jsonb, 'more', true, 'lost', true) else (
    with line as (
      select c.*, row_number() over (order by c.place_in_line desc) as n from public.card_posts c
        where public.card_seen(c, auth.uid()) and (p_after is null or c.place_in_line < (select a.place_in_line from public.card_posts a where a.id = p_after))
        order by c.place_in_line desc limit 13
    )
    select jsonb_build_object('open', true, 'more', count(*) > 12, 'cards', coalesce(jsonb_agg(jsonb_build_object(
      'id', l.id, 'activity', l.activity, 'sentence', l.sentence, 'name', p.name, 'month', to_char(l.month, 'YYYY-MM'),
      'mine', l.person is not distinct from auth.uid(), 'lit', exists (select 1 from public.card_lamps x where x.card = l.id and x.person = auth.uid())
    ) order by l.n) filter (where l.n <= 12), '[]'::jsonb)) from line l join public.account_people p on p.person = l.person
  ) end from public.card_switch s;
$$;

-- A person's own cards. How many lamps burn under one is told as none, one, a few, many: 0 to 3. Who lit them is never told.
create function cards_mine() returns jsonb
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select jsonb_build_object('open', (select open from public.card_switch), 'name', (select name from public.account_people where person = auth.uid()), 'unseen', exists (select 1 from public.card_blocks where person = auth.uid()),
    'cards', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'activity', c.activity, 'sentence', c.sentence, 'month', to_char(c.month, 'YYYY-MM'),
      'state', case c.state when 'kept' then 'shown' else c.state end,
      'lamps', (select case when count(*) < 2 then count(*) when count(*) < 6 then 2 else 3 end from public.card_lamps x where x.card = c.id)) order by c.place_in_line desc)
      from public.card_posts c where c.person = auth.uid()), '[]'::jsonb));
$$;

-- Hangs a card up. Only a scene that is in the person's own album, in that month, and only once they have a name.
create function cards_share(p_activity text, p_month text, p_sentence integer) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  first_day date := to_date(p_month || '-01', 'YYYY-MM-DD');
begin
  if not (select open from public.card_switch) then return '{"error": "resting"}'; end if;
  if not exists (select 1 from public.account_people where person = auth.uid() and name is not null) then return '{"error": "name"}'; end if;
  if first_day > current_date + 1 or not exists (select 1 from public.account_visits where person = auth.uid() and activity = p_activity and date_trunc('month', day)::date = first_day)
    then return '{"error": "visit"}'; end if;
  insert into public.card_posts (person, activity, sentence, month) values (auth.uid(), p_activity, p_sentence, first_day) on conflict (person, activity, month) do nothing;
  if not found then return '{"error": "already"}'; end if;
  if (select count(*) from public.card_posts where person = auth.uid()) > 200 then raise exception 'too many cards' using errcode = 'check_violation'; end if;
  return public.cards_mine();
end;
$$;

create function cards_back(p_card uuid) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  delete from public.card_posts where id = p_card and person = auth.uid();
  return public.cards_mine();
end;
$$;

-- What a reader can do: light a lamp, report a card, or stop seeing the person. True when it is so now.
create function cards_answer(p_card uuid, p_what text, p_why integer default null) returns boolean
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  c public.card_posts;
begin
  if not exists (select 1 from public.account_people where person = auth.uid()) then raise exception 'no account' using errcode = 'check_violation'; end if;
  select * into c from public.card_posts where id = p_card for update;
  if c.id is null or c.person = auth.uid() or not public.card_seen(c, auth.uid()) then return false; end if;
  if p_what = 'lamp' then
    insert into public.card_lamps values (c.id, auth.uid()) on conflict do nothing;
  elsif p_what = 'report' then
    insert into public.card_reports values (c.id, auth.uid(), p_why);
    delete from public.card_lamps where card = c.id and person = auth.uid();
    -- Three different people: the card comes down until somebody has looked. One that was looked at and kept stays.
    if c.state = 'shown' and (select count(*) from public.card_reports where card = c.id) >= 3 then update public.card_posts set state = 'waiting' where id = c.id; end if;
  elsif p_what = 'block' then
    insert into public.card_blocks values (auth.uid(), c.person) on conflict do nothing;
  else
    raise exception 'unknown' using errcode = 'check_violation';
  end if;
  return true;
end;
$$;

create function cards_see_all() returns jsonb
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  delete from public.card_blocks where person = auth.uid();
  return public.cards_mine();
end;
$$;

-- ---------------------------------------------------------------- for the owner, in the SQL editor of Supabase only
create function cards_switch(p_open boolean) returns boolean language sql set search_path = pg_catalog, public, pg_temp as $$ update public.card_switch set open = p_open returning open; $$;
create view cards_to_look_at with (security_invoker = true) as
  select c.id, c.activity, c.sentence, to_char(c.month, 'YYYY-MM') as month, c.state, count(*) as reports,
    count(*) filter (where r.why = 0) as hurts, count(*) filter (where r.why = 1) as misuse, count(*) filter (where r.why = 2) as something_else
  from card_posts c join card_reports r on r.card = c.id where c.state in ('shown', 'waiting') group by c.id order by (c.state = 'waiting') desc, count(*) desc;
create function card_decide(p_card uuid, p_keep boolean) returns text language sql set search_path = pg_catalog, public, pg_temp
  as $$ update public.card_posts set state = case when p_keep then 'kept' else 'removed' end where id = p_card returning state; $$;

revoke all on card_switch, card_posts, card_lamps, card_reports, card_blocks, cards_to_look_at from public, anon, authenticated;
revoke all on function card_seen(card_posts, uuid), cards_wall(uuid), cards_mine(), cards_share(text, text, integer), cards_back(uuid), cards_answer(uuid, text, integer), cards_see_all(),
  cards_switch(boolean), card_decide(uuid, boolean) from public, anon, authenticated;
grant execute on function cards_wall(uuid) to anon, authenticated;
grant execute on function cards_mine(), cards_share(text, text, integer), cards_back(uuid), cards_answer(uuid, text, integer), cards_see_all() to authenticated;
