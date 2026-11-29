<!-- #region pre -->

# NavigationLargeTitle

###### A view that renders a large title. Use it with the scroll view's navigation-inline-title attribute, which takes over once this one scrolls off screen.

```ts
interface NavigationLargeTitleSignature {
  Attributes: {
    padding?: boolean
    'navigation-bar-auto-hide'?: boolean
  }

  Slots: {
    default: HTMLElement[] // The default slot
  }
}

class NavigationLargeTitle extends HTMLElement<NavigationLargeTitleSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'navigation-large-title': NavigationLargeTitle // <navigation-large-title></navigation-large-title>
  }
}
```

<!-- #endregion pre -->

<!-- #region post -->

<!-- #endregion post -->
