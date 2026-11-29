// The neofetch screen: the on-stage portrait in glyphs beside the profile rows.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { profile } from './content.mjs'
import { ADVANCE, C, PAD, W, delay, esc, line, panel, prompt } from './svg.mjs'

/** The site's glyph ramp, empty to densest (lib/ascii/grids.ts). */
const RAMP = ' .:-=+*#%@'
const COLS = 88
const ROWS = 66
const LAST = RAMP.length - 1

const FRAME_W = 300
const CELL_W = FRAME_W / COLS
const CELL_H = (FRAME_W * 1.25) / ROWS
const GLYPH = CELL_W / ADVANCE
const TOP = 64
/** One pass of the bright band down the picture, as the site's stage does. */
const BAND_MS = 4200

function grid() {
  const bytes = Buffer.from(readFileSync(path.join(import.meta.dirname, 'stage.b64'), 'utf8').trim(), 'base64')
  return Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => Math.round((bytes[r * COLS + c] / 255) * LAST)))
}

/** A row as runs of one glyph each, so fainter glyphs can be drawn fainter, as on the site. */
function row(levels, r) {
  let end = levels.length
  while (end > 0 && levels[end - 1] === 0) end--
  if (!end) return ''
  let out = ''
  for (let c = 0; c < end; ) {
    const k = levels[c]
    let n = 1
    while (c + n < end && levels[c + n] === k) n++
    const run = RAMP[k].repeat(n)
    out += k ? `<tspan class="g${k}">${esc(run)}</tspan>` : run
    c += n
  }
  const y = TOP + r * CELL_H + CELL_H * 0.8
  const band = (r / ROWS) * BAND_MS
  return `<text xml:space="preserve" x="${PAD}" y="${y.toFixed(2)}" textLength="${(end * CELL_W).toFixed(2)}" lengthAdjust="spacing" class="row" style="animation-delay:${r * 14}ms,${Math.round(band)}ms">${out}</text>`
}

/** Seeded, so a rebuild changes nothing unless the picture does. */
function rng(seed) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

/** Amber glyphs that flash on the figure, like the trail the site's cursor leaves. */
function sparks(levels) {
  const rand = rng(7)
  const out = []
  for (let tries = 0; out.length < 18 && tries < 5000; tries++) {
    const r = Math.floor(rand() * ROWS)
    const c = Math.floor(rand() * COLS)
    if (levels[r][c] < 4) continue
    const x = PAD + c * CELL_W
    const y = TOP + r * CELL_H
    const glyph = RAMP[Math.min(LAST, levels[r][c] + 1 + Math.floor(rand() * 2))]
    out.push(
      `<g class="spark" style="animation-delay:${Math.round(1500 + rand() * 7000)}ms"><rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${CELL_W.toFixed(2)}" height="${CELL_H.toFixed(2)}" fill="${C.bg}"/><text x="${x.toFixed(2)}" y="${(y + CELL_H * 0.8).toFixed(2)}" class="accent" style="font-size:${GLYPH.toFixed(2)}px">${esc(glyph)}</text></g>`,
    )
  }
  return out.join('\n')
}

/** Types the tagline, holds it, erases it, again and again. SMIL, as CSS cannot step a clip. */
function typewriter(x, y) {
  const size = 14
  const char = size * ADVANCE
  const n = profile.tagline.length
  const steps = []
  const times = []
  const total = 9000
  const at = (ms, chars) => {
    times.push(ms / total)
    steps.push(chars)
  }
  for (let i = 0; i <= n; i++) at(400 + i * 95, i)
  for (let i = n - 1; i >= 0; i--) at(6200 + (n - 1 - i) * 45, i)
  at(total, 0)
  times[0] = 0
  const widths = steps.map((s) => (s * char).toFixed(2)).join(';')
  const xs = steps.map((s) => (x + s * char + 1).toFixed(2)).join(';')
  const keys = times.map((t) => t.toFixed(4)).join(';')
  return `<clipPath id="typed"><rect x="${x}" y="${y - size}" height="${size + 6}" width="0"><animate attributeName="width" dur="${total}ms" repeatCount="indefinite" calcMode="discrete" values="${widths}" keyTimes="${keys}"/></rect></clipPath>
<text x="${x}" y="${y}" style="font-size:${size}px" clip-path="url(#typed)">${esc(profile.tagline)}</text>
<rect class="cursor" x="${x}" y="${y - size + 1}" width="${(char * 0.55).toFixed(2)}" height="${size + 3}" fill="${C.fg}"><animate attributeName="x" dur="${total}ms" repeatCount="indefinite" calcMode="discrete" values="${xs}" keyTimes="${keys}"/></rect>`
}

export function hero() {
  const levels = grid()
  const right = PAD + FRAME_W + 38
  const keyW = 74
  const height = 488
  const frameBottom = TOP + ROWS * CELL_H

  let y = 222
  let i = 0
  const rows = profile.rows
    .map(([key, ...lines]) => {
      const out = lines
        .map((segments, j) => {
          const text = line(right + keyW, y + j * 22, segments, ` class="in" ${delay(900 + i * 70)}`)
          return j === 0 ? `<text x="${right}" y="${y}" class="accent in" ${delay(900 + i * 70)}>${esc(key)}</text>\n${text}` : text
        })
        .join('\n')
      y += lines.length * 22
      i++
      return out
    })
    .join('\n')

  const swatches = [C.bg, C.err, C.ok, C.accent, C.dim, C.fg, C.white]
    .map((fill, k) => `<rect x="${right + k * 30}" y="${y - 2}" width="24" height="12" rx="1" fill="${fill}" stroke="${C.line}" class="in" ${delay(1600 + k * 60)}/>`)
    .join('')

  const glyphCss = Array.from({ length: LAST }, (_, k) => `.g${k + 1}{fill-opacity:${(0.45 + (0.55 * (k + 1)) / LAST).toFixed(3)}}`).join('')

  const body = `${prompt(40, '~', 'neofetch')}
<g style="font-size:${GLYPH.toFixed(3)}px">
${levels.map(row).join('\n')}
</g>
${sparks(levels)}
<text x="${PAD}" y="${(frameBottom + 26).toFixed(1)}" class="dim" style="font-size:12px">[1/1] on stage</text>
<text x="${PAD + FRAME_W}" y="${(frameBottom + 26).toFixed(1)}" class="dim" text-anchor="end" style="font-size:12px">ismatoff.dev</text>
<text x="${right - 3}" y="118" class="display in" style="font-size:66px;letter-spacing:1px">${esc(profile.handle)}</text>
<text x="${right}" y="146" class="dim in" ${delay(200)}>${esc(profile.host)}</text>
${typewriter(right, 172)}
<line x1="${right}" x2="${W - PAD}" y1="194" y2="194" stroke="${C.line}" stroke-dasharray="3 4"/>
${rows}
${swatches}`

  const css = `${glyphCss}
.row{animation:rise .9s ease-out both,band ${BAND_MS}ms linear infinite}
@keyframes rise{from{opacity:0}to{opacity:1}}
@keyframes band{0%,7%,100%{fill:${C.fg}}3%{fill:${C.white}}}
.spark{opacity:0;animation:spark 8.5s steps(1) infinite}
@keyframes spark{0%{opacity:1}3%{opacity:0}}
.cursor{animation:blink 1.05s steps(1) infinite}
@keyframes blink{50%{opacity:0}}`

  const title = `neofetch: ${profile.handle}, ${profile.tagline}. ${profile.rows.map(([k, ...ls]) => `${k}: ${ls.map((s) => s.map(([t]) => t).join('')).join(' ')}`).join('; ')}`
  return panel({ height, title, fonts: ['plex400', 'plex500', 'doto'], css, body })
}
