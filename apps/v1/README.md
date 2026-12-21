# v1 playground

Small pages that show each SwiftWC container and component working, in plain HTML. They are used to develop the library and as the pages the end-to-end tests (`apps/e2e`) drive. For finished example apps, see [`apps/examples`](../examples).

## Run it

From the repo root:

```bash
npm install
npm run start -w v1
```

Open the URL Vite prints (usually http://localhost:5173/index.html). The index page lists every page, grouped by container. The library's TypeScript and Sass are loaded from `packages/ui` through aliases in [`vite.config.js`](vite.config.js), so edits to the library show up live. There is no separate CSS build.

## How a page is built

Every page follows the same shape:

```html
<link rel="stylesheet" href="@swiftwc/ui/css" />
<script type="module" src="/main.mts"></script>
...
<body>
  <v-keyboard></v-keyboard>
  <navigation-stack>
    <scroll-view>...</scroll-view>
  </navigation-stack>
</body>
```

- [`main.mts`](main.mts) is the app-level wiring that every page shares: it connects `navigation-link` buttons to the templates in the page head and runs page transitions through the library's client.
- Pages import the library by its package names (`@swiftwc/ui/client`, `@swiftwc/ui/css`), as your own app would.
- Navigation destinations and sheets are `<template>` elements in `<head>`.

To start your own app, copy `hello.html` (the smallest page) or an app in `apps/examples`.

## Checks

```bash
npm run lint -w v1                # structure lint for the HTML pages
npm run lint:types -w v1         # type-check main.mts
npm run test:e2e -w @swiftwc/e2e          # end-to-end tests, see apps/e2e/README.md
```

## Folders

| Path                                  | What it holds                                              |
| ------------------------------------- | ---------------------------------------------------------- |
| `*.html` in this folder               | Single-topic pages and small whole apps (`books`, `mail`)  |
| `tab-view/`, `navigation-split-view/` | One folder per container, with its variants                |
| `navigation-title/`, `picker/`        | One folder per component that has several variants         |
| `cdn/`                                | Loading the library from a CDN, without this setup         |
| `main.mts`, `stress.mts`              | Shared wiring, and a deliberately heavy page for profiling |
