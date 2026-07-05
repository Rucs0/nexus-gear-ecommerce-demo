# Features

## Product filtering & sorting (`Shop.tsx`)

`Shop.tsx` does **not** store a separate "filtered products" state variable. Instead, `visibleProducts` is `useMemo`'d by chaining `.filter().filter().filter().sort()` directly over the static `products` array, keyed on the current filter/sort controls:

```ts
const visibleProducts = useMemo(() => {
  const [minPrice, maxPrice] = priceRange;
  return products
    .filter((product) => selectedCategories.length === 0 || selectedCategories.includes(product.category))
    .filter((product) => product.price >= minPrice && product.price <= maxPrice)
    .filter((product) => !inStockOnly || product.variants.some((variant) => variant.inStock))
    .sort((a, b) => {
      switch (sortBy) {
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "rating-desc": return b.rating - a.rating;
      }
    });
}, [selectedCategories, priceRange, inStockOnly, sortBy]);
```

This is a derived-state pattern: the "result" is always recomputed from the one source of truth (`products`) plus the current controls, so there's no second copy of the product list that could ever drift out of sync with the real catalog. `useMemo` just avoids redoing the work on unrelated re-renders.

The category checkboxes, price range slider, and in-stock toggle are all plain `useState` in `Shop.tsx` — `FilterSidebar` and `SortDropdown` are fully controlled and own none of it themselves.

Category tiles on the homepage link to `/shop?category=<slug>`; `Shop.tsx` reads that query param once, on mount, as the *initial* value for `selectedCategories` — it isn't kept in sync with the URL afterward. It's an alternate way to seed the filter state, not a second source of truth.

## Product detail & variant selection (`ProductDetail.tsx`)

Each product has one or more `ProductVariant`s (currently just color + stock status). The page tracks `selectedVariant`, `selectedImageIndex`, and `quantity` as local `useState`, defaulting the variant to the first in-stock one:

```ts
const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
  () => product?.variants.find((v) => v.inStock) ?? product?.variants[0] ?? null,
);
```

Out-of-stock variants are still shown (so a visitor can see what colors exist) but rendered disabled, struck through, and unclickable. "Add to Cart" is disabled entirely if the currently selected variant is out of stock, and its label swaps to "Out of Stock."

## Cart (`context/CartContext.tsx`, `pages/Cart.tsx`)

Fully covered in [State Management](/docs/state-management). From a feature standpoint: adding a product dispatches `ADD_ITEM`; if the same product + variant color is already in the cart, quantities merge into the existing line rather than creating a duplicate row. `Cart.tsx` renders each line with a `QuantityStepper` (dispatching `UPDATE_QUANTITY`) and a remove button (`REMOVE_ITEM`), plus an order summary reading `state.totalItems`/`totalPrice` directly — never a separately maintained running total.

`ProductCard`'s quick-add button skips the variant picker entirely — it adds whichever in-stock variant comes first, since there's no room for a full picker on a grid card. The full variant choice still lives on `ProductDetail` for anyone who cares which color they get.

## Checkout flow (`pages/Checkout.tsx`)

A fully client-side, simulated checkout — no real payment processing, and the page says so directly in its payment section ("no real payment is processed and no card data is transmitted anywhere").

- **Validation** (`validate(values)`) runs on submit, covering required fields, email format, a 5-digit ZIP (with optional +4), a 16-digit card number, `MM/YY` expiry (checked against the actual current date, not just format), and a 3–4 digit CVC.
- **Per-field error clearing**: `handleChange` clears a field's individual error the instant it's edited, rather than leaving a stale "required" message under text the visitor already fixed. Full validation still re-runs at submit as the final check.
- **Order confirmation**: on success, the page captures `state.totalPrice` into local state (`setOrderTotal`) *before* dispatching `CLEAR_CART` — since `CLEAR_CART` zeroes `totalPrice`, the confirmation screen needs to have already grabbed the real number.
- **The confirmation email is best-effort.** After the order "succeeds" for the user, `Checkout.tsx` posts to `/api/send-order-email` (see [Architecture](/docs/architecture) for the dev-only middleware behind it). A failed or unconfigured send is logged to the console, never surfaced to the visitor — checkout completion can't depend on a non-critical side effect succeeding.

## Landing page (`pages/Home.tsx`)

Hero, trust-signal strip, category tiles, featured products, a newsletter panel, and a testimonials section with a closing CTA — see [Animations](/docs/animations) for how each section's motion is implemented, and [Components](/docs/components) for the extracted pieces (`FloatingCartButton`, `NewsletterForm`, `TestimonialCard`).

## Toast notifications (sonner)

Every cart-affecting action across the app surfaces a toast via `sonner`, mounted once in `App.tsx` (`<Toaster />`, outside the router so it survives route changes) and triggered from wherever the action actually happens:

- **Quick-add** (`ProductCard`) — `toast.success("Added {name} to cart", { description: variant.color })`
- **Add to cart** (`ProductDetail`) — the same success toast, but with an action button: `{ label: "View Cart", onClick: () => navigate("/cart") }`, so a visitor can jump straight to their cart without hunting for the header link
- **Remove from cart** (`Cart.tsx`) — a plain `toast(...)`, no success styling, since removing an item isn't a "win" the way adding one is
- **Clear cart** (`Cart.tsx`) — same plain-toast treatment as remove
- **Order placed** (`Checkout.tsx`) — `toast.success("Order placed!", { description: "Your order totaling $X is confirmed." })`

Toasts are the app's one mechanism for transient, non-blocking feedback — distinct from the checkout page's inline validation errors (which persist until fixed) and from `NewsletterForm`'s success state (which persists until the page is reloaded, since it replaces the form rather than layering a temporary message over it).

## Accessibility

Accessibility isn't handled by a single component — it's a set of small, consistent decisions applied everywhere the same problem recurs:

- **Focus rings on hand-rolled interactive elements.** shadcn components get one for free; plain `<Link>`/`<button>` elements (`Header` nav links, `ProductCard`'s image/thumbnail buttons, `Cart`'s remove/clear controls, `ProductDetail`'s variant swatches) all carry an explicit `focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950` chain, added by hand for keyboard-navigation parity with the shadcn kit.
- **`aria-invalid` drives validation styling, not a hand-rolled conditional class.** `FormField` sets `aria-invalid={Boolean(error)}` on the underlying `Input`, which both triggers its built-in destructive-state border/ring *and* tells assistive tech the field is currently invalid — one prop serving both a visual and a semantic purpose.
- **`aria-live="polite"` on `NewsletterForm`'s success message.** The live region (a `<div aria-live="polite">`) wraps the conditional form/success swap and exists in the DOM *before* the content inside it changes — attaching `aria-live` to the newly-inserted success `<p>` directly would have been too late for some screen readers to pick up, since the region itself would be new at the same moment its content changed.
- **`aria-label`s on icon-only or ambiguous controls** — `QuantityStepper`'s `−`/`+` buttons (`"Decrease quantity"`/`"Increase quantity"`), `Cart`'s remove button (`` `Remove ${name} (${color})` ``), `FloatingCartButton` (`` `View cart, ${totalItems} item(s)` ``) — anywhere the visible content alone (an icon, a symbol) wouldn't tell a screen reader user what the control does.
- **A touch-input fallback for hover-gated UI.** `ProductCard`'s quick-add button is normally revealed via `group-hover:opacity-100` — invisible until the card is hovered. On a touch device there's no hover state at all, so without a fallback the button would be present in the DOM (and tappable) but never visible. The `[@media(hover:none)]:opacity-100` arbitrary variant forces it visible whenever the device has no hover capability, independent of the `group-hover` rule.
- **Semantic form structure in `FilterSidebar`** — `<fieldset>`/`<legend>` group the category checkboxes and the price slider as named groups, rather than a flat list of checkboxes with no indication of what they're filtering.

## The docs section (`/docs`)

The documentation you're reading right now is itself a shipped feature, not just internal notes — a fully in-app, browsable architecture reference at `/docs`, built from markdown and rendered with syntax highlighting. See [Architecture](/docs/architecture) for how its routing/layout is structured, [Components](/docs/components) for the two components specific to it, and [Overview](/docs/overview) for why markdown + `react-markdown` was chosen as the rendering approach over MDX.
