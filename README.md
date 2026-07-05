# Ryt Bank — QA Technical Test Automation

![Playwright](https://img.shields.io/badge/Playwright-1.61-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm&logoColor=white)
[![Quality Check](https://github.com/sirajvind/rytbank-test-automation/actions/workflows/quality-check.yml/badge.svg)](https://github.com/sirajvind/rytbank-test-automation/actions/workflows/quality-check.yml)

Hybrid **Web UI + API** test automation framework built with **Playwright** and **TypeScript** for the Ryt Bank QA technical assessment.

- **Web UI** — end-to-end purchase journey on [Swag Labs](https://www.saucedemo.com/), built on the Page Object Model
- **API** — full CRUD scenario against [JSONPlaceholder](https://jsonplaceholder.typicode.com/) `/posts`
- 📊 **Live HTML report** (published by CI to GitHub Pages): **[sirajvind.github.io/rytbank-test-automation](https://sirajvind.github.io/rytbank-test-automation/)**

## Quick start

```bash
git clone https://github.com/sirajvind/rytbank-test-automation.git
cd rytbank-test-automation

pnpm install                            # install dependencies
pnpm exec playwright install chromium   # install the test browser
cp .env.example .env                    # fill in the credential values — see below

pnpm test                               # run everything (UI + API)
pnpm report                             # open the HTML report
```

> Requires Node.js ≥ 20 and pnpm ≥ 9 (`corepack enable` will pick up the pinned version).

**Environment setup**: `.env.example` ships with the base URLs filled in and credential values blank — credentials are never committed, not even demo ones. Set `SAUCEDEMO_USERNAME` / `SAUCEDEMO_PASSWORD` in your `.env` to the test account you use (the Swag Labs demo accounts are listed on its login page). In CI the same four variables come from GitHub Actions repository secrets.

## Commands

| Command                                              | What it runs                                   |
| ---------------------------------------------------- | ---------------------------------------------- |
| `pnpm test`                                          | Full suite — UI and API projects               |
| `pnpm test:ui`                                       | Web UI project only (Swag Labs)                |
| `pnpm test:api`                                      | API project only (JSONPlaceholder)             |
| `pnpm test:smoke`                                    | Tests tagged `@smoke` — fast confidence        |
| `pnpm test:regression`                               | Tests tagged `@regression` — full verification |
| `pnpm report`                                        | Open the last HTML report                      |
| `pnpm lint` / `pnpm format:check` / `pnpm typecheck` | Quality gates (same as CI)                     |

## Test results

Screenshots of the console output and HTML test results live in the [`assets/`](assets/) folder and are shown below.

Console output (`pnpm test`):

![Console output](assets/console-output.png)

HTML report (`pnpm report` — also published as a **[live report](https://sirajvind.github.io/rytbank-test-automation/)** to GitHub Pages by CI on every push to `main`):

![HTML report](assets/html-report.png)

## Project structure

```
├── .github/workflows/
│   ├── test-suite.yml        # reusable 6-step pipeline (workflow_call)
│   ├── quality-check.yml     # push / PR → full suite + report to Pages
│   └── run-on-demand.yml     # manual dispatch: smoke | regression | all
├── src/
│   ├── configs/              # env guard + base URLs + credentials (all env-sourced)
│   ├── data/                 # typed test data: product, checkout info, API payloads
│   ├── pages/                # Page Object Model: login, products, cart, checkout
│   ├── clients/              # PostsClient over Playwright's APIRequestContext
│   ├── fixtures/             # extended test() injecting pages + API client
│   └── tests/
│       ├── ui/purchase-flow.spec.ts
│       └── api/posts-crud.spec.ts
├── docs/
│   ├── architecture.md       # framework layering & design decisions
│   └── test-strategy.md      # what is validated and why
├── assets/                   # screenshots: console output + HTML test results
└── playwright.config.ts      # ui + api projects, data-test ids, reporters
```

Imports use the `@/` alias (`@/pages/login.page`), resolved from `tsconfig.json` — Playwright supports TS path aliases natively.

## Test coverage

### Web UI — Swag Labs purchase journey (`@smoke` `@regression`)

Single end-to-end scenario in eight `test.step()` stages, asserting at every stage:

login page renders → login as the standard user → products page loads → add _Sauce Labs Backpack_ to cart (badge = 1) → cart lists exactly that item with the right name **and price** → checkout details → overview shows correct item + subtotal → **"Thank you for your order!"** confirmation.

All locators use the site's stable `data-test` attributes via `getByTestId` (`testIdAttribute` configured). Web-first assertions only — no fixed waits.

### API — JSONPlaceholder `/posts` CRUD (serial scenario)

| Step            | Request              | Key validations                                                |
| --------------- | -------------------- | -------------------------------------------------------------- |
| CREATE          | `POST /posts`        | 201, payload echoed (**data-match verification**), id assigned |
| READ            | `GET /posts/1`       | 200 + full typed post contract                                 |
| UPDATE          | `PATCH /posts/1`     | 200, changed field applied, **unchanged fields preserved**     |
| VERIFY UPDATE   | `GET /posts/1`       | 200, unchanged fields remain the same                          |
| DELETE          | `DELETE /posts/{id}` | 200 + empty body, id captured from CREATE                      |
| VERIFY DELETION | `GET /posts/{id}`    | 404 — deletion confirmed                                       |

> **Note**: JSONPlaceholder simulates writes without persisting them ([guide](https://jsonplaceholder.typicode.com/guide/)), so read/update steps exercise the API's documented routes (`/posts/1`, per its Routes page) where responses carry real data, while create/delete steps use the created id — where responses match real-world semantics exactly. Full reasoning in [docs/test-strategy.md](docs/test-strategy.md).

## CI/CD

Three GitHub Actions workflows:

- **`test-suite.yml`** — reusable pipeline: install dependencies (pnpm cache) → install & cache Playwright browsers → lint & format check → type check → run the selected suite → upload report artifact & publish to Pages.
- **`quality-check.yml`** — runs the full suite on every push/PR to `main`; pushes to `main` also deploy the HTML report to GitHub Pages.
- **`run-on-demand.yml`** — manual trigger from the Actions tab with a `smoke` / `regression` / `all` dropdown.

All configuration comes from the environment only — `.env` locally (see `.env.example`), and repository secrets in CI (`UI_BASE_URL`, `API_BASE_URL`, `SAUCEDEMO_USERNAME`, `SAUCEDEMO_PASSWORD`). Nothing is hardcoded — base URLs and credentials alike; a missing variable fails fast with a descriptive error (`throwMissingEnv`).

## Documentation

- [docs/architecture.md](docs/architecture.md) — how the framework is layered and why
- [docs/test-strategy.md](docs/test-strategy.md) — validation choices, tagging, flake policy

## Agent skills

`.agents/skills/` contains [skills.sh](https://www.skills.sh/) skill packs (Playwright best practices, testing patterns, and general engineering guides) used to assist AI-augmented development and maintenance of this framework.
