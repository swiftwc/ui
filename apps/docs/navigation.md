---
title: How navigation works
---

# How navigation works

###### What SwiftWC does for you when a page opens or closes, and the few things your app does itself.

SwiftWC does not decide how you create pages. Plain JavaScript, `<template>` elements, a framework component or a router can all produce them. The library takes care of the transition and of knowing where in the container a new page belongs. Everything else is yours.

## The contract

1. **You make the page.** A page is a `<content-view>` holding a `<scroll-view>` (a `dialog is="sheet-view"` for a sheet). How its HTML gets there is up to you.
2. **The library says where it goes.** `NavigationPath` finds the page the user acted in, and `queryInsertPosition` says on which side of it a new page is inserted (a split view inserts before the sidebar, a stack after the current page).
3. **You wrap the change in `startViewTransition`.** Pass the element that was acted on, the direction (`'forwards'` or `'backwards'`) and a function that makes the change. The library runs your function, then animates the old and new pages.
4. **Going back removes the page.** Call `startViewTransition(..., 'backwards', ...)` and remove the page inside it.
5. **A pushed page has no back button of its own.** If you want one, put it in the page: a `<tool-bar>` with a `<tool-bar-item slot="top-bar-leading">` holding `<button class="back">`. The `back` class is only a name your own click handler looks for.

Never add or remove the transition classes yourself and never write your own animation code around a page change: the library's transitions are plain CSS transitions it starts itself, and your own code would fight them.

## The smallest example

No templates, no framework. A click on a city pushes a page, and the back button removes it.

```html
<script type="module">
  import { NavigationPath, queryInsertPosition, startViewTransition } from '@swiftwc/ui/client'

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button')
    if (!button) return

    const path = new NavigationPath(button).hydrate()

    if (button.closest('.back')) {
      await startViewTransition(button, 'backwards', () => path.component.remove())
    } else if (button.dataset.city) {
      await startViewTransition(button, 'forwards', () => {
        path.page.insertAdjacentHTML(
          queryInsertPosition(path.component),
          `<content-view>
             <scroll-view navigation-inline-title="${button.dataset.city}">
               <v-stack padding>Forecast for ${button.dataset.city}</v-stack>
             </scroll-view>
             <tool-bar>
               <tool-bar-item slot="top-bar-leading">
                 <button class="back" type="button"><label-view system-image="caret-left"></label-view></button>
               </tool-bar-item>
             </tool-bar>
           </content-view>`
        )
      })
    }
  })
</script>

<body>
  <v-keyboard></v-keyboard>
  <navigation-stack>
    <scroll-view navigation-inline-title="Cities">
      <v-stack placement="leading fill">
        <list-view list-style="inset-grouped">
          <button navigation-link type="button" data-city="Tokyo"><label-view title="Tokyo"></label-view></button>
        </list-view>
      </v-stack>
    </scroll-view>
  </navigation-stack>
</body>
```

Checked: this exact pattern pushes one page and removes it again, with no transition class left over, in Chrome at 375px and in WebKit at 1100px.

## The pieces

| Piece                                            | What it gives you                                                                                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `new NavigationPath(element).hydrate()`          | The page the element is in. `path.component` is its host (a `content-view` or the root container), `path.page` its `scroll-view`. |
| `queryInsertPosition(path.component)`            | `'afterend'` or `'beforebegin'`: pass it to `insertAdjacentElement` or `insertAdjacentHTML` on `path.page`.                       |
| `startViewTransition(target, direction, update)` | Runs `update`, then the transition. `direction` is `'forwards'`, `'backwards'` or `'reload'`.                                     |
| `lifecycleObserver`                              | Fires `pageshow` and `pagehide` as pages come and go, if you want to react (for example to highlight the open row).               |

All four are exported by `@swiftwc/ui/client`.

## In a split view with a drawer sidebar

The same calls work when the row that was clicked sits in a `navigation-split-view`'s sidebar: `new NavigationPath(button).hydrate()` and `queryInsertPosition(path.component)` give the right place. Three things are yours to do, because the library does none of them:

- **Replace the open page.** Inserting a second page stacks it. Remove the sibling page first (the page before the sidebar when `queryInsertPosition` returns `'beforebegin'`, otherwise the one after).
- **Close the drawer.** On a phone the sidebar is a modal `dialog`; call `button.closest('dialog')?.close()` after the transition.
- **Open the first page at load.** Insert it the same way without `startViewTransition`, so nothing animates on start.

```ts
function showCity(origin: HTMLElement, html: string) {
  const path = new NavigationPath(origin).hydrate()
  const position = queryInsertPosition(path.component)
  const sibling = 'beforebegin' === position ? 'previousElementSibling' : 'nextElementSibling'

  if (['CONTENT-VIEW', 'DIALOG'].includes(path.page?.[sibling]?.tagName ?? '')) path.page?.[sibling]?.remove()

  path.page?.insertAdjacentHTML(position, html)
}

// on a click: await startViewTransition(button, 'forwards', async () => showCity(button, pageHtml)); button.closest('dialog')?.close()
// at load:    showCity(document.querySelector('navigation-split-view > [is=sidebar-view]'), firstPageHtml)
```

`NavigationPath` takes an `HTMLElement`, not an `Element`. Checked: an app built from these docs this way (pages generated from a data array, Vite, canary build) showed the drawer below 43rem, a fixed sidebar from 800px, and replaced the page on every pick, in Chrome at 375, 800 and 1100px.

## Other ways to make the page

- **`<template>` elements.** Clone a template into place inside the update function. The examples in this site's Showcase do this; they keep the templates in `<head>` and load one shared script. It is a convenient way to keep page HTML out of JavaScript, not a requirement.
- **Framework components.** Render the page with your framework's own API inside the update function, as long as the library's elements stay in the DOM while it happens.
- **Many pages of the same shape.** Build the HTML from your data in the update function. You do not need a template per page.

## Routers

A router can drive the pages, as long as it makes its change **inside** `startViewTransition` and the shell stays put. The Angular and Ember starter templates (`templates/angular-app`, `templates/ember-app`) do exactly this:

- The root container (`navigation-stack`) and the first page sit in the app's own template. The router's outlet (`<router-outlet />` in Angular, `{{outlet}}` in Ember) is a **child of the `navigation-stack`**, so a route renders as the next page.
- A click calls `startViewTransition(target, 'forwards', ...)` and the update function navigates (`router.navigate(['/about'])` in Angular, `router.transitionTo('about')` in Ember). In Ember the function then waits for the `afterRender` queue, so the new page exists before the transition looks for it.

What breaks it is a router that replaces the shell itself on a URL change (the old page has to still exist while the new one arrives, and `tab-view` expects every tab to stay mounted). Keep the root container, tab bar and sidebar outside what the router replaces. Only the starter templates' single push was looked at; deep stacks, back through the router and tabs with routes have not been tested with either framework.

## When you need `startViewTransition`

Use it for every change the **user triggers after the first screen is up**: a push, a back, a sheet, switching the open page. Do not use it for the first screen itself: render or insert the initial page directly, so nothing animates when the app starts.

## See also

- [Recipes](/recipes) for the markup of common screens.
- [What goes where](/what-goes-where) for which element belongs inside which.
- [Showcase](/showcase) for whole example apps and their source.
