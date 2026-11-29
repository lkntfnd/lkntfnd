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
  { stage: 'building', client: 'ISURVE', brief: 'Mobile shopping app on a live Shopify store' },
  { stage: 'upgrading', client: 'ATB', brief: 'Platform for Uzbekistan’s customs brokers' },
  { stage: 'upgrading', client: 'ATB TRAINING CENTRE', brief: 'Courses, tests and site under one admin panel' },
  { stage: 'live', client: 'ADAS TRADE', brief: 'Three-language site for a trade company' },
  { stage: 'live', client: 'INDUSTRONIC', brief: 'Three-language site for an equipment supplier' },
  { stage: 'live', client: 'ROLLERTECH', brief: 'Site for equipment buyers and turnkey clients' },
]
