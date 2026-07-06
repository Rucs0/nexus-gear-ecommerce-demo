# Components

## Reusable UI shared across pages

A handful of components are deliberately built once and reused everywhere they're needed, rather than forked per page:

### `ProductCard` (`components/ProductCard.tsx`)

The single product card used on both `Home` (featured products) and `Shop` (the full catalog grid). It takes one prop, `product: Product`, and handles its own quick-add-to-cart button, star rating, badge, and stock state internally.

Its DOM structure is a little more deliberate than it looks: the outer element is a `motion.div`, not a link, even though the whole card is clickable. That's because it also renders an interactive quick-add `<button>` layered over the product image, and a `<button>` can't legally live inside an `<a>` (browsers un-nest it, breaking the click target). Instead, the product name is the one real `Link`, stretched over the entire card with `after:absolute after:inset-0` so the card still reads as "one big clickable tile" — while the quick-add button, given a higher `z-index`, still intercepts its own clicks first.

### `QuantityStepper` (`components/QuantityStepper.tsx`)

A controlled `−` / number / `+` stepper, shared between `ProductDetail` (choosing a quantity before adding to cart) and `Cart` (adjusting an existing line's quantity). It owns no state itself:

```ts
export interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
}
```

Both call sites wire it to completely different underlying state (`ProductDetail`'s local `useState`, `Cart`'s `dispatch({ type: "UPDATE_QUANTITY", ... })`) — the component itself just renders the control and reports a new value via `onChange`, clamped to `[min, max]`.

<!-- demo:quantity-stepper -->

### `StarRating` (`components/StarRating.tsx`)

A single-prop (`rating: number`) presentational component — five stars, filled up to the rounded rating, plus the numeric value as text. Shared between `ProductCard` and `ProductDetail`.

<!-- demo:star-rating -->

### `FilterSidebar` and `SortDropdown` (`components/`)

Both are fully controlled — they own no internal state, just render whatever props they're given and call the handlers they're passed. All the actual filter/sort state lives in `Shop.tsx`. This keeps the "source of truth" in exactly one place (the page), and the two components trivially testable/reusable since they're pure functions of their props.

### `FloatingCartButton` and `NewsletterForm` (`components/`)

Both were pulled out of `Home.tsx` specifically for re-render isolation. `FloatingCartButton` reads `useCartState()` and re-renders on every cart change; `NewsletterForm` owns `email`/`subscribed` local state that changes on every keystroke. Extracting each into its own component means those updates only re-render a small, self-contained component instead of the entire (fairly large) landing page.

### `TestimonialCard` (`components/TestimonialCard.tsx`)

A `forwardRef` component with no mouse-tracking logic of its own. `Home.tsx`'s testimonials grid owns a single `mousemove` handler across the whole grid, and writes `--x` / `--y` / `--opacity` CSS custom properties directly onto each card's DOM node (obtained via the forwarded ref) so a card can glow based on cursor proximity — even when the cursor is over a neighboring card, not just literal hover on that one card. See [Animations](/docs/animations) for the full mechanism.

### `Header`'s brand mark and icon nav links (`components/Header.tsx`, `components/icons/`)

`NexusGearLogo` (`components/icons/NexusGearLogo.tsx`) is the hexagon-and-hub mark rendered next to the wordmark in `Header`'s brand link, and it isn't unique to the storefront — the same component is reused in both docs shells (`DocsLayout`'s mobile top bar, `DocsSidebar`'s persistent desktop rail), so all three brand links share one visual identity instead of three hand-drawn copies. `GithubIcon` is reused the same way for the "view source" link.

All four storefront nav links (`Home`, `Shop`, `Docs`, `Cart`) share one `navLinkClasses` function, and that function is itself `inline-flex items-center gap-1.5` — the icon-bearing links (`Docs`, `Cart`) render their `lucide-react` icon as a direct child of the `NavLink`, not wrapped in a nested `<span>`. That distinction isn't cosmetic: a nested inline-flex span inside the link previously gave those two links a different effective baseline than the plain-text `Home`/`Shop` links, so they sat a couple of pixels above the others despite a parent `items-center`. Moving the flex layout onto the link itself, rather than a child wrapper, fixed it.

### `Layout` and `Footer` (`components/Layout.tsx`, `components/Footer.tsx`)

`Layout` is the storefront's shell — `Header` + `<Outlet />` + `Footer` — mounted once by `App.tsx`'s parent `<Route>` so every storefront page renders inside it without repeating the wrapper. It's deliberately minimal:

```tsx
function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
```

`flex-1` on `<main>` is what pushes `Footer` to the bottom of the viewport even on short pages, rather than it floating up directly under a small amount of content. `Footer` itself has no props and no state — it's a static copyright line, kept as its own component only so `Layout` doesn't inline it (matching the "just the shell" spirit of the file).

## shadcn/ui primitives (`components/ui/`)

`Button`, `Input`, `Label`, `Select`, `Slider`, `Checkbox`, and `sonner`'s `Toaster` were generated by the shadcn CLI and then hand-edited to fit this app's dark-only, slate/indigo theme. They're not an external package — they're expected to be opened and modified directly when a default doesn't fit (this happened with `Checkbox`, whose default border/background were too low-contrast against `slate-950`). See [Styling & Theming](/docs/styling-theming) for how `Button` in particular uses `class-variance-authority` (CVA) to define its `variant`/`size` props as data, and how its `asChild` prop lets it render as a real `<a>` via `Radix`'s `Slot`.

A quick reference for where each primitive is actually used in this app, since none of them are decorative — every one solves a specific problem:

| Primitive          | Used in                                        | What it's doing                                                                                                                                |
| ------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`           | Everywhere a CTA or submit action appears      | `asChild` renders it as a `Link` for navigation CTAs (hero, footer CTA); plain `<button>` form for in-page actions (filter toggle, "Reset")    |
| `Input`            | `FormField` (Checkout), `NewsletterForm`       | Native input styled consistently; `aria-invalid` (set via `FormField`'s `error` prop) triggers its built-in destructive-state border/ring      |
| `Label`            | `FormField`, `FilterSidebar`                   | Associates a visible label with its control via `htmlFor`, for both mouse and screen-reader users                                              |
| `Select`           | `SortDropdown`                                 | A fully accessible custom-styled dropdown (native `<select>` styling is hard to theme consistently across browsers)                            |
| `Slider`           | `FilterSidebar`'s price range                  | A two-thumb range input — no equivalent exists as a native HTML control                                                                        |
| `Checkbox`         | `FilterSidebar`'s category/in-stock filters    | Radix-based, so it's fully keyboard- and screen-reader-accessible without hand-rolling `aria-checked` logic                                    |
| `Toaster` (sonner) | Rendered once in `App.tsx`, outside the router | The mount point for every `toast(...)` call anywhere in the app (add-to-cart, remove-from-cart, order placed) — see [Features](/docs/features) |

## The docs section's own components (`components/docs/`)

The `/docs` route has two components of its own, separate from the storefront's reusable set, since they solve problems specific to rendering documentation rather than shopping:

- **`DocsSidebar`** — the nav list itself: renders the `NexusGearLogo` brand link, reads `DOCS_NAV` from `data/docsNav.ts` and renders a `NavLink` per page, plus a "Back to store" link. It's rendered twice by `DocsLayout` (once for the always-visible desktop sidebar, once inside the mobile overlay) with the same component and an `onNavigate` callback that closes the overlay on click — rather than forking two separate sidebar implementations for desktop vs. mobile.
- **`MarkdownRenderer`** — wraps `react-markdown`, supplying the `code` (syntax highlighting) and `a` (client-side routing for internal doc links) overrides. See [Overview](/docs/overview) for why this approach was chosen over MDX, and [TypeScript](/docs/typescript) for how its content is loaded and typed.
- **`components/docs/demos/`** — live, interactive component demos embedded inside a doc page, not just a code snippet describing one. A doc's markdown source drops a marker comment (`demo` followed by a colon and a registry key, on its own line) at the spot a demo should appear; `MarkdownRenderer` splits the raw content on that pattern _before_ handing each piece to `react-markdown`, and renders the matching entry from `DOCS_DEMOS` (`demos/index.ts`) in between two independently-rendered markdown chunks — rather than teaching `react-markdown`'s own `code`/`pre` renderers about a custom fence syntax. (Deliberately not shown verbatim in this bullet: writing the literal marker in prose would make _this sentence_ get parsed as one too.) Every demo is wrapped in `DocsDemoFrame` for consistent "Live demo" chrome, and is built to be safe to click around in: [Animations](/docs/animations)'s cart-badge demo uses local `useState`, not the real `CartContext`, specifically so playing with it can't add anything to a visitor's actual cart.

## Composition patterns worth noting

- **Explicit prop interfaces everywhere.** Every component's props are a named, exported interface (`ProductCardProps`, `QuantityStepperProps`, `FormFieldProps`, ...) rather than an inline object type — makes the contract visible from an import alone, and gives every prop a place to attach a doc comment if one's ever needed.
- **`FormField` (`components/FormField.tsx`)** wraps shadcn's `Input` + `Label` and forwards all native input props via `InputHTMLAttributes<HTMLInputElement>`, adding just `label` and an optional `error` string. Passing `error` sets `aria-invalid`, which triggers `Input`'s built-in destructive-state styling — no hand-rolled conditional classes needed in `Checkout.tsx`, which renders nine of these.
- **Focus rings added by hand where shadcn doesn't provide them.** shadcn components (`Button`, `Input`, etc.) get a focus ring for free. Hand-rolled interactive elements — `Header`'s nav links, `ProductCard`'s image/thumbnail buttons, `Cart`'s remove/clear controls — all carry an explicit `focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950` utility chain added for keyboard-navigation parity.
