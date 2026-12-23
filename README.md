<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-on-dark.svg">
    <img src="public/brand/logo-on-light.svg" width="417" alt="Sticker Brains">
  </picture>
</h1>

**Stickers you earn. Solve the riddle, keep the sticker.**

[Open the site](https://sticker-brains.vercel.app) · [How it works](docs/HOW-IT-WORKS.md) · [Architecture](docs/ARCHITECTURE.md) · [Set up your own](docs/SETUP.md)

</div>

[![The Sticker Brains wall, with search, filters and the line "Stickers you earn. Solve the riddle, keep the sticker."](docs/images/sticker-wall.png)](https://sticker-brains.vercel.app)

Sticker Brains is a shared sticker wall. Post your own stickers, download everyone else's, and unlock the
ones hidden behind a riddle.

## What you can do

- Browse, search and download without an account
- Sign in with Google to post stickers
- Lock a sticker behind a riddle: people see a blurred preview until they solve it
- Find everything you've solved or saved under **Kept**, on every device
- Report a sticker: three reports hide it until it's reviewed

<!-- Puzzle Kadai is a timed event. After 1 January 2027, delete from here... -->
## On now: Puzzle Kadai

**20 December 2026 to 1 January 2027, 11:59 PM (Chennai time)**

<a href="https://sticker-brains.vercel.app/shebuilds/"><img src="docs/images/puzzle-kadai.png" width="420" alt="Puzzle Kadai: a fun year-end activity, with its start and end dates and three of the stickers"></a>

A fun year-end activity for the SheBuilds Tamil Nadu community. Play nine puzzles and three riddles, win a
sticker for each, and join the leaderboard with just a nickname. New puzzles open daily until 31 December.

**[Play before it ends](https://sticker-brains.vercel.app/shebuilds/)**
<!-- ...to here. -->

## How it fits together

![Two pages on Vercel talk to two separate Supabase projects. The sticker wall uses Auth, Database, Storage and the unlock function. Puzzle Kadai uses five database functions in front of closed tables.](docs/images/architecture.svg)

There's no server to look after. Vercel hosts two web pages, and Supabase does the rest. The campaign has
its own Supabase project, so its database is separate from the sticker wall's. The visitor count at the
bottom of both pages lives there too.

## How a riddle stays secret

![The browser sends a guess to the unlock function. The function compares it with the secret answer on the server. A wrong guess gets "correct: false". A right one gets a link to the real sticker that works for one hour.](docs/images/riddle-unlock.svg)

The browser is never told the answer. Until you solve the riddle, all it has is a small blurred
copy of the image. The real one sits in private storage.

Puzzle Kadai is different: its games run in the browser, so their answers can be found in the page's code.
That's fine for a fun leaderboard, but don't base real prizes on it.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer, and a free [Supabase](https://supabase.com) project
for the sticker wall. [docs/SETUP.md](docs/SETUP.md) walks you through creating one.

```bash
git clone https://github.com/mithun-srinivasan/sticker-brains.git
cd sticker-brains
npm install
cp .env.example .env    # add your Supabase URL and anon key
npm run dev
```

Then open `http://localhost:5173` for the wall, or `http://localhost:5173/shebuilds/` for Puzzle Kadai.

> [!IMPORTANT]
> The Puzzle Kadai page always uses the **live** leaderboard, even on your computer. Don't join it with test
> names. If you're making your own copy, [set up your own leaderboard](docs/SETUP.md#6-set-up-your-own-leaderboard-optional) first.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site on your computer and reloads as you edit |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Serves that build, to check it before publishing |
| `npm test` | Tests the riddle answer checker |
| `npm run seed` | Adds the starter stickers ([needs a secret key](docs/SETUP.md#4-add-the-starter-stickers-optional)) |

## Find your way around

```text
index.html               the sticker wall page
shebuilds/index.html     the Puzzle Kadai page
src/
  App.tsx                the sticker wall
  components/            gallery, sticker window, post form, star button and visitor count
  lib/                   talking to Supabase, sign-in, image resizing
  campaign/              Puzzle Kadai: games, dates, leaderboard
supabase/                sticker wall database, and the unlock function
campaign-db/             leaderboard and visitor count database
public/brand/            logo files
scripts/                 starter stickers and campaign artwork
docs/                    the guides below
```

## Read more

| Guide | Read it to |
| --- | --- |
| [How it works](docs/HOW-IT-WORKS.md) | Understand or explain the site in plain language |
| [Architecture](docs/ARCHITECTURE.md) | See the data, the security rules and each flow in detail |
| [Setup](docs/SETUP.md) | Put your own copy online |
| [Design](DESIGN.md) | Match the colours, type and kolam look, and use the logo |
| [Product](PRODUCT.md) | Know who it's for and what it should feel like |

## Built with

React 18, TypeScript and Vite, hosted on Vercel. Supabase provides the Postgres database, file storage,
Google sign-in and the riddle checker.

If you enjoyed it, [star the repo](https://github.com/mithun-srinivasan/sticker-brains). It helps other
people find it.

## License

[MIT](LICENSE)
