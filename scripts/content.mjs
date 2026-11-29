// What the panels say. Mirrors the home and work screens of ismatoff.dev; edit facts here.

export const login = 'lkntfnd'

/** The board starts here, as the site's does, until this date is more than a year old. */
export const since = '2026-06-01'

export const profile = {
  handle: 'lkntfnd',
  host: 'lk@ismatoff-dev',
  tagline: 'I can make it happen',
  rows: [
    ['role', [['CTO at '], ['Bitmason', 'accent'], [', a software studio']]],
    ['where', [['Tashkent, Uzbekistan '], ['· GMT+5', 'dim']]],
    ['about', [['Product engineer. System design, native and web']], [['applications, custom platforms and more.']]],
    ['stack', [['Flutter, Python (Flask, Django), Next.js and']], [['React, PostgreSQL. '], ['all of it', 'accent']]],
    ['code', [['TypeScript, Python, Go']]],
    ['work', [['6 client cases, 3 live.']]],
    ['writing', [['19 posts on the Bitmason blog.']]],
    ['web', [['ismatoff.dev', 'accent']]],
  ],
}

/** Largest engagement first, as the work screen orders them. */
export const work = [
  { stage: 'building', client: 'ISURVE', where: 'Online retail, Georgia', title: 'A mobile shopping app on a live Shopify store', stack: 'Flutter, Flask, PostgreSQL, Redis, React' },
  { stage: 'upgrading', client: 'ATB', where: 'Customs brokerage, Uzbekistan', title: 'One platform for Uzbekistan’s Association of Customs Brokers', stack: 'TypeScript, Python, Django' },
  { stage: 'upgrading', client: 'ATB TRAINING CENTRE', where: 'Professional training, Uzbekistan', title: 'A training centre’s site, courses and tests under one admin panel', stack: 'Python, Django, TypeScript' },
  { stage: 'live', client: 'ADAS TRADE', where: 'Trade and logistics, Uzbekistan', title: 'A three-language site for a trade and customs company', stack: 'Next.js, React, TypeScript, Tailwind CSS, GSAP' },
  { stage: 'live', client: 'INDUSTRONIC', where: 'Industrial equipment supply, Uzbekistan', title: 'A three-language site for an industrial equipment supplier', stack: 'Next.js, React, TypeScript, Tailwind CSS' },
  { stage: 'live', client: 'ROLLERTECH', where: 'Industrial supply and engineering, Uzbekistan', title: 'One site for equipment buyers and turnkey clients', stack: 'Next.js, React, TypeScript, Tailwind CSS' },
]
