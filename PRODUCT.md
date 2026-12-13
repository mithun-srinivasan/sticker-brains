# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two groups, served equally:
- Tamil and Malayalam meme fans grabbing reaction stickers (Vadivelu, Rajini, film stills with captions) to send in WhatsApp chats, mostly on their phones.
- Puzzle players who come for the riddles. The sticker is the prize.

## Product Purpose
Sticker Brains is a shared sticker wall. Anyone can browse and download stickers without an account. Signed-in users post their own stickers, and can lock one behind a riddle. Visitors see a blurred preview until they solve it. Success means people find a sticker fast, enjoy the riddles, and come back to post their own.

## Positioning
Stickers you earn. A locked sticker is a little game: solve the riddle and it's yours, kept on your shelf for good. Other sticker sites are plain download lists.

## Operating Context
Mostly phones, often mid-conversation: find a sticker, download or copy it, then back to WhatsApp. Riddles are casual, lasting seconds to a minute. Login is Google only.

## Capabilities and Constraints
- Browse, search by name or tag, sort by newest or most downloaded, and filter to Free, Riddle-locked, or Mine.
- Post (requires sign-in) with name, tags and an optional riddle. A riddle has an answer, other accepted answers, optional multiple choice, and an optional hint.
- Riddle answers are checked server-side by the `unlock` edge function. The answers are never sent to the browser.
- Solved stickers are saved to the signed-in user's account ("My collection"), persist across devices, and can be re-downloaded at any time. Signed-out solves are remembered in the browser only. (Confirmed by the user, 2026-12-13.)
- Three reports hide a sticker until it's reviewed. Owners can delete their own stickers.
- Stack: React, Vite and TypeScript on Vercel, with Supabase for Postgres, Storage, Auth and Edge Functions.

## Brand Commitments
Name: Sticker Brains. The voice is playful, friendly and plain-spoken. Content is mostly Tamil and Malayalam.

## Evidence on Hand
Starter stickers are in `scripts/seed-stickers/`. One demo sticker posted by the owner. No testimonials or usage stats exist, so do not invent any.

## Product Principles
- Finding and grabbing a sticker takes seconds on a phone.
- A riddle is a game, not a wall: clear feedback, hints, and a satisfying unlock.
- What you solve is yours to keep.
- Anyone can browse; you only need an account to post and to collect.

## Accessibility & Inclusion
Must work with a keyboard and a screen reader. Tamil script must render well. Honor reduced motion.
