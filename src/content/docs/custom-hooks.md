# Custom Hooks

There's one custom hook in this codebase, plus the context hooks documented in [State Management](/docs/state-management) (`useCartState`, `useCartDispatch`, `useCart`). Each is extracted for a specific reason — not "because hooks are good practice," but because two unrelated call sites needed to share exact behavior.

## `useCartPulseKey` (`src/hooks/useCartPulseKey.ts`)

```ts
export function useCartPulseKey(count: number): number {
  const previousCount = useRef(count);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (count > previousCount.current) {
      setPulseKey((key) => key + 1);
    }
    previousCount.current = count;
  }, [count]);

  return pulseKey;
}
```

**What it does:** bumps a counter every time `count` *increases* — never on a decrease, and never when it resets to 0. The returned `pulseKey` is meant to be used as a React `key` prop on a `motion.span` badge:

```tsx
<motion.span
  key={pulseKey}
  initial={{ scale: 1 }}
  animate={{ scale: [1, 1.35, 1] }}
  transition={{ duration: 0.3, ease: "easeOut" }}
>
  {totalItems}
</motion.span>
```

Changing an element's `key` forces React to unmount the old node and mount a fresh one, which replays its `initial → animate` transition from scratch. That's a simpler way to "retrigger" an animation on demand than reaching for `AnimatePresence`, since there's no exit animation needed here — the badge doesn't animate away, it just pops when the count grows.

**Why it's a hook and not just inline logic:** it's used in two places — `Header.tsx`'s nav cart badge and `FloatingCartButton.tsx` (rendered on the homepage) — and both need to agree on exactly the same rule: "pulse on increase, not on decrease or clear." If this logic were duplicated inline in both components, there'd be two independent implementations that could silently drift apart (e.g. one correctly ignoring `CLEAR_CART`, the other accidentally pulsing on it). Extracting it into one hook makes "what counts as a pulse-worthy change" a single source of truth.

**Why a `ref` instead of comparing against previous props/state directly:** `useRef` holds the previous count across renders without itself triggering a re-render when it's updated — exactly what's needed for a "compare to last time" check that shouldn't cause an extra render cycle on its own.

**Why the effect runs on every `count` change, not just increases:** the `if (count > previousCount.current)` check happens *inside* the effect, but `previousCount.current = count` runs unconditionally, on every effect execution regardless of direction. If the ref were only updated inside the `if` branch, a decrease immediately followed by an increase back to the same number would be missed (compared against a stale "previous" value from before the decrease), incorrectly failing to pulse. Updating the ref every time, outside the conditional, keeps "previous" always meaning "the value as of the last render" — never "the value as of the last increase."

**Why `pulseKey` is `useState`, not just a mutable ref exposed to the caller:** the whole point of `pulseKey` is to be passed as a React `key` prop, and React only reacts to a `key` change by remounting when it's read during a render that was actually triggered — a plain ref mutation doesn't cause a re-render at all, so the consuming component would never pick up the new `key` value. `setPulseKey` is what schedules that re-render.

## Testing considerations

There's no test suite in this repo (see the root `README.md`), but it's worth noting why `useCartPulseKey` is comparatively easy to reason about *if* tests were added later: it's a pure function of its one input (`count`) plus its own internal previous-value tracking, with no dependency on `CartContext`, routing, or any other app-level concern. It could be tested in isolation with `@testing-library/react-hooks`-style rendering — feed it a sequence of `count` values via re-renders and assert `pulseKey` only increments on the increases — without needing to mount `CartProvider` or any component tree at all. That decoupling (a hook that takes a plain value in and returns a plain value out, rather than reaching into Context itself) is a deliberate side benefit of how it's designed, not just how `useCartPulseKey` happens to be used today.

## Adding a new custom hook

If a piece of behavior needs to be shared between two or more components that aren't in a direct parent/child relationship, and that behavior is more than a couple of lines, it's a hook candidate — same threshold that justified extracting `useCartPulseKey`. Put it in `src/hooks/`, name it `useXyz`, and give it an explicit return type the way `useCartPulseKey` does (`number`, not an inferred type) so its contract is clear from the signature alone.

A few things worth checking before extracting one:

- **Does it need to read `CartContext` (or any other context) directly, or can it take plain values as arguments?** `useCartPulseKey` takes a plain `number` rather than calling `useCartState()` internally — that's what keeps it independently testable and reusable outside a cart-specific context (it doesn't actually know or care that the number it's tracking happens to be `totalItems`; it would work identically tracking any other monotonically-relevant count).
- **Does the hook need cleanup?** `useCartPulseKey` doesn't register any subscriptions, timers, or event listeners, so its effect has no cleanup function to return. A hook that does (e.g. one wrapping `addEventListener`, or a `setTimeout`) needs to return a cleanup function from its `useEffect`, run on unmount and before every re-run of the effect.
- **Is the return value's type explicit, or left to inference?** Hook return types are part of the hook's public contract in the same way a function's return type is — see [TypeScript](/docs/typescript) for how this project treats hook signatures versus internal derived values differently.
