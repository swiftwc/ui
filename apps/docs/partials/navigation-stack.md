## Overview

A navigation stack is one column of screens that can go as deep as you like. Each page you open is a `content-view` placed inside the one before it, so the pages nest instead of sitting side by side. The library does not open pages for you; see [Pages and navigation](/navigation) for how your code does it.

A `dialog is="sheet-view"` can be opened in a stack too. Instead of sliding in from the side, it rises from the bottom: it stays centered on a large screen and fills the screen on a phone. Pages can open inside a sheet, and a sheet can open another sheet.

Stacking order comes from where each page sits in the document, so you do not need `z-index` for pages, sheets or drawers. Inside a page, style your own content however you like.
