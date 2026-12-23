-- The visitor number at the bottom of both pages. Separate from the leaderboard: nothing here touches players or games.
-- It's one running total, with nothing stored about who visited.
create table public.visitors (
  only_row boolean primary key default true check (only_row),
  total    bigint not null default 0
);
insert into public.visitors default values;

alter table public.visitors enable row level security;
revoke all on public.visitors from anon, authenticated;

-- Returns the total. The page sends true once per browser, to count a new visitor first.
create function public.visit(p_new boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_total bigint;
begin
  if p_new then
    update public.visitors set total = total + 1 returning total into v_total;
  else
    select total into v_total from public.visitors;
  end if;
  return v_total;
end $$;

revoke execute on function public.visit from public, authenticated;
grant execute on function public.visit to anon;
