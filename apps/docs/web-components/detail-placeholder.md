<!-- #region pre -->

# DetailPlaceholder

###### A view that fills the detail screen of a navigation split view until the user picks something.

```ts
interface DetailPlaceholderSignature {
  Slots: {
    default: HTMLElement[] // The default slot
  }
}

class DetailPlaceholder extends HTMLElement<DetailPlaceholderSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'detail-placeholder': DetailPlaceholder // <detail-placeholder></detail-placeholder>
  }
}
```

<!-- #endregion pre -->

<!-- #region post -->

<!-- #endregion post -->
