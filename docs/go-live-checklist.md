# Go-Live Checklist

Use this checklist before launching the CRM to real users. Every item. No exceptions.

## Environment Variables

- [ ] All variables from `.env.example` are set in Vercel (Settings → Environment Variables)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` points to the **production** Supabase project
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` is the production anon key (not dev)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is the production service role key
- [ ] `STRIPE_SECRET_KEY` starts with `sk_live_` (not `sk_test_`)
- [ ] `STRIPE_PRICE_ID` is the live-mode price (not test-mode)
- [ ] `STRIPE_WEBHOOK_SECRET` is the signing secret for the **production** webhook endpoint
- [ ] `NEXT_PUBLIC_APP_URL` is set to your production domain (e.g. `https://yourdomain.com`)

## Supabase

- [ ] Using a production Supabase project (or upgraded from free tier if needed)
- [ ] All migrations have been run (`000_create_tables.sql`, `001_enable_rls.sql`, `002_profiles_table.sql`)
- [ ] RLS is enabled on **every** table — verify in Dashboard → Table Editor → each table shows "RLS enabled"
- [ ] Email confirmation is enabled in Authentication → Settings → Email Auth
- [ ] No test data left in production tables
- [ ] Monitor connection limits in Settings → Usage (free tier: 50 concurrent)

## Stripe

- [ ] Stripe account setup is complete (business details, bank account for payouts)
- [ ] API keys switched from test mode to live mode
- [ ] Webhook endpoint URL points to production domain (`https://yourdomain.com/api/stripe/webhook`)
- [ ] Webhook signing secret updated in Vercel after creating the live endpoint
- [ ] Test with a real card: make a payment, verify webhook updates database, then refund

## Domain & SSL

- [ ] Custom domain configured in Vercel (Settings → Domains)
- [ ] DNS records added at your registrar (check with `nslookup yourdomain.com`)
- [ ] HTTPS works — padlock icon visible in browser
- [ ] Old `*.vercel.app` URL redirects to custom domain (Vercel does this automatically)

## Functional Tests

- [ ] **Signup**: new user can register with email and password
- [ ] **Login**: registered user can log in and sees their dashboard
- [ ] **Create client**: add a client, verify it appears in the list
- [ ] **Create job site**: add a job site linked to a client
- [ ] **Create quote**: add a quote with line items
- [ ] **PDF export**: download a quote as PDF, verify it opens correctly
- [ ] **Payment**: complete a Stripe checkout, verify subscription activates
- [ ] **Data isolation**: log in as a second user, confirm they see none of the first user's data
- [ ] **Mobile**: open the app on a real phone, test navigation, forms, PDF download
- [ ] **Error handling**: what does the user see if the database is temporarily unreachable?

## Monitoring

- [ ] Vercel deployment failure notifications enabled (Settings → Notifications)
- [ ] Vercel function error alerts configured
- [ ] Supabase dashboard bookmarked — check connections, auth events, DB health
- [ ] Stripe dashboard notifications enabled for failed payments
- [ ] (Optional) Error tracking service like Sentry configured

## Security

- [ ] Security headers are set in `next.config.ts` (X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- [ ] No API keys or secrets committed to Git (check with `git log --all -p | grep sk_live` — should return nothing)
- [ ] Service role key is only used server-side, never exposed to the browser

## Post-Launch

- [ ] Test with one real user (not yourself) — watch them use the app without guidance
- [ ] Note every moment of confusion or hesitation
- [ ] Fix UX issues before adding new features
