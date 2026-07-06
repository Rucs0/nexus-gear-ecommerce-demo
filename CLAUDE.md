# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Nexus Gear" — a tech-accessories ecommerce storefront demo (keyboards, cases, cables, audio). Vite + React 19 + TypeScript, React Router, Tailwind CSS v4, shadcn/ui, Framer Motion.

## Commands

- `npm run dev` — start the Vite dev server
- `npm run build` — typecheck (`tsc -b`) then production build (`vite build`); this is the authoritative way to check for TypeScript errors project-wide
- `npm run lint` — ESLint (flat config in `eslint.config.js`)
- `npm run typecheck` — `tsc -b` on its own (same check `build` runs, without the `vite build` step)
- `npm run format` / `npm run format:check` — Prettier write / check
- `npm run preview` — preview the production build
- `npm run knip` — report unused files, exports, and dependencies

There is no test suite configured in this repo.

To add another shadcn/ui component: `npx shadcn@latest add <component>` (see "shadcn/ui" below before doing this).

### Git hooks (Husky)

- `pre-commit` runs `lint-staged` (ESLint `--fix` + Prettier `--write` on staged `ts`/`tsx`/`js`/`jsx`/`mjs`/`cjs` files, Prettier-only on staged `css`/`md`/`json`) followed by `npm run typecheck` — the full project-wide type check, since TS correctness can't be judged file-by-file.
- `commit-msg` runs `commitlint` against `@commitlint/config-conventional` (`commitlint.config.js`) — commit messages must follow Conventional Commits (`feat:`, `fix:`, `chore:`, etc.).
- Config: `.prettierrc.json` / `.prettierignore` (excludes `.claude/`, `dist`, `node_modules`), `lint-staged` block in `package.json`, `eslint-config-prettier` appended last in `eslint.config.js`'s `extends` to defer stylistic rules to Prettier.
- These hooks only run automatically for people who've run `npm install` locally (Husky's `prepare` script installs them into `.git/hooks`) — CI or a fresh clone that skips `npm install` won't get them for free.

## Architecture

### Routing & layout

`App.tsx` wraps every storefront route in `components/Layout.tsx` (`Header` + `<Outlet />` + `Footer`) via a parent `Route`. Pages live in `src/pages/`: Home, Shop, ProductDetail (`/product/:id`), Cart, Checkout. `/docs` is a second, sibling route tree with its own layout — see "Docs section" below.

### Domain types (`src/types.ts`)

Single source of truth for domain shapes: `Product`, `ProductVariant`, `CartItem`, `CartState`, and `CartAction` (a discriminated union — `ADD_ITEM` / `REMOVE_ITEM` / `UPDATE_QUANTITY` / `CLEAR_CART` — intended for a `useReducer`-based cart). Product category is the string union `ProductCategory`, not a bare `string`.

### Product data (`src/data/products.ts`)

Static, typed `products: Product[]` catalog (no backend/API). Also exports `CATEGORIES: ProductCategory[]`, the canonical list used to drive category filter UI — add a category there, not by hardcoding it elsewhere. Product images are deterministic `picsum.photos/seed/...` URLs (same seed always returns the same photo), which means image loading requires network access even in local dev.

### State strategy: Context/useReducer vs. useState

This is a deliberate, load-bearing distinction in this codebase:

- **Context + `useReducer`** is reserved for state shared across unrelated parts of the tree — the cart (read by `Header`'s badge, written by `ProductDetail`'s "Add to Cart", displayed in `Cart`/`Checkout`). `CartAction`'s discriminated union in `types.ts` exists for this reducer.
- **Plain `useState`** is used for page-local UI state that nothing outside the component needs — e.g. `Shop.tsx`'s filter/sort controls and its mobile filter-panel open/close toggle.

Don't reach for Context for state that's local to one page.

### Derived state (filtering/sorting)

`Shop.tsx` does not store a separate "filtered products" state variable. `visibleProducts` is computed with `useMemo` by chaining `.filter().filter().filter().sort()` over the static `products` array, keyed on the current filter/sort controls. When extending filtering, keep this derived — don't introduce a second source of truth that can drift from `products`.

### Components

- `ProductCard` (`components/ProductCard.tsx`) is the single reusable product card used on both Home and Shop — don't fork it per page.
- `QuantityStepper` (`components/QuantityStepper.tsx`) is shared between `ProductDetail` (choosing quantity before adding to cart) and `Cart` (adjusting an existing line's quantity) — both wire it to different state, the component itself just renders `−`/number/`+` and calls `onChange`.
- `StarRating` (`components/StarRating.tsx`) is shared between `ProductCard` and `ProductDetail`.
- `FilterSidebar` and `SortDropdown` are fully controlled: they own no state, just render props and call the passed-in handlers. Owning state stays in `Shop.tsx`.
- `FloatingCartButton` and `NewsletterForm` (both `components/`) are extracted out of `Home.tsx` specifically so their own state (`useCartState()`'s `totalItems`; local `email`/`subscribed`) re-renders only that small component, not the whole landing page.
- `TestimonialCard` (`components/TestimonialCard.tsx`) is a `forwardRef` component with no internal mouse-tracking state — `Home.tsx`'s testimonials grid owns a single `mousemove` handler and writes `--x`/`--y`/`--opacity` CSS custom properties directly onto each card's DOM node (via the forwarded ref) so a card can glow from cursor proximity even when the cursor is over a neighboring card, not just on literal hover.
- Every component prop type is an explicit exported `XyzProps` interface (e.g. `ProductCardProps`), not an inline object type.

### Brand mark & nav icons (`Header.tsx`, `docs/DocsLayout.tsx`, `docs/DocsSidebar.tsx`)

`NexusGearLogo` (`components/icons/NexusGearLogo.tsx`) is the brand mark — reused in the storefront header and both docs shells (the mobile top bar and the persistent desktop sidebar), all three linking back to `/`. `GithubIcon` is reused the same way for the "view source" link. All four storefront nav links (`Home`/`Shop`/`Docs`/`Cart`) share one `navLinkClasses` function, which is itself `inline-flex items-center gap-1.5`: icon-bearing links (`Docs`, `Cart`) render their icon as a direct child of the `NavLink`, not wrapped in a nested `<span>`. A nested inline-flex span there previously caused a subtle baseline mismatch, making those two links sit slightly off-center from the plain-text ones — keep new nav links on this same flat structure rather than reintroducing a wrapper.

### Custom hooks (`src/hooks/`)

- `useCartPulseKey(count)` bumps a key only when `count` _increases_ (never on decrease or reset to 0), so a consumer can key a `motion.span` off it to replay a "pulse" animation on additions only. Shared between `Header`'s nav badge and `FloatingCartButton` so the "what counts as a pulse-worthy change" rule lives in one place rather than two copies that could drift.

### shadcn/ui (`src/components/ui/`, `src/lib/utils.ts`)

These files were generated by the `shadcn` CLI and then hand-edited — they are not an external package and are expected to be modified directly when they don't fit. `components.json` records the CLI config (`style: radix-nova`, Radix base, `baseColor: neutral`).

The app is **dark-theme-only**: `index.html`'s `<html>` has `class="dark"` hardcoded, and the `.dark` block in `src/index.css` has been retargeted from shadcn's default neutral-gray tokens to this project's slate/indigo palette (e.g. `--primary: var(--color-indigo-500)`, `--background: var(--color-slate-950)`) by referencing Tailwind v4's generated color variables directly. When adding new shadcn components, check their default styling against this dark slate background — shadcn's default `border-input`/`bg-input` tokens can end up too low-contrast against `slate-950` (this happened with `Checkbox` and was fixed by hand in `components/ui/checkbox.tsx`).

Tailwind v4 is configured via the `@tailwindcss/vite` plugin — there is no `tailwind.config.js`; theme/tokens live in `src/index.css` (`@theme` and CSS custom properties).

The `@/*` path alias (→ `src/*`) is required by shadcn and is configured in three places that must stay in sync: `tsconfig.json`, `tsconfig.app.json` (`compilerOptions.paths`), and `vite.config.ts` (`resolve.alias`).

### TypeScript config notes

- `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` are all on — write reducer `switch` statements accordingly.
- `verbatimModuleSyntax` is on — type-only imports must use `import type` or inline `{ type Foo }`.
- `baseUrl` is intentionally omitted (deprecated in this TS version); `paths` resolve relative to each tsconfig file directly.

### Cart (`src/context/CartContext.tsx`)

`CartProvider` wraps the whole app (in `App.tsx`, outside `BrowserRouter`) and holds a `useReducer(cartReducer, initialState)`. Components dispatch raw `CartAction` objects (e.g. `dispatch({ type: "ADD_ITEM", payload: {...} })`) rather than calling wrapper methods, so the discriminated-union shape stays visible at call sites. A cart line is identified by `product.id` + `selectedVariant.color` together (`isSameLine` helper), not by product alone — two colors of the same item are separate rows. `UPDATE_QUANTITY` with `quantity <= 0` removes the line rather than leaving a zero-quantity row. `totalItems`/`totalPrice` are recomputed from `items` on every action (`computeTotals`), never patched incrementally. Cart state is in-memory only — a full page reload clears it (by design; see requirements).

State and dispatch are two separate contexts (`CartStateContext`/`CartDispatchContext`), each with its own hook (`useCartState()`/`useCartDispatch()`), plus a combined `useCart()` for call sites that genuinely need both (e.g. `Cart.tsx`, `Checkout.tsx`). This split matters: `useReducer`'s `dispatch` reference is stable across renders, but a single combined `{ state, dispatch }` object literal is a new object every render, so consumers that only ever read `dispatch` (like `ProductCard`/`ProductDetail` calling `useCartDispatch()`) don't re-render on every cart-state change — only components that read `useCartState()` (like `Header`, `FloatingCartButton`) do.

All three hooks are exported from the same file as `CartProvider` with an inline `eslint-disable-next-line react-refresh/only-export-components` — this is intentional (provider + its hooks belong together), not an oversight to "fix" by splitting the file.

### Checkout (`src/pages/Checkout.tsx`)

Form values/errors are page-local `useState` (`CheckoutFormValues`/`CheckoutFormErrors`, defined in the page, not `types.ts` — they're UI-specific, not domain models). `validate()` runs on submit; `handleChange` clears a field's individual error the moment it's edited (so corrected fields don't keep showing a stale message until the next submit). On success the page captures `state.totalPrice` into local state _before_ dispatching `CLEAR_CART` (which zeroes it), then renders a confirmation screen. `FormField` (`src/components/FormField.tsx`) wraps shadcn's `Input`/`Label` and uses `aria-invalid` to trigger `Input`'s built-in destructive-state styling rather than hand-rolled conditional classes.

Interactive elements outside the shadcn kit (`Header` nav links, `ProductCard`, `ProductDetail`'s thumbnail/variant buttons, `Cart`'s remove/clear controls) all carry an explicit `focus-visible:ring-2 focus-visible:ring-indigo-400 ...` utility chain — shadcn components get a focus ring for free, hand-rolled `<Link>`/`<button>` elements don't, so it's added by hand for keyboard-nav parity.

### Animations (Framer Motion)

- `Home.tsx` hero: a parent `motion.section` with `variants` + `animate="visible"` and `staggerChildren: 0.15` orchestrates the headline/subheading/CTA — the children just declare `variants={heroItemVariants}` and inherit hidden/visible timing from the parent, they don't run `animate` themselves.
- `Home.tsx` featured products: each card is wrapped in its own `motion.div` using `whileInView` (not `animate`) with `viewport={{ once: true }}`, so it's gated by scroll position rather than mount time; the per-card stagger is a manual `delay: index * 0.1` in `transition` since these aren't orchestrated by a shared parent.
- `ProductCard.tsx`: the outer element is a plain `motion.div` (not `motion(Link)`) using `whileHover={{ scale: 1.03 }}` — gesture-driven, auto-reverts on mouse-leave. It can't be a `motion(Link)` anymore: the card now also renders an interactive quick-add `<button>` layered over the image, and nesting a `<button>` inside an `<a>` is invalid HTML (browsers un-nest it, breaking the click target). Instead, the product name is the one real `Link`, stretched over the whole card via `after:absolute after:inset-0` so the card still reads as one clickable tile, while the quick-add button (given a higher `z-index`) intercepts its own clicks first. The box-shadow hover effect is still plain Tailwind (`hover:shadow-lg`); only the scale is Framer Motion. `Home.tsx`'s category tiles use the same `motion(Link)` pattern ProductCard used to, since those tiles have no competing interactive child.
- `Header.tsx` cart badge and `FloatingCartButton.tsx`: both pulse via a `key` change (`pulseKey` from `useCartPulseKey`), not `AnimatePresence` — changing `key` forces a fresh mount, replaying the animation from scratch, and the shared hook guarantees removing items or clearing the cart doesn't also trigger the "item added" pulse in either place.
- `Home.tsx` testimonials: cursor-proximity spotlight isn't Framer Motion at all — a single `mousemove` handler on the grid computes each card's distance from the cursor (0 if the cursor is inside the card's rect, else distance to the nearest edge) and writes `--x`/`--y`/`--opacity` via `element.style.setProperty()` directly, bypassing React re-renders entirely; `TestimonialCard` just reads those custom properties in inline `style`. See `TestimonialCard.tsx` for why it's a `forwardRef`.
- Gotcha hit during verification: `getComputedStyle(element).opacity` returns an element's _own_ opacity, not its effective rendered opacity — checking it on `MotionLink` instead of its animated `motion.div` parent looked like a broken `whileInView`. It wasn't; the animation was on the wrapper the whole time. Check the actual `motion.*` element when debugging animation state, not a nested child.

### Docs section (`src/pages/docs/`, `src/content/docs/`, `src/components/docs/`)

`/docs` is a second, structurally separate route tree, not just more storefront pages: `DocsLayout` (persistent sidebar + mobile overlay, not the storefront's `Header`/`Footer`) wraps a single `DocsPage` that renders whichever slug is requested. `data/docsNav.ts`'s `DOCS_NAV` array is the single source of truth for both the sidebar's link order and which slugs exist — adding a page means adding an entry there _and_ the matching `src/content/docs/<slug>.md` file.

`DocsPage` loads every doc's markdown source eagerly at build time via `import.meta.glob("../../content/docs/*.md", { query: "?raw", import: "default", eager: true })`, then looks up the one matching the current slug — there's no per-page dynamic import or runtime fetch. `MarkdownRenderer` renders that raw string through `react-markdown`, with two custom `components` overrides: `a` routes root-relative links (`/docs/...`) through React Router's `Link` instead of a full page reload, and `code` sends fenced blocks through `react-syntax-highlighter` (PrismLight, with only the languages actually used in these docs registered, to avoid bundling all ~180 grammars).

**Live demos embedded in doc prose.** A doc page can embed a real, interactive component — not just describe one — by putting a `<!-- demo:some-key -->` marker (a plain HTML comment) on its own line in the `.md` source. `MarkdownRenderer` splits the raw content on that marker pattern _before_ handing each piece to `react-markdown`, and renders the matching entry from `DOCS_DEMOS` (`components/docs/demos/index.ts`) between two independently-rendered markdown chunks, rather than teaching `react-markdown`'s own `code`/`pre` renderers about a custom fence syntax. Adding a new live demo means writing a component in `components/docs/demos/`, registering it in that `DOCS_DEMOS` map, and dropping the matching marker into a doc's `.md` file — no `MarkdownRenderer` changes needed. Every demo is wrapped in `DocsDemoFrame` for consistent chrome, and is built to be safe to interact with: the cart-badge pulse demo (in the Animations doc) uses local `useState`, not the real `CartContext`, specifically so clicking around in it can't add anything to a visitor's actual cart. **Gotcha:** never write the literal `<!-- demo:key -->` syntax in a doc's prose as an example — the splitter can't tell that occurrence apart from a real marker, and will silently swallow that part of the sentence.

### Order confirmation email (`vite.config.ts`, Resend)

This app has no real backend, so the order-confirmation email is sent from a **Vite dev-server middleware** (`orderEmailApiPlugin` in `vite.config.ts`, registered on `POST /api/send-order-email`) rather than a separate server — same origin as the app, so no CORS setup, and it works immediately under `npm run dev`. It calls Resend's REST API directly via `fetch` (no `resend` SDK dependency) using `RESEND_API_KEY` from `.env` (copy `.env.example`, add your own key from resend.com — free tier, no card required). The key is read via `loadEnv` in `vite.config.ts` and used only inside the server-side plugin, never passed through `define`/`import.meta.env`, so it can't leak into the client bundle.

**This only runs under `vite dev`** — `vite preview` and any real static-hosting deployment don't execute Vite middleware, so this would need to become a real serverless/backend endpoint before deploying anywhere.

Sender is Resend's sandbox address (`onboarding@resend.dev`); without verifying a custom domain, Resend only delivers to the email you signed up with, not arbitrary addresses — fine for local testing, a real limitation if this ever needs to email actual customers.

`Checkout.tsx`'s `handleSubmit` calls this endpoint _after_ dispatching `CLEAR_CART`, reusing the same closure-captured `state.items`/`state.totalPrice` pattern as the `orderTotal` capture (dispatch doesn't mutate `state` synchronously, so the pre-clear values are still valid in this function call). The email is fire-and-forget: a failed or unconfigured send is logged to the console but doesn't block the order-confirmed screen — checkout completion isn't allowed to depend on a non-critical side effect.

### Newsletter signup email (`api/subscribe.ts`)

Unlike the order-confirmation email above, this one is a **real Vercel serverless function** (`@vercel/node` runtime, using the `resend` SDK directly rather than a raw `fetch`), deployed automatically from its file path as `/api/subscribe`. That split matters for local dev: it does **not** run under plain `npm run dev`/`vite preview` (Vite never executes the `/api` folder) — testing it locally requires `vercel dev` instead. `NewsletterForm.tsx` posts `{ email }` and gets back a `SubscribeResponse` discriminated union (`{ success: true } | { success: false; error: string }`) exported from `api/subscribe.ts` itself and imported by the form component, so the request/response shape has exactly one definition shared by both sides. Same sandbox-sender caveat as the order email: `onboarding@resend.dev` only delivers to the Resend account owner's own address without a verified custom domain.

## Current status

All seven stages of the original build plan are implemented, plus two real Resend email sends (order confirmation via a dev-only Vite middleware, newsletter signup via a real Vercel serverless function — see above for both). Aside from `api/subscribe.ts`, no production backend exists for this project; the storefront/cart/checkout are entirely client-side simulations.
