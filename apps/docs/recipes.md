---
title: Recipes
---

# Recipes

###### The app patterns people ask for most, each as a small skeleton you can copy, with why it works and where it is proven.

Every skeleton shows structure only. Page transitions, opening drawers and sheets always go through the client module (`startViewTransition`, `NavigationPath`); see [Pages and navigation](/navigation) and the [Navigation reference](/navigation-reference) for what your own code does and what the library does. How you create pages is up to you. The skeletons below use `<template>` elements and `data-nav-destination`, which is how the examples do it, and the script that clicks them into place is [`apps/examples/main.mts`](https://github.com/swiftwc/ui/blob/main/apps/examples/main.mts): an example to copy, not part of the package. The examples keep their templates in `<head>`.

Each recipe names the page in [`apps/v1`](https://github.com/swiftwc/ui/tree/main/apps/v1) that shows it (a playground, so it may hold older markup too) and the end-to-end story in [`apps/e2e`](https://github.com/swiftwc/ui/tree/main/apps/e2e) that checks it at 375, 800 and 1100 px in Chrome and WebKit. Whatever a story asserts is true; anything else here is read from the source.

## A stack of pages

One column that goes as deep as you like. A button pushes the next page. A pushed page has no back button unless you put one in it, as the template below does.

```html
<head>
  <template>
    <content-view>
      <scroll-view data-nav-path="details" navigation-inline-title="Details">
        <v-stack placement="leading fill">...</v-stack>
      </scroll-view>
      <tool-bar>
        <tool-bar-item slot="top-bar-leading">
          <button class="back" type="button" tabindex="0"><label-view system-image="caret-left"></label-view></button>
        </tool-bar-item>
      </tool-bar>
    </content-view>
  </template>
</head>
<body>
  <v-keyboard></v-keyboard>

  <navigation-stack>
    <scroll-view navigation-inline-title="Home">
      <v-stack placement="leading fill">
        <list-view list-style="inset-grouped">
          <button navigation-link type="button" data-nav-destination="details" tabindex="0">
            <label-view title="Open details"></label-view>
          </button>
        </list-view>
      </v-stack>
    </scroll-view>
  </navigation-stack>
</body>
```

**Why it works.** The row's `data-nav-destination` names a template whose `scroll-view` has the same `data-nav-path`. The example script clones it into the stack inside `startViewTransition`, and the `back` button removes the page the same way. Pages nest (`content-view > scroll-view + content-view …`), so back removes the last one.

**Good to know.** Pressing back while a page is still sliding in is fine: the back transition starts at once. A page pushed six levels deep becomes a sheet instead of a seventh card.

Proof: `apps/v1/vkeyboard.html` · story `v1/vkeyboard.spec.ts`.

## A sheet

A page that comes up from below: full screen on a phone, a centered card on larger screens.

```html
<template>
  <dialog is="sheet-view">
    <scroll-view data-nav-path="settings" navigation-inline-title="Settings">
      <v-stack placement="leading fill">...</v-stack>
    </scroll-view>

    <tool-bar>
      <tool-bar-item slot="confirmation-action">
        <button class="back" title-key="OK" tabindex="0"></button>
      </tool-bar-item>
    </tool-bar>
  </dialog>
</template>
```

Open it with the same `data-nav-destination` button as a page.

**Why it works.** The client copies the template into the current page and opens it. Never call `showModal()` yourself.

**Good to know.** A sheet cannot be dismissed by Escape or by tapping outside it, so give it its own close button, as above. Pages can be pushed inside a sheet.

Proof: `apps/v1/settings/index.html` · story `v1/vkeyboard.spec.ts` (the sheet tests).

## A tab bar

A bottom bar on a phone, a bar at the top on a tablet, a sidebar on a large screen. The same markup does all three.

```html
<tab-view>
  <navigation-stack id="home">
    <scroll-view navigation-inline-title="Home">...</scroll-view>
  </navigation-stack>
  <navigation-stack id="search" hidden>
    <scroll-view navigation-inline-title="Search">...</scroll-view>
  </navigation-stack>

  <sidebar-toggle>
    <tool-bar-item
      ><button type="button" tabindex="0"><label-view system-image="sidebar"></label-view></button
    ></tool-bar-item>
  </sidebar-toggle>

  <dialog is="sidebar-view">
    <scroll-view>
      <form is="form-view">
        <button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button>
        <button is="tab-item" value="search"><label-view title="Search" system-image="magnifying-glass"></label-view></button>
      </form>
    </scroll-view>
  </dialog>

  <dialog is="tab-bar">
    <form is="form-view">
      <button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button>
      <button is="tab-item" value="search"><label-view title="Search" system-image="magnifying-glass"></label-view></button>
    </form>
  </dialog>
</tab-view>
```

**Why it works.** Each tab item's `value` is the `id` of a tab container. The first container is shown and the others start `hidden`. The order matters: containers, then `sidebar-toggle`, then the sidebar dialog, then the tab bar.

**Good to know.** Switch tabs only by tapping the items or by setting `tabView.selectedTab` (parent first); never edit `hidden` yourself. More than four or five tabs: see the next recipe.

Proof: `apps/v1/books.html` · story `v1/books.spec.ts`.

## More tabs than fit

On a phone the extra tabs go behind a **More** tab, like iOS. On a larger screen they are ordinary tabs.

In `apps/v1/books.html`, a `navigation-stack#more` holds its own `scroll-view` (a list of rows with `data-tag="<nested id>"`) followed by the nested tab containers (`navigation-split-view#customers`, …), all `hidden`. The tab bar lists only `home`, `search` and `more`. The sidebar lists every real tab (`home`, `search`, `customers`, `settings`).

**Why it works.** The More tab exists only in the bottom-bar placement. When the window widens while a tab inside More is open, that inner tab simply stays selected. If the More list itself was showing, the app falls back to the first tab.

Proof: `apps/v1/books.html` · story `v1/books.spec.ts` (the More tests).

## A sidebar with pages

A list of places on the left, the chosen one beside it.

```html
<navigation-split-view>
  <dialog is="sidebar-view">
    <scroll-view navigation-inline-title="Mailboxes">
      <v-stack placement="leading fill">
        <list-view list-style="inset-grouped">
          <button navigation-link type="button" data-nav-destination="inbox" tabindex="0">
            <label-view title="Inbox"></label-view>
          </button>
        </list-view>
      </v-stack>
    </scroll-view>
  </dialog>
</navigation-split-view>
```

**Why it works.** No attributes needed. On a phone the sidebar is the first screen and every page covers it with a back button. From 43rem the sidebar is a fixed panel and the page opens beside it. From 64rem an item opened from that page appears in a third column.

**Good to know.** In a split view new pages are inserted before the sidebar, so the newest page comes first in the DOM. Picking another place in the sidebar replaces the pages.

Proof: `apps/v1/mail.html` · story `v1/mail.spec.ts`.

## One main area and a drawer sidebar

A list of cities in a drawer, one forecast on screen. This is the weather example.

```html
<navigation-split-view preferred-compact-column="detail" data-nav-initial="london">
  <detail-placeholder>
    <scroll-view
      ><v-stack><label-view title="Select a city"></label-view></v-stack
    ></scroll-view>
  </detail-placeholder>

  <dialog is="sidebar-view">
    <scroll-view navigation-inline-title="Weather">
      <v-stack placement="leading fill">
        <list-view list-style="sidebar">
          <button navigation-link type="button" data-nav-destination="london" tabindex="0">
            <label-view title="London"></label-view>
          </button>
        </list-view>
      </v-stack>
    </scroll-view>

    <tool-bar>
      <sidebar-toggle slot="top-bar-leading">
        <tool-bar-item
          ><button type="button" tabindex="0"><label-view system-image="sidebar"></label-view></button
        ></tool-bar-item>
      </sidebar-toggle>
    </tool-bar>
  </dialog>

  <sidebar-toggle>
    <tool-bar-item
      ><button type="button" tabindex="0"><label-view system-image="sidebar"></label-view></button
    ></tool-bar-item>
  </sidebar-toggle>
</navigation-split-view>
```

**Why it works.** Below 43rem the city fills the screen and the sidebar is a drawer parked off screen, opened by the toggle at the top left. From 43rem the sidebar is fixed and the city fills the rest, with no toggles. Picking a city replaces the page.

**Good to know.** The library does not close the drawer after a pick or open a first page for you; the shared script does (`data-nav-initial` and the drawer close). Do not combine `preferred-compact-column` with `column-visibility="double-column"`.

Proof: [`apps/examples/weather`](https://github.com/swiftwc/ui/tree/main/apps/examples/weather) · story `examples/weather.spec.ts`. See it running on the [showcase](/showcase).

## Your own content in the title bar

A search field in the middle of the navigation bar instead of a title.

```html
<navigation-stack>
  <scroll-view>
    <input is="search-view" slot="top-bar-principal" type="search" />
    ...
  </scroll-view>
</navigation-stack>
```

**Why it works.** Slots are the real API. Shorthand attributes such as `navigation-inline-title` write into the same slot and replace anything you put there, so leave the attribute off when you fill the slot yourself. The lint rule `swiftwc/no-slot-overwrite` reports the clash.

Proof: the lint rule's tests in `packages/eslint-plugin`.
