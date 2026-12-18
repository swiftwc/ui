---
title: Build your first app
---

# Build your first app

###### A list of cities, a page that opens when you tap one, and a back button. About ten minutes, no framework needed.

You need the setup from [Installation](/installation/) (the CSS and the client script loaded, `<v-keyboard>` first in `<body>`). Using Angular or Ember? Do the same steps with your framework's pages: [Pages and navigation](/navigation#routers) shows how the router fits in.

## 1. A screen with a list

Every app starts with one container. `navigation-stack` holds pages, and a page is a `scroll-view`. Put a `list-view` inside; each row is a button with a `label-view`.

```html
<body>
  <v-keyboard></v-keyboard>

  <navigation-stack>
    <scroll-view navigation-inline-title="Cities">
      <v-stack placement="leading fill">
        <list-view list-style="inset-grouped">
          <button navigation-link type="button" data-city="Tokyo" tabindex="0"><label-view title="Tokyo"></label-view></button>
          <button navigation-link type="button" data-city="Paris" tabindex="0"><label-view title="Paris"></label-view></button>
        </list-view>
      </v-stack>
    </scroll-view>
  </navigation-stack>
</body>
```

`navigation-inline-title` is the title in the bar at the top. `navigation-link` adds the chevron on the right of a row. `tabindex="0"` on every plain button lets Safari focus it by tap and keyboard, as Chrome does (buttons with `is="..."` add it themselves). Nothing opens yet.

## 2. Open a page when a row is tapped

A second page is a `content-view` holding its own `scroll-view`. You create it and the library places it next to the current page and slides it in. Three calls do that:

- `new NavigationPath(button).hydrate()` finds the page the button is in.
- `queryInsertPosition(path.component)` tells you where the new page goes.
- `startViewTransition(button, 'forwards', update)` runs your `update` function and plays the slide.

```html
<script type="module">
  import { NavigationPath, queryInsertPosition, startViewTransition } from '@swiftwc/ui/client'

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-city]')
    if (!button) return

    const path = new NavigationPath(button).hydrate()

    await startViewTransition(button, 'forwards', () => {
      path.page.insertAdjacentHTML(
        queryInsertPosition(path.component),
        `<content-view>
           <scroll-view navigation-inline-title="${button.dataset.city}">
             <v-stack padding>Forecast for ${button.dataset.city}</v-stack>
           </scroll-view>
         </content-view>`
      )
    })
  })
</script>
```

Tap Tokyo: the page slides in. There is no way back yet, because a pushed page has no back button of its own.

## 3. Add a back button

A back button is part of the page. Give the page a `tool-bar` with a button in its leading slot, and make the button remove the page, again inside `startViewTransition`.

```html
<content-view>
  <scroll-view navigation-inline-title="Tokyo">...</scroll-view>
  <tool-bar>
    <tool-bar-item slot="top-bar-leading">
      <button class="back" type="button" tabindex="0"><label-view system-image="caret-left"></label-view></button>
    </tool-bar-item>
  </tool-bar>
</content-view>
```

```js
document.addEventListener('click', async (event) => {
  const back = event.target.closest('button.back')
  if (!back) return

  const path = new NavigationPath(back).hydrate()

  await startViewTransition(back, 'backwards', () => path.component.remove())
})
```

The `back` class is only a name your own handler looks for. The whole app, with both handlers in one file, is on [Pages and navigation](/navigation#the-smallest-example). It was checked in Chrome at 375px and in WebKit at 1100px: one push, one back, no leftover transition classes.

## Where to go next

- **Several tabs.** [Recipes: a tab bar](/recipes#a-tab-bar): a bottom bar on a phone, a sidebar on a large screen, from the same markup.
- **A list on the left and a page on the right.** [Recipes: a sidebar with pages](/recipes#a-sidebar-with-pages).
- **A sheet** that slides up from below: [the sheet-view page](/web-components/sheet-view).
- **A whole app** to read and copy: the [Weather app in the Showcase](/showcase).
- **Which element goes inside which:** [What goes where](/what-goes-where).
