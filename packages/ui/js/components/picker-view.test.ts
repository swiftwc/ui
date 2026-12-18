import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Snapshot } from '../client/index.ts'
import type { PickerView } from './picker-view.ts'
// import '../client/index.ts'

// A small category tree: one top-level entry with two levels below it (the sheet shows the first level, the rest opens on tap).
const dict = [
  {
    value: 'goods',
    children: [
      {
        value: 'goods~garden',
        children: [
          { value: 'goods~garden~tools', children: [] },
          { value: 'goods~garden~seeds', children: [] },
        ],
      },
      {
        value: 'goods~kitchen',
        children: [
          { value: 'goods~kitchen~cookware', children: [] },
          { value: 'goods~kitchen~cutlery', children: [] },
        ],
      },
    ],
  },
]

beforeEach(() => document.body.replaceChildren())

beforeEach(() => {
  vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-0000-0000-000000000000')
  vi.spyOn(console, 'debug').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('prop', () => {
  let ns: HTMLElement
  let el: PickerView
  let form: HTMLFormElement

  beforeEach(() => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<navigation-stack><scroll-view><v-stack><form is="form-view"><picker-view name="foo"></picker-view></form></v-stack></scroll-view></navigation-stack>'
    )
    ns = document.body.lastElementChild as HTMLElement
    form = ns.querySelector('form') as HTMLFormElement
    el = form.firstElementChild as PickerView
  })
  afterEach(() => el.remove())

  test('[selection]', () => {
    const data = new FormData(form) //{foo:""}

    expect(data.get('foo')).toBe('')
  })

  test('[selection]', () => {
    el.setAttribute('selection', 'bar')

    const data = new FormData(form) //{foo:"bar"}

    expect(data.get('foo')).toBe('bar')
  })

  test('[selection]', () => {
    el.selection = 'bar'

    const data = new FormData(form) //{foo:"bar"}

    expect(data.get('foo')).toBe('bar')
  })

  test('[picker-style="radio-group"]', () => {
    el.setAttribute('picker-style', 'radio-group')
    el.selection = 'Tyrannosaurus'

    el.innerHTML = `<optgroup label="Theropods" slot="list">
                <option>Tyrannosaurus</option>
                <option>Velociraptor</option>
                <option>Deinonychus</option>
              </optgroup>`

    const data = new FormData(form) //{foo:"bar"}

    expect(data.get('foo')).toBe('Tyrannosaurus')
  })

  test('[picker-style="radio-group"]', async () => {
    el.setAttribute('picker-style', 'radio-group')
    el.selection = 'Tyrannosaurus'

    const og = Object.assign(document.createElement('optgroup'), {
      label: 'Theropods',
      slot: 'list',
      innerHTML: '<option>Tyrannosaurus</option><option>Velociraptor</option><option>Deinonychus</option>',
    })
    og.label = 'Theropods'
    og.slot = 'list'

    el.appendChild(og)

    // await new Promise<void>((r) => queueMicrotask(r))

    await expect.poll(() => el.innerHTML).toBe(`<optgroup label="Theropods" slot="list"><option>Tyrannosaurus</option><option>Velociraptor</option><option>Deinonychus</option></optgroup><label>
        <h-stack distribution="fill" template="auto spacer" spacing="5">
          <input type="radio" name="00000000-0000-0000-0000-000000000000" disabled="">
          <h-stack distribution="fill">
      <!--🔥PART🔥-->
      <v-stack spacing="3" alignment="fill">
        <label-view title="Theropods"><span>Theropods</span></label-view>
        <!--🔥PART🔥-->
      </v-stack>
    </h-stack><!--🔥PART🔥-->
        </h-stack>
      </label><label tabindex="0">
        <h-stack distribution="fill" template="auto spacer" spacing="5">
          <input type="radio" name="00000000-0000-0000-0000-000000000000" value="Tyrannosaurus">
          <h-stack distribution="fill">
      <!--🔥PART🔥-->
      <v-stack spacing="3" alignment="fill">
        <label-view title="Tyrannosaurus"><span>Tyrannosaurus</span></label-view>
        <!--🔥PART🔥-->
      </v-stack>
    </h-stack><!--🔥PART🔥-->
        </h-stack>
      </label><label tabindex="0">
        <h-stack distribution="fill" template="auto spacer" spacing="5">
          <input type="radio" name="00000000-0000-0000-0000-000000000000" value="Velociraptor">
          <h-stack distribution="fill">
      <!--🔥PART🔥-->
      <v-stack spacing="3" alignment="fill">
        <label-view title="Velociraptor"><span>Velociraptor</span></label-view>
        <!--🔥PART🔥-->
      </v-stack>
    </h-stack><!--🔥PART🔥-->
        </h-stack>
      </label><label tabindex="0">
        <h-stack distribution="fill" template="auto spacer" spacing="5">
          <input type="radio" name="00000000-0000-0000-0000-000000000000" value="Deinonychus">
          <h-stack distribution="fill">
      <!--🔥PART🔥-->
      <v-stack spacing="3" alignment="fill">
        <label-view title="Deinonychus"><span>Deinonychus</span></label-view>
        <!--🔥PART🔥-->
      </v-stack>
    </h-stack><!--🔥PART🔥-->
        </h-stack>
      </label>`)
  })

  test('[picker-style="sheet"]', async () => {
    await Snapshot.waitReady //Snapshot.mock()

    el.setAttribute('picker-style', 'sheet')
    el.setAttribute('prompt', 'here')
    el.setAttribute('dictionary', JSON.stringify(dict))

    await userEvent.click(el.querySelector<HTMLElement>('label-view')!)

    const dialog = await vi.waitFor(() => {
      const d = el.closest('scroll-view')?.nextElementSibling
      if (!(d instanceof HTMLDialogElement)) throw 'no dialog yet'
      return d
    })

    await expect.element(page.getByRole('dialog')).toHaveAttribute('open') // await expect.poll(() => dialog.open).toBe(true)

    await expect.poll(() => dialog.outerHTML)
      .toBe(`<dialog is="sheet-view" autofocus="" open=""><scroll-view style="--navbar-padding-inline-start: 41px; --navbar-padding-inline-end: 0px; --toolbar-padding-inline-start: 0px; --toolbar-padding-inline-end: 0px;"><v-stack placement="leading fill"><list-view preferred-expanded-style="inset"><button type="button" tabindex="0" navigation-link="" data-group-id="0">
        <h-stack distribution="leading" template="auto spacer">
          <label-view data-role="check" style="visibility: hidden">
            <image-view slot="icon" system-name="check"><i style="line-height: 1" class="ph ph-check"></i></image-view>
          </label-view>
          <h-stack distribution="fill">
      <!--🔥PART🔥-->
      <v-stack spacing="3" alignment="fill">
        <label-view title="goods"><span>goods</span></label-view>
        <!--🔥PART🔥-->
      </v-stack>
    </h-stack><!--🔥PART🔥-->
        </h-stack>
      </button></list-view></v-stack></scroll-view><tool-bar><tool-bar-item slot="top-bar-leading"><button type="button" tabindex="0" help="Back"><label-view system-image="x"><image-view slot="icon" system-name="x"><i style="line-height: 1" class="ph ph-x"></i></image-view></label-view></button></tool-bar-item></tool-bar></dialog>`)
  })
})
