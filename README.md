<h1 align="center">The One Dollar Store</h1>

<p align="center">
  <em>A self-contained storefront that ships a new small tool every day for 99 cents.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/next.js-16-000000?style=flat-square&labelColor=0a0a0a&logo=next.js&logoColor=white">
  <img src="https://img.shields.io/badge/typescript-5-3178c6?style=flat-square&labelColor=0a0a0a&logo=typescript&logoColor=white">
  <img src="https://img.shields.io/badge/sqlite-drizzle-003b57?style=flat-square&labelColor=0a0a0a&logo=sqlite&logoColor=white">
  <img src="https://img.shields.io/badge/styling-tailwind%204-38bdf8?style=flat-square&labelColor=0a0a0a&logo=tailwindcss&logoColor=white">
</p>

---

A playful, wooden-shack themed digital storefront. A new useful tool is built
and shipped every day, zipped up, and sold for 99 cents. Tools for programmers,
designers, and everyday computer users.

This is a single self-contained Next.js app: storefront, admin back office, and
file delivery all in one, backed by SQLite and the local filesystem.

## Stack

- **Next.js 16** (App Router) + TypeScript + React 19
- **Tailwind v4** with a custom warm-wood / chalkboard design system
- **Drizzle ORM** over **better-sqlite3** (self-contained, no DB server)
- Custom session auth (hashed tokens, Argon2id) with `admin` / `customer` roles
- Local file storage for uploaded `.zip` tools and cover images
- A `PaymentProvider` seam with a mock provider (drop in Stripe later)

## Getting started

```bash
npm install
cp .env.example .env        # then edit values (see below)
npm run db:migrate          # create the SQLite schema
npm run db:seed             # create the admin user + 16 starter tools
npm run dev                 # http://localhost:3000
```

### Environment (`.env`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite file path (default `./data/store.db`) |
| `STORAGE_DIR` | Directory for uploaded zips + covers (default `./storage`) |
| `SESSION_SECRET` | Long random string |
| `PAYMENT_PROVIDER` | `mock` (default). `stripe` is reserved for later. |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` | Used only by `db:seed` to create the first admin |

The seeded admin uses `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from `.env`.
Set a real password there before running `npm run db:seed` anywhere other than a
local demo.

## How it works

- **Storefront** (`/`, `/tools`, `/tools/[slug]`): browse the crate-grid catalog,
  filter by aisle, and open a tool to buy it for 99 cents.
- **Mock checkout**: `Buy` creates a pending order, the checkout page completes a
  fake payment, and the tool lands in your **library** (`/library`) to download.
- **Downloads** are streamed through `/api/download/[productId]` and gated: only
  the buyer (or an admin) can fetch a tool's zip. Files are stored under random
  UUID names outside any public directory, so there is no guessable URL.
- **Admin** (`/admin`, admin role only): add a tool with a `.zip` upload, edit or
  replace it, publish/unpublish, and view orders. Non-admins get a 404.

## Buying (sign-in optional)

- **Signed-in buyers** get a permanent library and can re-download anytime
  (`/api/download/[productId]`, entitlement-checked).
- **Guests** can buy without an account. On payment they get a **one-time**
  download link that **expires after 15 minutes** and is **tied to one computer**
  (matched by IP or the guest cookie). Implemented with the `download_grants`
  table and `/api/guest-download/[token]`. The success page offers creating an
  account to keep purchases.

## Tool descriptions (markdown)

A tool's **Description** is written in Markdown. The admin form has a
Write/Preview toggle, and the product page renders it (headings, lists, bold,
links, tables, code) via `components/Markdown.tsx` (react-markdown + remark-gfm,
no raw HTML, styled by the `.md` rules in `globals.css`). Just paste Markdown.

## Tool icons (pixel art)

Each tool's cover art is a colored rounded square with a pixel-art sprite,
stored as JSON on the product (`products.icon_data`). In the admin product form,
the **Icon Studio** lets you:

1. Click **Copy AI prompt** (the prompt is built from the tool's title and
   summary).
2. Paste it into any AI and ask for the icon.
3. Paste the returned JSON back into the studio. It validates and previews live.

The JSON schema is defined and validated in `lib/icon.ts` and rendered by
`components/PixelIcon.tsx`. Cover-art priority is: pixel icon, then an uploaded
cover image, then a generated monogram fallback.

## Swapping in real payments

Everything talks to the `PaymentProvider` interface in
`lib/payments/provider.ts`. To go live, implement a `StripePaymentProvider`
(hosted Checkout + a `/api/webhooks/stripe` route that calls `confirmPayment`),
select it in `lib/payments/index.ts`, and set `PAYMENT_PROVIDER=stripe`. The
order/entitlement model and every call site already fit.

## Project layout

```
app/(store)        storefront pages
app/(admin)/admin  admin back office (role-gated)
app/api            gated download + cover streaming
app/actions        auth, checkout, product-CRUD server actions
lib/db             Drizzle schema, client, migrations
lib/auth           password hashing + session/role/entitlement helpers
lib/storage.ts     atomic file writes, zip magic-byte validation, streaming
lib/payments       PaymentProvider seam + mock provider
components          design-system components (price tags, crates, chalkboards)
scripts            migrate + seed
```
