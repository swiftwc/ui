---
name: swiftwc
description: Builds and fixes web apps made with SwiftWC (`@swiftwc/ui`), the SwiftUI-inspired web components library with navigation-stack, navigation-split-view, tab-view, sheet-view, scroll-view and list-view. Use when a project loads `@swiftwc/ui`, when HTML uses elements like `navigation-stack`, `tab-view`, `v-stack` or `label-view`, or when asked to build an iOS-style web app, a sidebar and detail layout, a tab bar or a sheet with SwiftWC.
---

# SwiftWC

SwiftWC is a whole app framework in plain HTML and Sass, not a pick-and-mix kit. It owns the app shell, navigation, transitions and dialogs. Names and attributes mirror SwiftUI.

## Read first

- Every attribute and value: https://swiftwc.dev/attributes
- Which element goes inside which: https://swiftwc.dev/what-goes-where
- Copyable patterns (stack, sheet, tab bar, sidebar, drawer): https://swiftwc.dev/recipes
- Whole working apps, with their code: https://swiftwc.dev/llms-full.txt (the Showcase section)
- Check your markup with `@swiftwc/eslint-plugin`; it reports wrong parents, wrong attribute values and slot clashes.

Copy the nearest recipe or example before inventing markup. Do not guess slot structure or attribute combinations.

## App skeleton

```html
<body>
  <v-keyboard></v-keyboard>
  <navigation-stack> ... </navigation-stack>
</body>
```

`<v-keyboard>` comes first, then exactly one root container: `tab-view`, `navigation-split-view` or `navigation-stack`. Load the client module (`@swiftwc/ui/client`) and the CSS (`@swiftwc/ui/css`). Load Phosphor icons and the Inter font too; the library does not bundle them.

## Rules

Rules 1 to 3, 5, 6 and 7 protect the **shell**: containers, navigation, tabs, sheets, drawers and their stacking. Inside a page (`scroll-view`, `v-stack`, lists, forms, your own markup and CSS) you can do whatever you like.

1. **Navigation and dialogs go through the client only.** Use the `navigation-link` + `data-nav-destination` flow, `startViewTransition`, `NavigationPath`, `alert` and `confirmationDialog`. Never add or remove the transition classes (`fwn`, `bwd`, ...), never write your own `transitionend` code around navigation, never call `showModal()` on a `sheet-view` or `sidebar-view`.

   Incorrect: `sheet.showModal()`, `el.classList.add('fwn')`
   Correct: a button with `data-nav-destination="settings"` and a `<template>` holding the sheet.

2. **Put every `<template>` in `<head>`.** Pages and sheets are cloned from templates; `<body>` holds only `<v-keyboard>` and the root container.

3. **Switch tabs through the tab items or `tabView.selectedTab`.** Never set `hidden` on a tab container yourself. `selectedTab` is parent first (`[more, customers]`); the wrong order throws.

4. **Slots are the real API; shorthand attributes overwrite them.** `<scroll-view navigation-inline-title="x">` replaces anything you put in `slot="top-bar-principal"`. For custom content use the slot and leave the attribute off.

5. **A sheet cannot be dismissed by Escape or by tapping outside.** Give it a close button in its `tool-bar` (`slot="confirmation-action"` or `cancellation-action`).

6. **No `z-index` games in the shell.** Stacking of pages, sheets and drawers comes from DOM position. Do not add `z-index` to the containers or to change how pages stack. Styling your own content is fine.

7. **Do not combine `preferred-compact-column` with `column-visibility="double-column"` on one split view.** Pick one. For one main area plus a drawer sidebar on phones use `preferred-compact-column="detail"`.

8. **Use a value from the list.** Every value set is closed: an unknown `list-style`, `picker-style` or `control-size` silently does nothing. The lint rule `swiftwc/valid-attribute-values` reports it.

9. **Buttons are `<button is="...">`.** Without `is` a button is plain and unstyled. `tint` is for buttons only; rows in a list use `list-item-tint`.

## When a layout looks wrong

Layout changes at `43rem` (two columns) and `64rem` (three columns). Check the page at a phone width, about 800px and about 1100px, and read computed styles instead of guessing from a screenshot.
