import { direct } from './voyage.js'
import { init, flights, mark, pick, quality, highlight, metrics } from './scene.js'
import { controls, state as s, fly, zoom, reduced } from './camera.js'
import { data, by, airports, t, path, label, img } from './travel.js'
import { $, page, icon, button, link, price, duration, get, set } from './ui.js'
const explore = page === 'explore',
  canvas = $('#view'),
  target = $('.flight select[name=id]'),
  airport = $('.flight select[name=airport]')
let active, previous
const stage = $('#stage'),
  postcard = $('#postcard'),
  intro = $('.intro')
s.lite = get('lite', s.lite)
s.paused = get('paused', reduced) || reduced
s.auto = !s.paused
s.light = +!explore
function preview(d) {
  const el = explore ? $('#preview') : postcard
  if (!el) return
  if (postcard) {
    intro.inert = !!d
    intro.style.opacity = d ? '0' : ''
    el.hidden = !d
  }
  el.innerHTML = d
    ? button('back-route', 'x', '', 'dismiss', t('Zurück', 'Back', 'Назад')) +
      '<img src="' +
      img(d) +
      '" alt="' +
      d.name +
      '"><div><small>' +
      duration(d) +
      ' · Demo</small><h3>' +
      d.name +
      '</h3><p>' +
      d.hotel +
      ' · ' +
      price(d) +
      '</p>' +
      link(
        'offers',
        label('offers') + icon('arrow-right'),
        'gold',
        d,
        '?airport=' + (airport?.value || 'FRA'),
      ) +
      '</div>'
    : ''
  if (d) {
    el.querySelector('button').onclick = () => {
      showRoute('')
      canvas.focus({ preventScroll: true })
    }
    if (!reduced && !s.paused)
      gsap.fromTo(
        el,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.52, delay: 0.24, overwrite: true },
      )
  }
}

s.home = +!explore
function tools() {
  $('#controls').innerHTML =
    button(
      'spin',
      !s.paused ? 'pause' : 'play',
      '',
      '',
      !s.paused ? t('Pause', 'Pause', 'Пауза') : t('Fortsetzen', 'Resume', 'Продовжити'),
    ) +
    button(
      'lite',
      'sliders-horizontal',
      '',
      '',
      t('Grafik reduzieren', 'Simplified graphics', 'Спрощена графіка'),
    ) +
    (explore
      ? button('in', 'plus', '', '', t('Vergrößern', 'Zoom in', 'Наблизити')) +
        button('out', 'minus', '', '', t('Verkleinern', 'Zoom out', 'Віддалити')) +
        button('night', s.night ? 'sun' : 'moon', '', '', t('Tag / Nacht', 'Day / night', 'День / ніч')) +
        button('cloud', 'cloud', '', '', t('Wolken', 'Clouds', 'Хмари')) +
        button('reset', 'rotate-ccw', '', '', t('Übersicht', 'Overview', 'Огляд'))
      : '')
  $('#controls [data-action=lite]').setAttribute('aria-pressed', String(s.lite))
  stage.classList.toggle('paused', s.paused)
}
function stop() {
  s.auto = false
}
function showRoute(id, animate = true) {
  const next = by(id)
  if (!active && next) previous = { lat: s.lat, lon: s.lon, zoom: s.zoom, auto: s.auto }
  active = next
  const start = airports[airport?.value || 'FRA']
  if (explore) {
    target.value = active?.id || ''
    history.replaceState(
      null,
      '',
      location.pathname + '?airport=' + airport.value + (active ? '&id=' + active.id : ''),
    )
  }
  if (!s.story) preview(active)
  if (active) stop()
  else s.auto = !s.paused && (previous?.auto ?? true)
  const duration = animate && !s.paused ? 1.55 : 0
  const pos = active
    ? {
        lat: active.lat,
        lon: active.lon,
        zoom: s.story ? 1.14 : explore ? 1.79 : innerWidth < 761 ? 1.16 : 1.39,
        light: 0.04,
      }
    : { lat: previous?.lat ?? 25, lon: previous?.lon ?? 24, zoom: previous?.zoom ?? 1, light: +!explore }
  if (!active) previous = null
  fly(pos, duration)
  highlight(active?.id)
  if (!metrics.ready) return
  drawRoute(start)
}
function drawRoute(start) {
  const short = ['MV', 'AE', 'MU', 'EG', 'PT', 'JP', 'US']
  const pins = active ? [active] : explore ? data : short.map(by)
  mark([
    ...pins.map((d) => ({
      label: d.name,
      action: d.id,
      lat: d.lat,
      lon: d.lon,
      featured: active || explore || ['MV', 'AE', 'PT'].includes(d.id),
    })),
    { label: airport?.value || 'FRA', action: 'start', lat: start[0], lon: start[1], featured: true },
  ])
  flights(start, active ? [active] : ['JP', 'US', 'MV', 'MU', 'AE', 'PT'].map(by))
}
function choose(id) {
  skip()
  if (id === 'start') {
    if (explore) {
      showRoute('')
      airport.focus()
    } else location.href = path('explore')
    return
  }
  if (!by(id)) return
  if (s.story || page === 'error') location.assign(path('offers', by(id)))
  else showRoute(id)
}
if (explore) target.onchange = airport.onchange = () => showRoute(target.value)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && active && !s.story && !$('dialog[open]')) showRoute('')
})
let opening, refreshStory
function skip() {
  if (!opening) return
  opening.progress(1)
  opening = null
}
function startIntro() {
  const button = $('#skip')
  if (!button || reduced || s.paused || scrollY || sessionStorage.tvArrival) {
    document.body.classList.remove('arriving')
    return
  }
  sessionStorage.tvArrival = '1'
  button.hidden = false
  document.body.classList.remove('arriving')
  button.onclick = skip
  opening = gsap
    .timeline({
      onComplete() {
        button.hidden = true
        document.body.classList.remove('arriving')
      },
    })
    .fromTo(
      s,
      { zoom: 0.19, lon: 58, arrival: 0, vapor: 0.03 },
      { zoom: 1, lon: 24, arrival: 1, vapor: 1, duration: 2.85, ease: 'power2.inOut', overwrite: true },
      0,
    )
    .fromTo('header .brand', { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.72 }, 1.06)
    .fromTo(
      '.intro>*',
      { opacity: 0, y: 36, rotateX: -12 },
      { opacity: 1, y: 0, rotateX: 0, duration: 0.66, stagger: 0.085, clearProps: 'transform,opacity' },
      1.68,
    )
    .fromTo(
      'header nav,header .actions,.rail,#controls,#markers',
      { opacity: 0 },
      { opacity: 1, duration: 0.65, clearProps: 'opacity' },
      1.87,
    )
  document.addEventListener('keydown', skip, { once: true })
  canvas.addEventListener('pointerdown', skip, { once: true })
}
function connectJourney() {
  if (!postcard) return
  refreshStory = direct({
    s,
    skip,
    select: () => ({ active, previous }),
    route: (d, saved) => {
      if (saved) {
        active = saved.active
        previous = saved.previous
      } else active = d
      highlight(active?.id)
      if (metrics.ready) drawRoute(airports.FRA)
    },
  })
}
$('#markers').onclick = (e) => {
  const el = e.target.closest('button')
  if (el) choose(el.dataset.a)
}
$('#controls').onclick = (e) => {
  const a = e.target.closest('button')?.dataset.action
  if (!a) return
  skip()

  if (a === 'spin') {
    s.paused = !s.paused
    s.auto = !s.paused && !active
    set('paused', s.paused)
    document.body.classList.toggle('still', s.paused)
    if (s.paused) gsap.getTweensOf(s).forEach((tween) => tween.progress(1))
  }
  if (a === 'lite') {
    s.lite = !s.lite
    set('lite', s.lite)
    quality()
    if (s.lite && s.zoom > 1.8) fly({ zoom: 1.8 })
  }
  if (a === 'reset') {
    previous = null
    showRoute('')
  }
  if (a === 'in' || a === 'out') zoom(a === 'in' ? 1.5 : 1 / 1.5)
  if (a === 'night') {
    const night = s.night > 0.5 ? 0 : 1
    fly({ night }, 0.72).eventCallback('onComplete', tools)
  }
  if (a === 'cloud') fly({ vapor: s.vapor > 0.5 ? 0 : 1 }, 0.6)
  if (a === 'spin' || a === 'lite') refreshStory?.()
  tools()
}
canvas.onkeydown = (e) => {
  if (s.story) return
  if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    stop()

    fly(
      {
        lat: Math.min(
          90,
          Math.max(-90, s.lat + (e.key === 'ArrowUp' ? 10 : e.key === 'ArrowDown' ? -10 : 0)),
        ),
        lon: s.lon + (e.key === 'ArrowRight' ? 10 : e.key === 'ArrowLeft' ? -10 : 0),
      },
      0.3,
    )
  }
  if (e.key === '+') zoom(1.3)
  if (e.key === '-') zoom(0.77)
}
try {
  await init()
  showRoute(target?.value, !!target?.value)
  startIntro()
  if (!postcard && !target?.value && !s.paused && !reduced) {
    gsap.fromTo(
      s,
      { zoom: 0.79, lon: 42 },
      { zoom: 1, lon: 24, duration: 2.55, ease: 'power3.out', overwrite: true },
    )
    gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.75 })
  }
  connectJourney()
  tools()
  controls(
    canvas,
    (e) => choose(pick(e)),
    (e) => {
      if (s.story) return
      let id = pick(e)
      highlight(by(id) ? id : active?.id)
      canvas.style.cursor = by(id) ? 'pointer' : 'grab'
    },
    () => {
      stop()
    },
  )
  if (!explore) canvas.onwheel = null
} catch (e) {
  document.body.classList.remove('arriving')
  if (postcard) {
    s.advance = false
    connectJourney()
  }
  if (explore) showRoute(target.value, false)
  $('#stage').classList.add('flat')
  $('#controls').textContent = t('2D-Ansicht', '2D view', '2D-мапа')
}
