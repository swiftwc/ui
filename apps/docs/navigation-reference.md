---
title: Navigation reference
---

# Navigation reference

###### The exact contract between your app and the library when a page opens or closes, and the functions that carry it out.

Start with [Pages and navigation](/navigation) if you want to see it working first. This page is the precise version.

## The contract

1. **You make the page.** A page is a `<content-view>` holding a `<scroll-view>` (a `dialog is="sheet-view"` for a sheet). How its HTML gets there is up to you.
2. **The library says where it goes.** `NavigationPath` finds the page the user acted in, and `queryInsertPosition` says on which side of it a new page is inserted (a split view inserts before the sidebar, a stack after the current page).
3. **You wrap the change in `startViewTransition`.** Pass the element that was acted on, the direction (`'forwards'` or `'backwards'`) and a function that makes the change. The library runs your function, then animates the old and new pages.
4. **Going back removes the page.** Call `startViewTransition(..., 'backwards', ...)` and remove the page inside it.
5. **A pushed page has no back button of its own.** If you want one, put it in the page: a `<tool-bar>` with a `<tool-bar-item slot="top-bar-leading">` holding `<button class="back" tabindex="0">`. The `back` class is only a name your own click handler looks for.

Never add or remove the transition classes yourself and never write your own animation code around a page change: the library's transitions are plain CSS transitions it starts itself, and your own code would fight them.

## The pieces

| Piece                                            | What it gives you                                                                                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `new NavigationPath(element).hydrate()`          | The page the element is in. `path.component` is its host (a `content-view` or the root container), `path.page` its `scroll-view`. |
| `queryInsertPosition(path.component)`            | `'afterend'` or `'beforebegin'`: pass it to `insertAdjacentElement` or `insertAdjacentHTML` on `path.page`.                       |
| `startViewTransition(target, direction, update)` | Runs `update`, then the transition. `direction` is `'forwards'`, `'backwards'` or `'reload'`.                                     |
| `lifecycleObserver`                              | Fires `pageshow` and `pagehide` as pages come and go, if you want to react (for example to highlight the open row).               |

All four are exported by `@swiftwc/ui/client`.

## When you need `startViewTransition`

Use it for every change the **user triggers after the first screen is up**: a push, a back, a sheet, switching the open page. Do not use it for the first screen itself: render or insert the initial page directly, so nothing animates when the app starts.

## In a split view with a drawer sidebar

The same calls work when the row that was clicked sits in a `navigation-split-view`'s sidebar: `new NavigationPath(button).hydrate()` and `queryInsertPosition(path.component)` give the right place. Three things to know:

- **Replace the open page (yours to do).** Inserting a second page stacks it. Remove the sibling page first (the page before the sidebar when `queryInsertPosition` returns `'beforebegin'`, otherwise the one after).
- **Close the drawer (automatic if you write the list as a form).** On a phone the sidebar is a modal `dialog`. Write the sidebar list as a `<form is="form-view">` with plain rows, as the sidebars in `apps/v1` do, and leave `type="button"` off the rows: a form inside a sidebar is set to `method="dialog"`, so tapping a row closes the drawer, and the fixed sidebar on a larger screen is untouched. Do not put a `list-view` inside that form.
- **Open the first page at load (yours to do).** Insert it the same way without `startViewTransition`, so nothing animates on start.

```ts
function showCity(origin: HTMLElement, html: string) {
  const path = new NavigationPath(origin).hydrate()
  const position = queryInsertPosition(path.component)
  const sibling = 'beforebegin' === position ? 'previousElementSibling' : 'nextElementSibling'

  if (['CONTENT-VIEW', 'DIALOG'].includes(path.page?.[sibling]?.tagName ?? '')) path.page?.[sibling]?.remove()

  path.page?.insertAdjacentHTML(position, html)
}

// on a click: await startViewTransition(button, 'forwards', async () => showCity(button, pageHtml))
// at load:    showCity(document.querySelector('navigation-split-view > [is=sidebar-view]'), firstPageHtml)
```

`NavigationPath` takes an `HTMLElement`, not an `Element`. Checked: an app built from these docs this way (pages generated from a data array, Vite, canary build) showed the drawer below 43rem, a fixed sidebar from 800px, and replaced the page on every pick, in Chrome at 375, 800 and 1100px.

## See also

- [Pages and navigation](/navigation) for the plain-JavaScript example and the other ways to make pages.
- [Recipes](/recipes) for the markup of common screens.
- [What goes where](/what-goes-where) for which element belongs inside which.
