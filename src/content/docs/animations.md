# Animations

All motion in this app is Framer Motion, with one deliberate exception (the testimonial spotlight, covered last). Every technique below is used for a specific reason tied to _when_ the animation should trigger — mount, scroll position, a gesture, or a state change — not interchangeably.

The section immediately below walks the same material a different way: in the order a visitor actually experiences it, biggest effect first, down to the smallest hover nuance. Everything after that ("`animate` — runs unconditionally on mount" onward) is the same set of effects organized by _mechanism_ instead of _location_, for when you already know which technique you're looking for.

## A tour of the site, hero to hover

### The hero: the biggest, most orchestrated animation on the site

The first thing a visitor sees is also the most choreographed effect in the app: the headline, subheading, and CTA row fade/slide up in sequence (`staggerChildren: 0.15`, see `animate` below), while the hero product photo continuously drifts a few pixels toward the cursor (`useMotionValue`/`useTransform`/`useSpring`, also below). Both run unconditionally on mount — there's no scroll gate here, because this content is already on screen at `y = 0`.

### Scroll-triggered reveals: the landing page's rhythm

Every section below the hero — trust signals, category tiles, featured products, testimonials, and the closing CTA — fades/slides in via `whileInView` the moment it crosses into the viewport, each one staggered by its own index (`delay: index * 0.1`) rather than a shared stagger parent. `viewport={{ once: true }}` means a visitor scrolling back up never sees any of it replay — first impression only.

### Hover & tap: the interactive surfaces

- **`ProductCard`** scales to `1.03` under the pointer (`whileHover`, reverts automatically on mouse-leave), and its quick-add button is its own small choreography: invisible until hovered (`opacity-0 group-hover:opacity-100`), shrinking slightly on click (`active:scale-95`), and — critically — _always visible_ on touch devices via `[@media(hover:none)]:opacity-100`, since "hover to reveal" has no equivalent on a phone.
- A **"Best Seller"/"New" badge** on a product's image fades and scales in from `0.8 → 1` the moment the card mounts (`motion.span`, plain `animate`, no stagger) — a small enough detail that it's easy to miss it's animated at all rather than just... there.
- The homepage's **category tiles** use the identical `whileHover={{ scale: 1.03 }}` as `ProductCard`, and for the same reason: cheap, obvious, auto-reverting feedback that a tile is clickable.
- The **"Shop the Full Collection" CTA** at the bottom of the homepage layers four effects onto one button: a `whileHover`/`whileTap` scale (`1.05` / `0.96`) on its wrapper, an indigo→violet→indigo gradient that sweeps across via an animated `background-position` on hover, a drop shadow that intensifies from `shadow-indigo-500/40` to `shadow-indigo-400/60`, and an `ArrowRight` icon that nudges right (`group-hover/button:translate-x-1`) using the `group/button` class `Button`'s own `cva` config already applies — no extra wrapper needed for that last part.

### State-driven pulses: the cart badges

`Header`'s cart-count badge and `FloatingCartButton`'s badge both "pop" (`scale: [1, 1.35, 1]`) whenever an item is _added_ — not removed, not cleared — by changing the badge's `key` on every increase, which forces React to remount it and replay the animation from scratch. Both share one hook (`useCartPulseKey`, see [Custom Hooks](/docs/custom-hooks)) specifically so this "what counts as pulse-worthy" rule can't drift into two different answers in two different places. `FloatingCartButton` itself also fades/scales in once on mount (`animate`, not `whileInView` — it isn't part of the scroll flow, it's `fixed` to the viewport). There's a live version of this exact badge — same hook, same markup — further down, in "`key`-change remount."

### The testimonial spotlight: the one continuous, cursor-driven effect

Covered in full below, but worth flagging here for scale: this is the only effect on the site that updates on _every_ `mousemove` event rather than a discrete trigger (mount, scroll, hover, state change) — and the only one implemented without Framer Motion at all. There's a live, two-card version of it in "The testimonial spotlight" section further down — move your cursor between the cards rather than just over them.

### The smallest nuances

Not everything that moves is Framer Motion — plenty of feedback on this site is a one-line Tailwind `transition-colors` or `transition`, easy to overlook next to the showier effects above:

- Every nav link, footer link, and the floating cart button itself shift text/background color on hover via a plain `transition-colors` — no library, no spring, just a CSS transition on the color property.
- `ProductDetail`'s thumbnail and variant-swatch buttons transition their border color on selection (`transition-colors`), so switching between a product's colors/photos doesn't snap instantly.
- Toast notifications (quick-add "Added to cart", newsletter/checkout errors) come from `sonner`, not hand-rolled — its `Toaster` (`components/ui/sonner.tsx`) is configured here for theme/icons/colors only; the slide-and-fade enter/exit itself is the one animation in the app that isn't owned by this codebase's own code.

## `animate` — runs unconditionally on mount

`Home.tsx`'s hero uses a parent/child `variants` pair:

```tsx
const heroContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};
const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

<motion.div initial="hidden" animate="visible" variants={heroContainerVariants}>
  <motion.p variants={heroItemVariants}>Nexus Gear</motion.p>
  <motion.h1 variants={heroItemVariants}>...</motion.h1>
  {/* ...more children, all with variants={heroItemVariants} */}
</motion.div>;
```

The parent just orchestrates timing via `staggerChildren` — each child transitions `hidden → visible` independently, staggered 0.15s apart, without declaring its own `initial`/`animate` (it inherits both from the parent). `animate="visible"` is the right choice here specifically because the hero is the first thing visible on page load — there's no "scroll into view" moment to gate on.

## `whileInView` — driven by scroll position, not mount time

Every other scroll-triggered section on the landing page (trust signals, category tiles, featured products, testimonials) uses `whileInView` instead:

```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-50px" }}
  transition={{ duration: 0.3, delay: index * 0.1, ease: "easeOut" }}
>
```

`viewport={{ once: true }}` stops the animation from replaying every time the element scrolls in and out of view. Since these are independent elements rather than children of a shared stagger parent, the "stagger" effect is faked with a manual `delay: index * 0.1` in each item's own `transition` — each element animates on its own, just offset by its position in the list.

## `whileHover` — gesture-driven, auto-reverts

`ProductCard.tsx` and the homepage's category tiles both use:

```tsx
<motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.15 }}>
```

This only applies while the pointer is actually over the element, and automatically animates back out on mouse-leave — no manual state tracking required. It's purely gesture-driven, unlike `animate` (targets a fixed value regardless of input) or `whileInView` (targets scroll position). The box-shadow hover effect alongside it (`hover:shadow-lg`) is plain Tailwind, not Framer Motion — only the scale needs spring/gesture behavior.

## `useMotionValue` / `useTransform` / `useSpring` — continuous, input-driven values

The hero's mouse-parallax product card is the one effect that needs to continuously track a live input (the cursor) rather than target a fixed value:

```ts
const mouseX = useMotionValue(0);
const mouseY = useMotionValue(0);
const floatX = useTransform(mouseX, [-0.5, 0.5], [-14, 14]);
const floatY = useTransform(mouseY, [-0.5, 0.5], [-14, 14]);
const springX = useSpring(floatX, { stiffness: 150, damping: 20, mass: 0.5 });
const springY = useSpring(floatY, { stiffness: 150, damping: 20, mass: 0.5 });
```

`onMouseMove` sets `mouseX`/`mouseY` to the pointer's position as a `-0.5..0.5` fraction of the hero's width/height. `useTransform` maps that straight to a fixed `[-14, 14]` pixel range, so however far the cursor roams inside the hero, the card's translation can't exceed that cap. `useSpring` wraps the transformed value so the card always _eases_ toward its target — including the reset to `0` on mouse-leave, which would otherwise snap instantly (`MotionValue.set()` is a non-animated assignment). This gives one continuous code path for both "tracking" and "resetting," rather than special-casing the leave event.

## `key`-change remount — replaying an animation on demand

`Header`'s cart badge and `FloatingCartButton` both pulse via a changing `key`, not `AnimatePresence`:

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

Changing an element's `key` forces React to unmount the old node and mount a fresh one, replaying its `initial → animate` transition from scratch — a simple way to "retrigger" an animation on a state change without `AnimatePresence`, since there's no _exit_ animation needed (the badge doesn't animate away, it just pops when the count grows). `pulseKey` itself comes from the shared [`useCartPulseKey`](/docs/custom-hooks) hook, which only bumps on an _increase_ in `totalItems`.

<!-- demo:cart-badge-pulse -->

This demo's `count` is local state, not the real cart — but the badge, the hook, and the pulse animation are the exact same code `Header` and `FloatingCartButton` run. Click "Add item" a few times, then "Reset": the reset drops `count` straight to `0` with no pulse, since `useCartPulseKey` only reacts to an _increase_.

## The testimonial spotlight — not Framer Motion at all

The cursor-proximity glow across the testimonials grid is a deliberate exception — implemented with direct DOM mutation instead of Framer Motion or React state, because it needs to update on every pixel of mouse movement without triggering a React re-render per frame:

```ts
const handleTestimonialMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
  const { clientX, clientY } = event;
  for (const card of testimonialCardRefs.current) {
    if (!card) continue;
    const rect = card.getBoundingClientRect();
    const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
    const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
    const distance = Math.sqrt(dx * dx + dy * dy);
    const opacity = Math.max(0, 1 - distance / SPOTLIGHT_MAX_DISTANCE);
    card.style.setProperty("--x", `${clientX - rect.left}px`);
    card.style.setProperty("--y", `${clientY - rect.top}px`);
    card.style.setProperty("--opacity", opacity.toString());
  }
};
```

A single `mousemove` handler lives on the whole grid (not per-card), and on every event it loops over every card's `getBoundingClientRect()`. `dx`/`dy` compute the distance from the cursor to the _nearest point_ of each card's rect — `0` if the cursor is inside it, otherwise the distance to the closest edge or corner. That distance maps to a linear opacity falloff, written straight onto the card's own DOM node via `element.style.setProperty()`. `TestimonialCard` (a `forwardRef` component) only ever reads those custom properties in inline `style`:

```tsx
style={{
  opacity: "var(--opacity, 0)",
  background: "radial-gradient(350px circle at var(--x, 50%) var(--y, 50%), rgba(129, 140, 248, 0.8), transparent 70%)",
}}
```

Because `--opacity` is a continuous function of distance rather than a boolean `:hover`, a card can glow from cursor proximity even while the cursor sits over a _neighboring_ card — producing one shared "spotlight" effect across the grid instead of each card only reacting to its own literal hover.

<!-- demo:testimonial-spotlight -->

Two real `TestimonialCard`s, the same distance formula, scoped to just this pair instead of the full grid. Move the cursor into the gap between them, rather than directly over either card, to see the detail described above: proximity lights up both at once, not whichever one is literally under the pointer.

## A debugging gotcha worth knowing

`getComputedStyle(element).opacity` returns an element's _own_ opacity, not its effective rendered opacity. Checking it on a `motion(Link)` instead of its animated `motion.div` parent looked like a broken `whileInView` during verification — it wasn't; the animation was on the wrapper the whole time. When debugging animation state, inspect the actual `motion.*` element the animation targets, not a nested child.

## Every technique, at a glance

| Technique                                         | Trigger                                  | Where it's used                                                             | Reverts automatically?                                                                                               |
| ------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `animate` + `variants` + `staggerChildren`        | Mount                                    | Hero headline/subhead/CTA                                                   | No — targets a fixed end state once                                                                                  |
| `whileInView` + `viewport={{ once: true }}`       | Scroll position                          | Trust signals, category tiles, featured products, testimonials, closing CTA | No — `once: true` means it never replays or reverts                                                                  |
| `whileHover`                                      | Pointer gesture                          | `ProductCard`, category tiles                                               | Yes — reverts on mouse-leave automatically                                                                           |
| `useMotionValue` / `useTransform` / `useSpring`   | Continuous input (cursor position)       | Hero's parallax product card                                                | Yes — springs back toward `0` on mouse-leave                                                                         |
| `key` change (remount)                            | A state change (`totalItems` increasing) | `Header` cart badge, `FloatingCartButton`                                   | N/A — replays `initial → animate` once per key change, no persistent "reverted" state                                |
| Direct DOM `style.setProperty` (no Framer Motion) | Every `mousemove` event                  | Testimonials grid spotlight                                                 | Yes — opacity falls off to `0` continuously as the cursor moves away, and is explicitly reset to `0` on `mouseleave` |

## A known gap: no `prefers-reduced-motion` handling

None of the motion in this app — not the hero's parallax, not the `whileInView` reveals, not the testimonial spotlight — currently checks the user's OS-level "reduce motion" accessibility preference. Framer Motion supports this via its `useReducedMotion()` hook (which reads `prefers-reduced-motion: reduce` and lets a component conditionally skip or simplify an animation), but nothing in this codebase calls it yet. For a visitor with that OS setting enabled, every animation described on this page still plays at full effect.

This is worth flagging explicitly rather than leaving implicit: it's a real gap for motion-sensitive users, and the fix (wrapping the more aggressive effects — the hero parallax and the testimonial spotlight are the best first candidates, since they're the most continuous/attention-grabbing) is a scoped, well-understood change if it's ever prioritized, not a structural rework of how animation is done in this app.
