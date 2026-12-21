import { abbr } from '@mdit/plugin-abbr'
import { align } from '@mdit/plugin-align'
import { dl } from '@mdit/plugin-dl'
import { embed } from '@mdit/plugin-embed'
import { icon } from '@mdit/plugin-icon'
import { layout } from '@mdit/plugin-layout'
import { transformerTwoslash } from '@shikijs/vitepress-twoslash'
import type { ShikiTransformer } from 'shiki'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitepress'
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import { tabsMarkdownPlugin } from 'vitepress-plugin-tabs'
import { generateLlms } from '../scripts/make-llms.mts'
import data from '../../../packages/ui/custom-elements/en.json' with { type: 'json' }
import htmlData from '../../../packages/ui/html-data/en.json' with { type: 'json' }
import pkg from '../../../packages/ui/package.json' with { type: 'json' }

interface SidebarItem {
  text: string
  link?: string
  items?: SidebarItem[]
}

interface SidebarGroup {
  text: string
  items: SidebarItem[]
}

const defaultSidebar: SidebarGroup[] = [
  {
    text: 'Sections',
    items: [
      { text: 'Introduction', link: '/intro' },
      { text: 'Web Components', link: '/web-components/' },
      { text: 'Installation', link: '/installation/' },
    ],
  },
  {
    text: 'Web Components',
    items: data.modules.map((item) => ({
      text: item.declarations[0].name ?? '',
      link: `/web-components/${item.declarations[0].tagName}`,
    })),
  },
  {
    text: 'Get Started',
    items: [
      { text: 'Installation', link: '/installation/', items: [] },
      { text: 'Editor Setup', link: '/installation/editor-setup' },
      { text: 'App HTML Layout', link: '/installation/app-layout' },
      // { text: "Dark Mode", link: "/installation/dark-mode" },
      // { text: "JavaScript", link: "/installation/javascript" },
      // {
      //   text: "Examples",
      //   items: [
      //     { text: "Hello World PWA", link: "/installation/hello-world-pwa" },
      //     { text: "Hello World Web Ext", link: "/installation/hello-world-web-ext" },
      //   ],
      // },
    ],
  },
  {
    text: 'For AI Tools',
    items: [
      { text: 'Build Your First App', link: '/tutorial' },
      { text: 'Pages and Navigation', link: '/navigation' },
      { text: 'Recipes', link: '/recipes' },
      { text: 'What Goes Where', link: '/what-goes-where' },
      { text: 'Attributes', link: '/attributes' },
      { text: 'Navigation Reference', link: '/navigation-reference' },
      { text: 'html-data.json', link: '/installation/html-data.json' },
      { text: 'AI Assistants', link: '/ai' },
    ],
  },
]

/** The default sidebar, with sub-pages nested under one of the "Get Started" items */
const sidebarWithSubpages = (itemText: string, subpages: SidebarItem[]): SidebarGroup[] =>
  defaultSidebar.map((group) =>
    'Get Started' !== group.text ? group : { ...group, items: group.items.map((item) => (itemText === item.text ? { ...item, items: subpages } : item)) }
  )

const installationsSidebar = sidebarWithSubpages('Installation', [
    { text: 'for Vite', link: '/installation/frameworks/vite' },
    { text: 'for Angular', link: '/installation/frameworks/angular' },
    { text: 'for EmberJS', link: '/installation/frameworks/emberjs' },
  ]),
  editorSetupSidebar = sidebarWithSubpages('Editor Setup', [
    { text: 'for Typescript', link: '/installation/editor-setup/manual' },
    { text: 'for EmberJS', link: '/installation/editor-setup/emberjs' },
  ])

// Dev only: point the CDN URLs in public/ files at the local package build (packages/ui/generated).
// public/ files bypass Vite's transforms, so resolve.alias can't reach them — rewrite them as they're served.
const localSwiftwcPlugin = (): Plugin => {
  const pkgDir = fileURLToPath(new URL('../../../packages/ui/', import.meta.url))
  const targets: Record<string, string> = {
    client: 'generated/client/index.js',
    components: 'generated/components/index.js',
    events: 'generated/events/index.js',
    css: 'generated/css/index.css',
  }
  const cdnUrl = /https:\/\/unpkg\.com\/@swiftwc\/ui(?:@[\w.-]+)?\/(client|components|events|css)\b/g
  const types: Record<string, string> = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript' }

  return {
    name: 'local-swiftwc',
    apply: 'serve',
    configureServer(server) {
      const publicDir = server.config.publicDir
      server.middlewares.use((req, res, next) => {
        const pathname = decodeURIComponent((req.url ?? '/').split('?')[0])
        const base = join(publicDir, pathname)
        if (!base.startsWith(publicDir)) return next()
        // Folder URLs need a trailing slash, or relative paths inside index.html resolve from the parent folder
        if (!pathname.endsWith('/') && existsSync(join(base, 'index.html'))) {
          res.writeHead(301, { Location: `${pathname}/${req.url!.slice(pathname.length)}` })
          return res.end()
        }
        const file = [base, join(base, 'index.html'), `${base}.html`].find((f) => existsSync(f) && statSync(f).isFile())
        if (!file || !types[extname(file)]) return next()

        const source = readFileSync(file, 'utf8')
        if (!source.includes('unpkg.com/@swiftwc/ui')) return next()
        res.setHeader('Content-Type', types[extname(file)])
        res.end(source.replace(cdnUrl, (_, subpath: string) => `/@fs${join(pkgDir, targets[subpath])}`))
      })
    },
  }
}

// https://vitepress.dev/reference/site-config
/** The one-line summary of every component, by tag name (from the editor data), for the tag links in code blocks. */
const tagSummaries = new Map(htmlData.tags.map((tag) => [tag.name, tag.description.split('\n---')[0].trim()]))

/** Turns the tag name of a known component in an `html` code block into a link to its page, with its summary as the hover text. */
const linkComponentTags = (): ShikiTransformer => ({
  name: 'swiftwc-component-links',
  span(node, _line, _col, _lineEl, token) {
    if ('html' !== this.options.lang || !tagSummaries.has(token.content)) return

    node.tagName = 'a'
    node.properties.href = `/web-components/${token.content}`
    node.properties.title = tagSummaries.get(token.content)
    node.properties.class = 'tag-link'
  },
})

export default defineConfig({
  vite: {
    plugins: [groupIconVitePlugin(), localSwiftwcPlugin()],
    define: { __SWIFTWC_VERSION__: JSON.stringify(pkg.version) },
  },
  transformPageData(pageData) {
    pageData.frontmatter.version = pkg.version
  },
  markdown: {
    codeTransformers: [transformerTwoslash(), linkComponentTags()],
    config: (md) => {
      md.use(align)
      md.use(icon)
      md.use(layout)
      md.use(dl)
      md.use(abbr)
      //
      // md.use(vitepressDemoPlugin);
      // md.use(demo);
      //
      md.use(tabsMarkdownPlugin)
      md.use(groupIconMdPlugin, {
        titleBar: { includeSnippet: true },
      })
      md.use(embed, {
        config: [
          {
            name: 'youtube',
            setup: (id: string) => `<iframe width="560" height="315" src="https://www.youtube.com/embed/${id}" frameborder="0" allowfullscreen></iframe>`,
          },
          {
            name: 'example',
            setup: (id: string, className: string) =>
              `<iframe src="/examples/${id.split(' ').shift()}.html" frameborder="0" loading="lazy" class="rounded-t-xl w-full ${id.split(' ').pop()} mt-2"></iframe>`,
          },
          {
            name: 'demo',
            setup: (id: string, className: string) =>
              `<iframe src="/demos/${id.split(' ').shift()}" frameborder="0" loading="lazy" class="rounded-t-xl w-full ${id.split(' ').pop()} mt-2"></iframe>`,
          },
          {
            // A whole example app from apps/examples, published by scripts/make-showcase.mts
            name: 'showcase',
            setup: (id: string) =>
              `<iframe src="/showcase/${id.split(' ').shift()}/" frameborder="0" loading="lazy" class="rounded-xl w-full ${id.split(' ').pop()} mt-2"></iframe>`,
          },
          {
            name: 'icon',
            allowInline: true,
            setup: (name: string) => `<i class="ph ph-${name}"></i>`,
          },
        ],
      })
      // md.use(field);
      // md.use(demo, {
      //   // your options, name is required
      //   name: "demo",
      // });
      // md.use(tab, {
      //   // your options, name is required
      //   name: "tabs",
      // });
      // md.use(require('markdown-it-footnote'))
    },
  },

  cleanUrls: true,

  // writes llms.txt and llms-full.txt into the build output
  buildEnd: ({ srcDir, outDir, site }) => generateLlms({ srcDir, outDir, title: site.title, description: site.description }),

  base: '/',

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
    },
    // fr: {
    //   label: "French",
    //   lang: "fr", // optional, will be added  as `lang` attribute on `html` tag
    //   link: "/fr/guide", // default /fr/ -- shows on navbar translations menu, can be external

    //   // other locale specific properties...
    // },
  },

  head: [
    ['link', { rel: 'icon', href: '/assets/favicon.svg' }],
    ['script', { src: 'https://unpkg.com/@phosphor-icons/web' }],
    ['script', { src: 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4' }],
  ],

  title: 'SwiftWC',
  description: 'Elegant SwiftUI-inspired web components for standalone web apps and web extensions.',

  sitemap: {
    hostname: 'https://swiftwc.dev',
    lastmodDateOnly: false,
  },

  themeConfig: {
    outline: {
      level: [2, 4], // show h2 and h3
    },
    externalLinkIcon: true,
    i18nRouting: true,
    logo: { light: '/assets/logo-light.svg', dark: '/assets/logo-dark.svg' },
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Docs', link: '/installation/' },
      { text: 'Showcase', link: '/showcase' },
      {
        text: `v${pkg.version}`,
        items: [
          { text: 'What’s New', link: '/changelog' },
          // { text: "Sponsor Open Source", link: "https://github.com/sponsors/swiftwc" },
        ],
      },
    ],

    sidebar: {
      '/changelog/': [{ text: '<-- Back', link: '/' }],
      '/installation/frameworks/': installationsSidebar,
      '/installation/editor-setup/': editorSetupSidebar,
      '/': defaultSidebar,
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/swiftwc/ui' },
      { icon: 'npm', link: 'https://www.npmjs.com/org/swiftwc' },
      {
        icon: {
          svg: '<svg role="img" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40ZM128,214.8C109.74,204.16,32,155.69,32,102A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46C224,155.61,146.24,204.15,128,214.8Z"></path></svg>',
        },
        link: 'https://github.com/sponsors/swiftwc',
      },
    ],

    footer: {
      message:
        '<small>SwiftUI is a trademark of Apple Inc. This is an independent organization—not affiliated with, endorsed by, or sponsored by Apple Inc. or the Swift project.</small>',
      copyright: 'Released under the <a href="https://github.com/swiftwc/ui/blob/main/LICENSE.md" target="_blank">MIT License</a>.',
    },

    search: {
      provider: 'local',
    },
  },
})
