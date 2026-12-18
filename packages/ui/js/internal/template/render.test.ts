import { beforeEach, describe, expect, test } from 'vitest'
import html from './html.ts'
import render from './render.ts'

let host: HTMLElement

beforeEach(() => {
  document.body.replaceChildren()
  host = document.body.appendChild(document.createElement('div'))
})

// The anchors (`<!--🔥PART🔥-->`) mark where a value goes, so tests read the visible markup without them.
const markup = () =>
  host.innerHTML
    .replaceAll('<!--🔥PART🔥-->', '')
    .replace(/>\s+</g, '><')
    .replace(/>\s+|\s+</g, (m) => m.trim())

const view = (title: string | null | undefined | false, text: unknown) => html`<p title="${title}">${text}</p>`

describe('values', () => {
  test('text', () => {
    render(html`<p>${'Hello'}</p>`, host)
    expect(markup()).toBe('<p>Hello</p>')
  })

  test('a quoted and an unquoted attribute', () => {
    render(html`<p title="${'a'}" id=${'b'}></p>`, host)
    expect(markup()).toBe('<p title="a" id="b"></p>')
  })

  test('a list, with null skipped and a nested template', () => {
    render(html`<p>${[1, 'a', null, html`<b>${2}</b>`]}</p>`, host)
    expect(markup()).toBe('<p>1a<b>2</b></p>')
  })

  test('a node is inserted as it is', () => {
    const span = document.createElement('span')
    render(html`<p>${span}</p>`, host)
    expect(host.querySelector('span')).toBe(span)
  })

  test('text is not read as markup', () => {
    render(html`<p>${'<b>x</b>'}</p>`, host)
    expect(host.querySelector('b')).toBeNull()
    expect(host.querySelector('p')?.textContent).toBe('<b>x</b>')
  })
})

describe('first render with nothing to show', () => {
  // The attribute holds a placeholder until it is committed. A first value of undefined, null or false has to remove it.
  test.each([undefined, null, false] as const)('an attribute with %s is left out, not set to the placeholder', (value) => {
    render(view(value, 'x'), host)
    expect(host.querySelector('p')?.hasAttribute('title')).toBe(false)
    expect(host.innerHTML).not.toContain('PART🔥"')
  })

  test('the second of two attributes still gets its value', () => {
    render(html`<p title="${undefined}" id="${'z'}">hi</p>`, host)
    expect(markup()).toBe('<p id="z">hi</p>')
  })
})

describe('updates', () => {
  test('patch the same elements, with no rebuild', () => {
    render(view('one', 'a'), host)
    const p = host.querySelector('p')

    render(view('two', 'b'), host)

    expect(host.querySelector('p')).toBe(p)
    expect(markup()).toBe('<p title="two">b</p>')
  })

  test('an attribute is removed when the value goes away, and comes back', () => {
    render(view('one', 'a'), host)
    render(view(null, 'a'), host)
    expect(host.querySelector('p')?.hasAttribute('title')).toBe(false)

    render(view('three', 'a'), host)
    expect(host.querySelector('p')?.getAttribute('title')).toBe('three')
  })

  test('a value that did not change is left alone', () => {
    render(view('one', 'a'), host)
    host.querySelector('p')?.setAttribute('title', 'changed by hand')

    render(view('one', 'b'), host)

    expect(host.querySelector('p')?.getAttribute('title')).toBe('changed by hand')
    expect(markup()).toContain('>b</p>')
  })

  test('a list shrinks and grows', () => {
    const list = (items: string[]) =>
      html`<ul>
        ${items.map((item) => html`<li>${item}</li>`)}
      </ul>`

    render(list(['a', 'b', 'c']), host)
    render(list(['a']), host)
    expect(markup()).toBe('<ul><li>a</li></ul>')

    render(list(['a', 'b']), host)
    expect(markup()).toBe('<ul><li>a</li><li>b</li></ul>')
  })

  test('another template replaces the old one', () => {
    render(html`<p>${'a'}</p>`, host)
    render(html`<h1>${'b'}</h1>`, host)
    expect(markup()).toBe('<h1>b</h1>')
  })
})

describe('known limits', () => {
  // A value inside a longer attribute (`class="a ${x}"`) is not supported: only a value that is the whole attribute works.
  // This test is expected to fail today; when partial values work it fails the other way, and `.fails` can go.
  test.fails('a value inside a longer attribute', () => {
    render(html`<p class="a ${'b'}">hi</p>`, host)
    expect(host.querySelector('p')?.getAttribute('class')).toBe('a b')
  })
})
