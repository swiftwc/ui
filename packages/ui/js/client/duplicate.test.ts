/// <reference types="vite/client" />

import { expect, test, vi } from 'vitest'
import './index.ts'

// Its own file, so the second copy's listeners can't affect other tests.
test('a second copy logs an error', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})

  // Another URL is another module to the browser, like the same library from a second CDN.
  const secondCopy = './index.ts?copy=2'

  await import(/* @vite-ignore */ secondCopy)

  expect(error).toHaveBeenCalledWith(expect.stringContaining('Loaded more than once'))

  error.mockRestore()
})
