// A page full of stuff on purpose: many nested pages, sheets, and a busy toolbar on every one of them.
// It shows what the browser does when a navigation stack holds far too many elements (long transitions, slow layout).
// Every "deep" button (`.fww`) in the v1 pages pushes one. Change the numbers to make it lighter or heavier.

export interface StressOptions {
  /** Paragraphs of filler text on every page. */
  paragraphs?: number
  /** Menu entries in the toolbar's menu. */
  menuItems?: number
  /** Number the toolbar buttons and the search box carry (so each page can be told apart). */
  label?: number
}

const smiley = 'smiley'
const face = 'smiley-wink'
const iconButton = (icon: string) =>
  `<tool-bar-item><button type="button" tabindex="0"><label-view system-image="${icon}"></label-view></button></tool-bar-item>`

const toolBar = ({ menuItems = 8, label = 0 }: StressOptions) => `
  <tool-bar>
    <tool-bar-item slot="top-bar-leading"><button type="button" tabindex="0"><label-view system-image="${smiley}"></label-view></button></tool-bar-item>
    <tool-bar-item slot="top-bar-leading">
      <picker-view picker-style="menu" selection="Standard">
        <option slot="list">0%</option>
        <option slot="list">Minimum Tip</option>
        <option slot="list">Standard</option>
        <option slot="list">Generous</option>
        <option slot="list">Very Generous</option>
      </picker-view>
    </tool-bar-item>
    <tool-bar-item-group slot="top-bar-leading">
      <tool-bar-item>
        <menu-view>
          <label-view slot="label" system-image="${smiley}"></label-view>
          ${'<button type="button" tabindex="0"><label-view title="ddd"></label-view></button>'.repeat(menuItems)}
        </menu-view>
      </tool-bar-item>
      ${iconButton(face)}${iconButton(smiley)}
    </tool-bar-item-group>
    <tool-bar-item slot="bottom-bar-leading"><button type="button" tabindex="0" disabled>d${label}</button></tool-bar-item>
    <tool-bar-item-group slot="bottom-bar-leading">
      ${iconButton(face)}
      <tool-bar-item><button type="button" tabindex="0">d${label}</button></tool-bar-item>
    </tool-bar-item-group>
    <tool-bar-item slot="bottom-bar-trailing"><input is="search-view" placeholder="Search" value="ssssss${label}"></tool-bar-item>
  </tool-bar>`

const buttons = (back: boolean, more: boolean) =>
  `<button type="button" class="bw">🔙</button>` +
  (back ? `<button type="button" class="bww">🔚</button><button type="button" class="bww2">🔚 of modal</button>` : '') +
  (more ? `<button type="button" class="fww">deep</button>` : '')

// Paragraphs with one text field near the bottom, so the page is long enough to scroll and the keyboard has a field to open for.
const filler = (paragraphs: number) => `${'<p>...</p>'.repeat(paragraphs - 3)}<input type="text" />${'<p>...</p>'.repeat(3)}`

const scrollView = ({ paragraphs = 30 }: StressOptions, back: boolean, more: boolean) =>
  `<scroll-view><v-stack padding placement="leading fill">${buttons(back, more)}${filler(paragraphs)}</v-stack></scroll-view>`

// What the "deep" button opens after the pages when it asks for sheets (the `.dlg` one): a sheet, three pages' worth
// of depth inside it, and two more sheets on top. `end` = has the "end" buttons, `deep` = has another "deep" button.
const sheetChain = [
  { sheet: true, end: true, deep: false },
  { sheet: false, end: true, deep: false },
  { sheet: false, end: true, deep: false },
  { sheet: false, end: true, deep: true },
  { sheet: true, end: true, deep: true },
  { sheet: true, end: true, deep: true },
]

/** The markup of one stress chain, ready for `modifyDOMforwards`. */
export function stress(options: StressOptions = {}, { pages = 5, sheets = false } = {}): string {
  // Built from the inside out: each page or sheet wraps the one it opens, and carries its own toolbar.
  let inner = ''

  for (const { sheet, end, deep } of sheets ? sheetChain.toReversed() : []) {
    const [open, close] = sheet ? ['<dialog is="sheet-view">', '</dialog>'] : ['<content-view>', '</content-view>']
    inner = `${open}${scrollView(options, end, deep)}${inner}${toolBar(options)}${close}`
  }

  for (let page = 0; page < pages; page++) inner = `<content-view>${scrollView(options, false, false)}${inner}${toolBar(options)}</content-view>`

  return inner
}
