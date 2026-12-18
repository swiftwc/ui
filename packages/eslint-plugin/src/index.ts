import type { TSESTree } from '@typescript-eslint/utils'
import type { Linter, RuleContext, RuleListener } from '@typescript-eslint/utils/ts-eslint'
import { readFileSync } from 'node:fs'

export type BaseNode = { type: string }

/**
 * Allowed direct parents per tag. A key is a tag name (`dialog`) or, for customized built-ins, `tag[is]` (`dialog[tab-bar]`);
 * the `tag[is]` entry wins over the plain tag entry. Only structure verified in the lib source (SCSS direct-child selectors, `closest()` calls)
 * and in the `apps/v1` pages belongs here: a wrong entry reports valid markup as an error.
 */
export const DIRECT_PARENT_RULES: Record<string, string[]> = {
  'v-keyboard': ['template', 'body'],

  'scroll-view': ['template', 'content-view', 'dialog', 'navigation-stack', 'navigation-split-view', 'detail-placeholder'],

  dialog: ['template', 'tab-view', 'navigation-split-view'],

  'dialog[sidebar-view]': ['template', 'tab-view', 'navigation-split-view'],

  'dialog[tab-bar]': ['template', 'tab-view'],

  'tool-bar': ['template', 'dialog', 'content-view', 'navigation-split-view', 'navigation-stack'],

  'tool-bar-item': ['template', 'tool-bar', 'tool-bar-item-group', 'sidebar-toggle'],

  'tool-bar-item-group': ['template', 'tool-bar'],

  'sidebar-toggle': ['template', 'tab-view', 'form', 'navigation-split-view', 'tool-bar'],

  'content-view': ['template', 'dialog', 'content-view', 'navigation-stack', 'navigation-split-view'],

  'detail-placeholder': ['template', 'navigation-split-view'],

  'section-view': ['template', 'list-view', 'form'],

  'button[table-column]': ['template', 'table-view'],

  'button[table-row]': ['template', 'table-view'],
}

/** Looks up the rule for `tag`, preferring the `tag[is]` entry when the element has an `is` attribute. */
export function getAllowedParents(tag: string, is?: string | null): string[] | undefined {
  if (is && Object.hasOwn(DIRECT_PARENT_RULES, `${tag}[${is}]`)) return DIRECT_PARENT_RULES[`${tag}[${is}]`]

  return Object.hasOwn(DIRECT_PARENT_RULES, tag) ? DIRECT_PARENT_RULES[tag] : undefined
}

export function validate<N extends BaseNode>(
  tag: string,
  getParentTag: (node: N) => string | undefined,
  allowedParents: string[],
  context: RuleContext<string, readonly unknown[]>,
  node: N
) {
  const parent = getParentTag(node)
  if (parent && allowedParents.includes(parent)) return

  context.report({
    node: node as unknown as TSESTree.Node,
    messageId: 'disallowedTag',
    data: {
      tag,
      allowed: allowedParents.join(', '),
    },
  })
}

type HtmlDataAttr = { name: string; values?: { name: string }[]; valueSet?: string }

type HtmlData = {
  globalAttributes?: HtmlDataAttr[]
  tags?: { name: string; attributes?: HtmlDataAttr[] }[]
  valueSets?: { name: string; values: { name: string }[] }[]
}

/** Native attributes that SwiftWC also lists values for. Other values are valid HTML (`role="tab"`), so they are not checked. */
const OPEN_ATTRIBUTES = new Set(['role'])

let allowedValues: { global: Map<string, Set<string>>; tags: Map<string, Map<string, Set<string>>> } | undefined

/**
 * The allowed values per attribute, read from `@swiftwc/ui`'s `html-data/en.json`: the same file the editor gets for autocomplete,
 * so there is no second list to keep in sync. An attribute without a value list (free text, booleans) is not in the maps and is never checked.
 */
function getAllowedValues() {
  if (allowedValues) return allowedValues

  const data: HtmlData = JSON.parse(readFileSync(new URL(import.meta.resolve('@swiftwc/ui/HTMLData/en')), 'utf8')),
    sets = new Map((data.valueSets ?? []).map((set) => [set.name, new Set(set.values.map((v) => String(v.name)))]))

  const toMap = (attrs: HtmlDataAttr[] = []) => {
    const map = new Map<string, Set<string>>()

    for (const { name, values, valueSet } of attrs) {
      const list = valueSet ? sets.get(valueSet) : values ? new Set(values.map((v) => String(v.name))) : undefined

      if (list) map.set(name, list)
    }

    return map
  }

  return (allowedValues = { global: toMap(data.globalAttributes), tags: new Map((data.tags ?? []).map((tag) => [tag.name, toMap(tag.attributes)])) })
}

/**
 * Reports an attribute whose static value is not in the allowed list.
 * `tag` is the element name; for a customized built-in pass its `is` value as `is`, because html-data names those by their `is` value (`plain-button`).
 * Every SwiftWC value set is closed: the lib's SCSS has one exact-match selector per value, so any other value silently does nothing.
 * An empty value is allowed (presence attributes like `readable`), and so is any value that is not plain text (`{{...}}`).
 */
export function validateAttributeValue(
  tag: string,
  is: string | null | undefined,
  attr: string,
  value: string | undefined,
  context: RuleContext<string, readonly unknown[]>,
  node: BaseNode
) {
  if (!value || value.includes('{{') || OPEN_ATTRIBUTES.has(attr)) return

  const { global, tags } = getAllowedValues(),
    allowed = tags.get(is ?? tag)?.get(attr) ?? global.get(attr)

  if (!allowed || allowed.has(value)) return

  const list = [...allowed]

  context.report({
    node: node as unknown as TSESTree.Node,
    messageId: 'invalidAttributeValue',
    data: {
      attr,
      tag: is ? `${tag}[is=${is}]` : tag,
      value,
      allowed: 12 < list.length ? `${list.slice(0, 12).join(', ')}, … (${list.length - 12} more)` : list.join(', '),
    },
  })
}

/**
 * Shorthand attributes that take over one slot of their element: the lib rewrites (or deletes) the first direct child in that slot to match the attribute,
 * so custom content put there is lost. Only pairs checked in the browser with static markup belong here; the other shorthands in CLAUDE.md
 * ("Slots are the real API") are read from code and not verified, so they are not reported.
 */
export const SLOT_OWNERS: Record<string, { attributes: string[]; slot: string }[]> = {
  'scroll-view': [{ attributes: ['navigation-inline-title', 'navigation-inline-subtitle'], slot: 'top-bar-principal' }],
  'progress-view': [{ attributes: ['current-value-label'], slot: 'current-value' }],
}

/**
 * Reports an element that has a shorthand attribute and also its own direct child in the slot that attribute owns.
 * `attributes` are the element's attribute names that carry a value (an empty attribute does not take the slot), `childSlots` the `slot` of its direct element children.
 */
export function validateSlotOverwrite<N extends BaseNode>(
  tag: string,
  attributes: string[],
  childSlots: (string | undefined)[],
  context: RuleContext<string, readonly unknown[]>,
  node: N
) {
  for (const owner of SLOT_OWNERS[tag] ?? []) {
    const attr = owner.attributes.find((name) => attributes.includes(name))

    if (!attr || !childSlots.includes(owner.slot)) continue

    context.report({ node: node as unknown as TSESTree.Node, messageId: 'slotOverwritten', data: { tag, attr, slot: owner.slot } })
  }
}

const { name, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

type Create = (context: Readonly<RuleContext<string, readonly unknown[]>>) => RuleListener

export function createPlugin(create: { allowedTags: Create; validAttributeValues: Create; noSlotOverwrite: Create }) {
  const plugin = {
    meta: { name, version, namespace: 'swiftwc' },
    configs: {},
    rules: {
      'allowed-tags': {
        meta: {
          type: 'problem',
          docs: { description: 'Restrict allowed HTML tags', url: 'https://github.com/swiftwc/ui' },
          schema: [],
          messages: { disallowedTag: 'Tag <{{tag}}> is only allowed inside any of: {{allowed}}' },
        },
        create: create.allowedTags,
      },
      'valid-attribute-values': {
        meta: {
          type: 'problem',
          docs: { description: 'Only allow the attribute values SwiftWC lists in its html-data', url: 'https://github.com/swiftwc/ui' },
          schema: [],
          messages: { invalidAttributeValue: 'Attribute {{attr}} on <{{tag}}> does not accept "{{value}}". Allowed: {{allowed}}' },
        },
        create: create.validAttributeValues,
      },
      'no-slot-overwrite': {
        meta: {
          type: 'problem',
          docs: { description: 'Do not fill a slot that a shorthand attribute on the same element already owns', url: 'https://github.com/swiftwc/ui' },
          schema: [],
          messages: {
            slotOverwritten:
              '<{{tag}}> has {{attr}}, which takes over slot="{{slot}}" and replaces your own child there. Remove the attribute to keep your content.',
          },
        },
        create: create.noSlotOverwrite,
      },
    },
  } satisfies Linter.Plugin

  Object.assign(plugin.configs, {
    recommended: [
      {
        plugins: { swiftwc: plugin },
        rules: { 'swiftwc/allowed-tags': 'error', 'swiftwc/valid-attribute-values': 'error', 'swiftwc/no-slot-overwrite': 'error' },
      },
    ],
  })

  return plugin
}
