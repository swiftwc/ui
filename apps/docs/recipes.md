---
title: Recipes
---

# Recipes

###### Screens made of several components working together: tabs, a sidebar with pages, a drawer. Single components have their own examples on their pages.

Page transitions, opening drawers and sheets always go through the client module; see [Pages and navigation](/navigation) for what your own code does and what the library does. Looking for one component? Open its page under [Web Components](/web-components/): every page has examples that show where it goes. A stack of pages is in [Build your first app](/tutorial), a sheet on the [sheet-view](/web-components/sheet-view) page, and your own content in the title bar (a search field) on the [scroll-view](/web-components/scroll-view) page.

Each recipe names the page in [`apps/v1`](https://github.com/swiftwc/ui/tree/main/apps/v1) that shows it (a playground, so it may hold older markup too) and the end-to-end story in [`apps/e2e`](https://github.com/swiftwc/ui/tree/main/apps/e2e) that checks it at 375, 800 and 1100 px in Chrome and WebKit. Whatever a story asserts is true; anything else here is read from the source.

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

A list of places on the left, the chosen one beside it. The markup is on the [navigation-split-view](/web-components/navigation-split-view) and [sidebar-view](/web-components/sidebar-view) pages: a split view holding a `dialog is="sidebar-view"` with a list of `navigation-link` rows, each with a `data-nav-destination`.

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
        <form is="form-view">
          <button navigation-link data-nav-destination="london" tabindex="0">
            <label-view title="London"></label-view>
          </button>
        </form>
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

**Good to know.** The city list is a `<form is="form-view">` with plain rows (no `list-view`, and no `type="button"`), the way the sidebars in `apps/v1` are written. A form in a sidebar closes the drawer when a row is tapped, and does nothing to the fixed sidebar on a larger screen; it is also styled as a sidebar list there. Never put a `list-view` inside a `form-view`, or the other way round. The library does not open a first page for you; the shared script does (`data-nav-initial`). Do not combine `preferred-compact-column` with `column-visibility="double-column"`.

Proof: [`apps/examples/weather`](https://github.com/swiftwc/ui/tree/main/apps/examples/weather) · story `examples/weather.spec.ts`. See it running on the [showcase](/showcase).
