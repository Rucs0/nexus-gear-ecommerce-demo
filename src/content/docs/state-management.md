# State Management

## Two different kinds of state, two different tools

This codebase makes a deliberate distinction, and it's the single most load-bearing architectural decision in the app:

- **Context + `useReducer`** is for state shared across parts of the tree that have no other relationship to each other. The cart is the only example: `Header`'s badge, `ProductCard`/`ProductDetail`'s "Add to Cart", and the `Cart`/`Checkout` pages all need to agree on the same cart, but none of them are each other's parent or child.
- **Plain `useState`** is for state local to a single page or component, that nothing outside it reads or writes — `Shop.tsx`'s filter/sort controls, `Checkout.tsx`'s form values, `ProductDetail.tsx`'s selected image/variant/quantity.

The rule of thumb: don't reach for Context just because a piece of state feels "important." Reach for it only when two components that aren't in a direct ancestor/descendant relationship both need the same data.

## The cart reducer

`src/types.ts` defines the shape of everything the reducer works with:

```ts
export interface CartItem {
  product: Product;
  selectedVariant: ProductVariant;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export type CartAction =
  | { type: "ADD_ITEM"; payload: { product: Product; selectedVariant: ProductVariant; quantity: number } }
  | { type: "REMOVE_ITEM"; payload: { productId: string; variantColor: string } }
  | { type: "UPDATE_QUANTITY"; payload: { productId: string; variantColor: string; quantity: number } }
  | { type: "CLEAR_CART" };
```

`CartAction` is a discriminated union — every variant is tagged by its `type` field. Inside `cartReducer`'s `switch`, TypeScript narrows `action` to the exact variant for each `case`, so `action.payload` is fully typed with no casting required. This is also why the codebase dispatches raw action objects at call sites (`dispatch({ type: "ADD_ITEM", payload: {...} })`) instead of wrapping each one in a named method — the union's shape stays visible exactly where it's used.

A few rules baked into the reducer itself:

- **A cart line is identified by product + variant color together**, not product alone (`isSameLine`). Two colors of the same keyboard are two separate rows.
- **`UPDATE_QUANTITY` with `quantity <= 0` removes the line** rather than leaving a zero-quantity row for the UI to special-case.
- **Totals are always recomputed, never patched.** `computeTotals(items)` re-derives `totalItems`/`totalPrice` from `items` on every single action. This means the totals can never drift out of sync with the actual line items — there's no code path that increments a running total independently of the items array.
- **Cart state is in-memory only.** A page reload clears it. There's no backend to persist it against, so this is a deliberate simplification, not an oversight.

## Why state and dispatch are split into two contexts

```ts
const CartStateContext = createContext<CartState | null>(null);
const CartDispatchContext = createContext<Dispatch<CartAction> | null>(null);
```

`useReducer`'s `dispatch` function is referentially stable across renders — React guarantees the same function reference every time. `state`, on the other hand, is a new object every time an action fires.

If both were exposed through a single combined context value (`{ state, dispatch }`), that object literal would be recreated on every render regardless of whether `dispatch` or `state` changed, so **every** consumer of that context would re-render on every cart action — including components that only ever call `dispatch` and never read the cart's contents.

Splitting them into `CartStateContext` and `CartDispatchContext` fixes this:

```tsx
export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  return (
    <CartDispatchContext.Provider value={dispatch}>
      <CartStateContext.Provider value={state}>{children}</CartStateContext.Provider>
    </CartDispatchContext.Provider>
  );
}
```

Three hooks are exported for consuming this:

- `useCartState()` — for components that only read the cart (`Header`, `FloatingCartButton`)
- `useCartDispatch()` — for components that only mutate it (`ProductCard`'s quick-add, `ProductDetail`'s "Add to Cart")
- `useCart()` — a convenience wrapper returning both, for components that genuinely need both in the same place (`Cart.tsx`, `Checkout.tsx`)

A component that calls `useCartDispatch()` never re-renders when cart state changes, because it never subscribed to `CartStateContext` in the first place. That's the entire point of the split — it's a render-isolation technique, not incidental file structure.

## Where this pattern does *not* apply

`Checkout.tsx`'s form values/errors are a good contrast case. They're page-local `useState`, defined in the page itself (not `types.ts`, since they're UI-specific, not domain models):

```ts
interface CheckoutFormValues {
  name: string;
  email: string;
  /* ...address, city, state, zip, cardNumber, expiry, cvc */
}
type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;
```

Even though `Checkout.tsx` also reads cart state via `useCart()`, the form values live in ordinary `useState` — nothing outside this one page needs them, so they don't belong in Context. Same story for `Shop.tsx`'s filter/sort state and `ProductDetail.tsx`'s selected variant/image/quantity.

## Reducer edge cases worth knowing

A few behaviors that aren't obvious just from reading `cartReducer`'s happy path, but matter if you're extending it:

- **`ADD_ITEM` merges quantities, it doesn't append duplicate rows.** If `kb-aurora-tkl` in `Graphite` is already in the cart and `ADD_ITEM` fires again for the same product + variant, `isSameLine` finds the existing line and the new quantity is *added* to it (`item.quantity + quantity`), not set to it. Calling `ADD_ITEM` twice with `quantity: 1` for the same line results in a quantity of `2`, not two separate lines each showing `1`.
- **`REMOVE_ITEM` and `UPDATE_QUANTITY` are no-ops on a line that doesn't exist.** Both filter/map over `state.items` looking for a match via `isSameLine`; if nothing matches, the array comes back unchanged (a new array reference, since `.filter()`/`.map()` always return new arrays, but with equivalent contents) and `computeTotals` recomputes the same totals. There's no error thrown for "remove a product that isn't in the cart" — this matters if a UI ever fires these actions from stale data (e.g. a cart line rendered from a snapshot that's since changed).
- **`CLEAR_CART` returns `initialState` directly**, not `{ ...state, items: [] }` or similar — it's the exact same object reference every time, which is safe here since `CartState` is never mutated in place anywhere in the reducer (every case constructs a new object via spreads or `computeTotals`).
- **`computeTotals` has no guard against negative or fractional quantities** beyond what the UI already prevents (`QuantityStepper`'s `min`/`max` clamping, and `UPDATE_QUANTITY`'s `quantity <= 0` → remove-line rule). The reducer trusts its callers to have already validated input, consistent with this project's broader stance of only validating at real boundaries (see [Features](/docs/features)'s checkout validation, which *is* a real boundary — user-typed text — unlike a quantity that only ever comes from `QuantityStepper`'s own clamped `onChange`).

## Why Context + `useReducer` instead of an external state library

There's exactly one piece of genuinely cross-cutting client state in this app (the cart), and it has a small, fixed set of operations (`ADD_ITEM`/`REMOVE_ITEM`/`UPDATE_QUANTITY`/`CLEAR_CART`). A library like Redux, Zustand, or Jotai earns its cost when there are many independent slices of state, when middleware (persistence, devtools time-travel, undo/redo) is actually needed, or when the update logic is complex enough that colocating it with components becomes unwieldy. None of that is true here — `useReducer` already gives centralized, predictable, action-based updates, and Context already gives cross-tree sharing. Reaching for a dependency to solve a problem the built-in hooks already solve would just be surface area with nothing to show for it. If this app grew a second genuinely cross-cutting concern (say, a wishlist, or multi-currency pricing shared across pages), the same Context + `useReducer` shape — not a new library — would be the first thing to reach for again, following the same reasoning that shaped the cart.
