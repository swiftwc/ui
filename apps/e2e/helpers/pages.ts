import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const SKIP_DIRS = new Set(['node_modules', 'public', 'cdn', 'dist', '.vite'])

/** Every `.html` page of an app folder, as a URL path (`vkeyboard.html`, `tab-view/`, ...); the app root stays `index.html` because `/` is a 404 on the dev servers. Found on disk, so new pages are covered automatically. */
export function appPages(appFolder: string): string[] {
  const root = fileURLToPath(new URL(`../../${appFolder}`, import.meta.url))
  const found: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (SKIP_DIRS.has(name) || name.startsWith('.')) continue
      const full = join(dir, name)
      if (statSync(full).isDirectory()) walk(full)
      else if (name.endsWith('.html')) found.push(relative(root, full))
    }
  }
  walk(root)
  return found.sort().map((file) => (file.endsWith('/index.html') ? file.slice(0, -'index.html'.length) : file))
}
