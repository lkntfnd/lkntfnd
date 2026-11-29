// Draws the README's panels into assets/.
//   node scripts/render.mjs                    reads GitHub with $GITHUB_TOKEN
//   node scripts/render.mjs --fixture f.json   renders from saved data instead
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { login, since } from './content.mjs'
import { fetchStats } from './github.mjs'
import { hero } from './hero.mjs'
import { activityPanel, statsPanel, workPanel } from './panels.mjs'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'assets')

const at = process.argv.indexOf('--fixture')
const stats = at > 0 ? JSON.parse(await readFile(process.argv[at + 1], 'utf8')) : await fetchStats(login, process.env.GITHUB_TOKEN)
const updated = stats.days.at(-1).date

const files = {
  'neofetch.svg': hero(),
  'work.svg': workPanel(),
  'activity.svg': activityPanel(stats.days, since),
  'github.svg': statsPanel(stats, updated),
}

await mkdir(out, { recursive: true })
for (const [name, svg] of Object.entries(files)) {
  await writeFile(path.join(out, name), svg)
  console.log(`${name.padEnd(14)} ${(svg.length / 1024).toFixed(1)} KiB`)
}
