# Sticker Brains

Post your stickers. Download everyone else's. Some are locked behind a riddle.

- Browse and download without an account
- Sign in with Google to post stickers
- Lock a sticker behind a riddle: people see a blurred preview until they solve it
- Solve it and it's yours: solved stickers go to your **Kept** collection, on every device
- Keep free stickers too, and download anything you've kept at any time
- Search by name or tag, sort by newest or most downloaded
- Three reports hide a sticker until it's reviewed

## Puzzle Kadai (until 1 January 2027)

A puzzle campaign for the SheBuilds Tamil Nadu community, at `/shebuilds/`: nine puzzles and three
riddles, each with its own sticker. How it works, and how to change it, is in
[docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md#puzzle-kadai-the-campaign-page).

## Get started

```bash
cp .env.example .env    # add your Supabase URL and anon key
npm install
npm run dev
```

- **[docs/SETUP.md](docs/SETUP.md)**: putting it online, step by step
- **[docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md)**: how it works, in plain language

## Design

The look is a kolam doorstep: a dark wet-earth background, a rice-flour dot grid, and turmeric yellow
for actions. A riddle sticker sits inside an open kolam loop, and solving it draws the loop shut.
Product notes for designers and design tools are in [PRODUCT.md](PRODUCT.md).

## Stack

React, TypeScript and Vite on Vercel. Supabase for the database, storage, Google login and
the riddle checker.

## License

MIT
