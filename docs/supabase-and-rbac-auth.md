# Supabase Integration & Role-Based Authentication

## Overview
Govind Tours CRM has been upgraded from an in-memory demo workspace to a **Supabase-backed CRM** with **role-based authentication** for 5 distinct user roles, persistent user/company profiles, and full CRUD operations across all modules.

## Architecture
- **Vite Configuration ([vite.config.js](../vite.config.js)):** Configures `envPrefix: ["VITE_", "NEXT_PUBLIC_"]` so the existing `.env` keys (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) are exposed to the client.
- **Supabase Client ([src/lib/supabase.js](../src/lib/supabase.js)):** Initializes `@supabase/supabase-js` safely and exports `isSupabaseConfigured`.
- **Database Schema ([supabase/schema.sql](../supabase/schema.sql)):** Defines 10 tables (`leads`, `customers`, `visa_applications`, `air_tickets`, `holiday_packages`, `accounts_payments`, `vendors`, `staff_hr`, `company_settings`, `user_profiles`), enables RLS, and seeds initial records.
- **Authentication & RBAC ([src/lib/auth.js](../src/lib/auth.js)):**
  - Verifies credentials against 5 hardcoded accounts using salted SHA-256 hashes (`crypto.subtle.digest`) so plaintext passwords are not stored in source code.
  - Persists session state in `localStorage` (`gt_crm_session_v1`) and supports logout from both the sidebar and topbar user menu.
  - Enforces tab visibility, dashboard metrics, delete permissions, and company-settings editability per role.
- **CRM Data Service ([src/lib/crmService.js](../src/lib/crmService.js)):** Handles all Supabase queries, inserts, updates, status changes, deletes, and profile/settings upserts.

## Role-Based Access Control (RBAC)
| Role | Accessible Modules | Special Restrictions |
| :--- | :--- | :--- |
| **Admin** | All 12 tabs | Full access including Financials, Staff & HR, Reports, and Company Settings |
| **Visa Executive** | Dashboard, Leads, Customers, Visa Management, Settings | Profile-only in Settings |
| **Air Executive** | Dashboard, Leads, Customers, Air Tickets, Settings | Profile-only in Settings |
| **Packages Executive** | Dashboard, Leads, Customers, Holiday Packages, Settings | Profile-only in Settings |
| **General** | Dashboard, Leads, Customers, Visa, Air Tickets, Packages, Vendors, Integrations, Settings | Excludes Accounts & Payments, Staff & HR, Reports & Analytics, and record deletion |
