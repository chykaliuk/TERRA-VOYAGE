import * as T from './vendor/three.js'
import { point, geometry } from './geo.js'
import { reduced, state } from './camera.js'

// Shared airframe, forward along +X, dorsal fin along +Y.
function aircraft() {
  const coords = [],
    rings = [
      [0.57, 0],
      [0.49, 0.051],
      [0.36, 0.067],
      [-0.26, 0.066],
      [-0.52, 0.022],
    ]
  const at = (i, j) => [
    rings[i][0],
    Math.sin((j * Math.PI) / 6) * rings[i][1],
    Math.cos((j * Math.PI) / 6) * rings[i][1],
  ]
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < 12; j++) {
      coords.push(
        ...at(i - 1, j),
        ...at(i, j),
        ...at(i, j + 1),
        ...at(i - 1, j),
        ...at(i, j + 1),
        ...at(i - 1, j + 1),
      )
    }
  for (const sign of [-1, 1]) {
    for (const [x, w, sweep, span] of [
      [0.18, 0.27, 0.31, 0.52],
      [-0.31, 0.13, 0.14, 0.21],
    ]) {
      const z = sign * span
      coords.push(
        x,
        0,
        0,
        x - w,
        0,
        0,
        x - sweep,
        0.04,
        z,
        x - w,
        0,
        0,
        x - sweep - 0.068,
        0.04,
        z,
        x - sweep,
        0.04,
        z,
      )
    }
  }
  coords.push(-0.5, 0, 0, -0.52, 0.21, 0, -0.45, 0.21, 0, -0.5, 0, 0, -0.45, 0.21, 0, -0.24, 0, 0)
  const mesh = geometry(coords)
  mesh.computeVertexNormals()
  return mesh
}
const body = aircraft()
const basis = new T.Matrix4(),
  heading = new T.Vector3(),
  normal = new T.Vector3()
export function pathFlight(earth, start, d, i, single) {
  const a = point(start[0], start[1]),
    b = point(d.lat, d.lon)
  const angle = a.angleTo(b),
    axis = a.clone().cross(b).normalize()
  function at(out, u) {
    return out
      .copy(a)
      .applyAxisAngle(axis, angle * u)
      .multiplyScalar(1.006 + Math.sin(Math.PI * u) * Math.min(0.205, angle * 0.19))
  }
  const coords = [],
    phase = [],
    right = axis.clone().negate()
  for (let j = 0; j <= 96; j++) {
    at(normal, j / 96).toArray(coords, j * 3)
    phase.push(j / 96)
  }
  const g = geometry(coords)
  g.setAttribute('along', new T.Float32BufferAttribute(phase, 1))
  const uniforms = { progress: { value: 0 }, reveal: { value: 0 }, fade: { value: 0 } }
  const line = new T.Line(
    g,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute float along; varying float u; void main(){u=along;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float u;uniform float progress,reveal,fade;void main(){float trail=1.-smoothstep(0.,.29,fract(progress-u));gl_FragColor=vec4(mix(vec3(.99,.69,.32),vec3(1.,.96,.79),trail),fade*(.58+.42*trail)*(1.-smoothstep(reveal,reveal+.05,u)));}',
    }),
  )
  const plane = new T.Mesh(
    body,
    new T.MeshLambertMaterial({ color: 0xffe6b2, side: T.DoubleSide, transparent: true }),
  )
  let age = 0,
    flight = state.paused && single ? 4.7 : 0
  function update(dt) {
    age += dt
    if (!state.paused) flight += dt
    const u = (flight * (single ? 0.105 : 0.043) + (single ? 0 : 0.32 + i * 0.18)) % 1
    uniforms.progress.value = u
    uniforms.reveal.value = reduced || state.paused ? 1 : Math.min(1, age / (single ? 1.35 : 2.6))
    uniforms.fade.value = (reduced ? 1 : Math.min(1, age * 3)) * Math.max(0, (state.arrival - 0.62) / 0.38)
    if (state.story) {
      const cover = state.path?.visible ?? 1
      uniforms.fade.value = cover
      uniforms.reveal.value = cover
    }
    if (!plane.parent) return
    at(plane.position, u)
    normal.copy(plane.position).normalize()
    heading.crossVectors(axis, normal)
    plane.quaternion.setFromRotationMatrix(basis.makeBasis(heading, normal, right))
    plane.rotateX(0.25 * Math.sin(u * Math.PI * 2))
    plane.scale.setScalar(Math.min(0.077, angle * 0.33) / Math.sqrt(state.zoom))
    plane.material.opacity = uniforms.fade.value * Math.min(1, u * 22, (1 - u) * 22)
    plane.visible = !state.lite
  }
  return {
    update,
    detach() {
      earth.remove(line, plane)
    },
    attach() {
      earth.add(line)
      age = 0
      flight = state.paused && single ? 4.7 : 0
      if (single || (i % 2 === 0 && (innerWidth > 760 || i === 0))) earth.add(plane)
    },
    dispose() {
      earth.remove(line, plane)
      g.dispose()
      line.material.dispose()
      plane.material.dispose()
    },
  }
}
export function disposeBody() {
  body.dispose()
}
