---
sidebar: false
---

# Showcase

###### Whole example apps, built only from SwiftWC components.

Each app below is a folder in [`apps/examples`](https://github.com/swiftwc/ui/tree/main/apps/examples): an `index.html`, one small script and a web manifest. Copy a folder to start your own app. The apps here run on the published `canary` build of the library.

## Weather

A list of cities and one forecast. On a phone the forecast fills the screen and the city list is a drawer you open from the top-left button. On larger screens the list stays on the left. It is a `navigation-split-view` with `preferred-compact-column="detail"`, a `sidebar-view` of `navigation-link` rows, and one `<template>` per city that the script pushes in.

{% showcase weather h-150 %}

<a href="/showcase/weather/" target="_blank" rel="noopener">Open it full screen</a>
