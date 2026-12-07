// 蔡岳樺 作品集 — 3D 展示廳
// 掛在 Vue 的 <section class="hall"> 上：捲動＝沿導覽路線走進展廳，點畫作＝走過去看。
// 不支援 WebGL 或使用者設定「減少動態」時不啟用，保留原本的平面展示廳。
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

// ── 色票（沿用網站 :root）────────────────────────────────
const C = {
  paper: '#141210', surface: '#1D1A17', surface2: '#262320', surface3: '#302C27',
  ink: '#F4F1E9', ink2: '#B4ACA0', ink3: '#857D71', accent: '#C9A86A', accentDark: '#E2C790',
  wall: '#3A332C', wallEnd: '#322C26', mat: '#EFE8D8', frame: '#15120F'
}
const SERIF = '"Noto Serif TC","Noto Serif CJK TC",Georgia,serif'
const SANS = '"Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif'
const MONO = '"JetBrains Mono",ui-monospace,Menlo,monospace'

const W = 8, H = 4.3, Z0 = 9, Z1 = -26          // 展廳寬、高、入口、底牆
const EYE = 1.62

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = matchMedia('(pointer: coarse)').matches
const LOW = coarse || (navigator.hardwareConcurrency || 8) <= 4 || Math.min(innerWidth, innerHeight) < 600

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch (e) { return false }
}

// ── 讀網站上的作品資料（跟 Vue 同一份，不另外維護）──────────
function readItems() {
  const cards = [...document.querySelectorAll('#work .cases a.card.live')]
  const items = cards.map(a => ({
    to: a.getAttribute('href'),
    cover: a.querySelector('img') && a.querySelector('img').getAttribute('src'),
    kicker: (a.querySelector('.eyebrow') || {}).textContent || '',
    title: (a.querySelector('h3') || {}).textContent || '',
    blurb: (a.querySelector('.sum') || {}).textContent || ''
  })).filter(i => i.cover && i.title)
  const stats = [...document.querySelectorAll('#record .stats li')].map(li => ({
    v: (li.querySelector('.v') || {}).textContent || '', k: (li.querySelector('.k') || {}).textContent || ''
  }))
  return { items: items.slice(0, 3), stats }
}

// ── 小工具 ────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const smoother = t => t * t * t * (t * (t * 6 - 15) + 10)
function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  const g = cv.getContext('2d'); draw(g, w, h)
  const t = new THREE.CanvasTexture(cv)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}
function noiseTex(size, base, amp, scale, rep) {
  // 柔和的雜訊（牆面灰泥、地面石材的粗糙度）
  const t = canvasTex(size, size, (g, w, h) => {
    const img = g.createImageData(w, h); const d = img.data
    const grid = []; const n = scale
    for (let i = 0; i <= n; i++) { grid[i] = []; for (let j = 0; j <= n; j++) grid[i][j] = Math.random() }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = x / w * n, gy = y / h * n, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
      const a = grid[iy][ix], b = grid[iy][(ix + 1) % (n + 1)], c = grid[(iy + 1) % (n + 1)][ix], e = grid[(iy + 1) % (n + 1)][(ix + 1) % (n + 1)]
      let v = lerp(lerp(a, b, sx), lerp(c, e, sx), sy)
      v = base + (v - 0.5) * amp + (Math.random() - 0.5) * amp * 0.35
      const k = (y * w + x) * 4; d[k] = d[k + 1] = d[k + 2] = clamp(v * 255, 0, 255); d[k + 3] = 255
    }
    g.putImageData(img, 0, 0)
  }, false)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1])
  return t
}
function wrapText(g, text, x, y, maxW, lh, maxLines) {
  const chars = [...text]; let line = '', lines = []
  for (const ch of chars) {
    if (g.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch } else line += ch
  }
  if (line) lines.push(line)
  if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…' }
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh))
  return lines.length
}

// ── 主程式 ────────────────────────────────────────────
class Hall3D {
  constructor(section) {
    this.section = section
    this.alive = true
    const { items, stats } = readItems()
    this.items = items; this.stats = stats
    this.build()
  }

  build() {
    const sec = this.section
    sec.setAttribute('data-h3d', '')
    // 版面：高的捲動軌道＋黏住的畫面
    const track = this.track = document.createElement('div'); track.className = 'h3d-track'
    const view = this.view = document.createElement('div'); view.className = 'h3d-view'
    track.appendChild(view); sec.appendChild(track)

    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: !LOW, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1.25 : 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.3
    renderer.shadowMap.enabled = !LOW
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false   // 場景是靜態的：陰影只算一次
    view.appendChild(renderer.domElement)

    const scene = this.scene = new THREE.Scene()
    scene.background = new THREE.Color(C.paper)
    scene.fog = new THREE.FogExp2(new THREE.Color(C.paper), 0.034)   // 景深漸層：越遠越沒入暗處
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.28
    pmrem.dispose()

    const cam = this.cam = new THREE.PerspectiveCamera(52, 1, 0.05, 80)
    this.scene.add(cam)

    this.hud()
    this.room()
    this.exhibits()
    this.path()
    this.post()
    this.events()
    this.resize()
    this.lightsOn = 0; this.frames = 0
    renderer.shadowMap.needsUpdate = true
    this.t0 = performance.now()
    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  // ── 空間 ──────────────────────────────────────────
  room() {
    const s = this.scene
    const L = Z0 - Z1, zc = (Z0 + Z1) / 2
    // 牆面：暖灰灰泥，帶細微凹凸
    const plaster = noiseTex(256, 0.5, 0.5, 18, [L / 3, H / 3])
    const wallMat = new THREE.MeshStandardMaterial({ color: C.wall, roughness: 0.92, metalness: 0, bumpMap: plaster, bumpScale: 0.6 })
    const mk = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.receiveShadow = true; s.add(m); return m }
    mk(new THREE.PlaneGeometry(L, H), wallMat, [-W / 2, H / 2, zc], [0, Math.PI / 2, 0])
    mk(new THREE.PlaneGeometry(L, H), wallMat, [W / 2, H / 2, zc], [0, -Math.PI / 2, 0])
    const endMat = wallMat.clone(); endMat.color = new THREE.Color(C.wallEnd)
    mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, Z1])
    mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, Z0], [0, Math.PI, 0])
    // 天花板：深色，中間一條燈槽
    const ceilMat = new THREE.MeshStandardMaterial({ color: '#100E0C', roughness: 1 })
    mk(new THREE.PlaneGeometry(W, L), ceilMat, [0, H, zc], [Math.PI / 2, 0, 0])
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.06, L - 3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE3B0').multiplyScalar(1.6), toneMapped: false, fog: false }))
    slot.position.set(0, H - 0.005, zc); slot.rotation.x = Math.PI / 2; s.add(slot); this.slot = slot
    // 軌道燈的軌道
    const railMat = new THREE.MeshStandardMaterial({ color: '#0B0A09', roughness: 0.5, metalness: 0.7 })
    for (const x of [-2.3, 2.3]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, L - 2), railMat); r.position.set(x, H - 0.03, zc); s.add(r) }
    // 踢腳陰影縫
    const gapMat = new THREE.MeshBasicMaterial({ color: '#070605' })
    for (const x of [-W / 2 + 0.002, W / 2 - 0.002]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.07), gapMat); g.position.set(x, 0.035, zc); g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; s.add(g) }

    // 地面：拋光深色石材。桌機用倒影＋半透明石材疊出霧面反射
    const rough = noiseTex(512, 0.55, 0.6, 24, [W / 2, L / 2])
    const floorMat = this.floorMat = new THREE.MeshStandardMaterial({ color: '#16130F', roughness: 0.42, roughnessMap: rough, metalness: 0.1, transparent: !LOW, opacity: LOW ? 1 : 0.86 })
    if (!LOW) {
      const refl = new Reflector(new THREE.PlaneGeometry(W, L), { textureWidth: Math.floor(innerWidth * 0.45), textureHeight: Math.floor(innerHeight * 0.45), color: new THREE.Color('#8A8178'), clipBias: 0.003 })
      refl.rotation.x = -Math.PI / 2; refl.position.set(0, -0.001, zc); s.add(refl); this.refl = refl
    }
    const floor = mk(new THREE.PlaneGeometry(W, L), floorMat, [0, 0, zc], [-Math.PI / 2, 0, 0])
    // 地面上的細縫（石材分割）
    const seamMat = new THREE.MeshBasicMaterial({ color: '#0C0A08', transparent: true, opacity: 0.55 })
    for (let z = Z0 - 1.5; z > Z1; z -= 3) { const sm = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.008), seamMat); sm.rotation.x = -Math.PI / 2; sm.position.set(0, 0.002, z); s.add(sm) }

    // 環境光：很低，讓聚光燈主導，形成明暗層次
    s.add(new THREE.HemisphereLight('#FFE9C7', '#0E0C0A', 0.42))
    const fill = new THREE.PointLight('#FFD9A0', 6, 16, 2); fill.position.set(0, H - 0.4, 1.2); s.add(fill)
    const fill2 = fill.clone(); fill2.position.set(0, H - 0.4, -10); s.add(fill2)
    const fill3 = fill.clone(); fill3.position.set(0, H - 0.4, -21); s.add(fill3)
    this.fills = [fill, fill2, fill3]

    // 長椅（面向第二件作品）
    const bench = new THREE.Group()
    const leather = new THREE.MeshStandardMaterial({ color: '#2A211A', roughness: 0.55, metalness: 0 })
    const steel = new THREE.MeshStandardMaterial({ color: '#0E0D0C', roughness: 0.35, metalness: 0.8 })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 1.9), leather); seat.position.y = 0.44; seat.castShadow = true; bench.add(seat)
    for (const z of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.04), steel); lg.position.set(0, 0.2, z); lg.castShadow = true; bench.add(lg) }
    bench.position.set(-1.7, 0, -12.2); s.add(bench)

    // 牆面洗牆燈：在作品之間打出一圈圈柔和的光暈，讓牆面有明暗層次
    // （用漸層貼圖做光暈，不用真的燈：省效能）
    const pool = canvasTex(256, 512, (g, w, h) => {
      // 橢圓形、四邊完全淡到 0 的光暈（上緣最亮，像燈從天花板往下打）
      const img = g.createImageData(w, h), d = img.data
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - w / 2) / (w / 2), dy = y / h
        const r = Math.sqrt(dx * dx * (1 + dy * 0.6) + Math.pow(Math.max(0, dy - 0.05) / 0.95, 2) * 1.0)
        let v = Math.max(0, 1 - r); v = v * v * (3 - 2 * v)
        v *= Math.min(1, y / (h * 0.06))              // 貼天花板那一小段也淡入
        const k = (y * w + x) * 4; d[k] = 255; d[k + 1] = 208; d[k + 2] = 150; d[k + 3] = Math.round(v * 0.5 * 255)
      }
      g.putImageData(img, 0, 0)
    })
    this.pools = []
    for (const z of [3.2, -2.6, -9, -15, -21.5]) for (const sd of [-1, 1]) {
      if ((z === -9 && sd < 0) || (z === -15 && sd > 0)) continue
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.9), new THREE.MeshBasicMaterial({ map: pool, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }))
      m.position.set(sd * (W / 2 - 0.004), H - 1.95, z); m.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2; s.add(m); this.pools.push(m)
    }
    this.entrance()
    this.dust()
  }

  // 入口：展廳大門。門上寫展名，往前走時兩扇門往內打開
  entrance() {
    const s = this.scene, DZ = this.DZ = 4.0, OW = 2.6, OH = 3.3, T = 0.3
    const wallMat = new THREE.MeshStandardMaterial({ color: C.wall, roughness: 0.9 })
    const mk = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T), wallMat); m.position.set(x, y, DZ); m.castShadow = m.receiveShadow = true; s.add(m) }
    const side = (W - OW) / 2
    mk(side, H, -(OW / 2 + side / 2), H / 2); mk(side, H, OW / 2 + side / 2, H / 2); mk(OW, H - OH, 0, OH + (H - OH) / 2)
    // 門框：鍍金飾條
    const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
    for (const [w, h, x, y] of [[OW + 0.24, 0.12, 0, OH + 0.06], [0.12, OH, -OW / 2 - 0.06, OH / 2], [0.12, OH, OW / 2 + 0.06, OH / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.06), gold); m.position.set(x, y, DZ); s.add(m) }
    // 門上的展名（兩扇門共用一張圖，各取一半）
    const tex = canvasTex(1560, 1980, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A211A'); gr.addColorStop(0.5, '#231C16'); gr.addColorStop(1, '#1A1511')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      for (let k = 0; k < 900; k++) { c.strokeStyle = `rgba(${Math.random() < 0.5 ? '60,45,32' : '14,11,8'},${0.08 + Math.random() * 0.12})`; c.lineWidth = 0.6 + Math.random() * 1.8; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (Math.random() - 0.5) * 18, h * 0.33, x + (Math.random() - 0.5) * 18, h * 0.66, x + (Math.random() - 0.5) * 12, h); c.stroke() }
      c.strokeStyle = 'rgba(201,168,106,.55)'; c.lineWidth = 3
      for (const ox of [0, w / 2]) { c.strokeRect(ox + 56, 56, w / 2 - 112, h - 112); c.strokeRect(ox + 72, 72, w / 2 - 144, h - 144) }
      c.textAlign = 'center'
      c.fillStyle = C.accent; c.font = `500 30px ${MONO}`; c.fillText('PORTFOLIO EXHIBITION · 2026', w / 2, 420)
      c.fillStyle = '#EADFC6'; c.font = `700 190px ${SERIF}`; c.fillText('蔡 岳 樺', w / 2, 680)
      c.fillStyle = C.accent; c.font = `700 92px ${SERIF}`; c.fillText('作 品 展', w / 2, 830)
      c.fillRect(w / 2 - 60, 900, 120, 3)
      c.fillStyle = '#CFC6B6'; c.font = `500 40px ${SANS}`; c.fillText('把設計一路交付到 production', w / 2, 1010)
      c.fillStyle = '#9C9384'; c.font = `400 28px ${MONO}`; c.fillText('TIM TSAI — PRODUCT DESIGNER', w / 2, 1080)
      c.font = `400 30px ${SANS}`; c.fillText('三個案例　·　參與專案全紀錄', w / 2, 1150)
      c.fillStyle = '#C9A86A'; c.font = `500 32px ${SANS}`; c.fillText(coarse ? '往上滑，推開大門 ↑' : '往下捲動，推開大門 ↓', w / 2, 1260)
    })
    const wood = new THREE.MeshStandardMaterial({ color: '#211A14', roughness: 0.55, metalness: 0.05 })
    this.doors = []
    for (const sd of [-1, 1]) {
      const t = tex.clone(); t.needsUpdate = true; t.repeat.set(0.5, 1); t.offset.set(sd < 0 ? 0 : 0.5, 0)
      const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.08 })
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(OW / 2 - 0.01, OH - 0.02, 0.08), [wood, wood, wood, wood, face, wood])
      leaf.castShadow = leaf.receiveShadow = true
      const pivot = new THREE.Group(); pivot.position.set(sd * OW / 2, 0, DZ + 0.05)
      leaf.position.set(-sd * (OW / 4), OH / 2 - 0.005, 0)
      pivot.add(leaf)
      // 把手：直立的金屬握把
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 16), gold)
      bar.position.set(-sd * (OW / 2 - 0.16), 0.72, 0.09); pivot.add(bar)
      for (const y of [0.45, 0.99]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), gold); st.rotation.x = Math.PI / 2; st.position.set(-sd * (OW / 2 - 0.16), y, 0.06); pivot.add(st) }
      s.add(pivot); this.doors.push({ pivot, sd })
    }
    // 門外的燈：照在門上
    for (const x of [-0.85, 0.85]) this.spot([x, H - 0.05, DZ + 2.4], [x * 0.6, 1.7, DZ + 0.1], 30, 0.5, x < 0)
  }

  dust() {
    // 光束裡飄的微塵：增加空氣感
    const n = LOW ? 260 : 700
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); this.dustV = new Float32Array(n)
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * W * 0.95; pos[i * 3 + 1] = Math.random() * H; pos[i * 3 + 2] = lerp(Z1 + 1, Z0 - 1, Math.random()); this.dustV[i] = 0.02 + Math.random() * 0.05 }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const sprite = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w) })
    const mat = new THREE.PointsMaterial({ size: 0.022, map: sprite, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })
    this.dustPts = new THREE.Points(geo, mat); this.scene.add(this.dustPts)
  }

  // 聚光燈＋燈具＋可見光束（漸層）
  spot(from, to, intensity, angle, shadow, beam = true) {
    const s = this.scene
    const L = new THREE.SpotLight('#FFE2B5', 0, 0, angle, 0.72, 2)
    L.position.set(...from); L.target.position.set(...to); s.add(L); s.add(L.target)
    L.userData.full = intensity
    if (shadow && !LOW) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0004; L.shadow.radius = 4; L.shadow.camera.near = 0.3; L.shadow.camera.far = 12 }
    ;(this.spots || (this.spots = [])).push(L)
    // 燈具
    const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize()
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.2, 20), new THREE.MeshStandardMaterial({ color: '#0D0C0B', roughness: 0.4, metalness: 0.8 }))
    body.position.set(...from); body.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); s.add(body)
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE9C4').multiplyScalar(3), toneMapped: false }))
    lens.position.copy(body.position).addScaledVector(dir, 0.101); lens.lookAt(lens.position.clone().add(dir)); s.add(lens)
    ;(this.lenses || (this.lenses = [])).push(lens)
    if (!beam) return L
    // 可見光束：圓錐，越往下越淡、邊緣也淡（假體積光）
    const len = new THREE.Vector3(...to).distanceTo(new THREE.Vector3(...from)) * 0.92
    const rad = Math.tan(angle) * len * 0.82
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, rad, len, 40, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color('#FFDDA6') } },
      vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ vY = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uOp; uniform vec3 uCol; varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fall = pow(vY, 1.8); gl_FragColor = vec4(uCol, uOp * edge * fall * 0.075); }`
    }))
    cone.position.copy(new THREE.Vector3(...from)).addScaledVector(dir, len / 2 + 0.1)
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)
    s.add(cone); L.userData.cone = cone
    return L
  }

  // ── 展品 ──────────────────────────────────────────
  exhibits() {
    const s = this.scene
    this.hits = []
        const slots = [{ side: -1, z: -6 }, { side: 1, z: -12 }, { side: -1, z: -18 }]
    this.stations = [{ kind: 'title', kicker: '大門', title: '蔡岳樺 作品展', blurb: `三個案例，加上三年參與過的專案全紀錄。${coarse ? '往上滑' : '往下捲動'}，走進展廳。` }]
    this.items.forEach((it, i) => {
      const sl = slots[i]; const x = sl.side * (W / 2)
      const g = new THREE.Group()
      g.position.set(x - sl.side * 0.001, 1.75, sl.z)
      g.rotation.y = sl.side < 0 ? Math.PI / 2 : -Math.PI / 2
      // 畫框：三段階梯的鍍金畫框（外緣古銅 → 斜面亮金 → 內緣暗金），畫布內凹
      const aw = 1.2, ah = 1.5
      const steps = [{ w: 0.05, d: 0.11, c: '#5E4A2A', r: 0.4 }, { w: 0.065, d: 0.085, c: C.accent, r: 0.26 }, { w: 0.03, d: 0.055, c: '#8A6B3A', r: 0.34 }]
      let off = steps.reduce((a, b) => a + b.w, 0)
      for (const st of steps) {
        const m = new THREE.MeshStandardMaterial({ color: st.c, roughness: st.r, metalness: 0.92 })
        const ow = aw + off * 2, oh = ah + off * 2
        for (const [w, h, px, py] of [[ow, st.w, 0, (oh - st.w) / 2], [ow, st.w, 0, -(oh - st.w) / 2], [st.w, oh - st.w * 2, -(ow - st.w) / 2, 0], [st.w, oh - st.w * 2, (ow - st.w) / 2, 0]]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, st.d), m); b.position.set(px, py, st.d / 2); b.castShadow = true; b.receiveShadow = true; g.add(b)
        }
        off -= st.w
      }
      // 畫布：圖片做成畫作質感（暖色、顆粒、邊緣微暗）＋畫布紋理凹凸＋一層凡尼斯光澤
      const art = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0, bumpMap: this.weaveTex(), bumpScale: 0.55, clearcoat: 0.28, clearcoatRoughness: 0.45 }))
      art.position.z = 0.03; art.receiveShadow = true; g.add(art)
      this.paintify(it.cover).then(t => { art.material.map = t; art.material.needsUpdate = true })
      // 畫布側邊（從畫框內緣看得到一點厚度）
      const edge = new THREE.Mesh(new THREE.BoxGeometry(aw, ah, 0.02), new THREE.MeshStandardMaterial({ color: '#D8CFBE', roughness: 0.9 })); edge.position.z = 0.019; g.add(edge)
      s.add(g)
      // 說明卡（在作品右手邊）
      const lab = this.labelCard(it, i)
      const lz = sl.z + (sl.side < 0 ? -1.42 : 1.42)
      lab.position.set(x - sl.side * 0.012, 1.42, lz); lab.rotation.y = g.rotation.y; s.add(lab)
      // 打光：作品一盞、說明卡一盞小的
      const from = [x - sl.side * 1.7, H - 0.05, sl.z + 0.25], to = [x, 1.75, sl.z]
      this.spot(from, to, 34, 0.36, true)
      this.hits.push({ mesh: art, group: g, to: it.to, i: i + 1 })
            // 站點：站在作品前約 3.4 公尺，視線略偏向說明卡
      const look = new THREE.Vector3(x, 1.68, sl.z + (sl.side < 0 ? -0.42 : 0.42))
      const pos = new THREE.Vector3(x - sl.side * 3.45, EYE, sl.z - (sl.side < 0 ? 0.25 : -0.25))
      this.stations.push({ kind: 'case', ...it, pos, look, art: new THREE.Vector3(x, 1.75, sl.z), side: sl.side })
    })
    this.recordPiece()
  }

  weaveTex() {
    if (this._weave) return this._weave
    const t = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
      const n = 16, sz = w / n
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const over = (x + y) % 2 === 0
        const gr = over ? g.createLinearGradient(x * sz, 0, x * sz + sz, 0) : g.createLinearGradient(0, y * sz, 0, y * sz + sz)
        gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(0.5, over ? '#c8c8c8' : '#b0b0b0'); gr.addColorStop(1, '#5a5a5a')
        g.fillStyle = gr; g.fillRect(x * sz, y * sz, sz, sz)
      }
    }, false)
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 32.5)
    return (this._weave = t)
  }
  paintify(src) {
    return new Promise(res => {
      const img = new Image(); img.decoding = 'async'
      img.onload = () => {
        const w = 1216, h = 1520
        const t = canvasTex(w, h, (c) => {
          c.drawImage(img, 0, 0, w, h)
          // 暖色調、像油彩的厚度：輕微的暖色疊加
          c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(246,232,206,0.55)'; c.fillRect(0, 0, w, h)
          c.globalCompositeOperation = 'source-over'
          // 細顆粒
          const gi = c.getImageData(0, 0, w, h), d = gi.data
          for (let k = 0; k < d.length; k += 4) { const n = (Math.random() - 0.5) * 14; d[k] += n; d[k + 1] += n; d[k + 2] += n }
          c.putImageData(gi, 0, 0)
          // 邊緣微暗（像畫作在畫框裡的陰影與歲月）
          const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.38, w / 2, h / 2, Math.max(w, h) * 0.72)
          vg.addColorStop(0, 'rgba(40,28,16,0)'); vg.addColorStop(1, 'rgba(40,28,16,0.38)')
          c.fillStyle = vg; c.fillRect(0, 0, w, h)
          // 畫框內緣投下的細陰影
          const sh = 26
          for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, sh, 0, 0, w, sh], [0, 0, sh, 0, 0, 0, sh, h]]) { const lg = c.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, 'rgba(20,14,8,.45)'); lg.addColorStop(1, 'rgba(20,14,8,0)'); c.fillStyle = lg; c.fillRect(rx, ry, rw, rh) }
        })
        res(t)
      }
      img.onerror = () => res(null)
      img.src = src
    })
  }

  labelCard(it, i) {
    const tex = canvasTex(720, 900, (c, w, h) => {
      c.fillStyle = '#EEE7D7'; c.fillRect(0, 0, w, h)
      c.fillStyle = '#7A6A4E'; c.font = `500 30px ${MONO}`; c.fillText(`NO. ${String(i + 1).padStart(2, '0')}`, 60, 92)
      c.fillStyle = '#8C7650'; c.font = `500 30px ${SANS}`; c.fillText(it.kicker.trim(), 60, 150)
      c.fillStyle = '#1C1814'; c.font = `700 64px ${SERIF}`; const n = wrapText(c, it.title.trim(), 60, 250, 600, 80, 2)
      c.fillStyle = '#C9A86A'; c.fillRect(60, 250 + (n - 1) * 80 + 44, 70, 4)
      c.fillStyle = '#3E372F'; c.font = `400 33px ${SANS}`; wrapText(c, it.blurb.trim(), 60, 250 + (n - 1) * 80 + 120, 600, 52, 7)
      c.fillStyle = '#8C7650'; c.font = `500 30px ${SANS}`; c.fillText('點畫作進入這件作品 →', 60, h - 70)
    })
    const g = new THREE.Group()
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.012), [0, 0, 0, 0, 0, 0].map((_, k) => k === 4 ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }) : new THREE.MeshStandardMaterial({ color: '#D9D1BF', roughness: 0.9 })))
    card.position.z = 0.006; card.castShadow = true; card.receiveShadow = true; g.add(card)
    return g
  }

  recordPiece() {
    const s = this.scene, st = this.stats
    const get = (i, d) => st[i] || d
    const tex = canvasTex(2400, 1440, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1F1B17'); gr.addColorStop(1, '#14110E')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      c.strokeStyle = 'rgba(201,168,106,.35)'; c.lineWidth = 3; c.strokeRect(60, 60, w - 120, h - 120)
      c.fillStyle = C.accent; c.font = `500 44px ${MONO}`; c.fillText('RECORD · 參與專案全紀錄', 150, 210)
      const big = get(1, { v: '55+', k: '套系統與網站' })
      c.fillStyle = '#E2C790'; c.font = `700 520px ${SERIF}`; c.fillText(big.v, 140, 760)
      c.fillStyle = '#E9DEC5'; c.font = `700 92px ${SERIF}`; c.fillText(big.k, 160, 900)
      const rest = [get(0, { v: '21', k: '所大專院校' }), get(2, { v: '8', k: '個政府與法人單位' }), get(3, { v: '3', k: '年實務經驗' })]
      rest.forEach((r, k) => {
        const x = 150 + k * 700
        c.fillStyle = 'rgba(201,168,106,.5)'; c.fillRect(x, 1040, 560, 2)
        c.fillStyle = '#E2C790'; c.font = `700 120px ${SERIF}`; c.fillText(r.v, x, 1190)
        c.fillStyle = '#B4ACA0'; c.font = `500 46px ${SANS}`; c.fillText(r.k, x, 1270)
      })
    })
    const g = new THREE.Group(); g.position.set(0, 1.9, Z1 + 0.002)
    const pw = 3.6, ph = 2.16
    const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.06), [0, 0, 0, 0, 0, 0].map((_, k) => k === 4 ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.15 }) : new THREE.MeshStandardMaterial({ color: '#0F0D0B', roughness: 0.6 })))
    panel.position.z = 0.03; panel.castShadow = true; panel.receiveShadow = true; g.add(panel)
    s.add(g)
    for (const x of [-1.1, 1.1]) this.spot([x, H - 0.05, Z1 + 2.2], [x * 0.7, 1.9, Z1], 40, 0.42, x < 0)
    this.hits.push({ mesh: panel, group: g, to: '#record', i: 4 })
    this.stations.push({ kind: 'record', kicker: '實績', title: '參與專案全紀錄', blurb: `${get(0, { v: '21' }).v} 所大專院校、政府與法人單位，三年內 ${get(1, { v: '55+' }).v} 套以上的系統與網站。`, to: '#record', pos: new THREE.Vector3(0, EYE, Z1 + 4.6), look: new THREE.Vector3(0, 1.8, Z1), art: new THREE.Vector3(0, 1.9, Z1) })
  }

  // ── 導覽路線 ───────────────────────────────────────
  path() {
    const st = this.stations
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    st[0].pos = V(0, EYE, 8.3); st[0].look = V(0, 1.72, 4)
    // 關鍵影格：站點（停留）與過場點
    const K = [
      { p: st[0].pos, l: st[0].look, s: 0 },
      { p: V(0, EYE, 5.4), l: V(0, 1.7, 0) },
      { p: V(0.15, EYE, 2.0), l: V(-0.8, 1.7, -6) },
      { p: V(0.5, EYE, -2.2), l: V(-2.6, 1.7, -6.8) },
    ]
    const caseSt = st.filter(x => x.kind === 'case')
    caseSt.forEach((c, k) => {
      K.push({ p: c.pos, l: c.look, s: st.indexOf(c) })
      const next = caseSt[k + 1]
      if (next) K.push({ p: V(0, EYE, (c.art.z + next.art.z) / 2), l: V(next.side * 1.2, 1.7, next.art.z - 2) })
    })
    const rec = st.find(x => x.kind === 'record')
    if (rec) { K.push({ p: V(0, EYE, rec.pos.z + 3.2), l: V(0, 1.8, Z1) }); K.push({ p: rec.pos, l: rec.look, s: st.indexOf(rec) }) }
    this.K = K
    this.curveP = new THREE.CatmullRomCurve3(K.map(k => k.p), false, 'catmullrom', 0.35)
    this.curveL = new THREE.CatmullRomCurve3(K.map(k => k.l), false, 'catmullrom', 0.35)
    // 捲動權重：移動段 1，站點停留 0.9（停在畫作前讀說明）
    const segs = []; let tot = 0
    K.forEach((k, i) => {
      if (k.s !== undefined) { segs.push({ hold: i, w: i === 0 ? 0.55 : 0.9 }); tot += i === 0 ? 0.55 : 0.9 }
      if (i < K.length - 1) { const d = K[i].p.distanceTo(K[i + 1].p); const w = clamp(d / 4.2, 0.45, 1.3); segs.push({ from: i, w }); tot += w }
    })
    let acc = 0; segs.forEach(s => { s.a = acc / tot; acc += s.w; s.b = acc / tot })
    this.segs = segs
    // 每個站點在捲動上的位置（拿來跳轉）
    this.stationU = st.map((x, si) => { const sg = segs.find(s => s.hold !== undefined && K[s.hold].s === si); return sg ? (sg.a + sg.b) / 2 : 0 })
    this.u = 0; this.uT = 0
  }
  sample(u) {
    const n = this.K.length - 1
    const sg = this.segs.find(s => u <= s.b) || this.segs[this.segs.length - 1]
    let t, active = -1
    if (sg.hold !== undefined) { t = sg.hold / n; active = this.K[sg.hold].s; const local = (u - sg.a) / (sg.b - sg.a); return { t, active, local } }
    const local = clamp((u - sg.a) / (sg.b - sg.a), 0, 1)
    t = (sg.from + smoother(local)) / n
    return { t, active: -1, local, moving: true }
  }

  // ── 後製：輝光、暗角、底片顆粒（畫面層次）────────────
  post() {
    if (LOW) return
    const comp = this.composer = new EffectComposer(this.renderer)
    comp.addPass(new RenderPass(this.scene, this.cam))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.18, 0.4, 0.96)
    comp.addPass(this.bloom)
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uFade; varying vec2 vUv;
        float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.0) * 43758.5453); }
        void main(){
          vec4 c = texture2D(tDiffuse, vUv);
          vec2 d = vUv - .5; float v = smoothstep(.85, .18, length(d*vec2(1.15,1.0)));
          c.rgb *= mix(.42, 1.0, v);                                  // 暗角：四周往暖黑漸層
          c.rgb += (rnd(vUv) - .5) * .018;                             // 細顆粒
          c.rgb = mix(c.rgb, vec3(0.078,0.071,0.063), uFade);          // 開場與離場的淡入淡出
          gl_FragColor = c; }`
    })
    comp.addPass(this.grade)
    comp.addPass(new OutputPass())
  }

  // ── HUD（HTML 疊層）────────────────────────────────
  hud() {
    const v = this.view
    v.insertAdjacentHTML('beforeend', `
      <div class="h3d-fade-t"></div><div class="h3d-fade-b"></div>
      <div class="h3d-veil"><div><p>展廳開燈中</p><i></i></div></div>
      <div class="h3d-card" aria-live="polite"><p class="k"></p><h2></h2><p class="s"></p><button class="go" type="button">進入這件作品 →</button></div>
      <nav class="h3d-map" aria-label="展區導覽"></nav>
      <div class="h3d-hint"><span class="mouse"><i></i></span><span class="tx">${coarse ? '往上滑，走進展廳' : '往下捲動，走進展廳'}</span></div>
      <button class="h3d-skip" type="button">略過展示廳，直接看作品 ↓</button>`)
    this.$card = v.querySelector('.h3d-card'); this.$veil = v.querySelector('.h3d-veil'); this.$map = v.querySelector('.h3d-map'); this.$hint = v.querySelector('.h3d-hint')
  }
  buildMap() {
    const names = this.stations.map((s, i) => i === 0 ? '大門' : s.kind === 'record' ? '實績' : `展品 ${String(i).padStart(2, '0')}`)
    this.$map.innerHTML = names.map((n, i) => `<button type="button" data-i="${i}"><b></b><span>${n}</span></button>`).join('')
    this.$map.querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.goStation(+b.dataset.i)))
  }

  events() {
    this.buildMap()
    this.onResize = () => this.resize()
    addEventListener('resize', this.onResize)
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    this.onMove = e => { const r = this.view.getBoundingClientRect(); this.mouse.x = (e.clientX - r.left) / r.width * 2 - 1; this.mouse.y = (e.clientY - r.top) / r.height * 2 - 1; this.hoverTest() }
    this.view.addEventListener('pointermove', this.onMove)
    this.view.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = 0; this.setHover(null) })
    this.view.addEventListener('click', e => { if (e.target.closest('button,a,nav')) return; const h = this.pick(e); if (h) this.enter(h) })
    this.$card.querySelector('.go').addEventListener('click', () => { const st = this.stations[this.activeSt]; if (!st) return; const h = this.hits.find(x => x.i === this.activeSt); h ? this.enter(h) : null })
    this.view.querySelector('.h3d-skip').addEventListener('click', () => { const b = this.section.querySelector(':scope > .skip'); if (b) b.click(); else document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }) })
    // 鍵盤：← → 走到上／下一站，Enter 進入目前的作品（攔在 Vue 原本的展台快捷鍵之前）
    this.onKey = e => {
      if (!this.inView()) return
      if (e.key === 'ArrowRight') { this.goStation(Math.min(this.stations.length - 1, this.nearestSt() + 1)); e.preventDefault(); e.stopPropagation() }
      else if (e.key === 'ArrowLeft') { this.goStation(Math.max(0, this.nearestSt() - 1)); e.preventDefault(); e.stopPropagation() }
      else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a,input'))) { const h = this.hits.find(x => x.i === this.activeSt); if (h) { this.enter(h); e.preventDefault() } e.stopPropagation() }
    }
    document.addEventListener('keydown', this.onKey, true)
    this.ray = new THREE.Raycaster()
  }
  inView() { const r = this.track.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5 }
  nearestSt() { let b = 0, d = 9; this.stationU.forEach((u, i) => { const dd = Math.abs(u - this.uT); if (dd < d) { d = dd; b = i } }); return b }
  goStation(i) {
    const u = this.stationU[i]; const r = this.track.getBoundingClientRect(); const top = scrollY + r.top
    scrollTo({ top: top + u * (r.height - innerHeight), behavior: 'smooth' })
  }
  pick(e) {
    const r = this.view.getBoundingClientRect()
    const p = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1))
    this.ray.setFromCamera(p, this.cam)
    const hit = this.ray.intersectObjects(this.hits.map(h => h.group), true)[0]
    if (!hit || hit.distance > 9) return null
    let o = hit.object; while (o && !this.hits.find(h => h.group === o)) o = o.parent
    return this.hits.find(h => h.group === o) || null
  }
  hoverTest() {
    if (coarse || this.flying) return
    clearTimeout(this.ht); this.ht = setTimeout(() => {
      const r = this.view.getBoundingClientRect()
      const h = this.pick({ clientX: r.left + (this.mouse.x + 1) / 2 * r.width, clientY: r.top + (this.mouse.y + 1) / 2 * r.height }); this.setHover(h)
    }, 30)
  }
  setHover(h) { this.hover = h; this.view.style.cursor = h ? 'pointer' : '' }

  // 點畫作：走到畫作前、淡出、進入案例頁
  enter(h) {
    if (this.flying) return
    const st = this.stations[h.i]
    if (h.to === '#record') { document.getElementById('record')?.scrollIntoView({ behavior: 'smooth' }); return }
    this.flying = { t0: performance.now(), p0: this.cam.position.clone(), l0: this.lookNow.clone(), st, to: h.to }
    this.view.classList.add('flying')
  }

  resize() {
    const w = this.view.clientWidth, h = this.view.clientHeight
    this.renderer.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.fov = w / h < 0.8 ? 64 : w / h < 1.2 ? 58 : 52   // 直式螢幕視角放寬，畫作才放得進來
    this.cam.updateProjectionMatrix()
    if (this.composer) { this.composer.setSize(w, h); this.composer.setPixelRatio(this.renderer.getPixelRatio()) }
    if (this.bloom) this.bloom.resolution.set(w / 2, h / 2)
  }

  progress() {
    const r = this.track.getBoundingClientRect()
    return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1)
  }

  loop(now) {
    if (!this.alive) return
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now
    const r = this.track.getBoundingClientRect()
    if (r.bottom < -50 || r.top > innerHeight + 50) return   // 不在畫面上就不畫
    const time = (now - this.t0) / 1000
    // 開燈：燈一盞一盞亮起
    this.lightsOn = reduce ? 1 : Math.min(1, this.lightsOn + dt / 2.2)
    this.spots.forEach((L, i) => { const k = clamp(this.lightsOn * 2.4 - i * 0.08, 0, 1); L.intensity = L.userData.full * smoother(k); const c = L.userData.cone; if (c) c.material.uniforms.uOp.value = smoother(k) })
    this.lenses.forEach((m, i) => m.visible = this.lightsOn * 2.4 - i * 0.08 > 0.05)
    this.fills.forEach(f => f.intensity = 6 * smoother(this.lightsOn))
    this.pools.forEach(m => m.material.opacity = 0.75 * smoother(this.lightsOn))
    if (!this.shadowDone && this.frames++ > 2) { this.renderer.shadowMap.needsUpdate = true; this.shadowDone = true }
    this.slot.material.color.setRGB(1, 0.89, 0.69).multiplyScalar(0.12 + 0.75 * smoother(this.lightsOn))
    if (this.lightsOn > 0.25) this.$veil.classList.add('off')

    // 路線：捲動位置平滑跟上
    this.uT = this.progress()
    this.u += (this.uT - this.u) * (1 - Math.exp(-dt / 0.22))
    const S = this.sample(this.u)
    const pos = this.curveP.getPoint(S.t), look = this.curveL.getPoint(S.t)
    // 走路時極輕微的起伏
    const speed = Math.abs(this.uT - this.u)
    if (!reduce) pos.y += Math.sin(time * 7.2) * 0.012 * clamp(speed * 40, 0, 1)
    // 滑鼠帶動視線
    this.mouse.sx += (this.mouse.x - this.mouse.sx) * (1 - Math.exp(-dt / 0.35))
    this.mouse.sy += (this.mouse.y - this.mouse.sy) * (1 - Math.exp(-dt / 0.35))
    const fwd = look.clone().sub(pos); const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize()
    look.addScaledVector(right, this.mouse.sx * 0.28 * fwd.length() / 3.4).add(new THREE.Vector3(0, -this.mouse.sy * 0.16 * fwd.length() / 3.4, 0))
    let fade = 1 - smoother(clamp(this.lightsOn * 1.6, 0, 1))
    if (this.flying) {
      const f = this.flying, k = clamp((now - f.t0) / (reduce ? 350 : 1100), 0, 1), e = smoother(k)
      const st = f.st, n = new THREE.Vector3(-st.side, 0, 0)
      const p1 = st.art.clone().addScaledVector(n, 1.25); p1.y = 1.7
      pos.lerpVectors(f.p0, p1, e); look.lerpVectors(f.l0, st.art, e)
      fade = Math.max(fade, smoother(clamp((k - 0.55) / 0.45, 0, 1)))
      if (k >= 1 && !f.done) { f.done = true; location.hash = f.to }
    }
    this.cam.position.copy(pos); this.lookNow = look; this.cam.lookAt(look)
    // 開門：越靠近門開得越大（往回捲會關上）
    const open = smoother(clamp((8.0 - pos.z) / 2.4, 0, 1))
    if (open !== this.openPrev) { this.doors.forEach(d => d.pivot.rotation.y = -d.sd * open * 1.72); this.openPrev = open; if (this.shadowDone) this.renderer.shadowMap.needsUpdate = true }

    // 微塵
    const pa = this.dustPts.geometry.attributes.position
    if (!reduce) {
    for (let i = 0; i < pa.count; i++) { let y = pa.getY(i) + this.dustV[i] * dt * (Math.sin(time + i) > 0 ? 1 : -0.6); if (y > H) y = 0.1; if (y < 0) y = H - 0.1; pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(time * 0.3 + i) * dt * 0.01) }
    pa.needsUpdate = true
    }

    // HUD
    const act = S.active
    if (act !== this.activeSt) {
      this.activeSt = act
      if (act > 0) {
        const st = this.stations[act]
        this.$card.querySelector('.k').textContent = st.kicker
        this.$card.querySelector('h2').textContent = st.title
        this.$card.querySelector('.s').textContent = st.blurb
        const go = this.$card.querySelector('.go'); go.hidden = st.kind === 'title'; go.textContent = st.kind === 'record' ? '看完整清單 ↓' : '進入這件作品 →'
        this.$card.classList.add('on')
      } else this.$card.classList.remove('on')
    }
    const near = this.nearestSt()
    this.$map.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === near))
    this.$hint.classList.toggle('gone', this.uT > 0.02)
    // 漸層層次：越往裡走，霧越淡一點，讓底牆浮出來
    this.scene.fog.density = lerp(0.036, 0.024, this.u)

    // 效能自動調整：開燈後每 40 幀量一次，太慢就一級一級降（解析度 → 倒影 → 輝光）
    if (this.lightsOn >= 1 && (this.qLevel || 0) < 4) {
      (this.ft || (this.ft = [])).push(dt)
      if (this.ft.length >= 40) {
        const sorted = this.ft.slice().sort((a, b) => a - b); const med = sorted[20]; this.ft = []
        if (med > 0.021) {
          // 先關倒影、再關輝光，最後才降解析度（最低 1 倍，避免畫面糊掉）
          if (this.refl && this.refl.visible) { this.refl.visible = false; this.floorMat.opacity = 1; this.floorMat.transparent = false; this.floorMat.needsUpdate = true; this.qLevel = 1 }
          else if (this.bloom && this.bloom.enabled) { this.bloom.enabled = false; this.qLevel = 2 }
          else if (this.renderer.getPixelRatio() > 1) { this.renderer.setPixelRatio(1); this.resize(); this.qLevel = 3 }
          else this.qLevel = 4
        } else this.qLevel = 4
      }
    }
    if (this.composer) { this.grade.uniforms.uTime.value = time % 10; this.grade.uniforms.uFade.value = fade; this.composer.render(dt) }
    else { this.renderer.render(this.scene, this.cam); this.view.style.setProperty('--fade', fade.toFixed(3)) }
  }

  destroy() {
    this.alive = false
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.onResize)
    document.removeEventListener('keydown', this.onKey, true)
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose() }) })
    if (this.composer) this.composer.dispose()
    this.renderer.dispose(); this.renderer.forceContextLoss && this.renderer.forceContextLoss()
  }
}

// ── 掛載：Vue 每次回到首頁會重建 section.hall，這裡跟著建／拆 ──
let cur = null
function check() {
  const sec = document.querySelector('section.hall')
  if (cur && (!sec || cur.section !== sec || !document.body.contains(cur.section))) { cur.destroy(); cur = null }
  if (sec && !cur && !sec.hasAttribute('data-h3d')) {
    if (!document.querySelector('#work .cases a.card.live')) return   // 等作品卡片渲染出來
    try { cur = new Hall3D(sec) } catch (e) { console.warn('3D 展示廳啟用失敗，改用平面版', e); sec.removeAttribute('data-h3d'); sec.querySelector('.h3d-track')?.remove(); cur = null; disabled = true }
  }
}
let disabled = false
if (webglOK()) {   // 手機、平板、減少動態都用 3D；只有不支援 WebGL 才保留平面版
  const go = () => { if (!disabled) check() }
  new MutationObserver(go).observe(document.getElementById('app') || document.body, { childList: true, subtree: true })
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load(`700 100px ${SERIF}`, '蔡岳樺作品展森活營家英語檢定練習華語中心排課系統實績參與專案全紀錄'), document.fonts.load(`500 40px ${SANS}`, '把設計一路交付到點畫作進入這件作品三個案例'), document.fonts.load(`500 40px ${MONO}`, 'PORTFOLIO')]).catch(() => {})
    : Promise.resolve()
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(go)
}
