# Migrating from Lovable or Bolt to a Real Stack

You built something with Lovable, Bolt, or a similar AI builder. It works. Kind of. The demo is impressive, the screens look right, and you showed it to a few people who said "that's cool."

Then someone tried to use it for real.

Maybe the data isn't actually protected. Maybe there's no version control, so when the AI breaks something, you can't go back. Maybe you realized you have no idea what's running where, and no way to debug it when something goes wrong.

This guide walks you through migrating your prototype to a proper development stack: Next.js, Supabase, Vercel, with Git, tests, and a real deployment pipeline. It's the same stack covered in the book. The process takes a weekend, not a week.

## What you have right now

Be honest about it. A Lovable or Bolt project typically means:

- **AI-generated code you've never read.** It works, but you don't know why. When it breaks, you don't know where to look.
- **No version control.** No Git, no history, no undo. Every change is permanent. If the AI messes something up, you're stuck.
- **No tests.** Nothing verifies that the app works. You click around and hope for the best.
- **No security review.** Maybe there's a login page. Maybe the data is actually protected. Maybe it isn't. You don't know because you never checked.
- **Vendor lock-in.** Your code lives on someone else's platform. If Lovable changes their pricing, shuts down, or removes a feature you depend on, you're stuck.
- **A Supabase project** (probably). Lovable and Bolt often use Supabase under the hood. That's good news: your data and schema might be transferable.

The goal is not to throw everything away. Some of your work is salvageable: the database schema, the React components, maybe some business logic. The goal is to put it all in a place you control.

## What you need

The target setup:

- **Git repository on GitHub** -- version control, history, the ability to go back
- **Next.js project** -- your frontend and backend, running locally on your machine
- **Supabase** -- your database, auth, and API (you might already have this)
- **Vercel** -- deployment, custom domain, automatic redeploys when you push to Git
- **A real `.env.local`** -- secrets stored properly, not hardcoded in the code

If you've read the book, this is the setup from chapter 1. If you haven't, the book walks through each piece in detail.

## Step 1: Export your code

Get your code out of the AI builder and onto your computer.

**From Lovable:**
Lovable has a GitHub integration. If you connected your project to GitHub, your code is already in a repository. Clone it to your computer. If you didn't connect GitHub, Lovable lets you download the source code as a zip file. Do that.

**From Bolt:**
Bolt lets you download your project files. Look for an export or download option in the project settings. You'll get a folder with your source code.

**From other tools:**
Every tool has some way to get the code out. Find it. If the tool doesn't let you export your code, that's a red flag you should have seen earlier. But it's not a dead end -- you can usually copy files from the browser-based editor one by one if needed.

Once you have the code on your computer, put it in a Git repository:

```
mkdir crm-migration
cd crm-migration
git init
# Copy your exported code into this folder
git add .
git commit -m "Initial export from Lovable/Bolt"
```

Push it to GitHub. Now you have a safety net. Whatever happens next, you can always come back to this commit.

## Step 2: Set up the real stack

Create a fresh Next.js project. Don't try to shoehorn the exported code into it yet.

```
npx create-next-app@latest crm-artisan --typescript --app --tailwind
cd crm-artisan
git init
git remote add origin <your-github-repo-url>
```

Install the Supabase client library:

```
npm install @supabase/supabase-js @supabase/ssr
```

Create your `.env.local` file with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key
```

Set up Vercel: go to vercel.com, import your GitHub repo, deploy. You now have a live URL for your new project.

At this point you have two things: the old code (exported, in Git, safe) and a fresh project (deployed, connected to Supabase). The next steps connect them.

## Step 3: Migrate your database

This depends on whether your Lovable/Bolt project uses Supabase.

**If it does (most common):**

Your database schema already exists in a Supabase project. You have two options:

**Option A: Keep the same Supabase project.** Point your new Next.js app at the existing Supabase project by using the same URL and anon key. Your data stays where it is. This is the fastest path but means your old app and new app share a database during the transition.

**Option B: Create a new Supabase project and migrate.** This is cleaner. In the old Supabase project, go to the SQL Editor and run:

```sql
-- Export your schema
-- Go to Database > Schema > right-click table > "Generate SQL"
-- Or use the Supabase CLI: supabase db dump
```

Then paste the schema SQL into your new project's SQL Editor. For the data itself, you can export as CSV from the old project's Table Editor and import into the new one. Or use `pg_dump` and `pg_restore` if you're comfortable with the command line.

**If it doesn't use Supabase:**

You need to recreate your database schema in Supabase. Look at your exported code for database-related files: schema definitions, migration files, or model definitions. Use those as a reference to create tables in Supabase. The book's chapters 4 and 5 walk through creating tables with specific fields and relationships.

**Either way, check these things:**

- Are there RLS (Row-Level Security) policies? If not, add them (see book chapter 7). This is the most commonly missing piece in AI-generated apps.
- Does every table that stores user data have a `user_id` column? If not, add it (see book chapter 6).
- Are there foreign keys between related tables? If not, add them. The database should enforce the relationships, not just the code.

## Step 4: Move your components

This is the tedious part. You're moving React components from the old project structure to the Next.js App Router structure.

**Don't copy everything at once.** Move one feature at a time. Start with the simplest page (probably the client list or whatever your equivalent is).

**What changes between Lovable/Bolt and Next.js App Router:**

- **Routing.** Lovable might use React Router or its own routing. Next.js App Router uses file-based routing: a file at `src/app/clients/page.tsx` becomes the `/clients` page. Move each page into the right folder.
- **Data fetching.** Lovable might fetch data in `useEffect` hooks or with custom wrappers. That's fine for now. You can refactor later. Just make sure the Supabase client is initialized correctly in the new project.
- **Imports.** Component import paths will change. Update them as you move files. Your editor's find-and-replace will help.
- **Styling.** If the old project uses Tailwind (likely), it should transfer directly. If it uses something else, you'll need to adapt.

**The process for each page:**

1. Copy the component files into the appropriate `src/app/` folder
2. Fix import paths
3. Make sure the Supabase client is connected
4. Test that the page loads and displays data
5. Commit

Do this for every page. Client list, client detail, job sites, quotes, dashboard, login. One at a time, tested, committed.

**Components to look for in the old code:**

- UI components (buttons, modals, forms, tables) -- put these in `src/components/`
- Layout components (sidebar, header) -- put these in `src/app/layout.tsx` or `src/components/layout/`
- Utility functions (date formatting, calculations) -- put these in `src/lib/`
- Supabase client setup -- adapt for `@supabase/ssr` in Next.js (the book's chapter 1 covers this)

## Step 5: Add what was missing

This is the real value of migrating. Your prototype probably lacks several things that a production app needs:

**Authentication (book chapter 6).** Does your app actually protect routes? Is there middleware that redirects unauthenticated users? Does every data query filter by the logged-in user? Check all of this. If the old app had a login page but no real protection, you need to add it properly.

**Row-Level Security (book chapter 7).** This is almost certainly missing. Enable RLS on every table in Supabase. Create policies that restrict data access to the authenticated user. This is non-negotiable for a multi-user app.

**Tests (book chapter 8).** Write at least a few basic tests: does the app load, can you create and read data, does RLS prevent cross-user access. You don't need 100% coverage. You need enough to catch the obvious breaks.

**Environment variables (book chapter 11).** Make sure secrets are in `.env.local` and nowhere else. Check that `.env.local` is in your `.gitignore`. Check the old code for hardcoded API keys -- AI builders sometimes embed them directly in the code.

**Error handling.** Does every page handle loading states, error states, and empty states? AI builders often skip these. Add them.

**Monitoring (book chapter 11).** Set up Vercel deployment notifications at minimum. You need to know when a deploy fails.

## What NOT to do

**Don't try to keep both versions running.** Pick a date to switch. Before that date, the old version is live. After that date, the new version is live. Running both in parallel means two databases, two sets of users, two sources of truth. It's a mess.

**Don't migrate feature by feature while keeping the old app live.** "I'll move the client list this week, the quotes next week, and keep using Lovable for everything else in the meantime." This creates a hybrid where some features are on the new stack and some are on the old one. Users get confused. Bugs fall through the cracks. Data gets out of sync.

**Clean break.** Export everything, build the new version, test it, switch. One weekend of focused work, not three weeks of partial migration.

**Don't migrate code you don't understand.** If you find a file in the exported code and you have no idea what it does, don't copy it blindly. Ask your AI: "What does this file do? Do I need it in my Next.js project?" Some files are builder-specific scaffolding that you don't need.

**Don't skip the security check.** The number one risk in migrated code is missing security. The old app might look like it has authentication, but the data queries might not filter by user. RLS might not exist. API routes might be unprotected. Check everything. Chapter 7 of the book has a complete testing checklist for data isolation.

**Don't preserve the old project's file structure.** The AI builder organized files its way. Next.js App Router has its own conventions. Adapt to the new conventions. Trying to keep the old structure creates confusion and makes it harder to follow tutorials, documentation, and AI suggestions that assume the standard layout.

## After migration

Once everything is running on the new stack:

1. **Delete the old deployment.** Remove the Lovable/Bolt project or at least take it offline. You don't want users accidentally finding the old version.
2. **Run the test suite.** Everything green? Good.
3. **Test with a real user.** Open the app on a phone. Create an account. Use every feature. Note what feels wrong.
4. **Set up monitoring.** Vercel deployment alerts, Supabase usage dashboard, Stripe notifications if you have payments.
5. **Commit and push.** Your code is in Git now. Every change from here on out has a safety net.

You now have a real development workflow. Change code, commit, push, deploy. The loop from chapter 1 of the book. The AI builder got you started. The real stack gets you to production.
