// The work list and the GitHub numbers.
import { work } from './content.mjs'
import { C, PAD, W, delay, esc, line, panel, prompt } from './svg.mjs'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmt = (n) => n.toLocaleString('en-US')
const day = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** `ls ~/work`: one line per case, status first. */
export function workPanel() {
  const count = (stage) => work.filter((c) => c.stage === stage).length
  const ROW = 26
  const top = 104
  const height = top + (work.length - 1) * ROW + 30
  const clientX = PAD + 13 * 7.8
  const briefX = clientX + 22 * 7.8

  const rows = work
    .map((c, i) => {
      const y = top + i * ROW
      return `<g class="in" ${delay(400 + i * 90)}>
<text x="${PAD}" y="${y}" class="${c.stage === 'live' ? 'ok' : 'dim'}">[${esc(c.stage)}]</text>
<text x="${clientX}" y="${y}" class="b">${esc(c.client)}</text>
<text x="${briefX}" y="${y}">${esc(c.brief)}</text>
</g>`
    })
    .join('\n')

  const body = `${prompt(40, '~/work', 'ls')}
${line(PAD, 70, [[`total ${work.length}: `, 'dim'], [`${count('live')} live`, 'ok'], [`, ${count('upgrading')} upgrading, ${count('building')} building`, 'dim']], ` class="in" ${delay(200)}`)}
${rows}`

  const title = `ls ~/work: ${work.map((c) => `[${c.stage}] ${c.client}: ${c.brief}`).join('; ')}`
  return panel({ height, title, body })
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
