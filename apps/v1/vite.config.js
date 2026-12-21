import babel from '@rolldown/plugin-babel'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Pages import the library by its package names. This config points those names at the library
// source in this repo, so JS and SCSS edits show up live (no separate CSS build step).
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
