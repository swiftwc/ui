/**
 * Reads js/components/*.ts and writes three files from them:
 * - custom-elements/en.json  Custom Elements Manifest (members, events, slots, attributes)
 * - html-data/en.json        VS Code HTML custom data (tags, attributes, value sets), consumed by the docs too
 * - css-data/en.json         VS Code CSS custom data
 */
import doctrine from 'doctrine'
import { pascalCase } from 'es-toolkit'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as prettier from 'prettier'
import * as sass from 'sass'
import { type ClassDeclaration, type Node, ArrayLiteralExpression, ArrowFunction, FunctionExpression, Project, PropertyDeclaration, SyntaxKind, Node as TSMNode, TypeFormatFlags } from 'ts-morph'
import kebabCase from '../js/internal/utils/kebab-case.ts'

//#region types
interface CustomElementDataV2 {
  schemaVersion: '2.1.0'
  readme: string
  modules: CustomElementModule[]
}

interface CustomElementModule {
  kind: string
  path: string
  declarations: CustomElementDecl[]
  exports: { kind: string; name: string; declaration: { name: string } }[]
}

interface CustomElementDecl {
  kind: string
  customElement: boolean
  name: string
  tagName: string
  description: string
  members?: { name: string; kind: string; readonly?: boolean; description?: string; return?: { type: { text: string } }; type?: { text: string } }[]
  events?: {
    name: string
    description?: string
    type: {
      text: string
    }
  }[]
  slots?: { name: string; description?: string }[]
  attributes?: { name: string }[]
  superclass: { name: string }
}

// https://github.com/microsoft/vscode-html-languageservice/blob/main/docs/customData.schema.json
interface VsHtmlDataV1 {
  version: 1.1
  tags?: VsHtmlDataTag[]
  globalAttributes?: VsHtmlDataAttr[]
  valueSets?: VsHtmlDataValueSet[]
}

interface VsHtmlDataValueSet {
  name: string
  values: VsHtmlDataAttrValue[]
}

interface VsHtmlDataAttrValue {
  name: string
  description?: string
}

interface VsHtmlDataAttr {
  name: string
  description?: string
  values?: { name?: string; description?: string }[]
  valueSet?: string
  references?: VsHtmlReferenceAttr[]
}

interface VsHtmlReferenceAttr {
  name: string
  url: string
}

interface VsHtmlDataTag {
  name: string
  description?: string
  attributes?: VsHtmlDataAttr[]
  references?: VsHtmlReferenceAttr[]
}

/** The lines of each section of the TypeScript signature shown in the docs and editor hovers */
interface Signature {
  attrs: string[]
  slots: string[]
  cssprops: string[]
  parts: string[]
  props: string[]
  fns: string[]
  events: string[]
}
//#endregion

//#region helpers
const range = (n: number, fmt = (i: number) => String(i)) => Array.from({ length: n }, (_, i) => fmt(i)),
  /** Quotes a property name only when it isn't a valid identifier */
  formatProp = (prop: string) => (/^[A-Za-z_$][\w$]*$/.test(prop) ? prop : `'${prop}'`),
  /** The JSDoc block right above a node, parsed */
  parseComment = (node: Node) => {
    const text = node.getLeadingCommentRanges().at(0)?.getText().trim()

    return text ? doctrine.parse(text, { unwrap: true, recoverable: true }) : undefined
  },
  /** Splits a tag like `name {type} — description` into its parts */
  extractTag = (str: string) => {
    let depth = 0,
      start = -1,
      end = -1

    for (let i = 0; i < str.length; i++) {
      if (str[i] === '{') {
        if (depth === 0) start = i + 1
        depth++
      } else if (str[i] === '}') {
        depth--
        if (depth === 0 && start !== -1) {
          end = i
          break
        }
      }
    }

    const type = start !== -1 && end !== -1 ? str.slice(start, end) : undefined
    const rest = type !== undefined ? str.slice(0, start - 1) + str.slice(end + 1) : str

    const i = rest.lastIndexOf('—')
    const title = (i !== -1 ? rest.slice(0, i) : rest).trim()
    const description = i !== -1 ? rest.slice(i + 1).trim() || undefined : undefined

    return { title, description, type }
  },
  /** Fills an attribute's valueSet or values and description from a type like `@Spacing` or `"a" | "b"`, and returns the type as TypeScript */
  applyType = (attr: VsHtmlDataAttr, raw: string, desc?: string) => {
    const text = raw.trim().replace(/^\(|\)$/g, '') // doctrine wraps unions: ("a" | "b")

    if (text.startsWith('@')) {
      attr.valueSet = text.slice(1)
      attr.description = `Value Type: ${attr.valueSet}${desc ? `\nDescription: ${desc}` : ''}`
      return attr.valueSet
    }

    const parts = text.split('|').map((s) => s.trim().replace(/['"`]/g, ''))
    // a lone lowercase word like `hidden` or `"tail"` is a value, not a TypeScript type like `boolean`
    const isSingleValue = parts.length === 1 && /^[a-z][a-z0-9-]*$/.test(parts[0]) && !tsPrimitives.has(parts[0]),
      isValues = parts.length > 1 || isSingleValue

    if (isValues) attr.values = parts.map((name) => (attrValueDescriptions[attr.name]?.[name] ? { name, description: attrValueDescriptions[attr.name][name] } : { name }))

    attr.description = `Value Type: ${isValues ? `“${parts.join('” | “')}”` : text}${desc ? `\nDescription: ${desc}` : ''}`

    return isValues ? `"${parts.join('" | "')}"` : text
  },
  /** The `@type` tag of a JSDoc block */
  extractTypes = (tags: doctrine.Tag[]): { type: string; description?: string } => {
    const tag = tags?.find(({ title }) => title === 'type')

    return {
      type: tag?.type ? doctrine.type.stringify(tag.type) : '',
      description: tag?.description ?? undefined,
    }
  },
  /** Wraps lines in an opening and closing line, or returns nothing when there are no lines */
  block = (open: string, lines: string[], close: string) => (0 < lines.length ? [open, ...lines, close] : [])
//#endregion

//#region sass maps
// Every variable of scss/_maps.scss, as plain JS
const scssDir = resolve(import.meta.dirname, '../scss'),
  emitted = new Map<string, unknown>()

const toJs = (v: sass.Value): unknown => {
    if (v instanceof sass.SassMap) {
      return Object.fromEntries([...v.contents].map(([k, val]) => [String(toJs(k)), toJs(val)]))
    }
    if (v instanceof sass.SassString) return v.text
    if (v instanceof sass.SassNumber) return v.value
    if (v === sass.sassNull) return null
    if (v === sass.sassTrue) return true
    if (v === sass.sassFalse) return false
    if (v instanceof sass.SassColor) return v.toString() // named color literals
    if (v instanceof sass.SassList) return v.asList.toArray().map(toJs)
    return v.toString() // anything else: never recurse
  },
  describe = (decls: Record<string, unknown>) => Object.entries(decls).map(([prop, val]) => `${prop}: ${[val].flat().join(' ')};`)

sass.compileString(
  `
@use 'sass:meta';
@use 'maps';

@each $name, $value in meta.module-variables('maps') {
  $_: emit('#{$name}', $value);
}
`,
  {
    loadPaths: [scssDir],
    functions: {
      'emit($name, $value)': (args) => {
        emitted.set((args[0] as sass.SassString).text, toJs(args[1]))
        return sass.sassNull
      },
    },
  }
)
//#endregion

//#region htmlData
const tintDescriptions: Record<string, string> = { gray: 'Like secondary, like disabled' },
  fontDescriptions: Record<string, string> = {
    'extra-large-title2': 'second level extra large titles',
    'extra-large-title': 'extra large titles',
    'large-title': 'large titles',
    title: 'first level hierarchical headings',
    title2: 'second level hierarchical headings',
    title3: 'third level hierarchical headings',
    headline: 'headings',
    subheadline: 'subheadings',
    body: 'body text',
    callout: 'for callouts',
    caption: 'for standard captions',
    footnote: 'in footnotes',
  },
  controlSizeDescriptions: Record<string, string> = {
    mini: 'minimally sized',
    small: 'proportionally smaller size for space-constrained views',
    large: 'prominently sized',
    'extra-large': 'substantially sized. The largest control size',
  }

/** Descriptions for the value sets generated from `*-list` variables in `_maps.scss` (keyed by value set, then value). */
const listDescriptions: Record<string, Record<string, string>> = {
  PickerStyle: {
    menu: 'A trigger row that opens a page with the options',
    inline: 'The options shown inline in the view',
    'navigation-link': 'A trigger row that pushes a page with the options',
    sheet: 'A trigger row that opens the options in a sheet',
    'radio-group': 'All options shown as a group of radio buttons',
    palette: 'The options shown as a palette of images (see `data-src`)',
    tabs: 'The options shown as tabs',
    automatic: 'The default: used when `picker-style` is missing or unknown. Always set an explicit style',
  },
  LabelStyle: {
    'icon-only': 'Shows only the icon, the title text is hidden',
    'title-only': 'Shows only the title text',
    'title-and-icon': 'Shows both the title text and the icon',
  },
  ListStyle: {
    inset: 'Inset rows: `1rem` padding and `1rem` row radius',
    'inset-grouped': 'Inset rows on a black grouped background',
    sidebar: 'Sidebar look: row accessories are hidden',
  },
  FormStyle: {
    inset: 'Inset rows: `1rem` padding and `1rem` row radius',
    'inset-grouped': 'Inset rows on a black grouped background',
    sidebar: 'Sidebar look: row accessories are hidden',
  },
  TableStyle: { inset: 'Inset table' },
}

/** Accepted values that are not in the SCSS `*-list` variables (those also drive CSS loops, so they must not grow). */
const extraListValues: Record<string, string[]> = { PickerStyle: ['automatic'] }

/** Descriptions for inline JSDoc unions (`@type {"a"|"b"}`), keyed by attribute name, then value. */
const attrValueDescriptions: Record<string, Record<string, string>> = {
  'navigation-bar-title-display-mode': {
    large: 'Shows the large title. Set by the scroll position when a `navigation-large-title` is used',
    inline: 'Shows the inline title in the bar',
  },
  'text-input-autocapitalization': {
    never: 'No automatic capitalization',
    characters: 'Capitalizes every character',
    words: 'Capitalizes the first letter of every word',
    sentences: 'The default: capitalizes the first letter of every sentence. Unknown values also behave like this',
  },
  'navigation-link-indicator-visibility': { hidden: 'Hides accessories like the chevron on navigation-link buttons inside' },
  'preferred-root-disclosure-style': { sidebar: 'Disclosure groups at the root get the sidebar look' },
  'column-visibility': { 'double-column': 'Two columns on large screens: the sidebar and one content area that fills the rest' },
  'preferred-compact-column': {
    content: 'The content column is the first screen on small sizes, and the sidebar becomes a drawer in the mid-width band',
    detail:
      'The detail (the one main area) is the first screen on small sizes, and the sidebar becomes a drawer opened by the sidebar-toggle. From the two-column width up it is the same as double-column',
  },
  role: {
    destructive: 'A destructive action. Gets the destructive look and a "Delete" label',
    confirm: 'Confirms the action. Gets a "Confirm" label',
    cancel: 'Cancels the action. Gets a "Cancel" label',
    close: 'Closes the view. Gets a "Close" label, or "OK" inside an alert dialog',
  },
  'preferred-compact-template': { '*': 'Every column after the first is shown as a grid, with no named areas' },
  edge: { navbar: 'Pins the container under the navigation bar' },
  'truncation-mode': { tail: 'Cuts overflowing text and ends it with an ellipsis' },
  'date-picker-style': {
    graphical: 'A calendar-style picker. Not implemented yet: it currently renders the same segmented field as `field`',
    field: 'Segmented month, day and year inputs in the order of the page language',
    automatic: 'The default: used when `date-picker-style` is missing or unknown. Currently the same as `field`',
  },
}

const tsPrimitives = new Set(['boolean', 'string', 'number', 'object', 'any', 'unknown', 'void', 'null', 'undefined'])

const asList = (v: unknown) => [v].flat() as string[],
  names = (key: string) => {
    const v = emitted.get(key)
    if (v === undefined) throw new Error(`_maps.scss has no variable $${key}`)
    return asList(v)
  },
  declMaps = ['inline-alignment-map', 'block-alignment-map', 'inline-placement-map', 'block-placement-map'],
  declValueSets = declMaps.map((key) => ({
    name: pascalCase(key.replace(/-map$/, '')),
    values: Object.entries(emitted.get(key) as Record<string, Record<string, unknown>>).map(([name, decls]) => ({
      name,
      description: `Applies \`${describe(decls).join(' ')}\` rules`,
    })),
  })),
  nameValueSets = [...emitted.keys()]
    .filter((k) => k.endsWith('-list') && k !== 'tint-list') // tint has custom descriptions
    .map((k) => {
      const name = pascalCase(k.replace(/-list$/, '')) // 'picker-style-list' -> 'PickerStyle'

      return {
        name,
        values: [...names(k), ...(extraListValues[name] ?? [])].map((value) => {
          const description = listDescriptions[name]?.[value]

          return description ? { name: value, description } : { name: value }
        }),
      }
    })

const frameLengths = [...range(101).map((n) => ({ name: n, description: `${n}rem` })), ...range(101, (i) => `${i}cqi`).map((n) => ({ name: n, description: n }))]

const htmlData: VsHtmlDataV1 = {
  version: 1.1,
  tags: [],
  globalAttributes: [
    { name: 'tint', description: 'Sets accent color', valueSet: 'Tint' },
    { name: 'list-item-tint', description: 'Sets accent color on list items', valueSet: 'Tint' },
    { name: 'foreground', description: 'Sets foreground color', valueSet: 'Foreground' },
    { name: 'frame:width', description: 'Sets inline-size', valueSet: 'FrameInlineLength' },
    { name: 'frame:max-width', description: 'Sets max-inline-size', valueSet: 'FrameInlineLength' },
    { name: 'background-style', description: 'Overrides the context-aware styles for background colors', valueSet: 'BackgroundStyle' },
  ],
  valueSets: [
    {
      name: 'Font',
      values: Object.keys(emitted.get('label-fonts-map') as Record<string, unknown>).map((name) => ({
        name,
        description: `The font used ${fontDescriptions[name] ?? `the ${name} size`}`,
      })),
    },
    {
      name: 'Spacing',
      values: Array.from({ length: 51 }, (_, i) => ({ name: String(i), description: `${i / 10}rem` })),
    },
    {
      name: 'Tint',
      values: names('tint-list').map((name) => ({ name, description: tintDescriptions[name] ?? `System \`${name}\` color` })),
    },
    {
      name: 'Foreground',
      values: Object.entries(emitted.get('foreground-tokens') as Record<string, string>).map(([name, description]) => ({
        name,
        description: `Applies the system ${0 <= name.indexOf('.') ? `${name.split('.').pop()} ` : ''}${name.split('.').shift()} color (\`${description}\`)`,
      })),
    },
    ...declValueSets,
    ...nameValueSets,
    {
      name: 'ControlSize',
      values: Object.keys(emitted.get('button-control-size-map') as Record<string, unknown>).map((name) => ({
        name,
        description: `A control version that is ${controlSizeDescriptions[name] ?? `the ${name} size`}`,
      })),
    },
    {
      name: 'Template',
      values: (emitted.get('stack-templates-list-vals') as unknown[])
        .map((t) => asList(t).join(' '))
        .map((item) => ({
          name: item.replace('minmax(0, 1fr)', 'spacer').replace(/repeat\(([^)]*)\)/g, (_, inner) => `repeat(${inner.replace(/\s+/g, '')})`),
          description: `Applies a \`${item}\` grid-template to the main-axis`,
        })),
    },
    {
      name: 'FrameInlineLength',
      values: [{ name: 'infinity', description: '100%' }, ...frameLengths],
    },
    {
      name: 'ReadableLength', // like FrameInlineLength but without `infinity`: `v-stack[readable]` has no rule for it. A bare `readable` is valid too
      values: frameLengths,
    },
    {
      name: 'BackgroundStyle',
      values: [
        {
          name: 'initial',
          description:
            'Reverts any background styles applied to this element, usually by context-aware rules like for example the inset-grouped-list styling applied to all descendants of current view',
        },
      ],
    },
  ],
}
//#endregion

//#region cssData
const cssData = {
  version: 1.1,
  properties: [
    {
      name: '--accentColor',
      description: {
        kind: 'markdown',
        value: "Sets the accent color used by interactive elements.\n\nRegistered via `@property` with `syntax: '<color>'`, `inherits: true`.",
      },
      references: [{ name: 'Documentation', url: 'https://swiftwc.github.io/ui/tokens/tint' }],
      values: [
        { name: 'blue', description: 'System blue' },
        { name: 'red', description: 'System red' },
      ],
    },
  ],
}
//#endregion

//#region customElements
/** Elements that are used through `is`, e.g. `<button is="bordered-button">` */
const customizedBuiltIns: Record<string, string> = {
    HTMLButtonElement: 'button',
    HTMLDialogElement: 'dialog',
    HTMLDetailsElement: 'details',
    HTMLFormElement: 'form',
  },
  lifecycle = new Set(['attributeChangedCallback', 'connectedCallback', 'disconnectedCallback', 'formAssociatedCallback', 'formDisabledCallback', 'formResetCallback', 'formStateRestoreCallback'])

const customElements: CustomElementDataV2 = {
  schemaVersion: '2.1.0',
  readme: 'README.md',
  modules: [],
}

/** Public getters become fields; public methods and arrow-function properties become methods */
function readMembers(cls: ClassDeclaration, decl: CustomElementDecl, sig: Signature) {
  const setters = new Set(cls.getSetAccessors().map((s) => s.getName())),
    getters = cls
      .getGetAccessors()
      .filter((m) => !m.isStatic() && !m.hasModifier(SyntaxKind.PrivateKeyword) && !m.hasModifier(SyntaxKind.ProtectedKeyword) && !m.getName().startsWith('#') && m.getName() !== 'observedAttributes'),
    methods = cls.getInstanceMethods().filter((m) => !m.isStatic() && !m.getName().startsWith('#')),
    arrowMethods = cls.getInstanceProperties().filter((p): p is PropertyDeclaration => {
      if (!TSMNode.isPropertyDeclaration(p)) return false

      const initializer = p.getInitializer()
      if (!initializer || p.isStatic() || p.getName().startsWith('#')) return false

      return TSMNode.isArrowFunction(initializer) || TSMNode.isFunctionExpression(initializer)
    })

  for (const m of getters) {
    const readonly = !setters.has(m.getName()),
      type = m.getType().getText(m, TypeFormatFlags.NoTruncation),
      d = parseComment(m)?.description ?? ''

    ;(decl.members ??= []).push({ kind: 'field', name: m.getName(), readonly, description: d, type: { text: type } })

    sig.props.push(`  ${readonly ? 'readonly ' : ''}${formatProp(m.getName())}: ${type}${d ? ` // ${d}` : ''}`)
  }

  for (const m of [...methods, ...arrowMethods]) {
    if (lifecycle.has(m.getName())) continue

    const callable = TSMNode.isPropertyDeclaration(m) ? (m.getInitializer() as ArrowFunction | FunctionExpression) : m,
      returnType = callable.getReturnType().getText(callable, TypeFormatFlags.NoTruncation),
      d = parseComment(m)?.description ?? ''

    ;(decl.members ??= []).push({ kind: 'method', name: m.getName(), description: d, return: { type: { text: returnType } } })

    sig.fns.push(`  ${formatProp(m.getName())}(): ${returnType}${d ? ` // ${d}` : ''}`)
  }
}

/** The class's JSDoc tags: @summary, @example, @event/@fires, @slot, @cssprop, @csspart, @attr */
async function readClassTags(cls: ClassDeclaration, is: string, decl: CustomElementDecl, htmlDataTag: VsHtmlDataTag, sig: Signature) {
  const comment = parseComment(cls),
    result: { summary?: string; examples: string[] } = { examples: [] }

  if (!comment) return result

  htmlDataTag.references = [{ name: 'Documentation', url: `https://swiftwc.github.io/ui/web-components/${is}` }]

  for (const tag of comment.tags ?? []) {
    const { title: name, description, type } = extractTag(tag.description ?? '')

    switch (tag.title) {
      case 'summary':
        decl.description = tag.description ?? ''
        if (tag.description) result.summary = tag.description
        break

      case 'example':
        result.examples.push(
          `**${description ? (/[.!?]$/.test(description) ? description : `${description}:`) : 'Example:'}**`,
          `\`\`\`html\n${await prettier.format(name ?? '', { parser: 'html', htmlWhitespaceSensitivity: 'ignore' })}\n\`\`\``
        )
        break

      case 'event':
      case 'fires':
        ;(decl.events ??= []).push({ name: name ?? '', description, type: { text: 'Event' } })

        if (name) sig.events.push(`    ${formatProp(name)}: CustomEvent${type ? `<${type}>` : ``}${description ? ` // ${description}` : ''}`)
        break

      case 'slot':
        ;(decl.slots ??= []).push({ name: name ?? '', description: description ?? undefined })

        sig.slots.push(`    ${formatProp(name || 'default')}: ${type ?? 'HTMLElement[]'}${description ? ` // ${description}` : ''}`)
        break

      case 'cssprop':
        if (name) sig.cssprops.push(`    ${formatProp(name)}?: ${type ?? 'string'}${description ? ` // ${description}` : ''}`)
        break

      case 'csspart':
        if (name) sig.parts.push(`    ${formatProp(name)}: never${description ? ` // ${description}` : ''}`)
        break

      case 'attr': {
        if (!tag.description || !name) break

        // `@attr {boolean} readonly stuck`: the component sets it, apps only read it
        const [, readonlyMark, attrName] = /^(readonly\s+)?(.*)$/.exec((type ? name.slice(name.lastIndexOf('}') + 1) : name).trim()) ?? [],
          isReadonly = !!readonlyMark

        const attr: VsHtmlDataAttr = { name: attrName }

        if (description) attr.description = `\nDescription: ${description}`

        ;(decl.attributes ??= []).push({ name: attr.name })

        if (type) sig.attrs.push(`    ${isReadonly ? 'readonly ' : ''}${formatProp(attr.name)}?: ${applyType(attr, type, description)}${description ? ` // ${description}` : ''}`)

        // html-data has no read-only flag, so a read-only attribute is left out and autocomplete never offers it
        if (!isReadonly) (htmlDataTag.attributes ??= []).push(attr)
        break
      }
    }
  }

  return result
}

/** The attributes listed in `static get observedAttributes()`, each with its own JSDoc */
function readObservedAttributes(cls: ClassDeclaration, decl: CustomElementDecl, htmlDataTag: VsHtmlDataTag, sig: Signature) {
  const list = cls.getGetAccessor('observedAttributes')?.getDescendantsOfKind(SyntaxKind.ReturnStatement).at(0)?.getExpression()

  if (!(list instanceof ArrayLiteralExpression)) return

  for (const item of list.getElements()) {
    const attr: VsHtmlDataAttr = { name: item.getText().replace(/['"`]/g, '') }

    if ('disabled' === attr.name) attr.references = [{ name: 'MDN — disabled', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/disabled' }]

    const comment = parseComment(item)

    let d = '',
      t = 'string'

    if (comment) {
      attr.description = comment.description
      d = comment.description

      const { type, description } = extractTypes(comment.tags)

      if (0 < type.length) t = applyType(attr, type, [d, description].filter(Boolean).join(' — '))
    }

    sig.attrs.push(`    ${formatProp(attr.name)}?: ${t}${d ? ` // ${d}` : ''}`)
    ;(htmlDataTag.attributes ??= []).push(attr)
    ;(decl.attributes ??= []).push({ name: attr.name })
  }
}

/** The TypeScript-like signature of a component, as shown in the docs and in editor hovers */
function renderSignature(name: string, is: string, superclass: string, formAssociated: boolean, sig: Signature) {
  const tag = customizedBuiltIns[superclass],
    registration = tag
      ? block(`  interface ${superclass} {`, [`    is: ${formatProp(is)} // <${tag} is="${is}"></${tag}>`], '  }')
      : block('  interface HTMLElementTagNameMap {', [`    ${formatProp(is)}: ${name} // <${is}></${is}>`], '  }')

  return [
    [`interface ${name}Signature {`],
    block('  Attributes: {', sig.attrs, '  }'),
    block('  Slots: {', sig.slots, '  }'),
    block('  CSSProperties: {', sig.cssprops, '  }'),
    block('  Parts: {', sig.parts, '  }'),
    ['}'],
    [`class ${name} extends ${superclass}<${name}Signature> {`],
    formAssociated ? ['  static formAssociated = true;'] : [],
    sig.props,
    sig.fns,
    ['}'],
    block('interface GlobalEventMap<Targets = HTMLElementEventMap | DocumentEventMap | WindowEventMap> {', sig.events, '}'),
    ['declare global {'],
    registration,
    ['}'],
  ]
    .filter((lines) => 0 < lines.length)
    .map((lines) => lines.join('\n'))
    .join('\n\n')
}

const project = new Project({
  tsConfigFilePath: resolve(import.meta.dirname, '../.config/tsconfig.lib.json'),
  skipAddingFilesFromTsConfig: true,
})

project.addSourceFilesAtPaths('js/components/**/*.ts')

for (const cls of project.getSourceFiles().flatMap((file) => file.getClasses())) {
  const name = `${cls.getName()}`,
    is = kebabCase(name),
    baseName = cls.getBaseClass()?.getName() ?? '',
    superclass = `HTML${baseName.replace(/Base|FormAssociated|NavigationView/g, '')}Element`,
    sig: Signature = { attrs: [], slots: [], cssprops: [], parts: [], props: [], fns: [], events: [] }

  const decl: CustomElementDecl = { kind: 'class', customElement: true, name, tagName: is, description: '', superclass: { name: superclass } },
    htmlDataTag: VsHtmlDataTag = { name: is }

  readMembers(cls, decl, sig)

  const { summary, examples } = await readClassTags(cls, is, decl, htmlDataTag, sig)

  readObservedAttributes(cls, decl, htmlDataTag, sig)

  const code = await prettier.format(renderSignature(name, is, superclass, baseName.startsWith('FormAssociated'), sig), { parser: 'typescript', singleQuote: true, semi: false })

  htmlDataTag.description = `${summary ? `${summary}\n---\n\n` : ''}\`\`\`ts\n${code}\n\`\`\`${0 < examples.length ? `\n\n${['### **Examples:**', ...examples].join('\n')}` : ''}\n`
  ;(htmlData.tags ??= []).push(htmlDataTag)

  customElements.modules.push({
    kind: 'javascript-module',
    path: `./generated/components/${is}.ts`,
    declarations: [decl],
    exports: [
      { kind: 'js', name, declaration: { name } },
      { kind: 'custom-element-definition', name: is, declaration: { name } },
    ],
  })
}
//#endregion

writeFileSync(resolve(import.meta.dirname, '../html-data/en.json'), JSON.stringify(htmlData, null, 2))

writeFileSync(resolve(import.meta.dirname, '../css-data/en.json'), JSON.stringify(cssData, null, 2))

writeFileSync(resolve(import.meta.dirname, '../custom-elements/en.json'), JSON.stringify(customElements, null, 2))
