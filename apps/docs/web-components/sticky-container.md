<!-- #region pre -->

# StickyContainer

###### A container view that stays pinned to the top while its screen scrolls. It gets a stuck attribute while pinned.

```ts
interface StickyContainerSignature {
  Slots: {
    default: HTMLElement[] // The default slot
  }
}

class StickyContainer extends HTMLElement<StickyContainerSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'sticky-container': StickyContainer // <sticky-container></sticky-container>
  }
}
```

<!-- #endregion pre -->

<!-- #region post -->

<!-- #endregion post -->
