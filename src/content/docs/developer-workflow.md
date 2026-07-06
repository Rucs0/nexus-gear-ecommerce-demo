# Developer Workflow

## Scripts

| Command                | What it does                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run dev`          | Start the Vite dev server                                                                              |
| `npm run build`        | `tsc -b` (project-wide typecheck) then `vite build` — the authoritative way to catch TypeScript errors |
| `npm run typecheck`    | Just the `tsc -b` half of `build`, without the production bundle                                       |
| `npm run lint`         | ESLint, flat config in `eslint.config.js`                                                              |
| `npm run format`       | Prettier, writes fixes in place                                                                        |
| `npm run format:check` | Prettier, fails without writing — what CI would run                                                    |
| `npm run preview`      | Preview the production build                                                                           |
| `npm run knip`         | Report unused files, exports, and dependencies                                                         |

There is no test suite configured in this repo, so none of the above run tests.

## Pre-commit: lint-staged + typecheck

A Husky `pre-commit` hook (`.husky/pre-commit`) runs two steps on every `git commit`:

```
npx lint-staged
npm run typecheck
```

**`lint-staged`** (configured in the `lint-staged` block of `package.json`) only touches files that are actually staged, not the whole repo:

```json
{
  "*.{ts,tsx,js,jsx,mjs,cjs}": ["eslint --fix", "prettier --write"],
  "*.{css,md,json}": ["prettier --write"]
}
```

ESLint runs before Prettier so a `--fix` that reformats something doesn't fight with Prettier's own formatting pass afterward. Fixed files are re-staged automatically — you don't need to `git add` again after the hook edits something.

**Why `typecheck` runs separately, outside `lint-staged`:** type correctness in TypeScript isn't a per-file property — a change in one file can invalidate types in a file that wasn't even touched. Running `tsc -b` across the whole project (the same command `npm run build` uses, just without the `vite build` step) is the only way to get a real answer, so it always runs against the full project rather than being scoped to staged files the way ESLint/Prettier are.

## Commit messages: commitlint + Conventional Commits

A Husky `commit-msg` hook (`.husky/commit-msg`) runs:

```
npx --no-install commitlint --edit "$1"
```

against `commitlint.config.js`, which extends `@commitlint/config-conventional`. Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/) — a `type` prefix followed by a colon and a subject:

```
feat: add quantity stepper to product detail page
fix: correct cart total after removing last item
chore: add husky pre-commit tooling
```

A message with no recognized type (`type-empty`) or no subject (`subject-empty`) fails the commit outright — see `commitlint.config.js` if a new type needs to be allowed beyond the conventional set (`feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `build`, `ci`, `revert`).

## How Prettier and ESLint divide responsibility

These two tools are deliberately not fighting over the same territory:

- **Prettier** owns formatting — quote style, semicolons, trailing commas, line width (`.prettierrc.json`).
- **ESLint** owns everything Prettier doesn't format an opinion about — correctness rules, `typescript-eslint`'s type-aware checks, React Hooks rules, etc.

`eslint-config-prettier` is appended **last** in `eslint.config.js`'s `extends` array specifically to turn off any ESLint stylistic rule that could otherwise disagree with Prettier's output — without it, a rule like `indent` or `quotes` could flag code that Prettier itself would happily produce, and `eslint --fix` and `prettier --write` could each undo the other's changes on repeated runs.

`.prettierignore` excludes `.claude/` (Claude Code's own agent/tooling config, not app source) along with the usual `dist` and `node_modules`.

## Caveats

- **Hooks only exist locally after `npm install`.** Husky's `prepare` script (in `package.json`) is what installs the hooks into `.git/hooks` — it runs automatically as part of `npm install`, but an environment that skips `npm install` (or a bare `git clone` with no install step) won't have the hooks wired up. There is currently no CI pipeline running `format:check`/`lint`/`typecheck` independently of these hooks, so an environment that bypasses them (`git commit --no-verify`, or a fresh checkout that never ran `npm install`) can still produce a commit that wouldn't have passed them.
- **`format:check` vs. `format`.** `lint-staged` calls `prettier --write` (auto-fix), not `--check` — the pre-commit hook never blocks a commit purely for formatting, since it fixes formatting issues rather than rejecting them. `format:check` exists as the read-only variant, useful for a CI job that shouldn't silently rewrite a contributor's diff.
