import html from '@html-eslint/eslint-plugin'
import parser from '@html-eslint/parser'
import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import plugin from './en.ts'

RuleTester.describe = describe
RuleTester.it = it
RuleTester.itOnly = it.only

const tester = new RuleTester({ plugins: { html }, language: 'html/html', languageOptions: { parser } } as never)

const page = (body: string) => `<!doctype html><html lang="en" dir="ltr"><head></head><body>${body}</body></html>`

describe('swiftwc/allowed-tags (html)', () => {
  tester.run('allowed-tags', plugin.rules['allowed-tags'] as never, {
    valid: [
      page('<v-keyboard></v-keyboard>'),
      page('<navigation-stack><scroll-view></scroll-view></navigation-stack>'),
      page('<table-view><button is="table-row"></button></table-view>'),
      page('<div></div>'), // tags without a rule are not checked
    ].map((code) => ({ code })),
    invalid: [
      {
        code: page('<div><scroll-view></scroll-view></div>'),
        errors: [
          {
            messageId: 'disallowedTag',
            data: { tag: 'scroll-view', allowed: 'template, content-view, dialog, navigation-stack, navigation-split-view, detail-placeholder' },
          },
        ],
      },
      {
        code: page('<div><button is="table-row"></button></div>'),
        errors: [{ messageId: 'disallowedTag', data: { tag: 'button[is=table-row]', allowed: 'template, table-view' } }],
      },
    ],
  })
})

describe('swiftwc/valid-attribute-values (html)', () => {
  tester.run('valid-attribute-values', plugin.rules['valid-attribute-values'] as never, {
    valid: [
      '<list-view list-style="inset-grouped"></list-view>',
      '<v-stack spacing="50" readable></v-stack>', // bare presence attribute
      '<v-stack readable="100cqi" frame:width="infinity" frame:max-width="100"></v-stack>',
      '<button is="plain-button" control-size="large"></button>', // looked up by its `is` value
      '<div tint="blue" foreground="secondary"></div>', // global attributes on any element
      '<button is="borderless-button" role="tab"></button>', // role is a native ARIA attribute: other values are valid, never checked
      '<button is="borderless-button" role="cancel"></button>',
      '<v-stack spacing="{{gap}}"></v-stack>', // dynamic values are skipped
      '<table-view preferred-compact-template="*"></table-view>',
      '<picker-view picker-style="automatic"></picker-view>',
      '<v-stack title="anything" hidden></v-stack>', // attributes without a value list
    ].map((code) => ({ code: page(code) })),
    invalid: [
      {
        code: '<list-view list-style="bogus"></list-view>',
        errors: [
          { messageId: 'invalidAttributeValue', data: { attr: 'list-style', tag: 'list-view', value: 'bogus', allowed: 'inset, inset-grouped, sidebar' } },
        ],
      },
      { code: '<v-stack spacing="99"></v-stack>', errors: [{ messageId: 'invalidAttributeValue' }] },
      { code: '<v-stack readable="infinity"></v-stack>', errors: [{ messageId: 'invalidAttributeValue' }] }, // no SCSS rule for it
      {
        code: '<button is="plain-button" control-size="huge"></button>',
        errors: [
          {
            messageId: 'invalidAttributeValue',
            data: { attr: 'control-size', tag: 'button[is=plain-button]', value: 'huge', allowed: 'mini, regular, small, large' },
          },
        ],
      },
      { code: '<div tint="pink"></div>', errors: [{ messageId: 'invalidAttributeValue' }] },
      { code: '<v-stack tint="pink" foreground="nope"></v-stack>', errors: [{ messageId: 'invalidAttributeValue' }, { messageId: 'invalidAttributeValue' }] },
      { code: '<table-view preferred-compact-template="a:b:c"></table-view>', errors: [{ messageId: 'invalidAttributeValue' }] },
    ].map((c) => ({ ...c, code: page(c.code) })),
  })
})
