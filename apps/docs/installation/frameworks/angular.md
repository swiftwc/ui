---
prev:
  text: 'Installation'
  link: '/installation/'
next:
  text: 'Editor Setup'
  link: '/installation/editor-setup'
---

# Install SwiftWC with Angular

How to install dependencies and structure your Angular app.

## 1. Create your project

```bash
npx ng new about-me
cd about-me
```

## 2. Install SwiftWC

:::tabs key:channel

== latest

::: code-group

```bash [npm]
npm i @swiftwc/ui@latest @phosphor-icons/web @fontsource-variable/inter
```

```bash [bun]
bun add --exact @swiftwc/ui@latest
```

== canary

::: code-group

```bash [npm]
npm i @swiftwc/ui@canary @phosphor-icons/web @fontsource-variable/inter
```

```bash [bun]
bun add --exact @swiftwc/ui@canary
```

:::

## 3. Import the stylesheet

::::tabs key:stylesheet

== If you are using CSS

**Add an `@import` to your CSS file for SwiftWC:**

::: code-group

```css [src/styles.css]
/* [!code ++] */
@import '@swiftwc/ui/css';
```

:::

== If you are using SCSS

**Add a `@forward` to your SCSS file for SwiftWC:**

::: code-group

```scss [src/styles.scss]
@forward '@swiftwc/ui/scss'; // [!code ++]
```

:::

::::

<!--@include: ../../parts/prioritize-css-layers.md-->

<div class="[&_[role=tablist]]:hidden">

::::tabs key:stylesheet

== If you are using CSS

**Add a `@layer` rule at the beginning of your CSS file:**

::: code-group

```css [src/styles.css]
// [!code ++]
@layer base, sw, components, utilities, theme;

@import 'tailwindcss';
@import '@swiftwc/ui/css';
```

:::

== If you are using SCSS

**Add a `style` tag at the beginning of your HTML file:**

::: code-group

```html [src/index.html]
<head>
  <!-- [!code ++] -->
  <style>
    /* [!code ++] */
    @layer base, sw, components, utilities, theme;
    /* [!code ++] */
  </style>
  <!-- 👇🏻 stylesheets go after -->
</head>
```

:::

::::

</div>

## 4. Import the Client module

**Add an import to your JavaScript file that imports SwiftWC client module:**

::: code-group

```ts [src/main.ts]
// [!code ++]
import '@swiftwc/ui/client'
```

:::

## 5. Start your build process

```bash
npm start
```

## 6. Start using SwiftWC

::: code-group

```html [src/app/app.html]
<!-- [!code ++] -->
<v-keyboard system-font="Inter"></v-keyboard>

<!-- [!code ++] -->
<navigation-stack>
  <!-- [!code ++] -->
  <scroll-view>
    <!-- [!code ++] -->
    <v-stack>
      <!-- [!code ++] -->
      <button is="borderless-button" type="button" (click)="handleClick($event)">
        <!-- [!code ++] -->
        <label-view title="Say hello" system-image="hand-waving"></label-view>
        <!-- [!code ++] -->
      </button>
      <!-- [!code ++] -->
    </v-stack>
    <!-- [!code ++] -->
  </scroll-view>

  <router-outlet />
  <!-- [!code ++] -->
</navigation-stack>
```

```ts [src/app/app.ts]
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core'
// [!code ++]
import { alert } from '@swiftwc/ui/client'

@Component({
  selector: 'body',
  styleUrl: './app.css',
  templateUrl: './app.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class App {
  async handleClick(event: Event) {
    if (!(event.target instanceof HTMLElement)) return

    await self.customElements.whenDefined('borderless-button')

    // [!code ++]
    void alert('hello', 'world')
  }
}
```

:::

## 7. Open pages with the router

The router can drive your pages. Three things make it work: the router's outlet is a **child of the `navigation-stack`**, each routed page **is** a `content-view` (so no wrapper element sits between the stack and the page), and every navigation the user triggers runs **inside** `startViewTransition`. Render the first screen directly in your template; it needs no transition.

::: code-group

```ts [src/app/nav.ts]
import { ApplicationRef, Injectable, inject } from '@angular/core'
import { Router } from '@angular/router'
import { startViewTransition } from '@swiftwc/ui/client'

@Injectable({ providedIn: 'root' })
export class Nav {
  private readonly router = inject(Router)
  private readonly appRef = inject(ApplicationRef)

  private async go(origin: HTMLElement, direction: 'forwards' | 'backwards', url: string) {
    await startViewTransition(origin, direction, async () => {
      await this.router.navigateByUrl(url)
      this.appRef.tick() // render the new page before the transition looks for it
    })
  }

  push(event: Event, url: string) {
    return this.go((event.currentTarget ?? event.target) as HTMLElement, 'forwards', url)
  }

  back(event: Event) {
    return this.go((event.currentTarget ?? event.target) as HTMLElement, 'backwards', '/')
  }
}
```

```ts [src/app/pages/about.ts]
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject } from '@angular/core'
import { Nav } from '../nav'

// The selector is the SwiftWC element itself, so the router outlet inserts a content-view.
@Component({
  selector: 'content-view',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <scroll-view navigation-inline-title="About">
      <v-stack padding placement="leading fill">
        <p>I build small, fast web apps.</p>
      </v-stack>
    </scroll-view>
    <tool-bar>
      <tool-bar-item slot="top-bar-leading">
        <button class="back" type="button" (click)="nav.back($event)" tabindex="0">
          <label-view system-image="caret-left"></label-view>
        </button>
      </tool-bar-item>
    </tool-bar>
  `,
})
export class About {
  protected readonly nav = inject(Nav)
}
```

```ts [src/app/app.routes.ts]
import { Routes } from '@angular/router'
import { About } from './pages/about'

export const routes: Routes = [{ path: 'about', component: About }]
```

```html [src/app/app.html]
<v-keyboard system-font="Inter"></v-keyboard>

<navigation-stack>
  <scroll-view navigation-inline-title="Home">
    <v-stack padding placement="leading fill">
      <list-view list-style="inset-grouped">
        <button navigation-link type="button" (click)="nav.push($event, '/about')" tabindex="0">
          <label-view title="About" system-image="user"></label-view>
        </button>
      </list-view>
    </v-stack>
  </scroll-view>

  <router-outlet />
</navigation-stack>
```

:::

In `app.ts`, add `import { Nav } from './nav'` and `protected readonly nav = inject(Nav)` to the `App` class.

Checked on a fresh Angular app built from exactly these pieces (with a second page, Contact): in Chrome at 375px and 1100px each row pushes its page, the back button returns to the home screen, and no transition classes are left over. Not tested: the browser's own Back button and a direct load of `/about` (the home page and the About page are both in the DOM at load, with no transition), deep stacks, and tabs with routes. The shell (`navigation-stack`, a tab bar or a sidebar) must stay outside whatever the router replaces.

## See also

- [Build your first app](/tutorial): a list, a page that opens, a back button.

<dl class="ps-10">

[Inspect template files](https://github.com/swiftwc/ui/tree/canary/templates/angular-app)

<dd class="-mt-5">See the entire code for this template on GitHub</dd>

</dl>
