# Devlog — 2026-12-15: Goodbye Demo State, Hello Supabase & Role-Based Login!

Grab a coffee — Govind Tours CRM just graduated from a browser-only demo into a proper multi-role, database-backed workspace!

## What Changed Under the Hood
When we first cracked open `src/main.jsx`, everything lived in a single `initialData` object in React state. Refresh the page? Poof — all your leads and visa updates vanished. And everyone shared the same "Team member" badge.

Here is what we wired up today:
1. **Vite + Supabase Bridge (`vite.config.js` & `src/lib/supabase.js`):** Your `.env` uses `NEXT_PUBLIC_*` keys, which Vite ignores by default. Adding `envPrefix: ["VITE_", "NEXT_PUBLIC_"]` in `vite.config.js` fixed that cleanly without touching `.env`.
2. **10-Table SQL Schema (`supabase/schema.sql`):** Created idempotent DDL + seed data for `leads`, `customers`, `visa_applications`, `air_tickets`, `holiday_packages`, `accounts_payments`, `vendors`, `staff_hr`, `company_settings`, and `user_profiles`, with RLS enabled.
3. **5-Role Auth & RBAC (`src/lib/auth.js`):** Built a salted SHA-256 login flow using the browser's `crypto.subtle.digest` API — no plaintext passwords sitting in the bundle! Each of the 5 roles (`Admin`, `Visa Executive`, `Air Executive`, `Packages Executive`, `General`) gets its own scoped sidebar, dashboard metrics, and permissions, plus clean logout from both the sidebar and topbar dropdown.
4. **Full CRUD (`src/lib/crmService.js` & `src/main.jsx`):** Added Create, Read, Update, inline Status changes, and Delete (for authorized roles), plus live `SettingsPage` persistence for both Company Profile (Admin-only) and My Profile (all users).

## Quick Hiccup & Fix
Running `pnpm build` initially tripped over a placeholder in `pnpm-workspace.yaml` (`esbuild: set this to true or false`). Flipping that to `esbuild: true` unblocked `esbuild` and `vite build` sailed through in ~2.3 seconds!

Next up: run `supabase/schema.sql` in the Supabase SQL Editor and sign in with any of the 5 role accounts.
