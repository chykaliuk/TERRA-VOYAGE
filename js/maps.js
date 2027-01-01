import * as T from './vendor/three.js'
import { state as s } from './camera.js'
import { asset } from './travel.js'
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const keys = ['daymap', 'nightmap', 'clouds', 'mask']
const slots = [0, 1, 2, 3]
function free(t) {
  t?.image?.close?.()
  t?.dispose()
}
async function load(path) {
  const r = await fetch(asset('assets/' + path + '.webp'))
  if (!r.ok) throw Error(path)
  const bitmap = await createImageBitmap(await r.blob(), {
    imageOrientation: 'flipY',
    colorSpaceConversion: 'none',
  })
  const t = new T.Texture(bitmap)
  t.flipY = false
  t.wrapS = path.startsWith('textures') ? T.RepeatWrapping : T.ClampToEdgeWrapping
  t.anisotropy = 2
  t.needsUpdate = true
  return t
}
export function maps(renderer, u) {
  let disposed = false,
    running = false,
    revision = 0,
    current = '',
    timer
  const active = () => !disposed && running && !document.hidden
  for (const i of slots) {
    u['tile' + i] = { value: null }
    u['box' + i] = { value: new T.Vector3(-1, -1, 0) }
  }
  async function apply(key, path, valid = () => true) {
    let tex = await (typeof path === 'string' ? load(path) : path)
    if (disposed || !valid()) {
      free(tex)
      return false
    }
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), s.lite ? 1 : innerWidth < 761 ? 2 : 4)
    if (tex.image.width === 4096) {
      // Upload one band at a time. Keep the current map until the last mip is ready.
      const source = tex
      const { width, height } = source.image
      const next = new T.FramebufferTexture(width, height)
      next.wrapS = source.wrapS
      next.minFilter = T.LinearMipmapLinearFilter
      next.magFilter = T.LinearFilter
      next.anisotropy = source.anisotropy
      next.flipY = false
      const pos = new T.Vector2()
      try {
        renderer.initTexture(next)
        for (let y = 0; y < height; y += 256) {
          await new Promise((resolve) => requestAnimationFrame(resolve))
          if (disposed || !valid()) {
            next.dispose()
            return false
          }
          const band = await createImageBitmap(source.image, 0, y, width, 256)
          try {
            if (disposed) {
              next.dispose()
              return false
            }
            next.generateMipmaps = y + 256 === height
            renderer.copyTextureToTexture(new T.Texture(band), next, null, pos.set(0, y))
          } finally {
            band.close()
          }
        }
        tex = next
      } catch (error) {
        next.dispose()
        throw error
      } finally {
        free(source)
      }
    } else renderer.initTexture(tex)
    free(u[key]?.value)
    u[key] ??= { value: null }
    u[key].value = tex
    s.upload = (s.upload || 0) + 1
    return true
  }
  async function prepare() {
    const previews = keys.map((k) => load('textures/' + k + 2048))
    for (const [index, k] of keys.entries()) {
      await apply(k, previews[index])
      await pause(1)
    }
  }
  async function upgrade() {
    if (renderer.capabilities.maxTextureSize < 4096) return
    for (const k of keys) {
      if (innerWidth < 540 && k !== 'daymap') continue
      await pause(190)
      while (!disposed && (!active() || s.lite)) await pause(480)
      if (disposed) return
      await apply(k, 'textures/' + k + 4096)
    }
  }
  // Reuse overlapping tiles. Only upload one new 2048² image per turn.
  async function refine(x, y, version) {
    for (const i of slots) {
      const a = (x + (i % 2)) % 8,
        b = y + (i >> 1),
        slot = (a % 2) + 2 * (b % 2)
      const box = u['box' + slot].value
      if (box.x === a && box.y === b) continue
      if (version !== revision || !active()) return
      if (await apply('tile' + slot, 'tiles/' + a + '-' + b, () => version === revision && active()))
        box.set(a, b, 0)
      await pause(80)
    }
  }
  function update(dt) {
    const strength = s.lite || s.story ? 0 : Math.min(1, Math.max(0, (s.zoom - 1.2) * 4))
    for (const i of slots) {
      const v = u['box' + i].value
      if (v.x >= 0) v.z += (strength - v.z) * Math.min(1, dt * 7)
    }
    const x = (((Math.round((s.lon + 180) / 45) - 1) % 8) + 8) % 8
    const y = Math.min(2, Math.max(0, Math.round((90 - s.lat) / 45) - 1))
    const id = strength ? 1 + x + y * 8 : 0
    if (current === id) return
    current = id
    clearTimeout(timer)
    const version = ++revision
    if (id)
      timer = setTimeout(
        () =>
          refine(x, y, version).catch(() => {
            current = 0
          }),
        190,
      )
  }
  return {
    prepare,
    upgrade,
    update,
    run(on) {
      running = on
      if (!on) {
        current = ''
        revision++
      }
    },
    dispose() {
      disposed = true
      clearTimeout(timer)
      for (const field of Object.values(u)) if (field.value?.isTexture) free(field.value)
    },
  }
}
