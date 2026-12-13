-- Sticker Brains database.
-- Plain-language tour of this file is in docs/HOW-IT-WORKS.md.

-- 1. Stickers everyone can see -------------------------------------------

create table public.stickers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  author_name text not null default 'Someone',
  title       text not null check (char_length(title) between 1 and 60),
  tags        text[] not null default '{}',
  -- Free sticker: the sticker itself. Locked sticker: a blurred preview.
  image_path  text not null,
  locked      boolean not null default false,
  riddle      text check (char_length(riddle) <= 300),
  hint        text check (char_length(hint) <= 200),
  options     text[],
  downloads   integer not null default 0,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  check (locked = (riddle is not null))
);

create index stickers_created_idx on public.stickers (created_at desc);
create index stickers_downloads_idx on public.stickers (downloads desc);

alter table public.stickers enable row level security;

create policy "Anyone can see visible stickers; owners see their own"
  on public.stickers for select
  using (not hidden or user_id = auth.uid());

create policy "Owners can delete their stickers"
  on public.stickers for delete
  using (user_id = auth.uid());

-- No insert/update policies: posting goes through post_sticker() below,
-- so nobody can fake an author name or a download count.

-- 2. Riddle answers nobody can read --------------------------------------

create table public.sticker_secrets (
  sticker_id  uuid primary key references public.stickers on delete cascade,
  answer      text not null,
  accept      text[] not null default '{}',
  locked_path text not null -- the real image, in the private "locked" bucket
);

-- Row level security on, and no policies at all = no access from the app.
-- Only the unlock function (which uses the service key) reads this table.
alter table public.sticker_secrets enable row level security;

-- 3. Reports: three reports hide a sticker until you review it ------------

create table public.reports (
  sticker_id uuid not null references public.stickers on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  reason     text check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  primary key (sticker_id, user_id)
);

alter table public.reports enable row level security;

create policy "Signed-in people can report"
  on public.reports for insert
  with check (user_id = auth.uid());

create function public.hide_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where sticker_id = new.sticker_id) >= 3 then
    update public.stickers set hidden = true where id = new.sticker_id;
  end if;
  return new;
end $$;

create trigger hide_after_three_reports
  after insert on public.reports
  for each row execute function public.hide_reported();

-- 4. Posting a sticker ---------------------------------------------------

create function public.post_sticker(
  p_title       text,
  p_tags        text[],
  p_image_path  text,
  p_riddle      text default null,
  p_hint        text default null,
  p_options     text[] default null,
  p_answer      text default null,
  p_accept      text[] default '{}',
  p_locked_path text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid  uuid := auth.uid();
  name text;
  new_id uuid;
begin
  if uid is null then
    raise exception 'Sign in to post a sticker';
  end if;
  -- People may only point at files in their own folder.
  if split_part(p_image_path, '/', 1) <> uid::text
     or (p_locked_path is not null and split_part(p_locked_path, '/', 1) <> uid::text) then
    raise exception 'Image must be uploaded to your own folder';
  end if;
  if (p_riddle is null) <> (p_answer is null) or (p_riddle is null) <> (p_locked_path is null) then
    raise exception 'A riddle needs an answer and a locked image';
  end if;
  if (select count(*) from public.stickers
      where user_id = uid and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'You can post up to 20 stickers an hour';
  end if;

  select coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', split_part(email, '@', 1))
    into name from auth.users where id = uid;

  insert into public.stickers (user_id, author_name, title, tags, image_path, locked, riddle, hint, options)
  values (uid, coalesce(name, 'Someone'), trim(p_title),
          (select coalesce(array_agg(distinct lower(trim(t))), '{}') from unnest(p_tags) t where trim(t) <> ''),
          p_image_path, p_riddle is not null, p_riddle, p_hint, p_options)
  returning id into new_id;

  if p_riddle is not null then
    insert into public.sticker_secrets (sticker_id, answer, accept, locked_path)
    values (new_id, p_answer, coalesce(p_accept, '{}'), p_locked_path);
  end if;

  return new_id;
end $$;

revoke execute on function public.post_sticker from public, anon;
grant execute on function public.post_sticker to authenticated;

-- 5. Download counter ----------------------------------------------------

create function public.count_download(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.stickers set downloads = downloads + 1 where id = p_id;
$$;

grant execute on function public.count_download to anon, authenticated;

-- 6. Image storage -------------------------------------------------------
-- "stickers": public. Free stickers and blurred previews.
-- "locked":   private. Real images of riddle stickers.
-- Files live in a folder named after the uploader's user id.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('stickers', 'stickers', true,  1048576, array['image/webp', 'image/png', 'image/jpeg', 'image/gif']),
  ('locked',   'locked',   false, 1048576, array['image/webp', 'image/png', 'image/jpeg', 'image/gif']);

create policy "Upload into your own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('stickers', 'locked')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Delete files in your own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('stickers', 'locked')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Supabase needs read access to delete a file, so owners can read their own folder.
create policy "Read files in your own folder"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('stickers', 'locked')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
