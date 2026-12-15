# Govind Tours CRM

A responsive, role-based CRM workspace for **Govind Tours** built with **React 18**, **Vite 6**, and **Supabase**.

## Modules

- **Dashboard** — Role-scoped metrics, recent enquiries, and upcoming operational work
- **Leads** — Enquiry tracking, owner assignment, status workflow, and CSV export
- **Customers** — Customer profiles and booking history
- **Visa Management** — Visa applications, travel dates, and document status
- **Air Tickets** — Flight bookings, PNRs, routes, and ticket status
- **Holiday Packages** — Tour itineraries, pricing, and package availability
- **Accounts & Payments** — Receipts, vendor payments, and collection tracking *(Admin only)*
- **Vendors** — Supplier directory and status management
- **Staff & HR** — Team roles, departments, and employee status *(Admin only)*
- **Reports & Analytics** — Live module counts and printable summary *(Admin only)*
- **Integrations** — Upcoming service connections (WhatsApp, Email, Google Calendar, GDS)
- **Settings & Profile** — Company profile *(Admin editable)* and per-role profile management

## Role-Based Access Control (RBAC)

Authentication uses role-based sign-in with salted SHA-256 verification and persistent sessions:

- `admin` — Full access to all 12 modules, financials, HR, reports, and company settings
- `visa` — Dashboard, Leads, Customers, Visa Management, and Profile settings
- `air` — Dashboard, Leads, Customers, Air Tickets, and Profile settings
- `packages` — Dashboard, Leads, Customers, Holiday Packages, and Profile settings
- `general` — Operational modules (including Vendors and Integrations) without financial, HR, or reporting access

## Prerequisites

- Node.js 20+ (Node.js 22 recommended)
- `pnpm` (or `npm` for CI/hosting builds)
- A Supabase project

## Setup

1. **Environment variables (`.env`):**

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   *(Vite is configured in `vite.config.js` to accept both `NEXT_PUBLIC_*` and `VITE_*` prefixes.)*

2. **Create database tables:**

   Open your **Supabase Dashboard → SQL Editor** and run `supabase/schema.sql`. This creates all 10 CRM tables, configures RLS policies, and seeds initial records.

3. **Install & run locally:**

   ```powershell
   pnpm install
   pnpm dev
   ```

## Production Build & Deployment

```powershell
pnpm build
```

Static production assets are generated in `dist/` (`dist/index.html` and `dist/assets/*`).

### Hostinger Deployment Settings
- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Entry file:** *(empty)*

## Documentation

- [Features Index](READMEs/FEATURES.md)
- [Supabase & RBAC Architecture](docs/supabase-and-rbac-auth.md)
