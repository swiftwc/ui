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

const { name, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

export function createPlugin(create: (context: Readonly<RuleContext<string, readonly unknown[]>>) => RuleListener) {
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
        create,
      },
    },
  } satisfies Linter.Plugin

  Object.assign(plugin.configs, {
    recommended: [{ plugins: { swiftwc: plugin }, rules: { 'swiftwc/allowed-tags': 'error' } }],
  })

  return plugin
}
