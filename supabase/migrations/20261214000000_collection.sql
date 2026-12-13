-- 7. Your collection -----------------------------------------------------
-- Stickers someone has kept. Free ones can be kept directly; riddle ones are
-- only added by the unlock function after a correct answer.

create table public.collection (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  sticker_id uuid not null references public.stickers on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, sticker_id)
);

alter table public.collection enable row level security;

create policy "See your own collection"
  on public.collection for select
  using (user_id = auth.uid());

create policy "Keep free stickers"
  on public.collection for insert
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.stickers s where s.id = sticker_id and not s.locked)
  );

create policy "Remove from your collection"
  on public.collection for delete
  using (user_id = auth.uid());
