# Restaurant Website

A full stack restaurant website: an Arabic-first (RTL) storefront, a working reservation system on
MongoDB, and a password protected admin panel a non-technical owner can run.

Everything about the restaurant (name, logo, colours, menu, opening hours, address, contact details,
social links, homepage copy) lives in the database and is edited from the admin panel. The code stays
generic, so the same project can be re-branded for another restaurant without touching components.

![Home page](docs/screenshots/home-desktop.jpg)

[Watch the home page scroll](docs/home-scroll.mp4) (14 seconds, desktop).

## Stack

| Layer | Choice |
| --- | --- |
| Client | Next.js 15 (App Router), React 19, JavaScript (no TypeScript) |
| Styling | Tailwind CSS 3 with custom design tokens |
| State | Redux Toolkit (dish picks cart, reservation draft) |
| API | Node.js + Express 4 (explicit, separate server) |
| Database | MongoDB + Mongoose 8 |
| Validation | Zod (shared rules, enforced on the server) |
| Fonts | Noto Kufi Arabic (headings), Cairo (body), Space Mono (numbers/latin) |

## Architecture

This is a monorepo with two applications and one shared dev command.

```
restaurant-site/
├── client/                     Next.js storefront + admin UI
│   ├── app/                    routes (App Router)
│   ├── components/             UI components
│   ├── lib/                    API client, Redux store, helpers
│   └── data/                   bundled defaults (fallback + seed source)
├── server/                     Express API
│   └── src/
│       ├── routes/             route table
│       ├── controllers/        request handling
│       ├── lib/models/         Mongoose schemas
│       ├── lib/                queries, validation, auth, hours
│       ├── middleware/         admin guard, error handler
│       └── seed.js             database seeding
└── package.json                workspaces + single dev script
```

**Request flow.** The client never touches MongoDB. Server components call the API through
`client/lib/api.js`, and browser components call it with `credentials: "include"` for the admin cookie.
The Express server owns validation, business rules and persistence. The one route that stays in Next
(`POST /api/revalidate`) is not business logic: it invalidates the Next cache after the API reports a
write.

**Caching.** Public pages use Incremental Static Regeneration (`/` at 60s, `/menu`, dish pages and
`/contact` at 300s). Booking, confirmation and admin pages are dynamic. When the admin saves a dish or
a setting, Express calls the revalidation endpoint with the affected tags, so the change shows on the
site immediately instead of waiting for the window to expire.

**State.** Redux Toolkit holds the dish picks cart and the reservation draft (in memory only, it contains
a name and a phone number). The cart persists
in `localStorage` under a versioned key with a small migration, and is rehydrated after mount so
server and client markup always match.

**Animation.** CSS transitions and `IntersectionObserver` only, no animation library: header that
shrinks on scroll, light parallax on section images, reveal on scroll, card lift on hover, animated
page transitions. Everything is disabled under `prefers-reduced-motion: reduce`.

## Features

**Storefront**
- Arabic-first RTL layout, checked down to 360px wide.
- Home page: hero, story, featured dishes, opening hours, location card.
- Menu with category filters and instant search in Arabic and English, plus a page per dish.
- Contact page with address, phone and WhatsApp, opening hours and a Leaflet + OpenStreetMap map
  (dark tiles, with a local static fallback image so the panel is never empty).

**Reservations**
- Booking form with day/month/year selects, time slots generated from the restaurant's real opening
  hours (including hours that run past midnight), party size and notes.
- Validation on both sides: Zod on the server (authoritative) and the same rules in the browser.
  Rejects past dates, closed days, out of hours slots, invalid Egyptian mobile numbers and duplicates.
- Every booking gets a reference code and a confirmation page that reads the booking from the database.
- In-memory rate limiting on the public booking endpoint.

**Orders** (cash on delivery, no online payment)
- The header cart is a real order flow: dishes go into a Redux Toolkit cart that survives reloads,
  and `/checkout` collects name, phone, delivery address or branch pickup, and notes.
- `POST /api/orders` rebuilds every line from the database, so names and prices are snapshotted on
  the server and the total is calculated there, never trusted from the browser.
- Each order gets a reference code (`DZ-XXXXX`). `/checkout/[ref]` shows the live status, and
  `/track` looks an order up by code.
- Status flow: new -> preparing -> out for delivery (or ready for pickup) -> delivered, plus cancelled.
- In-memory rate limiting on the public order endpoint.

**Admin panel** (`/admin`, password protected)
- Orders section: list with status filters, totals (new, preparing, out for delivery, delivered,
  cancelled, today's orders and today's revenue) and one-click status changes.
- Dashboard with totals: all bookings, today, awaiting confirmation, upcoming guests.
- Reservation list with filters, confirm, cancel and restore.
- Dish management: add, edit, hide, show and delete, reflected on the site immediately.
- **Restaurant settings page**: identity, contact details, address and coordinates, opening hours,
  homepage copy and images, theme colours, social links and booking rules.
- Session is an HMAC signed HttpOnly cookie (8 hours). Password and secret come from environment
  variables.

**Engineering**
- Monorepo with npm workspaces and one `npm run dev` that starts API and client together.
- Validation, error handling and CORS handled once, in Express middleware.
- Idempotent seed script, so the demo restaurant can be rebuilt at any time.
- Accessibility: keyboard focus styles, labelled fields, visible focus rings, reduced motion support.
- SEO: metadata generated from the database, Open Graph tags, `noindex` on admin and confirmation.

## Screenshots

| Menu | Dish |
| --- | --- |
| ![Menu](docs/screenshots/menu-desktop.jpg) | ![Dish](docs/screenshots/dish-desktop.jpg) |

| Reservation | Contact |
| --- | --- |
| ![Reservation](docs/screenshots/reservation-desktop.jpg) | ![Contact](docs/screenshots/contact-desktop.jpg) |

| Reservation confirmation | Admin settings |
| --- | --- |
| ![Confirmation](docs/screenshots/confirmation-desktop.jpg) | ![Admin settings](docs/screenshots/admin-settings-desktop.jpg) |

| Admin reservations | Mobile home |
| --- | --- |
| ![Admin](docs/screenshots/admin-desktop.jpg) | ![Mobile home](docs/screenshots/home-mobile.jpg) |

## Getting started

### Requirements

- Node.js 20 or newer
- MongoDB 6 or newer, local or on MongoDB Atlas

### Install and configure

```bash
npm install

cp server/.env.example server/.env
cp client/.env.example client/.env.local
```

`server/.env`

```env
MONGODB_URI=mongodb://127.0.0.1:27017/restaurant
PORT=4000
CLIENT_ORIGIN=http://localhost:3000
CLIENT_URL=http://localhost:3000
ADMIN_PASSWORD=change-me
AUTH_SECRET=a-long-random-string
REVALIDATE_SECRET=another-long-random-string
```

`client/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
API_URL=http://localhost:4000
REVALIDATE_SECRET=another-long-random-string
SITE_URL=http://localhost:3000
```

### Run MongoDB

```bash
docker run -d --name restaurant-mongo -p 27017:27017 -v restaurant_data:/data/db mongo:7
```

### Seed and start

```bash
npm run seed     # dishes and restaurant settings
npm run dev      # API on :4000 and the site on :3000
```

Open http://localhost:3000 and the admin panel at http://localhost:3000/admin with the
`ADMIN_PASSWORD` from `server/.env`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the API and the client together (concurrently) |
| `npm run dev:server` | API only, with `node --watch` |
| `npm run dev:client` | Client only |
| `npm run build` | Production build of the client |
| `npm run start` | Starts the API |
| `npm run start:client` | Starts the built client |
| `npm run seed` | Seeds dishes and settings |
| `npm run lint` | Runs ESLint on the client (see the note below) |

## API

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | public | Health check |
| `GET` | `/api/settings` | public | Restaurant settings |
| `GET` | `/api/dishes` | public | Menu, optional `?category=` |
| `GET` | `/api/dishes/:slug` | public | One dish |
| `POST` | `/api/reservations` | public | Create a booking |
| `GET` | `/api/reservations/:ref` | public | Booking by reference |
| `POST` | `/api/orders` | public | Create an order (prices come from the database) |
| `GET` | `/api/orders/:ref` | public | Order by reference |
| `GET` | `/api/admin/orders` | admin | Orders plus stats |
| `PATCH` | `/api/admin/orders/:id` | admin | Change order status |
| `POST` | `/api/admin/login` | public | Sets the session cookie |
| `POST` | `/api/admin/logout` | public | Clears the session |
| `GET` | `/api/admin/session` | admin | Session check |
| `GET` | `/api/admin/reservations` | admin | Bookings plus stats |
| `PATCH` | `/api/admin/reservations/:id` | admin | Change status |
| `GET` `POST` | `/api/admin/dishes` | admin | List and create dishes |
| `PATCH` `DELETE` | `/api/admin/dishes/:slug` | admin | Update, hide or delete |
| `PATCH` | `/api/admin/settings` | admin | Update restaurant settings |

## Deploying

A free MongoDB Atlas cluster plus two Vercel projects cover this project. The API runs on Vercel as
a serverless function: `server/api/index.js` exports the same Express app that `server/src/index.js`
listens with locally, so the code is identical in both places.

### 1. Database: MongoDB Atlas

1. Create a free M0 cluster.
2. Create a database user with a strong password.
3. Allow network access from `0.0.0.0/0` (serverless outbound IPs are not fixed).
4. Copy the connection string, for example
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/restaurant?retryWrites=true&w=majority`.

### 2. API project (Vercel)

1. Import the repository, set **Root Directory** to `server` and the framework preset to **Express**.
2. Environment variables: `MONGODB_URI`, `ADMIN_PASSWORD`, `REVALIDATE_SECRET`, `CLIENT_ORIGIN`,
   `CLIENT_URL`. `AUTH_SECRET` is optional and falls back to `ADMIN_PASSWORD`.
3. Deploy, then seed production once from your machine:
   `MONGODB_URI="<atlas-uri>" npm run seed --workspace server`

### 3. Client project (Vercel)

1. Import the same repository, set **Root Directory** to `client` and the framework preset to **Next.js**.
2. Environment variables: `NEXT_PUBLIC_API_URL` and `API_URL` (the API project URL), `REVALIDATE_SECRET`
   (must match the API), `SITE_URL` (the client URL).
3. Deploy, then set `CLIENT_ORIGIN` and `CLIENT_URL` on the API project to the client URL and redeploy.

### Accounts and secrets you will need

- MongoDB Atlas account and a cluster (free M0)
- Vercel account, connected to GitHub
- GitHub repository for the project

Nothing is published from this repository automatically. No accounts are created by the code.

## Customising for another restaurant

- Change brand, copy, colours, hours, contact details and images from `/admin` → Restaurant settings.
- Replace photos in `client/public/images/` (dishes are 4:3, 1200×900).
- Theme defaults live in `client/tailwind.config.mjs`; the live colours come from the settings document.
- Seed data lives in `server/src/data/restaurant.js`.

## Notes and limitations

- **Lint has not been run.** `eslint` and `eslint-config-next` are in `client/package.json`, and the
  `npm run lint` script is wired, but `npm install` kept timing out in the environment this was built
  in, so the linter was never executed. Nothing in this README claims otherwise.
- The rate limiter on the booking endpoint is in memory, which is fine for a single instance. Move it
  to Redis or Mongo if the API is scaled horizontally.
- The map uses OpenStreetMap tiles through Leaflet. If the tile server is unreachable, a local static
  map image is shown instead.

## License

Proprietary, all rights reserved. See [LICENSE](LICENSE). No part of this project may be used, copied,
modified, distributed, hosted or sold, in whole or in part, without prior written permission from the
copyright holder.
