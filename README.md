# Sticker Brains

Post your stickers. Download everyone else's. Some are locked behind a riddle.

- Browse and download without an account
- Sign in with Google to post stickers
- Lock a sticker behind a riddle: people see a blurred preview until they solve it
- Search by name or tag, sort by newest or most downloaded
- Three reports hide a sticker until it's reviewed

## Get started

```bash
cp .env.example .env    # add your Supabase URL and anon key
npm install
npm run dev
```

- **[docs/SETUP.md](docs/SETUP.md)**: putting it online, step by step
- **[docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md)**: how it works, in plain language

## Stack

React, TypeScript and Vite on Vercel. Supabase for the database, storage, Google login and
the riddle checker.

## License

MIT
