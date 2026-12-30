import '@fontsource/marcellus/latin-400.css'
import '@fontsource-variable/albert-sans/wght.css'
import './style.css'

const WHATSAPP = '27671721885'
const $ = s => document.querySelector(s)
const whatsapp = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`

// Every link with data-ask opens WhatsApp with that message already written
for (const a of document.querySelectorAll('[data-ask]')) {
  a.href = whatsapp(a.dataset.ask)
  a.target = '_blank'
  a.rel = 'noopener'
}

/* Menu on small screens */
const menu = $('#menu'), toggle = $('#menu-toggle')
const setMenu = open => {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', open)
  toggle.textContent = open ? 'Close' : 'Menu'
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')))
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false))
addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus() }
})

/* "Where are you now?": picks from the services already listed on the page */
const STAGES = {
  starting: ['Income Protection', 'Funeral Cover', 'Motor Vehicle Insurance', 'Retirement Annuities'],
  family: ['Life Cover', 'Severe Illness Cover', 'Homeowners Insurance', 'Will Drafting and Estate Planning'],
  business: ['Business Insurance', 'Business Interruption Cover', 'Commercial Motor Insurance', 'Public Liability Cover'],
  retiring: ['Pension and Retirement Fund Transfers', 'Preservation Funds', 'Endowment Investments', 'Beneficiary and Legacy Planning'],
  estate: ['Deceased Estate Support', 'Estate Administration Assistance']
}
const about = new Map([...document.querySelectorAll('.services dt')].map(dt => [dt.textContent.trim(), dt.nextElementSibling.textContent.trim()]))
const result = $('#stage-result'), ask = $('#stage-ask')
function showStage () {
  const input = $('input[name=stage]:checked'), label = input.parentElement.textContent.trim()
  result.replaceChildren(...STAGES[input.value].map(name => {
    const li = document.createElement('li'), h = document.createElement('h3'), p = document.createElement('p')
    h.textContent = name
    p.textContent = about.get(name) ?? ''
    li.append(h, p)
    return li
  }))
  ask.href = whatsapp(`Hello Prospera. My situation: ${label.toLowerCase()}. I'd like to talk about ${STAGES[input.value].join(', ')}.`)
}
$('#stages').addEventListener('change', showStage)
showStage()

/* Contact form: writes the WhatsApp message, stores nothing */
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault()
  const f = new FormData(e.target), extra = f.get('message').trim()
  const text = `Hello Prospera, my name is ${f.get('name').trim()}. I'd like to talk about ${f.get('topic')}.${extra ? `\n\n${extra}` : ''}`
  open(whatsapp(text), '_blank', 'noopener')
})

$('#year').textContent = new Date().getFullYear()

/* The 3D mark. The flat logo stays in place if WebGL isn't available. */
const canvas = $('#sculpture')
import('./sculpture.js')
  .then(({ createSculpture }) => {
    createSculpture(canvas, [...document.querySelectorAll('[data-pose]')], { still: matchMedia('(prefers-reduced-motion: reduce)').matches })
    canvas.parentElement.classList.add('ready')
  })
  .catch(err => console.warn('3D logo unavailable, showing the flat one.', err))
