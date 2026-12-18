import { createPlugin, getAllowedParents, validate, validateAttributeValue, validateSlotOverwrite } from '../index.js'

type GlimmerAttr = { name: string; value?: { type?: string; chars?: string } }

type GlimmerNode = { type: string; tag?: string; attributes?: GlimmerAttr[]; parent?: GlimmerNode; children?: GlimmerNode[] }

const getIs = (n: GlimmerNode) => n.attributes?.find(({ name }) => name === 'is')?.value?.chars

/** Nearest real element ancestor; skips {{#let}}/{{#if}}/{{#each}} blocks, mustaches, text. */
/** This still accepts content-view, div and scroll-view, and rejects Foo, :header, @arg, this.foo and foo.bar. */
function getParentName(n: GlimmerNode): string | undefined {
  for (let p = n.parent; p; p = p.parent) {
    if (p.type === 'GlimmerElementNode' && /^[a-z][\w-]*$/.test(p.tag!)) return p.tag
    if (p.type === 'GlimmerTemplate') return 'template'
  }
  return undefined
}

export default createPlugin({
  allowedTags: (context) => ({
    GlimmerElementNode(node: GlimmerNode) {
      const is = getIs(node),
        allowedParents = getAllowedParents(node.tag!, is)
      if (!allowedParents) return

      validate(is ? `${node.tag}[is=${is}]` : node.tag!, getParentName, allowedParents, context, node)
    },
  }),

  noSlotOverwrite: (context) => ({
    GlimmerElementNode(node: GlimmerNode) {
      // a mustache value (`attr={{this.x}}`) counts as set: it fills the slot at runtime too
      const set = (node.attributes ?? []).filter(({ value }) => !(value?.type === 'GlimmerTextNode' && !value.chars)).map(({ name }) => name)

      const childSlots = (node.children ?? [])
        .filter((child) => child.type === 'GlimmerElementNode')
        .map((child) => child.attributes?.find(({ name }) => name === 'slot')?.value?.chars)

      validateSlotOverwrite(node.tag!, set, childSlots, context, node)
    },
  }),

  validAttributeValues: (context) => ({
    GlimmerElementNode(node: GlimmerNode) {
      const is = getIs(node)

      // only static text values; `attr={{this.x}}` and `attr="a {{b}}"` can't be known when linting
      for (const attribute of node.attributes ?? [])
        if (attribute.value?.type === 'GlimmerTextNode')
          validateAttributeValue(node.tag!, is, attribute.name, attribute.value.chars, context, attribute as never)
    },
  }),
})
