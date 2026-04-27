# CRM Artisan

Companion repo for **"Vibe Coding, For Real: From Idea to Live App, Step by Step"**.

A mini CRM for independent artisans (plumbers, electricians, carpenters, masons), built entirely with AI by following the Blueprint Method described in the book. The repo is a *proof of existence*: it shows that the prompts in the book actually produce a working app.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Supabase** (PostgreSQL, Auth, Row-Level Security)
- **Stripe** (Checkout, Webhooks, Subscriptions)
- **Tailwind CSS 4** (Styling)
- **Vitest + Playwright** (tests)
- **Bun** (package manager + runtime)

## Features

- Client CRUD
- Job site tracking with status workflow
- Quote generation with line items and PDF export
- Email/password authentication via Supabase Auth
- Multi-tenant data isolation (Row-Level Security)
- Dashboard with metrics and recent activity
- Stripe premium tier (test mode)

## Setup (local)

You'll need: [Bun](https://bun.sh), [Docker](https://orbstack.dev) (or compatible — for local Supabase), and the [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
git clone https://github.com/rentierdigital/crm-artisan.git
cd crm-artisan
bun install
supabase start              # spins up local Postgres + Auth (Docker required)
supabase status -o env      # copy ANON_KEY and SERVICE_ROLE_KEY into .env.local
cp .env.example .env.local  # then fill in the keys above
bun dev                     # http://localhost:3000
```

The migrations in `supabase/migrations/` apply automatically when `supabase start` runs.

## Tests

```bash
bun test          # Vitest unit tests
bun test:watch    # Vitest watch mode
bun test:e2e      # Playwright e2e
```

## Feature tags, not chapter numbers

The book may evolve — new chapters, renumbering, illustrations. To avoid the repo becoming stale every time the book restructures, tags are named after **features**, not chapter numbers. Each tag marks the state after a major topic was added:

| Tag          | What it adds                                                |
|--------------|-------------------------------------------------------------|
| `setup`      | Next.js + TypeScript + Tailwind initialized                 |
| `shell`      | Design system, sidebar navigation, page layout              |
| `clients`    | Client CRUD with Supabase integration                       |
| `quotes-pdf` | Job sites, quotes with line items, PDF export               |
| `auth`       | Supabase Auth: login, signup, middleware, `user_id`         |
| `rls`        | Row-Level Security policies + `user_id` filtering           |
| `dashboard`  | Live dashboard with metrics                                 |
| `payments`   | Stripe Checkout + webhooks (premium tier gating)            |
| `production` | Production config, profiles migration, go-live checklist    |
| `mvp`        | Latest snapshot (prompt templates + Lovable migration)      |

Check out any state with `git checkout <tag>`. Migrations are cumulative — if you've already applied later migrations to your local DB, earlier checkouts won't roll back the schema.

## What's in here

- `src/app/` — Next.js App Router pages and route handlers
- `src/components/` — UI components (Sidebar, modals, toast, etc.)
- `src/lib/` — Supabase clients (server + browser + middleware), Stripe, validation, PDF generation
- `src/__tests__/` — Vitest unit + integration tests
- `e2e/` — Playwright end-to-end tests
- `supabase/migrations/` — DB schema (tables, RLS policies, profiles trigger)
- `prompts/all-prompts.md` — every prompt from the book, organized by topic
- `docs/migration-from-lovable.md` — step-by-step guide to move a Lovable/Bolt prototype into this stack

## The book

**Vibe Coding, For Real** teaches how to build production software with AI, from idea to live app. No code to copy-paste — the book teaches the method and the prompts. This repo is what those prompts produce.

## License

MIT
