# TypeScript

## Domain types (`src/types.ts`)

This file is the single source of truth for every domain shape in the app:

```ts
export type ProductCategory = "keyboards" | "cases" | "cables" | "audio";
export type ProductBadge = "bestseller" | "new";

export interface ProductVariant {
  color: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  description: string;
  badge?: ProductBadge;
}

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
```

`ProductCategory` and `ProductBadge` are string *union* types, not bare `string`. That means `CATEGORIES` (in `data/products.ts`) is typed as `ProductCategory[]`, and anything that switches on `product.category` gets exhaustiveness checking — adding a new category means TypeScript will flag every place that needs to handle it, rather than silently accepting an unrecognized string at runtime.

## The discriminated-union reducer action

```ts
export type CartAction =
  | { type: "ADD_ITEM"; payload: { product: Product; selectedVariant: ProductVariant; quantity: number } }
  | { type: "REMOVE_ITEM"; payload: { productId: string; variantColor: string } }
  | { type: "UPDATE_QUANTITY"; payload: { productId: string; variantColor: string; quantity: number } }
  | { type: "CLEAR_CART" };
```

This is the classic discriminated-union pattern: every member shares a `type` field with a distinct literal value, which TypeScript uses as the discriminant. Inside `cartReducer`'s `switch (action.type)`, each `case` narrows `action` to exactly that variant — `action.payload` inside `case "ADD_ITEM"` is fully typed as `{ product, selectedVariant, quantity }` with zero casting.

The reducer's `default` branch exploits this for exhaustiveness checking:

```ts
default: {
  const exhaustiveCheck: never = action;
  return exhaustiveCheck;
}
```

If a 5th `CartAction` variant were added to the union without a matching `case`, `action` in the `default` branch would no longer be assignable to `never`, and the file would fail to compile. This is enforced further by `noFallthroughCasesInSwitch` in `tsconfig.app.json`, which is on specifically so reducer-style switches like this one can't silently fall through.

## Typing patterns used throughout

- **Explicit, exported prop interfaces.** Every component's props are their own named interface — `ProductCardProps`, `QuantityStepperProps`, `FormFieldProps`, `MarkdownRendererProps`, `DocsSidebarProps` — rather than an inline object type in the function signature. This makes each component's contract independently importable and documentable.
- **`verbatimModuleSyntax` is on.** Type-only imports must use `import type` (or inline `{ type Foo }`) — e.g. `import type { Product, ProductCategory } from "../types"`. Mixing a type import into a regular `import` without the `type` keyword is a compile error under this setting, not just a lint warning.
- **`noUnusedLocals` / `noUnusedParameters` are on.** Both catch dead code at the type-check level (`npm run build` runs `tsc -b` before `vite build`), rather than relying on ESLint alone to flag unused bindings.
- **Function components declare explicit return-relevant types where it matters, and let inference handle the rest.** Hook return types are explicit (`useCartPulseKey(count: number): number`, `useCartState(): CartState`) since they're the hook's public contract; internal derived values (like `visibleProducts` in `Shop.tsx`) are left to inference from `.filter()`/`.sort()`, since annotating them would just restate what the array methods already guarantee.
- **The `@/*` path alias** (→ `src/*`), required by shadcn, is kept in sync across three files: `tsconfig.json`, `tsconfig.app.json` (`compilerOptions.paths`), and `vite.config.ts` (`resolve.alias`) — all three need to agree, since each is consulted by a different tool (the editor/type-checker vs. the actual Vite bundler).
- **`allowArbitraryExtensions` + `vite/client` types** make `import x from "./file.md?raw"` type-check as a `string` without a hand-written `.d.ts` — used by the docs section's `MarkdownRenderer` to load markdown source as plain text at build time.

## Project references: three `tsconfig`s, not one

This repo splits its TypeScript config into three files rather than one flat `tsconfig.json`, joined by TypeScript's project-references feature. See [Architecture](/docs/architecture) for the full breakdown of what each one covers (`tsconfig.app.json` for `src/**`, `tsconfig.node.json` for `vite.config.ts`, and a near-empty root `tsconfig.json` that just references both). The practical consequence for day-to-day typing: app code and `vite.config.ts` are checked with two different `lib`/`types` settings (`DOM` + browser globals for the app, plain Node types for the config file), so a global that exists in one context (e.g. `process` in `vite.config.ts`, or `document` in app code) correctly does not type-check in the other — there's no single merged global scope papering over the difference between "runs in the browser" and "runs in Node during the build."

## ESLint's TypeScript integration

`eslint.config.js` layers `typescript-eslint`'s recommended rules on top of `@eslint/js`'s. This is a separate mechanism from `tsc` itself — `tsc -b` (via `npm run build`) checks *types*; `typescript-eslint`'s rules check *patterns* (e.g. flagging `any`, unnecessary type assertions, or unsafe patterns that are technically valid TypeScript but still worth flagging). Both run as part of getting a change fully verified in this repo (`npm run build` for types, `npm run lint` for lint rules), and neither is a substitute for the other — a file can be lint-clean and still fail `tsc -b` (a genuine type error `typescript-eslint`'s pattern-level rules wouldn't catch), or vice versa.

`erasableSyntaxOnly` (set in both `tsconfig.app.json` and `tsconfig.node.json`) restricts the codebase to TypeScript syntax that can be stripped by simply deleting types — no `enum`, no parameter-property shorthand in constructors, no `namespace`. This matters because Vite's TypeScript handling (via esbuild/oxc under the hood) transpiles by erasure rather than running the full TypeScript compiler for every file during dev — syntax that needs actual compilation (like `enum`, which emits real runtime code, not just type information) wouldn't be safe to just strip. Practically: this codebase models what would otherwise be enum-shaped data (`ProductCategory`, `ProductBadge`, `SortOption`) as string union types instead of `enum`, which was going to be the natural choice under this setting regardless.
