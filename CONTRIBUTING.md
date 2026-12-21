> “Pass on what you have learned.”

# Contributing

Thanks for your interest in contributing to swiftwc.dev. We’re happy to have you here :)

Please take a moment to review this document before submitting your first pull request. We also strongly recommend that you check for open issues and pull requests to see if someone else is working on something similar.

If you need any help, feel free to reach out to [swiftui-wc@proton.me](mailto:swiftui-wc@proton.me).

## About this repository

This repository is a monorepo.

- We use [npm](https://npmjs.com) and [`workspaces`](https://docs.npmjs.com/cli/v11/using-npm/workspaces) for development.

## Structure

This repository is structured as follows:

```
apps
├── docs
├── e2e
├── examples
└── v1
packages
├── ui
│   ├── custom-elements
│   ├── js
│   │   ├── buses
│   │   ├── client
│   │   ├── components
│   │   ├── events
│   │   ├── i18n
│   │   └── internal
│   ├── scss
│   │   └── components
│   ├── html-data
│   └── css-data
└── eslint-plugin
templates
├── angular-app
├── ember-app
└── vite-app
```

| Path                        | Description                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `apps/docs`                 | The documentation website.                                                                                          |
| `apps/v1`                   | The playground: one small page per container or component, driven by the e2e tests.                                 |
| `apps/examples`             | The public example apps (`hello-world`, `weather`), one folder each, with one shared script.                        |
| `apps/e2e`                  | End-to-end tests (Playwright, Chrome and WebKit) that drive `apps/v1` and `apps/examples`.                          |
| `templates`                 | Starter apps for Vite, Angular and Ember.                                                                           |
| `packages/ui`               | The `swiftwc` package.                                                                                              |
| `packages/ui/js/buses`      | Shared `EventTarget`s you can listen on, e.g. `lifecycleObserver` for `pageshow`, `pagehide`, `tabshow`, `tabhide`. |
| `packages/ui/js/client`     | Registers the components and exposes the client API (`alert`, `confirmationDialog`, …).                             |
| `packages/ui/js/components` | The web components, one file per element.                                                                           |
| `packages/ui/js/events`     | Types only: the `detail` shapes and event maps of the custom events. Nothing is dispatched from here.               |
| `packages/ui/js/i18n`       | Translations and the `I18n` class.                                                                                  |
| `packages/ui/js/internal`   | Everything that isn't a public entry point: templates, decorators, utils, polyfills, …                              |
| `packages/eslint-plugin`    | The ESLint package: structure and attribute lint rules for SwiftWC markup.                                          |

## Development

### Fork this repo

You can fork this repo by clicking the fork button in the top right corner of this page.

### Clone on your local machine

```bash
git clone https://github.com/your-username/ui.git
```

### Navigate to project directory

```bash
cd packages/ui
```

### Create a new Branch

```bash
git checkout -b my-new-branch
```

### Install dependencies

```bash
npm install -w @swiftwc/ui
```

#### Examples

1. To run the `v1` website:

```bash
npm run start -w v1
```

The library JS and SCSS load from source, so edits show up live.

To test on a phone, tunnel the dev server (run `ngrok config add-authtoken <token>` once):

```bash
ngrok http 5173 --host-header=rewrite
```

2. To run the example apps (open `/weather/`):

```bash
npm start -w @swiftwc/examples
```

3. To run the `ui` package:

```bash
npm run build -w @swiftwc/ui
```

## Documentation

The documentation for this project is located in the `docs` workspace. You can run the documentation locally by running the following command:

```bash
npm start -w @swiftwc/docs
```

Documentation is written using [VitePress](https://vitepress.dev). You can find the documentation files in the `apps/docs` directory.

## Components

We use a registry system for developing components. You can find the source code for the components under `packages/ui/js/components`. The styles for the components are under `packages/ui/scss/components`.

```bash
packages
└── ui
    ├── js
    │   └── components
    └── scss
        └── components
```

When adding or modifying components, please ensure that:

1. You make the changes for every style.
2. You update the documentation.
3. You run `npm run codegen` to update the registry (the `index.ts` barrel files and the editor data).

## Releasing

See [RELEASING.md](./RELEASING.md). Add a changeset (`npx changeset`) with every change that should publish.

## Commit Convention

Before you create a Pull Request, please check whether your commits comply with
the commit conventions used in this repository.

When you create a commit we kindly ask you to follow the convention
`category(scope or module): message` in your commit message while using one of
the following categories:

- `feat / feature`: all changes that introduce completely new code or new
  features
- `fix`: changes that fix a bug (ideally you will additionally reference an
  issue if present)
- `refactor`: any code related change that is not a fix nor a feature
- `docs`: changing existing or creating new documentation (i.e. README, docs for
  usage of a lib or cli usage)
- `build`: all changes regarding the build of the software, changes to
  dependencies or the addition of new dependencies
- `test`: all changes regarding tests (adding new tests or changing existing
  ones)
- `ci`: all changes regarding the configuration of continuous integration (i.e.
  github actions, ci system)
- `chore`: all changes to the repository that do not fit into any of the above
  categories

  e.g. `feat(components): add new prop to the avatar component`

If you are interested in the detailed specification you can visit
https://www.conventionalcommits.org/.

## Requests for new components

If you have a request for a new component, please open a discussion on GitHub. We’ll be happy to help you out.

## Before you open a pull request

One command runs the same checks as CI, except the end-to-end tests:

```bash
npm run verify
```

It lints everything (library, lint plugin, example apps, `apps/v1` including its types), builds the plugin, the library and the docs, runs the unit tests and checks that the generated files are up to date. Unit tests need Chromium once: `npx playwright install chromium`.

Generated files (`custom-elements/`, `html-data/`, `css-data/`, the `index.ts` barrels, and in `apps/docs` the component pages, `attributes.md`, `what-goes-where.md`, the showcase and the snippets) are marked as generated on GitHub and must never be edited by hand. The pipeline is one line: the plugin builds, then `packages/ui` generates and builds, then `apps/docs` is fed that output and does the same. After changing a component, run `npm run codegen` and commit the result. For the end-to-end smoke run CI does, use `npm run test:e2e`.

## Testing

Tests are written using [Vitest](https://vitest.dev). You can run all the tests from the root of the repository.

```bash
npx playwright install chromium

npm run test -w @swiftwc/ui
```

The lint plugin has its own tests:

```bash
npm test -w @swiftwc/eslint-plugin
```

### End-to-end tests

`apps/e2e` runs real pages of `apps/v1` and `apps/examples` in Chrome and WebKit at phone, tablet and desktop widths. It starts the apps' own dev servers, so you do not start anything yourself.

```bash
npx playwright install webkit   # one time, for the WebKit projects

npm run test:e2e -w @swiftwc/e2e
```

The whole suite takes a few minutes. While working, run only what your change touches, for example one spec in one browser:

```bash
npm exec -w @swiftwc/e2e -- playwright test v1/mail.spec.ts --project=v1-800
```

Please ensure that the tests are passing when submitting a pull request. If you’re adding new features, please include tests.
