# BungoPad

Consumer social and digital publishing platform for African writers and readers. Nigeria launch market.

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Supabase** (Postgres, Auth, Storage, RLS)
- **TipTap** (structured chapter editor with stable paragraph IDs)
- **Tailwind CSS** + full CSS custom property design token system
- **Google AdSense** (4 placements, auto-suppressed for Premium users)

## Quick start

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase + AdSense keys
npm run dev
```

## Supabase setup

1. Create a project at supabase.com
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Enable Auth → Email provider
4. Create Storage bucket `covers` (public)

## Ad placements

| Slot | Location | Cadence |
|---|---|---|
| `feed-inline` | Feed | After item 4, then every 6 |
| `chapter-end` | Reading view | Below "Continue reading", once per page |
| `story-detail` | Story page | Once, below chapter list |
| `dashboard-rail` | Dashboard | Once, between rail 4 and 5 |

Premium users: `AdSlot` returns `null` — no container, no request, no gap.

## Architecture decisions

- **Paragraph IDs** — stable `p-{8char base32}`, never regenerated
- **Page boundaries** — server-side at publish (900w target), frozen
- **Locked text** — server-truncated, never in DOM or network response
- **Money** — integer kobo everywhere, formatted only in UI
- **Main characters** — author-private, absent from public API shape entirely

## Import to Replit

Create repl → Import from GitHub → `https://github.com/digicrown-dev/bungopad`
