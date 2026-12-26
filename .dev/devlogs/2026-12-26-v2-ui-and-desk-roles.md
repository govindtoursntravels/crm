# Devlog — Porting v2 UI, Desk 1–4 Roles, Remarks & Date Pickers

**Date:** 2026-12-26  
**Status:** Built & verified (`pnpm build` green)

Grab a coffee—we just merged the best parts of the `v2` prototype right into the live Supabase-backed CRM, and cleaned up the user roster while we were at it!

## What We Shipped

1. **Out with the specialized titles, in with `Admin` + `Desk 1`–`Desk 4`:**
   - Swapped out `Visa Executive`, `Air Executive`, `Packages Executive`, and `General` in `src/lib/auth.js` for `admin`, `desk1`, `desk2`, `desk3`, and `desk4` with fresh salted SHA-256 hashes.
   - Added a tiny `.replace(/\s+/g, "")` normalizer in `authenticateRole()` so whether someone types `desk1` or `Desk 1`, it logs them right in.

2. **v2 UI Goodies in the Main App (`src/main.jsx` + `src/styles.css`):**
   - **Passport Service** took the spot of `Customers`, complete with `passportType` (`Fresh`, `Re-issue`, `Tatkaal`), `applicationDate`, and `PASS-` IDs.
   - **Lead Field Filter:** The `Leads` toolbar now has the field-specific filter dropdown + input from `v2` alongside global search and status filtering.
   - **Structured Dropdowns:** `service`, `source`, and `owner` (`Admin`, `Desk 1`–`Desk 4`) in `RecordModal` are now clean `<select>` dropdowns—with a fallback option guard so older seed records don't lose their displayed values.

3. **Remarks / Notes & Native Date Pickers:**
   - Added a full-width **Remarks / Notes** `<textarea>` (`notes`) in `RecordModal` across all CRM data forms (`Boolean(cfg)`), fixing a subtle `v2` bug where checking `title` instead of `moduleName` hid the box on "Add"!
   - Upgraded `date`, `travel`, and `applicationDate` to `<input type="date">`, backed by a `toDateInputValue()` helper that converts legacy `"10 Dec 2026"` strings into `"2026-12-10"` on the fly.

4. **Non-Destructive Supabase Migration (`supabase/update_schema.sql` + `src/lib/crmService.js`):**
   - Created `supabase/update_schema.sql` so existing databases can be updated safely without dropping `customers` or any existing data—creating `passport_services` and adding `notes` to every CRM table.
   - Updated `fetchWorkspaceData` so if a single new table isn't created yet (`PGRST205`), all existing tables still load normally instead of failing the whole `Promise.all`.

## Build Check
Ran `pnpm build` (`vite build`)—all 1,622 modules transformed and bundled cleanly into `dist/`.
