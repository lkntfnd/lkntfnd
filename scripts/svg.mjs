// Shared pieces for every panel: the site's palette, its fonts and the terminal frame.
import { readFileSync } from 'node:fs'
import path from 'node:path'

export const W = 840
export const PAD = 28

/** ismatoff.dev's colour tokens (app/globals.css). */
export const C = {
  bg: '#0b0e14',
  fg: '#cfd4e0',
  dim: '#7d86a3',
  accent: '#ffb454',
  ok: '#9ad6a0',
  err: '#ff7b72',
  white: '#ffffff',
  line: 'rgba(207,212,224,0.18)',
}

/** IBM Plex Mono draws every glyph 0.6em wide. */
export const ADVANCE = 0.6

const fontDir = path.join(import.meta.dirname, 'fonts')
const fonts = {
  plex400: { family: 'plex', weight: 400, file: 'ibm-plex-mono-latin-400-normal.woff2' },
  plex500: { family: 'plex', weight: 500, file: 'ibm-plex-mono-latin-500-normal.woff2' },
  doto: { family: 'doto', weight: 900, file: 'doto-latin-900-normal.woff2' },
}

/** Fonts go inside the SVG: GitHub serves it as an image, which may not fetch anything. */
function fontFaces(names) {
  return names
    .map((name) => {
      const f = fonts[name]
      const data = readFileSync(path.join(fontDir, f.file)).toString('base64')
      return `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${data}) format('woff2')}`
    })
    .join('')
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const MONO = `plex,ui-monospace,'SF Mono',Menlo,Consolas,monospace`
const DISPLAY = `doto,${MONO}`

/** A panel: the site's dark screen with a hairline border, sized to its content. */
export function panel({ height, title, fonts: use = ['plex400', 'plex500'], css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fontFaces(use)}
text{font-family:${MONO};font-size:13px;fill:${C.fg}}
.dim{fill:${C.dim}}.accent{fill:${C.accent}}.ok{fill:${C.ok}}.white{fill:${C.white}}.b{font-weight:500}
.display{font-family:${DISPLAY};font-weight:900;fill:${C.white}}
.in{animation:in .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
${css}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
${body}
</svg>
`
}

/** `visitor@ismatoff:<path>$ <command>`, as every screen of the site opens. */
export const prompt = (y, where, command) =>
  `<text x="${PAD}" y="${y}" class="b"><tspan class="accent">visitor@ismatoff:${esc(where)}$ </tspan>${esc(command)}</text>`

/** Text made of `[text, class?]` segments, so one line can mix colours. */
export const line = (x, y, segments, attrs = '') =>
  `<text x="${x}" y="${y}"${attrs}>${segments.map(([t, cls]) => (cls ? `<tspan class="${cls}">${esc(t)}</tspan>` : esc(t))).join('')}</text>`

export const delay = (ms) => `style="animation-delay:${Math.round(ms)}ms"`
