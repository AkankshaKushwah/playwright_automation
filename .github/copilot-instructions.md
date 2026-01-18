<!-- Copilot instructions for contributors and AI agents working in this workspace -->
# AI Coding Assistant Guidance

These notes capture repository-specific conventions and quick entry points so an AI coding agent (or new contributor) can be productive quickly.

- **Project roots**: This workspace contains two independent test projects:
  - Playwright: [playwright_automation](playwright_automation)
  - Cypress: [cypress](cypress)

- **Primary test frameworks**:
  - Playwright tests live under [playwright_automation/tests](playwright_automation/tests). The Playwright config is [playwright_automation/playwright.config.js](playwright_automation/playwright.config.js).
  - Cypress tests live under [cypress/cypress/e2e](cypress/cypress/e2e). The Cypress config is [cypress/cypress.config.js](cypress/cypress.config.js).

- **How to run tests (discovered from repo files)**:
  - Playwright (no npm scripts defined in `playwright_automation/package.json`):
    - Run locally via the CLI: `npx playwright test` (use `--project=chromium` to target a single browser).
    - Playwright's config sets `testDir: './tests'`, `reporter: 'html'`, and `trace: 'on-first-retry'`.
  - Cypress: use `npm run cypress:open` in the [cypress](cypress) folder (script present in `cypress/package.json`). For headless runs use `npx cypress run`.

- **Notable repository-specific observations**:
  - `playwright_automation/package.json` currently has no `scripts` and sets `type: "commonjs"`, while `playwright_automation/playwright.config.js` uses ESM-style `import`/`export default`. If you encounter runtime errors loading the Playwright config, prefer one of:
    - switch `package.json` to `"type": "module"`, or
    - rename the config to `playwright.config.mjs`, or
    - run Playwright using a Node flag that enables ESM for the config.
  - Playwright config uses multi-project setup for `chromium`, `firefox`, and `webkit`. When editing tests, consider cross-browser implications (selectors and timeouts).

- **Patterns and conventions to follow (observed in tests and configs)**:
  - Playwright tests live in `tests/` and assume Playwright's fixtures and `test()` API (see `playwright.config.js` for global `use` settings).
  - Cypress tests follow the default Cypress layout under `cypress/e2e/*` and use synchronous-style test files (Cypress commands are chained and rely on Cypress command queue).
  - Keep test helpers and custom commands inside the framework-specific support directories (Cypress: `cypress/support`, Playwright: add helpers alongside tests or a `tests/helpers` folder if needed).

- **Integration & CI**:
  - There is an existing GitHub Actions workflow at [playwright_automation/.github/workflows/playwright.yml](playwright_automation/.github/workflows/playwright.yml) — inspect it before changing Playwright runner semantics.

- **What to reference when making edits or adding tests**:
  - If changing test runner behavior, update: [playwright_automation/playwright.config.js](playwright_automation/playwright.config.js) or [cypress/cypress.config.js](cypress/cypress.config.js).
  - When adding convenience scripts, add them to the appropriate `package.json` (`playwright_automation/package.json` or `cypress/package.json`). Example scripts to consider adding in Playwright project:

```json
"scripts": {
  "playwright:test": "npx playwright test",
  "playwright:report": "npx playwright show-report"
}
```

- **Common pitfalls discovered**:
  - ESM vs CJS mismatch (see note above). This is the most likely cause of startup errors for Playwright.
  - Empty `scripts` in the Playwright package may confuse newcomers — add minimal scripts if you create automated tasks.

- **Examples for quick edits**:
  - To run only the Playwright tests for Chromium: `npx playwright test --project=chromium` (from `playwright_automation` folder).
  - To open Cypress interactive runner: `npm run cypress:open` (from `cypress` folder).

If anything here is unclear or you'd like me to surface other files (example tests, CI steps, or add repository-level scripts), tell me which area to expand and I'll iterate.
