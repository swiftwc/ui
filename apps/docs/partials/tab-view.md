## Overview

A tab view shows one screen at a time and lets the user switch between them with a tab bar. The bar changes shape with the device, so the same markup works on a phone, a tablet and a desktop.

| Device                      | Where the tab bar goes             |
| --------------------------- | ---------------------------------- |
| Phone, upright              | A bar at the bottom (`bottom-bar`) |
| Phone, sideways             | A floating bar (`ornament`)        |
| Tablet, upright             | A bar at the top (`top-bar`)       |
| Tablet, sideways or desktop | A sidebar (`sidebar`)              |

Add `tab-view-style="tab-bar-only"` if you never want the sidebar.

What goes inside, in this order: the tab screens (`navigation-stack` or `navigation-split-view`), then a `sidebar-toggle`, then `<dialog is="sidebar-view">`, then `<dialog is="tab-bar">`. Nothing else is supported inside a tab view. Give every tab screen an `id`, and give each `button is="tab-item"` a `value` with that id, in the sidebar and in the tab bar. The first screen is shown and the others start `hidden`.

To switch tabs from your code, set `tabView.selectedTab` to an array of screens with the outer one first, for example `[more, settings]`. A wrong order throws. Never add or remove `hidden` yourself: the tab view changes it in the right order and does the other work around a switch (the events below, the highlighted tab item). For more than four or five tabs, see [More tabs than fit](/recipes#more-tabs-than-fit).
