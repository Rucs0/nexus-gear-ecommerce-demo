# Animations

All motion in this app is Framer Motion, with one deliberate exception (the testimonial spotlight, covered last). Every technique below is used for a specific reason tied to *when* the animation should trigger — mount, scroll position, a gesture, or a state change — not interchangeably.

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
</motion.div>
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

`onMouseMove` sets `mouseX`/`mouseY` to the pointer's position as a `-0.5..0.5` fraction of the hero's width/height. `useTransform` maps that straight to a fixed `[-14, 14]` pixel range, so however far the cursor roams inside the hero, the card's translation can't exceed that cap. `useSpring` wraps the transformed value so the card always *eases* toward its target — including the reset to `0` on mouse-leave, which would otherwise snap instantly (`MotionValue.set()` is a non-animated assignment). This gives one continuous code path for both "tracking" and "resetting," rather than special-casing the leave event.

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

Changing an element's `key` forces React to unmount the old node and mount a fresh one, replaying its `initial → animate` transition from scratch — a simple way to "retrigger" an animation on a state change without `AnimatePresence`, since there's no *exit* animation needed (the badge doesn't animate away, it just pops when the count grows). `pulseKey` itself comes from the shared [`useCartPulseKey`](/docs/custom-hooks) hook, which only bumps on an *increase* in `totalItems`.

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

A single `mousemove` handler lives on the whole grid (not per-card), and on every event it loops over every card's `getBoundingClientRect()`. `dx`/`dy` compute the distance from the cursor to the *nearest point* of each card's rect — `0` if the cursor is inside it, otherwise the distance to the closest edge or corner. That distance maps to a linear opacity falloff, written straight onto the card's own DOM node via `element.style.setProperty()`. `TestimonialCard` (a `forwardRef` component) only ever reads those custom properties in inline `style`:

```tsx
style={{
  opacity: "var(--opacity, 0)",
  background: "radial-gradient(350px circle at var(--x, 50%) var(--y, 50%), rgba(129, 140, 248, 0.8), transparent 70%)",
}}
```

Because `--opacity` is a continuous function of distance rather than a boolean `:hover`, a card can glow from cursor proximity even while the cursor sits over a *neighboring* card — producing one shared "spotlight" effect across the grid instead of each card only reacting to its own literal hover.

## A debugging gotcha worth knowing

`getComputedStyle(element).opacity` returns an element's *own* opacity, not its effective rendered opacity. Checking it on a `motion(Link)` instead of its animated `motion.div` parent looked like a broken `whileInView` during verification — it wasn't; the animation was on the wrapper the whole time. When debugging animation state, inspect the actual `motion.*` element the animation targets, not a nested child.

## Every technique, at a glance

| Technique | Trigger | Where it's used | Reverts automatically? |
| --------- | ------- | ---------------- | ----------------------- |
| `animate` + `variants` + `staggerChildren` | Mount | Hero headline/subhead/CTA | No — targets a fixed end state once |
| `whileInView` + `viewport={{ once: true }}` | Scroll position | Trust signals, category tiles, featured products, testimonials, closing CTA | No — `once: true` means it never replays or reverts |
| `whileHover` | Pointer gesture | `ProductCard`, category tiles | Yes — reverts on mouse-leave automatically |
| `useMotionValue` / `useTransform` / `useSpring` | Continuous input (cursor position) | Hero's parallax product card | Yes — springs back toward `0` on mouse-leave |
| `key` change (remount) | A state change (`totalItems` increasing) | `Header` cart badge, `FloatingCartButton` | N/A — replays `initial → animate` once per key change, no persistent "reverted" state |
| Direct DOM `style.setProperty` (no Framer Motion) | Every `mousemove` event | Testimonials grid spotlight | Yes — opacity falls off to `0` continuously as the cursor moves away, and is explicitly reset to `0` on `mouseleave` |

## A known gap: no `prefers-reduced-motion` handling

None of the motion in this app — not the hero's parallax, not the `whileInView` reveals, not the testimonial spotlight — currently checks the user's OS-level "reduce motion" accessibility preference. Framer Motion supports this via its `useReducedMotion()` hook (which reads `prefers-reduced-motion: reduce` and lets a component conditionally skip or simplify an animation), but nothing in this codebase calls it yet. For a visitor with that OS setting enabled, every animation described on this page still plays at full effect.

This is worth flagging explicitly rather than leaving implicit: it's a real gap for motion-sensitive users, and the fix (wrapping the more aggressive effects — the hero parallax and the testimonial spotlight are the best first candidates, since they're the most continuous/attention-grabbing) is a scoped, well-understood change if it's ever prioritized, not a structural rework of how animation is done in this app.
