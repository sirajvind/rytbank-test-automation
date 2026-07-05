# Test Strategy

What this suite validates, why those checks were chosen, and the constraints of the systems under test.

## Scope

| Surface | System under test         | Suite                                |
| ------- | ------------------------- | ------------------------------------ |
| Web UI  | Swag Labs (saucedemo.com) | `src/tests/ui/purchase-flow.spec.ts` |
| API     | JSONPlaceholder `/posts`  | `src/tests/api/posts-crud.spec.ts`   |

Current coverage is the **positive path** end to end. Negative and edge scenarios (locked-out user, invalid credentials, missing checkout fields, malformed API payloads, boundary ids) are the planned next increment — the POM and client layers already support them without structural change.

## Web UI — purchase journey

One end-to-end test that mirrors a real customer's journey, structured with `test.step()` so the report reads as the eight business steps of the scenario.

Verification points and rationale:

| Step          | Assertion                                                       | Why it matters                                                        |
| ------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| Login page    | Login button visible                                            | Page actually rendered, not just navigated                            |
| Post-login    | Title = "Products", inventory list visible                      | Authentication succeeded _and_ landing page is usable                 |
| Add to cart   | Cart badge shows `1`                                            | State change reflected in UI, not just button clicked                 |
| Cart          | Exactly 1 line item; name **and** price match the product added | Catches wrong-item and wrong-price defects, not just "cart non-empty" |
| Checkout info | Page title confirms the stage                                   | Guards against silent navigation failures between stages              |
| Overview      | Item name + subtotal contain the product price                  | Money shown to the customer is correct before purchase                |
| Completion    | "Thank you for your order!" header + dispatch confirmation text | The scenario's exit criterion, asserted on dedicated elements         |

Selector policy: every locator uses the site's `data-test` attributes — stable against styling and copy changes. No CSS-class or text-position selectors.

Waiting policy: web-first assertions (`expect(locator).toHaveText(...)`) only. No `waitForTimeout`, no manual waits — this is what keeps the suite flake-free (verified locally with `--repeat-each=3`).

## API — /posts CRUD

The suite covers the full scenario — CREATE → READ → UPDATE → VERIFY UPDATE → DELETE → VERIFY DELETION — as six serial tests:

| Step            | Request              | Assertions                                                                              |
| --------------- | -------------------- | --------------------------------------------------------------------------------------- |
| CREATE          | `POST /posts`        | 201, JSON content-type, response echoes the submitted payload (data-match), id assigned |
| READ            | `GET /posts/1`       | 200, JSON content-type, full typed post contract (`id`, `userId`, `title`, `body`)      |
| UPDATE          | `PATCH /posts/1`     | 200, changed field applied, **every unchanged field preserved** on the merged response  |
| VERIFY UPDATE   | `GET /posts/1`       | 200, unchanged fields remain the same                                                   |
| DELETE          | `DELETE /posts/{id}` | 200 + empty body, using the id captured from CREATE                                     |
| VERIFY DELETION | `GET /posts/{id}`    | 404 + empty body — deletion confirmed                                                   |

**Why two ids**: JSONPlaceholder simulates writes without persisting them (its [guide](https://jsonplaceholder.typicode.com/guide/): resources are "faked as if"), so a created post cannot be read back by any GET route. Read and update steps therefore exercise the API's own documented routes (`GET/PATCH /posts/1`, per its Routes page) where responses carry real data, while create/delete steps use the id captured from CREATE — where the API's responses match real-world semantics exactly (201 on create, 200 on delete, 404 after deletion). Every assertion runs against actual observable behaviour; nothing is asserted that the API cannot honour.

### Test data

Created payloads and patch titles are generated per run by typed Faker factories in `src/data/posts.ts` — fresh title/body/userId each execution, so the CREATE echo assertion proves the server reflects arbitrary input, not one memorised value.

## Tagging & suites

| Tag           | Meaning                                                    | Runs via               |
| ------------- | ---------------------------------------------------------- | ---------------------- |
| `@smoke`      | Fast confidence: the e2e purchase journey + core API verbs | `pnpm test:smoke`      |
| `@regression` | Everything, including read-back verification steps         | `pnpm test:regression` |

Tags drive the CI `run-on-demand` workflow's suite selector and keep PR feedback fast as the suite grows.

## Flake policy

- Web-first assertions everywhere; zero fixed sleeps.
- CI retries (2) exist to absorb genuine network blips against public demo sites — a test that needs a retry locally is treated as a bug.
- Trace on first retry + screenshot on failure give a full forensic record without slowing green runs.
