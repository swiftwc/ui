<!-- #region pre -->

# LabeledContent

###### A container view that pairs a label with a value.

```ts twoslash
// @noErrors
/** One of the Font values. [See all values](/installation/html-data.json) */
type Font =
  | 'footnote'
  | 'caption2'
  | 'caption'
  | 'callout'
  | 'body'
  | 'subheadline'
  | 'headline'
  | 'title3'
  | 'title2'
  | 'title'
  | 'large-title'
  | 'extra-large-title'
  | 'extra-large-title2'
/** One of the Spacing values. [See all values](/installation/html-data.json) */
type Spacing =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | '13'
  | '14'
  | '15'
  | '16'
  | '17'
  | '18'
  | '19'
  | '20'
  | '21'
  | '22'
  | '23'
  | '24'
  | '25'
  | '26'
  | '27'
  | '28'
  | '29'
  | '30'
  | '31'
  | '32'
  | '33'
  | '34'
  | '35'
  | '36'
  | '37'
  | '38'
  | '39'
  | '40'
  | '41'
  | '42'
  | '43'
  | '44'
  | '45'
  | '46'
  | '47'
  | '48'
  | '49'
  | '50'
/** One of the Tint values. [See all values](/installation/html-data.json) */
type Tint = 'gray' | 'blue' | 'red' | 'green' | 'orange' | 'purple'
/** One of the Foreground values. [See all values](/installation/html-data.json) */
type Foreground =
  | 'black'
  | 'white'
  | 'primary'
  | 'secondary'
  | 'blue'
  | 'red'
  | 'green'
  | 'orange'
  | 'purple'
  | 'blue.secondary'
  | 'red.secondary'
  | 'green.secondary'
  | 'orange.secondary'
  | 'purple.secondary'
  | 'blue.tertiary'
  | 'red.tertiary'
  | 'green.tertiary'
  | 'orange.tertiary'
  | 'purple.tertiary'
  | 'blue.quaternary'
  | 'red.quaternary'
  | 'green.quaternary'
  | 'orange.quaternary'
  | 'purple.quaternary'
  | 'blue.quinary'
  | 'red.quinary'
  | 'green.quinary'
  | 'orange.quinary'
  | 'purple.quinary'
/** One of the InlineAlignment values. [See all values](/installation/html-data.json) */
type InlineAlignment = 'leading' | 'leading-fill' | 'center' | 'trailing' | 'fill' | 'space-between'
/** One of the BlockAlignment values. [See all values](/installation/html-data.json) */
type BlockAlignment = 'leading' | 'leading-fill' | 'center' | 'trailing' | 'fill' | 'space-between'
/** One of the InlinePlacement values. [See all values](/installation/html-data.json) */
type InlinePlacement = 'fill' | 'leading fill' | 'fill leading' | 'fill space-between'
/** One of the BlockPlacement values. [See all values](/installation/html-data.json) */
type BlockPlacement = 'fill' | 'leading fill' | 'fill leading' | 'space-between fill'
/** One of the PickerStyle values. [See all values](/installation/html-data.json) */
type PickerStyle = 'menu' | 'inline' | 'navigation-link' | 'sheet' | 'radio-group' | 'palette' | 'tabs' | 'automatic'
/** One of the LabelStyle values. [See all values](/installation/html-data.json) */
type LabelStyle = 'icon-only' | 'title-only' | 'title-and-icon'
/** One of the ListStyle values. [See all values](/installation/html-data.json) */
type ListStyle = 'inset' | 'inset-grouped' | 'sidebar'
/** One of the FormStyle values. [See all values](/installation/html-data.json) */
type FormStyle = 'inset' | 'inset-grouped' | 'sidebar'
/** One of the TableStyle values. [See all values](/installation/html-data.json) */
type TableStyle = 'inset'
/** One of the ControlSize values. [See all values](/installation/html-data.json) */
type ControlSize = 'mini' | 'regular' | 'small' | 'large'
/** One of the Template values. [See all values](/installation/html-data.json) */
type Template =
  | 'spacer'
  | 'repeat(1,spacer)'
  | 'repeat(2,spacer)'
  | 'repeat(3,spacer)'
  | 'repeat(4,spacer)'
  | 'repeat(5,spacer)'
  | 'repeat(6,spacer)'
  | 'repeat(7,spacer)'
  | 'repeat(8,spacer)'
  | 'repeat(9,spacer)'
  | 'repeat(10,spacer)'
  | 'spacer auto'
  | 'repeat(1,spacer) auto'
  | 'repeat(2,spacer) auto'
  | 'repeat(3,spacer) auto'
  | 'repeat(4,spacer) auto'
  | 'repeat(5,spacer) auto'
  | 'repeat(6,spacer) auto'
  | 'repeat(7,spacer) auto'
  | 'repeat(8,spacer) auto'
  | 'repeat(9,spacer) auto'
  | 'repeat(10,spacer) auto'
  | 'auto spacer'
  | 'repeat(1,auto) spacer'
  | 'repeat(2,auto) spacer'
  | 'repeat(3,auto) spacer'
  | 'repeat(4,auto) spacer'
  | 'repeat(5,auto) spacer'
  | 'repeat(6,auto) spacer'
  | 'repeat(7,auto) spacer'
  | 'repeat(8,auto) spacer'
  | 'repeat(9,auto) spacer'
  | 'repeat(10,auto) spacer'
  | 'auto auto spacer'
  | 'auto auto auto spacer'
  | 'auto auto auto auto spacer'
  | 'auto spacer auto'
  | 'repeat(1,auto) spacer repeat(1,auto)'
  | 'repeat(1,auto) spacer repeat(2,auto)'
  | 'repeat(1,auto) spacer repeat(3,auto)'
  | 'repeat(1,auto) spacer repeat(4,auto)'
  | 'repeat(1,auto) spacer repeat(5,auto)'
  | 'repeat(2,auto) spacer repeat(1,auto)'
  | 'repeat(3,auto) spacer repeat(1,auto)'
  | 'repeat(4,auto) spacer repeat(1,auto)'
  | 'repeat(5,auto) spacer repeat(1,auto)'
  | 'repeat(2,auto) spacer repeat(2,auto)'
  | 'auto spacer auto auto'
/** One of the FrameInlineLength values. [See all values](/installation/html-data.json) */
type FrameInlineLength =
  | 'infinity'
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | '13'
  | '14'
  | '15'
  | '16'
  | '17'
  | '18'
  | '19'
  | '20'
  | '21'
  | '22'
  | '23'
  | '24'
  | '25'
  | '26'
  | '27'
  | '28'
  | '29'
  | '30'
  | '31'
  | '32'
  | '33'
  | '34'
  | '35'
  | '36'
  | '37'
  | '38'
  | '39'
  | '40'
  | '41'
  | '42'
  | '43'
  | '44'
  | '45'
  | '46'
  | '47'
  | '48'
  | '49'
  | '50'
  | '51'
  | '52'
  | '53'
  | '54'
  | '55'
  | '56'
  | '57'
  | '58'
  | '59'
  | '60'
  | '61'
  | '62'
  | '63'
  | '64'
  | '65'
  | '66'
  | '67'
  | '68'
  | '69'
  | '70'
  | '71'
  | '72'
  | '73'
  | '74'
  | '75'
  | '76'
  | '77'
  | '78'
  | '79'
  | '80'
  | '81'
  | '82'
  | '83'
  | '84'
  | '85'
  | '86'
  | '87'
  | '88'
  | '89'
  | '90'
  | '91'
  | '92'
  | '93'
  | '94'
  | '95'
  | '96'
  | '97'
  | '98'
  | '99'
  | '100'
  | '0cqi'
  | '1cqi'
  | '2cqi'
  | '3cqi'
  | '4cqi'
  | '5cqi'
  | '6cqi'
  | '7cqi'
  | '8cqi'
  | '9cqi'
  | '10cqi'
  | '11cqi'
  | '12cqi'
  | '13cqi'
  | '14cqi'
  | '15cqi'
  | '16cqi'
  | '17cqi'
  | '18cqi'
  | '19cqi'
  | '20cqi'
  | '21cqi'
  | '22cqi'
  | '23cqi'
  | '24cqi'
  | '25cqi'
  | '26cqi'
  | '27cqi'
  | '28cqi'
  | '29cqi'
  | '30cqi'
  | '31cqi'
  | '32cqi'
  | '33cqi'
  | '34cqi'
  | '35cqi'
  | '36cqi'
  | '37cqi'
  | '38cqi'
  | '39cqi'
  | '40cqi'
  | '41cqi'
  | '42cqi'
  | '43cqi'
  | '44cqi'
  | '45cqi'
  | '46cqi'
  | '47cqi'
  | '48cqi'
  | '49cqi'
  | '50cqi'
  | '51cqi'
  | '52cqi'
  | '53cqi'
  | '54cqi'
  | '55cqi'
  | '56cqi'
  | '57cqi'
  | '58cqi'
  | '59cqi'
  | '60cqi'
  | '61cqi'
  | '62cqi'
  | '63cqi'
  | '64cqi'
  | '65cqi'
  | '66cqi'
  | '67cqi'
  | '68cqi'
  | '69cqi'
  | '70cqi'
  | '71cqi'
  | '72cqi'
  | '73cqi'
  | '74cqi'
  | '75cqi'
  | '76cqi'
  | '77cqi'
  | '78cqi'
  | '79cqi'
  | '80cqi'
  | '81cqi'
  | '82cqi'
  | '83cqi'
  | '84cqi'
  | '85cqi'
  | '86cqi'
  | '87cqi'
  | '88cqi'
  | '89cqi'
  | '90cqi'
  | '91cqi'
  | '92cqi'
  | '93cqi'
  | '94cqi'
  | '95cqi'
  | '96cqi'
  | '97cqi'
  | '98cqi'
  | '99cqi'
  | '100cqi'
/** One of the BackgroundStyle values. [See all values](/installation/html-data.json) */
type BackgroundStyle = 'initial'
// ---cut---
interface LabeledContentSignature {
  Attributes: {
    value?: string
    label?: string
    header?: string
    footer?: string
    'labeled-content-style'?: 'vertical' | 'horizontal' // Use this to force a specific style.
    format?: '<format-type>:<locale?>:<format-options?>' // Use this to format the text inside the value attribute. For example `format="currency::currency=USD" value="1234.5"` produces a value of `$1,234.50`.
  }

  Slots: {
    default: HTMLElement[] // The default slot
    label: HTMLElement[] // Use the `slot="label"` attribute to place childen in the label block.
    header: HTMLElement[]
    footer: HTMLElement[]
  }

  Parts: {
    'labeled-content-container': never
    'labeled-content-stack': never
    'labeled-content-label-stack': never
    'labeled-content-value-stack': never
  }
}

class LabeledContent extends HTMLElement<LabeledContentSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'labeled-content': LabeledContent // <labeled-content></labeled-content>
  }
}
```

<!-- #endregion pre -->

## Overview

You can assemble labeled content with by providing a `value` attribute and a `label` attribute.

::::: info &nbsp;

{% example labeled-content/demo-full h-30 %}

:::: details View code {open .mt-0! .rounded-t-none!}

::: code-group

```html [HTML]
<labeled-content label="Age" value="6" format="unit::unit=year&unitDisplay=long"></labeled-content>
```

<<< @/public/examples/labeled-content/demo-full.html{18 html:line-numbers}

:::

::::
:::::

<!-- #region post -->

## Topics

**Creates a standard labeled element, with a view that conveys the value of the element and a label:**

```html
<labeled-content label="Label" value="Content"></labeled-content>
```

**Creates a labeled element from a formatted value:**

```html
<labeled-content label="Height" value="6" format="unit::unit=foot"></labeled-content>
```

**Creates a labeled element that displays a custom label and a custom subtitle to the label:**

```html
<labeled-content value="Content">
  <label-view slot="label" title="Custom Value"></label-view>
  <label-view slot="label" title="Custom Subtitle Value"></label-view>
</labeled-content>
```

<!-- #endregion post -->
