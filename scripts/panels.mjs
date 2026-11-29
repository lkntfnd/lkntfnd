// The work list, the contribution board and the GitHub numbers.
import { work } from './content.mjs'
import { C, PAD, W, delay, esc, line, panel, prompt } from './svg.mjs'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmt = (n) => n.toLocaleString('en-US')
const plural = (n, one, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`
const day = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** `ls -l ~/work`, laid out as the site's work screen. */
export function workPanel() {
  const count = (stage) => work.filter((c) => c.stage === stage).length
  const ROW = 74
  const top = 146
  const height = top + work.length * ROW + 58

  const rows = work
    .map((c, i) => {
      const y = top + i * ROW
      const d = 500 + i * 110
      return `<g class="in" ${delay(d)}>
<line x1="${PAD}" x2="${W - PAD}" y1="${y}" y2="${y}" stroke="${C.line}"/>
<text x="${PAD}" y="${y + 24}" class="${c.stage === 'live' ? 'ok' : 'dim'}">[${esc(c.stage)}]</text>
${line(PAD + 104, y + 24, [[c.client, 'b'], [' '], [c.where, 'dim']])}
<text x="${PAD + 104}" y="${y + 43}">${esc(c.title)}</text>
<text x="${PAD + 104}" y="${y + 62}" class="dim">${esc(c.stack)}</text>
</g>`
    })
    .join('\n')

  const end = top + work.length * ROW
  const body = `${prompt(40, '~/work', 'ls -l')}
<text x="${PAD - 2}" y="98" class="display in" style="font-size:50px">Work</text>
${line(PAD, 128, [[`total ${work.length}: `, 'dim'], [`${count('live')} live`, 'ok'], [`, ${count('upgrading')} upgrading, ${count('building')} building`, 'dim']], ` class="in" ${delay(250)}`)}
${rows}
<line x1="${PAD}" x2="${W - PAD}" y1="${end}" y2="${end}" stroke="${C.line}"/>
${line(PAD, end + 34, [['# ', 'dim'], ['all cases on the studio site: ', 'dim'], ['bitmason.dev/en/cases', 'accent']], ` class="in" ${delay(500 + work.length * 110)}`)}`

  const title = `ls -l ~/work: ${work.map((c) => `[${c.stage}] ${c.client}, ${c.where}: ${c.title} (${c.stack})`).join('; ')}`
  return panel({ height, title, fonts: ['plex400', 'plex500', 'doto'], body })
}

/** The days the board shows: from `since`, or a rolling year once `since` is older than that. */
export function boardDays(days, since) {
  const yearAgo = days[0].date
  const from = since > yearAgo ? since : yearAgo
  return days.filter((d) => d.date >= from)
}

/** The contribution board, as the activity block on the site's home screen. */
export function activityPanel(days, since) {
  const shown = boardDays(days, since)
  const rolling = shown[0].date === days[0].date
  // Pad the first week back to Sunday so every column is a whole week.
  const lead = new Date(`${shown[0].date}T00:00:00Z`).getUTCDay()
  const cells = [...Array(lead).fill(null), ...shown]
  const weeks = Math.ceil(cells.length / 7)

  const GAP = 3
  const step = Math.min(30, Math.floor((W - 2 * PAD + GAP) / weeks))
  const size = step - GAP
  const gridW = weeks * step - GAP
  const top = 120
  const height = top + 7 * step + 58

  const total = shown.reduce((s, d) => s + d.count, 0)
  const active = shown.filter((d) => d.count > 0).length
  const fills = [`fill="${C.fg}" fill-opacity="0.08"`, `fill="${C.accent}" fill-opacity="0.3"`, `fill="${C.accent}" fill-opacity="0.52"`, `fill="${C.accent}" fill-opacity="0.76"`, `fill="${C.accent}"`]

  const columns = []
  const months = []
  for (let w = 0; w < weeks; w++) {
    const x = PAD + w * step
    const rects = []
    for (let d = 0; d < 7; d++) {
      const cell = cells[w * 7 + d]
      if (!cell) continue
      if (cell.date.endsWith('-01') || (w === 0 && d === lead)) {
        const m = MONTHS[Number(cell.date.slice(5, 7)) - 1]
        if (!months.length || x - months.at(-1).x > 30) months.push({ x, m })
      }
      const y = top + d * step
      const wait = 300 + w * 22 + d * 30
      rects.push(`<rect class="cell" x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.max(1, size * 0.12).toFixed(1)}" ${fills[cell.level]} ${delay(wait)}/>`)
    }
    columns.push(`<g class="week" style="animation-delay:${3200 + w * 45}ms">${rects.join('')}</g>`)
  }

  const today = cells.at(-1)
  const tx = PAD + (weeks - 1) * step
  const ty = top + (cells.length - 1 - (weeks - 1) * 7) * step
  const pulse = `<rect class="pulse" x="${tx - 2}" y="${ty - 2}" width="${size + 4}" height="${size + 4}" rx="2" fill="none" stroke="${C.accent}"/>`

  const legendX = PAD + gridW
  const legend = fills
    .map((f, k) => `<rect x="${legendX - (5 - k) * 14 - 34}" y="${top + 7 * step + 23}" width="10" height="10" rx="1" ${f}/>`)
    .join('')

  const scope = rolling ? 'in the last year' : `since ${day(shown[0].date)}`
  const body = `${prompt(40, '~', 'activity')}
<text x="${PAD}" y="76" class="accent in">activity</text>
${line(PAD + gridW, 76, [[`${fmt(total)}`, 'accent'], [` contributions ${scope}`]], ` text-anchor="end" class="in"`)}
${months.map(({ x, m }) => `<text x="${x}" y="104" class="dim in" style="font-size:12px">${m}</text>`).join('')}
${columns.join('\n')}
${pulse}
<text x="${PAD}" y="${top + 7 * step + 33}" class="dim">${plural(active, 'active day')}</text>
<text x="${legendX - 5 * 14 - 40}" y="${top + 7 * step + 33}" class="dim" text-anchor="end">less</text>
${legend}
<text x="${legendX}" y="${top + 7 * step + 33}" class="dim" text-anchor="end">more</text>`

  const css = `.cell{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
.week{animation:sweep 9s ease-in-out infinite}
@keyframes sweep{0%,9%,100%{opacity:1}4%{opacity:.35}}
.pulse{animation:pulse 1.6s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:0}50%{opacity:1}}`

  const title = `GitHub activity: ${fmt(total)} contributions on ${plural(active, 'day')} ${scope}`
  return panel({ height, title, css, body })
}

/** Longest and current run of days with a contribution. Today may still be empty. */
export function streaks(days) {
  let longest = 0
  let run = 0
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  let current = 0
  let i = days.length - 1
  if (days[i]?.count === 0) i--
  for (; i >= 0 && days[i].count > 0; i--) current++
  return { current, longest }
}

/** The account in numbers, printed as `gh api` would be asked for it. */
export function statsPanel(stats, updated) {
  const { current, longest } = streaks(stats.days)
  const joined = new Date(stats.createdAt)
  const items = [
    ['repos', fmt(stats.repos)],
    ['stars', fmt(stats.stars)],
    ['followers', fmt(stats.followers)],
    ['following', fmt(stats.following)],
    ['streak', `${current}d`],
    ['longest', `${longest}d`],
  ]
  const colW = (W - 2 * PAD) / items.length
  const blocks = items
    .map(([label, value], i) => {
      const x = PAD + i * colW
      return `<g class="in" ${delay(200 + i * 90)}>
<text x="${x}" y="84" class="accent">${label}</text>
<text x="${x - 2}" y="132" class="display" style="font-size:44px">${esc(value)}</text>
</g>`
    })
    .join('\n')

  const height = 188
  const body = `${prompt(40, '~', `gh api users/${stats.login}`)}
${blocks}
<line x1="${PAD}" x2="${W - PAD}" y1="150" y2="150" stroke="${C.line}" stroke-dasharray="3 4"/>
${line(PAD, 172, [[`# joined ${MONTHS[joined.getUTCMonth()]} ${joined.getUTCFullYear()} · updated ${day(updated)} · `, 'dim'], [`github.com/${stats.login}`, 'accent']])}`

  const title = `GitHub ${stats.login}: ${items.map(([k, v]) => `${k} ${v}`).join(', ')}`
  return panel({ height, title, fonts: ['plex400', 'plex500', 'doto'], body })
}
