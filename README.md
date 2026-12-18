# CaterPro

**CaterPro** is a catering service management platform. Customers browse catering packages from local caterers, book one
for their event and pay online once the caterer accepts. Catering managers run their packages, bookings and event
calendar from their own dashboard, and admins oversee users, packages, bookings and payments across the platform.

This repository is the web client. The REST API lives in
[CaterPro-server](https://github.com/mayeendu/CaterPro-server).

**Live site:** https://caterpro-seven.vercel.app  
**Live API:** https://caterpro-api.vercel.app

## Key features
- **Package catalogue.** Search packages, filter by category and price range, sort by newest or price, and page through
  results. Each package page shows photos, the menu by course, the caterer, reviews and a live price for your guest count.
- **Booking flow.** Book a package for a date, guest count and location. The caterer accepts or declines; an accepted
  booking gets a downloadable PDF quotation, and the customer pays it online with Stripe. The booking then moves through
  preparation, in progress and completed.
- **Three dashboards by role.** Customers see their bookings, payments, wishlist and profile. Catering managers manage
  packages and their menus, respond to bookings, track events on a calendar and see their earnings. Admins manage
  customers and caterers (deactivate or reactivate), categories, every package and booking, and all transactions. Every role has a profile
  page to update name, phone and photo, and to change the password.
- **Problem reports.** Customers and caterers can report a problem with a booking. Admins see reported bookings in
  their own tab, reply with what was done, and the reporter is notified.
- **Charts and stats** on each dashboard overview (bookings by status, revenue over time).
- **CaterPro Assistant.** A chat helper, powered by Google Gemini, that finds packages for a described event and works out
  the total for a guest count.
- **Reviews** for completed, paid bookings, shown on the package page and the home page.
- **Wishlist** of saved packages, with a note when a saved package is no longer available.
- **Notifications** in the app for every booking change, and by email when SMTP is set up on the server.
- **Accounts** with email and password or Google sign-in. Private routes send signed-out visitors to the login page and
  back again afterwards; sessions survive a page refresh.
- Responsive from phone to desktop.

## Tech and npm packages
| Package | Used for |
| --- | --- |
| `next`, `react`, `react-dom` | App Router pages, server components and streaming |
| `typescript` | Types across the app |
| `tailwindcss`, `@tailwindcss/turbopack`, `tw-animate-css` | Styling |
| `shadcn`, `@base-ui/react`, `class-variance-authority`, `lucide-react` | UI components and icons |
| `better-auth` | Sign-up, sign-in, Google OAuth, sessions and the JWT the API verifies |
| `mongodb` | BetterAuth's database adapter and the seed scripts |
| `@vercel/functions` | Releases idle MongoDB connections before a Vercel function pauses |
| `@tanstack/react-query` | Fetching and caching API data |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `recharts` | Dashboard charts |
| `motion` | Small animations on the home page |
| `sonner` | Toast messages |
| `babel-plugin-react-compiler` | React Compiler |
| `eslint`, `eslint-config-next` | Linting |

## Run locally
1. Start [CaterPro-server](https://github.com/mayeendu/CaterPro-server) on port 5000, with the same `MONGODB_URI` and
   `DB_NAME`.
2. Then:
   ```bash
   npm install
   cp .env.example .env.local   # fill in the values
   npm run dev
   ```
3. Open http://localhost:3000.

## Environment variables
| Variable | What it is |
| --- | --- |
| `BETTER_AUTH_SECRET` | Long random string that signs sessions |
| `BETTER_AUTH_URL` | This site's own URL (`http://localhost:3000`, or the live URL) |
| `MONGODB_URI`, `DB_NAME` | The database shared with the API |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in. Optional: without them the Google button is hidden |
| `NEXT_PUBLIC_API_URL` | The API's base URL |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Used only by `npm run seed:admin` |
| `DEMO_PASSWORD` | Used only by `npm run seed:demo` |

## Seeding
Run these once against a new database, in this order. Running them again is safe.
```bash
# in CaterPro-server
npm run seed:categories
# here
npm run seed:admin   # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD, or promotes that account
npm run seed:demo    # optional: 3 demo caterers with 8 packages and a demo customer, all using DEMO_PASSWORD
```
Passwords need 8 to 64 characters with an uppercase letter, a lowercase letter and a number. The demo accounts are
`karim.kitchen@example.com`, `nadia.table@example.com`, `grill.gather@example.com` (caterers) and
`customer.demo@example.com` (customer). No reviews or bookings are seeded.

## Scripts
| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run seed:admin` / `npm run seed:demo` | See Seeding |

## Deploying
Deploy to Vercel as a Next.js project and set the variables above in the project settings, with `BETTER_AUTH_URL` set to
the live URL. For Google sign-in, add `https://<live-site>/api/auth/callback/google` as an authorised redirect URI in
Google Cloud. Sign-in works on that URL only (preview URLs are not trusted origins). The API's deploy steps are in the
[CaterPro-server README](https://github.com/mayeendu/CaterPro-server#deploying-vercel).
