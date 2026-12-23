# How Sticker Brains works

A short tour you can use to explain the site to anyone.

## The pieces

![Two pages on Vercel talk to two separate Supabase projects](images/architecture.svg)

There are only two services. **Vercel** hosts the web pages. **Supabase** does
everything else: the database, the image storage, the Google login and one
small server function. Puzzle Kadai has its own Supabase project, so its
database is separate from the sticker wall's.

For the technical detail, see [Architecture](ARCHITECTURE.md).

## Browsing and downloading

Anyone can browse and download without an account. The page asks the
database for the newest (or most downloaded) stickers, 40 at a time, and
shows the images straight from storage. Pressing Download saves the file and
adds one to the sticker's download count.

## Posting

You need to sign in with Google to post. That way each sticker shows who
posted it, and only that person can delete it.

When you post, your browser shrinks the image to 512 pixels (the size
WhatsApp and Telegram use) and turns it into a WebP file. Then it uploads the
file into a folder named after your account. The storage rules only let you
put files in your own folder.

## Riddle-locked stickers

When you lock a sticker behind a riddle, two files are uploaded:

| File | Where | Who can see it |
| --- | --- | --- |
| A small, blurred preview | public storage | everyone |
| The real sticker | private storage | nobody, directly |

The answer goes into a table the website cannot read at all. When someone
guesses, the page sends the guess to the `unlock` function. That function
runs on Supabase's servers with full access, compares the guess and:

- if it's wrong, says "no";
- if it's right, sends back a private link to the real sticker that stops
  working after one hour.

![A guess goes to the unlock function, which returns a one-hour link only if it's right](images/riddle-unlock.svg)

So nobody can peek at the answer or the real image by poking around in the
browser. Answers ignore capitals, spaces and punctuation, and the poster can
add other accepted spellings.

## Keeping stickers (your Kept collection)

When you're signed in and solve a riddle, the `unlock` function also saves
the sticker to a `collection` table under your account. Free stickers have a
**Keep** button that does the same. The **Kept** tab shows them all, on any
device.

Later, to download a kept riddle sticker, the page asks `unlock` again with
no answer. The function checks that the sticker is in your collection and
sends a fresh one-hour link. Nobody can add a riddle sticker to their
collection without solving it: the database only lets people keep free
stickers themselves, and only the function can keep riddle ones.

Signed out, your browser remembers riddles you've solved. When you sign in,
those are moved into your account.

## Puzzle Kadai (the campaign page)

`/shebuilds/` is a separate page with twelve games. The games run in the browser, and wins are saved
there too.

The leaderboard is optional and has **its own Supabase project** (`puzzle kadai`), separate from the
sticker wall. Joining takes a nickname, with no login. The browser makes a private ID that works like
a password, and the "private link" carries it to another phone.

- The tables are closed to the public. The page can only use five functions: save wins, open your
  wins, show the top 20, leave, and count a visit.
- The database ignores games that haven't opened yet, and stops counting wins when the campaign ends.
- **To remove a rude nickname:** open the `puzzle kadai` project in Supabase, go to **Table Editor >
  players** and set `hidden` to `true`.
- The database setup is in `campaign-db/supabase/migrations/`.

- Three games are open from the start. One more opens each midnight (Chennai time) from 23 to
  31 December. The campaign ends at the end of 1 January 2027.
- After that, the link on the home page disappears and every game stays open to play for fun.
- The answers are in the page's code, so a determined person can find them. That's fine for fun
  stickers and a fun leaderboard. Don't give out real prizes based on it.
- To preview another day, run `npm run dev` and open `/shebuilds/?now=2026-12-31`. This only works
  while developing.

The words and dates are in `src/campaign/data.ts`, the games in `src/campaign/puzzles.tsx`, and the
sticker drawings in `scripts/campaign-stickers.mjs`.

## The visitor number

Both pages show one visitor total at the bottom. Each browser is counted once, so the same person on a
phone and a laptop counts as two. Only the total is stored, in the `visitors` table of the
`puzzle kadai` project, and nothing about who visited. It's a fun number, not proper analytics: someone
determined could push it up. If it can't load, it stays hidden and the rest of the page works as usual.

## Keeping it clean

- Anyone signed in can report a sticker. **Three reports hide it
  automatically** until you look at it.
- Each person can post up to 20 stickers an hour.
- To review hidden stickers, open the Supabase dashboard, go to **Table
  Editor**, open `stickers` and filter by `hidden = true`. Set it back to
  `false` to restore a sticker, or delete the row to remove it.

## Where things live in the code

| What | File |
| --- | --- |
| Database tables and rules | `supabase/migrations/` (`…_init.sql`, `…_collection.sql`) |
| Riddle checker | `supabase/functions/unlock/index.ts` |
| Talking to Supabase | `src/lib/api.ts` |
| Image resizing | `src/lib/images.ts` |
| Gallery, sticker page, post form | `src/components/` |
| Star button and visitor number | `src/components/Community.tsx` |
| Puzzle Kadai page, games and dates | `src/campaign/` |
| Leaderboard and visitor database | `campaign-db/supabase/migrations/` |
| Kolam loop, logo and icons | `src/components/Kolam.tsx` |
| Colours and layout | `src/styles.css` |
