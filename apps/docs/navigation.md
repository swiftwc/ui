---
title: Pages and navigation
---

# Pages and navigation

###### How to open and close pages in your app, in plain JavaScript or with a framework.

A page is a `<content-view>` holding a `<scroll-view>`. You decide how it gets into the document: plain JavaScript, a `<template>`, a framework component or a router. The library takes care of the slide animation and of knowing where in the container the new page belongs. Wrap every change a user triggers in `startViewTransition`; the first screen at load is simply in your HTML.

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
                 <button class="back" type="button" tabindex="0"><label-view system-image="caret-left"></label-view></button>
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
          <button navigation-link type="button" data-city="Tokyo" tabindex="0"><label-view title="Tokyo"></label-view></button>
        </list-view>
      </v-stack>
    </scroll-view>
  </navigation-stack>
</body>
```

Checked: this exact pattern pushes one page and removes it again, with no transition class left over, in Chrome at 375px and in WebKit at 1100px.

## Other ways to make the page

- **`<template>` elements.** Clone a template into place inside the update function. The examples in this site's Showcase do this; they keep the templates in `<head>` and load one shared script. It is a convenient way to keep page HTML out of JavaScript, not a requirement.
- **Framework components.** Render the page with your framework's own API inside the update function, as long as the library's elements stay in the DOM while it happens.
- **Many pages of the same shape.** Build the HTML from your data in the update function. You do not need a template per page.

## Routers

A router can drive the pages, as long as it makes its change **inside** `startViewTransition` and the shell stays put. The Angular and Ember starter templates (`templates/angular-app`, `templates/ember-app`) do exactly this, and the full code is in step 7 of the [Angular](/installation/frameworks/angular#_7-open-pages-with-the-router) and [Ember](/installation/frameworks/emberjs#_7-open-pages-with-the-router) install pages:

- The root container (`navigation-stack`) and the first page sit in the app's own template. The router's outlet (`<router-outlet />` in Angular, `{{outlet}}` in Ember) is a **child of the `navigation-stack`**, so a route renders as the next page.
- A click calls `startViewTransition(target, 'forwards', ...)` and the update function navigates (`router.navigate(['/about'])` in Angular, `router.transitionTo('about')` in Ember). In Ember the function then waits for the `afterRender` queue, so the new page exists before the transition looks for it.

What breaks it is a router that replaces the shell itself on a URL change (the old page has to still exist while the new one arrives, and `tab-view` expects every tab to stay mounted). Keep the root container, tab bar and sidebar outside what the router replaces. Only the starter templates' single push was looked at; deep stacks, back through the router and tabs with routes have not been tested with either framework.

## Going further

- [Navigation reference](/navigation-reference): the exact contract, the four functions, and a split view with a drawer sidebar.
- [Recipes](/recipes): the markup of common screens.
- [Showcase](/showcase): whole example apps and their source.
