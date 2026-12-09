# ShopSphere — Full-Stack Next.js E-Commerce Platform

ShopSphere is a full-stack e-commerce web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **MongoDB with Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

It provides **two distinct interfaces** backed by a shared server-side service layer:
- **Customer Storefront (`/` and `(account)`)** — Browse products, filter by category/subcategory/brand/price, manage a persistent cart and wishlist, check out with Cash on Delivery (COD), track order status timelines, cancel or request returns, and write verified buyer reviews.
- **Admin Console (`/admin`)** — Real-time operations dashboard with MongoDB aggregation KPIs and ledger-based revenue analytics, product CRUD with soft-delete protection, controlled order-status workflow management, customer directory, and review moderation.

### Live Deployment & Test Credentials
- **Live URL:** [https://shopsphere-nextjs-ten.vercel.app/](https://shopsphere-nextjs-ten.vercel.app/)
- **Admin Login:** `admin@shopsphere.com` / `Admin@1234`
- **Customer Login:** `customer@shopsphere.com` / `Customer@1234`

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Setup & Local Development](#setup--local-development)
5. [Environment Variables](#environment-variables)
6. [Database Seeding & Test Accounts](#database-seeding--test-accounts)
7. [Rendering, Caching & Revalidation](#rendering-caching--revalidation)
8. [Authentication, Authorization & Route Access](#authentication-authorization--route-access)
9. [Database Models & Indexes](#database-models--indexes)
10. [Order Status Transition Table](#order-status-transition-table)
11. [Revenue Ledger Rules](#revenue-ledger-rules)
12. [State Management Architecture](#state-management-architecture)
13. [API Route Handlers & Server Actions](#api-route-handlers--server-actions)
14. [Deployment (Vercel + MongoDB Atlas)](#deployment-vercel--mongodb-atlas)

---

## Features

### Storefront (Customer Side)
- **Home & Merchandising (`/`)**: Hero showcase with spotlight product, curated category cards, featured products, and new arrivals.
- **Product Catalog (`/products`)**: Server-side pagination (9 items/page), keyword search, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and a shared sidebar with category, subcategory, brand, and price range (`minPrice`/`maxPrice`) filters, plus a collapsible mobile filter drawer.
- **Nested Category Routes (`/categories` & `/categories/[...slug]`)**: Live category directory and dedicated pages for parent categories and subcategories (e.g., `/categories/electronics`, `/categories/electronics/mobile`).
- **Product Details (`/products/[id]`)**: Product gallery, brand & category breadcrumbs, stock indicator, interactive variant selector, quantity selector, Add to Cart, Wishlist toggle, average rating summary, verified buyer reviews list, and related products streamed inside React `<Suspense>` boundaries.
- **Public Shopping Cart (`/cart`)**: Guest-accessible cart backed by Zustand + `localStorage` with item quantity controls, line-item subtotals, automatic shipping calculation (free shipping on orders **\$100+**, otherwise **\$10.00** flat fee), and login-aware checkout routing (`/login?callbackUrl=/checkout` for guests).
- **Wishlist (`/wishlist`)**: Save/remove favorite products via navbar, product cards, or product detail pages; persisted locally for guests and synchronized with MongoDB (`User.wishlist`) when signed in.
- **Cash on Delivery Checkout (`/checkout`)**: Protected route using React Hook Form + Zod validation (`fullName`, `phone`, `addressLine`, `city`, `state`, `pincode`). Server-side order placement reads the authoritative database cart, verifies live product status & stock, recomputes prices/shipping, creates a `PENDING` order, decrements stock, clears the DB cart, and redirects to `/orders/[id]/success`.
- **Order History & Self-Service (`/orders`, `/orders/[id]`)**: Filterable order list (`All`, `Active`, `Delivered`, `Cancelled`, `Returns`), detailed shipping & item snapshots, chronological `statusHistory` timeline, **Cancel Order** (`PENDING` or `CONFIRMED`), and **Request Return** (`DELIVERED` within 7 days of `deliveredAt`).
- **Verified Buyer Reviews**: Only users with a `DELIVERED` order containing the product can create, edit, or delete their review (1 review per user per product, displayed with a Verified Purchase badge). Product `rating` and `numReviews` recalculate automatically.
- **Light & Dark Theme**: Class-based dark mode toggle (`shopsphere-theme` in `localStorage`) initialized before first paint in `src/app/layout.tsx` to avoid flash of unstyled content.

### Admin Panel (`/admin`)
- **Operations Dashboard (`/admin`)**:
  - **Order KPIs**: Total, Pending, In Progress (`CONFIRMED` + `SHIPPED`), Delivered, Cancelled / Rejected, and Pending Return Requests.
  - **Revenue Ledger Cards**: Today, Yesterday, This Week (Monday–now), Last Week (previous Monday–Sunday), This Month, and All-Time Net Revenue.
  - **7-Day Net Revenue Bar Chart**: Daily breakdown from `RevenueEntry`.
  - **Operational Widgets**: Recent orders table, low-stock product alerts (`stock <= 5`), total active products, and total customer count.
- **Order Workflow Console (`/admin/orders`, `/admin/orders/[id]`)**:
  - Opens on **Pending** orders by default, with status filter tabs, search by order number or customer email, and pagination.
  - Displays **only allowed next status buttons** based on `src/lib/order-status.ts`, enforcing reason prompts when rejecting orders or approving/rejecting returns.
- **Product Management (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**:
  - Searchable, filterable, paginated product inventory table.
  - React Hook Form + Zod create/edit forms supporting image URLs, variants, stock, category, subcategory, and active/featured flags.
  - Soft deletes (`isActive: false`) products referenced by existing orders so historical order snapshots remain intact; hard deletes unused products.
  - Automatically triggers `revalidateTag("products", "max")` and `revalidatePath()` across storefront and admin pages.
- **Customer Directory (`/admin/users`)**: Lists registered users with role badges, join dates, and order counts.
- **Review Moderation (`/admin/reviews`)**: Lists customer reviews across all products with delete capability and automatic product rating recalculation.

---

## Tech Stack

| Area | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5` |
| **Styling** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react` icons |
| **Database & ODM** | MongoDB with Mongoose `9.13.2` |
| **Authentication** | Auth.js (`next-auth` `5.0.0-beta.32`) — Credentials (`bcryptjs` `3.0.3`) + Google OAuth |
| **Client State** | Zustand `5.1.0` (`persist` middleware for `localStorage`) |
| **Forms & Validation** | React Hook Form `7.93.0`, `@hookform/resolvers` `7.0.12`, Zod `4.6.7` |
| **Backend Architecture** | Next.js Server Actions + App Router Route Handlers + shared Service Layer |

> **Constraints respected:** No TanStack Query, Redux Toolkit, Prisma/Drizzle/SQL ORMs, Pages Router, or third-party payment gateways are used.

---

## Project Structure

```text
shopsphere-nextjs/
├── data/
│   └── product.json                   # Initial 17-product catalog dataset
├── public/
│   └── images/
│       ├── logo.svg                   # Store logo used in navbar/footer
│       ├── placeholder-product.svg
│       └── products/                  # Local product SVG artwork (17 items)
├── scripts/
│   └── seed.ts                        # Idempotent DB seed script (users, products, sample orders/review)
├── src/
│   ├── actions/                       # Server Actions (auth, cart, order, product, review, wishlist)
│   ├── app/
│   │   ├── (store)/                   # Public storefront route group
│   │   │   ├── page.tsx               # Home page (ISR 60s)
│   │   │   ├── products/              # Listing layout, catalog, loading/error, [id] detail & not-found
│   │   │   ├── categories/            # Category index & nested [...slug] pages
│   │   │   ├── cart/                  # Client-rendered cart page
│   │   │   ├── about/ contact/ terms/ # Static informational pages
│   │   ├── (auth)/                    # Guest-only login & register pages
│   │   ├── (account)/                 # Auth-protected account, checkout, orders, wishlist
│   │   ├── admin/                     # ADMIN-only dashboard, orders, products, users, reviews
│   │   ├── access-denied/             # Unauthorized role fallback page
│   │   ├── api/                       # REST Route Handlers (auth, products, reviews, cart, orders, admin stats)
│   │   ├── globals.css
│   │   ├── layout.tsx                 # Root HTML shell, fonts, theme initializer, AppProviders
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── account/                   # CheckoutFormClient, OrderActionsClient, WishlistClient, etc.
│   │   ├── admin/                     # ProductFormClient, AdminOrderActionsClient, AdminSidebarClient, etc.
│   │   ├── auth/                      # LoginFormClient, RegisterFormClient
│   │   ├── layout/                    # StoreNavbar, NavbarClient, StoreFooter, StoreShell
│   │   ├── providers/                 # AppProviders (SessionProvider + guest-to-DB cart/wishlist sync)
│   │   ├── store/                     # ProductCard, ProductsSidebar, ProductActionsClient, ReviewSectionClient, etc.
│   │   └── ui/                        # OrderStatusBadge, RatingStars, ThemeToggle
│   ├── hooks/
│   │   ├── useCartActions.ts          # Unified local + DB cart mutation hook
│   │   ├── useHydrated.ts             # Safe client hydration detection hook
│   │   └── useWishlistActions.ts      # Unified local + DB wishlist toggle hook
│   ├── lib/
│   │   ├── services/                  # Business logic shared by Server Components, Actions & API Routes
│   │   ├── stores/                    # Zustand persisted stores (cart.store.ts, wishlist.store.ts)
│   │   ├── validations/               # Shared Zod schemas for client & server validation
│   │   ├── api-utils.ts               # Safe JSON parsing and HTTP error mapping
│   │   ├── auth-helpers.ts            # getCurrentUser, requireUser, requireAdmin, API auth guards
│   │   ├── constants.ts               # Categories, shipping thresholds, currency/label formatters
│   │   ├── date-ranges.ts             # Server-local Today/Yesterday/Week/Month range helpers
│   │   ├── mongodb.ts                 # Cached Mongoose connection helper
│   │   └── order-status.ts            # Single source of truth for order workflow & transitions
│   ├── models/                        # Mongoose schemas (User, Product, Cart, Order, Review, RevenueEntry)
│   ├── types/                         # Shared DTO interfaces & NextAuth session module augmentation
│   └── auth.ts                        # Auth.js configuration (Credentials + Google + JWT/Session callbacks)
├── .env.example
└── package.json
```

---

## Setup & Local Development

### Prerequisites
- **Node.js** 20+ and **npm**
- A running **MongoDB** instance (local `mongodb://127.0.0.1:27017/shopsphere` or **MongoDB Atlas** cluster)

### Installation Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   - **macOS / Linux**:
     ```bash
     cp .env.example .env.local
     ```
   - **Windows (PowerShell)**:
     ```powershell
     Copy-Item .env.example .env.local
     ```
   Update `.env.local` with your MongoDB connection string and a secure `AUTH_SECRET` (e.g., generated via `openssl rand -base64 32`).

3. **Seed the database**:
   ```bash
   npm run seed
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Lint and production build verification**:
   ```bash
   npm run lint
   npm run build
   npm start
   ```

---

## Environment Variables

Defined in `.env.example` (secrets must **never** use the `NEXT_PUBLIC_` prefix):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | Yes | MongoDB connection URI (local or MongoDB Atlas) |
| `AUTH_SECRET` | Yes | Secret used by Auth.js v5 to sign/encrypt session JWTs |
| `AUTH_URL` | Yes | Canonical base URL of the app (e.g., `http://localhost:3000`) |
| `AUTH_GOOGLE_ID` | Optional | Google OAuth Client ID (enables "Continue with Google" when paired with secret) |
| `AUTH_GOOGLE_SECRET` | Optional | Google OAuth Client Secret |
| `NEXT_PUBLIC_APP_NAME` | Optional | Public display name (`ShopSphere`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Public base URL (`http://localhost:3000`) |

---

## Database Seeding & Test Accounts

Running `npm run seed` (`tsx scripts/seed.ts`) safely loads `.env.local` / `.env` and performs an idempotent seed:
- Inserts the **17 catalog products** from `data/product.json` across `electronics`, `fashion`, `home-living`, and `sports-outdoors` (if not already present).
- Creates two seeded test accounts (`upsert` on email):

  | Role | Email | Password |
  | :--- | :--- | :--- |
  | **Admin** | `admin@shopsphere.com` | `Admin@1234` |
  | **Customer** | `customer@shopsphere.com` | `Customer@1234` |
- If no orders exist yet, creates:
  - Order `SS-2026-1001` (`DELIVERED` yesterday) + corresponding `SALE` `RevenueEntry` + 5-star verified purchase `Review`.
  - Order `SS-2026-1002` (`PENDING`) ready for testing admin confirmation or user cancellation.

> **Security Note**: There is no registration option or UI button to promote a user to `ADMIN`. All newly registered accounts default to `USER`; admins are provisioned via `scripts/seed.ts` or direct database administration.

---

## Rendering, Caching & Revalidation

| Route / Feature | Rendering Strategy | Implementation |
| :--- | :--- | :--- |
| `/` (Home) | **ISR (60s)** | `export const revalidate = 60;` |
| `/products` (Catalog) | **ISR (60s) + Server Filtering** | `export const revalidate = 60;` + `searchParams` pagination/filtering |
| `/products/[id]` (Details) | **SSG + ISR (60s) + Streaming** | `generateStaticParams` (up to 12 products) + `revalidate = 60` + `<Suspense>` for reviews & related products |
| `/categories` & `/categories/[...slug]` | **SSG + ISR (60s)** | `generateStaticParams` from `STORE_CATEGORIES` + `revalidate = 60` |
| `/about`, `/contact`, `/terms` | **Static** | Static Server Components |
| `/cart` | **Client-Side Rendering (CSR)** | Reads persisted Zustand cart store with hydration guard |
| `/checkout`, `/orders`, `/orders/[id]`, `/wishlist`, `/account` | **Dynamic (Session-Protected)** | `(account)/layout.tsx` validates server session via `requireUser()` |
| `/admin/**` | **Dynamic (`force-dynamic`)** | `export const dynamic = "force-dynamic"` + `requireAdmin()` in layout, actions, and routes |

**On-Demand Revalidation:**
- Product create / update / delete actions & API routes call `revalidateTag("products", "max")` and `revalidatePath()` for `/`, `/products`, `/products/[id]`, and `/admin/products`.
- Review submissions/deletions call `revalidatePath("/products/[id]")`, `revalidatePath("/products")`, and `revalidatePath("/admin/reviews")`.
- Order placement and status updates revalidate `/orders`, `/orders/[id]`, `/admin`, `/admin/orders`, `/admin/orders/[id]`, and `/products`.

---

## Authentication, Authorization & Route Access

Configured in `src/auth.ts` and `src/lib/auth-helpers.ts`:
- **Providers**: Email/Password (`Credentials` verified against `bcryptjs` hashes) and conditional `Google` OAuth (automatically creates a `USER` record on first sign-in if email is not registered).
- **Session Claims**: Auth.js `jwt` and `session` callbacks attach `user.id` and `user.role` (`USER` | `ADMIN`) refreshed from MongoDB.
- **Multi-Layer Enforcement**:
  - **Public Routes**: `/`, `/products`, `/products/[id]`, `/categories/**`, `/cart`, `/about`, `/contact`, `/terms`.
  - **Guest-Only Routes**: `/login`, `/register` (authenticated users are redirected away via `redirectGuestOnly()`).
  - **Customer Routes (`(account)/layout.tsx`)**: Unauthenticated visitors redirect to `/login?callbackUrl=<current path>`.
  - **Admin Routes (`admin/layout.tsx`)**: Unauthenticated visitors redirect to `/login?callbackUrl=/admin`; non-admin authenticated users redirect to `/access-denied`.
  - **Action & API Guards**: Every sensitive Server Action and API Route Handler re-verifies session identity and `ADMIN` role on the server (`requireUser()`, `requireAdmin()`, `requireUserApi()`, `requireAdminApi()`) and verifies order/review ownership (`user.id === resource.user`).

---

## Database Models & Indexes

| Model (`src/models/`) | Key Fields | Notable Constraints & Indexes |
| :--- | :--- | :--- |
| **`User`** | `name`, `email`, `password` (`select: false`), `image`, `role` (`USER`/`ADMIN`), `wishlist[]` | `email` unique index; `role` indexed |
| **`Product`** | `name`, `description`, `price`, `stock`, `category`, `subCategory`, `brand`, `images[]`, `variants[]`, `rating`, `numReviews`, `isActive`, `isFeatured` | `category`, `subCategory`, `brand`, `isActive`, `isFeatured` indexed |
| **`Cart`** | `user` (ref `User`), `items[]` (`product`, `variant`, `quantity`) | `user` unique index (1 cart document per user) |
| **`Order`** | `orderNumber`, `user`, `items[]` (price/name/image/variant snapshot), `shippingAddress`, `subtotal`, `shippingFee`, `total`, `paymentMethod` (`COD`), `status`, `statusHistory[]`, `deliveredAt` | `orderNumber` unique, `user` + `createdAt` compound index, `status` + `createdAt` compound index |
| **`Review`** | `product`, `user`, `rating` (1–5), `comment`, `verifiedPurchase` | Unique compound index on `(product, user)` |
| **`RevenueEntry`** | `order` (ref `Order`), `type` (`SALE` / `REFUND`), `amount` (`+total` / `-total`) | `createdAt` descending index; unique compound index on `(order, type)` preventing duplicate ledger writes |

---

## Order Status Transition Table

Defined in one shared module (`src/lib/order-status.ts`) used by both server validation and UI action buttons:

```text
            ┌──────────► REJECTED (ADMIN, reason required, restores stock)
            │
PENDING ────┼──────────► CANCELLED (USER / ADMIN, reason required, restores stock)
   │        │
   ▼ (ADMIN)│
CONFIRMED ──┴──────────► CANCELLED (USER / ADMIN) / REJECTED (ADMIN)
   │
   ▼ (ADMIN)
SHIPPED
   │
   ▼ (ADMIN)
DELIVERED (sets deliveredAt, records SALE +order.total)
   │
   ▼ (USER, within 7 days of deliveredAt, reason required)
RETURN_REQUESTED ──────► RETURN_REJECTED (ADMIN, reason required)
   │
   ▼ (ADMIN, reason required, restores stock, records REFUND -order.total)
RETURNED
```

| From Status | Allowed To Status | Allowed Role(s) | Reason Required | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes (min 3 chars) | Restores product stock |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes (min 3 chars) | Restores product stock |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes (min 3 chars) | Restores product stock |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes (min 3 chars) | Restores product stock |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`; writes `SALE` `RevenueEntry` (`+order.total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days of `deliveredAt`) | Yes (min 3 chars) | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | Yes (min 3 chars) | Restores product stock; writes `REFUND` `RevenueEntry` (`-order.total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes (min 3 chars) | Appends `statusHistory` |

- **Terminal Statuses** (no further transitions allowed): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.
- **Race-Condition Protection**: Updates use an optimistic status guard (`Order.findOneAndUpdate({ _id, status: currentStatus }, ...)`) and return HTTP `409 Conflict` (or structured failure) if the transition is invalid or stale.

---

## Revenue Ledger Rules

Because ShopSphere operates strictly on **Cash on Delivery (COD)**, revenue is recorded in an append-only `RevenueEntry` ledger rather than estimated from mutable order statuses:

1. **Order Placed (`PENDING`) / `CONFIRMED` / `SHIPPED`**: Cash has not yet been collected — **no revenue entry is created**.
2. **Order `DELIVERED`**: Records a `SALE` entry with `amount = +order.total`.
3. **Order `RETURNED`**: Records a `REFUND` entry with `amount = -order.total`.
4. **`CANCELLED` / `REJECTED`**: Never generate revenue entries.
5. **Aggregation Date Ranges (`src/lib/date-ranges.ts`)**: All aggregations use server-local time with ISO Monday–Sunday week boundaries:
   - **Today**: `00:00:00.000` today → `now`
   - **Yesterday**: `00:00:00.000` yesterday → `00:00:00.000` today
   - **This Week**: Monday `00:00:00.000` of current week → `now`
   - **Last Week**: Previous Monday `00:00:00.000` → current Monday `00:00:00.000`
   - **This Month**: 1st of current month `00:00:00.000` → `now`

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart (`src/lib/stores/cart.store.ts`) and wishlist (`src/lib/stores/wishlist.store.ts`) state must stay synchronized across navbar count badges, product cards, product detail controls, and `/cart` or `/wishlist` pages while persisting offline in `localStorage` via `zustand/middleware` (`persist`) for guest shoppers.
- **Why Local UI State Stays Local**: Transient UI controls—form inputs, validation messages, confirmation modals, selected variants/quantities, filter drawers, and pending action states—remain in component-local React state (`useState`, `useActionState`, React Hook Form `useForm`) so ephemeral UI state does not clutter shared stores.
- **Why No Global Store Provider Is Needed**: Zustand hooks (`useCartStore`, `useWishlistStore`) are module-scoped subscriptions rather than React Context trees, avoiding provider wrapper boilerplate and unnecessary full-tree re-renders. Hydration mismatches between SSR HTML and client `localStorage` are prevented using `useHydrated` and each store's `hasHydrated` flag.
- **Why Backend Product Data Is Not the Source of Truth in the Store**: Product prices, stock counts, and active flags live in MongoDB. At checkout, `placeOrderFromUserCart` reads the user's database `Cart`, re-fetches live `Product` records, validates active status and available stock, and computes subtotal, shipping fee, and order total strictly on the server.
- **Cart & Wishlist Sync on Login and Logout**:
  1. **Guest Mode**: Cart items and wishlist IDs live only in `localStorage`.
  2. **On Login (Credentials or Google)**: Both `LoginFormClient` and `AppProviders` (`CartAndWishlistSyncEffect`) send the guest store items to `PUT /api/cart` with `mode: "merge"` (and `syncWishlistAction` with `mode: "merge"`).
  3. **Server Merge**: Matching `productId + variant` quantities are summed and capped at live MongoDB stock; missing/inactive products are dropped; the merged cart is persisted in MongoDB and replaces the Zustand client store.
  4. **While Logged In**: Every cart/wishlist action (`useCartActions`, `useWishlistActions`) updates Zustand immediately and persists to MongoDB via `PUT /api/cart` (`mode: "replace"`) or `syncWishlistAction`.
  5. **On Logout**: `useCartStore.getState().clearCart()` and `useWishlistStore.getState().clearWishlist()` clear local browser state while preserving the user's MongoDB cart and wishlist for their next session.

---

## API Route Handlers & Server Actions

### Route Handlers (`src/app/api/`)

| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public | Auth.js authentication callbacks & session endpoints |
| `/api/products` | `GET` | Public | Paginated, filtered, sorted active product listing |
| `/api/products` | `POST` | `ADMIN` | Create a new product (`201`) with Zod validation & cache revalidation |
| `/api/products/[id]` | `GET` | Public | Fetch single active product (`404` if missing/inactive) |
| `/api/products/[id]` | `PUT`, `PATCH`, `DELETE` | `ADMIN` | Update (`200`) or delete/soft-delete (`204`) product |
| `/api/products/[id]/reviews` | `GET` | Public | Fetch product rating summary, reviews, and caller eligibility (`canReview`) |
| `/api/cart` | `GET`, `PUT` | Authenticated | Fetch DB cart or merge/replace cart items against live stock |
| `/api/orders` | `GET` | Authenticated | User sees own orders; `ADMIN` sees all filterable/paginated orders |
| `/api/orders/[id]` | `GET`, `PATCH` | Owner or `ADMIN` | View order details (`404` if unauthorized/missing) or transition status (`409` on invalid transition) |
| `/api/admin/stats` | `GET` | `ADMIN` | Aggregated order counts, ledger revenue cards, 7-day chart, low-stock & recent orders |

All route handlers share business logic in `src/lib/services/` and distinguish malformed JSON (`400`), validation errors (`400`), unauthenticated requests (`401`), forbidden roles (`403`), missing records (`404`), and business/state conflicts (`409`).

### Server Actions (`src/actions/`)
- **`auth.actions.ts`**: `registerAction`, `loginAction`, `googleSignInAction`, `logoutAction`
- **`cart.actions.ts`**: `getCartAction`, `syncCartAction`
- **`wishlist.actions.ts`**: `syncWishlistAction`
- **`order.actions.ts`**: `placeOrderAction`, `userUpdateOrderStatusAction`, `adminUpdateOrderStatusAction`
- **`product.actions.ts`**: `createProductAction`, `createProductAndRedirectAction`, `updateProductAction`, `deleteProductAction`
- **`review.actions.ts`**: `saveReviewAction`, `deleteReviewAction`, `adminDeleteReviewAction`

---

## Deployment (Vercel + MongoDB Atlas)

- **Production URL:** [https://shopsphere-nextjs-ten.vercel.app/](https://shopsphere-nextjs-ten.vercel.app/)

1. Provision a **MongoDB Atlas** cluster (allow Vercel IP access or `0.0.0.0/0` in Network Access) and copy the connection string.
2. Push this repository to **GitHub** and import the project in **Vercel**.
3. Configure Production Environment Variables in Vercel:
   - `MONGODB_URI` — MongoDB Atlas URI
   - `AUTH_SECRET` — Strong random secret (`openssl rand -base64 32`)
   - `AUTH_URL` — Your deployed production URL (`https://shopsphere-nextjs-ten.vercel.app`)
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — *(optional)* Google OAuth credentials with authorized redirect URI `<AUTH_URL>/api/auth/callback/google`
4. Deploy on Vercel, then run the seed script once against your Atlas `MONGODB_URI` (via `.env.local` or inline env var) to populate the initial catalog and admin account:
   ```bash
   npm run seed
   ```
