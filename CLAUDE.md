# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start dev server (Vite)
pnpm build      # Type-check + build (tsc -b && vite build)
pnpm lint       # ESLint
```

No test suite configured. No auto-build after changes.

## Environment

Requires `.env.local` with:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`)
- `VITE_SUPABASE_APP_ID` — isolates data per family/instance

Cloud sync is entirely optional — the app works offline-first with localStorage only. All three vars must be set for `isCloudSyncEnabled` to be `true`.

## Architecture

**Stack:** React 19 + TypeScript + Vite + Tailwind CSS 4 + Zustand 5 + Supabase JS

### Routing

No router library. Two routes managed manually via `window.history.pushState`:
- `/` — kids' daily tracker
- `/admin` — parent dashboard

Route state lives in `App.tsx` via `React.useState` + `popstate` listener.

### State

Single Zustand store: `src/store/habitStore.ts` (`useHabitStore`).

State shape (`HabitTrackerState` in `src/types/models.ts`):
```
selectedUser: "joaquin" | "tomas" | null
habits: Habit[]           — list of habits (editable from admin)
weeklyGoal: WeeklyGoal    — target points + reward for current week
weeks: Record<weekKey, WeekState>
  └─ users: Record<"joaquin"|"tomas", UserWeek>
       └─ days: Record<dayKey, DayRecord>
            └─ habits: Record<habitId, boolean>
               points: number   — completed habit count
               bonus: number    — 2 if ALL habits done, else 0
```

Key facts:
- `weekKey` format: `YYYY-Www` (ISO week, e.g. `2025-W03`) — from `src/lib/dates.ts`
- `dayKey` format: `YYYY-MM-DD`
- Scoring: 1 point per completed habit + **2 bonus points** if ALL habits completed in a day
- Users are hardcoded to `joaquin` and `tomas` everywhere (store, DB constraints, scoring)

### Persistence

Two layers that always run together when an action mutates state:

1. **localStorage** (`src/lib/storage.ts`) — always, key `habitTracker:v1`
2. **Supabase** (`src/lib/cloudStorage.ts`) — only when `isCloudSyncEnabled`

On app init, `hydrateFromCloud()` is called: loads `app_snapshots` + `weekly_goals` from Supabase and merges into local state, then saves back to localStorage.

Every mutation (`completeHabit`, `setWeeklyGoal`, `setHabits`, `setUser`) calls `syncSnapshot()` which saves to both layers. `completeHabit` additionally calls `syncHabitDayEventsForDay()` to keep `habit_events` table in sync (used for analytics in admin).

### Supabase Tables

| Table | Purpose |
|-------|---------|
| `app_snapshots` | Full state JSON blob, keyed by `app_id` |
| `weekly_goals` | Weekly target + reward, keyed by `app_id + week_key` |
| `habit_events` | Per-habit completion events (analytics), keyed by `app_id + user_id + day_key + habit_id` |
| `weekly_user_stats` | View aggregating `habit_events` per user per week |

Schema lives in `supabase/schema.sql`. RLS is enabled with open policies (any anon/authenticated can read/write).

### Key Files

| Path | Role |
|------|------|
| `src/store/habitStore.ts` | Single source of truth, all business logic |
| `src/types/models.ts` | All shared types |
| `src/lib/cloudStorage.ts` | All Supabase operations |
| `src/lib/scoring.ts` | `calculateDayPoints`, `calculateWeekWinner` |
| `src/lib/dates.ts` | `getWeekKey`, `getDayKey`, `getWeekRange` |
| `src/lib/supabase.ts` | Supabase client + `isCloudSyncEnabled` flag |
| `src/pages/AdminDashboardPage.tsx` | Parent-facing: edit habits, weekly goal, view stats |
