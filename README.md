# Govind Tours CRM — Frontend Demo

A responsive frontend prototype for Govind Tours CRM. It includes the existing dashboard concept and 11 internal modules.

## Included modules

- Dashboard
- Leads
- Customers
- Visa Management
- Air Tickets
- Holiday Packages
- Accounts & Payments
- Vendors
- Staff & HR
- Reports & Analytics
- Integrations
- Settings

## Requirements

- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production-ready static site is generated in `dist/`.

## Manual deployment

1. Run `npm install`.
2. Run `npm run build`.
3. Upload the contents of the `dist/` folder to the document root configured for your CRM subdomain, using your hosting provider's file manager or deployment workflow.
4. Keep a backup of the current live site before replacing any files.
5. Verify the login route and all module navigation after upload.

This is a Vite single-page application. Configure the hosting server to serve `index.html` for application routes if you later add URL-based routing.

## Demo data and limitations

- All records are fictional sample/demo data.
- Add, edit, status changes, and company/profile settings are held in browser memory only. Refreshing the page resets them.
- CSV export and print report are available.
- No Supabase connection, authentication, server API, payment gateway, or third-party integration is included.
- The Integrations page is a placeholder for a future configuration phase.
- No secrets or production credentials are included.

## Branding

The supplied Govind Tours logo is included at `public/govind-tours-logo.webp`.
