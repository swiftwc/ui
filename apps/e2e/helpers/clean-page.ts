import { expect, test as base } from '@playwright/test'

// Network noise that says nothing about the app: the pages load Phosphor icons and fonts from a CDN,
// which can be blocked or slow in CI.
const IGNORED = [/unpkg\.com/, /ERR_(NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|BLOCKED_BY_CLIENT)/, /Failed to load resource/]

/**
 * `test` with a `problems` list that collects uncaught exceptions and console errors of the page.
 * Every test using it fails at the end if the list is not empty, so a story cannot pass while the page is throwing.
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`exception: ${error.message}`))
      page.on('console', (msg) => {
        if ('error' === msg.type() && !IGNORED.some((re) => re.test(msg.text()))) problems.push(`console.error: ${msg.text()}`)
      })
      await use(problems)
      expect(problems, 'page errors').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
