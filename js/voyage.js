import { by, t, tr, label, img } from './travel.js'
import { $, $$, price, duration, city, icon, link } from './ui.js'

export const stops = ['IT', 'JP', 'EG', 'US'].map(by)
const regions = [
  'Europa|Europe|Європа',
  'Asien|Asia|Азія',
  'Afrika|Africa|Африка',
  'Nordamerika|North America|Північна Америка',
]
const names = () => [
  t('Orbit', 'Orbit', 'Орбіта'),
  t('Routen', 'Routes', 'Маршрути'),
  ...stops.map((d) => d.name),
  label('offers'),
]
export function sequence() {
  const atlas =
    '<div class="atlas"><h2>' +
    t('Entdecken Sie die Welt', 'Discover the world', 'Відкрийте світ') +
    '</h2><div>' +
    stops
      .map(
        (d, i) =>
          '<button data-go="' +
          (i + 2) +
          '"><img loading="lazy" src="' +
          img(d) +
          '" alt="">' +
          city(d) +
          '</button>',
      )
      .join('') +
    '</div></div>'
  const stories = stops
    .map(
      (d, i) =>
        '<article class="scene-copy" data-stop="' +
        d.id +
        '"><div class="eyebrow"><i></i>' +
        tr(regions[i]) +
        ' / ' +
        d.name +
        '</div><h2>' +
        city(d) +
        '</h2><p>' +
        tr(d.desc) +
        '</p><small>' +
        duration(d) +
        ' · ' +
        price(d) +
        ' · Demo</small><div class="actions">' +
        link('offers', label('offers') + icon('arrow-right'), 'gold', d) +
        link('book', label('book'), 'outline', null, '?id=' + d.id) +
        '</div></article>',
    )
    .join('')
  const rail =
    '<nav class="rail"><button data-next>' +
    icon('arrow-right') +
    '<span></span></button><div>' +
    names()
      .map(
        (name, i) => '<button data-go="' + i + '" title="' + name + '" aria-label="' + name + '"></button>',
      )
      .join('') +
    '</div><button data-go="6">' +
    icon('search') +
    t('Reisesuche', 'Trip search', 'Пошук туру') +
    '</button></nav>'
  return (
    atlas +
    stories +
    rail +
    '<button id="skip" hidden>' +
    t('Intro überspringen', 'Skip intro', 'Пропустити вступ') +
    ' ↗</button>'
  )
}
export function landscapes() {
  return (
    '<div class="landscapes">' +
    stops
      .map(
        (d) =>
          '<img data-land="' +
          d.id +
          '" loading="lazy" src="' +
          img(d) +
          '" alt="' +
          city(d) +
          ' · ' +
          d.name +
          '">',
      )
      .join('') +
    '</div>'
  )
}
export function finale() {
  return (
    '<section class="finale"><img loading="lazy" src="' +
    img(by('MV')) +
    '" alt="' +
    by('MV').name +
    '"><div><small>TERRA VOYAGE</small><h2>' +
    t('Wohin zieht es Sie?', 'Where will you go?', 'Куди мрієте вирушити?') +
    '</h2>' +
    link('book', label('book') + icon('arrow-up-right'), 'gold') +
    '</div></section>'
  )
}
const clamp = (v) => Math.max(0, Math.min(1, v))
function ease(v) {
  v = clamp(v)
  return v * v * (3 - 2 * v)
}
export function direct({ s, route, select, skip }) {
  const wrap = $('#voyage'),
    hero = $('.hero'),
    intro = $('.intro'),
    atlas = $('.atlas'),
    photos = $$('[data-land]'),
    copies = $$('[data-stop]'),
    rail = $$('.rail [data-go]'),
    next = $('[data-next]'),
    postcard = $('#postcard')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let last = -1,
    original,
    origin,
    progress,
    prev
  const titles = names()
  const sticky = $('footer .sticky')
  if (sticky) sticky.dataset.base = sticky.href
  new IntersectionObserver(([entry]) => {
    if (!sticky) return
    sticky.href =
      entry.isIntersecting && last >= 2
        ? copies[last - 2].querySelector('.outline').href
        : sticky.dataset.base
  }).observe(wrap)
  let navigation, settleTimer, gestureStart, direction
  // Finish a gesture inside the story without capturing native scrolling.
  function beginGesture(event) {
    gestureStart = progress.progress * 5.65
    direction = Math.sign(event.deltaY || 0)
  }
  for (const event of ['wheel', 'touchstart']) addEventListener(event, beginGesture, { passive: true })
  addEventListener('scrollend', () => {
    if (gestureStart == null) return
    const start = gestureStart
    gestureStart = null
    if (navigation || reduced || s.paused) return
    const y = scrollY
    settleTimer = setTimeout(() => {
      if (scrollY !== y || navigation) return
      const k = progress.progress * 5.65
      if (k <= 0 || k >= 5 || Math.abs(k - Math.round(k)) < 0.015) return
      const forward = direction ? direction > 0 : k > start
      const stop = forward ? Math.ceil(k - 0.075) : Math.floor(k + 0.075)
      go(stop)
    }, 190)
  })
  function cancelNavigation() {
    clearTimeout(settleTimer)
    navigation?.kill()
    navigation = null
  }
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
    addEventListener(event, cancelNavigation, { passive: true })
  function go(i) {
    gestureStart = null
    skip()
    cancelNavigation()
    const to =
      i === 6
        ? $('#selection').getBoundingClientRect().top + scrollY - 12
        : progress.start + (i / 5.65) * (progress.end - progress.start)
    if (reduced || s.paused) {
      window.scrollTo({ top: to, behavior: 'instant' })
      return
    }
    const cursor = { y: scrollY }
    const distance = Math.abs(to - scrollY) / innerHeight
    navigation = gsap.to(cursor, {
      y: to,
      duration: Math.min(2.35, 0.35 + distance * 1.12),
      ease: 'sine.inOut',
      onUpdate: () => window.scrollTo({ top: cursor.y, behavior: 'instant' }),
      onComplete: () => {
        navigation = null
      },
    })
  }
  for (const el of $$('[data-go]')) el.onclick = () => go(+el.dataset.go)
  next.onclick = () => go(Math.min(6, last + 1))
  const mix = (a, b, f) => a + (b - a) * f
  const frames = [
    null,
    { lat: 32, lon: 24, zoom: 1.55, light: 0.88 },
    ...stops.map((d, j) => ({ lat: d.lat, lon: d.lon, zoom: 1, light: [0.3, 0.51, 0.18, 0.39][j] })),
  ]
  const markers = $('#markers'),
    stage = $('#stage')
  const phase = (x, start, end) => ease((x - start) / (end - start))
  // Crossfade the upper image over an opaque lower image. Never expose a black frame.
  const photoAlpha = new Array(photos.length).fill(-1)
  function backdrop(k) {
    for (let j = 0; j < photos.length; j++) {
      const opacity = phase(k - j, 1.2, 1.8) * (1 - phase(k - j, 2.81, 2.96)) * (1 - phase(k, 5.25, 5.65))
      if (opacity === photoAlpha[j]) continue
      photos[j].style.opacity = opacity
      photoAlpha[j] = opacity
    }
  }
  for (const photo of photos) {
    photo.loading = 'eager'
    photo.decoding = 'async'
    photo.decode().catch(() => {})
  }
  let target = 0,
    current = 0
  function paint(value) {
    const p = value * 5.65
    if (p === prev) return
    prev = p
    if (p > 0) skip()
    if (!original && p > 0) {
      gsap.killTweensOf(s)
      original = select()
      origin = { lat: s.lat, lon: s.lon, zoom: s.zoom, light: s.light, auto: s.auto }
      frames[0] = origin
    }
    const i = Math.min(5, Math.round(p))
    const quiet = reduced || s.paused
    const k = quiet ? i : p
    const distance = Math.abs(k - i)
    // Text leaves first. Hide pins, routes and borders before the camera moves.
    const copyAlpha = 1 - phase(distance, 0.04, 0.17)
    const pins = 1 - phase(distance, 0.1, 0.215)
    const labelAlpha = i === 1 ? 1 - phase(distance, 0.07, 0.29) : copyAlpha
    backdrop(k)
    if (last !== i) {
      hero.dataset.scene = i
      if (sticky) sticky.href = i >= 2 ? copies[i - 2].querySelector('.outline').href : sticky.dataset.base
      for (const [j, copy] of copies.entries()) {
        copy.inert = i !== j + 2
        copy.hidden = i !== j + 2
      }
      atlas.inert = i !== 1
      atlas.hidden = i !== 1
      intro.inert = i !== 0 || !!original?.active
      if (postcard) postcard.inert = i !== 0
      rail.forEach((el) => el.setAttribute('aria-current', String(+el.dataset.go === i)))
      next.querySelector('span').textContent = '0' + (i + 1) + ' / 07　' + titles[i]
      last = i
      if (p > 0) route(stops[i - 2], i === 0 ? original : null)
    }
    markers.style.opacity = pins
    markers.inert = pins < 0.6
    stage.style.setProperty('--blend', i >= 2 ? pins : 0)
    if (p === 0) {
      if (original) {
        route(null, original)
        Object.assign(s, origin)
        original = null
      }
      s.story = false
      s.path = null
      intro.style.transform = ''
      if (!intro.inert) intro.style.opacity = ''
      postcard.style.visibility = ''
      postcard.style.opacity = ''
      return
    }
    s.story = true
    s.auto = false
    const a = Math.min(5, Math.floor(k)),
      b = Math.min(5, a + 1)
    const f = phase(k - a, 0.22, 0.78)
    const from = frames[a],
      to = frames[b]
    const arc = Math.sin(f * Math.PI)
    s.lat = mix(from.lat, to.lat, f) + arc * (a === 0 ? 0 : 6)
    s.lon = from.lon + (((((to.lon - from.lon) % 360) + 540) % 360) - 180) * f
    s.light = mix(from.light, to.light, f)
    const wide = phase(k, 0.015, 0.9)
    const land = phase(k, 1.19, 1.78)
    s.zoom = mix(from.zoom, to.zoom, a === 0 ? wide : f)
    const retreat = quiet ? 0 : phase(p, 5.22, 5.65)
    s.path = { wide, land, retreat, visible: pins, p: k }
    intro.style.opacity = intro.inert ? '0' : 1 - phase(k, 0.04, 0.41)
    intro.style.transform = 'translate3d(0,' + -wide * 72 + 'px,0)'
    postcard.style.visibility = i ? 'hidden' : ''
    if (!postcard.hidden) postcard.style.opacity = copyAlpha
    if (i === 1) {
      const alpha = k < 1 ? phase(k, 0.53, 0.95) : labelAlpha
      atlas.inert = alpha < 0.3
      atlas.style.opacity = alpha
      atlas.style.transform = 'translate3d(0,' + (1 - alpha) * (k < 1 ? 32 : -22) + 'px,0)'
    }
    if (i >= 2) {
      const copy = copies[i - 2]
      copy.inert = copyAlpha < 0.35
      copy.style.opacity = copyAlpha
      copy.style.transform = 'translate3d(0,' + (1 - copyAlpha) * 23 + 'px,0)'
    }
  }
  // Sample scroll in the same frame as the globe. Smooth wheel increments without queuing flights.
  const hasRenderer = !stage.classList.contains('flat') && s.advance !== false
  function seek(self) {
    target = self.progress
    if (target > 0) skip()
    if (!hasRenderer || reduced || s.paused || navigation || Math.abs(target - current) > 0.265) {
      current = target
      paint(current)
    }
  }
  s.advance = (dt) => {
    if (current === target) return
    const delta = target - current
    current = Math.abs(delta) < 0.00025 ? target : current + delta * (1 - Math.exp(-dt * 15))
    paint(current)
  }
  gsap.registerPlugin(ScrollTrigger)
  progress = ScrollTrigger.create({
    trigger: wrap,
    start: 'top top',
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: seek,
    onRefresh: seek,
  })
  current = target = progress.progress
  paint(current)
  return () => {
    prev = undefined
    current = target = progress.progress
    paint(current)
  }
}
