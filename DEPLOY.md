# Fitness System — Deployment Guide

Goal: get this running on your phone with a real database, in ~15 minutes.

## What you're deploying

- **Next.js app** on Vercel (free tier)
- **Supabase Postgres** for persistent storage (free tier, 500MB)
- **Anthropic API** for photo-based food analysis
- **PWA** so you install it on your iPhone home screen like a native app

Total cost: **$0/month** unless you analyze hundreds of food photos a day. Realistic API cost: ~$1–3/month.

---

## Step 1 — Set up Supabase (3 min)

1. Go to https://supabase.com and sign up (use GitHub or Google)
2. Click **New Project**. Pick any name. Set a database password and save it somewhere.
3. Choose the region closest to you
4. Wait ~1 min for it to provision
5. Once ready, go to **SQL Editor → New query**, paste the contents of `supabase-schema.sql`, click **Run**
6. Go to **Settings → API**. Copy these two values, you'll need them:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public key** (long string starting with `eyJ`)

## Step 2 — Get an Anthropic API key (1 min)

1. Go to https://console.anthropic.com/
2. Sign up / log in
3. **Settings → API Keys → Create Key**
4. Copy it (starts with `sk-ant-...`). Save it. You won't see it again.
5. Add $5–10 of credit at **Plans & Billing**. This will last months.

## Step 3 — Push to GitHub (3 min)

You need a GitHub account. If you don't have one: https://github.com/signup

```bash
# In the project folder:
cd fitness-app
git init
git add .
git commit -m "first commit"

# Create a new empty repo on github.com (call it 'fitness-system'), then:
git remote add origin https://github.com/YOUR_USERNAME/fitness-system.git
git branch -M main
git push -u origin main
```

## Step 4 — Deploy to Vercel (3 min)

1. Go to https://vercel.com and sign up with GitHub
2. Click **Add New → Project**
3. Import your `fitness-system` repo
4. Before clicking Deploy, expand **Environment Variables** and add three:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | your `sk-ant-...` key |
| `NEXT_PUBLIC_SUPABASE_URL` | your `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your `eyJ...` key |

5. Click **Deploy**. Takes ~2 min.
6. When done, you get a URL like `fitness-system-yourname.vercel.app`

## Step 5 — Install on iPhone (30 sec)

1. Open the Vercel URL in **Safari** on your iPhone
2. Tap the Share button → **Add to Home Screen**
3. Done. Now it opens fullscreen like a native app.

---

## Updating the app later

Any change you make → push to GitHub → Vercel auto-deploys. No manual deploys.

```bash
git add .
git commit -m "what changed"
git push
```

## Custom domain (optional)

Vercel → your project → **Settings → Domains**. Add any domain you own. Free with HTTPS.

---

## Troubleshooting

**"Photo analysis failed"** → Check your `ANTHROPIC_API_KEY` env var on Vercel and make sure your Anthropic account has credit.

**"Loading" forever** → Check Vercel function logs (Vercel → your project → Logs). Usually a Supabase URL/key typo.

**Data not saving** → Confirm you ran the SQL schema. Go to Supabase → Table Editor → you should see `daily_logs`.

---

## Privacy note

This is a single-user app. The Supabase Row Level Security policy is wide open (`Allow all`). That's fine because nobody knows your Vercel URL except you. If you ever share the URL, add real auth — happy to help with that later.
