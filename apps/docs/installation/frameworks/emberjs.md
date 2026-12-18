---
prev:
  text: 'Installation'
  link: '/installation/'
next:
  text: 'Editor Setup'
  link: '/installation/editor-setup'
---

# Install SwiftWC with Ember.js

How to install dependencies and structure your Ember.js app.

## 1. Create your project

```bash
npx ember-cli new ember-app --typescript --no-welcome
cd ember-app
```

## 2. Install SwiftWC

:::tabs key:channel

== latest

::: code-group

```bash [ember CLI]
ember install @swiftwc/ui@latest @phosphor-icons/web @fontsource-variable/inter
```

```bash [npm]
npm i -D @swiftwc/ui@latest @phosphor-icons/web @fontsource-variable/inter
```

```bash [bun]
bun add --exact @swiftwc/ui@latest @phosphor-icons/web @fontsource-variable/inter --dev
```

== canary

::: code-group

```bash [ember CLI]
ember install @swiftwc/ui@canary @phosphor-icons/web @fontsource-variable/inter
```

```bash [npm]
npm i -D @swiftwc/ui@canary @phosphor-icons/web @fontsource-variable/inter
```

```bash [bun]
bun add --exact @swiftwc/ui@canary @phosphor-icons/web @fontsource-variable/inter --dev
```

:::

## 3. Import the stylesheet

::::tabs key:stylesheet

== If you are using CSS

**Add an `@import` to your CSS file for SwiftWC:**

::: code-group

```css{5-6} [styles/app.css]
/* [!code ++] */
@import "@swiftwc/ui/css";
```

:::

::: warning Link `app/styles/app.css` from `index.html`
Keep all your CSS in `app/styles/app.css`, with the `@layer` line first (see below), and link that file directly from `index.html`: `<link rel="stylesheet" href="/app/styles/app.css">`, as our starter does. Vite then resolves the `@import` lines (no Tailwind needed). The current Ember scaffold links `/@embroider/virtual/app.css` instead; that file is not run through Vite's CSS pipeline, so the `@import` stays unresolved in the build and the app ships unstyled, with no build error. Checked on a fresh scaffold.

You can also import `@swiftwc/ui/css` from `app/app.ts` (the layers came out in the right order with Tailwind, in both `vite` and `vite build`, on a fresh scaffold). Prefer the single CSS file anyway: the layer order is set by the first `@layer` statement the browser sees, and with stylesheets imported from JavaScript that depends on how the bundler orders them.
:::

== If you are using SCSS

**Add a `@forward` to your SCSS file for SwiftWC:**

::: code-group

```scss [styles/app.scss]
// [!code ++]
@forward '@swiftwc/ui/scss';
```

:::

::::

<!--@include: ../../parts/prioritize-css-layers.md-->

<div class="[&_[role=tablist]]:hidden">

::::tabs key:stylesheet

== If you are using CSS

**Add a `@layer` rule at the beginning of your CSS file:**

::: code-group

```css [styles/app.css]
/* Ember supports plain CSS out of the box. More info: https://cli.emberjs.com/release/advanced-use/stylesheets/ */
// [!code ++]
@layer base, sw, components, utilities, theme;

@import 'tailwindcss';
@import "@swiftwc/ui/css";
```

:::

== If you are using SCSS

**Add a `style` tag at the beginning of your HTML file:**

::: code-group

```html [index.html]
<head>
  <!-- [!code ++] -->
  <style>
    /* [!code ++] */
    @layer base, sw, components, utilities, theme;
    /* [!code ++] */
  </style>
  <!-- 👇🏻 stylesheets go after -->
  <link integrity="" rel="stylesheet" href="/@embroider/virtual/vendor.css" />
  <link integrity="" rel="stylesheet" href="/app/styles/tailwind.css" />
  <link integrity="" rel="stylesheet" href="/app/styles/app.scss" />
</head>
```

:::

::::

</div>

## 4. Import the Client module

::::tabs key:script variant:code

== If you are using TypeScript

::: code-group

<<< @/snippets/installation/emberjs/app.ts

:::

== If you are using JavaScript

::: code-group

<<< @/snippets/installation/emberjs/app.js

:::

::::

## 5. Start your build process

```bash
npm start
```

## 6. Start using SwiftWC

<div class="[&_[role=tablist]]:hidden">

::::tabs key:script variant:code

== If you are using TypeScript

::: code-group

```glimmer-ts [application.gts]
import type { TOC } from '@ember/component/template-only';
// [!code ++]
import { alert } from '@swiftwc/ui/client';
import { pageTitle } from 'ember-page-title';

interface S {
  Args: Record<string, never>;
}

const handleClick = async (evt: Event) => {
  if (!(evt.target instanceof HTMLElement)) return;

  await self.customElements.whenDefined('borderless-button');

  // [!code ++]
  void alert('hello', 'world');
};

<template>
  {{pageTitle "EmberApp"}}

  <!-- [!code ++] -->
  <v-keyboard system-font="Inter"></v-keyboard>

  <!-- [!code ++] -->
  <navigation-stack>
    <!-- [!code ++] -->
    <scroll-view>
      <!-- [!code ++] -->
      <v-stack>
        <!-- [!code ++] -->
        <button is="borderless-button" type="button" {{on "click" handleClick}}>
          <!-- [!code ++] -->
          <label-view title="Say hello" system-image="hand-waving"></label-view>
          <!-- [!code ++] -->
        </button>
        <!-- [!code ++] -->
      </v-stack>
      <!-- [!code ++] -->
    </scroll-view>
    <!-- [!code ++] -->
  </navigation-stack>
</template> satisfies TOC<S>;
```

:::

== If you are using JavaScript

::: code-group

```glimmer-js [application.gjs]
// [!code ++]
import { alert } from '@swiftwc/ui/client';
import { pageTitle } from 'ember-page-title';

const handleClick = async (evt) => {
  if (!(evt.target instanceof HTMLElement)) return;

  if (!evt.target.closest('button')) return;

  await self.customElements.whenDefined('borderless-button');

  // [!code ++]
  void alert('hello', 'world');
};

<template>
  {{pageTitle "EmberApp"}}

  <!-- [!code ++] -->
  <v-keyboard system-font="Inter"></v-keyboard>

  <!-- [!code ++] -->
  <navigation-stack>
    <!-- [!code ++] -->
    <scroll-view>
      <!-- [!code ++] -->
      <v-stack>
        <!-- [!code ++] -->
        <button is="borderless-button" type="button" {{on "click" handleClick}}>
          <!-- [!code ++] -->
          <label-view title="Say hello" system-image="hand-waving"></label-view>
          <!-- [!code ++] -->
        </button>
        <!-- [!code ++] -->
      </v-stack>
      <!-- [!code ++] -->
    </scroll-view>
    <!-- [!code ++] -->
  </navigation-stack>
</template>;
```

:::

::::

</div>

## 7. Open pages with the router

The router can drive your pages. Three things make it work: `{{outlet}}` is a **child of the `navigation-stack`**, each routed template **is** a `content-view`, and every navigation the user triggers runs **inside** `startViewTransition`, which then waits for Ember's `afterRender` so the new page exists before the transition looks for it. The first screen is in the application template and needs no transition.

::: code-group

```ts [app/router.ts]
import EmberRouter from '@embroider/router';
import config from 'ember-app/config/environment';

export default class Router extends EmberRouter {
  location = config.locationType;
  rootURL = config.rootURL;
}

Router.map(function () {
  this.route('about');
});
```

```ts [app/utils/navigate.ts]
import { startViewTransition } from '@swiftwc/ui/client';
import { schedule } from '@ember/runloop';
import type RouterService from '@ember/routing/router-service';

const afterRender = () => new Promise<void>((resolve) => schedule('afterRender', resolve));

export async function push(router: RouterService, origin: HTMLElement, route: string) {
  await startViewTransition(origin, 'forwards', async () => {
    await router.transitionTo(route);
    await afterRender();
  });
}

export async function back(router: RouterService, origin: HTMLElement) {
  await startViewTransition(origin, 'backwards', async () => {
    await router.transitionTo('index');
    await afterRender();
  });
}
```

```ts [app/components/back-button.gts]
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { on } from '@ember/modifier';
import type RouterService from '@ember/routing/router-service';
import { back } from 'ember-app/utils/navigate';

export default class BackButton extends Component {
  @service declare router: RouterService;

  onClick = (evt: Event) => {
    void back(this.router, evt.currentTarget as HTMLElement);
  };

  <template>
    <tool-bar>
      <tool-bar-item slot="top-bar-leading">
        <button class="back" type="button" {{on "click" this.onClick}} tabindex="0">
          <label-view system-image="caret-left"></label-view>
        </button>
      </tool-bar-item>
    </tool-bar>
  </template>
}
```

```ts [app/templates/about.gts]
import BackButton from 'ember-app/components/back-button';

<template>
  <content-view>
    <scroll-view navigation-inline-title="About">
      <v-stack placement="leading fill" padding>
        <p>I write programs for machines that do not exist yet.</p>
      </v-stack>
    </scroll-view>
    <BackButton />
  </content-view>
</template>
```

```ts [app/templates/application.gts]
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { on } from '@ember/modifier';
import type RouterService from '@ember/routing/router-service';
import { push } from 'ember-app/utils/navigate';

export default class Application extends Component {
  @service declare router: RouterService;

  go = (evt: Event) => {
    const button = evt.currentTarget as HTMLElement;
    void push(this.router, button, button.dataset['route'] as string);
  };

  <template>
    <v-keyboard system-font="Inter"></v-keyboard>

    <navigation-stack>
      <content-view>
        <scroll-view navigation-inline-title="Home">
          <v-stack placement="leading fill" padding>
            <list-view list-style="inset-grouped">
              <button navigation-link type="button" data-route="about" {{on "click" this.go}} tabindex="0">
                <label-view title="About" system-image="user"></label-view>
              </button>
            </list-view>
          </v-stack>
        </scroll-view>
      </content-view>
      {{outlet}}
    </navigation-stack>
  </template>
}
```

:::

Checked on a fresh Ember 7 app (Vite and Embroider) built from these pieces (with a second page, Contact): in Chrome at 375px and 1100px each row pushes its page, the back button returns to the home screen, and no transition classes are left over. Not tested: the browser's own Back button and a direct load of `/about`, deep stacks, tabs with routes, and `<button is="…">` inside Glimmer templates (the rows and back buttons here are plain buttons, the starter uses `is` on its own). The shell must stay outside whatever the router replaces.

## See also

- [Build your first app](/tutorial): a list, a page that opens, a back button.

<dl class="ps-10">

[Inspect template files](https://github.com/swiftwc/ui/tree/canary/templates/ember-app)

<dd class="-mt-5">See the entire code for this template on GitHub</dd>

</dl>
