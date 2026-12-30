# Hevy Raid

A **16-bit retro RPG gym boss raid** built on the [Hevy API](https://developers.hevy.com) for **Hevy Labs**.

Turn your real workouts into damage against weekly boss monsters—solo or with a party of up to 10 friends. Hit PRs for **CRITICAL HITS**, keep your streak alive for party combos, and whatever you do... don't skip leg day.

## Features

- **Weekly 16-Bit Bosses:** Battle *Lord Plateau*, *The Skipper of Legs*, *Sir Cardio*, and *Hydra of DOMS*.
- **Fair Hybrid Damage Formula:** Combines valid sets, relative volume vs. your own average, class bonuses, and PR crits—so beginners and advanced lifters both matter.
- **Auto-Assigned RPG Classes:** *Warrior*, *Mage*, *Rogue*, and *Cleric* based on your last 30 days of training.
- **Solo or Party Mode:** Play alone immediately or invite up to 9 friends via a shareable link.
- **Boss Curses & Humor:** Skip legs for 5 days and *The Skipper of Legs* casts **Chicken Legs Curse (+10% HP)**.
- **Read-Only Hevy OAuth:** Your workouts are read securely on the server—never modified, never used to train AI.
- **Instant Demo Mode:** Try a live raid simulation at `/demo` without logging in.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` (Landing Page) or `http://localhost:3000/demo` (Playable Demo Raid).

## Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + Google Fonts (`Press Start 2P` & `Silkscreen`)
- **Database:** Supabase (Postgres) — schema in [`supabase/schema.sql`](./supabase/schema.sql)
- **API:** Hevy API v1 + OAuth 2.0 (read-only)
