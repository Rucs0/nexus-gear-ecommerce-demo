# Styling & Theming

## Tailwind v4 is configured entirely in CSS, not a config file

There is no `tailwind.config.js` anywhere in this repo. Tailwind CSS v4 moved theme configuration into CSS itself via the `@theme` directive, and this project uses that CSS-first setup through the `@tailwindcss/vite` plugin:

```ts
// vite.config.ts
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), orderEmailApiPlugin(env.RESEND_API_KEY)],
  // ...
}));
```

All theme tokens — colors, radii, fonts — live in `src/index.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";
@plugin "@tailwindcss/typography";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-heading: var(--font-sans);
  --font-sans: "Geist Variable", sans-serif;
  --color-primary: var(--primary);
  --color-background: var(--background);
  /* ...every other design token forwarded as a --color-* / --radius-* variable */
}
```

`@theme inline` is what makes arbitrary Tailwind utilities like `bg-primary` or `text-muted-foreground` resolve — each one is backed by a real CSS custom property, not a value baked into a generated stylesheet at build time the way a JS config would. That's also what lets `src/index.css`'s dark-theme block override those same tokens at runtime by simply redefining the underlying CSS variables (see "Dark-only theme" below).

## shadcn/ui setup (`components.json`, `src/components/ui/`)

This project uses shadcn/ui, but not as an npm dependency in the usual sense — the CLI (`npx shadcn@latest add <component>`) generates a component's source directly into `src/components/ui/`, and from that point on it's just your code, meant to be opened and edited when the default doesn't fit.

```json
// components.json
{
  "style": "radix-nova",
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "hooks": "@/hooks"
  }
}
```

- `"config": ""` confirms there's no `tailwind.config.js` for the CLI to write into — it targets `src/index.css` directly (`"css": "src/index.css"`), consistent with the CSS-first setup above.
- `"baseColor": "neutral"` is shadcn's own default gray palette — but this project's actual `.dark` theme block in `index.css` has been hand-retargeted away from it (see below), so `baseColor` mostly documents what the CLI _would_ scaffold for a brand-new component, not what's actually shipped.
- `"style": "radix-nova"` selects shadcn's Radix-based component style, which is why `src/components/ui/button.tsx` imports `{ Slot } from "radix-ui"` rather than building its own primitives from scratch.

## Dark-only theme

`index.html`'s `<html>` tag hardcodes `class="dark scroll-smooth"` — there's no light/dark toggle anywhere in the app, because the storefront is dark-theme-only by design.

`src/index.css` defines two token blocks: a `:root` block (shadcn's stock light-theme tokens, effectively unused since `.dark` always applies) and a `.dark` block that's been retargeted from shadcn's default neutral grays to this project's slate/indigo palette, referencing Tailwind v4's own generated color scale variables directly:

```css
.dark {
  --background: var(--color-slate-950);
  --foreground: var(--color-slate-100);
  --primary: var(--color-indigo-500);
  --primary-foreground: var(--color-white);
  --secondary: var(--color-slate-800);
  --muted: var(--color-slate-800);
  --muted-foreground: var(--color-slate-400);
  --border: var(--color-slate-800);
  --ring: var(--color-indigo-400);
  /* ...card/popover/sidebar tokens follow the same slate/indigo mapping */
}
```

This is what makes shadcn components (`Button`, `Checkbox`, `Select`, ...) look native next to the hand-styled parts of the app instead of visibly "bolted on" with shadcn's stock gray look. When a new shadcn component is added, its default styling needs to be checked against this dark slate background specifically — shadcn's stock `border-input`/`bg-input` tokens can end up too low-contrast against `slate-950`. This happened with `Checkbox`, whose border/background were hand-adjusted in `components/ui/checkbox.tsx` after the CLI generated it.

<!-- demo:color-palette -->

## The CVA variant pattern

`Button` (and several other shadcn primitives) use `class-variance-authority` (CVA) to define a component's style variants as data rather than as conditional Tailwind strings scattered through JSX:

```tsx
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-lg text-sm font-medium ...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline: "border-border bg-background hover:bg-muted ...",
        ghost: "hover:bg-muted hover:text-foreground ...",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20 ...",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-8 gap-1.5 px-2.5 ...",
        sm: "h-7 gap-1 px-2.5 text-[0.8rem] ...",
        lg: "h-9 gap-1.5 px-2.5 ...",
        icon: "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
```

`VariantProps<typeof buttonVariants>` derives `Button`'s `variant`/`size` prop types directly from this object, so the two can never drift out of sync — there's exactly one place that defines what variants exist, and the prop types are generated from it rather than hand-duplicated.

<!-- demo:button-variants -->

`Button` also supports an `asChild` prop, which swaps its root element for Radix's `Slot`:

```tsx
const Comp = asChild ? Slot.Root : "button";
return (
  <Comp
    data-slot="button"
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
);
```

`Slot` merges `Button`'s classes/props onto whatever single child element it's given, rather than wrapping it in an extra DOM node. This is how `Home.tsx`'s hero CTA renders a real `<a>` (for routing, SEO, and right-click "open in new tab" support) styled exactly like a `Button`:

```tsx
<Button asChild size="lg">
  <Link to="/shop">Shop Now</Link>
</Button>
```

## `cn()` — the class-merging helper (`src/lib/utils.ts`)

```ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`clsx` handles conditional class composition (arrays, objects, falsy values dropped); `tailwind-merge` then resolves conflicting Tailwind utilities so the _last_ one wins predictably — e.g. `cn("px-2", condition && "px-4")` correctly ends up as just `px-4` when `condition` is true, rather than emitting both classes and leaving the cascade to decide (which would depend on utility generation order, not intent). Every component that accepts a `className` override and merges it with its own base classes goes through `cn()`, not raw template-string concatenation.

## Path alias sync

The `@/*` → `src/*` alias shadcn's generated imports rely on (`import { cn } from "@/lib/utils"`) has to be declared in three places that must stay in sync, since each is read by a different tool:

| File                                          | Consumed by                                              |
| --------------------------------------------- | -------------------------------------------------------- |
| `tsconfig.json`                               | the TypeScript language service / editor tooling         |
| `tsconfig.app.json` (`compilerOptions.paths`) | `tsc -b` during `npm run build`                          |
| `vite.config.ts` (`resolve.alias`)            | Vite's actual bundler, at both dev-server and build time |

Adding or renaming an alias means touching all three — `tsc` type-checks imports independently of how Vite resolves them at runtime, so a mismatch between the two silently produces a project that type-checks correctly but fails (or resolves to the wrong file) at build time, or vice versa.
