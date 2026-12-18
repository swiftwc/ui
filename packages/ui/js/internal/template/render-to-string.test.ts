import { describe, expect, test } from 'vitest'
import html from './html.ts'
import renderToString from './render-to-string.ts'
import unsafeHtml from './unsafe-html.ts'

const out = (template: ReturnType<typeof html>) => renderToString(template).toString()

describe('render-to-string', () => {
  test('escapes text', () => {
    expect(out(html`<p>${'<b>"x" & \'y\'</b>'}</p>`)).toBe('<p>&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;</p>')
  })

  test('leaves trusted markup as it is', () => {
    expect(out(html`<p>${unsafeHtml('<b>x</b>')}</p>`)).toBe('<p><b>x</b></p>')
  })

  test('skips null, undefined and false, but keeps 0', () => {
    expect(out(html`<p>${null}${undefined}${false}${0}</p>`)).toBe('<p>0</p>')
  })

  test('joins lists and nested templates', () => {
    expect(
      out(
        html`<ul>
          ${['a', 'b'].map((item) => html`<li>${item}</li>`)}
        </ul>`
      )
    ).toBe('<ul><li>a</li><li>b</li></ul>')
  })

  test('removes the white space between tags', () => {
    expect(out(html` <p>${'x'}</p> `)).toBe('<p>x</p>')
  })
})
