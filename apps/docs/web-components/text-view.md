<!-- #region pre -->

# TextView

###### A view that displays read-only text. Add prose for long-form content like articles, with spaced paragraphs and headings.

```ts
interface TextViewSignature {
  Slots: {
    default: HTMLElement[] // The default slot
  }
}

class TextView extends HTMLElement<TextViewSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'text-view': TextView // <text-view></text-view>
  }
}
```

<!-- #endregion pre -->

<!-- #region post -->

<!-- #endregion post -->
