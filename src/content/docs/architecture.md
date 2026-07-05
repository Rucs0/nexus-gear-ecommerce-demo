# Architecture

## Routing structure

`App.tsx` mounts one `BrowserRouter` with two separate route trees, each under its own layout:

```tsx
<CartProvider>
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
      </Route>

      <Route path="/docs" element={<DocsLayout />}>
        <Route index element={<Navigate to="/docs/overview" replace />} />
        <Route path=":slug" element={<DocsPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
  <Toaster />
</CartProvider>
```

- The storefront routes (`/`, `/shop`, `/product/:id`, `/cart`, `/checkout`) share `components/Layout.tsx` — `Header` + `<Outlet />` + `Footer`.
- `/docs` deliberately does **not** use that Layout. It has its own shell, `pages/docs/DocsLayout.tsx` (sidebar + content pane), because it's a different kind of page — reading documentation, not shopping — and doesn't need a cart header or a storefront footer.
- `CartProvider` wraps the router, not the other way around, so cart state is available to every route (including anything rendered outside a specific page, like the header's badge) before routing even resolves.

## Data flow

There's no backend. Two forms of "data" exist:

1. **Static catalog data** — `src/data/products.ts` (`products: Product[]`, `CATEGORIES`) and `src/data/testimonials.ts`. These are just typed constants, imported directly wherever needed. Pages derive views over them (filtered/sorted lists, "featured" subsets) rather than copying them into component state.
2. **Cart state** — the one piece of state that's genuinely shared across unrelated parts of the tree. It flows through React Context + `useReducer` (see [State Management](/docs/state-management)), not through prop drilling or a global store library.

Everything else — filter selections, form values, which product image thumbnail is selected — is page-local `useState`, because nothing outside that page needs to read or write it.

## How the pieces connect

```
main.tsx
└── App.tsx
    ├── CartProvider (context/CartContext.tsx)
    │   └── BrowserRouter
    │       ├── Layout (Header + Outlet + Footer)
    │       │   ├── Home          → data/products.ts, data/testimonials.ts
    │       │   ├── Shop          → data/products.ts, components/FilterSidebar, SortDropdown
    │       │   ├── ProductDetail → data/products.ts, useCartDispatch
    │       │   ├── Cart          → useCart (state + dispatch)
    │       │   └── Checkout      → useCart, /api/send-order-email (dev-only)
    │       └── DocsLayout (Sidebar + Outlet)
    │           └── DocsPage      → content/docs/*.md via MarkdownRenderer
    └── Toaster (sonner, rendered outside the router)
```

`Header` and `FloatingCartButton` (on `Home`) both read cart state via `useCartState()` and both key a pulse animation off `useCartPulseKey()` — they're structurally unrelated (one lives in the persistent Layout, the other only renders on the homepage) but need to agree on the same cart, which is exactly the scenario Context exists for.

## The order-confirmation email

`Checkout.tsx` calls `POST /api/send-order-email` after a successful order. There's no real server — `vite.config.ts` registers a Vite dev-server middleware (`orderEmailApiPlugin`) that calls the Resend API directly. This only runs under `npm run dev`; it doesn't execute in `vite preview` or any static deployment, since Vite middleware isn't part of the production build output. The email send is fire-and-forget — a failed or unconfigured send is logged to the console but never blocks the order-confirmed screen, since checkout completion can't depend on a non-critical side effect.

## The docs section's own architecture

The `/docs` route follows the same "layout + pages" shape as the storefront, just with different content:

- `pages/docs/DocsLayout.tsx` — sidebar (desktop: sticky; mobile: a hamburger-triggered overlay) + `<Outlet />` for the active page
- `components/docs/DocsSidebar.tsx` — the nav list itself, reading from `data/docsNav.ts`
- `pages/docs/DocsPage.tsx` — reads `:slug` from the URL, loads the matching markdown file, and hands it to `MarkdownRenderer`
- `content/docs/*.md` — the actual prose, one file per page, kept out of `.tsx` entirely so writing documentation doesn't require touching component code

See [Overview](/docs/overview) for why markdown-plus-`react-markdown` was chosen over MDX for this.

## Build tooling

### Vite config (`vite.config.ts`)

```ts
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), orderEmailApiPlugin(env.RESEND_API_KEY)],
    resolve: {
      alias: { "@": path.resolve(import.meta.dirname, "./src") },
    },
  };
});
```

Three plugins compose the whole build:

1. `@vitejs/plugin-react` — JSX/Fast Refresh support.
2. `@tailwindcss/vite` — Tailwind v4's CSS-first pipeline (see [Styling & Theming](/docs/styling-theming)); there's no PostCSS config file because this plugin replaces that step entirely.
3. `orderEmailApiPlugin(env.RESEND_API_KEY)` — a hand-written Vite plugin (defined in the same file) that registers a dev-server-only middleware at `POST /api/send-order-email`. `configureServer` is the Vite plugin hook that grants access to the underlying `connect` middleware stack; this plugin uses it to intercept one specific path, read the request body itself (there's no Express-style body parser in a bare Vite dev server), and proxy the request to Resend's REST API.

`loadEnv(mode, process.cwd(), "")` is called with an empty prefix argument specifically so `RESEND_API_KEY` — which doesn't start with Vite's usual `VITE_` client-exposure prefix — is still readable inside `vite.config.ts` itself. That's deliberate: the key is only ever passed into `orderEmailApiPlugin`, a server-side function, and never routed through `define` or `import.meta.env` (the mechanisms that actually embed values into the client bundle), so it can't leak into code that ships to the browser.

The `@` path alias is declared here for the bundler; see [Styling & Theming](/docs/styling-theming) for the other two places (`tsconfig.json`, `tsconfig.app.json`) it has to be kept in sync.

### TypeScript project references

There's no single `tsconfig.json` with all compiler options — the project is split into three, joined by TypeScript's project-references feature:

```json
// tsconfig.json (the root — mostly just wiring)
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": { "paths": { "@/*": ["./src/*"] } }
}
```

- `tsconfig.app.json` — compiles `src/**`, targets the browser (`lib: ["ES2023", "DOM"]`), includes `vite/client` types (for `import.meta.env`, `?raw` imports, etc.)
- `tsconfig.node.json` — compiles `vite.config.ts` only, targets Node (`types: ["node"]`), no DOM lib
- The root `tsconfig.json` has an empty `files: []` and just references the other two — it exists so editors/`tsc -b` have one entry point that knows about both sub-projects, without forcing app code and Node-only config code to share a single set of compiler options (they need different `lib`/`types` values, since one runs in a browser and the other runs in Node during the build)

`npm run build` runs `tsc -b` (build mode, which resolves the whole reference graph) before `vite build` — this is why type errors in `vite.config.ts` itself are just as much a build failure as a type error in a page component.

### ESLint (`eslint.config.js`)

A flat config (`eslint/config`'s `defineConfig`), composing `@eslint/js` recommended rules, `typescript-eslint` recommended rules, `eslint-plugin-react-hooks`'s flat recommended config (rules-of-hooks, exhaustive-deps), and `eslint-plugin-react-refresh`'s Vite-flavored config (flags files that export both components and non-component values in a way that would break Fast Refresh). One rule is tuned for this codebase specifically:

```ts
rules: {
  "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
},
```

`allowConstantExport: true` is what lets `components/ui/button.tsx` export both `Button` and the constant `buttonVariants` (the CVA helper) from the same file without tripping the rule — a `const` export doesn't break Fast Refresh the way an exported function/hook alongside a component would, so shadcn's generated file structure doesn't need to be split apart to satisfy the linter.
