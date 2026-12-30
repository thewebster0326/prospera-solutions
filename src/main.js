import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/bodoni-moda/opsz-italic.css'
import '@fontsource-variable/albert-sans/wght.css'
import { SERVICES, STAGES, idFor } from './services.js'

const WHATSAPP = '27671721885'
const $ = s => document.querySelector(s)
const whatsapp = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`

// Every link with data-ask opens WhatsApp with that message already written
for (const a of document.querySelectorAll('[data-ask]')) {
  a.href = whatsapp(a.dataset.ask)
  a.target = '_blank'
  a.rel = 'noopener'
}

/* Header: small-screen menu, and the services menu on every size */
const top = $('.top'), toggle = $('#menu-toggle')
const services = $('#services-toggle'), holder = $('.has-sub')
const wide = matchMedia('(min-width: 960px)')
const setMenu = open => {
  top.classList.toggle('menu-open', open)
  document.documentElement.classList.toggle('locked', open)
  toggle.setAttribute('aria-expanded', open)
  toggle.firstElementChild.textContent = open ? 'Close' : 'Menu'
}
const setServices = open => {
  holder.classList.toggle('open', open)
  services.setAttribute('aria-expanded', open)
}
toggle.addEventListener('click', () => setMenu(!top.classList.contains('menu-open')))
services.addEventListener('click', () => setServices(!holder.classList.contains('open')))
document.addEventListener('click', e => wide.matches && !holder.contains(e.target) && setServices(false))
holder.addEventListener('focusout', e => wide.matches && e.relatedTarget && !holder.contains(e.relatedTarget) && setServices(false))
wide.addEventListener('change', () => { setMenu(false); setServices(false) })
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (wide.matches && holder.classList.contains('open')) { setServices(false); services.focus() }
  else if (top.classList.contains('menu-open')) { setMenu(false); toggle.focus() }
})
const settle = () => top.classList.toggle('scrolled', scrollY > 40)
addEventListener('scroll', settle, { passive: true })
settle()

/* "Where are you now?" */
if ($('#stages')) {
  const root = document.documentElement.dataset.root
  const find = name => {
    for (const s of SERVICES) for (const g of s.groups) for (const [n, about] of g.items) if (n === name) return { about, href: `${root}services/${s.slug}/#${idFor(n)}` }
  }
  const showStage = () => {
    const input = $('input[name=stage]:checked'), label = input.parentElement.textContent.trim()
    $('#stage-result').replaceChildren(...STAGES[input.value].map(name => {
      const { about, href } = find(name)
      const li = document.createElement('li'), h = document.createElement('h3'), a = document.createElement('a'), p = document.createElement('p')
      a.textContent = name
      a.href = href
      p.textContent = about
      h.append(a)
      li.append(h, p)
      return li
    }))
    $('#stage-ask').href = whatsapp(`Hello Prospera. My situation: ${label.toLowerCase()}. I'd like to talk about ${STAGES[input.value].join(', ')}.`)
  }
  $('#stages').addEventListener('change', showStage)
  showStage()
}

/* Contact form: writes the WhatsApp message, stores nothing */
$('#contact-form')?.addEventListener('submit', e => {
  e.preventDefault()
  const f = new FormData(e.target), extra = f.get('message').trim()
  const text = `Hello Prospera, my name is ${f.get('name').trim()}. I'd like to talk about ${f.get('topic')}.${extra ? `\n\n${extra}` : ''}`
  open(whatsapp(text), '_blank', 'noopener')
})

$('#year').textContent = new Date().getFullYear()

/* The footer's gold sweep draws itself the first time it's seen */
const sweep = $('.foot-sweep')
sweep.classList.add('waiting')
new IntersectionObserver(([e], io) => {
  if (e.isIntersecting) { sweep.classList.remove('waiting'); io.disconnect() }
}, { threshold: 0.4 }).observe($('.foot-mark'))

/* 3D scenes. Each loads as it comes near the screen; without WebGL the page simply reads without them. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
function scene (selector, start) {
  const canvas = $(selector)
  if (!canvas) return
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return
    near.disconnect()
    try {
      await start(canvas)
      canvas.parentElement.classList.add('ready')
    } catch (err) {
      canvas.parentElement.classList.add('unavailable')
      console.warn('3D scene unavailable', err)
    }
  }, { rootMargin: '500px 0px' })
  near.observe(canvas.parentElement)
}
scene('#sculpture', async canvas => {
  const { createSculpture } = await import('./sculpture.js'), panels = [...document.querySelectorAll('[data-pose]')]
  createSculpture(canvas, panels, { still, opening: panels.length > 1 }) // only the home page plays the opening
})
scene('#turntable', async canvas => (await import('./scenes.js')).createTurntable(canvas, { still, inputs: [...document.querySelectorAll('input[name=stage]')] }))
scene('#temple', async canvas => (await import('./scenes.js')).createTemple(canvas, { still, items: [...document.querySelectorAll('.values > div')] }))
scene('#coin', async canvas => (await import('./scenes.js')).createCoin(canvas, { still }))
