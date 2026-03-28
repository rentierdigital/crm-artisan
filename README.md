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

## Getting started

```bash
git clone https://github.com/rentierdigital/crm-artisan.git
cd crm-artisan
npm install
```

Create a `.env.local` file with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
