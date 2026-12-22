// Generates /llms.txt (an index) and /llms-full.txt (all pages in one Markdown file) for AI tools.
// Runs at the end of every docs build (`buildEnd` in .vitepress/config.ts) and writes into the build output,
// so the files are always in sync with the pages and nothing generated is committed.
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, extname, join, resolve } from 'node:path'

const SITE = 'https://swiftwc.dev'

/** Guide pages, in reading order (paths relative to the docs source folder). Missing files are skipped. */
const GUIDES = [
  'intro.md',
  'installation/index.md',
  'installation/editor-setup.md',
  'installation/editor-setup/manual.md',
  'installation/editor-setup/emberjs.md',
  'installation/frameworks/vite.md',
  'installation/frameworks/angular.md',
  'installation/frameworks/emberjs.md',
  'installation/app-layout.md',
  'tutorial.md',
  'navigation.md',
  'recipes.md',
  'what-goes-where.md',
  'attributes.md',
  'navigation-reference.md',
  'ai.md',
  'showcase.md',
  'installation/html-data.json.md',
]

type Page = { file: string; url: string; title: string; summary: string; body: string }

const urlFor = (file: string) => {
  const path = file.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')

  return `${SITE}/${path}`
}

/** Replaces `<!--@include: path-->` with the included file (relative to the including page). */
const resolveIncludes = async (text: string, dir: string): Promise<string> => {
  const re = /<!--@include:\s*([^>]+?)\s*-->/g

  let out = text

  for (const [whole, rel] of text.matchAll(re)) {
    const file = resolve(dir, rel)

    out = out.replace(whole, existsSync(file) ? await readFile(file, 'utf8') : '')
  }

  return out
}

/** Removes everything outside the page content that is only useful to the website (not to a reader of plain text). */
const clean = async (md: string, srcDir: string): Promise<string> => {
  const lines = md
    .replace(/^---\n[\s\S]*?\n---\n/, '') // frontmatter
    .replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*\n/gm, '') // whole-line comments, region markers
    .replace(/<!--[\s\S]*?-->/g, '') // inline comments
    .split('\n')

  const out: string[] = []

  let fence: { mark: string; twoslash: boolean; buf: string[] } | undefined,
    skippingSection = false

  for (const line of lines) {
    if (fence) {
      if (line.trim().startsWith(fence.mark)) {
        // twoslash blocks keep only what is shown on the page: everything after `// ---cut---`
        const cut = fence.buf.findIndex((l) => l.trim() === '// ---cut---'),
          shown = (cut === -1 ? fence.buf : fence.buf.slice(cut + 1)).filter((l) => !/^\/\/ @[a-zA-Z]+/.test(l.trim()))

        out.push(...shown, line)

        fence = undefined
      } else fence.buf.push(line)

      continue
    }

    const open = /^\s*(`{3,}|~{3,})(.*)$/.exec(line)

    if (open) {
      if (!skippingSection) {
        fence = { mark: open[1], twoslash: /twoslash/.test(open[2]), buf: [] }

        out.push(
          line
            .replace(/\s+twoslash\b.*$/, '')
            .replace(/\s*\[[^\]]*\]\s*$/, '')
            .replace(/\{[\d,-]+\}/, '')
        )
      } else fence = { mark: open[1], twoslash: false, buf: [] }

      if (skippingSection) fence.buf = []

      continue
    }

    if (/^#{6}\s*$/.test(line)) continue

    if (/^## /.test(line)) skippingSection = /^## Try It\s*$/.test(line)

    if (skippingSection) continue

    if (/^\{%.*%\}\s*$/.test(line)) continue // demo / example embeds

    const imp = /^<<<\s+@\/(\S+?)(\{[^}]*\})?\s*$/.exec(line) // code import: <<< @/public/examples/x.html{19}

    if (imp) {
      const file = join(srcDir, imp[1])

      if (existsSync(file)) out.push('```' + (extname(file).slice(1) || ''), (await readFile(file, 'utf8')).trimEnd(), '```')

      continue
    }

    const container = /^:{3,}\s*([\w-]+)?\s*(.*)$/.exec(line)

    if (container) {
      const [, name = '', rest] = container

      const title = rest
        .replace(/\{[^}]*\}\s*$/, '')
        .replace(/&nbsp;/g, '')
        .trim()

      if (title && ['details', 'info', 'tip', 'warning', 'danger'].includes(name)) out.push(`**${title}**`)

      continue
    }

    const tab = /^==\s+(.+)$/.exec(line)

    if (tab) {
      out.push(`**${tab[1]}**`)

      continue
    }

    // strip HTML tags outside inline code, make site links absolute
    out.push(
      line
        .split(/(`[^`]*`)/)
        .map((part, i) => (i % 2 ? part : part.replace(/<\/?[a-zA-Z][^>]*>/g, '')))
        .join('')
        .replace(/\]\(\//g, `](${SITE}/`)
    )
  }

  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Collapses the long numeric runs of the FrameInlineLength enum (`'1', // 1rem` … `'100cqi', // 100cqi`) into one comment line each. Used for llms-full.txt only. */
const compactLengths = (md: string): string =>
  md.replace(/enum (FrameInlineLength|ReadableLength) \{\n([\s\S]*?)\n\}/g, (_, kind: string, body: string) => {
    const out: string[] = []

    let run: { unit: string; from: number; to: number } | undefined

    const flush = () => {
      if (!run) return

      if (run.to - run.from < 4) for (let n = run.from; n <= run.to; n++) out.push(`  '${n}${run.unit}',`)
      else out.push(`  // '${run.from}${run.unit}' to '${run.to}${run.unit}': every whole number (${run.unit ? `${run.unit} units` : 'rem'})`)

      run = undefined
    }

    for (const line of body.split('\n')) {
      const m = /^\s*'(\d+)([a-z%]*)',/.exec(line)

      if (!m) {
        flush()
        out.push(line)

        continue
      }

      const n = +m[1]

      if (run && run.unit === m[2] && run.to + 1 === n) run.to = n
      else {
        flush()
        run = { unit: m[2], from: n, to: n }
      }
    }

    flush()

    return `enum ${kind} {\n${out.join('\n')}\n}`
  })

const summaryOf = (body: string): string => {
  const h6 = /^#{6} (.+)$/m.exec(body)

  if (h6) return tidy(h6[1])

  const para = body
    .replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, '') // code blocks are not summaries
    .split('\n\n')
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith('#') && !p.startsWith('```') && !p.startsWith('|') && !p.startsWith('*This'))

  return tidy(para ?? '')
}

/** One line, no emphasis marks, cut at a word boundary. */
const tidy = (text: string): string => {
  const one = text.replace(/[_*]/g, '').replace(/\s+/g, ' ').trim()

  return one.length <= 200 ? one : one.slice(0, 200).replace(/\s+\S*$/, '') + '…'
}

/** Drops the Vue parts of a VitePress page (`<script setup>`, `<style>`, `<VPTeam…>` components, `<Badge>`): they mean nothing to a reader of the plain Markdown. */
const stripVue = (text: string): string =>
  text
    .replace(/<script setup[\s\S]*?<\/script>\s*/g, '')
    .replace(/<style[\s\S]*?<\/style>\s*/g, '')
    .replace(/<VPTeamPage>[\s\S]*?<\/VPTeamPage>\s*/g, '')
    .replace(/ <Badge [^>]*\/>/g, '')

const load = async (srcDir: string, file: string): Promise<Page | undefined> => {
  const path = join(srcDir, file)

  if (!existsSync(path)) return

  const body = compactLengths(await clean(stripVue(await resolveIncludes(await readFile(path, 'utf8'), dirname(path))), srcDir)),
    title = /^# (.+)$/m.exec(body)?.[1].trim() ?? file

  return { file, url: urlFor(file), title, summary: summaryOf(body), body }
}

/** The source of every example app (`apps/examples`), so a model reading llms-full.txt gets the code, not only the description. Full file only. */
const exampleSources = async (srcDir: string): Promise<string> => {
  const root = join(srcDir, '..', 'examples')

  if (!existsSync(root)) return ''

  const fence = async (file: string) => '```' + extname(file).slice(1) + '\n' + (await readFile(join(root, file), 'utf8')).trimEnd() + '\n```'

  const apps = (await readdir(root, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && existsSync(join(root, d.name, 'index.html')))
    .map((d) => d.name)
    .sort()

  const parts = [
    '## Example source code',
    'The files of each example app, as in `apps/examples`. Every app loads the same script, `shared.mts`; the pages need nothing else to work.',
    `### shared.mts (shared by every app)\n\n${await fence('shared.mts')}`,
  ]

  for (const name of apps) parts.push(`### ${name}/index.html\n\n${await fence(`${name}/index.html`)}`)

  return parts.join('\n\n')
}

/** The working starter's own files per framework page (`templates/<name>`), so a model that cannot open the GitHub link still gets the router wiring. Full file only. */
const TEMPLATE_FILES: Record<string, string[]> = {
  'installation/frameworks/vite.md': ['vite-app', 'index.html', 'src/main.ts', 'src/style.css', 'src/env.d.ts'],
  'installation/frameworks/angular.md': [
    'angular-app',
    'src/index.html',
    'src/main.ts',
    'src/styles.css',
    'src/app/app.ts',
    'src/app/app.html',
    'src/app/app.routes.ts',
    'src/app/about.component.ts',
  ],
  'installation/frameworks/emberjs.md': [
    'ember-app',
    'index.html',
    'app/app.ts',
    'app/router.ts',
    'app/styles/app.css',
    'app/templates/application.gts',
    'app/templates/about.gts',
  ],
}

const templateSources = async (srcDir: string, file: string): Promise<string> => {
  const [name, ...files] = TEMPLATE_FILES[file] ?? []

  const root = join(srcDir, '..', '..', 'templates', name ?? '')

  if (!name || !existsSync(root)) return ''

  const parts = [
    `## Starter source code`,
    `The working starter project \`templates/${name}\` (a button pushes a page; the other pages follow the same pattern). Copy this wiring rather than guessing it.`,
  ]

  for (const f of files) {
    if (existsSync(join(root, f))) parts.push(`### ${f}\n\n` + '```' + extname(f).slice(1) + '\n' + (await readFile(join(root, f), 'utf8')).trimEnd() + '\n```')
  }

  return parts.join('\n\n')
}

export async function generateLlms({ srcDir, outDir, title, description }: { srcDir: string; outDir: string; title: string; description: string }) {
  const guides = (await Promise.all(GUIDES.map((f) => load(srcDir, f)))).filter((p): p is Page => !!p)

  const componentFiles = (await readdir(join(srcDir, 'web-components'))).filter((f) => f.endsWith('.md') && f !== 'index.md').sort()

  const components = (await Promise.all(componentFiles.map((f) => load(srcDir, `web-components/${f}`)))).filter((p): p is Page => !!p)

  const line = (p: Page) => `- [${p.title}](${p.url})${p.summary ? `: ${p.summary}` : ''}`

  const head = `# ${title}\n\n> ${description}\n\n`

  const index =
    head +
    `The full documentation in a single file: ${SITE}/llms-full.txt\n\n` +
    `## Guides\n\n${guides.map(line).join('\n')}\n\n` +
    `## Web components\n\n${components.map(line).join('\n')}\n`

  const showcase = guides.find((p) => 'showcase.md' === p.file)
  if (showcase) showcase.body += '\n\n' + (await exampleSources(srcDir))

  for (const g of guides) {
    const extra = await templateSources(srcDir, g.file)
    if (extra) g.body += '\n\n' + extra
  }

  const full = head + [...guides, ...components].map((p) => `---\n\nSource: ${p.url}\n\n${p.body}\n`).join('\n')

  await mkdir(outDir, { recursive: true })
  await writeFile(join(outDir, 'llms.txt'), index)
  await writeFile(join(outDir, 'llms-full.txt'), full)

  console.log(`llms.txt (${guides.length + components.length} pages), llms-full.txt (${Math.round(full.length / 1024)} KB)`)
}
