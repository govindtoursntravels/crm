# Govind Tours CRM – Frontend UI package

This is a frontend-only React + Vite package prepared from the previously shared demo frontend, with the requested UI changes:

- Dashboard layout retained.
- Leads page: selectable field filter (Lead ID, Name, Contact, Interested Service, Source, Assigned To, Status, Created) and matching text input.
- Add Lead: Service / Type, Lead Source, and Assigned To dropdowns with the requested options; Notes text area.
- Replaced the Customers navigation/page with Passport Service and sample passport application records.
- Notes text areas on New Visa File, New Ticket, and Add Package forms.

## Run locally

1. Install Node.js LTS.
2. Open a terminal in this folder (the folder containing `package.json`).
3. Run `npm install`.
4. Run `npm run dev` and open the local URL printed by Vite.
5. Run `npm run build` to create the production `dist` folder.

## Important integration note

This package is a frontend UI starter/demo, not the currently deployed Supabase-connected CRM source. The sample data and UI state are local/in-memory only. Before using it to replace a live deployment, connect each form/list to your existing Supabase schema, map the Notes field to database columns, implement authentication/permissions and test against a backup/staging environment. No Supabase credentials or schema migrations are included. Do not overwrite the live CRM until integration and testing are complete.
