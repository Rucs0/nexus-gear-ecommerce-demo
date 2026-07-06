# Overview

**Nexus Gear** is a tech-accessories ecommerce storefront demo — keyboards, cases, cables, and audio gear — built as a portfolio project. It's a complete, polished shopping experience with no real backend: every product, cart action, and checkout is simulated entirely on the frontend.

## Goals

This project exists to demonstrate a few things end-to-end, in a single realistic app rather than isolated snippets:

- A production-shaped React + TypeScript codebase (typed domain models, discriminated-union actions, explicit prop interfaces)
- A deliberate state-management strategy — knowing when to reach for Context/`useReducer` versus plain `useState`, not just defaulting to one everywhere
- Componentized, reusable UI (`ProductCard`, `QuantityStepper`, `StarRating`) shared across multiple pages instead of forked per-page
- Polished interaction and motion design (Framer Motion) without sacrificing accessibility (focus rings, `aria-live`, keyboard navigation)
- This documentation section itself — a small "app within the app," proving the same routing/component patterns extend cleanly to a second, structurally different section of the site

## Tech stack at a glance

| Layer      | Choice                                                         |
| ---------- | -------------------------------------------------------------- |
| Build tool | Vite                                                           |
| Framework  | React 19 + TypeScript                                          |
| Routing    | React Router v7                                                |
| Styling    | Tailwind CSS v4 (`@tailwindcss/vite`, no `tailwind.config.js`) |
| Components | shadcn/ui (Radix primitives, hand-edited)                      |
| Animation  | Framer Motion                                                  |
| State      | Context + `useReducer` (cart), local `useState` (page UI)      |
| Docs       | `react-markdown` + `remark-gfm` + `react-syntax-highlighter`   |

## What's covered in these docs

- **[Architecture](/docs/architecture)** — routing structure and how the pieces connect
- **[State Management](/docs/state-management)** — the cart's Context/`useReducer` design
- **[Custom Hooks](/docs/custom-hooks)** — what's extracted into hooks, and why
- **[Components](/docs/components)** — the reusable component breakdown
- **[Styling & Theming](/docs/styling-theming)** — Tailwind v4's CSS-first setup, shadcn/ui, and the dark-only theme
- **[Features](/docs/features)** — filtering/sorting, variants, cart, checkout, toasts, accessibility
- **[Animations](/docs/animations)** — every Framer Motion technique used, and where
- **[TypeScript](/docs/typescript)** — the domain type system and typing patterns
- **[Developer Workflow](/docs/developer-workflow)** — npm scripts, the Husky pre-commit hook (lint-staged + typecheck), and commitlint

## Not included

There is no real backend, no payment processing, and no database — see the project's root `README.md` for the full breakdown of what's simulated versus real (the order-confirmation email is the one genuine external API call in the app, and it only works in local dev).
