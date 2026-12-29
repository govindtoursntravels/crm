# Lead-to-Service Module Synchronization

## Overview
Creating, updating, or deleting a Lead automatically syncs a linked record into its corresponding service module (`Visa Management`, `Air Tickets`, `Holiday Packages`, or `Passport Service`) in both Supabase and local React state.

## Service Mapping
- `Visa Service` → `Visa Management` (`visa_applications`, ID: `VISA-<lead.id>`)
- `Air Service` → `Air Tickets` (`air_tickets`, ID: `TKT-<lead.id>`)
- `Holiday Package Service` → `Holiday Packages` (`holiday_packages`, ID: `PKG-<lead.id>`)
- `Passport Service` → `Passport Service` (`passport_services`, ID: `PASS-<lead.id>`)

## Implementation (`src/lib/crmService.js`, `src/main.jsx`)
- `syncLeadToService(lead, previousService)`:
  - Checks if `previousService` mapped to a different module; if so, removes the old linked record.
  - Queries any existing linked record in the target table so service-specific fields (`country`, `route`, `airline`, `pnr`, `amount`, `destination`, `status`) are preserved on Lead edits.
  - Upserts the synced record via `onConflict: "id"`.
- `deleteSyncedLeadService(lead)`: Removes the linked service record when a Lead is deleted.
- `applyLeadSyncToState(baseData, sync)` in `src/main.jsx`: Immediately updates React state for both `Leads` and the target/previous service tab.
- `resolveLeadServiceTab(service)`: Matches both exact dropdown values and legacy service names (e.g., `Schengen Visa`, `Dubai Holiday`, `Air Ticket`).
- [supabase/sync_existing_leads.sql](file:///c:/Users/SIS/Documents/nxrth/govind_tours/crm/govind-tours-crm/supabase/sync_existing_leads.sql): One-time non-destructive SQL backfill (`ON CONFLICT (id) DO NOTHING`) to sort all existing leads in Supabase into their respective service tables.
