import { defineConfig } from 'vite'
import { globSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PARTS, SWEEP_INNER, SWEEP_OUTER } from './src/emblem.js'
import { SERVICES, idFor } from './src/services.js'

// Set SITE when building for another address, e.g. the client's own domain (see README)
const SITE = process.env.SITE || 'https://thewebster0326.github.io/prospera-solutions/'
const pages = ['index.html', ...globSync('{services,about,contact}/**/index.html')].map(p => p.replaceAll('\\', '/'))
const partial = name => readFileSync(resolve('partials', `${name}.html`), 'utf8')
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

/* The logo with only one part in colour: used in the menu and wherever services are listed */
const poly = pts => pts.map(p => p.join(' ')).join('L')
const SWEEP = `M${poly(SWEEP_OUTER)}L${poly([...SWEEP_INNER].reverse())}Z`
function icon (part) {
  const on = (p, color) => part === p || part === 'all' ? color : '#c3cfdb'
  const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`
  return '<svg class="icon" viewBox="345 128 402 340" aria-hidden="true">' +
    path(PARTS.pillarTop + PARTS.pillarBase, on('pillar', '#0b2a4a')) +
    path(PARTS.bar1 + PARTS.bar2, on('bars', '#0b2a4a')) + path(PARTS.bar3, on('bars', '#b8923f')) +
    path(SWEEP + PARTS.arrowHead, on('sweep', '#b8923f')) + '</svg>'
}

/* Footer: the full-width wordmark with the logo's sweep running through it */
const LETTERS = readFileSync(resolve('public/wordmark.svg'), 'utf8').match(/ d="([^"]+)"/)[1]
const RIBBON = 'M6 96C120 196 640 176 936 -30L944 -20C660 214 96 226 6 96Z'
const HEAD = 'M978 -62L914 -40L934 -29L945 -19L954 4Z'
const footMark = () => `<svg class="foot-mark" viewBox="0 -66 982 262" aria-hidden="true">
    <defs>
      <linearGradient id="foot-letters" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3f76ad"/><stop offset="1" stop-color="#123a63"/></linearGradient>
      <linearGradient id="foot-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="980" y2="0"><stop stop-color="#8d6826"/><stop offset=".35" stop-color="#e8cd92"/><stop offset=".6" stop-color="#b8923f"/><stop offset="1" stop-color="#efd9a6"/></linearGradient>
    </defs>
    <path fill="url(#foot-letters)" fill-rule="evenodd" d="${LETTERS}"/>
    <g class="foot-sweep" fill="url(#foot-gold)"><path class="gap" d="${RIBBON}${HEAD}"/><path d="${RIBBON}${HEAD}"/></g>
  </svg>`

const items = s => s.groups.flatMap(g => g.items)
const serviceLinks = (skip, tag = 'h3') => SERVICES.filter(s => s.slug !== skip).map(s =>
  `<li><a href="{{root}}services/${s.slug}/" data-page="services/${s.slug}/">${icon(s.part)}<span><${tag}>${s.name}</${tag}><span class="small">${s.short}</span></span></a></li>`).join('')

const homePanels = () => SERVICES.map(s => `
  <section class="panel" data-pose="${s.pose}" id="${s.slug}">
    <div class="copy">
      <h2>${s.name}</h2>
      <p class="lead">${s.home}</p>
      <ul class="names">${items(s).map(([n]) => `<li><a href="{{root}}services/${s.slug}/#${idFor(n)}">${n}</a></li>`).join('')}</ul>
      <a class="button" href="{{root}}services/${s.slug}/">Explore ${s.name.toLowerCase()}</a>
    </div>
  </section>`).join('')

function servicePage (slug) {
  const s = SERVICES.find(x => x.slug === slug), topic = s.name.toLowerCase()
  return `
  <div class="stage short">
    <div class="stage-view" aria-hidden="true"><img class="flat" src="/emblem.svg" alt=""><canvas id="sculpture"></canvas></div>
    <div class="panels"><section class="panel hero" data-pose="${s.pose}"><div class="copy">
      <h1>${s.name}</h1>
      <p class="lead">${s.lead}</p>
      <p class="actions"><a class="button" data-ask="Hello Prospera. I'd like to talk about ${topic}." href="{{root}}contact/">Ask on WhatsApp</a><a class="text-link" href="#cover">See what's included</a></p>
    </div></section></div>
  </div>
  <section class="products" id="cover"><div class="wrap">
    ${s.groups.map(g => `${g.name ? `<h2>${g.name}</h2>` : `<h2>What we can help with</h2>`}
    <dl>${g.items.map(([n, a, b]) => `<div id="${idFor(n)}"><dt>${n}</dt><dd><p class="first">${a}</p><p>${b}</p></dd></div>`).join('')}</dl>`).join('')}
  </div></section>
  <section class="faqs"><div class="wrap">
    <h2>Good questions to start with</h2>
    <div>${s.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div></section>
  <section class="more"><div class="wrap"><h2>Our other services</h2><ul class="service-list">${serviceLinks(slug)}</ul></div></section>`
}

const shared = {
  name: 'prospera-pages',
  configureServer: s => {
    s.watcher.add(resolve('partials'))
    s.watcher.on('change', f => f.includes('partials') && s.ws.send({ type: 'full-reload' }))
  },
  transformIndexHtml: {
    order: 'pre',
    handler (html, { path }) {
      const here = path.replace(/^\//, '').replace(/index\.html$/, '')
      const root = '../'.repeat(here.split('/').length - 1) || './'
      const service = SERVICES.find(s => here === `services/${s.slug}/`)
      if (service) html = partial('service').replaceAll('{{service-title}}', service.title).replace('{{service-desc}}', esc(service.lead))
      const title = html.match(/<title>(.*?)<\/title>/)[1], desc = html.match(/name="description" content="(.*?)"/)[1]
      return html
        .replace(/<!-- @(\w+) -->/g, (_, n) => partial(n))
        .replace('<!-- service-page -->', () => servicePage(service.slug))
        .replace('<!-- home-services -->', homePanels)
        .replace('<!-- foot-mark -->', footMark)
        .replaceAll('<!-- service-links -->', () => serviceLinks())
        .replaceAll('<!-- service-links-plain -->', () => SERVICES.map(s => `<li><a href="{{root}}services/${s.slug}/">${s.name}</a></li>`).join(''))
        .replaceAll(`data-page="${here}"`, 'aria-current="page"')
        .replaceAll(`data-section="${here.split('/')[0]}"`, 'data-current')
        .replaceAll('{{root}}', root).replaceAll('{{url}}', SITE + here).replaceAll('{{site}}', SITE)
        .replaceAll('{{title}}', title).replaceAll('{{desc}}', desc)
    }
  }
}

// Relative base so the build works on GitHub Pages and on the client's own domain.
export default defineConfig({
  base: './',
  plugins: [shared],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: Object.fromEntries(pages.map(p => [p.replace(/\/?index\.html$/, '').replaceAll('/', '-') || 'home', resolve(p)])) }
  }
})
