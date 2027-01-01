import { data, asset } from './travel.js'
import * as T from './vendor/three.js'

export const rad = Math.PI / 180
export function point(lat, lon, r = 1) {
  const a = lat * rad,
    b = lon * rad
  return new T.Vector3(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b))
}
const polys = [],
  lines = new Map()
export async function boundaries() {
  for (let f of (await fetch(asset('assets/data/destinations.geojson')).then((r) => r.json())).features) {
    let g = f.geometry,
      id = f.properties.id,
      arr = []
    for (let rings of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      let x1 = 180,
        x2 = -180,
        y1 = 90,
        y2 = -90
      for (let ring of rings) {
        let prev
        for (let [x, y] of ring) {
          x1 = Math.min(x, x1)
          x2 = Math.max(x, x2)
          y1 = Math.min(y, y1)
          y2 = Math.max(y, y2)
          let v = point(y, x, 1.0006)
          if (prev) arr.push(...prev.toArray(), ...v.toArray())
          prev = v
        }
      }
      polys.push({ x1, x2, y1, y2, rings, id })
    }
    lines.set(id, (lines.get(id) || []).concat(arr))
    if (arr.length > 20000) await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}
export function geometry(arr) {
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(arr, 3))
}
export function outline(id) {
  return geometry(lines.get(id) || [])
}
export function lookup(x, y) {
  for (let f of polys) {
    if (x < f.x1 || x > f.x2 || y < f.y1 || y > f.y2) continue
    let hit = false
    for (let ring of f.rings)
      for (let i = 1; i < ring.length; i++) {
        let [a, b] = ring[i - 1],
          [c, d] = ring[i]
        if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
      }
    if (hit) return f.id
  }
  // Small islands and piers may fall a few kilometres outside a simplified coast.
  return data.find((d) => Math.hypot((d.lon - x) * Math.cos(y * rad), d.lat - y) < 0.075)?.id
}
