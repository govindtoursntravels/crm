# Devlog — Automatic Lead-to-Service Sync

**Date:** 2026-12-29  
**Status:** Built & verified (`pnpm build` green)

## What Changed
Previously, selecting `Visa Service`, `Air Service`, `Holiday Package Service`, or `Passport Service` in the Lead form only saved a row in `leads`. Now, `Leads` automatically mirrors into the matching service module!

## How It Works Under the Hood
- **Deterministic Linked IDs:** Instead of requiring a brand-new foreign key column in Supabase, each synced service record uses `<PREFIX>-<lead.id>` (e.g. `VISA-LD-1024`, `TKT-LD-1024`, `PKG-LD-1024`, `PASS-LD-1024`).
- **Non-Destructive Updates (`syncLeadToService`):** When you edit a Lead, `crmService.js` fetches the existing linked service record (if any) and merges updated Lead fields (`name`, `contact`, `owner`, `date`, `notes`) without wiping out service-specific details like `country`, `pnr`, `route`, or `status`.
- **Service Type Switching:** If a Lead's service changes (e.g. from `Visa Service` to `Passport Service`), the old linked record is cleaned up and a new one is upserted in the new service table.
- **Instant UI Sync (`applyLeadSyncToState`):** `src/main.jsx` updates React state for both `Leads` and the target service tab right away—no manual refresh needed.
- **Existing Leads Backfill:** Added `resolveLeadServiceTab()` for legacy service names (`Schengen Visa`, `Dubai Holiday`, etc.) and created `supabase/sync_existing_leads.sql` (`ON CONFLICT (id) DO NOTHING`) to safely sort all existing leads into their respective service tables.
