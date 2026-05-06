# Fitness System

Hybrid training tracker. 97kg → 82kg lean. Sub-5:00 min/km pace.

Two-phase aggressive cut, photo-based food logging, weekly running + strength protocol, persistent database.

**To deploy: read [DEPLOY.md](./DEPLOY.md)**

## Stack

- Next.js 14 (App Router)
- Supabase Postgres
- Anthropic Claude API (Sonnet 4) for vision analysis
- Tailwind + Framer Motion + Recharts
- Deployed on Vercel free tier

## Local dev

```bash
npm install
cp .env.example .env.local
# fill in your keys
npm run dev
```
