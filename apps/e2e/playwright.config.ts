import { defineConfig, devices } from '@playwright/test'

// The tests drive the apps in place: Playwright starts each app's own dev server from its own folder and
// opens real pages in a browser. Nothing is copied here and the tests never import app files.
// The library is loaded from source by both servers, so JS and SCSS edits are picked up (v1's compiled
// styles.css is rebuilt by `npm test`, see "pretest" in package.json).
// Own ports, so a dev server you already run (5173, 5180, whatever app it serves) is never mistaken for these.
const V1_PORT = 5273
const EXAMPLES_PORT = 5280
const V1 = `http://localhost:${V1_PORT}`
const EXAMPLES = `http://localhost:${EXAMPLES_PORT}`

// One project per app, browser and viewport. Layout bugs in this lib tend to show at one width, or in one engine, only.
// Widths: 375 = phone (touch emulation), 800 = tablet, 1100 = desktop. Tests read the width from the project (helpers/viewport.ts).
// Chrome runs on the system Chrome (no download). WebKit is Playwright's own build, the closest thing to Safari here:
// install it once with `npx playwright install webkit`. Project names without the `-webkit` suffix are Chrome:
//   npx playwright test --project='*-375' --project='*-800' --project='*-1100'   (Chrome only)
//   npx playwright test --project='*-webkit'                                      (WebKit only)
const SIZES = [
  { width: 375, height: 812, phone: true },
  { width: 800, height: 800, phone: false },
  { width: 1100, height: 800, phone: false },
]
const APPS = [
  { name: 'v1', baseURL: V1 },
  { name: 'examples', baseURL: EXAMPLES },
]

function projects() {
  return APPS.flatMap(({ name, baseURL }) =>
    SIZES.flatMap(({ width, height, phone }) => {
      const viewport = { width, height }
      const testMatch = `${name}/**/*.spec.ts`
      return [
        { name: `${name}-${width}`, testMatch, use: { ...devices[phone ? 'Pixel 7' : 'Desktop Chrome'], channel: 'chrome', baseURL, viewport } },
        { name: `${name}-${width}-webkit`, testMatch, use: { ...devices[phone ? 'iPhone 13' : 'Desktop Safari'], baseURL, viewport } },
      ]
    }),
  )
}

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { trace: 'retain-on-failure' },

  webServer: [
    {
      command: `npx vite --port ${V1_PORT} --strictPort`,
      cwd: '../v1',
      url: `${V1}/index.html`, // `/` itself is a 404 here, which Playwright counts as "not ready"
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore', // Sass prints DEBUG lines on every start (on stderr)...
      stderr: 'ignore', // ...so silence both; a server that fails to start still fails the run
    },
    {
      command: `npx vite --port ${EXAMPLES_PORT} --strictPort`,
      cwd: '../examples',
      url: `${EXAMPLES}/hello-world/`,
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore', // Sass prints DEBUG lines on every start (on stderr)...
      stderr: 'ignore', // ...so silence both; a server that fails to start still fails the run
    },
  ],

  projects: projects(),
})
