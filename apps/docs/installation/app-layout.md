# App HTML Layout

Every SwiftWC app starts from this minimal HTML structure:

```html{3,7} [app.html]
<!doctype html>
<!-- [!code focus] -->
<html lang="en" dir="ltr">
  <head></head>
  <body>
    <!-- [!code focus] -->
    <v-keyboard></v-keyboard>
  </body>
</html>
```

::: details `lang` and `dir` attributes are required on the HTML tag
Use them to adapt component formatting preferences and view-transitions direction.

```html{1}
<html lang="en" dir="ltr">
  <head></head>
  <body></body>
</html>
```

:::

::: details `<v-keyboard>` tag is required inside the BODY tag
It is used to handle the virtual keyboard on touch devices.

```html{1,3}
<body>
  <v-keyboard system-font="Inter"></v-keyboard>
</body>
```

:::

## Pick how your app is laid out

After `<v-keyboard>`, the body holds one root container. There are three, and you pick the one that fits your app.

### One column of screens: `navigation-stack`

A main screen, with other screens opening on top of it. Good for a simple app or a flow like onboarding.

```html
<body>
  <v-keyboard></v-keyboard>

  <navigation-stack>
    <scroll-view navigation-inline-title="Home">
      <v-stack padding>Hello</v-stack>
    </scroll-view>
  </navigation-stack>
</body>
```

### A list and the screen it opens: `navigation-split-view`

A list on the left and what you pick beside it. On a phone the list is the first screen.

```html
<body>
  <v-keyboard></v-keyboard>

  <navigation-split-view>
    <dialog is="sidebar-view">
      <scroll-view navigation-inline-title="Mailboxes">
        <v-stack padding placement="leading fill">
          <list-view list-style="inset-grouped">
            <button type="button" tabindex="0" navigation-link>
              <label-view title="Inbox"></label-view>
            </button>
          </list-view>
        </v-stack>
      </scroll-view>
    </dialog>
  </navigation-split-view>
</body>
```

### Several areas with a tab bar: `tab-view`

Each tab is a `navigation-stack` or a `navigation-split-view`. The tab bar sits at the bottom on a phone and moves to the top or the side on larger screens. The first tab is shown and the others start `hidden`.

```html
<body>
  <v-keyboard></v-keyboard>

  <tab-view>
    <navigation-stack id="home">
      <scroll-view navigation-inline-title="Home"></scroll-view>
    </navigation-stack>
    <navigation-stack id="search" hidden>
      <scroll-view navigation-inline-title="Search"></scroll-view>
    </navigation-stack>

    <dialog is="tab-bar">
      <form is="form-view">
        <button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button>
        <button is="tab-item" value="search"><label-view title="Search" system-image="magnifying-glass"></label-view></button>
      </form>
    </dialog>
  </tab-view>
</body>
```

Each of these has its own page with every option: [navigation-stack](/web-components/navigation-stack), [navigation-split-view](/web-components/navigation-split-view) and [tab-view](/web-components/tab-view). [Recipes](/recipes) shows the full versions with a sidebar, a More tab and a drawer.

<!--
## Unlocking system fonts and icons

SwiftWC works out-of-the-box with some font libraries and icons.

## For PWA or installable web apps -->
