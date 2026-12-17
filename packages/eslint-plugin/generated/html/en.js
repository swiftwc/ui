import { createPlugin, getAllowedParents, validate } from '../index.js';
const getIs = (n) => n.attributes?.find(({ key }) => key.value === 'is')?.value?.value;
const getParentName = (n) => (n.parent?.type === 'Tag' ? n.parent.name : undefined);
export default createPlugin((context) => ({
    Tag(node) {
        const is = getIs(node), allowedParents = getAllowedParents(node.name, is);
        if (!allowedParents)
            return;
        validate(is ? `${node.name}[is=${is}]` : node.name, getParentName, allowedParents, context, node);
    },
}));
