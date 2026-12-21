## Overview

A split view shows a list on the left and the screen the user picked beside it. On a phone the list is the first screen and each pick opens on top of it. The examples below show the three layouts.

Use `preferred-compact-column` to choose what a medium-sized screen shows, and don't combine it with `column-visibility="double-column"`: the two work against each other.

## What each width shows

A split view with a sidebar and no attributes:

| Screen width          | What you see                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| Under 43rem (a phone) | The sidebar is the first screen. Picking a row opens that page over it, with a back button.           |
| 43rem to 64rem        | The sidebar is a fixed panel on the left and the page opens beside it.                                |
| From 64rem            | Three columns: the sidebar, the page you picked, and a third column for what you open from that page. |

`preferred-compact-column="content"` turns the middle band into a drawer: the sidebar slides in from the left when the user taps the `sidebar-toggle`. `preferred-compact-column="detail"` puts the main area first and keeps the sidebar as a drawer on a phone, and fixed from 43rem. Without a sidebar, a split view is a left column and a detail area that stacks pages like a `navigation-stack`.

`detail-placeholder` fills the empty detail area on a large screen ("Nothing Selected") until a real page opens there, and hides itself on a phone and once a page is open. It is a placeholder, not the place for your content. When the window gets narrower, the deepest open page stays on screen.
