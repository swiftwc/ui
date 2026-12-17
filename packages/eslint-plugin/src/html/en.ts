import { createPlugin, getAllowedParents, validate } from '../index.js'

type HtmlNode = {
  type: 'Tag'
  name: string
  attributes?: { key: { value: string }; value?: { value: string } }[]
  parent?: { type: string; name?: string }
}

const getIs = (n: HtmlNode) => n.attributes?.find(({ key }) => key.value === 'is')?.value?.value

const getParentName = (n: HtmlNode) => (n.parent?.type === 'Tag' ? n.parent.name : undefined)

export default createPlugin((context) => ({
  Tag(node: HtmlNode) {
    const is = getIs(node),
      allowedParents = getAllowedParents(node.name, is)
    if (!allowedParents) return

    validate(is ? `${node.name}[is=${is}]` : node.name, getParentName, allowedParents, context, node)
  },
}))
