# Nexus Gear

A tech-accessories ecommerce storefront demo — keyboards, cases, cables, and audio gear — built as a portfolio project to show a complete, polished shopping flow on the frontend alone.

**Live demo:** [add deployed URL here]

**Screenshot:** [add a screenshot of the homepage here]

---

## Tech stack

| Layer      | Choice                                                                |
| ---------- | --------------------------------------------------------------------- |
| Build tool | Vite                                                                  |
| Framework  | React 19 + TypeScript                                                 |
| Routing    | React Router v7                                                       |
| Styling    | Tailwind CSS v4 (`@tailwindcss/vite`, no `tailwind.config.js`)        |
| Components | shadcn/ui (Radix primitives, hand-edited)                             |
| Animation  | Framer Motion                                                         |
| State      | React Context + `useReducer` (cart), local `useState` (page-local UI) |

## Features

- **Product catalog** — static, typed product data with categories, variants, and ratings
- **Filtering & sorting** — category/price/rating filters and sort controls on the Shop page, fully derived from the catalog (no duplicated "filtered list" state)
- **Product detail with variants** — color/variant selection, quantity stepper, add-to-cart
- **Cart** — persistent-during-session cart with per-line quantity controls, keyed by product + variant so different colors of the same item are separate lines
- **Checkout UI** — validated form, per-field error clearing, confirmation screen
- **Animated landing page** — parallax hero, scroll-triggered reveals, a cursor-proximity "spotlight" effect on testimonial cards, and a pulsing floating cart button
- **On-site documentation** — an in-app `/docs` section (this repo's own architecture docs, rendered from markdown, browsable at runtime)

## Project structure

```
src/
├── components/          # Reusable UI shared across pages
│   ├── ui/               # shadcn/ui primitives (button, input, select, ...) — hand-edited, not a package
│   ├── ProductCard.tsx    # Single product card, used on Home + Shop
│   ├── QuantityStepper.tsx
│   ├── StarRating.tsx
│   ├── FilterSidebar.tsx / SortDropdown.tsx
│   ├── FloatingCartButton.tsx / NewsletterForm.tsx / TestimonialCard.tsx
│   └── docs/              # Sidebar nav + markdown renderer for the /docs section
├── pages/                # Route-level pages
│   ├── Home.tsx / Shop.tsx / ProductDetail.tsx / Cart.tsx / Checkout.tsx
│   └── docs/              # Docs layout + page renderer (separate shell from the storefront)
├── content/docs/         # Markdown source for each docs page
├── context/
│   └── CartContext.tsx   # Cart state, split into CartStateContext/CartDispatchContext
├── hooks/
│   └── useCartPulseKey.ts
├── data/
│   ├── products.ts       # Static product catalog + CATEGORIES
│   └── testimonials.ts
├── types.ts              # Domain types: Product, CartItem, CartState, CartAction, ...
└── App.tsx               # Route table
```

## Getting started

**Prerequisites:** Node.js 20+ and npm.

```bash
# Install dependencies
npm install

# Copy the env template (only needed for the optional order-confirmation email)
cp .env.example .env

# Start the dev server
npm run dev

# Typecheck + production build
npm run build

# Lint
npm run lint
```

There is no test suite configured in this repo.

## Commit messages

Commits are linted with `commitlint` (`@commitlint/config-conventional`) via a Husky `commit-msg` hook, so every commit message must follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <description>
```

Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

```bash
git commit -m "feat: add quick-add button to product card"
git commit -m "fix(cart): keep quantity above zero on decrement"
```

These hooks only run for contributors who've run `npm install` locally (Husky's `prepare` script wires them into `.git/hooks`).

## Architecture overview

**Routing.** `App.tsx` mounts a single `BrowserRouter` with all storefront routes (`/`, `/shop`, `/product/:id`, `/cart`, `/checkout`) nested under a shared `Layout` (`Header` + `<Outlet />` + `Footer`). The `/docs` section uses its own dedicated layout instead of the storefront `Layout` — a persistent sidebar + content pane — since it's a different kind of page (reading, not shopping).

**Cart state.** `CartProvider` wraps the whole app, outside the router, and holds a `useReducer(cartReducer, initialState)`. State and dispatch live in two separate contexts (`CartStateContext` / `CartDispatchContext`) rather than one combined object, so components that only ever dispatch (e.g. "Add to cart" buttons) don't re-render every time cart state changes — only components that actually read the cart (the header badge, the floating cart button, the cart page) do. Every mutation goes through a `CartAction` discriminated union (`ADD_ITEM` / `REMOVE_ITEM` / `UPDATE_QUANTITY` / `CLEAR_CART`), and totals (`totalItems`, `totalPrice`) are recomputed from `items` on every action rather than patched incrementally, so they can never drift out of sync. Cart state is in-memory only — a page reload clears it, by design, since there's no backend to persist it against.

**Data layer.** There's no backend or API — `src/data/products.ts` is a static, typed catalog (`Product[]`), and `CATEGORIES` there is the single source of truth for category filter UI. Product images are deterministic `picsum.photos/seed/...` URLs, so the same product always renders the same photo.

**Order confirmation email.** As a demonstration of a "real" side effect without standing up a backend, `vite.config.ts` registers a dev-server middleware (`POST /api/send-order-email`) that calls the Resend API directly from the Vite process. This only works under `npm run dev` — it does not run in `vite preview` or a static deployment.

**Newsletter signup email.** `api/subscribe.ts` is a real Vercel serverless function (Node.js runtime, using the Resend SDK) that sends a "Thanks for subscribing" confirmation to whatever address is submitted in the homepage newsletter form. Unlike the order-confirmation middleware above, this one actually deploys and runs on Vercel — but it doesn't run under plain `npm run dev`/`vite preview` either, since Vite doesn't execute the `/api` folder (use `vercel dev` to test it locally).

Both emails are sent from Resend's shared sandbox address, `onboarding@resend.dev`, since this project has no verified custom domain. **On the free tier, Resend's sandbox sender can only deliver to the email address you signed up to Resend with** — so a recruiter or reviewer testing the live site with their own email won't actually receive either email, even though the checkout/signup flow itself completes successfully. Verifying a custom domain in the Resend dashboard would lift this restriction, but isn't set up here; see the code comments in `api/subscribe.ts` and `vite.config.ts` for how to swap in a verified `from` address later.

## Key implementation highlights

- **Discriminated-union reducer actions** — `CartAction` in `types.ts` is a tagged union, so the reducer's `switch` is exhaustively checked by TypeScript (`noFallthroughCasesInSwitch`), and every call site dispatches a plain, self-describing object (`dispatch({ type: "ADD_ITEM", payload: {...} })`) instead of a wrapper method that hides the shape.
- **Custom hooks for shared, non-obvious behavior** — `useCartPulseKey(count)` centralizes the "only animate on an _increase_, not a decrease or reset" rule so the header badge and the floating cart button can't drift into two different pulse behaviors.
- **Context splitting for render isolation** — see "Cart state" above; the state/dispatch split is a deliberate performance choice, not incidental structure.
- **Framer Motion techniques** — orchestrated stagger via a parent `variants` + `staggerChildren` (hero); `whileInView` with `viewport={{ once: true }}` for scroll-gated reveals (featured products, testimonials); `whileHover` for gesture-driven card scale; `useMotionValue`/`useTransform`/`useSpring` for the hero's mouse-parallax effect; a `key`-change remount trick (rather than `AnimatePresence`) to replay the cart badge's pulse animation on demand.
- **Cursor-proximity spotlight** — the testimonials grid computes each card's distance to the cursor on a single `mousemove` handler and writes CSS custom properties (`--x`, `--y`, `--opacity`) straight onto each card's DOM node, bypassing React re-renders entirely for a per-frame visual effect.

## Notes

This is a portfolio/demo project. There is no real backend, no payment processing, and no persistence beyond a single in-memory session — checkout is a fully client-side simulation. The two real external calls (order-confirmation email, newsletter signup email) both go through Resend's free-tier sandbox sender, which only delivers to the Resend account owner's own email — see "Newsletter signup email" above.
