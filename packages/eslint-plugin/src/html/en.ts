import { createPlugin, getAllowedParents, validate, validateAttributeValue, validateSlotOverwrite } from '../index.js'

type HtmlNode = {
  type: 'Tag'
  name: string
  attributes?: { key: { value: string }; value?: { value: string } }[]
  parent?: { type: string; name?: string }
  children?: HtmlNode[]
}

const getIs = (n: HtmlNode) => n.attributes?.find(({ key }) => key.value === 'is')?.value?.value

const getParentName = (n: HtmlNode) => (n.parent?.type === 'Tag' ? n.parent.name : undefined)

export default createPlugin({
  allowedTags: (context) => ({
    Tag(node: HtmlNode) {
      const is = getIs(node),
        allowedParents = getAllowedParents(node.name, is)
      if (!allowedParents) return

      validate(is ? `${node.name}[is=${is}]` : node.name, getParentName, allowedParents, context, node)
    },
  }),

  noSlotOverwrite: (context) => ({
    Tag(node: HtmlNode) {
      const named = (n: HtmlNode, name: string) => n.attributes?.find(({ key }) => key.value === name)?.value?.value

      validateSlotOverwrite(
        node.name,
        (node.attributes ?? []).filter(({ value }) => value?.value).map(({ key }) => key.value),
        (node.children ?? []).filter((child) => child.type === 'Tag').map((child) => named(child, 'slot')),
        context,
        node
      )
    },
  }),

  validAttributeValues: (context) => ({
    Tag(node: HtmlNode) {
      const is = getIs(node)

      for (const attribute of node.attributes ?? [])
        validateAttributeValue(node.name, is, attribute.key.value, attribute.value?.value, context, attribute as never)
    },
  }),
})
