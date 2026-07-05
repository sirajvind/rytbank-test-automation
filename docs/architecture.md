# Framework Architecture

This document explains how the framework is layered, why each layer exists, and how a test travels through it. It is written for engineers joining the project.

## Design goals

1. **One project, two surfaces** — Web UI and API tests share a single Playwright installation, configuration, fixture model, and reporting pipeline.
2. **Specs read as scenarios** — test files contain intent (`login`, `addToCart`, `create post`), never mechanics (selectors, URLs, HTTP verbs).
3. **DRY without over-engineering** — abstractions exist only where duplication or leakage would otherwise appear. There is no base-page class, no wrapper around `expect`, no utility layer, because nothing needs them yet.

## Layers

```
src/tests/         scenarios + assertions (the only place expect() lives)
  │
  │  declares fixtures it needs, feeds them data from src/configs + src/data
  ▼
src/fixtures/      dependency injection — constructs and injects the objects below
  │
  ├──▶ src/pages/    Page Object Model: locators + UI actions (Swag Labs)
  └──▶ src/clients/  PostsClient: HTTP verbs over APIRequestContext (JSONPlaceholder)

src/configs/       env.guard.ts — requireEnv/throwMissingEnv, guards process.env access
                   urls.ts — base URLs, read by playwright.config.ts
                   creds.ts — credentials from env vars, imported by specs
src/data/          typed test data & payloads, imported by specs
```

Data flows top-down only: specs import values from `configs`/`data` and pass them into page-object and client methods as arguments. Pages and clients hold no configuration or data of their own — that is what keeps them reusable across scenarios.

### `src/configs/`

- `env.guard.ts` — the single gateway to `process.env`: `requireEnv` returns a value or fails fast through `throwMissingEnv` with a message saying exactly how to fix it (copy `.env.example`, or set the CI secret). Nothing in the framework reads `process.env` directly except this file.
- `urls.ts` — base URLs for the UI and API targets, **required** from the environment (`UI_BASE_URL`, `API_BASE_URL`): loaded from `.env` locally (via `dotenv`, gitignored) and from GitHub Actions secrets in CI. Nothing is hardcoded.
- `creds.ts` — typed user credentials, sourced from the environment (`SAUCEDEMO_USERNAME`, `SAUCEDEMO_PASSWORD`) through the same guard. No credential ever lives in source control — even though these particular values are public demo ones, the framework treats every credential as a secret.

### `src/data/`

Typed test data with a deliberate split:

- **Factories** (`buildCheckoutInfo`, `buildPostPayload`, `buildPostPatch`) generate fresh values per run with [Faker](https://fakerjs.dev/) — used for fields the system accepts freely, so tests never pass by accident against stale hardcoded expectations.
- **Constants** (`product`, `seedPostId`) stay fixed — they are contract values that must match the system under test (the Swag Labs catalogue entry, an existing seed post id). Faking these would break the test's meaning.

### `src/pages/` — Page Object Model

One class per page (`LoginPage`, `ProductsPage`, `CartPage`, `CheckoutPage`). Each class exposes:

- **`readonly` locators** built once in the constructor from `data-test` attributes (`page.getByTestId(...)` — `testIdAttribute` is set to `data-test` in `playwright.config.ts`).
- **Intent-level actions** (`login(user)`, `addToCart(name)`, `fillInformation(info)`).

Pages deliberately contain **no assertions**. Assertions live in specs, so a reviewer can see everything a test verifies in one file, and page objects stay reusable across positive and negative scenarios.

### `src/clients/` — API clients

`PostsClient` wraps Playwright's `APIRequestContext` for the `/posts` resource. It centralises endpoint paths and verbs, and returns raw `APIResponse` objects so specs decide what to assert — status, headers, or body.

### `src/fixtures/` — dependency injection

`test.fixtures.ts` extends Playwright's base `test` with one fixture per page object plus the API client. A spec declares what it needs in its parameter list:

```ts
test('…', async ({ loginPage, productsPage, postsClient }) => { … });
```

Fixtures are constructed per test, giving isolation for free and removing all `new XxxPage(page)` noise from specs. This is the pattern recommended by Playwright and the playwright-best-practices skill for suites of this size; heavier patterns (auth storage state, worker-scoped fixtures) can be layered in when a real login/session cost appears.

## Configuration

`playwright.config.ts` defines two projects:

| Project | Target             | Browser                     | Base URL                               |
| ------- | ------------------ | --------------------------- | -------------------------------------- |
| `ui`    | `src/tests/ui/**`  | Desktop Chrome              | `https://www.saucedemo.com`            |
| `api`   | `src/tests/api/**` | none (request context only) | `https://jsonplaceholder.typicode.com` |

Shared settings: `data-test` as the test-id attribute, trace on first retry, screenshot on failure, `list` + `html` reporters. On CI: 2 retries, single worker, `forbidOnly`.

## Import alias

`tsconfig.json` maps `@/*` → `src/*`. Playwright resolves TypeScript path aliases natively, so imports read as `@/pages/login.page` from any depth — no `../../..` chains to maintain when files move.

## Quality gates

- **TypeScript `strict`** + `noUncheckedIndexedAccess` — data shapes and fixture wiring are compiler-verified.
- **ESLint** (`typescript-eslint` recommended + `eslint-plugin-playwright` flat/recommended on specs) — catches missing `await` on assertions, conditional expects, and other Playwright-specific mistakes.
- **Prettier** — formatting is not reviewable surface area.
- All three run in CI before the test suite (see `.github/workflows/`).
