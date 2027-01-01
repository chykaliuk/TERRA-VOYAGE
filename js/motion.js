import { $, $$, get } from './ui.js'

export function motion() {
  const tabs = $$('.step button'),
    photos = $$('.portfolio img')
  function display(i) {
    tabs.forEach((tab, j) => {
      tab.setAttribute('aria-expanded', String(i === j))
      tab.nextElementSibling.hidden = i !== j
      photos[j].dataset.depth = (j - i + 3) % 3
    })
    ScrollTrigger.refresh()
  }
  tabs.forEach((tab, i) => (tab.onclick = () => display(i)))
  if (tabs.length) display(0)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || get('paused', false)) return
  gsap.registerPlugin(ScrollTrigger)
  if ($('.thread')) {
    gsap.fromTo(
      '.thread path',
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        scrollTrigger: { trigger: '.itineraries', start: 'top 89%', end: 'center 39%', scrub: 0.38 },
      },
    )
    gsap.fromTo(
      '.finale img',
      { scale: 1.26, yPercent: -6 },
      {
        scale: 1.06,
        yPercent: 2,
        scrollTrigger: { trigger: '.finale', start: 'top bottom', end: 'bottom 68%', scrub: 0.4 },
      },
    )
    gsap.from('.portfolio img', {
      scrollTrigger: { trigger: '.studio', start: 'top 80%', once: true },
      x: -48,
      rotate: -10,
      opacity: 0,
      duration: 0.85,
      stagger: 0.09,
      clearProps: 'transform,rotate,opacity',
    })
  }
  if ($('.panorama')) {
    gsap.from('.panorama h1', { y: 35, opacity: 0, duration: 0.85 })
    gsap.fromTo(
      '.panorama img',
      { yPercent: -4 },
      {
        yPercent: 5,
        scrollTrigger: { trigger: '.panorama', start: 'top top', end: 'bottom top', scrub: 0.5 },
      },
    )
  }
  const intro = $$('.inner>h1')
  if (intro.length)
    gsap.from(intro, {
      opacity: 0,
      y: 24,
      duration: 0.85,
      stagger: 0.11,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  for (const title of $$('.section-title')) {
    gsap.from(title, {
      scrollTrigger: { trigger: title, start: 'top 96%', once: true },
      clipPath: 'inset(0 0 100% 0)',
      y: 15,
      duration: 0.78,
      ease: 'power3.out',
      clearProps: 'clipPath,transform',
    })
  }
  for (const group of $$('.grid,.itineraries')) {
    const cards = [...group.children].filter((c) => c.tagName !== 'svg')
    if (!cards.length) continue
    ScrollTrigger.batch(cards, {
      start: 'top 98%',
      once: true,
      onEnter: (items) =>
        gsap.from(items, {
          y: 32,
          scale: 0.966,
          opacity: 0.2,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }),
    })
  }
  if (matchMedia('(pointer:fine)').matches) {
    let last
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.card,.itinerary')
      if (last && last !== card) last.style.transform = ''
      last = card
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--cx', ((e.clientX - r.left) / r.width) * 100 + '%')
      card.style.setProperty('--cy', ((e.clientY - r.top) / r.height) * 100 + '%')
      card.style.transform =
        'perspective(900px) rotateY(' +
        ((e.clientX - r.left) / r.width - 0.5) * 7 +
        'deg) rotateX(' +
        (0.5 - (e.clientY - r.top) / r.height) * 6 +
        'deg)'
    })
  }
  for (const summary of $$('details summary')) {
    const details = summary.parentElement
    let anim
    summary.onclick = (e) => {
      e.preventDefault()
      if (anim) return
      const open = details.open
      const start = details.offsetHeight
      details.open = !open
      const end = details.offsetHeight
      details.open = true
      anim = details.animate([{ height: start + 'px' }, { height: end + 'px' }], {
        duration: 330,
        easing: 'cubic-bezier(.22,.7,.3,1)',
      })
      anim.onfinish = () => {
        details.open = !open
        anim = null
      }
    }
  }
}
