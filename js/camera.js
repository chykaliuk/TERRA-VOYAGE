export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const state = {
  arrival: 1,
  lat: 25,
  lon: 24,
  zoom: 1,
  home: 1,
  night: 0,
  vapor: 1,
  air: 1,
  auto: !reduced,
  paused: reduced,
  lite: navigator.deviceMemory < 4,
  light: 1,
  story: false,
  path: null,
  upload: 0,
}
const s = state,
  touches = new Map()
let vx = 0,
  vy = 0,
  start,
  dist,
  moved
export function fly(values, duration = 1.35) {
  vx = vy = 0
  if ('lon' in values) values.lon += 360 * Math.round((s.lon - values.lon) / 360)
  return gsap.to(s, { ...values, duration: reduced ? 0 : duration, ease: 'power3.inOut', overwrite: 'auto' })
}
export function step(dt) {
  if (s.story || touches.size || gsap.isTweening(s)) return
  s.lon += (vx - (s.auto && !s.paused ? 0.48 : 0)) * dt
  s.lat = Math.max(-90, Math.min(90, s.lat + vy * dt))
  vx *= Math.exp(-5 * dt)
  vy *= Math.exp(-5 * dt)
}
export function zoom(mult) {
  fly({ zoom: Math.min(s.lite ? 1.8 : innerWidth < 761 ? 2.6 : 4, Math.max(0.58, s.zoom * mult)) }, 0.28)
}
export function controls(el, choose, hover, stop) {
  const distance = () => {
    let [a, b] = touches.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  el.onpointerdown = (e) => {
    if (s.story) return
    el.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, e)
    start = e
    moved = touches.size > 1
    if (moved) dist = distance()
    vx = vy = 0
  }
  el.onpointermove = (e) => {
    let prev = touches.get(e.pointerId)
    if (!prev) return hover(e)
    touches.set(e.pointerId, e)
    if (!moved && Math.hypot(e.x - start.x, e.y - start.y) < 4) return
    moved = true
    stop()
    gsap.killTweensOf(s, 'lat,lon,zoom')
    if (touches.size > 1) {
      vx = vy = 0
      let d = distance()
      s.zoom = Math.min(s.lite ? 1.8 : innerWidth < 761 ? 2.6 : 4, Math.max(0.58, (s.zoom * d) / (dist || 1)))
      dist = d
      return
    }
    let scale = 145 / Math.min(innerHeight, innerWidth) / s.zoom
    let dx = (e.x - prev.x) * scale,
      dy = (e.y - prev.y) * scale
    let a = -0.409 * s.home
    let x = -dx * Math.cos(a) + dy * Math.sin(a),
      y = dx * Math.sin(a) + dy * Math.cos(a)
    s.lon += x
    s.lat = Math.max(-90, Math.min(90, s.lat + y))
    const elapsed = Math.max(16, e.timeStamp - prev.timeStamp)
    const speed = (v) => Math.max(-110, Math.min(110, (v * 500) / elapsed))
    vx = reduced ? 0 : speed(x)
    vy = reduced ? 0 : speed(y)
  }
  el.onpointerup = (e) => {
    const prev = touches.get(e.pointerId)
    if (prev && e.timeStamp - prev.timeStamp > 85) vx = vy = 0
    touches.delete(e.pointerId)
    if (!moved && prev) choose(e)
    if (e.timeStamp - (start?.timeStamp || 0) > 500) {
      vx *= 0.4
      vy *= 0.4
    }
  }
  el.onpointercancel = (e) => touches.delete(e.pointerId)
  el.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(-e.deltaY * 0.002))
  }
}
