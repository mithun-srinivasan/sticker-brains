# How Sticker Brains works

A short tour you can use to explain the site to anyone.

## The pieces

```
  Browser (React app on Vercel)
     │
     ├── reads stickers ─────────────► Supabase database  (list of stickers)
     ├── shows images ───────────────► Supabase storage   (the image files)
     ├── signs in ───────────────────► Supabase auth      (Google login)
     └── checks a riddle answer ─────► Supabase function  "unlock"
```

There are only two services. **Vercel** hosts the web page. **Supabase** does
everything else: the database, the image storage, the Google login and one
small server function.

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

So nobody can peek at the answer or the real image by poking around in the
browser. Answers ignore capitals, spaces and punctuation, and the poster can
add other accepted spellings.

Your browser remembers riddles you've solved, so you don't have to solve
them again.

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
| Database tables and rules | `supabase/migrations/…_init.sql` |
| Riddle checker | `supabase/functions/unlock/index.ts` |
| Talking to Supabase | `src/lib/api.ts` |
| Image resizing | `src/lib/images.ts` |
| Gallery, sticker page, post form | `src/components/` |
| Colours and layout | `src/styles.css` |
