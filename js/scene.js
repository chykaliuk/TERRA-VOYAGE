import { maps } from './maps.js'
import { pathFlight, disposeBody } from './flight.js'
import * as T from './vendor/three.js'
import { state as s, step, reduced } from './camera.js'
import { point, rad, geometry, boundaries, outline, lookup } from './geo.js'
const $ = (id) => document.getElementById(id)
let w = 0,
  h = 0,
  visible = true
const camera = new T.PerspectiveCamera(30, 1, 0.01, 100),
  scene = new T.Scene(),
  earth = new T.Group()
const uniforms = {},
  ray = new T.Raycaster()
let renderer,
  sphere,
  selected,
  focus,
  atlas,
  elapsed = 0,
  last = 0,
  frames = 0,
  sample = 0
let px = 0,
  py = 0,
  mx = 0,
  my = 0,
  targets = [],
  routes = [],
  raf = 0,
  disposed = false
const projected = new T.Vector3(),
  surface = new T.Sphere(new T.Vector3(), 1)
export const metrics = { distance: 0, ready: false }
export function quality() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, s.lite ? 0.82 : w < 761 ? 1.24 : 1.55))
  renderer.setSize(w, h, false)
  $('stage').classList.toggle('lite', s.lite)
  $('controls').querySelector('[data-action=lite]')?.setAttribute('aria-pressed', String(s.lite))
}
function stars() {
  const canvas = $('stars'),
    sw = (canvas.width = w * 1.5),
    sh = (canvas.height = h * 1.5),
    c = canvas.getContext('2d')
  for (let i = 0; i < (sw * sh) / 340; i++) {
    const x = Math.random() * sw,
      y = Math.random() * sh,
      k = Math.random() ** 8
    c.fillStyle = 'rgba(201,222,255,' + (0.12 + k * 0.78) + ')'
    c.beginPath()
    c.arc(x, y, 0.32 + k * 0.95, 0, 7)
    c.fill()
    if (k > 0.96) {
      let g = c.createRadialGradient(x, y, 0, x, y, 7)
      g.addColorStop(0, '#91bbff60')
      g.addColorStop(1, '#2464ff00')
      c.fillStyle = g
      c.fillRect(x - 7, y - 7, 14, 14)
    }
  }
}
function resize() {
  w = $('stage').clientWidth
  h = $('stage').clientHeight
  stars()
  if (!renderer) return
  quality()
}
const routeCache = new Map()
let currentLeg
export function flights(start, list) {
  const key = start[0] + ':' + list.map((d) => d.id).join('-')
  if (key === currentLeg) return
  currentLeg = key
  for (const route of routes) route.detach()
  routes = routeCache.get(key)
  if (!routes) {
    routes = list.map((d, i) => pathFlight(earth, start, d, i, list.length === 1))
    routeCache.set(key, routes)
    if (routeCache.size > 8) {
      const oldest = routeCache.keys().next().value
      for (const route of routeCache.get(oldest)) route.dispose()
      routeCache.delete(oldest)
    }
  }
  for (const route of routes) route.attach()
}
export function mark(list) {
  $('markers').replaceChildren()
  targets = list.map(({ label, action, lat, lon, featured }) => {
    const el = document.createElement('button')
    el.className = 'pin' + (featured ? ' featured' : '')
    el.setAttribute('aria-label', label)
    el.title = label
    el.dataset.a = action
    const txt = document.createElement('span')
    txt.textContent = label
    el.append(txt)
    $('markers').append(el)
    return { el, vec: point(lat, lon, 1.005), featured }
  })
}
export function highlight(id) {
  if (focus === id || !selected) return
  focus = id
  selected.material.opacity = 0
  gsap.killTweensOf(selected.material)
  if (s.story || reduced) selected.material.opacity = 1
  else gsap.to(selected.material, { opacity: 1, duration: 0.45, overwrite: true })
  selected.geometry.dispose()
  selected.geometry = outline(id)
}
export function pick(e) {
  if (!metrics.ready) return
  const rect = $('view').getBoundingClientRect()
  ray.setFromCamera({ x: ((e.x - rect.left) / w) * 2 - 1, y: 1 - ((e.y - rect.top) / h) * 2 }, camera)
  const p = ray.ray.intersectSphere(surface, projected)
  if (!p) return
  earth.worldToLocal(p)
  return lookup(Math.atan2(-p.z, p.x) / rad, Math.asin(p.y) / rad)
}
function project() {
  let count = 0
  for (let { el, vec, featured } of targets) {
    const v = projected.copy(vec).applyMatrix4(earth.matrixWorld)
    let hidden = v.z < 1 / camera.position.z
    v.project(camera)
    let x = ((v.x + 1) * w) / 2,
      y = ((1 - v.y) * h) / 2
    hidden ||= Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.97 || (s.home && !s.story && w > 760 && x < w * 0.45)
    if ($('voyage') && (y > h * 0.87 || (s.path?.p >= 0.5 && s.path?.p <= 1.5 && y < h * 0.405)))
      hidden = true
    if (!hidden) {
      let label = !!featured
      for (let j = 0; j < count; j++) {
        const dx = Math.abs(x - occupied[j * 2]),
          dy = Math.abs(y - occupied[j * 2 + 1])
        if (dx * dx + dy * dy < 484) hidden = true
        if (dx < 96 && dy < 35) label = false
      }
      if (!hidden) {
        el.classList.toggle('label', label)
        el.classList.toggle('left', x > w - 110)
        el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
        occupied[count * 2] = x
        occupied[count * 2 + 1] = y
        count++
      }
    }
    if (el.hidden !== hidden) el.hidden = hidden
  }
}
const idle = { until: 0 }
const occupied = new Float32Array(64)
function sync() {
  cancelAnimationFrame(raf)
  const run = visible && !document.hidden && !disposed && metrics.ready
  atlas.run(run)
  idle.until = performance.now() + 850
  last = sample = performance.now()
  frames = 0
  if (run) raf = requestAnimationFrame(frame)
}
function frame(now) {
  raf = requestAnimationFrame(frame)
  let dt = Math.max(0, Math.min(0.09, (now - last) / 1000))
  last = now
  if (!s.paused) elapsed += dt
  s.advance?.(dt)
  step(dt)
  if (now - sample > 3600) {
    if (!s.lite && (frames * 1000) / (now - sample) < 31) {
      s.lite = true
      s.zoom = Math.min(1.8, s.zoom)
      quality()
    }
    sample = now
    frames = 0
  }
  frames++
  if (s.paused) {
    if (
      s.lat !== idle.lat ||
      s.lon !== idle.lon ||
      s.zoom !== idle.zoom ||
      s.night !== idle.night ||
      s.vapor !== idle.vapor ||
      s.light !== idle.light ||
      s.path !== idle.path ||
      focus !== idle.focus ||
      w !== idle.w ||
      h !== idle.h ||
      s.lite !== idle.lite ||
      s.upload !== idle.upload ||
      currentLeg !== idle.leg
    ) {
      Object.assign(idle, {
        lat: s.lat,
        lon: s.lon,
        zoom: s.zoom,
        night: s.night,
        vapor: s.vapor,
        light: s.light,
        path: s.path,
        focus,
        w,
        h,
        lite: s.lite,
        upload: s.upload,
        leg: currentLeg,
      })
      idle.until = now + 850
    }
    if (now > idle.until) return
  } else idle.until = now + 850
  const mobile = w < 761 && (h > w || !$('voyage')),
    home = s.home
  px += (mx - px) * 0.04
  py += (my - py) * 0.04
  const path = s.path
  const cinema = !!$('voyage')
  const wide = path?.wide || 0,
    land = path?.land || 0
  const mix = (a, b, f) => a + (b - a) * f
  let x = w * (mobile ? 0.5 : 0.6 + 0.123 * home),
    y = h * (mobile ? 0.5 : 0.511)
  let size =
    (mobile
      ? Math.min(w * 0.87, h * 0.95)
      : home
        ? Math.min(w * 0.477, h * 0.795)
        : Math.min(w * 0.68, h * 0.88)) * s.zoom
  if (cinema) {
    x = w * mix(mix(0.5, mobile ? 0.5 : 0.772, s.arrival), 0.5, wide)
    y = h * mix(mix(0.5, mobile ? 0.303 : 0.54, s.arrival), mobile ? 0.67 : 1.052, wide)
    size =
      mix(
        Math.min(w * (mobile ? 0.92 : 0.585), h * (mobile ? 0.435 : 1.04)),
        Math.min(w * 0.91, h * 0.94),
        wide,
      ) * s.zoom
    x = mix(x, w * (mobile ? 0.741 : 0.812), land)
    y = mix(y, h * (mobile ? 0.19 : 0.319), land)
    size = mix(size, Math.min(w * (mobile ? 0.395 : 0.227), h * (mobile ? 0.205 : 0.39)), land)
    // Move along a shallow curve as the horizon becomes a destination globe.
    y -= h * 0.055 * Math.sin(land * Math.PI)
    const retreat = path?.retreat || 0
    size *= 1 - retreat * 0.8
    y += h * 0.8 * retreat
  }
  x += px * 17 * (1 - land)
  y += py * 14 * (1 - land)
  camera.fov = 30
  camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h)
  camera.position.z = Math.hypot(1, h / Math.tan(camera.fov * 0.5 * rad) / size)
  metrics.distance = (camera.position.z - 1) * 6371
  earth.rotation.set(s.lat * rad, (-90 - s.lon) * rad, (-23.44 + land * 18) * rad * home, 'ZXY')
  for (const k of fields) uniforms[k].value = s[k]
  uniforms.time.value = elapsed
  if (s.story) selected.material.opacity = path.visible
  atlas.update(dt)
  for (const route of routes) route.update(dt)
  const halo = $('halo'),
    flare = $('flare')
  halo.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + size / 500 + ')'
  halo.style.opacity = s.air * (1 - s.night * 0.65)
  flare.style.transform =
    'translate3d(' + (x - size * (0.359 + 0.11 * (1 - s.arrival))) + 'px,' + (y - size * 0.348) + 'px,0)'
  flare.style.opacity =
    s.light * (1 - s.night) * s.air * Math.min(1, s.arrival * 2.7) * (1 + Math.sin(Math.PI * s.arrival) * 1.2)
  $('stars').style.transform = 'translate3d(' + -px * 21 + 'px,' + -py * 21 + 'px,0) scale(1.05)'
  $('stars').style.opacity = String(1 - 0.91 * land)
  renderer.render(scene, camera)
  project()
}
const fields = ['light', 'air', 'vapor', 'night']
export async function init() {
  resize()
  const gl = $('view').getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) throw Error('WebGL2')
  renderer = new T.WebGLRenderer({ canvas: $('view'), context: gl, alpha: true, antialias: true })
  atlas = maps(renderer, uniforms)
  const previews = atlas.prepare()
  const [vertexShader, fragmentShader, cloudShader] = await Promise.all(
    ['earth.vert', 'earth.frag', 'clouds.frag'].map((k) => fetch('shaders/' + k).then((r) => r.text())),
  )
  for (const k of [...fields, 'time']) uniforms[k] = { value: 0 }
  const seg = w < 761 ? 128 : 208
  const shape = new T.SphereGeometry(1, seg, seg / 2)
  sphere = new T.Mesh(shape, new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms }))
  const clouds = new T.Mesh(
    shape,
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: cloudShader,
      uniforms,
      transparent: true,
      depthWrite: false,
    }),
  )
  clouds.scale.setScalar(1.003)
  earth.add(sphere, clouds)
  const sun = new T.DirectionalLight(0xffefd7, 2.4)
  sun.position.set(-4, 6, 4)
  scene.add(earth, sun, new T.AmbientLight(0xffefcf, 1.35))
  selected = new T.LineSegments(geometry([]), new T.LineBasicMaterial({ color: 0xffca60, transparent: true }))
  selected.renderOrder = 3
  earth.add(selected)
  quality()
  boundaries().then(() => {
    const id = focus
    focus = null
    highlight(id)
  })
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    sync()
  })
  const ro = new ResizeObserver(() => {
    if (w !== $('stage').clientWidth || h !== $('stage').clientHeight) resize()
  })
  io.observe($('stage'))
  ro.observe($('stage'))
  document.addEventListener('visibilitychange', sync)
  addEventListener('pageshow', sync)
  addEventListener('pagehide', (e) => {
    if (e.persisted) {
      cancelAnimationFrame(raf)
      return
    }
    disposed = true
    sync()
    io.disconnect()
    ro.disconnect()
    atlas.dispose()
    for (const list of routeCache.values()) for (const f of list) f.dispose()
    routeCache.clear()
    disposeBody()
    shape.dispose()
    selected.geometry.dispose()
    for (const mesh of [sphere, clouds, selected]) mesh.material.dispose()
    renderer.dispose()
  })
  await Promise.all([previews, renderer.compileAsync?.(scene, camera)])
  if (disposed) return
  metrics.ready = true
  if (!reduced)
    addEventListener('pointermove', (e) => {
      if (s.paused || s.lite || e.pointerType !== 'mouse') return
      mx = e.x / innerWidth - 0.5
      my = e.y / innerHeight - 0.5
    })
  sync()
  atlas.upgrade().catch(() => {})
}
