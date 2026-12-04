import * as THREE from 'three'

// Low-poly 3D scene for "Takbo, Bea!". The game rules live in Runner.tsx; this file only draws.
// World: runners stand at z = 0 and face -z. A gate at depth p (0 far .. 1 at the runners) sits at z = -FAR * (1 - p).

export type SceneGate = { i: number; p: number; a: string; b: string; scam?: 'a' | 'b' }
export type SceneState = { now: number; running: boolean; x: number; count: number; gates: SceneGate[] }

const FAR = 60
const ROAD_W = 8
const MAX_RUNNERS = 19
const TRAVEL = 3.4
const SPEED = FAR / TRAVEL // world units per second, matches the gates
const TREE_SPAN = 160
const TREE_GAP = 10

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color, flatShading: true })

function stripeTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number, repeatY: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1, repeatY)
  tex.anisotropy = 4
  return tex
}

function wrapLines(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (g.measureText(test).width > max && line) { lines.push(line); line = w } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function gateTexture(text: string, scam: boolean, font: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 272
  const g = c.getContext('2d')!
  const r = 40
  g.beginPath()
  g.roundRect(10, 10, 492, 252, [r, r, 12, 12])
  const grad = g.createLinearGradient(0, 0, 0, 272)
  if (scam) { grad.addColorStop(0, '#fff3a6'); grad.addColorStop(0.5, '#ffd23f'); grad.addColorStop(1, '#f0a400') }
  else { grad.addColorStop(0, 'rgba(120,190,255,0.93)'); grad.addColorStop(1, 'rgba(32,104,214,0.93)') }
  g.fillStyle = grad
  g.fill()
  g.lineWidth = 12
  g.strokeStyle = scam ? '#b86e00' : '#ffffff'
  g.stroke()
  // a soft glass highlight across the top
  g.save()
  g.clip()
  g.fillStyle = 'rgba(255,255,255,0.22)'
  g.fillRect(10, 10, 492, 80)
  g.restore()

  let size = 58
  let lines: string[] = []
  do {
    g.font = `800 ${size}px ${font}`
    lines = wrapLines(g, text, 440)
    size -= 4
  } while (lines.length * size * 1.15 > 210 && size > 26)
  const lh = (size + 4) * 1.12
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = scam ? '#6b3300' : '#ffffff'
  g.shadowColor = scam ? 'rgba(255,255,255,0.6)' : 'rgba(0,30,80,0.55)'
  g.shadowBlur = 6
  g.shadowOffsetY = 3
  lines.forEach((l, k) => g.fillText(l, 256, 136 + (k - (lines.length - 1) / 2) * lh))

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

type Limbs = { legL: THREE.Object3D; legR: THREE.Object3D; armL: THREE.Object3D; armR: THREE.Object3D; body: THREE.Object3D }

function makeRunner(shirt: string, bea: boolean) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)
  const skin = lambert('#e9b48c')
  const hair = lambert('#2b1a12')
  const pants = lambert(bea ? '#26324d' : '#3a4a6b')
  const top = lambert(shirt)

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.32, 3, 8), top)
  torso.position.y = 0.92
  body.add(torso)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), skin)
  head.position.y = 1.47
  body.add(head)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hair)
  cap.position.set(0, 1.5, 0.03)
  cap.rotation.x = 0.35
  body.add(cap)
  if (bea) {
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), hair)
    tail.position.set(0, 1.5, 0.3)
    tail.scale.set(1, 1.5, 1)
    body.add(tail)
  }

  const limb = (x: number, y: number, len: number, w: number, mat: THREE.Material) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, y, 0)
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, w), mat)
    m.position.y = -len / 2
    pivot.add(m)
    body.add(pivot)
    return pivot
  }
  const legL = limb(-0.12, 0.62, 0.55, 0.15, pants)
  const legR = limb(0.12, 0.62, 0.55, 0.15, pants)
  const armL = limb(-0.34, 1.12, 0.45, 0.11, top)
  const armR = limb(0.34, 1.12, 0.45, 0.11, top)

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.02
  root.add(shadow)

  root.userData.limbs = { legL, legR, armL, armR, body } satisfies Limbs
  root.userData.phase = Math.random() * Math.PI * 2
  return root
}

function makePalm() {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 3, 6), lambert('#8a5a35'))
  trunk.position.y = 1.5
  trunk.rotation.z = 0.08
  g.add(trunk)
  const leaf = lambert('#2f8f3a')
  for (let k = 0; k < 6; k++) {
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.7, 4), leaf)
    const a = (k / 6) * Math.PI * 2
    l.position.set(Math.cos(a) * 0.6 + 0.12, 2.85, Math.sin(a) * 0.6)
    l.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25)
    g.add(l)
  }
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), lambert('#6b4a1f'))
  nut.position.set(0.12, 2.75, 0)
  g.add(nut)
  return g
}

function makeBush() {
  const g = new THREE.Group()
  const m = lambert('#3f9a3f')
  ;[[0, 0.35, 0, 0.45], [0.4, 0.3, 0.1, 0.35], [-0.35, 0.28, -0.05, 0.32]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), m)
    s.position.set(x, y, z)
    g.add(s)
  })
  return g
}

function makeCloud() {
  const g = new THREE.Group()
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#dfefff', emissiveIntensity: 0.55, flatShading: true })
  ;[[0, 0, 0, 2.2], [2, -0.3, 0, 1.6], [-2, -0.4, 0, 1.5], [0.8, 0.9, 0, 1.4]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m)
    s.position.set(x, y, z)
    s.scale.y = 0.7
    g.add(s)
  })
  return g
}

// Bea runs at the back (nearest the camera, so she's always visible); her barkada fans out ahead: 3, 4, 5, 6.
const FORMATION: [number, number][] = (() => {
  const out: [number, number][] = [[0, 0]]
  ;[3, 4, 5, 6].forEach((n, r) => {
    for (let k = 0; k < n; k++) out.push([(k - (n - 1) / 2) * 0.62, -(r + 1) * 0.62])
  })
  return out
})()

export function createRunnerScene(host: HTMLDivElement, getState: () => SceneState, onBubble: (x: number, y: number) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  host.appendChild(renderer.domElement)

  const font = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif'
  const scene = new THREE.Scene()
  const SKY = '#a8dcff'
  scene.fog = new THREE.Fog(SKY, 30, 95)

  // sky dome with a vertical gradient
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { top: { value: new THREE.Color('#4aa8f0') }, bottom: { value: new THREE.Color(SKY) } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(0.0, 0.45, h)), 1.0); }',
    }),
  )
  scene.add(sky)

  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff4c2', fog: false }))
  sun.position.set(38, 42, -170)
  scene.add(sun)
  const halo = new THREE.Mesh(new THREE.CircleGeometry(16, 32), new THREE.MeshBasicMaterial({ color: '#fffbe6', transparent: true, opacity: 0.35, fog: false }))
  halo.position.set(38, 42, -171)
  scene.add(halo)

  scene.add(new THREE.HemisphereLight('#ffffff', '#5f9e45', 1.25))
  const dir = new THREE.DirectionalLight('#fff1d6', 1.6)
  dir.position.set(6, 12, 5)
  scene.add(dir)

  // ground: grass with mowing stripes, road, curbs; all scroll together
  const grassTex = stripeTexture((g, w, h) => { g.fillStyle = '#74c050'; g.fillRect(0, 0, w, h); g.fillStyle = '#66b145'; g.fillRect(0, h / 2, w, h / 2) }, 4, 64, 20)
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshLambertMaterial({ map: grassTex }))
  grass.rotation.x = -Math.PI / 2
  grass.position.set(0, -0.01, -90)
  scene.add(grass)

  const roadTex = stripeTexture((g, w, h) => {
    g.fillStyle = '#5c6478'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#e9edf7'; g.fillRect(w / 2 - 5, h * 0.1, 10, h * 0.45) // centre dash
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(14, 0, 8, h); g.fillRect(w - 22, 0, 8, h) // edge lines
  }, 256, 128, 20)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, 200), new THREE.MeshLambertMaterial({ map: roadTex }))
  road.rotation.x = -Math.PI / 2
  road.position.set(0, 0, -90)
  scene.add(road)

  const curbTex = stripeTexture((g, w, h) => { g.fillStyle = '#e8402e'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#ffffff'; g.fillRect(0, h / 2, w, h / 2) }, 4, 32, 100)
  const curbMat = new THREE.MeshLambertMaterial({ map: curbTex })
  ;[-1, 1].forEach(s => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 200), curbMat)
    curb.position.set(s * (ROAD_W / 2 + 0.2), 0.07, -90)
    scene.add(curb)
  })

  // distant hills and a city skyline, softened by fog
  const hillMats = [lambert('#5fae4a'), lambert('#4f9a3e'), lambert('#78bf5c')]
  ;[[-60, -140, 30, 14], [-20, -150, 26, 10], [25, -145, 34, 16], [70, -135, 28, 12], [-95, -120, 30, 13], [105, -125, 30, 11]].forEach(([x, z, r, h], k) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hillMats[k % 3])
    hill.scale.y = h / r
    hill.position.set(x, -0.5, z)
    scene.add(hill)
  })
  const cityMat = new THREE.MeshLambertMaterial({ color: '#8fb6d8', flatShading: true })
  for (let k = 0; k < 14; k++) {
    const h = 6 + ((k * 37) % 11)
    const b = new THREE.Mesh(new THREE.BoxGeometry(4, h, 4), cityMat)
    b.position.set(-30 + k * 4.6, h / 2 - 0.5, -165)
    scene.add(b)
  }

  const clouds = [[-30, 30, -120], [10, 36, -150], [45, 28, -110], [-60, 34, -160]].map(([x, y, z]) => {
    const c = makeCloud()
    c.position.set(x, y, z)
    c.scale.setScalar(1.6)
    scene.add(c)
    return c
  })

  // roadside props that loop past
  const props: THREE.Object3D[] = []
  for (let k = 0; k < TREE_SPAN / TREE_GAP; k++) {
    ;[-1, 1].forEach(s => {
      const p = (k + (s > 0 ? 0.5 : 0)) % 3 === 2 ? makeBush() : makePalm()
      p.position.set(s * (ROAD_W / 2 + 2.2 + (k % 2) * 1.6), 0, -k * TREE_GAP - (s > 0 ? TREE_GAP / 2 : 0))
      p.rotation.y = k * 1.7
      p.scale.setScalar(0.9 + ((k * 13) % 5) * 0.08)
      scene.add(p)
      props.push(p)
    })
  }

  // runners
  const crowd = new THREE.Group()
  crowd.scale.setScalar(0.8)
  scene.add(crowd)
  const runners = FORMATION.slice(0, MAX_RUNNERS).map(([x, z], k) => {
    const r = makeRunner(k === 0 ? '#e8402e' : ['#1f4f8f', '#2a6fb0', '#16305a'][k % 3], k === 0)
    r.position.set(x, 0, z)
    crowd.add(r)
    return r
  })

  // gates, built when they first come into view
  const gateGroups = new Map<number, THREE.Group>()
  const postMat = lambert('#1d2f4f')
  const buildGate = (gate: SceneGate) => {
    const g = new THREE.Group()
    ;(['a', 'b'] as const).forEach(side => {
      const scam = gate.scam === side
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(3.7, 1.97),
        new THREE.MeshBasicMaterial({ map: gateTexture(side === 'a' ? gate.a : gate.b, scam, font), transparent: true, side: THREE.DoubleSide, fog: true }),
      )
      panel.position.set(side === 'a' ? -1.95 : 1.95, 1.75, 0)
      panel.userData.scam = scam
      g.add(panel)
    })
    ;[-3.95, 0, 3.95].forEach(x => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.9, 8), postMat)
      post.position.set(x, 1.45, 0)
      g.add(post)
    })
    const beam = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 0.22), postMat)
    beam.position.y = 2.88
    g.add(beam)
    scene.add(g)
    gateGroups.set(gate.i, g)
    return g
  }

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600)
  camera.position.set(0, 7.2, 10)
  camera.lookAt(0, 0, -11)

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const clock = new THREE.Clock()
  let travelled = 0
  let crowdX = 0
  const v = new THREE.Vector3()
  let raf = 0

  const frame = () => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    const s = getState()

    if (s.running) travelled += SPEED * dt
    const off = travelled / 10 // one texture repeat = 10 world units on a 200-unit plane with repeat 20
    roadTex.offset.y = off
    grassTex.offset.y = off
    curbTex.offset.y = travelled / 2

    props.forEach(p => {
      p.position.z += s.running ? SPEED * dt : 0
      if (p.position.z > 10) p.position.z -= TREE_SPAN
    })
    clouds.forEach((c, k) => { c.position.x += dt * (0.8 + k * 0.2); if (c.position.x > 90) c.position.x = -90 })

    // steer the crowd smoothly
    const targetX = s.x * (ROAD_W / 2 - 1.3)
    crowdX += (targetX - crowdX) * Math.min(1, dt * 12)
    crowd.position.x = crowdX
    crowd.rotation.y = (targetX - crowdX) * -0.08

    const shown = Math.min(MAX_RUNNERS, Math.max(1, s.count))
    runners.forEach((r, k) => {
      r.visible = k < shown
      if (!r.visible) return
      const L = r.userData.limbs as Limbs
      const ph = t * (s.running ? 13 : 3) + r.userData.phase
      const swing = s.running ? 0.9 : 0.12
      L.legL.rotation.x = Math.sin(ph) * swing
      L.legR.rotation.x = -Math.sin(ph) * swing
      L.armL.rotation.x = -Math.sin(ph) * swing * 0.9
      L.armR.rotation.x = Math.sin(ph) * swing * 0.9
      L.body.position.y = s.running ? Math.abs(Math.sin(ph)) * 0.08 : Math.sin(ph) * 0.015
    })

    // gates
    const live = new Set(s.gates.map(g => g.i))
    gateGroups.forEach((g, i) => { if (!live.has(i)) { scene.remove(g); g.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshBasicMaterial; m.map?.dispose(); m.dispose() } }); gateGroups.delete(i) } })
    s.gates.forEach(gate => {
      const g = gateGroups.get(gate.i) ?? buildGate(gate)
      g.position.z = -FAR * (1 - gate.p)
      g.children.forEach(c => { if (c.userData.scam) c.scale.setScalar(1 + Math.sin(t * 6) * 0.035) })
    })

    // where the count bubble goes: just above Bea's head
    v.set(crowdX, 1.9, 0).project(camera)
    onBubble((v.x * 0.5 + 0.5) * host.clientWidth, (-v.y * 0.5 + 0.5) * host.clientHeight)

    renderer.render(scene, camera)
  }
  frame()

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    scene.traverse(o => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose()
        const m = o.material as THREE.Material & { map?: THREE.Texture }
        m.map?.dispose()
        m.dispose()
      }
    })
    renderer.dispose()
    renderer.domElement.remove()
  }
}
