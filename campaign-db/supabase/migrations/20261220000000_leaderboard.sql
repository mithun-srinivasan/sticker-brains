-- Puzzle Kadai leaderboard. This is its own Supabase project, separate from the sticker wall.
-- Nobody can read or write these tables directly; the page only uses the functions below.

-- The games that count, and when each one opens (Chennai time).
-- Keep this in step with src/campaign/data.ts.
create table public.games (
  id       text primary key,
  opens_at timestamptz not null
);
insert into public.games (id, opens_at) values
  ('semicolon', '2026-12-20 00:00+05:30'),
  ('coffee',    '2026-12-20 00:00+05:30'),
  ('kolam',     '2026-12-20 00:00+05:30'),
  ('laptop',    '2026-12-23 00:00+05:30'),
  ('idli',      '2026-12-24 00:00+05:30'),
  ('current',   '2026-12-25 00:00+05:30'),
  ('bug',       '2026-12-26 00:00+05:30'),
  ('sun',       '2026-12-27 00:00+05:30'),
  ('dosa',      '2026-12-28 00:00+05:30'),
  ('pool',      '2026-12-29 00:00+05:30'),
  ('auto',      '2026-12-30 00:00+05:30'),
  ('cooker',    '2026-12-31 00:00+05:30');

create table public.players (
  id          uuid primary key, -- made by the player's browser and kept private: it works like a password
  nickname    text not null check (char_length(nickname) between 2 and 20),
  wins        text[] not null default '{}',
  win_count   integer generated always as (cardinality(wins)) stored,
  last_win_at timestamptz not null default now(),
  hidden      boolean not null default false, -- tick this in the dashboard to take a rude name off the board
  created_at  timestamptz not null default now()
);
create unique index players_nickname_idx on public.players (lower(nickname));
create index players_created_idx on public.players (created_at);

alter table public.games enable row level security;
alter table public.players enable row level security;
revoke all on public.games, public.players from anon, authenticated;

-- Join, rename, or add wins. Wins are only ever added, and only for games that are open.
create function public.save_wins(p_player uuid, p_nickname text, p_wins text[]) returns text[]
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_nickname, '')), '\s+', ' ', 'g');
  v_wins text[];
begin
  if p_player is null or cardinality(p_wins) > 50 then
    raise exception 'Something looks wrong. Reload the page and try again.';
  end if;
  -- No links, code or invisible text-direction characters in names.
  if char_length(v_name) not between 2 and 20 or v_name ~ '[[:cntrl:]<>/\\@:.]' or v_name ~ U&'[\200B\200E\200F\202A-\202E\2066-\2069]' then
    raise exception 'Use a nickname of 2 to 20 letters or numbers.';
  end if;

  select coalesce(array_agg(g.id), '{}') into v_wins
  from public.games g
  where g.id = any(p_wins) and g.opens_at <= now() and now() < '2027-01-02 00:00+05:30';

  if not exists (select 1 from public.players where id = p_player)
     and (select count(*) from public.players where created_at > now() - interval '1 hour') >= 1000 then
    raise exception 'Lots of people are joining right now. Try again in a while.';
  end if;

  insert into public.players as p (id, nickname, wins) values (p_player, v_name, v_wins)
  on conflict (id) do update set
    nickname = excluded.nickname,
    wins = (select coalesce(array_agg(distinct w), '{}') from unnest(p.wins || excluded.wins) w),
    last_win_at = case when excluded.wins <@ p.wins then p.last_win_at else now() end
  returning p.wins into v_wins;
  return v_wins;
exception when unique_violation then
  raise exception 'That nickname is taken. Try another one.';
end $$;

-- For opening your wins on another phone with your private link.
create function public.get_player(p_player uuid) returns table (nickname text, wins text[])
language sql stable security definer set search_path = '' as $$
  select p.nickname, p.wins from public.players p where p.id = p_player;
$$;

-- The top 20, plus you if you're further down. Private ids are never sent.
create function public.leaderboard(p_player uuid default null)
returns table (place bigint, nickname text, wins integer, is_me boolean)
language sql stable security definer set search_path = '' as $$
  with ranked as (
    select row_number() over (order by p.win_count desc, p.last_win_at, p.created_at) as place,
           p.nickname, p.win_count, p.id is not distinct from p_player as is_me
    from public.players p
    where not p.hidden and p.win_count > 0
  )
  select r.place, r.nickname, r.win_count, r.is_me from ranked r where r.place <= 20 or r.is_me order by r.place;
$$;

create function public.leave(p_player uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.players where id = p_player;
$$;

revoke execute on function public.save_wins, public.get_player, public.leaderboard, public.leave from public, authenticated;
grant execute on function public.save_wins, public.get_player, public.leaderboard, public.leave to anon;
