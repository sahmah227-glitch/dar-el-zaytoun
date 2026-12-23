# Restaurant Website Template

A production-ready restaurant website: a striking Arabic-first (RTL) storefront, a real online
reservation system backed by MongoDB, and a password-protected admin panel a non-technical owner can
actually use.

Built as a reusable product: restaurant content (brand, menu, opening hours, contact details, images)
lives in the database and is managed from the admin panel, not hard-coded in components.

![Home page](docs/screenshots/home-desktop.jpg)

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, JavaScript (no TypeScript) |
| Styling | Tailwind CSS 3, custom design tokens |
| Database | MongoDB + Mongoose |
| Validation | Zod (shared by client and server) |
| Runtime | Node.js (Next.js server + API route handlers) |
| Fonts | Google Fonts: Aref Ruqaa, El Messiri, Cairo, Cormorant Garamond |

## Features

**Storefront**
- Arabic-first RTL layout, mobile-first and responsive down to 360px.
- Home page with hero, story, featured dishes, opening hours and location card.
- Menu with category filters, instant search (Arabic and English), and a detail page per dish.
- Contact page with address, phone/WhatsApp, opening hours and an embedded map.

**Reservations**
- Booking form with date, time slot, party size and notes; time slots are generated from the
  restaurant's real opening hours (including windows that cross midnight).
- Validation on both sides: Zod on the server (authoritative) and the same rules in the browser for
  instant feedback. Rejects past dates, closed days, out-of-hours slots, invalid Egyptian mobile
  numbers and duplicate bookings.
- Every booking gets a unique reference code (`DZ-XXXXX`) and a shareable confirmation page.
- Simple in-memory rate limiting on the public booking endpoint.

**Admin panel** (`/admin`, password protected)
- Dashboard with totals: all bookings, today, awaiting confirmation, upcoming guests.
- Reservation list with filters, confirm / cancel / restore actions, notes, and mobile-friendly cards.
- Dish management: add, edit, hide/show dishes, mark as featured, all reflected on the site instantly.
- Session is an HMAC-signed HttpOnly cookie (8 hours); password and secret come from env vars.

**Engineering**
- Content and data access separated: `data/` holds seed content, `lib/` holds models and queries.
- Idempotent seed script (`npm run seed`) so the demo restaurant can be re-created at any time.
- Accessibility: keyboard focus styles, labelled form fields, `prefers-reduced-motion` respected.
- SEO basics: per-page metadata, Open Graph tags, `robots: noindex` on admin and confirmation pages.

## Screenshots

| Menu | Reservation |
| --- | --- |
| ![Menu](docs/screenshots/menu-desktop.jpg) | ![Reservation](docs/screenshots/reservation-desktop.jpg) |

| Admin dashboard | Mobile |
| --- | --- |
| ![Admin](docs/screenshots/admin-desktop.jpg) | ![Mobile home](docs/screenshots/home-mobile.jpg) |

## Getting started

### 1. Requirements

- Node.js 20 or newer
- A MongoDB database (local, Docker, or MongoDB Atlas)

### 2. Install

```bash
npm install
cp .env.example .env.local
```

### 3. Environment variables

```env
MONGODB_URI=mongodb://127.0.0.1:27017/dar_el_zaytoun
ADMIN_PASSWORD=change-me
AUTH_SECRET=a-long-random-string
```

### 4. Run MongoDB

Local install: follow the [MongoDB Community guide](https://www.mongodb.com/docs/manual/installation/).
Docker is the quickest option:

```bash
docker run -d --name restaurant-mongo -p 27017:27017 -v restaurant_data:/data/db mongo:7
```

### 5. Seed and run

```bash
npm run seed        # dishes only
npm run seed:demo   # dishes + 9 sample reservations
npm run dev         # http://localhost:3000
```

The admin panel is at `/admin` — use the `ADMIN_PASSWORD` from your `.env.local`.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run seed` | Upsert the demo menu into MongoDB |
| `npm run seed:demo` | Seed the menu plus sample reservations |

## Project structure

```
app/
  api/                        route handlers (bookings, admin auth, dishes)
  page.jsx                    home
  menu/page.jsx               menu with filters and search
  menu/[id]/page.jsx          dish detail
  reserve/page.jsx            booking form
  reserve/confirmation/[ref]  booking confirmation
  admin/page.jsx              admin panel
  contact/page.jsx            contact and map
components/                   header, footer, cards, forms, admin panels
data/restaurant.js            demo restaurant content (seed source)
lib/
  db.js                       cached Mongoose connection
  models/                     Reservation and Dish schemas
  reservations.js             booking queries and statistics
  dishes.js                   menu queries, validation and CRUD
  validation.js               Zod schemas and business rules
  auth.js                     signed admin session
  hours.js, format.js, ref.js helpers
scripts/seed.js               database seeding
docs/screenshots/             README images
```

## Deploying (free tier)

1. **Database** — create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a
   database user, allow access from `0.0.0.0/0`, and copy the connection string.
2. **App** — push the repository to GitHub, then import it on [Vercel](https://vercel.com/new).
3. **Environment variables** in Vercel: `MONGODB_URI`, `ADMIN_PASSWORD`, `AUTH_SECRET`.
4. **Seed production** — run `MONGODB_URI="<atlas-uri>" npm run seed` once from your machine.
5. Deploy. Vercel builds with `npm run build` automatically.

## Customising for another restaurant

- Change brand, copy, hours and contact details in the admin panel (or in `data/restaurant.js` before
  the first seed).
- Replace images in `public/images/` (dishes are 4:3, 1200×900).
- Theme colours live in `tailwind.config.mjs`.

## License

MIT — see [LICENSE](LICENSE).
