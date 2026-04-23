# CHEMECR-WEBSITE

Website for ChemE Car stuff to happen.

Stack: Next.js with Supabase (magic-link auth, tasks, daily check-ins). Deploy on [Vercel](https://vercel.com) by importing [this repository](https://github.com/jahyunk00/CHEMECR-WEBSITE).

## Before Vercel

1. In [Supabase](https://supabase.com), create a project and run `supabase/schema.sql` in the SQL Editor.
2. **Authentication → Providers → Email**: enable; use magic link as needed for your workflow.
3. **Authentication → URL configuration**: set **Site URL** to your Vercel URL (and `http://localhost:3000` for local dev). Under **Redirect URLs**, add:
   - `http://localhost:3000/auth/callback`
   - `https://<your-vercel-domain>/auth/callback`

## Vercel

1. [New Project](https://vercel.com/new) → import `jahyunk00/CHEMECR-WEBSITE`.
2. Framework preset: **Next.js** (default).
3. **Environment variables** (from Supabase Project Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Redeploy after changing env vars or Supabase auth URLs.

## Local

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

More detail: `SCAFFOLD.txt`.
