<!-- #region pre -->

# ListView

###### A container view that arranges rows of data in a single column, optionally letting the user select one or more of them.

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
/** One of the ReadableLength values. [See all values](/installation/html-data.json) */
type ReadableLength =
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
interface ListViewSignature {
  Attributes: {
    'list-style'?: ListStyle
    'navigation-link-indicator-visibility'?: 'hidden' // Hides accessories like right-arrow-chevron on NavigationLink buttons inside
    'preferred-root-disclosure-style'?: 'sidebar'
  }

  Slots: {
    default: HTMLElement[] // The default slot
  }

  CSSProperties: {
    '--list-row-gap'?: length // The gap between rows
    '--list--media-inner-padding-inline-start'?: length // The inline paddint start for each row
    '--list-background-color'?: color // Background behind the whole list when no `list-style` is set.
    '--list-item-color'?: color // Text colour of the rows when no `list-style` is set.
    '--list-item-background-color'?: color // Background of each row when no `list-style` is set.
    '--insetlist-background-color'?: color // Background behind the whole list with `list-style="inset"`.
    '--insetlist-item-color'?: color // Text colour of the rows with `list-style="inset"`.
    '--insetlist-item-background-color'?: color // Background of each row with `list-style="inset"`.
    '--insetgroupedlist-background-color'?: color // Background behind the whole list with `list-style="inset-grouped"`.
    '--insetgroupedlist-item-color'?: color // Text colour of the rows with `list-style="inset-grouped"`.
    '--insetgroupedlist-item-background-color'?: color // Background of each row with `list-style="inset-grouped"`.
    '--sidebarlist-background-color'?: color // Background behind the whole list with `list-style="sidebar"`.
    '--sidebarlist-item-color'?: color // Text colour of the rows with `list-style="sidebar"`.
    '--sidebarlist-item-background-color'?: color // Background of each row with `list-style="sidebar"`.
    '--list-highlighteditem-color'?: color // Text colour of the row that is selected or pressed when no `list-style` is set.
    '--list-highlighteditem-background-color'?: color // Background of the row that is selected or pressed when no `list-style` is set.
    '--list-openitem-color'?: color // Text colour of the rows inside an open group when no `list-style` is set.
    '--list-openitem-background-color'?: color // Background of the rows inside an open group when no `list-style` is set.
    '--list-opensummary-color'?: color // Text colour of the heading of an open group when no `list-style` is set.
    '--list-opensummary-background-color'?: color // Background of the heading of an open group when no `list-style` is set.
    '--insetlist-highlighteditem-color'?: color // Text colour of the row that is selected or pressed with `list-style="inset"`.
    '--insetlist-highlighteditem-background-color'?: color // Background of the row that is selected or pressed with `list-style="inset"`.
    '--insetlist-openitem-color'?: color // Text colour of the rows inside an open group with `list-style="inset"`.
    '--insetlist-openitem-background-color'?: color // Background of the rows inside an open group with `list-style="inset"`.
    '--insetlist-opensummary-color'?: color // Text colour of the heading of an open group with `list-style="inset"`.
    '--insetlist-opensummary-background-color'?: color // Background of the heading of an open group with `list-style="inset"`.
    '--insetgroupedlist-highlighteditem-color'?: color // Text colour of the row that is selected or pressed with `list-style="inset-grouped"`.
    '--insetgroupedlist-highlighteditem-background-color'?: color // Background of the row that is selected or pressed with `list-style="inset-grouped"`.
    '--insetgroupedlist-openitem-color'?: color // Text colour of the rows inside an open group with `list-style="inset-grouped"`.
    '--insetgroupedlist-openitem-background-color'?: color // Background of the rows inside an open group with `list-style="inset-grouped"`.
    '--insetgroupedlist-opensummary-color'?: color // Text colour of the heading of an open group with `list-style="inset-grouped"`.
    '--insetgroupedlist-opensummary-background-color'?: color // Background of the heading of an open group with `list-style="inset-grouped"`.
    '--sidebarlist-highlighteditem-color'?: color // Text colour of the row that is selected or pressed with `list-style="sidebar"`.
    '--sidebarlist-highlighteditem-background-color'?: color // Background of the row that is selected or pressed with `list-style="sidebar"`.
    '--sidebarlist-openitem-color'?: color // Text colour of the rows inside an open group with `list-style="sidebar"`.
    '--sidebarlist-openitem-background-color'?: color // Background of the rows inside an open group with `list-style="sidebar"`.
    '--sidebarlist-opensummary-color'?: color // Text colour of the heading of an open group with `list-style="sidebar"`.
    '--sidebarlist-opensummary-background-color'?: color // Background of the heading of an open group with `list-style="sidebar"`.
    '--insetlist-padding-inline'?: length // Space at the left and right inside the list with `list-style="inset"`.
    '--insetlist-padding-block'?: length // Space at the top and bottom inside the list with `list-style="inset"`.
    '--insetgroupedlist-padding-inline'?: length // Space at the left and right inside the list with `list-style="inset-grouped"`.
    '--insetgroupedlist-padding-block'?: length // Space at the top and bottom inside the list with `list-style="inset-grouped"`.
    '--sidebarlist-padding-inline'?: length // Space at the left and right inside the list with `list-style="sidebar"`.
    '--sidebarlist-padding-block'?: length // Space at the top and bottom inside the list with `list-style="sidebar"`.
    '--list-item-padding-inline-start'?: length // Space inside each row, on the inline start side.
    '--list-item-padding-inline-end'?: length // Space inside each row, on the inline end side.
    '--list-item-padding-block-start'?: length // Space inside each row, on the block start side.
    '--list-item-padding-block-end'?: length // Space inside each row, on the block end side.
    '--primary'?: color // The accent colour (set on `:root`). Group headings and other accent text in lists follow it.
  }
}

class ListView extends HTMLElement<ListViewSignature> {}

declare global {
  interface HTMLElementTagNameMap {
    'list-view': ListView // <list-view></list-view>
  }
}
```

<!-- #endregion pre -->

<!-- #region post -->

## Topics

**A list of rows. Add `navigation-link` to a row for the arrow on the right.**

```html
<navigation-stack>
  <scroll-view navigation-inline-title="Settings">
    <v-stack padding placement="leading fill">
      <list-view list-style="inset-grouped">
        <button type="button" tabindex="0" navigation-link>
          <label-view title="General"></label-view>
        </button>
        <button type="button" tabindex="0" navigation-link>
          <label-view title="Privacy"></label-view>
        </button>
      </list-view>
    </v-stack>
  </scroll-view>
</navigation-stack>
```

**A list without the grey grouped background.**

```html
<navigation-stack>
  <scroll-view navigation-inline-title="Settings">
    <v-stack padding placement="leading fill">
      <list-view list-style="inset">
        <button type="button" tabindex="0">
          <label-view title="One"></label-view>
        </button>
      </list-view>
    </v-stack>
  </scroll-view>
</navigation-stack>
```

**Rows grouped into sections with a heading each.**

```html
<navigation-stack>
  <scroll-view navigation-inline-title="Settings">
    <v-stack padding placement="leading fill">
      <list-view list-style="inset-grouped">
        <section-view header="Account">
          <button type="button" tabindex="0" navigation-link>
            <label-view title="Profile"></label-view>
          </button>
        </section-view>
        <section-view header="Help">
          <button type="button" tabindex="0" navigation-link>
            <label-view title="Support"></label-view>
          </button>
        </section-view>
      </list-view>
    </v-stack>
  </scroll-view>
</navigation-stack>
```

<!-- #endregion post -->
