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

## Settings

A settings app in the style of System Settings: a searchable list of sections on the left, pages that open one level deeper (Accessibility, then Zoom, then Hover Text), sheets with a toolbar, toggles, pickers and a custom picker menu. It is a `navigation-split-view` with a `sidebar-view`, one `<template>` per page and the same shared script as Weather. It also uses a few Tailwind utility classes, which is optional.

{% showcase settings h-150 %}

<a href="/showcase/settings/" target="_blank" rel="noopener">Open it full screen</a>

## Onboarding

A first-run flow like the one a new device shows: language, region, appearance, data and privacy, age range, terms in a sheet, location, analytics and a welcome page. It is a plain `navigation-stack` where each "Continue" or row opens the next page, with one `<template>` per page. The folder is called `welcome`, so its address is `/showcase/welcome/`.

{% showcase welcome h-150 %}

<a href="/showcase/welcome/" target="_blank" rel="noopener">Open it full screen</a>
