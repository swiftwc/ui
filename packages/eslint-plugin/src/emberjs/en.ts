import { createPlugin, getAllowedParents, validate } from '../index.js'

type GlimmerNode = { type: string; tag?: string; attributes?: { name: string; value?: { type?: string; chars?: string } }[]; parent?: GlimmerNode }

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

export default createPlugin((context) => ({
  // '*': (node) => {
  // if('GlimmerElementNode' !== node.type) return
  GlimmerElementNode(node: GlimmerNode) {
    const is = getIs(node),
      allowedParents = getAllowedParents(node.tag!, is)
    if (!allowedParents) return

    validate(is ? `${node.tag}[is=${is}]` : node.tag!, getParentName, allowedParents, context, node)
  },
}))
