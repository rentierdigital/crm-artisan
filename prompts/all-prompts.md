# All Prompts from "Vibe Coding, For Real"

Every prompt from the book, organized by chapter. Use these as templates: replace the bracketed placeholders with your own values.

## Chapter 1: Setup & First Deploy

> **Prompt:** "I've never used a terminal before. What is it, how do I open it on [Mac/Windows/Linux], and what are the 5 most basic commands I should know? I want to understand how to navigate folders, list files, and know where I am."

> **Prompt:** "I'm a complete beginner. Walk me through creating a GitHub account step by step. I've never used it before."

> **Prompt:** "I just created a GitHub repository called crm-artisan. I want to build a CRM application using Next.js and TypeScript. Give me the exact steps to clone this repository to my computer and initialize a Next.js project inside it. I'm a beginner. Explain every command."

> **Prompt:** "I just modified files in my project. Show me how to see what changed, create a commit with a descriptive message, and push to GitHub. Explain each command."

> **Prompt:** "I want to set up Supabase for my project. What tools do you have to interact with Supabase? Do you have an MCP connector, an extension, or a CLI? What's the most efficient approach in my context?"

> **Prompt:** "I have a Next.js project and a Supabase project. I need to connect them. The Supabase URL is [paste yours] and the anon key is [paste yours]. Show me how to create the .env.local file and install the Supabase client library. Use the Supabase CLI or connector if you have one."

> **Prompt:** "Change the main page of my Next.js app to say 'CRM Artisan - Coming Soon' with a simple centered layout. Then show me how to commit and push the change to GitHub."

> **Prompt:** "I typed [command] in my terminal and got 'command not found.' I'm on [Mac/Windows/Linux]. How do I install it?"

> **Prompt:** "Git is asking me for credentials every time I push to GitHub. How do I set up authentication so I don't have to type my password each time? I'm on [Mac/Windows]."

> **Prompt:** "I ran npm install and got this error: [paste the error]. I'm on [Mac/Windows]. How do I fix it?"

> **Prompt:** "My Vercel build failed. Here's the error from the build log: [paste it]. What's wrong and how do I fix it?"

> **Prompt:** "I got a 'permission denied' error when running [command]. How do I fix this WITHOUT using sudo?"

> **Prompt:** "My Vercel deployment succeeded but the page shows a 404 error. Here's my project structure: [let the AI look at your files]. What's wrong?"

## Chapter 2: How a Web App Works & What to Build

> **Prompt:** "I want to build a mini CRM for independent artisans: plumbers, electricians, carpenters. The user manages clients, job sites, and quotes. Help me write a one-page specification for the minimum viable product. Include: user profile, the main features, what data each feature needs, and what the user flow looks like."

## Chapter 3: Designing Your Interface

> **Prompt:** "I'm building a CRM for independent artisans (plumbers, electricians, carpenters). I need to design the interface. The app has these features: client management, job site tracking, quote generation with PDF export, dashboard, login/signup. Suggest a complete interface design: navigation structure, layout for each screen, what each screen shows, and how the user moves between them. Keep it clean, professional, and mobile-friendly. The primary device is a phone on a construction site."

> **Prompt:** "For all pages in my CRM, follow these design rules:
> - Sidebar navigation on the left (Dashboard, Clients, Job Sites, Quotes)
> - Main content area on the right
> - Primary action buttons: blue, top right of the content area
> - Destructive actions (delete): red, with confirmation dialog
> - Tables for lists on desktop, cards on mobile
> - All forms open in a modal
> - Toast messages for success/error after actions
> - Consistent spacing, font sizes, and colors across all pages
> - Use the same component library throughout (don't mix styles)"

> **Prompt:** "Create a consistency guide for my CRM: primary color, font, button styles, spacing rules, sidebar width. I want every page to look like it belongs to the same app. Give me the rules, then apply them to the client list page we designed."

## Chapter 4: Your First Feature: Clients

> **Prompt:** "I want to add client management to my Next.js + Supabase app. Clients have a name, phone, email, address, and notes. I need to create, read, update, and delete clients. What does this imply technically? What tables, pages, components, and configuration do I need? Don't build anything yet, just explain."

> **Prompt:** "Create the `clients` table in my Supabase project with these columns:
> - id (UUID, auto-generated, primary key)
> - name (text, required, cannot be empty)
> - phone (text, optional)
> - email (text, optional, must be valid email format when provided)
> - address (text, optional)
> - notes (text, optional)
> - created_at (timestamp, auto-generated)
> - updated_at (timestamp, auto-generated, updates on every change)
>
> Tell me exactly where to paste the result in Supabase."

> **Prompt:** "Build a client list page at /clients in my Next.js App Router project. It should:
> - Fetch all rows from the Supabase `clients` table
> - Display them in a clean table with columns: name, phone, email, city
> - Include a search bar above the table that filters by name
> - When there are no clients, show a friendly empty state: 'No clients yet. Add your first one.' with a button
> - Show a loading skeleton while data is being fetched
> - Show a user-friendly error message if the fetch fails
> - Use the sidebar navigation we designed in chapter 3"

> **Prompt:** "Add a form to create a new client. The form should:
> - Open in a modal when clicking 'Add client'
> - Fields: name (required), phone, email, address, notes
> - Validation: name cannot be empty, email must be valid format when provided
> - On success: close the modal, show the new client in the list, display a success message
> - On error: show the error message next to the relevant field
> - Insert into the Supabase `clients` table"

> **Prompt:** "Add edit and delete functionality to the client list:
> - Edit: clicking a client row opens the same form pre-filled with their data. Saving updates the Supabase row.
> - Delete: a delete button on each row. Clicking it shows a confirmation dialog ('Are you sure? This cannot be undone.'). Confirming deletes the row from Supabase and removes it from the list."

> **Prompt:** "Explain what you just built for the client management feature. Walk me through: what happens when a user opens the client list page? What happens when they click 'Add client'? What happens when they submit the form? What happens when they delete a client? Explain the flow, not the code."

> **Prompt:** "I just built a client CRUD feature in Next.js + Supabase. The clients table has: name (required), phone, email, address, notes. What are the most common bugs, security issues, or UX problems I should check for? Give me a checklist."

## Chapter 5: Data That Flows: Job Sites & Quotes

> **Prompt:** "I have a Next.js + Supabase CRM with a `clients` table. Now I want to add job site tracking and quote generation with PDF export. Each client can have multiple job sites. Each job site can have multiple quotes. Each quote has multiple line items. What does this imply technically? What new tables, relationships, and features do I need?"

> **Prompt:** "Create a `job_sites` table in Supabase with:
> - id (UUID, auto-generated, primary key)
> - client_id (UUID, foreign key referencing clients.id, required)
> - title (text, required)
> - address (text, optional)
> - start_date (date, optional)
> - end_date (date, optional)
> - status (text, one of: 'planned', 'in_progress', 'completed', default 'planned')
> - notes (text, optional)
> - created_at and updated_at (auto-generated)
>
> Tell me exactly where to paste this in Supabase."

> **Prompt:** "Create two more tables in Supabase:
>
> `quotes` table:
> - id (UUID, primary key)
> - quote_number (text, unique, required. Format: Q-001, Q-002, auto-incrementing)
> - job_site_id (UUID, foreign key referencing job_sites.id, required)
> - date (date, default today)
> - status (text, one of: 'draft', 'sent', 'accepted', 'rejected', default 'draft')
> - created_at, updated_at
>
> `quote_items` table:
> - id (UUID, primary key)
> - quote_id (UUID, foreign key referencing quotes.id, required)
> - description (text, required)
> - quantity (numeric, required, must be greater than 0, default 1)
> - unit_price (numeric, required, must be zero or positive)
> - created_at
>
> Tell me where to paste this."

> **Prompt:** "Build a job sites page at /job-sites in my Next.js app:
> - Fetch all job sites from Supabase, joining with the clients table to show the client name
> - Display in a table: title, client name, address, status, start date
> - Add a status filter above the table: All, Planned, In Progress, Completed
> - Add a 'Create job site' button that opens a modal form with: title (required), client (dropdown from clients table), address, start date, end date, status, notes
> - Handle loading state while data fetches (show a skeleton or spinner)
> - Show an empty state message if no job sites exist ('No job sites yet. Create one for a client.')
> - Show a user-friendly error message if the fetch fails
> - Use the sidebar navigation from chapter 3"

> **Prompt:** "Build a quote creation page at /job-sites/[id]/new-quote:
> - Auto-generate a quote number in the format Q-001, Q-002 (incrementing from the highest existing quote number)
> - The user adds line items: description, quantity, unit price
> - Each line shows: description, qty, unit price, line total (qty x price)
> - Validate: quantity must be greater than 0, unit price must be zero or positive. Show inline error if invalid.
> - The quote total is calculated automatically and displayed at the bottom
> - The user can add new lines, edit existing lines, and delete lines
> - A 'Save draft' button saves the quote and items to Supabase
> - A 'Send' button changes the status to 'sent' and makes the quote read-only
> - An 'Accept' button appears only on sent quotes, changes status to 'accepted'
> - A 'Reject' button appears only on sent quotes, changes status to 'rejected'
> - Loading state while saving, error message if save fails"

> **Prompt:** "Add PDF export to quotes in my Next.js + Supabase app:
> - A 'Download PDF' button on each quote
> - The PDF includes: artisan name (hardcoded as a constant for now, we'll replace this with the logged-in user's name in chapter 6), quote number (Q-001), client name and address, job site address, quote date, list of line items (description, quantity, unit price, line total), quote total
> - Handle pagination: if line items overflow one page, continue on the next page with the header repeated
> - Professional layout: clean, readable, with proper alignment and a header/footer
> - Use a library appropriate for server-side PDF generation in Next.js"

> **Prompt 1:** "Explain the foreign key chain in the data model. How does the database know that a quote belongs to a specific job site, and that job site belongs to a specific client? What happens at the database level when I create a quote for job site #7?"

> **Prompt 2:** "What happens if I delete a client who has job sites, and those job sites have quotes? Walk me through what the database does. Does it block the delete? Does it cascade and delete everything? What did you configure, and why?"

> **Prompt 3:** "Walk me through the full lifecycle of a quote. A user creates a new quote with 3 line items, saves it as draft, then clicks 'Send', then the client accepts. What changes in the database at each step? How does the total get calculated? When they click 'Download PDF', where does the data come from?"

> **Prompt:** "I just added job sites, quotes with line items, quote numbering (Q-001), status workflow (draft/sent/accepted/rejected), and PDF generation to my CRM. What are the most common bugs or issues I should check for? Give me a checklist."

> **Prompt:** "Run through the client management features: create a new client with all fields, edit the phone number, search by name, delete a test client. Confirm everything still works after adding job sites, quotes, and PDF generation."

## Chapter 6: Authentication

> **Prompt:** "I have a Next.js + Supabase CRM with clients, job sites, and quotes. I want to add user authentication so each artisan has their own account and can only see their own data. What does this imply technically? I'm a beginner. Explain every concept I need to understand."

> **Prompt:** "Add login to my app."

> **Prompt:** "Set up authentication in my Next.js + Supabase app with:
> - Sign up: email + password, with email confirmation
> - Log in: email + password
> - Log out: button in the sidebar
> - Session management: keep the user logged in, auto-expire after inactivity
> - Route protection: redirect to /login if not authenticated, for ALL routes except /login and /signup
> - Add a `user_id` column (UUID, foreign key to Supabase auth.users) to the `clients`, `job_sites`, and `quotes` tables (not `quote_items`, which will be protected through its parent table in the next chapter)
> - When inserting data: automatically set `user_id` to the current authenticated user
> - When querying data: filter by the current user's `user_id`
>
> Use Supabase Auth, no external auth provider. Give me step-by-step instructions."

> **Prompt:** "In my Next.js + Supabase project, set up Supabase Auth for email/password authentication. Create:
> - A /login page with email and password fields, a 'Log in' button, and a link to /signup
> - A /signup page with email and password fields, a 'Create account' button, and a link to /login
> - After successful signup, show a message: 'Check your email to confirm your account'
> - After successful login, redirect to /clients
> - Use the Supabase client library for auth, not a custom implementation
> - Style both pages consistently with the rest of the app"

> **Prompt:** "Add to my existing sidebar:
> - At the bottom, show the logged-in user's email address
> - Next to it, a 'Log out' button
> - When clicking 'Log out', call Supabase auth signOut, then redirect to /login
> - If no user is logged in, the sidebar should not appear (the user should only see /login or /signup)"

> **Prompt:** "Add Next.js middleware that:
> - Checks if the user has a valid Supabase session on every request
> - If NOT authenticated: redirect to /login (except for /login and /signup pages)
> - If authenticated and visiting /login or /signup: redirect to /clients (they're already logged in)
> - The middleware should run on ALL routes, not just specific ones
> - Use Supabase's middleware helper for Next.js"

> **Prompt:** "Modify my database and queries to link all data to the authenticated user:
> - Add a `user_id` column (UUID, NOT NULL, foreign key referencing auth.users(id)) to the `clients`, `job_sites`, and `quotes` tables
> - Modify all INSERT operations: automatically set `user_id` to the current authenticated user's ID
> - Modify all SELECT queries: add WHERE user_id = current user's ID
> - Modify all UPDATE and DELETE operations: only allow if the record's user_id matches the current user
> - Provide the SQL migration for the new columns"

> **Prompt:** "Walk me through the complete authentication flow:
> 1. What happens when a new user signs up?
> 2. What happens when they log in?
> 3. What happens when they try to access /clients while logged in?
> 4. What happens when they try to access /clients while NOT logged in?
> 5. What happens when they create a client? How is user_id set?
> 6. What happens when they log out?"

> **Prompt:** "I just added Supabase Auth to my CRM. What are the most common security mistakes I should check for? Give me a specific checklist, not general advice."

> **Prompt:** "I'm logged in as a test user. Create a client, create a job site for that client, create a quote with two line items, and generate a PDF. Verify search and status filters still work. Confirm nothing broke after adding authentication."

## Chapter 7: Multi-Tenant Data

> **Prompt:** "In my Next.js + Supabase CRM, I filter data by user_id in every query. Why isn't this sufficient for security? What could go wrong? And what's the proper solution at the database level?"

> **Prompt:** "Enable Row-Level Security on the `clients`, `job_sites`, `quotes`, and `quote_items` tables in my Supabase project. For each table, create policies that:
> - SELECT: user can only see rows where user_id = their authenticated user ID
> - INSERT: user can only create rows where user_id = their authenticated user ID
> - UPDATE: user can only update rows where user_id = their authenticated user ID
> - DELETE: user can only delete rows where user_id = their authenticated user ID
>
> For `quote_items`, the user_id check should go through the parent `quotes` table (quote_items belongs to a quote, which has the user_id).
>
> Do NOT add any bypass, service role shortcut, or policy that allows access to all rows. Give me the exact SQL to paste into Supabase SQL Editor."

> **Prompt:** "Write the SQL to:
> 1. Enable RLS on the `clients` table
> 2. Create four policies on the `clients` table:
>    - `clients_select_policy`: SELECT allowed only when `auth.uid() = user_id`
>    - `clients_insert_policy`: INSERT allowed only when `auth.uid() = user_id`
>    - `clients_update_policy`: UPDATE allowed only when `auth.uid() = user_id`
>    - `clients_delete_policy`: DELETE allowed only when `auth.uid() = user_id`
>
> `auth.uid()` is the Supabase function that returns the current authenticated user's ID. The `user_id` column was added in chapter 6. Give me the SQL to paste into Supabase SQL Editor."

> **Prompt:** "Write the SQL to enable RLS and create the same four policies (SELECT, INSERT, UPDATE, DELETE with `auth.uid() = user_id`) on the `job_sites` and `quotes` tables. Same pattern as the clients table. Use descriptive policy names like `job_sites_select_policy`, `quotes_delete_policy`, etc."

> **Prompt:** "Write the SQL to enable RLS on the `quote_items` table and create four policies. `quote_items` does not have a direct `user_id` column. It has a `quote_id` that references the `quotes` table. The policy should check that the parent quote belongs to the current user:
> - SELECT: allowed when the quote_items row's parent quote has `user_id = auth.uid()`
> - INSERT: same check through the parent quote
> - UPDATE: same check
> - DELETE: same check
>
> Use a subquery like `quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())`. Give me the SQL."

> **Prompt:** "Explain how the RLS policies I just created work. When my app asks Supabase for 'all clients', what happens step by step? What prevents User B from seeing User A's data even if the code doesn't filter by user_id?"

> **Prompt:** "What happens to the quote_items policies? Walk me through: User A creates a quote with 3 line items. User B queries all quote_items. What does the database do?"

> **Prompt:** "How can I thoroughly verify that my Supabase RLS policies correctly prevent one user from seeing another user's data? Give me a comprehensive testing checklist that covers edge cases."

> **Prompt:** "My Supabase queries return empty results after enabling RLS. Help me debug this step by step. Check: (1) do policies exist on each table, (2) is auth.uid() returning a value or NULL, (3) does the user_id column in the data match the authenticated user's ID. Show me how to test each one in the Supabase SQL Editor."

> **Prompt:** "Log in as User A. Create a client, a job site, and a quote. Generate a PDF. Verify all data is correct. Log out. Log in as User B. Do the same. Confirm each user sees only their own data and all features work for both accounts."

## Chapter 8: Testing

> **Prompt:** "I have a Next.js + Supabase CRM with: client CRUD, job site tracking, quote generation, PDF export, Supabase Auth, and RLS. I want to add automated tests. What types of tests exist, which ones are relevant for my app, and what testing tools should I use with Next.js?"

> **Prompt:** "I need to add automated testing to my Next.js + Supabase app. Recommend a testing setup: which framework for unit tests, which for integration tests, which for end-to-end tests. Set up the configuration files and a simple example test that verifies the app loads. I'm a beginner, explain what each config file does."

> **Prompt:** "How should I set up a test database for my Supabase integration tests? Should I use a separate project, seed data, or something else? What's the simplest approach for a small app?"

> **Prompt:** "Help me plan a test strategy for my CRM. I want:
>
> Unit tests for:
> - Quote total calculation (zero items, one item, multiple items, zero quantity, high prices)
> - Email validation logic
> - Status transitions (planned -> in_progress -> completed)
>
> Integration tests for:
> - Client CRUD: create saves to Supabase, edit updates, delete removes
> - RLS: User A cannot access User B's clients
> - Job site creation: correctly linked to client via foreign key
>
> E2E tests for:
> - Full flow: login -> create client -> create job site -> create quote -> generate PDF
> - Auth flow: signup -> login -> see data -> logout -> cannot access data
>
> What testing framework and tools should I use? Set them up for me."

> **Prompt for unit tests:** "Write unit tests for the quote total calculation. Test the following cases:
> - Empty quote (zero items) -> total should be 0
> - One item: qty 2, price 50 -> total should be 100
> - Three items -> total should be sum of (qty x price) for each
> - An item with quantity 0 -> should not affect total
> - An item with a very high price (999999.99) -> should calculate correctly
> - Negative quantity -> how should this be handled?"

> **Prompt for integration tests:** "Write integration tests for client CRUD with Supabase:
> - Creating a client with valid data -> saves to database, returns the client with an ID
> - Creating a client with empty name -> fails with validation error
> - Editing a client -> correct row is updated in database
> - Deleting a client -> row is removed from database
> - User A creates a client -> User B queries clients -> User A's client is NOT in the results (RLS test)"

> **Prompt for e2e tests:** "Write a Playwright end-to-end test that does the following:
> 1. Opens the login page
> 2. Logs in with test credentials
> 3. Creates a new client (name: 'Test Client', phone: '0612345678')
> 4. Verifies the client appears in the list
> 5. Creates a job site for that client
> 6. Creates a quote for that job site with 2 line items
> 7. Verifies the quote total is correct
> 8. Generates a PDF and verifies it downloads
> 9. Logs out
> 10. Verifies the app redirects to /login"

> **Prompt:** "Create two test users for my e2e tests: testuser1@example.com and testuser2@example.com. How do I set them up in Supabase so the Playwright tests can log in? Should I create them manually in the Supabase dashboard, or through a test setup script that runs before the tests?"

> **Prompt:** "Explain what each test checks and why it matters. If the unit test for 'zero items' fails, what does that tell me? If the RLS integration test fails, what does that mean for my users?"

> **Prompt:** "How do I run my test suite? What does the output mean? Show me an example of a passing test and a failing test."

> **Prompt:** "Run the full test suite. If any test fails, explain what broke and fix it before moving on."

## Chapter 9: Dashboard & Polish

> **Prompt:** "I want to add a dashboard to my Next.js + Supabase CRM showing: number of active job sites, total revenue this month (from accepted quotes), number of clients, and the 5 most recently updated items. I also want the entire app to be responsive (mobile-friendly) and to have proper loading states, error states, and empty states everywhere. What does this imply technically?"

> **Prompt:** "Build a dashboard page at /dashboard in my Next.js + Supabase CRM:
> - Card 1: Number of active job sites (status = 'in_progress' or 'planned')
> - Card 2: Total revenue this month, sum of (quote item qty x price) for all quotes with status 'accepted' created this month
> - Card 3: Number of clients
> - Card 4: Number of quotes by status (draft, sent, accepted, rejected) displayed as a mini breakdown
> - Below the cards: a list of the 5 most recently updated items (clients, job sites, or quotes) with what changed and when
> - Use Supabase queries with aggregation, don't load all rows and count in the browser
> - Make this the default landing page after login
> - Loading state: skeleton cards while data loads
> - Error state: friendly message if the query fails
> - Empty state: if the artisan has no data yet, show a welcome message with a 'Add your first client' button instead of a grid of zeroes"

> **Prompt:** "Make my entire CRM responsive:
> - Sidebar: visible on desktop (>= 1024px), collapsed to hamburger menu on mobile
> - Client list: table on desktop, stacked cards on mobile (showing name, phone, and a call button)
> - Job site list: table on desktop, cards on mobile (showing title, client, status)
> - Dashboard: cards stack vertically on mobile
> - Forms: full-width on mobile, reasonable max-width on desktop
> - All buttons and tap targets: minimum 44px height on mobile"

> **Prompt:** "Add proper states to every data-loading page in my CRM:
> - Loading: show skeleton/spinner while data loads (client list, job site list, quotes, dashboard)
> - Error: if a Supabase query fails, show a friendly message ('Something went wrong. Check your connection and try again.') with a retry button. Never show raw error messages to the user.
> - Empty: when there's no data, show a helpful message with an action button. Examples: 'No clients yet, add your first one' with an Add Client button. 'No job sites, create one from a client page.'"

> **Prompt:** "Add these finishing touches to my CRM:
> - Page titles in the browser tab (Clients | CRM Artisan, Dashboard | CRM Artisan, etc.)
> - A favicon (simple wrench or hammer icon)
> - Consistent button styles throughout the app
> - Confirmation dialog before any delete action
> - Toast/success messages after create, edit, delete operations ('Client created successfully')
> - The active page highlighted in the sidebar navigation"

> **Prompt:** "Build the dashboard page at /dashboard with four summary cards:
> - Active job sites: count of job sites where status = 'in_progress'
> - Monthly revenue: sum of (qty x price) for all line items on quotes with status = 'accepted' created in the current calendar month
> - Total clients: count of all clients belonging to this user
> - Quotes breakdown: count of quotes grouped by status (draft, sent, accepted, rejected)
>
> Below the cards, show the 5 most recently updated records across clients, job sites, and quotes. Each item should show: what it is (client, job site, or quote), its name or title, and when it was last updated.
>
> All queries should use Supabase server-side aggregation. Make this the default page after login."

> **Prompt:** "Make the entire CRM responsive, mobile-first:
> - Sidebar navigation: full sidebar on screens >= 1024px. On smaller screens, collapse to a hamburger menu icon that opens a slide-out drawer.
> - Dashboard cards: 2x2 grid on desktop, single column stack on mobile.
> - Client and job site lists: table layout on desktop, card layout on mobile. Each mobile card shows the key info (name + phone for clients, title + status for job sites) and one action button.
> - Forms: full-width inputs on mobile, max-width 600px centered on desktop.
> - All tap targets at least 44px tall on mobile."

> **Prompt:** "Add loading, error, and empty states to every data-loading page in the CRM (not just the dashboard):
> - Loading: skeleton placeholders that match the shape of the actual content. The dashboard shows 4 skeleton cards. The client list shows 5 skeleton rows. No blank white screens.
> - Error: if any Supabase query fails, show a centered message: 'Something went wrong. Check your connection and try again.' with a Retry button that re-runs the query. Never expose raw error messages or stack traces.
> - Empty: when there's zero data, show a friendly message with a call to action. Dashboard with no data: 'Welcome! Add your first client to get started.' with an Add Client button. Client list with no clients: 'No clients yet. Add your first one.' with an Add Client button. Quote list with no quotes: 'No quotes yet. Create one from a job site page.'"

> **Prompt:** "Final polish pass on the entire CRM:
> - Add page titles to every page (format: 'Page Name | CRM Artisan' in the browser tab)
> - Add a favicon (generate a simple wrench icon or use a free SVG wrench/hammer icon)
> - Make all button styles consistent: same border radius, padding, font size, and color scheme across every page
> - Add hover states to all clickable elements (buttons darken slightly, table rows highlight, cards show a subtle shadow)
> - Add a confirmation dialog before every delete action ('Are you sure you want to delete this client? This cannot be undone.')
> - Add toast notifications for all create, edit, and delete operations ('Client created', 'Job site updated', 'Quote deleted')
> - Highlight the active page in the sidebar navigation
> - Add smooth transitions: sidebar open/close, page loads, card hover effects. Keep them short (150-200ms). Nothing should feel jumpy."

> **Prompt:** "Explain how the dashboard queries work. Specifically:
> 1. How does Supabase calculate the monthly revenue without loading all quotes into the browser? What do COUNT and SUM do at the database level?
> 2. How does the 'recently updated items' query work across three different tables (clients, job sites, quotes)?
> 3. How does responsive design work: what tells the browser to show a table on desktop and cards on mobile? What are CSS breakpoints?"

> **Prompt:** "I just added a dashboard, responsive design, UX states, and a polish pass to my CRM. What are the most common issues I should check?"

> **Prompt:** "Run all tests. Then manually verify that clients, job sites, quotes, PDF export, and authentication all still work correctly for both test users."

## Chapter 10: Payments

> **Prompt:** "I want to add a subscription model to my Next.js + Supabase CRM: free tier (up to 5 active job sites) and premium tier ($19/month, unlimited). I'll use Stripe. What does this imply technically? I'm a beginner. Explain every concept and every moving piece."

> **Prompt:** "Set up Stripe subscription payments in my Next.js + Supabase app. Use the Stripe CLI or connector if you have one:
>
> **Configuration:**
> - Create a Stripe product 'CRM Artisan Premium' with price $19/month
> - Store Stripe API keys in .env.local (test mode for now)
> - Add a `subscription_status` column to the users/profiles table in Supabase
>   Values: 'free' (default), 'active', 'past_due', 'cancelled'
> - Add a `stripe_customer_id` column to link the Supabase user to the Stripe customer
>
> **Checkout flow:**
> - An 'Upgrade to Premium' button on the dashboard and on the job-site-limit prompt
> - Clicking it creates a Stripe Checkout session and redirects the user to Stripe's payment page
> - After successful payment, redirect back to the app with a success message
>
> **Webhook endpoint:**
> - Create a webhook endpoint at /api/webhooks/stripe
> - Handle these events:
>   - checkout.session.completed -> set subscription_status to 'active', save stripe_customer_id
>   - invoice.payment_succeeded -> keep subscription_status as 'active'
>   - invoice.payment_failed -> set subscription_status to 'past_due'
>   - customer.subscription.deleted -> set subscription_status to 'cancelled'
> - Verify the webhook signature (prevent fake events)
> - Handle duplicate webhook deliveries (Stripe retries on failure, so don't process the same event twice)
>
> **Feature gating:**
> - When a user creates a new job site: count their active job sites (status = 'in_progress' or 'planned')
> - If count >= 5 AND subscription_status != 'active': block creation and show upgrade prompt
> - If subscription_status = 'active': allow unlimited job sites
>
> **Edge cases to handle:**
> - Payment fails -> user stays on free, show a message explaining the issue
> - User cancels subscription -> keep premium until end of current billing period
> - Webhook arrives twice for the same event -> process only once (idempotency)
> - User on free with 6+ active job sites (downgraded after cancellation) -> don't delete their data, but prevent creating new job sites
> - Expired card -> Stripe retries automatically, set status to 'past_due' after all retries fail"

> **Prompt:** "Set up the Stripe configuration: install the Stripe SDK, create the product and price in Stripe test mode, add subscription_status and stripe_customer_id columns to my Supabase users table. Show me the exact steps."

> **Prompt:** "Build the checkout flow: an 'Upgrade to Premium' button that creates a Stripe Checkout session and redirects to Stripe. After successful payment, redirect to /dashboard with a success message."

> **Prompt:** "Build the webhook endpoint at /api/webhooks/stripe that handles checkout.session.completed, invoice.payment_succeeded, invoice.payment_failed, and customer.subscription.deleted. Verify the webhook signature. Handle idempotency: don't process the same event twice. Update subscription_status in Supabase for each event."

> **Prompt:** "Add the feature gating: when creating a new job site, check if the user has 5+ active job sites and is not on premium. If so, block creation and show a modal prompting them to upgrade with a button to the Stripe checkout."

> **Prompt:** "Walk me through the complete payment flow, step by step:
> 1. The user clicks 'Upgrade to Premium': what happens?
> 2. They enter their card on Stripe's page: what happens?
> 3. The payment succeeds: what happens?
> 4. The webhook arrives at my app: what happens?
> 5. The user comes back to the app: what do they see?
> 6. One month later, Stripe charges them again: what happens?
> 7. The user cancels: what happens?
> 8. The payment fails: what happens?"

> **Prompt:** "I need to test Stripe webhooks locally. Walk me through: installing the Stripe CLI, logging in, forwarding webhook events to my local Next.js app running on localhost:3000, and triggering a test event to verify it works. I've never used a CLI tool beyond Git."

> **Prompt:** "I just added Stripe subscription payments. What are the most common payment integration bugs I should check for? Be specific."

> **Prompt:** "Run all tests. Then verify as a free user: create clients, job sites (confirm the limit at 5), quotes, and a PDF. Then verify as a premium user: same features plus unlimited job sites. Confirm nothing is broken by the Stripe integration."

## Chapter 11: Going Live

> **Prompt:** "My Next.js + Supabase + Stripe app needs these environment variables in production. List every variable I need, where to find each value, and whether it should be the same as development or different:
> - Supabase URL and keys
> - Stripe API keys (live mode, not test mode!)
> - Stripe webhook secret
> - Any Next.js-specific variables
>
> Then show me how to add them in the Vercel dashboard."

> **Prompt:** "I bought the domain [yourdomain.com]. Walk me through connecting it to my Vercel project step by step. I've never configured DNS before."

> **Prompt:** "I'm switching my Stripe integration from test mode to live mode. Walk me through: what keys to change, where to change them, how to verify that the live webhook endpoint works, and what to test to make sure real payments are processed correctly."

> **Prompt:** "I'm about to launch my CRM. Is there anything else I should check before going live? Security, performance, legal (privacy policy, terms of service), anything I might have missed?"

> **Prompt:** "How do I set up basic monitoring for my Next.js + Supabase + Stripe app on Vercel? I want to be notified by email when: a function throws an error, a database query fails, or a Stripe payment fails. What's the simplest setup?"

> **Prompt:** "Set up error notifications for my Next.js + Vercel app. I want to be emailed when a server error occurs, when a Vercel deployment fails, and when Supabase has connection issues. What are the simplest options for each?"

## Chapter 12: When Things Break

> **Prompt:** "I have a Next.js + Supabase CRM that generates PDF quotes. When generating a PDF for a quote with 15+ line items, the page shows a blank white screen. Quotes with fewer items work fine. Here's the error from the browser console: [paste the error]. What's likely wrong and how do I fix it?"

> **Prompt:** "Don't fix the symptom. Explain what this error means, what's causing it at the root, and what the correct approach should be. I've tried fixing it twice and each fix created new bugs."

> **Prompt:** "Something is wrong with my app but I don't see an error in the browser. Walk me through how to check the Vercel function logs and the Supabase logs. I've never read server logs before. Explain what I'm looking at."

> **Prompt:** "Here are the Vercel function logs from the last 10 minutes: [paste]. And here are the Supabase logs: [paste]. Something is wrong, users can't create job sites. What do these logs tell you?"
