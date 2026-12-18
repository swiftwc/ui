import babel from '@rolldown/plugin-babel'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Every folder here is one example app (`weather/index.html`, ...). Pages import the library
// by its package names; this config points those names at the library source in this repo,
// so what you see always runs the latest local code. The docs site publishes the same pages
// and points the same names at the CDN instead (`apps/docs/scripts/make-showcase.mts`).
const ui = (path) => fileURLToPath(new URL(`../../packages/ui/${path}`, import.meta.url))

export default defineConfig({
  plugins: [
    {
      // Vite does not resolve package names in `<link href>`, so give the stylesheet link the same alias as the scripts.
      name: 'swiftwc-css-link',
      transformIndexHtml: (html) => html.replaceAll('href="@swiftwc/ui/css"', `href="/@fs${ui('scss/index.scss')}"`),
    },
    babel({
      presets: [
        {
          preset: () => ({ plugins: [['@babel/plugin-proposal-decorators', { version: '2023-11' }]] }),
          rolldown: { filter: { code: /^\s*@[A-Za-z_$]/m } }, // only files with a decorator
        },
      ],
    }),
  ],
  resolve: {
    alias: {
      '@swiftwc/ui/client': ui('js/client/index.ts'),
      '@swiftwc/ui/css': ui('scss/index.scss'),
    },
  },
})
