-- Checks migration 0007: psql "$PSQL_DATABASE_URL" -v ON_ERROR_STOP=1 -f database/tests/picture_cards.sql
-- Everything here happens in one transaction that is rolled back.
begin;
insert into auth.users (id, email, email_confirmed_at) select ('00000000-0000-4000-8000-0000000000' || n)::uuid, 'p' || n || '@example.test', now() from unnest(array['0a', '0b', '0c', '0d', '0e']) n;

-- 1. The tables and the owner's tools are out of reach; without a sign-in one can only look.
do $$
declare
  web_role text;
  thing text;
begin
  foreach web_role in array array['anon', 'authenticated'] loop
    foreach thing in array array['card_switch', 'card_posts', 'card_lamps', 'card_reports', 'card_blocks', 'cards_to_look_at'] loop
      assert not has_table_privilege(web_role, thing, 'select, insert, update, delete'), web_role || ' reaches ' || thing;
    end loop;
    foreach thing in array array['cards_switch(boolean)', 'card_decide(uuid, boolean)', 'card_seen(card_posts, uuid)'] loop
      assert not has_function_privilege(web_role, thing, 'execute'), web_role || ' may call ' || thing;
    end loop;
  end loop;
  foreach thing in array array['cards_mine()', 'cards_share(text, text, integer)', 'cards_back(uuid)', 'cards_answer(uuid, text, integer)', 'cards_see_all()'] loop
    assert not has_function_privilege('anon', thing, 'execute'), 'without a sign-in: ' || thing;
  end loop;
end;
$$;
create temp table seen (k text primary key, v uuid); grant all on seen to authenticated, anon;
create function pg_temp.be(n text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000' || n, true); $$;

-- 2. Ana hangs up what she finished, once.
set local role authenticated;
do $$
declare
  me jsonb;
  this_month text := to_char(current_date, 'YYYY-MM');
begin
  perform pg_temp.be('0a');
  assert cards_share('morning-lotus', this_month, 2) ->> 'error' = 'name', 'no account, no card';
  perform account_open('fr', '2026-12-28');
  assert cards_share('morning-lotus', this_month, 2) ->> 'error' = 'name', 'a card needs a name';
  perform account_name(0);
  assert cards_share('morning-lotus', this_month, 2) ->> 'error' = 'visit', 'only what is in the album';
  perform account_visits(jsonb_build_array(jsonb_build_object('place', 'lake', 'activity', 'morning-lotus', 'version', 1, 'date', current_date), jsonb_build_object('place', 'lake', 'activity', 'rude-words', 'version', 1, 'date', current_date),
    jsonb_build_object('place', 'quiet', 'activity', 'breath', 'version', 1, 'date', current_date + 70)), '[]');
  assert cards_share('morning-lotus', '2025-01', 2) ->> 'error' = 'visit', 'not in another month';
  assert cards_share('breath', to_char(current_date + 70, 'YYYY-MM'), 2) ->> 'error' = 'visit', 'nothing from the future';
  begin perform cards_share('rude-words', this_month, 2); raise exception 'a scene that is not ours'; exception when check_violation then null; end;
  begin perform cards_share('morning-lotus', this_month, 12); raise exception 'a sentence that is not ours'; exception when check_violation then null; end;
  me := cards_share('morning-lotus', this_month, 2);
  assert jsonb_array_length(me -> 'cards') = 1 and me #>> '{cards,0,state}' = 'shown' and me #>> '{cards,0,lamps}' = '0', 'one card hangs';
  assert cards_share('morning-lotus', this_month, 5) ->> 'error' = 'already', 'one card for a scene in a month';
  insert into seen values ('ana', (me #>> '{cards,0,id}')::uuid);
end;
$$;

-- 3. Everybody can see it, and learns no more than the card says.
reset role; set local role anon;
do $$
declare
  w jsonb;
begin
  perform set_config('request.jwt.claim.sub', '', true);
  w := cards_wall();
  assert (w ->> 'open')::boolean and not (w ->> 'more')::boolean and jsonb_array_length(w -> 'cards') = 1, 'one card on the wall';
  assert (select array_agg(k order by k) from jsonb_object_keys(w #> '{cards,0}') k) = array['activity', 'id', 'lit', 'mine', 'month', 'name', 'sentence'], 'no more than this';
  assert not (w #>> '{cards,0,mine}')::boolean and length(w #>> '{cards,0,month}') = 7, 'the month, not the day';
end;
$$;
reset role; set local role authenticated;

-- 4. Lamps: one for each reader, none for oneself, and only the author hears of them, roughly.
do $$
declare
  card uuid := (select v from seen where k = 'ana');
  n text;
begin
  perform pg_temp.be('0a'); assert not cards_answer(card, 'lamp'), 'not under one''s own card';
  begin perform pg_temp.be('0b'); perform cards_answer(card, 'lamp'); raise exception 'a lamp without an account'; exception when check_violation then null; end;
  foreach n in array array['0b', '0c', '0d', '0e'] loop perform pg_temp.be(n); perform account_open('en', '2026-12-28'); perform account_name(4); end loop;
  perform pg_temp.be('0b'); assert cards_answer(card, 'lamp') and cards_answer(card, 'lamp'), 'twice is one lamp';
  assert (cards_wall() #>> '{cards,0,lit}')::boolean, 'Ben sees his own lamp';
  perform pg_temp.be('0a'); assert cards_mine() #>> '{cards,0,lamps}' = '1', 'one lamp'; assert (cards_mine() -> 'name') is not null, 'and the name on the card';
  perform pg_temp.be('0c'); assert not (cards_wall() #>> '{cards,0,lit}')::boolean, 'Chu does not hear of it'; perform cards_answer(card, 'lamp');
  perform pg_temp.be('0d'); perform cards_answer(card, 'lamp');
  perform pg_temp.be('0a'); assert cards_mine() #>> '{cards,0,lamps}' = '2', 'a few, not three';
end;
$$;

-- 5. Not seeing somebody works in both directions, and can be undone.
do $$
declare
  card uuid := (select v from seen where k = 'ana');
begin
  perform pg_temp.be('0b'); perform account_visits(jsonb_build_array(jsonb_build_object('place', 'quiet', 'activity', 'wheel', 'version', 1, 'date', current_date)), '[]'); perform cards_share('wheel', to_char(current_date, 'YYYY-MM'), 0);
  assert jsonb_array_length(cards_wall() -> 'cards') = 2 and cards_wall() #>> '{cards,0,activity}' = 'wheel', 'the newest first';
  assert cards_answer(card, 'block'), 'Ben has had enough'; assert jsonb_array_length(cards_wall() -> 'cards') = 1 and not cards_answer(card, 'lamp'), 'Ben does not see Ana';
  perform pg_temp.be('0a'); assert jsonb_array_length(cards_wall() -> 'cards') = 1, 'nor Ana Ben'; assert not (cards_mine() ->> 'unseen')::boolean, 'and she is not told';
  perform pg_temp.be('0b'); assert (cards_mine() ->> 'unseen')::boolean, 'Ben can undo it'; assert not (cards_see_all() ->> 'unseen')::boolean, 'undone'; assert jsonb_array_length(cards_wall() -> 'cards') = 2, 'and again as before';
end;
$$;

-- 6. Reports: gone at once for the reader, gone for everybody after three, until somebody has looked.
do $$
declare
  card uuid := (select v from seen where k = 'ana');
begin
  perform pg_temp.be('0b'); begin perform cards_answer(card, 'report', 9); raise exception 'an unknown reason'; exception when check_violation then null; end;
  assert cards_answer(card, 'report', 0), 'reported'; assert jsonb_array_length(cards_wall() -> 'cards') = 1 and not cards_answer(card, 'report', 0), 'gone for Ben, counted once';
  perform pg_temp.be('0c'); assert jsonb_array_length(cards_wall() -> 'cards') = 2, 'still there for others'; perform cards_answer(card, 'report', 1);
  perform pg_temp.be('0d'); perform cards_answer(card, 'report', 0);
  perform pg_temp.be('0e'); assert jsonb_array_length(cards_wall() -> 'cards') = 1, 'after three it is set aside'; assert not cards_answer(card, 'lamp'), 'and cannot be answered';
  perform pg_temp.be('0a'); assert cards_mine() #>> '{cards,0,state}' = 'waiting', 'Ana is told';
end;
$$;
reset role;
do $$
declare
  ana uuid := (select v from seen where k = 'ana');
begin
  assert (select reports = 3 and hurts = 2 and misuse = 1 from cards_to_look_at where id = ana), 'the owner sees why';
  assert card_decide(ana, true) = 'kept', 'kept'; assert not exists (select 1 from cards_to_look_at where id = ana), 'looked at and kept';
end;
$$;
set local role authenticated;
do $$
begin
  perform pg_temp.be('0e'); assert jsonb_array_length(cards_wall() -> 'cards') = 2, 'it hangs again'; perform cards_answer((select v from seen where k = 'ana'), 'report', 2);
  assert jsonb_array_length(cards_wall() -> 'cards') = 1, 'gone for the one who reported it';
  perform pg_temp.be('0a'); assert cards_mine() #>> '{cards,0,state}' = 'shown', 'but not for everybody a second time';
end;
$$;

-- 7. The switch, taking back, and leaving for good.
reset role; select cards_switch(false); set local role authenticated;
do $$
declare
  this_month text := to_char(current_date, 'YYYY-MM');
begin
  perform pg_temp.be('0a'); assert not (cards_wall() ->> 'open')::boolean and jsonb_array_length(cards_wall() -> 'cards') = 0, 'the wall rests';
  assert cards_share('morning-lotus', this_month, 1) ->> 'error' = 'resting', 'nothing new';
  assert jsonb_array_length(cards_mine() -> 'cards') = 1, 'one''s own cards are still there';
  perform pg_temp.be('0b'); perform cards_back((select v from seen where k = 'ana'));
  perform pg_temp.be('0a'); assert jsonb_array_length(cards_mine() -> 'cards') = 1, 'nobody takes down another''s card';
  assert jsonb_array_length(cards_back((select v from seen where k = 'ana')) -> 'cards') = 0, 'taken back, even while the wall rests';
end;
$$;
reset role; select cards_switch(true); set local role authenticated;
do $$ begin perform pg_temp.be('0b'); perform account_delete(); perform pg_temp.be('0e'); assert jsonb_array_length(cards_wall() -> 'cards') = 0, 'the cards go with the account'; end; $$;
reset role;

-- 8. More than one length of line: twelve at a time, each card once, newest first.
do $$
declare
  w jsonb;
  after_ uuid;
  got uuid[] := '{}';
  pages integer := 0;
begin
  insert into card_posts (person, activity, sentence, month) select '00000000-0000-4000-8000-00000000000c', 'breath', 1, date '2020-01-01' + n * interval '1 month' from generate_series(0, 29) n;
  loop
    w := cards_wall(after_); pages := pages + 1; got := got || array(select (c ->> 'id')::uuid from jsonb_array_elements(w -> 'cards') c); after_ := got[array_length(got, 1)];
    exit when not (w ->> 'more')::boolean or pages > 9;
  end loop;
  assert pages = 3 and got = array(select id from card_posts order by place_in_line desc), 'thirty cards in three lengths';
  delete from card_posts where id = got[12]; w := cards_wall(got[12]); assert (w ->> 'lost')::boolean and (w ->> 'more')::boolean, 'the last card was taken back: that is not the end of the line';
  assert cards_wall(got[11]) -> 'cards' -> 0 ->> 'id' = got[13]::text, 'and the one before it leads on';
end;
$$;
rollback;
