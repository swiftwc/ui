import data from '@swiftwc/ui/customElements/en' with { type: 'json' }
import webData from '@swiftwc/ui/HTMLData/en' with { type: 'json' }
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import * as prettier from 'prettier'

// Every value set (Font, Spacing, …) as a TypeScript type. Each signature block compiles these above a hidden
// `// ---cut---` line, so Twoslash can show the values when hovering a type name like `PickerStyle`.
const valueSetTypes = webData.valueSets
  .map(
    ({ name, values }) =>
      `/** One of the ${name} values. [See all values](/installation/html-data.json) */\ntype ${name} = ${values.map((v) => JSON.stringify(v.name)).join(' | ')}`
  )
  .join('\n')

for (const dir of ['../generated', '../web-components']) {
  await rm(resolve(import.meta.dirname, dir), { recursive: true, force: true })
  await mkdir(resolve(import.meta.dirname, dir), { recursive: true })
}

for (const [i, mod] of data.modules.entries()) {
  for (const dec of mod.declarations) {
    const desc = webData.tags.find((item) => item.name === dec.tagName)?.description ?? '',
      examplesAt = desc.indexOf('### **Examples:**'),
      topicsMd = -1 < examplesAt ? desc.slice(examplesAt).replaceAll('### **Examples:**', '## Topics') : '',
      declaration = desc.match(/```ts([\s\S]*?)```/)?.[1]

    let partial = '',
      seeAlso = ''

    try {
      const text = await readFile(resolve(import.meta.dirname, `../partials/${dec.tagName}.md`), 'utf8'),
        seeAlsoAt = text.search(/^## See also$/m)

      // "See also" goes last, after the generated Topics
      partial = `\n${-1 < seeAlsoAt ? text.slice(0, seeAlsoAt) : text}\n`
      seeAlso = -1 < seeAlsoAt ? `\n${text.slice(seeAlsoAt)}\n` : ''
    } catch {
      // no partial for this component
    }

    await writeFile(
      resolve(import.meta.dirname, `../web-components/${dec.tagName}.md`),
      `${0 === i ? `---\nprev:\n  text: "Web Components"\n  link: "/web-components/"\n---\n\n` : data.modules.length - 1 === i ? `---\nnext:\n  text: "Installation"\n  link: "/installation/"\n---\n\n` : ''}<!-- #region pre -->

# ${dec.name}

###### ${dec.description}${dec.description && !dec.description.endsWith('.') ? '.' : ''}

\`\`\`ts twoslash
// @noErrors
${valueSetTypes}
// ---cut---
${declaration?.trim()}
\`\`\`

<!-- #endregion pre -->\n${partial}\n<!-- #region post -->

${topicsMd}
${seeAlso}
<!-- #endregion post -->`
    )
  }
}
// index page linking every component
await writeFile(
  resolve(import.meta.dirname, `../web-components/index.md`),
  `---
outline: false
---

<!-- !! AUTO GENERATED DON’T TOUCH !! -->

<!--@include: ../partials/index.md-->

<div class="@container"><div class="grid gap-x-6 gap-y-3 grid-cols-2 @2xl:grid-cols-3 *:m-0!">

${data.modules.map((item, index) => `#### [${item.declarations[0].name}](/web-components/${item.declarations[0].tagName}.md) {#no-anchor${index}}`).join(`\n\n`)}

</div></div>
`
)

// one TypeScript enum per value set (Font, Spacing, …), shown collapsed with a "Show more" toggle
await writeFile(
  resolve(import.meta.dirname, `../generated/html-data-value-sets.md`),
  `<!-- !! AUTO GENERATED DON’T TOUCH !! -->

${(
  await Promise.all(
    webData.valueSets.map(
      async (item, index) => `
<div class="relative group">
<input type="checkbox" id="show-more${index}" class="peer hidden">

<div class="relative max-h-40 overflow-hidden peer-checked:max-h-none">

\n\n\`\`\`ts\n${await prettier.format(
        `enum ${item.name} {
${item.values
  .map((item, index) => {
    return `  '${item.name}\',${'description' in item ? ` // ${item.description}` : ''}`
  })
  .join(`\n`)}
}`,
        { parser: 'typescript', singleQuote: true, semi: false }
      )}\n\`\`\`

<div class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent group-has-checked:hidden"></div>

</div>

<label for="show-more${index}" class="group-has-checked:hidden absolute -bottom-4 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border border-gray-300 bg-white px-4 py-1 text-sm font-medium text-gray-700 shadow-sm select-none z-1">Show more</label>

<label for="show-more${index}" class="hidden group-has-checked:block absolute -bottom-0 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border border-gray-300 bg-white px-4 py-1 text-sm font-medium text-gray-700 shadow-sm select-none z-1">Show less</label>

</div>

`
    )
  )
).join(`\n\n`)}

`
)
