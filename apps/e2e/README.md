# @swiftwc/e2e

End-to-end tests for the example apps. Playwright starts `apps/v1` (port 5273) and `apps/examples` (port 5280, separate from the usual dev ports) in place and drives real pages; nothing is copied here.

```bash
npm install            # at the repo root
npx playwright install webkit   # one time; Chrome runs on the system Chrome
npm run test:e2e --workspace @swiftwc/e2e
```

- `v1/` and `examples/`: one folder per app, tests grouped as stories (`*.spec.ts`).
- `smoke/`: loads every page of an app and fails on any exception or console error.
- `helpers/`: shared `test` (fails on page errors) and the page finder.
- Projects run each app at 375 (phone), 800 and 1100 widths, in Chrome and in WebKit (`*-webkit`). Chrome only: `npx playwright test --project='*-375' --project='*-800' --project='*-1100'`.
