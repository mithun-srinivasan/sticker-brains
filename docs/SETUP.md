# Putting Sticker Brains online

About 20 minutes. Everything here is on free plans, and nothing needs Docker: the database runs
on Supabase's servers, not on your computer. (Skip `supabase start`, which is the Docker-only local mode.)

## 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project.
2. Install the CLI tools and link this folder to the project:

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>   # the ref is in the project URL
   ```

3. Create the tables, rules and storage buckets:

   ```bash
   npx supabase db push --remote   # --remote = your cloud project, not a Docker copy
   ```

4. Deploy the riddle checker:

   ```bash
   npx supabase functions deploy unlock --use-api   # builds on Supabase's servers, no Docker needed
   ```

## 2. Turn on Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an
   **OAuth client ID** of type *Web application*.
2. Under **Authorized redirect URIs**, add
   `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. In Supabase, open **Authentication > Sign In / Providers > Google**, turn it on, and paste
   the client ID and secret.
4. In **Authentication > URL Configuration**, set **Site URL** to your live address
   (for example `https://sticker-brains.vercel.app`) and add `http://localhost:5173` under
   **Redirect URLs** for local testing.

## 3. Run it on your computer

```bash
cp .env.example .env      # then fill in the two values from Project Settings > API
npm install
npm run dev
```

## 4. Add the starter stickers (optional)

This uses the **service role key** (Project Settings > API). It's a master key, so never put it in
`.env` or anywhere the website can see it. Run it from your terminal only:

```bash
SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<key> npm run seed
```

On Windows PowerShell:

```powershell
$env:SUPABASE_URL="https://<ref>.supabase.co"; $env:SUPABASE_SERVICE_ROLE_KEY="<key>"; npm run seed
```

## 5. Put it on Vercel

1. Push this repo to GitHub.
2. In [Vercel](https://vercel.com), choose **Add New > Project** and import the repo.
3. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Deploy. Then put the Vercel address into Supabase's **Site URL** (step 2.4).

## 6. Set up your own leaderboard (optional)

The Puzzle Kadai page, and the visitor number on both pages, point to the original site's database. If you're
running your own copy, give it its own:

1. Create a **second** Supabase project, only for the campaign.
2. Create its tables. Use the full path to this folder, and the new project's ref:

   ```bash
   npx supabase db push --workdir <full-path-to-repo>/campaign-db --remote=<campaign-project-ref> --dry-run
   ```

   Check that the `Target:` line names the new project, then run it again without `--dry-run`.
3. In `src/campaign/leaderboard.ts`, change `URL_BASE` and `KEY` to the new project's URL and
   **publishable** key. Never use the service role key here.
4. Change the dates to suit you in `src/campaign/data.ts`, `src/campaign/dates.ts`,
   `src/campaign/Campaign.tsx`, `src/App.tsx` and `shebuilds/index.html`. The database has them too, in the `games` table and in the end date inside
   `save_wins`. Change those with a new migration.
