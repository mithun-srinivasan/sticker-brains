# Architecture

The technical detail behind Sticker Brains. For a plain-language tour, read
[How it works](HOW-IT-WORKS.md) first.

- [Overview](#overview)
- [The sticker wall](#the-sticker-wall)
- [Puzzle Kadai](#puzzle-kadai)
- [Visitor count](#visitor-count)
- [Who can do what](#who-can-do-what)
- [What the browser remembers](#what-the-browser-remembers)
- [When something fails](#when-something-fails)
- [Publishing changes](#publishing-changes)
- [Known limits](#known-limits)

## Overview

![Two pages on Vercel talk to two separate Supabase projects](images/architecture.svg)

Vite builds two separate pages from one codebase:

| Page | Starts at | Talks to |
| --- | --- | --- |
| Sticker wall, `/` | `src/main.tsx` | The sticker wall's Supabase project, plus the visitor count |
| Puzzle Kadai, `/shebuilds/` | `src/campaign/main.tsx` | The campaign's Supabase project only |

The browser talks to Supabase directly, so the security rules live in the database, not in the page.

| Part | Where it's set up | Where the page connects |
| --- | --- | --- |
| Sticker wall database | `supabase/migrations/` | `src/lib/supabase.ts`, using the values in `.env` |
| Riddle checker | `supabase/functions/unlock/` | `unlock()` in `src/lib/api.ts` |
| Leaderboard and visitor count | `campaign-db/supabase/migrations/` | `src/campaign/leaderboard.ts`, where the address is written in the code |

## The sticker wall

### Data

```mermaid
erDiagram
    USERS ||--o{ STICKERS : posts
    STICKERS ||--o| STICKER_SECRETS : "locked by"
    USERS ||--o{ COLLECTION : keeps
    STICKERS ||--o{ COLLECTION : "kept in"
    USERS ||--o{ REPORTS : sends
    STICKERS ||--o{ REPORTS : receives

    STICKERS {
        uuid id PK
        uuid user_id FK
        text author_name
        text title
        text[] tags
        text image_path "sticker, or blurred preview"
        boolean locked
        text riddle
        text hint
        text[] options "multiple choice"
        integer downloads
        boolean hidden
        timestamptz created_at
    }
    STICKER_SECRETS {
        uuid sticker_id PK, FK
        text answer
        text[] accept "other right answers"
        text locked_path "the real image"
    }
    COLLECTION {
        uuid user_id PK, FK
        uuid sticker_id PK, FK
        timestamptz created_at
    }
    REPORTS {
        uuid sticker_id PK, FK
        uuid user_id PK, FK
        text reason
        timestamptz created_at
    }
```

`USERS` is Supabase's own `auth.users` table. Deleting a sticker also deletes its secret, its reports and
its place in people's collections.

Images live in two storage buckets. Each file goes in a folder named after the person who uploaded it, and
can be up to 1 MB.

| Bucket | Holds | Public |
| --- | --- | --- |
| `stickers` | Free stickers and blurred previews | Yes |
| `locked` | The real images of riddle stickers | No |

### Posting

```mermaid
flowchart TD
    A[Choose a PNG, JPG or WebP up to 10 MB] --> B[Browser shrinks it to 512 px and saves it as WebP]
    B --> C{Riddle?}
    C -->|No| D[Upload the sticker to the public bucket]
    C -->|Yes| E[Upload the real image to the private bucket<br/>and a blurred copy to the public one]
    D --> F[Call post_sticker]
    E --> F
    F --> G{Checks pass?}
    G -->|Yes| H[Sticker is saved. Any answer goes to sticker_secrets]
    G -->|No| I[Browser removes the uploaded files and shows the error]
```

There's no rule that lets anyone insert into `stickers` directly. `post_sticker` is the only way in, so
nobody can fake an author name or a download count while posting. It checks that:

- you're signed in
- the files are in your own folder
- a riddle has both an answer and a locked image
- you've posted fewer than 20 stickers in the last hour

### Unlocking a riddle

![A guess goes to the unlock function, which returns a one-hour link only if it's right](images/riddle-unlock.svg)

The page sends `{ id, guess }` to the `unlock` function. The possible replies are:

| Reply | Meaning |
| --- | --- |
| `{ correct: true, url, kept }` | Right. `url` works for one hour, and `kept` says whether it was saved to an account |
| `{ correct: false }` | Wrong answer, or no guess for a sticker you haven't kept |
| `400` | The request was badly formed, or the guess was over 200 characters |
| `404` | The sticker is free, hidden or doesn't exist |
| `500` | The answer was right, but the image link couldn't be made |

Leaving out `guess` means "I've already kept this one". The function then checks your collection instead.

Before comparing, both answers are cleaned up: capitals, spaces, punctuation and Latin accents are ignored.
Tamil and Malayalam vowel signs are kept, because they change the word. The rules are in
`supabase/functions/unlock/answers.ts`, with tests beside them.

### Keeping solved riddles when you sign in

```mermaid
sequenceDiagram
    participant B as Browser
    participant U as unlock function
    participant D as Database
    Note over B: Signed out: answers you got right<br/>are remembered in this browser
    B->>D: You sign in. Load your collection
    D-->>B: Stickers you've kept
    loop Each solved riddle not in your collection
        B->>U: Sticker id and remembered answer
        U->>D: Check it and add it to your collection
    end
    B->>D: Load your collection again
```

### Reporting

Each person can report a sticker once. When a third report arrives, a database trigger sets `hidden` to
`true`. The sticker leaves the wall and can't be unlocked, though its owner can still see it.
[How to review hidden stickers](HOW-IT-WORKS.md#keeping-it-clean).

## Puzzle Kadai

### Data

```mermaid
erDiagram
    GAMES {
        text id PK
        timestamptz opens_at
    }
    PLAYERS {
        uuid id PK "private, works like a password"
        text nickname UK "2 to 20 characters"
        text[] wins "game ids"
        integer win_count "worked out from wins"
        timestamptz last_win_at "breaks ties"
        boolean hidden
        timestamptz created_at
    }
    VISITORS {
        boolean only_row PK "always true"
        bigint total
    }
```

These tables aren't linked by foreign keys. `save_wins` checks each win against `games` instead.

The page can't read or write any of them directly. It can only call these functions:

| Function | What it does |
| --- | --- |
| `save_wins(player, nickname, wins)` | Joins, renames or adds wins. Returns every win saved so far |
| `get_player(player)` | Opens your nickname and wins from your private link |
| `leaderboard(player)` | Returns the top 20, plus you if you're lower. Never sends private ids |
| `leave(player)` | Deletes you from the leaderboard |
| `visit(new)` | Returns the visitor total, counting you first if `new` is true |

### From a win to the leaderboard

```mermaid
sequenceDiagram
    actor P as Player
    participant B as Browser
    participant D as Campaign database
    P->>B: Solves a puzzle
    B->>B: Save the win in this browser
    opt Joined the leaderboard
        B->>D: save_wins with every win so far
        Note over D: Drops games that aren't open yet.<br/>Adds new wins, never removes any
        D-->>B: All saved wins
    end
    B->>D: leaderboard
    D-->>B: Top 20, plus you
```

- **Ranking:** most wins first. On a tie, whoever got there first is ahead.
- **Two devices:** wins are merged, so a phone and a laptop can't overwrite each other.
- **Dates:** wins count until the end of 1 January 2027, Chennai time. The games stay playable after that.
- **Joining:** up to 1,000 new players an hour, across everyone.

Game opening times are written in two places, `src/campaign/data.ts` and the `games` table. **Change both
together**, or the database will ignore wins the page allows.

## Visitor count

```mermaid
flowchart LR
    A[Page opens] --> B{Been here before<br/>in this browser?}
    B -->|No| C["visit(true): add one"]
    B -->|Yes| D["visit(false): just read"]
    C --> E[Show the total]
    D --> E
    C -.->|failed| F[Hide the number and<br/>try again next visit]
    D -.->|failed| F
```

Both pages share one total. Only that number is stored, and nothing about who visited. Running the site
with `npm run dev` never adds to it, but `npm run preview` does, because it serves the real build.

## Who can do what

| On the sticker wall | Visitor | Signed in | `unlock` function |
| --- | :---: | :---: | :---: |
| See visible stickers and download free ones | Yes | Yes | Yes |
| Post stickers | No | Own folder only | No |
| Delete stickers | No | Own only | No |
| Keep a free sticker | No | Yes | No |
| Keep a riddle sticker | No | Only by solving it | Yes, after checking |
| See a collection | No | Own only | Yes |
| Report a sticker | No | Once each | No |
| Read riddle answers | No | No | Yes |
| Open private images | No | Own files, or with a one-hour link | Makes the links |

This table shows what each one does in practice. The function's key could technically do anything, which is
why it must stay on the server.

**Keys**

| Key | Safe in the browser? | Why |
| --- | --- | --- |
| Supabase anon or publishable key | Yes | The database rules decide what it can do |
| Supabase service role key | **Never** | It skips every rule. Only `unlock` and the seed script use it |
| Database passwords | **Never** | They give full access to the database |

`.env` files are ignored by git. Anything starting with `VITE_` is built into the public page, so never put
a secret in one.

## What the browser remembers

| `localStorage` key | Holds |
| --- | --- |
| `sticker-brains:solved` | Riddles you've solved, with your answers |
| `sticker-brains:moolai-mela` | Puzzle Kadai games you've won |
| `sticker-brains:moolai-player` | Your leaderboard nickname and private id |
| `sticker-brains:visited` | That this browser has been counted |

"Moolai Mela" was the campaign's first name. **Don't rename these keys**: players would lose their saved
progress. Supabase also stores your sign-in session here.

## When something fails

| Problem | What people see |
| --- | --- |
| The leaderboard can't be reached | A "Try again" link. The games still work and wins stay in the browser |
| The visitor count can't load | No number. Everything else works |
| Browser storage is blocked | The games work, but progress is lost on reload |
| Posting fails halfway | An error. The browser tries to remove the files it had uploaded |
| `.env` isn't filled in | A setup message instead of the wall |

## Publishing changes

```mermaid
flowchart LR
    A[Change the code] --> B[npm test<br/>npm run build]
    B --> C{Database change?}
    C -->|Yes| D[Add a new migration<br/>and push it first]
    C -->|No| E[Push to main]
    D --> E
    E --> F[Vercel builds and<br/>publishes the site]
```

Push database changes first, so the new page never calls something that doesn't exist yet. Never edit a
migration that has already run. Add a new one.

There are **two databases**, so check which one you're about to change. From the repo's main folder:

```bash
# Sticker wall (the project linked with "supabase link")
npx supabase db push --remote --dry-run

# Puzzle Kadai (always name the project)
npx supabase db push --workdir <full-path-to-repo>/campaign-db --remote=<campaign-project-ref> --dry-run
```

Read the `Target:` line, and run the same command without `--dry-run` once it's right.

> [!WARNING]
> Without `--workdir`, the tool can pick the sticker wall's project even when you run it inside `campaign-db`.

Supabase refuses an `UPDATE` without a `WHERE` when it's called through the API, even inside a function. A
plain Postgres test won't catch that, so call new functions once through the API after pushing.

## Known limits

- **Puzzle Kadai wins aren't proof.** The games run in the browser, so someone could send wins they didn't earn.
- **Riddle guesses aren't limited.** Someone patient could keep guessing, and multiple choice is easy to brute-force.
- **Download and visitor counts can be pushed up.** Treat them as fun numbers.
- **Only the answer checker has automated tests.** Check the pages by hand before publishing.
