# CRM Artisan

Companion repo for **"Vibe Coding, For Real: From Idea to Live App, Step by Step"**.

A mini CRM for independent artisans (plumbers, electricians, carpenters, masons) built entirely with AI, following the Blueprint Method described in the book.

## Features

- Client management (CRUD)
- Job site tracking with status workflow
- Quote generation with line items and PDF export
- Authentication (email/password via Supabase Auth)
- Multi-tenant data isolation (Row-Level Security)
- Dashboard with metrics and recent activity
- Stripe payments (premium tier)
- Responsive design (mobile-first)

## Stack

- **Next.js** (App Router, TypeScript)
- **Supabase** (PostgreSQL, Auth, RLS)
- **Stripe** (Checkout, Webhooks, Subscriptions)
- **Vercel** (Hosting, CI/CD)
- **Tailwind CSS** (Styling)

## Setup

### 1. Clone and install

```bash
git clone https://github.com/rentierdigital/crm-artisan.git
cd crm-artisan
npm install
```

### 2. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

You need:

- **Supabase credentials**: Dashboard → Settings → API (URL, anon key, service role key)
- **Stripe keys**: Dashboard → Developers → API keys (secret key, price ID)
- **Stripe webhook secret**: Dashboard → Developers → Webhooks → signing secret

See `.env.example` for the full list with comments.

### 3. Supabase database

Run the migrations in order in the Supabase SQL Editor:

1. `supabase/migrations/000_create_tables.sql` — core tables (clients, job_sites, quotes, quote_items)
2. `supabase/migrations/001_enable_rls.sql` — Row-Level Security policies
3. `supabase/migrations/002_profiles_table.sql` — user profiles with subscription tracking

### 4. Stripe setup

1. Create a product and price in the Stripe Dashboard
2. Set up a webhook endpoint pointing to `/api/stripe/webhook`
3. Add the signing secret to your `.env.local` as `STRIPE_WEBHOOK_SECRET`

For local development, use the Stripe CLI to forward webhooks:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Development

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint
npm test             # Run unit tests (Vitest)
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run end-to-end tests (Playwright)
```

## Production Deployment

### Vercel

1. Import the repo in the Vercel Dashboard
2. Add all environment variables from `.env.example` (use production values)
3. Deploy — Vercel builds and deploys automatically on every push to `main`

### Go-live checklist

Before launching to real users, work through every item in [`docs/go-live-checklist.md`](docs/go-live-checklist.md). Key steps:

- Switch Stripe from test to live keys
- Verify RLS is enabled on all tables
- Configure custom domain and verify SSL
- Test the full user flow with a real card
- Set up monitoring (Vercel alerts, Supabase dashboard, Stripe notifications)

### Security headers

The app sets the following security headers via `next.config.ts`:

- `X-Frame-Options: DENY` — prevents clickjacking
- `X-Content-Type-Options: nosniff` — prevents MIME sniffing
- `Referrer-Policy: strict-origin-when-cross-origin` — limits referrer leaks

## Chapter tags

Each chapter of the book corresponds to a tag in this repo. You can check the state of the app at any point:

```bash
git checkout ch01-setup        # Hello world, deployed
git checkout ch04-clients      # Client CRUD
git checkout ch05-data-flows   # Job sites, quotes, PDF
git checkout ch06-auth         # Authentication
git checkout ch07-rls          # Row-Level Security
git checkout ch08-testing      # Automated tests
git checkout ch09-dashboard    # Dashboard and polish
git checkout ch10-payments     # Stripe integration
git checkout ch11-production   # Production config
```

## The book

**Vibe Coding, For Real** teaches you how to build production software with AI, from idea to live app. No code to copy-paste. The book teaches the method and the prompts. This repo is the result.

Available on Amazon KDP (paperback + Kindle).

## License

MIT
