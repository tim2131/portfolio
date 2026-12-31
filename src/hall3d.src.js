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
// 展廳主題（牆面、地面、燈光）。預設主題由 <html data-hall-theme> 或網址 ?hall= 指定
const THEMES = {
  night:  { name: '夜間展廳', bg: '#141210', wall: '#3A332C', end: '#322C26', ceil: '#100E0C', floor: '#16130F', fr: 0.42, refl: '#8A8178', fog: [0.036, 0.024], hemi: 0.42, env: 0.28, exp: 1.3, fill: 6, pools: 0.75, spot: 1, ui: 'dark' },
  museum: { name: '暖白美術館', bg: '#E8E2D7', wall: '#E7E1D6', end: '#DCD4C6', ceil: '#F1ECE4', floor: '#8A8378', fr: 0.36, refl: '#C9C2B6', fog: [0.010, 0.006], hemi: 1.15, env: 0.75, exp: 1.0, fill: 12, pools: 0.22, spot: 0.8, ui: 'light' },
  greige: { name: '灰褐畫廊', bg: '#3B3530', wall: '#8C8276', end: '#7E7468', ceil: '#2A2521', floor: '#3A2F26', fr: 0.4, refl: '#9C9286', fog: [0.016, 0.010], hemi: 0.95, env: 0.55, exp: 1.15, fill: 10, pools: 0.45, spot: 1, ui: 'light' },
  green:  { name: '墨綠展廳', bg: '#17201C', wall: '#3C5246', end: '#33473C', ceil: '#141B18', floor: '#2B241D', fr: 0.4, refl: '#8E9A90', fog: [0.018, 0.012], hemi: 0.9, env: 0.5, exp: 1.2, fill: 10, pools: 0.5, spot: 1, ui: 'dark' }
}
const TH = THEMES[new URLSearchParams(location.search).get('hall') || document.documentElement.dataset.hallTheme || 'greige'] || THEMES.greige
const SERIF = '"Noto Serif TC","Noto Serif CJK TC",Georgia,serif'
const SANS = '"Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif'
const MONO = '"JetBrains Mono",ui-monospace,Menlo,monospace'

// 展區名牌的牌面：霧面、微微自發光，燈打在上面不會反光把字洗白
const signFace = map => new THREE.MeshLambertMaterial({ map, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.3 })
// 兩扇門中間的門縫：深色細線加兩側微亮的倒角（畫在文字底下，不影響閱讀）
const doorSeam = (c, w, h) => {
  c.save(); c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(w / 2 - 4, 0, 8, h)
  c.fillStyle = 'rgba(214,190,150,.20)'; c.fillRect(w / 2 - 9, 0, 4, h); c.fillRect(w / 2 + 5, 0, 4, h); c.restore()
}
const W = 8, H = 4.3, Z0 = 9          // 展廳寬、高、入口
let Z1 = -26                          // 底牆（依展品數量自動延伸）
const EYE = 1.62

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = matchMedia('(pointer: coarse)').matches
// 裝置：電腦（滑鼠＋鍵盤）、平板（觸控大螢幕）、手機（觸控小螢幕）——操作方式與說明各自不同
const devOf = () => (!coarse ? 'desk' : Math.min(innerWidth, innerHeight) >= 600 ? 'tab' : 'phone')
const KB = (...k) => k.map(x => `<kbd>${x}</kbd>`).join('')
const GUIDE = {
  desk: {
    label: '電腦・滑鼠＋鍵盤',
    hint: `${KB('滾輪')} 或 ${KB('↓')} 往前走<i></i>${KB('←')}${KB('→')} 換作品<i></i>點畫作看作品<i></i>${KB('?')} 操作說明`,
    free: `${KB('W')}${KB('A')}${KB('S')}${KB('D')} 移動<i></i>拖曳滑鼠轉頭<i></i>${KB('Shift')} 走快<i></i>${KB('F')} 或 ${KB('Esc')} 回到導覽`,
    tour: [[`滾輪往下、${KB('↓')} 或 ${KB('W')}`, '往前走，會停在每件作品前'], [`滾輪往上、${KB('↑')} 或 ${KB('S')}`, '往回走'], [`${KB('←')} ${KB('→')} 或 ${KB('A')} ${KB('D')}`, '上一件／下一件作品'],
      [`點畫作、${KB('Enter')}`, '進入這件作品'], ['點右側展區導覽', '直接跳到那件作品'], [`${KB('M')}、「選單」或滑鼠移到最上面`, '叫出網站選單'], [`${KB('F')} 或「自由走動」`, '自己走動逛展'], [`${KB('Esc')} 或「略過展示廳」`, '直接看作品列表']],
    walk: [[`${KB('W')}${KB('A')}${KB('S')}${KB('D')} 或方向鍵`, '前後左右走'], ['按住滑鼠拖曳', '轉頭看四周'], [`按住 ${KB('Shift')}`, '走快一點'], ['滾輪', '往前／往後走'],
      [`點畫作、${KB('Enter')}`, '進入面前的作品'], ['點右側展區導覽', '走到那件作品前'], [`${KB('F')} 或 ${KB('Esc')}`, '回到導覽']],
  },
  tab: {
    label: '平板・觸控',
    hint: '上下滑動換作品<i></i>點畫作看作品<i></i>點右側導覽跳到作品',
    free: '拖曳左下搖桿移動<i></i>在畫面上拖曳轉頭<i></i>點畫作看作品',
    tour: [['往上滑（或往左滑）', '下一件作品'], ['往下滑（或往右滑）', '上一件作品'], ['點畫作或「進入這件作品」', '進入這件作品'], ['點右側展區導覽', '直接跳到那件作品'],
      ['點左上角「選單」', '叫出網站選單'], ['看完最後一件再往上滑', '到作品列表'], ['「自由走動」', '自己走動逛展'], [`接上鍵盤：${KB('←')} ${KB('→')}、${KB('Enter')}`, '換作品、進入作品']],
    walk: [['拖曳左下搖桿', '往搖桿的方向走'], ['在畫面上拖曳', '轉頭看四周'], ['點畫作', '進入面前的作品'], ['點右側展區導覽', '走到那件作品前'], ['「回到導覽」', '回到導覽'],
      [`接上鍵盤：${KB('W')}${KB('A')}${KB('S')}${KB('D')}`, '移動（F 或 Esc 回到導覽）']],
  },
  phone: {
    label: '手機・觸控',
    hint: '上滑下一件<i></i>下滑上一件<i></i>點畫作看作品',
    free: '拖曳搖桿移動<i></i>拖曳畫面轉頭',
    tour: [['往上滑（或往左滑）', '下一件作品'], ['往下滑（或往右滑）', '上一件作品'], ['點畫作或「進入這件作品」', '進入這件作品'], ['點右側圓點', '直接跳到那件作品'],
      ['點左上角「選單」', '叫出網站選單'], ['看完最後一件再往上滑', '到作品列表'], ['「自由走動」', '自己走動逛展'], ['「略過展示廳」', '直接看作品列表']],
    walk: [['拖曳左下搖桿', '往搖桿的方向走'], ['在畫面上拖曳', '轉頭看四周'], ['點畫作', '進入面前的作品'], ['點右側圓點', '走到那件作品前'], ['「回到導覽」', '回到導覽']],
  },
}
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
  return { items, stats }
}

// ── 小工具 ────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const smoother = t => t * t * t * (t * (t * 6 - 15) + 10)
// 畫作的細顆粒：256×256 的黑白雜訊（透明度很低），算一次、之後每幅畫都拿來鋪
let _grain = null
function grainTile() {
  if (_grain) return _grain
  const cv = document.createElement('canvas'); cv.width = cv.height = 256
  const g = cv.getContext('2d'), im = g.createImageData(256, 256), d = im.data
  for (let k = 0; k < d.length; k += 4) { const v = Math.random() < 0.5 ? 0 : 255; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = Math.random() * 16 }
  g.putImageData(im, 0, 0)
  return (_grain = cv)
}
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
// 網站的 html 設了 scroll-behavior:smooth，程式要「直接跳到」某個位置時暫時關掉，不然每次都會慢慢滑過去
const jumpTo = top => { const el = document.documentElement, st = el.style, o = st.scrollBehavior; st.scrollBehavior = 'auto'; getComputedStyle(el).scrollBehavior; scrollTo(0, top); st.scrollBehavior = o }   // 讀一次樣式，瀏覽器才會用到剛改的設定
// ---------- 畫作 → 案例頁主畫面：共用元素轉場
// 展廳裡的畫（3D）和案例頁最上面的主畫面是同一張圖、同一款畫框。走到畫前時，用清晰的原圖浮層疊在 3D 畫上淡入，
// 換頁後浮層從原位置平滑移到案例頁主畫面的位置（只改位置和寬度、不用 transform 縮放，所以全程是原圖解析度，不會糊），落定後交給頁面
const FR = { w: 1.76 + 0.29, h: 1.1 + 0.29 }   // 畫框外緣尺寸（公尺）：畫面 1.76×1.1，四邊各 0.145
const FRATIO = FR.w / FR.h
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()))
const Xfer = {
  el: null,
  begin(src) {
    this.end()
    const veil = document.createElement('div'); veil.className = 'h3d-xveil'
    const fig = document.createElement('div'); fig.className = 'h3d-xart'; fig.setAttribute('aria-hidden', 'true')
    fig.innerHTML = '<div class="art-frame"><span class="g"><span class="i"><img alt="" width="1760" height="1100"></span></span></div>'
    const img = fig.querySelector('img'); img.decoding = 'sync'; img.src = src
    if (img.decode) img.decode().catch(() => {})
    fig.style.opacity = '0'
    document.body.append(veil, fig)
    this.el = fig; this.veil = veil
    document.documentElement.classList.add('h3d-xfer')
    clearTimeout(this.guard); this.guard = setTimeout(() => this.end(), 5000)   // 萬一換頁失敗，不會一直蓋著
    return true
  },
  place(cx, cy, w, op, vop) {
    if (!this.el) return
    const h = w / FRATIO, s = this.el.style
    s.left = (cx - w / 2) + 'px'; s.top = (cy - h / 2) + 'px'; s.width = w + 'px'; s.opacity = op
    this.veil.style.opacity = vop
  },
  async land() {
    const el = this.el; if (!el) return
    clearTimeout(this.guard); this.guard = setTimeout(() => this.end(), 6000)
    const html = document.documentElement, hs = html.style
    hs.scrollBehavior = 'auto'   // 換頁時直接到頁首，不要從展廳的位置慢慢滑上去
    this.place(parseFloat(el.style.left) + el.offsetWidth / 2, parseFloat(el.style.top) + el.offsetWidth / FRATIO / 2, el.offsetWidth, 1, 1)
    const t0 = performance.now(); let tgt
    while (!(tgt = document.querySelector('.case-art .art-frame')) && performance.now() - t0 < 3000) await nextFrame()
    await nextFrame(); await nextFrame()
    if (scrollY) scrollTo(0, 0)
    if (!tgt || this.el !== el) { this.fadeOut(el); hs.scrollBehavior = ''; return }
    const ti = tgt.querySelector('img')
    if (ti && ti.decode) await Promise.race([ti.decode().catch(() => {}), new Promise(r => setTimeout(r, 700))])
    const a = el.getBoundingClientRect(), b = tgt.getBoundingClientRect()
    const ease = 'cubic-bezier(.25,.8,.25,1)'
    const mv = el.animate([{ left: a.left + 'px', top: a.top + 'px', width: a.width + 'px' }, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px' }], { duration: 760, easing: ease, fill: 'forwards' })
    this.veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: 200, easing: 'ease-out', fill: 'forwards' })
    try { await mv.finished } catch (e) {}
    html.classList.remove('h3d-xfer')   // 先顯示頁面上的那幅，下一格再拿掉浮層，中間不會閃
    await nextFrame()
    if (this.el === el) this.end()
    hs.scrollBehavior = ''
  },
  fadeOut(el) {
    document.documentElement.classList.remove('h3d-xfer')
    const v = this.veil
    Promise.all([el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished, v && v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished]).catch(() => {}).then(() => { if (this.el === el) this.end() })
  },
  end() {
    clearTimeout(this.guard)
    this.el?.remove(); this.veil?.remove(); this.el = this.veil = null
    document.documentElement.classList.remove('h3d-xfer')
  }
}
class Hall3D {
  constructor(section, cfg) {
    this.section = section
    this.cfg = cfg || DEFAULT_CFG
    this.alive = true
    const { items, stats } = readItems()
    this.items = items; this.stats = stats
    this.build()
  }

  build() {
    const sec = this.section
    sec.setAttribute('data-h3d', '')
    // 版面：高的捲動軌道＋黏住的畫面
    const track = this.track = document.createElement('div'); track.className = 'h3d-track'; track.style.setProperty('--h3d-bg2', TH.bg)
    const view = this.view = document.createElement('div'); view.className = 'h3d-view'; view.dataset.ui = TH.ui; view.style.setProperty('--h3d-bg', TH.bg)
    track.appendChild(view); sec.appendChild(track)

    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    // 移動中用較低解析度保持流暢；停下來時用原生解析度 ×1.5 重畫一張（超取樣），輪廓才會銳利
    this.prMove = Math.min(devicePixelRatio, LOW ? 1.25 : 1.5)
    this.prStill = Math.min(devicePixelRatio * 1.5, LOW ? 2.5 : 3)
    renderer.setPixelRatio(this.prMove)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = TH.exp
    renderer.shadowMap.enabled = !LOW
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false   // 場景是靜態的：陰影只算一次
    // 不在每支 shader 連結後同步讀錯誤訊息：瀏覽器可以在背景平行編譯，進站那一下不會卡住（除錯模式才檢查）
    renderer.debug.checkShaderErrors = /[?&]h3ddebug/.test(location.search)
    view.appendChild(renderer.domElement)

    const scene = this.scene = new THREE.Scene()
    scene.background = new THREE.Color(TH.bg)
    scene.fog = new THREE.FogExp2(new THREE.Color(TH.bg), TH.fog[0])   // 景深漸層：越遠越沒入暗處
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = TH.env
    pmrem.dispose()

    const cam = this.cam = new THREE.PerspectiveCamera(52, 1, 0.05, 80)
    this.scene.add(cam)

    this.layout()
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
    // 先在背景把所有材質的 shader 編譯好再開始畫（最多等 2.5 秒），第一格不會整個凍住
    const go = () => { if (!this.raf && this.alive !== false) this.raf = requestAnimationFrame(this.loop) }
    this.raf = 0
    const warm = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve()
    Promise.race([warm, new Promise(r => setTimeout(r, 2500))]).then(go)
    if (/[?&]h3ddebug/.test(location.search)) window.__h3d = this
  }

  // ── 空間 ──────────────────────────────────────────
  room() {
    const s = this.scene
    const L = Z0 - Z1, zc = (Z0 + Z1) / 2
    // 牆面：暖灰灰泥，帶細微凹凸
    const plaster = noiseTex(256, 0.5, 0.5, 18, [L / 3, H / 3])
    const wallMat = new THREE.MeshStandardMaterial({ color: TH.wall, roughness: 0.92, metalness: 0, bumpMap: plaster, bumpScale: 0.25 })
    const mk = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.receiveShadow = true; s.add(m); return m }
    mk(new THREE.PlaneGeometry(L, H), wallMat, [-W / 2, H / 2, zc], [0, Math.PI / 2, 0])
    mk(new THREE.PlaneGeometry(L, H), wallMat, [W / 2, H / 2, zc], [0, -Math.PI / 2, 0])
    const endMat = wallMat.clone(); endMat.color = new THREE.Color(TH.end)
    mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, Z1])
    mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, Z0], [0, Math.PI, 0])
    // 天花板：深色，中間一條燈槽
    const ceilMat = new THREE.MeshStandardMaterial({ color: TH.ceil, roughness: 1 })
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
    const rough = noiseTex(512, 0.55, 0.3, 12, [W / 4, L / 4])
    const floorMat = this.floorMat = new THREE.MeshStandardMaterial({ color: TH.floor, roughness: TH.fr, roughnessMap: rough, metalness: 0.1, transparent: !LOW, opacity: LOW ? 1 : 0.92 })
    if (!LOW) {
      const refl = new Reflector(new THREE.PlaneGeometry(W, L), { textureWidth: Math.floor(innerWidth * 0.45), textureHeight: Math.floor(innerHeight * 0.45), color: new THREE.Color(TH.refl), clipBias: 0.003 })
      refl.rotation.x = -Math.PI / 2; refl.position.set(0, -0.001, zc); s.add(refl); this.refl = refl
    }
    const floor = mk(new THREE.PlaneGeometry(W, L), floorMat, [0, 0, zc], [-Math.PI / 2, 0, 0])
    // 地面上的細縫（石材分割）
    const seamMat = new THREE.MeshBasicMaterial({ color: '#0C0A08', transparent: true, opacity: 0.55 })
    for (let z = Z0 - 1.5; z > Z1; z -= 3) { const sm = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.008), seamMat); sm.rotation.x = -Math.PI / 2; sm.position.set(0, 0.002, z); s.add(sm) }

    // 環境光：很低，讓聚光燈主導，形成明暗層次
    s.add(new THREE.HemisphereLight('#FFF1DC', TH.ui === 'light' ? '#8C8274' : '#0E0C0A', TH.hemi))
    const fill = new THREE.PointLight('#FFE2B8', TH.fill, 16, 2); fill.position.set(0, H - 0.4, 1.2); s.add(fill)
    this.fills = [fill]
    for (let z = -9.5; z > Z1 + 2; z -= 10.5) { const f = fill.clone(); f.position.set(0, H - 0.4, z); s.add(f); this.fills.push(f) }

    // 長椅（面向第二件作品）
    const bench = new THREE.Group()
    const leather = new THREE.MeshStandardMaterial({ color: '#2A211A', roughness: 0.55, metalness: 0 })
    const steel = new THREE.MeshStandardMaterial({ color: '#0E0D0C', roughness: 0.35, metalness: 0.8 })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 1.9), leather); seat.position.y = 0.44; seat.castShadow = true; bench.add(seat)
    for (const z of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.04), steel); lg.position.set(0, 0.2, z); lg.castShadow = true; bench.add(lg) }
    const bz = (this.plan[0] && this.plan[0].items[1]) ? this.plan[0].items[1] : null
    if (bz) { bench.position.set(-bz.side * 1.7, 0, bz.z - 0.2); s.add(bench); (this.colliders || (this.colliders = [])).push({ x: -bz.side * 1.7, z: bz.z - 0.85, r: 0.5 }, { x: -bz.side * 1.7, z: bz.z + 0.45, r: 0.5 }) }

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
    this.pools = []; this.poolTex = pool
    const occ = this.plan.flatMap(zn => zn.items.map(it => [it.z, it.side]))
    for (let z = 3.2; z > Z1 + 2; z -= 3.2) for (const sd of [-1, 1]) {
      if (occ.some(([oz, os]) => os === sd && Math.abs(oz - z) < 2.4)) continue
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.9), new THREE.MeshBasicMaterial({ map: pool, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }))
      m.position.set(sd * (W / 2 - 0.004), H - 1.95, z); m.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2; s.add(m); this.pools.push(m)
    }
    this.entrance()
  }

  // 入口：展廳大門。門上寫展名，往前走時兩扇門往內打開
  entrance() {
    const s = this.scene, DZ = this.DZ = 4.0, OW = 2.6, OH = 3.3, T = 0.3
    const wallMat = new THREE.MeshStandardMaterial({ color: TH.wall, roughness: 0.9 })
    const mk = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T), wallMat); m.position.set(x, y, DZ); m.castShadow = m.receiveShadow = true; s.add(m) }
    const side = (W - OW) / 2
    mk(side, H, -(OW / 2 + side / 2), H / 2); mk(side, H, OW / 2 + side / 2, H / 2); mk(OW, H - OH, 0, OH + (H - OH) / 2)
    // 門框：鍍金飾條
    const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
    // 飾條往門洞內側多蓋 6mm：內側面不再跟牆的門洞面重疊在同一個平面（重疊會讓兩側在開門時閃爍）
    const IN = 0.006
    for (const [w, h, x, y] of [[OW + 0.24 - 2 * IN, 0.12, 0, OH + 0.06 - IN], [0.12, OH - IN, -OW / 2 - 0.06 + IN, (OH - IN) / 2], [0.12, OH - IN, OW / 2 + 0.06 - IN, (OH - IN) / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.06), gold); m.position.set(x, y, DZ); s.add(m) }
    // 門上的展名（兩扇門共用一張圖，各取一半）
    const tex = canvasTex(2400, 3046, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A211A'); gr.addColorStop(0.5, '#231C16'); gr.addColorStop(1, '#1A1511')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      for (let k = 0; k < 160; k++) { c.strokeStyle = `rgba(${Math.random() < 0.5 ? '58,44,31' : '16,12,9'},${0.03 + Math.random() * 0.05})`; c.lineWidth = 6 + Math.random() * 10; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (Math.random() - 0.5) * 24, h * 0.33, x + (Math.random() - 0.5) * 24, h * 0.66, x + (Math.random() - 0.5) * 16, h); c.stroke() }
      c.strokeStyle = 'rgba(201,168,106,.6)'; c.lineWidth = 4
      // 兩扇門合起來是一個完整的框：中間不畫直線，金線才不會從文字中間穿過去
      for (const k of [84, 108]) c.strokeRect(k, k, w - k * 2, h - k * 2)
      doorSeam(c, w, h)
      c.textAlign = 'center'
      // 字放在門縫兩側都看得清楚的大小；淡淡的陰影讓字從木紋上浮出來
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6; c.shadowOffsetY = 3
      c.fillStyle = C.accentDark; c.font = `500 52px ${MONO}`; c.fillText('PORTFOLIO EXHIBITION · 2026', w / 2, 640)
      c.fillStyle = '#F1E7D0'; c.font = `700 300px ${SERIF}`; c.fillText('蔡 岳 樺', w / 2, 1040)
      c.fillStyle = C.accentDark; c.font = `700 150px ${SERIF}`; c.fillText('作 品 展', w / 2, 1270)
      c.shadowBlur = 0; c.fillRect(w / 2 - 90, 1370, 180, 5); c.shadowBlur = 6
      // 副標放大：站在門外一眼就讀得到（原本 46～66px，在畫面上只剩幾個像素高）
      c.fillStyle = '#F1E7D0'; c.font = `500 96px ${SANS}`; c.fillText('把設計一路交付到 production', w / 2, 1570)
      c.fillStyle = '#C9BCA6'; c.font = `500 62px ${MONO}`; c.fillText('TIM TSAI — PRODUCT DESIGNER', w / 2, 1712)
      const nCase = this.plan.reduce((a, zn) => a + zn.items.length, 0)
      c.fillStyle = '#D9CDB6'; c.font = `500 74px ${SANS}`; c.fillText(`${'零一二三四五六七八九十'[nCase] || nCase}個案例　·　參與專案全紀錄`, w / 2, 1840)
      c.fillStyle = C.accentDark; c.font = `700 80px ${SANS}`; c.fillText(coarse ? '往上滑，推開大門 ↑' : '往下捲動，推開大門 ↓', w / 2, 2030)
    })
    const wood = new THREE.MeshStandardMaterial({ color: '#211A14', roughness: 0.55, metalness: 0.05 })
    this.doors = []
    for (const sd of [-1, 1]) {
      const t = tex.clone(); t.needsUpdate = true; t.repeat.set(0.5, 1); t.offset.set(sd < 0 ? 0 : 0.5, 0)
      const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.08 })
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(OW / 2 - 0.012, OH - 0.024, 0.08), [wood, wood, wood, wood, face, wood])   // 門軸那側跟飾條留縫（關門時不互相穿插）；兩扇門中間密合，不會透出一條光
      leaf.castShadow = leaf.receiveShadow = true
      const pivot = new THREE.Group(); pivot.position.set(sd * OW / 2, 0, DZ + 0.05)
      leaf.position.set(-sd * (0.012 + (OW / 2 - 0.012) / 2), OH / 2 - 0.005, 0)
      pivot.add(leaf)
      // 把手：直立的金屬握把
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 16), gold)
      bar.position.set(-sd * (OW / 2 - 0.16), 0.66, 0.09); pivot.add(bar)
      for (const y of [0.39, 0.93]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), gold); st.rotation.x = Math.PI / 2; st.position.set(-sd * (OW / 2 - 0.16), y, 0.06); pivot.add(st) }
      s.add(pivot); this.doors.push({ pivot, sd })
    }
    // 門外的燈：照在門上
    for (const x of [-0.85, 0.85]) this.spot([x, H - 0.05, DZ + 2.4], [x * 0.6, 1.7, DZ + 0.1], 30, 0.5, x < 0)

    this.foyer(DZ + T / 2, OW)
  }

  // 大門兩側：像美術館入口一樣的展覽介紹牌與展區導覽牌（上方黃銅畫燈＋牆上光暈），門前一條金邊地毯
  foyer(FZ, OW) {
    const s = this.scene, side = (W - OW) / 2
    const cxOf = pw => OW / 2 + 0.3 + pw / 2       // 牌子靠近大門擺：一般筆電寬度的開場畫面裡兩塊牌子都完整入鏡
    // 牌子放大 1.4 倍（原本 1.0×1.42 公尺，站在門外字太小）；版面仍用 1000×1420 的座標畫，再等比放大到貼圖
    const PW = 1.4, PH = 1.988, PY = 1.6, K = 1000          // 牌子寬、高（公尺）、中心高度；貼圖每公尺 1000px
    const LW = 1000, LH = 1420
    const fit = draw => (c, w, h) => { c.save(); c.scale(w / LW, h / LH); draw(c, LW, LH); c.restore() }
    const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
    const back = new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 })
    this.glows = this.glows || []
    const base = (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A241E'); gr.addColorStop(1, '#1C1814')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      c.strokeStyle = 'rgba(201,168,106,.6)'; c.lineWidth = 4; c.strokeRect(34, 34, w - 68, h - 68)
      c.strokeStyle = 'rgba(201,168,106,.28)'; c.lineWidth = 2; c.strokeRect(50, 50, w - 100, h - 100)
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'
    }
    const head = (c, w, en, zh, y) => {
      c.fillStyle = C.accentDark; c.font = `500 40px ${MONO}`; c.fillText(en, w / 2, y)
      c.fillStyle = '#F1E7D0'; c.font = `700 104px ${SERIF}`; c.fillText(zh, w / 2, y + 128)
      c.fillStyle = C.accent; c.fillRect(w / 2 - 60, y + 172, 120, 4)
    }
    // 左：展覽介紹（上方是品牌的鍬形蟲標誌）
    const total = this.plan.reduce((a, zn) => a + zn.items.length, 0)
    const drawAbout = (img) => fit((c, w, h) => {
      base(c, w, h)
      if (img) { const iw = 92, ih = iw * (img.height / img.width || 1.9); c.drawImage(img, w / 2 - iw / 2, 104, iw, ih) }
      head(c, w, 'ABOUT THE EXHIBITION', '展覽介紹', 350)
      // 內文改成短句、加大字級：每行不超過 10 個字
      c.fillStyle = '#F1E7D0'; c.font = `500 60px ${SANS}`
      ;[`${'零一二三四五六七八九十'[total] || total + ' '}件可操作的作品`, '從問題、研究、設計', '一路做到上線', '加上參與專案全紀錄'].forEach((t, i) => c.fillText(t, w / 2, 668 + i * 92))
      c.fillStyle = 'rgba(201,168,106,.35)'; c.fillRect(140, 1046, w - 280, 2)
      c.fillStyle = '#C9BCA6'; c.font = `500 38px ${MONO}`; c.fillText('CURATED & DESIGNED BY', w / 2, 1124)
      c.fillStyle = '#F1E7D0'; c.font = `700 70px ${SERIF}`; c.fillText('蔡 岳 樺', w / 2, 1214)
      c.fillStyle = '#C9BCA6'; c.font = `500 36px ${MONO}`; c.fillText('TIM TSAI — PRODUCT DESIGNER', w / 2, 1282)
    })
    const aboutTex = canvasTex(Math.round(PW * K), Math.round(PH * K), drawAbout(null))
    const img = new Image()
    img.onload = () => { const cv = aboutTex.image; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); drawAbout(img)(g, cv.width, cv.height); aboutTex.needsUpdate = true; if (this.shadowDone) this.renderer.shadowMap.needsUpdate = true }
    img.src = 'brand/stag.svg?v=3'
    // 展區導覽只放作品的中文名（「築站 ZHUZHAN CMS」→「築站」），字放大後一行放得下
    const shortName = t => { t = String(t || '').replace(/\s+/g, ' ').replace(/ WordPress /, '').trim(); const m = t.match(/^(.*[\u3400-\u9FFF])/); return m && m[1].length >= 2 ? m[1].trim() : t }
    // 右：展區導覽（依實際展區自動列出）
    const guideTex = canvasTex(Math.round(PW * K), Math.round(PH * K), fit((c, w, h) => {
      base(c, w, h)
      head(c, w, 'FLOOR GUIDE', '展區導覽', 170)
      // 展區清單在標題下方垂直置中（拿掉原本頁尾那兩行小字，讓清單的字可以放大）
      const zs = this.plan.filter(zn => zn.items.length).slice(0, 3)
      let ZH = 150, IH = 88, GAP = 84   // 行距拉開，字不擠
      // 第一行到最後一行的高度；作品變多時等比縮小行距，最後一行一定離下緣的金框有距離
      const span = () => zs.reduce((a, zn) => a + ZH + Math.min(6, zn.items.length) * IH, 0) + GAP * (zs.length - 1) - IH
      const TOP = 468, BOTTOM = 1304, k = Math.min(1, (BOTTOM - TOP) / span())
      ZH *= k; IH *= k; GAP *= k
      let y = TOP + Math.max(0, (BOTTOM - TOP - span()) / 2)
      for (const zn of zs) {
        c.fillStyle = C.accent; c.fillRect(110, y - 72, 92, 92)
        c.fillStyle = '#1C1814'; c.font = `700 68px ${SERIF}`; c.textAlign = 'center'; c.fillText(zn.letter, 156, y - 2)
        c.textAlign = 'left'; c.fillStyle = '#F1E7D0'; c.font = `700 68px ${SERIF}`; c.fillText(zn.label, 230, y - 6)
        c.fillStyle = '#C9BCA6'; c.font = `500 34px ${MONO}`; c.fillText(`${zn.en || ''} · ${zn.items.length}`, 232, y + 52)
        y += ZH
        c.fillStyle = '#F1E7D0'; c.font = `500 52px ${SANS}`
        for (const it of zn.items.slice(0, 6)) { const t = shortName(it.title); c.fillText('・' + (t.length > 11 ? t.slice(0, 11) + '…' : t), 200, y); y += IH }
        y += GAP
      }
      c.textAlign = 'center'
    }))
    for (const [sd, tex] of [[-1, aboutTex], [1, guideTex]]) {
      const x = sd * cxOf(PW)
      // 牌面：微微自發光，燈亮起來時才看得清楚（跟著展廳的燈一起淡入）
      const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.08, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0 })
      face.userData.full = TH.ui === 'light' ? 0.32 : 0.22; this.glows.push(face)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.035), [back, back, back, back, face, back])
      panel.position.set(x, PY, FZ + 0.02); panel.castShadow = panel.receiveShadow = true; s.add(panel)
      // 黃銅細框
      for (const [w, h, ox, oy] of [[PW + 0.04, 0.02, 0, PH / 2 + 0.01], [PW + 0.04, 0.02, 0, -PH / 2 - 0.01], [0.02, PH, -PW / 2 - 0.01, 0], [0.02, PH, PW / 2 + 0.01, 0]]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.045), gold); b.position.set(x + ox, PY + oy, FZ + 0.022); s.add(b)
      }
      // 上方的黃銅畫燈：短臂＋燈罩，燈罩底下一條暖光
      const top = PY + PH / 2 + 0.17
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), gold); arm.rotation.x = Math.PI / 2; arm.position.set(x, top, FZ + 0.08); s.add(arm)
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 20), gold); shade.rotation.z = Math.PI / 2; shade.position.set(x, top - 0.01, FZ + 0.16); s.add(shade)
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE9C4').multiplyScalar(2.2), toneMapped: false }))
      strip.rotation.x = Math.PI / 2; strip.position.set(x, top - 0.039, FZ + 0.16); s.add(strip)
      // 牆上光暈：從畫燈往下灑
      if (this.poolTex) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), new THREE.MeshBasicMaterial({ map: this.poolTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }))
        m.position.set(x, top - 1.6, FZ + 0.004); s.add(m); this.pools.push(m)
      }
    }
    // 門前地毯：深咖啡底、金色雙邊（延伸到門口）
    const rugTex = canvasTex(400, 1400, (c, w, h) => {
      c.fillStyle = '#2B201A'; c.fillRect(0, 0, w, h)
      for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '60,45,34' : '20,14,11'},.35)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
      c.strokeStyle = 'rgba(201,168,106,.75)'; c.lineWidth = 8; c.strokeRect(26, 26, w - 52, h - 52)
      c.strokeStyle = 'rgba(201,168,106,.45)'; c.lineWidth = 3; c.strokeRect(48, 48, w - 96, h - 96)
    })
    const RL = 3.2
    const rug = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.012, RL), [0, 0, 1, 0, 0, 0].map(k => k ? new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }) : new THREE.MeshStandardMaterial({ color: '#2B201A', roughness: 0.95 })))
    rugTex.rotation = 0
    rug.position.set(0, 0.006, FZ + 0.1 + RL / 2); rug.receiveShadow = true; s.add(rug)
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
    L.userData.full = intensity * TH.spot
    if (shadow && !LOW) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.025; L.shadow.radius = 4; L.shadow.camera.near = 0.3; L.shadow.camera.far = 12 }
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
  // 依 hall.json 的分類排出展區：每區開頭吊一塊區牌，作品左右交錯掛
  layout() {
    const bySlug = {}
    this.items.forEach(it => { bySlug[(it.to || '').replace('#/case/', '')] = it })
    const used = new Set(); this.plan = []
    let z = 0.4, side = -1, n = 0
    const zones = (this.cfg.zones || []).slice()
    const slugOf = x => typeof x === 'string' ? x : (x && x.slug) || ''
    const listed = new Set(zones.flatMap(zn => zn.items || []).map(slugOf).filter(Boolean))
    const rest = this.items.filter(it => !listed.has((it.to || '').replace('#/case/', '')))
    if (rest.length) zones.push({ id: 'other', label: '其他作品', en: 'MORE WORKS', device: 'web', items: rest })
    for (const zn of zones) {
      const its = (zn.items || []).map(x => {
        // 字串＝案例 slug；物件有 slug＝同一個案例但覆寫部分欄位（例如 device：同一廳裡混放網站和 App）
        const sl = slugOf(x)
        if (sl && bySlug[sl]) { if (used.has(sl)) return null; used.add(sl); const it = bySlug[sl]; const ov = typeof x === 'string' ? {} : x; return { ...it, slug: sl, art: (this.cfg.art || {})[sl], screens: (this.cfg.screens || {})[sl] || [], ...ov } }
        if (typeof x === 'string') return null
        return { kicker: '', blurb: '', ...x, screens: x.screens || [] }
      }).filter(Boolean)
      if (!its.length) continue
      const zone = { ...zn, letter: 'ABCDEFGH'[this.plan.length], items: [] }
      if (this.plan.length) z -= 0.8
      zone.signZ = z - 0.8; z = zone.signZ - 4.0
      for (const it of its) { zone.items.push({ ...it, device: it.device || zn.device || 'web', zone, z, side, n: ++n }); z -= 6.4; side = -side }
      this.plan.push(zone)
    }
    Z1 = Math.min(-16, z - 1.2)
  }

  exhibits() {
    const s = this.scene
    this.hits = []; this.screens = []
    const total = this.plan.reduce((a, zn) => a + zn.items.length, 0)
    this.stations = [{ kind: 'title', kicker: '大門', title: '蔡岳樺 作品展', blurb: `${total} 件作品，加上參與過的專案全紀錄。` }]
    for (const zone of this.plan) {
      // 第一個展區用天花板吊牌；之後的展區是另一個展廳：隔間門楣上直接掛展廳名牌
      if (zone !== this.plan[0]) this.hallGate(zone); else this.zoneSign(zone)
      for (const it of zone.items) {
        const x = it.side * (W / 2), sd = it.side
        const rotY = sd < 0 ? Math.PI / 2 : -Math.PI / 2
        // 展台放在觀眾右手邊、說明卡在左手邊（左下角是畫面上的說明框，不能擋到展台）
        const leftDz = sd < 0 ? -1 : 1
        const half = this.paintSize(it)[0] / 2 + 0.145
        let hitGroup, artCenter = new THREE.Vector3(x, 1.75, it.z)
        if (it.device === 'poster') hitGroup = this.posterWall(it, x, rotY)
        else {
          hitGroup = this.painting(it, x, rotY)
          this.device(it, new THREE.Vector3(x - sd * 0.62, 0, it.z + leftDz * (half + 0.48)), sd)
        }
        const lab = this.labelCard(it, it.n - 1)
        const lz = it.z - leftDz * (half + 0.36)
        lab.position.set(x - sd * 0.012, 1.42, lz); lab.rotation.y = rotY; s.add(lab)
        this.spot([x - sd * 1.7, H - 0.05, it.z + 0.25], [x, 1.72, it.z], it.device === 'poster' ? 30 : 34, it.art || it.device === 'poster' ? 0.44 : 0.36, true)
        if (it.device !== 'poster') this.spot([x - sd * 1.9, H - 0.05, it.z + leftDz * (half + 0.48)], [x - sd * 0.62, 1.05, it.z + leftDz * (half + 0.48)], 14, 0.3, false, false)
        const si = this.stations.length
        if (it.to) this.hits.push({ group: hitGroup, to: it.to, i: si })
        const look = new THREE.Vector3(x, 1.52, it.z + leftDz * 0.1)
        const pos = new THREE.Vector3(x - sd * 3.95, EYE, it.z + leftDz * 0.1)
        this.stations.push({ kind: 'case', ...it, kicker: `${zone.letter}　${zone.label}　·　${(it.kicker || '').trim()}`, pos, look, art: artCenter, artSrc: it.device !== 'poster' && it.art || '', side: sd })
      }
    }
    this.recordPiece()
  }

  // 畫作尺寸：有指定實際畫面（art）用 16:10 橫式，否則用直式封面
  paintSize(it) { return it.art ? [1.76, 1.1] : [1.2, 1.5] }
  painting(it, x, rotY) {
    const [aw, ah] = this.paintSize(it)
    const g = new THREE.Group(); g.position.set(x - it.side * 0.001, it.art ? 1.72 : 1.75, it.z); g.rotation.y = rotY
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
    const art = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0, bumpMap: this.weaveTex(), bumpScale: 0.22, clearcoat: 0.28, clearcoatRoughness: 0.45 }))
    art.position.z = 0.03; art.receiveShadow = true; g.add(art)
    if (it.art || it.cover) this.paintify(it.art || it.cover, aw / ah).then(t => { if (t) { art.material.map = t; art.material.needsUpdate = true; this.dirty = true } })
    const edge = new THREE.Mesh(new THREE.BoxGeometry(aw, ah, 0.02), new THREE.MeshStandardMaterial({ color: '#D8CFBE', roughness: 0.9 })); edge.position.z = 0.019; g.add(edge)
    this.scene.add(g)
    return g
  }

  // 海報牆：最多三張直式海報並排，細黑框＋白卡紙
  posterWall(it, x, rotY) {
    const g = new THREE.Group(); g.position.set(x - it.side * 0.001, 1.72, it.z); g.rotation.y = rotY
    const list = (it.posters || [it.cover]).filter(Boolean).slice(0, 3)
    const pw = 0.72, ph = 1.02, gap = 0.26, tot = list.length * pw + (list.length - 1) * gap
    const frameM = new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.45, metalness: 0.4 })
    const matM = new THREE.MeshStandardMaterial({ color: '#F3EFE7', roughness: 0.95 })
    const loader = new THREE.TextureLoader()
    list.forEach((src, k) => {
      const cx = -tot / 2 + pw / 2 + k * (pw + gap)
      const fr = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.14, ph + 0.14, 0.04), frameM); fr.position.set(cx, 0, 0.02); fr.castShadow = true; g.add(fr)
      const mt = new THREE.Mesh(new THREE.PlaneGeometry(pw + 0.1, ph + 0.1), matM); mt.position.set(cx, 0, 0.041); g.add(mt)
      const tex = loader.load(src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; this.dirty = true })
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); pm.position.set(cx, 0, 0.043); g.add(pm)
    })
    this.scene.add(g)
    return g
  }

  // 展台上的裝置：網站＝螢幕、App＝玻璃展示櫃裡的手機、PWA＝手機＋筆電；螢幕輪播作品畫面
  device(it, base, sd) {
    const s = this.scene
    const plinthM = new THREE.MeshStandardMaterial({ color: '#E8E2D6', roughness: 0.82 })
    ;(this.colliders || (this.colliders = [])).push({ x: base.x, z: base.z, r: 0.62 })
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.0, 0.62), plinthM); plinth.position.set(base.x, 0.5, base.z); plinth.castShadow = plinth.receiveShadow = true; s.add(plinth)
    const g = new THREE.Group(); g.position.set(base.x, 1.0, base.z)
    // 朝向站點的觀眾
    const viewer = new THREE.Vector3(it.side * (W / 2) - sd * 4.6, 1.0, it.z)
    g.lookAt(viewer)
    s.add(g)
    const dark = new THREE.MeshStandardMaterial({ color: '#141312', roughness: 0.35, metalness: 0.6 })
    const mkScreen = (w, h, portrait) => {
      const cw = portrait ? 540 : 1280, ch = Math.round(cw * h / w)
      const scr = this.slideshow(it.screens, cw, ch)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) }))
      this.screens.push({ ...scr, pos: new THREE.Vector3(base.x, 1.3, base.z) })
      return m
    }
    if (it.device === 'web') {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12), dark); neck.position.y = 0.14; g.add(neck)
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.16), dark); foot.position.y = 0.006; g.add(foot)
      const bez = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.025), dark); bez.position.set(0, 0.5, 0); bez.castShadow = true; g.add(bez)
      const scr = mkScreen(0.67, 0.419, false); scr.position.set(0, 0.5, 0.0131); g.add(scr)
    } else {
      // 玻璃展示櫃
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.56), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transmission: 0, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false }))
      glass.position.y = 0.25; g.add(glass)
      const edgeM = new THREE.MeshStandardMaterial({ color: '#B9A27A', roughness: 0.3, metalness: 0.9 })
      for (const [px, pz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.008), edgeM); e.position.set(px, 0.25, pz); g.add(e) }
      const phone = new THREE.Group(); phone.position.set(it.device === 'pwa' ? 0.12 : 0, 0.06, 0)
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.35, 0.014), dark); body.position.y = 0.175; body.castShadow = true; phone.add(body)
      const scr = mkScreen(0.156, 0.336, true); scr.position.set(0, 0.175, 0.0075); phone.add(scr)
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), edgeM); stand.position.set(0, -0.03, -0.02); phone.add(stand)
      phone.rotation.x = -0.12; g.add(phone)
      if (it.device === 'pwa') {
        const lap = new THREE.Group(); lap.position.set(-0.1, 0.0, 0.02)
        const kb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.2), dark); kb.position.y = 0.005; lap.add(kb)
        const lid = new THREE.Group(); lid.position.set(0, 0.01, -0.1); lid.rotation.x = -0.25
        const lb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.008), dark); lb.position.y = 0.1; lid.add(lb)
        const ls = mkScreen(0.28, 0.175, false); ls.position.set(0, 0.1, 0.0045); lid.add(ls)
        lap.add(lid); g.add(lap)
      }
    }
  }
  slideshow(list, w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h
    const c = cv.getContext('2d'); c.fillStyle = '#F4F0E8'; c.fillRect(0, 0, w, h)
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
    const imgs = []
    // 先只載第一張；其餘等觀眾走近這台螢幕才載（原本一進站就同時下載 30 張截圖）
    const load = k => { const src = (list || [])[k]; if (!src || imgs[k] !== undefined) return; imgs[k] = null; const im = new Image(); im.decoding = 'async'; im.onload = () => { imgs[k] = im; if (k === 0) { draw(im, 1); tex.needsUpdate = true; this.dirty = true } }; im.src = src }
    load(0)
    const loadRest = () => { for (let k = 1; k < (list || []).length; k++) load(k) }
    function draw(im, a) {
      // 依寬度鋪滿、從上緣開始（網頁截圖看的是首屏）
      const sc = w / im.naturalWidth, dh = im.naturalHeight * sc
      c.globalAlpha = a; c.drawImage(im, 0, 0, w, Math.max(dh, h) === dh ? dh : h); c.globalAlpha = 1
    }
    const st = { tex, idx: 0, t0: 0, fading: false, imgs, draw, n: (list || []).length, loadRest, rest: false }
    return st
  }
  updateScreens(now) {
    for (const sc of this.screens) {
      if (sc.n < 2 || !sc.imgs[0]) continue
      const dist = sc.pos.distanceTo(this.cam.position)
      if (!sc.rest && dist < 14) { sc.rest = true; sc.loadRest() }      // 快走到了才載其餘截圖
      if (dist > 9) continue          // 走遠了就不換頁，省效能
      if (!sc.t0) sc.t0 = now
      const el = (now - sc.t0) / 1000
      if (el > 3.4) {
        const nx = (sc.idx + 1) % sc.n, im = sc.imgs[nx]
        if (!im) { sc.t0 = now; sc.idx = nx; continue }
        const k = Math.min(1, (el - 3.4) / 0.6)
        sc.draw(im, k < 1 ? 0.18 : 1); sc.tex.needsUpdate = true; this.dirty = true
        if (k >= 1) { sc.idx = nx; sc.t0 = now }
      }
    }
  }

  // 展廳之間的隔間：兩側各一段牆、上方門楣，中間留一個大開口；門楣上掛這個展廳的名牌（跟第一展區的吊牌同款）
  hallGate(zone) {
    const s = this.scene, GZ = zone.signZ + 0.6, T = 0.28, OPEN = 4.6, OHG = 2.95
    const sw = (W - OPEN) / 2
    const wallMat = new THREE.MeshStandardMaterial({ color: TH.wall, roughness: 0.9 })
    for (const sd of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sw, H, T), wallMat); m.position.set(sd * (OPEN / 2 + sw / 2), H / 2, GZ); m.castShadow = m.receiveShadow = true; s.add(m)
      for (let x = OPEN / 2 + 0.2; x < W / 2; x += 0.4) (this.colliders || (this.colliders = [])).push({ x: sd * x, z: GZ, r: 0.28 })
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(OPEN, H - OHG, T), wallMat); lintel.position.set(0, OHG + (H - OHG) / 2, GZ); s.add(lintel)
    // 開口的鍍金飾條
    const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
    // 飾條往開口內側多蓋 6mm，內側面不跟牆面重疊在同一個平面（重疊會閃出條紋）
    const IN = 0.006
    for (const [w, h, x, y] of [[OPEN + 0.2 - 2 * IN, 0.1, 0, OHG + 0.05 - IN], [0.1, OHG - IN, -OPEN / 2 - 0.05 + IN, (OHG - IN) / 2], [0.1, OHG - IN, OPEN / 2 + 0.05 - IN, (OHG - IN) / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.05), gold); b.position.set(x, y, GZ); s.add(b) }
    // 門楣上的展廳名牌（朝向走過來的觀眾）
    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.76, 0.05), [0, 0, 0, 0, 0, 0].map((_, k) => k === 4 ? signFace(this.signTex(zone)) : new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 })))
    panel.position.set(0, OHG + (H - OHG) / 2 + 0.02, GZ + T / 2 + 0.03); s.add(panel)
    this.spot([0, H - 0.05, GZ + 2.4], [0, OHG + 0.65, GZ], 12, 0.4, false, false)
    this.gateDoors(zone, GZ, OPEN, OHG, gold)
  }

  // 展廳門：跟大門同款的兩扇木門，門上寫這個展廳的名稱與展品；走近時往展廳裡打開
  gateDoors(zone, GZ, OPEN, OHG, gold) {
    const s = this.scene
    const names = zone.items.map(it => (it.title || '').replace(/\s*[（(].*$/, '').replace(/\s+[A-Z0-9][A-Z0-9 .\-]*$/, '')).filter(Boolean)
    const tex = canvasTex(2400, Math.round(2400 * OHG / OPEN), (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A211A'); gr.addColorStop(0.5, '#231C16'); gr.addColorStop(1, '#1A1511')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      for (let k = 0; k < 140; k++) { c.strokeStyle = `rgba(${Math.random() < 0.5 ? '58,44,31' : '16,12,9'},${0.03 + Math.random() * 0.05})`; c.lineWidth = 5 + Math.random() * 9; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (Math.random() - 0.5) * 24, h * 0.33, x + (Math.random() - 0.5) * 24, h * 0.66, x + (Math.random() - 0.5) * 16, h); c.stroke() }
      c.strokeStyle = 'rgba(201,168,106,.6)'; c.lineWidth = 4
      for (const k of [60, 80]) c.strokeRect(k, k, w - k * 2, h - k * 2)   // 跟大門一樣：兩扇門合成一個框
      doorSeam(c, w, h)
      c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6; c.shadowOffsetY = 3
      c.fillStyle = C.accentDark; c.font = `500 46px ${MONO}`; c.fillText(`HALL ${zone.letter}　·　${zone.en || ''}`, w / 2, 270)
      c.fillStyle = '#F1E7D0'; c.font = `700 200px ${SERIF}`; c.fillText(zone.label, w / 2, 516)
      c.shadowBlur = 0; c.fillStyle = C.accentDark; c.fillRect(w / 2 - 80, 590, 160, 5); c.shadowBlur = 6
      c.fillStyle = '#D9CDB6'
      {
        // 走到門前時鏡頭只看得到門板中間約六成：超過就拆兩行（四件作品以上）
        const maxW = w * 0.56, line = names.join('　·　')
        let fs = 72; c.font = `500 ${fs}px ${SANS}`
        while (fs > 56 && c.measureText(line).width > maxW) { fs -= 2; c.font = `500 ${fs}px ${SANS}` }
        if (c.measureText(line).width <= maxW) c.fillText(line, w / 2, 716)
        else {
          fs = 64; c.font = `500 ${fs}px ${SANS}`
          // 兩行寬度最接近的拆法
          let best = 1, bw = Infinity
          for (let k = 1; k < names.length; k++) { const m = Math.max(c.measureText(names.slice(0, k).join('　·　')).width, c.measureText(names.slice(k).join('　·　')).width); if (m < bw) { bw = m; best = k } }
          c.fillText(names.slice(0, best).join('　·　'), w / 2, 690); c.fillText(names.slice(best).join('　·　'), w / 2, 772)
        }
      }
      c.fillStyle = C.accentDark; c.font = `700 70px ${SANS}`; c.fillText(coarse ? '繼續往上滑，推開展廳 ↑' : '繼續往下捲動，推開展廳 ↓', w / 2, 896)
    })
    const wood = new THREE.MeshStandardMaterial({ color: '#211A14', roughness: 0.55, metalness: 0.05 })
    const LW = OPEN / 2 - 0.012, LH = OHG - 0.024
    for (const sd of [-1, 1]) {
      const t = tex.clone(); t.needsUpdate = true; t.repeat.set(0.5, 1); t.offset.set(sd < 0 ? 0 : 0.5, 0)
      const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.08 })
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, 0.08), [wood, wood, wood, wood, face, wood])
      leaf.castShadow = leaf.receiveShadow = true
      const pivot = new THREE.Group(); pivot.position.set(sd * OPEN / 2, 0, GZ)
      leaf.position.set(-sd * (0.012 + LW / 2), LH / 2 + 0.006, 0)
      pivot.add(leaf)
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 16), gold)
      bar.position.set(-sd * (OPEN / 2 - 0.2), 0.76, 0.09); pivot.add(bar)
      for (const y of [0.49, 1.03]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), gold); st.rotation.x = Math.PI / 2; st.position.set(-sd * (OPEN / 2 - 0.2), y, 0.06); pivot.add(st) }
      s.add(pivot); this.doors.push({ pivot, sd, gz: GZ })
      // 自由走動時門開著靠在兩側：門板位置當作障礙
      for (let dz = 0.35; dz < LW; dz += 0.45) (this.colliders || (this.colliders = [])).push({ x: sd * (OPEN / 2 + 0.05), z: GZ - dz, r: 0.22 })
    }
  }

  // 展區吊牌：從天花板垂下，寫著展區代號、名稱與件數
  signTex(zone) {
    return canvasTex(1600, 380, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1E1A16'); gr.addColorStop(1, '#2A241E')
      c.fillStyle = gr; c.fillRect(0, 0, w, h)
      c.strokeStyle = 'rgba(201,168,106,.55)'; c.lineWidth = 4; c.strokeRect(18, 18, w - 36, h - 36)
      // 代號、直線、名稱當成一組，整組置中（原本靠左，右半邊會空一大塊）
      const F1 = `700 196px ${SERIF}`, F2 = `700 116px ${SERIF}`, F3 = `500 50px ${MONO}`, sub = `${zone.en || ''} · ${zone.items.length} 件`
      c.textBaseline = 'middle'
      c.font = F1; const w1 = c.measureText(zone.letter).width
      c.font = F2; const w2 = c.measureText(zone.label).width
      c.font = F3; const w3 = c.measureText(sub).width
      const x0 = Math.max(70, (w - (w1 + 128 + Math.max(w2, w3))) / 2)
      c.fillStyle = C.accentDark; c.font = F1; c.fillText(zone.letter, x0, h / 2 + 8)
      c.fillStyle = 'rgba(201,168,106,.5)'; c.fillRect(x0 + w1 + 62, 80, 3, h - 160)
      c.fillStyle = '#F1E7D0'; c.font = F2; c.fillText(zone.label, x0 + w1 + 124, h / 2 - 40)
      c.fillStyle = '#CFC3AD'; c.font = F3; c.fillText(sub, x0 + w1 + 128, h / 2 + 78)
    })
  }
  zoneSign(zone) {
    const tex = this.signTex(zone)
    const sy = 3.32, WL = H - (sy + 0.38)
    const g = new THREE.Group(); g.position.set(0, sy, zone.signZ)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.76, 0.05), [0, 0, 0, 0, 0, 0].map((_, k) => k === 4 ? signFace(tex) : new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 })))
    g.add(panel)
    const wireM = new THREE.MeshBasicMaterial({ color: '#2A2520' })
    for (const x of [-1.4, 1.4]) { const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, WL, 6), wireM); wr.position.set(x, 0.38 + WL / 2, 0); g.add(wr) }
    this.scene.add(g)
    this.spot([0, H - 0.05, zone.signZ + 1.6], [0, sy, zone.signZ], 12, 0.4, false, false)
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
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 11.25)
    return (this._weave = t)
  }
  paintify(src, ratio = 0.8) {
    return new Promise(res => {
      const img = new Image(); img.decoding = 'async'
      img.onload = () => {
        const w = ratio >= 1 ? 1760 : 1216, h = Math.round(w / ratio)
        const t = canvasTex(w, h, (c) => {
          { const ir = img.naturalWidth / img.naturalHeight; let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0; if (ir > ratio) { sw = sh * ratio; sx = (img.naturalWidth - sw) / 2 } else { sh = sw / ratio } c.drawImage(img, sx, sy, sw, sh, 0, 0, w, h) }
          // 暖色調、像油彩的厚度：輕微的暖色疊加
          c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(248,238,220,0.35)'; c.fillRect(0, 0, w, h)
          c.globalCompositeOperation = 'source-over'
          // 細顆粒：用一張小的雜訊圖鋪滿（原本逐像素加亂數，每幅畫要卡主執行緒 0.1～0.3 秒）
          c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, w, h)
          // 邊緣微暗（像畫作在畫框裡的陰影與歲月）
          const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.38, w / 2, h / 2, Math.max(w, h) * 0.72)
          vg.addColorStop(0, 'rgba(40,28,16,0)'); vg.addColorStop(1, 'rgba(40,28,16,0.26)')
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
      const big = get(1, { v: '', k: '套系統與網站' })
      c.fillStyle = '#E2C790'; c.font = `700 520px ${SERIF}`; c.fillText(big.v, 140, 760)
      c.fillStyle = '#E9DEC5'; c.font = `700 92px ${SERIF}`; c.fillText(big.k, 160, 900)
      const rest = [0, 2, 3].map(i => get(i, { v: '', k: '' }))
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
    this.hits.push({ mesh: panel, group: g, to: '#record', i: this.stations.length })
    this.stations.push({ kind: 'record', kicker: '實績', title: '參與專案全紀錄', blurb: window.RECORD ? window.RECORD.line : '', to: '#record', pos: new THREE.Vector3(0, EYE, Z1 + 4.6), look: new THREE.Vector3(0, 1.8, Z1), art: new THREE.Vector3(0, 1.9, Z1) })
  }

  // ── 導覽路線 ───────────────────────────────────────
  path() {
    const st = this.stations
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    st[0].pos = V(0, EYE, 8.3); st[0].look = V(0, 1.72, 4)
    // 直式螢幕：站遠一點，讓畫作、展台、說明卡都進得了畫面
    const asp = this.view.clientWidth / Math.max(1, this.view.clientHeight)
    this.portrait = asp < 0.8
    // 入口：螢幕比較方的時候往後站一點，兩塊牌子完整入鏡，也不會跟右側導覽的小點疊在一起
    if (asp >= 1.2) st[0].pos.z = clamp(4.15 + 3.66 / (asp * Math.tan(26 * Math.PI / 180)), 8.3, 8.92)
    const D = asp < 0.8 ? 6.3 : asp < 1.2 ? 4.9 : 4.1
    st.forEach(c => { if (c.kind === 'case') { const v = this.caseView(c, D, asp), dz = c.side < 0 ? -1 : 1, y0 = asp < 0.8 ? 1.4 : 1.5; c.pos = V(c.art.x - c.side * v.d, EYE - (y0 - v.y), c.art.z + dz * 0.1); c.look = V(c.art.x, v.y, c.art.z + dz * 0.12) } })
    const rec = st.find(x => x.kind === 'record')
    if (rec) { const v = this.recordView(asp); rec.pos = V(v.x, v.y, Z1 + v.d); rec.look = V(v.x, v.y, Z1) }
    // 關鍵影格：站點（停留）與過場點
    const K = [
      { p: st[0].pos, l: st[0].look, s: 0 },
      { p: V(0, EYE, 5.4), l: V(0, 1.75, 0) }
    ]
    let prev = null
    for (const zone of this.plan) {
      // 走到區牌前抬頭看一眼，再轉向第一件作品
      if (zone === this.plan[0]) K.push({ p: V(0.1, EYE, zone.signZ + 3.4), l: V(0, 2.75, zone.signZ) })
      else {
        // 展廳門前停一下：鏡頭退到整扇門（門楣名牌到門上最後一行字）都看得到的距離，先讀完再往前走、門才開
        const g = this.gateView(zone, asp)
        K.push({ p: g.p, l: g.l, gate: zone })
        K.push({ p: V(0, EYE, zone.signZ + 0.6 + 1.5), l: V(0, 1.75, zone.signZ - 3) })     // 走進門洞，視線放平
      }
      zone.items.forEach((it, k) => {
        const c = st.find(x => x.kind === 'case' && x.n === it.n)
        if (k > 0) K.push({ p: V(0, EYE, (prev.art.z + c.art.z) / 2), l: V(c.side * 1.2, 1.7, c.art.z - 2) })
        K.push({ p: c.pos, l: c.look, s: st.indexOf(c) })
        prev = c
      })
    }
    if (rec) { K.push({ p: V(0, EYE, Math.max(rec.pos.z, Z1 + 4.6) + 3.2), l: V(0, 1.8, Z1) }); K.push({ p: rec.pos, l: rec.look, s: st.indexOf(rec) }) }
    this.K = K
    this.curveP = new THREE.CatmullRomCurve3(K.map(k => k.p), false, 'catmullrom', 0.35)
    this.curveL = new THREE.CatmullRomCurve3(K.map(k => k.l), false, 'catmullrom', 0.35)
    // 捲動權重：移動段 1，站點停留 0.9（停在畫作前讀說明）
    const segs = []; let tot = 0
    K.forEach((k, i) => {
      if (k.s !== undefined || k.gate) { segs.push({ hold: i, w: i === 0 ? 0.55 : 0.9 }); tot += i === 0 ? 0.55 : 0.9 }
      if (i < K.length - 1) { const d = K[i].p.distanceTo(K[i + 1].p); const w = clamp(d / 4.2, 0.45, 1.3) * (k.gate ? 1.7 : 1); segs.push({ from: i, w }); tot += w }     // 推門那一段走慢一點，看得到門慢慢打開
    })
    let acc = 0; segs.forEach(s => { s.a = acc / tot; acc += s.w; s.b = acc / tot })
    this.segs = segs
    // 每個站點在捲動上的位置（拿來跳轉）
    this.stationU = st.map((x, si) => { const sg = segs.find(s => s.hold !== undefined && K[s.hold].s === si); return sg ? (sg.a + sg.b) / 2 : 0 })
    // 停靠點＝站點＋展廳門前（方向鍵、滑動換站都會在門前停一次）
    this.stops = segs.filter(s => s.hold !== undefined).map(s => ({ u: (s.a + s.b) / 2, st: K[s.hold].s, gate: K[s.hold].gate }))
    this.u = 0; this.uT = 0
  }
  // 說明卡的文字
  fillCard(el, st) {
    el.querySelector('.k').textContent = st.kicker
    // 中英並列的作品名（8 Bit 玩具 8 BIT TOYS、築站 ZHUZHAN CMS）：英文另起一行小字，標題不會斷在奇怪的地方
    const h2 = el.querySelector('h2'), tm = /^(.*[\u3400-\u9fff])\s+([A-Z0-9][A-Z0-9 .&-]+)$/.exec(st.title || '')
    if (tm) { h2.textContent = tm[1]; const en = document.createElement('small'); en.className = 'en'; en.textContent = tm[2]; h2.appendChild(en) } else h2.textContent = st.title
    el.querySelector('.s').textContent = st.blurb || st.summary || ''
    const go = el.querySelector('.go'); go.hidden = st.kind === 'title'; go.textContent = st.kind === 'record' ? '看完整清單 ↓' : '進入這件作品 →'
  }
  // 說明卡停在畫面上的位置（還沒走到就先量好，鏡頭才知道要避開哪裡）
  cardBox(st) {
    const el = this.$card.cloneNode(true); el.style.cssText = 'visibility:hidden;transition:none;transform:none'; el.removeAttribute('aria-live')
    this.fillCard(el, st); this.view.appendChild(el)
    const c = el.getBoundingClientRect(), v = this.view.getBoundingClientRect(); el.remove()
    return { top: c.top - v.top, right: c.right - v.left }
  }
  // 站在作品前：畫框和旁邊的小名牌要在說明卡上面，不能被蓋到。高度不夠就把鏡頭放低一點，再不夠才往後站
  caseView(st, D, asp) {
    const h = Math.max(1, this.view.clientHeight), f = h / 2 / Math.tan((asp < 0.8 ? 64 : asp < 1.2 ? 58 : 52) * Math.PI / 360)
    const y0 = asp < 0.8 ? 1.4 : 1.5, room = this.cardBox(st).top - 18
    for (let d = D; ; d += 0.15) {
      const m = d / f, low = 1.04 + (room - h / 2) * m          // 畫框底部（1.04 公尺）剛好在說明卡上緣
      const min = 2.45 - (h / 2 - 26) * m                        // 畫框頂端（2.45 公尺）不能超出畫面
      if (y0 <= low) return { d, y: y0 }
      if (low >= min || d > 5.9) return { d, y: Math.max(low, min) }
    }
  }
  // 實績牌（3.6 × 2.16 公尺）要整塊看得到，不能被左下角的說明卡蓋到：
  // 說明卡右邊、上面兩塊空位，挑放得比較大的那一塊，鏡頭平移過去（正對牆面，牌子不會歪）
  recordView(asp) {
    const w = Math.max(1, this.view.clientWidth), h = Math.max(1, this.view.clientHeight)
    const PW = 3.6, PH = 2.16, CY = 1.9, tan = Math.tan((asp < 0.8 ? 64 : asp < 1.2 ? 58 : 52) * Math.PI / 360)
    const small = h <= 560, phone = w <= 767, card = this.cardBox(this.stations.find(x => x.kind === 'record'))
    const top = small ? 24 : 70, map = phone ? 44 : 124
    const spots = [
      { x0: card.right + 32, x1: w - map, y0: top, y1: h - (phone ? 60 : 126) },          // 說明卡右邊
      { x0: phone ? 16 : 84, x1: w - map, y0: top, y1: card.top - 24 },    // 說明卡上面
    ].map(b => ({ ...b, px: Math.min(b.x1 - b.x0, (b.y1 - b.y0) * PW / PH, w * 0.62 + (phone ? w : 0)) }))
    const b = spots[0].px >= spots[1].px * 0.85 ? spots[0] : spots[1]
    const px = Math.max(160, b.px), m = PW / px     // 一個像素等於幾公尺
    return { d: clamp(h * m / 2 / tan, 2.4, 9), x: -((b.x0 + b.x1) / 2 - w / 2) * m, y: CY + ((b.y0 + b.y1) / 2 - h / 2) * m }
  }
  // 展廳門要看得完整：算出鏡頭距離與高度。上緣避開網站頁首、下緣避開漸層；直式螢幕以門上文字的寬度為準
  gateView(zone, asp) {
    const vh = Math.max(1, this.view.clientHeight), GZ = zone.signZ + 0.6
    const hh = 40   // 走進展廳後頁首已經收起來，上面只要留一點空間
    const fov = asp < 0.8 ? 64 : asp < 1.2 ? 58 : 52, tan = Math.tan(fov * Math.PI / 360)
    const yb = -0.06, yt = 4.04, top = Math.min(0.2, hh / vh + 0.025), bot = asp < 0.8 ? 0.16 : 0.09
    const vis = Math.max((yt - yb) / (1 - top - bot), 3.5 / asp)
    const d = clamp(vis / 2 / tan, 3.6, 7.6)
    const real = d * 2 * tan, cy = (yb + yt) / 2 + ((top + (1 - top - bot) / 2) - 0.5) * real
    // 鏡頭略高於平常的視線，門才不會因為仰角變成梯形
    return { p: new THREE.Vector3(0, Math.min(2.15, (EYE + cy) / 2), GZ + 0.18 + d), l: new THREE.Vector3(0, cy, GZ) }
  }
  sample(u) {
    const n = this.K.length - 1
    const sg = this.segs.find(s => u <= s.b) || this.segs[this.segs.length - 1]
    let t, active = -1
    if (sg.hold !== undefined) { t = sg.hold / n; active = this.K[sg.hold].s ?? -1; const local = (u - sg.a) / (sg.b - sg.a); return { t, active, local, gate: this.K[sg.hold].gate } }
    const local = clamp((u - sg.a) / (sg.b - sg.a), 0, 1)
    t = (sg.from + smoother(local)) / n
    return { t, active: -1, local, moving: true }
  }

  // ── 後製：輝光、暗角、底片顆粒（畫面層次）────────────
  post() {
    if (LOW) return
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: this.renderer.capabilities.isWebGL2 ? 4 : 0 })
    const comp = this.composer = new EffectComposer(this.renderer, rt)
    comp.addPass(new RenderPass(this.scene, this.cam))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.18, 0.4, 0.96)
    comp.addPass(this.bloom)
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 1 }, uBg: { value: new THREE.Color(TH.bg) } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uFade; uniform vec3 uBg; varying vec2 vUv;
        float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.0) * 43758.5453); }
        void main(){
          vec4 c = texture2D(tDiffuse, vUv);
          vec2 d = vUv - .5; float v = smoothstep(.85, .18, length(d*vec2(1.15,1.0)));
          c.rgb *= mix(${TH.ui === 'light' ? '.8' : '.42'}, 1.0, v);                                  // 暗角：四周往暖黑漸層
          c.rgb = mix(c.rgb, uBg, uFade);          // 開場與離場的淡入淡出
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
      <div class="h3d-veil"><p class="h3d-loading">展廳開燈中</p></div>
      <div class="h3d-card" aria-live="polite"><p class="k"></p><h2></h2><p class="s"></p><button class="go" type="button">進入這件作品 →</button></div>
      <nav class="h3d-map" aria-label="展區導覽"></nav>
      <button class="h3d-menu" type="button" aria-expanded="false" aria-label="打開選單"><i aria-hidden="true"></i><span>選單</span></button>
      <div class="h3d-hint"><span class="mouse"><i></i></span><span class="tx">${coarse ? '往上滑，走進展廳' : '往下捲動，走進展廳'}</span></div>
      <div class="h3d-ctrl">
        <div class="row"><button class="h3d-helpbtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="操作說明"><b aria-hidden="true">?</b><span class="t">操作說明</span></button><button class="h3d-free" type="button"><span class="on-off">自由走動</span><kbd>F</kbd></button></div>
        <button class="h3d-skip" type="button"><span class="l">略過展示廳，直接看作品</span><span class="s">略過展示廳</span> ↓</button>
      </div>
      <div class="h3d-help"><span class="f"></span><span class="g"></span></div>
      <div class="h3d-helpback" hidden></div>
      <div class="h3d-helppanel" role="dialog" aria-modal="true" aria-labelledby="h3d-help-t" hidden>
        <button class="x" type="button" aria-label="關閉操作說明">×</button>
        <p class="k">HOW TO VISIT</p><h2 id="h3d-help-t">怎麼逛展示廳</h2><p class="dv"></p>
        <div class="cols"><div class="col"><h3>導覽模式<small>預設</small></h3><dl class="tour"></dl></div><div class="col"><h3>自由走動<small>自己逛</small></h3><dl class="walk"></dl></div></div>
        <button class="ok" type="button">知道了</button>
      </div>
      <div class="h3d-joy" aria-hidden="true"><i></i></div>`)
    { const ld = v.querySelector('.h3d-loading'); if (ld) ld.style.animationDelay = `-${Math.round(document.timeline ? document.timeline.currentTime % 1400 : 0)}ms` }
    this.$card = v.querySelector('.h3d-card'); this.$veil = v.querySelector('.h3d-veil'); this.$map = v.querySelector('.h3d-map'); this.$hint = v.querySelector('.h3d-hint')
    this.$panel = v.querySelector('.h3d-helppanel'); this.$back = v.querySelector('.h3d-helpback'); this.$helpBtn = v.querySelector('.h3d-helpbtn')
    this.applyDev()
  }
  // 依裝置換上對應的操作提示與說明（平板分割畫面、旋轉時會重新判斷）
  applyDev() {
    const dev = devOf(); if (dev === this.dev) return
    this.dev = dev; const G = GUIDE[dev], v = this.view
    v.dataset.dev = dev
    v.querySelector('.h3d-help .g').innerHTML = G.hint
    v.querySelector('.h3d-help .f').innerHTML = G.free
    const rows = (list) => list.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')
    this.$panel.querySelector('.dv').textContent = '目前的操作方式：' + G.label
    this.$panel.querySelector('.tour').innerHTML = rows(G.tour)
    this.$panel.querySelector('.walk').innerHTML = rows(G.walk)
  }
  // 頁首：在大門口照常顯示；走進展廳就收起來，不擋畫面。
  // 叫出來的方法：左上角「選單」、滑鼠移到畫面最上緣、鍵盤 M。離開展廳（捲到作品區）自動恢復
  setupHeader() {
    const root = document.documentElement, hd = document.querySelector('header.hd')
    this.$menu = this.view.querySelector('.h3d-menu')
    this.header = hd
    if (!hd) { this.$menu.hidden = true; return }
    this.showHeader = on => {
      clearTimeout(this.headT); this.headLeave = false
      if (on === this.headOn) return
      this.headOn = on; this.headU = this.uT
      root.classList.toggle('h3d-nav', on); this.$menu.setAttribute('aria-expanded', String(on))
    }
    const menuOpen = () => hd.classList.contains('open')          // 手機的下拉選單開著
    const later = () => { clearTimeout(this.headT); this.headT = setTimeout(() => { if (!menuOpen() && !hd.matches(':hover') && !hd.contains(document.activeElement)) this.showHeader(false) }, 700) }
    this.$menu.addEventListener('click', e => {
      this.showHeader(true)
      const burger = hd.querySelector('.burger')
      if (burger && burger.offsetParent && !menuOpen()) burger.click()                  // 手機、平板：直接打開選單，不用再點一次
      else if (e.detail === 0) hd.querySelector('a.brand')?.focus({ preventScroll: true })   // 用鍵盤按的，焦點跟著過去
    })
    // 手機選單關掉，頁首也一起收回去
    let was = menuOpen()
    const mo = new MutationObserver(() => { const now = menuOpen(); if (was && !now && this.inside) this.showHeader(false); was = now })
    mo.observe(hd, { attributes: true, attributeFilter: ['class'] })
    ;(this.offs || (this.offs = [])).push(() => mo.disconnect())
    const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); (this.offs || (this.offs = [])).push(() => el.removeEventListener(type, fn, opt)) }
    on(document, 'pointermove', e => {
      if (e.pointerType !== 'mouse' || !this.inside || this.drag) return
      if (e.clientY <= 6) this.showHeader(true)
      else if (this.headOn && !hd.contains(e.target)) { if (!this.headLeave) { this.headLeave = true; later() } }
      else { this.headLeave = false; clearTimeout(this.headT) }
    }, { passive: true })
    on(document, 'pointerdown', e => { if (this.headOn && !hd.contains(e.target) && !this.$menu.contains(e.target)) this.showHeader(false) }, true)
    on(hd, 'click', e => { if (e.target.closest('a')) this.showHeader(false) })
    on(hd, 'focusout', later)
    this.headerTick = r => {
      const inside = r.bottom > innerHeight * 0.55 && (this.uT > 0.02 || !!this.free || !!this.flying)
      if (inside !== this.inside) { this.inside = inside; this.showHeader(false); root.classList.toggle('h3d-in', inside) }
      else if (this.headOn && !menuOpen() && Math.abs(this.uT - this.headU) > 0.012) this.showHeader(false)   // 繼續往前走就收回去
    }
  }
  openHelp() {
    if (this.helpOpen) return; this.helpOpen = true; this.keys = {}; this.gk = {}; this.joyV = null
    this.$panel.hidden = false; this.$back.hidden = false; this.$helpBtn.setAttribute('aria-expanded', 'true')
    clearTimeout(this.hintT); this.view.classList.remove('hint'); this.view.classList.add('helping')
    this.$panel.querySelector('.ok').focus({ preventScroll: true })
  }
  closeHelp() {
    if (!this.helpOpen) return; this.helpOpen = false
    this.$panel.hidden = true; this.$back.hidden = true; this.$helpBtn.setAttribute('aria-expanded', 'false'); this.view.classList.remove('helping')
    this.$helpBtn.focus({ preventScroll: true })
  }
  buildMap() {
    let html = '', lastZone = null
    this.stations.forEach((st, i) => {
      if (st.kind === 'case' && st.zone !== lastZone) { lastZone = st.zone; html += `<p class="grp" data-z="${st.zone.letter}"><b>${st.zone.letter}</b><span>${st.zone.label}</span></p>` }
      const name = i === 0 ? '大門' : st.kind === 'record' ? '實績' : st.title
      html += `<button type="button" data-i="${i}"><b></b><span>${name}</span></button>`
    })
    this.$map.innerHTML = html
    this.$map.querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.free ? this.walkTo(+b.dataset.i) : this.goStation(+b.dataset.i)))
  }

  events() {
    this.buildMap()
    this.setupHeader()
    this.onResize = () => this.resize()
    addEventListener('resize', this.onResize)
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    this.onMove = e => { const r = this.view.getBoundingClientRect(); this.mouse.x = (e.clientX - r.left) / r.width * 2 - 1; this.mouse.y = (e.clientY - r.top) / r.height * 2 - 1; this.hoverTest() }
    this.view.addEventListener('pointermove', this.onMove)
    this.view.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = 0; this.setHover(null) })
    this.view.addEventListener('click', e => { if (e.target.closest('button,a,nav,.h3d-joy,.h3d-help,.h3d-helppanel,.h3d-helpback') || this.dragMoved || this.helpOpen) return; const h = this.pick(e); if (h) this.enter(h) })
    this.$card.querySelector('.go').addEventListener('click', () => { const st = this.stations[this.activeSt]; if (!st) return; const h = this.hits.find(x => x.i === this.activeSt); h ? this.enter(h) : null })
    this.view.querySelector('.h3d-skip').addEventListener('click', () => this.skip())
    this.$helpBtn.addEventListener('click', () => this.helpOpen ? this.closeHelp() : this.openHelp())
    this.$panel.querySelector('.x').addEventListener('click', () => this.closeHelp())
    this.$panel.querySelector('.ok').addEventListener('click', () => this.closeHelp())
    this.$back.addEventListener('click', () => this.closeHelp())
    this.view.querySelector('.h3d-help').addEventListener('click', () => this.openHelp())
    // 鍵盤：← → 走到上／下一站，Enter 進入目前的作品（攔在 Vue 原本的展台快捷鍵之前）
    this.onKey = e => {
      if (!this.inView()) return
      if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return
      const kn = this.keyName(e)
      // 操作說明：? 或 H 開關；打開時只接受 Esc（其他按鍵不會讓鏡頭亂跑）
      if (this.helpOpen) { if (e.key === 'Escape' || e.key === '?' || e.code === 'KeyH') { this.closeHelp(); e.preventDefault() } else if (e.key !== 'Tab') e.preventDefault(); e.stopPropagation(); return }
      if ((e.key === '?' || e.code === 'KeyH') && !e.ctrlKey && !e.metaKey && !e.altKey) { this.openHelp(); e.preventDefault(); e.stopPropagation(); return }
      if (e.code === 'KeyM' && this.inside && this.showHeader && !e.ctrlKey && !e.metaKey && !e.altKey) { this.showHeader(!this.headOn); e.preventDefault(); e.stopPropagation(); return }
      if (e.key === 'Escape' && this.headOn && this.inside) { this.showHeader(false); this.$menu.focus({ preventScroll: true }); e.preventDefault(); e.stopPropagation(); return }
      if (this.free) {
        if (e.key === 'Escape' || e.code === 'KeyF') { this.exitFree(); e.preventDefault(); e.stopPropagation(); return }
        if ([' ', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); return }
        if (kn) { this.keys[kn] = true; e.preventDefault(); e.stopPropagation(); return }
        if (e.key === 'Enter') { const h = this.hits.find(x => x.i === this.activeSt); if (h) { this.enter(h); e.preventDefault() } e.stopPropagation(); return }
        return
      }
      // 導覽模式：鍵盤跟滾輪走同一條路線。W／↓ 往前、S／↑ 往回（方向鍵跟一般網頁一樣：↓ 往下＝往前走；
      // 按住持續走，跟滾輪一樣會停在作品前、走完接到作品區）
      // A／← 上一站、D／→ 下一站；F 進入自由走動
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const gn = this.gkName(e)
      if (gn) { this.gk[gn] = true; if (e.shiftKey) this.gk.shift = true; e.preventDefault(); e.stopPropagation(); return }
      if (kn === 'shift') { this.gk.shift = true; return }
      if (e.code === 'KeyF') { this.enterFree(); e.preventDefault(); e.stopPropagation(); return }
      if (kn === 'd') { if (!e.repeat) this.goStop(this.stepSt(1)); e.preventDefault(); e.stopPropagation() }
      else if (e.key === 'Escape') { this.skip(); e.preventDefault(); e.stopPropagation() }
      else if (kn === 'a') { if (!e.repeat) this.goStop(this.stepSt(-1)); e.preventDefault(); e.stopPropagation() }
      else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a,input'))) { const h = this.hits.find(x => x.i === this.activeSt); if (h) { this.enter(h); e.preventDefault() } e.stopPropagation() }
    }
    document.addEventListener('keydown', this.onKey, true)
    this.ray = new THREE.Raycaster()
    // ── 自由走動 ──
    this.keys = {}
    this.$free = this.view.querySelector('.h3d-free'); this.$joy = this.view.querySelector('.h3d-joy')
    this.$free.addEventListener('click', () => this.free ? this.exitFree() : this.enterFree())
    this.gk = {}
    if (coarse) {
      // 觸控：一進展廳就提示怎麼滑，第一次滑動後收起（點提示可打開完整說明）
      this.view.classList.add('hint')
      this.hintT = setTimeout(() => this.view.classList.remove('hint'), 12000)
    } else {
      this.view.classList.add('hint')
      const unhint = () => { clearTimeout(this.hintT); this.view.classList.remove('hint') }
      this.hintT = setTimeout(unhint, 9000)
      this.view.addEventListener('wheel', unhint, { once: true, passive: true })
      document.addEventListener('keydown', e => { if (this.inView() && this.keyName(e)) unhint() }, true)
    }
    this.onKeyUp = e => { const k = this.keyName(e); if (k) this.keys[k] = false; const g = this.gkName(e); if (g) this.gk[g] = false; if (k === 'shift') this.gk.shift = false }
    document.addEventListener('keyup', this.onKeyUp, true)
    addEventListener('blur', () => { this.keys = {}; this.gk = {} })
    // 拖曳轉頭（滑鼠或手指）；拖曳超過 5px 就不算點擊
    this.view.addEventListener('pointerdown', e => {
      if (!this.free || this.helpOpen || e.target.closest('button,a,nav,.h3d-card,.h3d-joy,.h3d-helppanel')) return
      this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 }
    })
    addEventListener('pointermove', this.onDrag = e => {
      const d = this.drag; if (!d || d.id !== e.pointerId || !this.free) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy)
      const k = coarse ? 0.006 : 0.0042
      this.fs.yaw -= dx * k; this.fs.pitch = clamp(this.fs.pitch - dy * k, -0.6, 0.5); this.fs.turned = performance.now()
    })
    addEventListener('pointerup', this.onDragEnd = e => { if (this.drag && this.drag.id === e.pointerId) { this.dragMoved = this.drag.moved > 5; this.drag = null; setTimeout(() => { this.dragMoved = false }, 0) } })
    // 滾輪：前進後退
    this.view.addEventListener('wheel', e => { if (!this.free) return; e.preventDefault(); this.fs.push = clamp((this.fs.push || 0) - e.deltaY * 0.004, -2.5, 2.5) }, { passive: false })
    // 自由走動時擋住頁面捲動（不用 overflow:hidden，那會讓黏住的展廳畫面跑掉）
    this.onTouchMove = e => { if (this.free && !(e.target.closest && e.target.closest('.h3d-helppanel'))) e.preventDefault() }
    document.addEventListener('touchmove', this.onTouchMove, { passive: false })
    this.onWheelDoc = e => { if ((this.free || this.helpOpen || this.flying) && !(e.target.closest && e.target.closest('.h3d-helppanel'))) e.preventDefault() }   // 說明打開時頁面不捲動（說明本身可以捲）
    document.addEventListener('wheel', this.onWheelDoc, { passive: false })
    // 手機導覽模式：滑一下就走到下一件／上一件作品（不用一直捲動長長的頁面，也不用先按「自由走動」）
    // 往上滑或往左滑＝下一件；往下滑或往右滑＝上一件；最後一件再往上滑就到作品區；輕點畫作＝看作品
    if (coarse) {
      this.view.classList.add('swipe')
      let t0 = null
      this.view.addEventListener('touchstart', e => {
        if (this.free || this.helpOpen || e.touches.length !== 1 || e.target.closest('button,a,.h3d-joy,.h3d-helppanel,.h3d-help')) { t0 = null; return }   // 說明卡上滑動也算（卡片裡的按鈕照常點）
        const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }
      }, { passive: true })
      this.view.addEventListener('touchmove', e => { if (t0 && !this.free && !this.helpOpen) e.preventDefault() }, { passive: false })
      this.view.addEventListener('touchend', e => {
        if (!t0 || this.free) return
        const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return   // 輕點：交給點擊（看作品）
        this.swipeStep(Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 1 : -1) : (dx < 0 ? 1 : -1))
      }, { passive: true })
      this.view.addEventListener('touchcancel', () => { t0 = null }, { passive: true })
    }
    // 手機搖桿
    const joy = this.$joy, knob = joy.querySelector('i')
    joy.addEventListener('pointerdown', e => { try { joy.setPointerCapture(e.pointerId) } catch (er) {} this.joy = { id: e.pointerId }; this.moveJoy(e); e.preventDefault() })
    joy.addEventListener('pointermove', e => { if (this.joy && this.joy.id === e.pointerId) this.moveJoy(e) })
    const endJoy = () => { this.joy = null; this.joyV = null; knob.style.transform = '' }
    joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy)
  }
  moveJoy(e) {
    const r = this.$joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 - 14
    let dx = e.clientX - cx, dy = e.clientY - cy; const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L }
    this.$joy.querySelector('i').style.transform = `translate(${dx}px,${dy}px)`
    this.joyV = { x: dx / R, y: dy / R }
  }
  // 導覽模式的前進／後退鍵（方向鍵照網頁習慣：↓ 前進、↑ 後退）
  gkName(e) { return { KeyW: 'w', ArrowDown: 'w', KeyS: 's', ArrowUp: 's' }[e.code] }
  keyName(e) {
    const m = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', ShiftLeft: 'shift', ShiftRight: 'shift' }
    return m[e.code]
  }
  enterFree() {
    if (this.free || this.flying) return
    // 讓展廳完整佔滿畫面再開始
    const r = this.track.getBoundingClientRect()
    if (r.top > 0 || r.bottom < innerHeight) jumpTo(scrollY + r.top + Math.max(0, this.u) * (r.height - innerHeight))
    const d = this.lookNow.clone().sub(this.cam.position).normalize()
    this.fs = { pos: this.cam.position.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(clamp(d.y, -0.9, 0.9)), vel: new THREE.Vector3(), push: 0 }
    this.fs.pos.y = EYE
    this.free = true; this.keys = {}
    this.view.classList.add('free'); document.documentElement.classList.add('h3d-walking')
    this.$free.querySelector('.on-off').textContent = '回到導覽'
    this.dirty = true
  }
  exitFree() {
    if (!this.free) return
    this.free = false; this.keys = {}; this.joyV = null
    this.view.classList.remove('free'); document.documentElement.classList.remove('h3d-walking')
    this.$free.querySelector('.on-off').textContent = '自由走動'
    // 回到離現在位置最近的導覽站，鏡頭用 0.8 秒滑回路線
    let best = 0, bd = 1e9
    this.stations.forEach((st, i) => { const p = st.pos; if (!p) return; const dd = p.distanceTo(this.fs.pos); if (dd < bd) { bd = dd; best = i } })
    this.blend = { t0: performance.now(), p0: this.cam.position.clone(), l0: this.lookNow.clone() }
    const u = this.stationU[best], r = this.track.getBoundingClientRect()
    jumpTo(scrollY + r.top + u * (r.height - innerHeight))
    this.u = this.uT = u; this.dirty = true
  }
  // 碰撞：牆、大門（只能從門洞進出）、展台與長椅
  collide(p, prev) {
    const m = 0.42
    p.x = clamp(p.x, -W / 2 + m, W / 2 - m); p.z = clamp(p.z, Z1 + m + 0.2, Z0 - m)
    const DZ = this.DZ || 4, half = 1.3 - 0.32
    if (Math.abs(p.z - DZ) < 0.18 + m && Math.abs(p.x) > half) { if (Math.abs(prev.z - DZ) >= 0.18 + m) p.z = prev.z; else p.x = clamp(p.x, -half, half) }
    for (const c of this.colliders || []) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), rr = c.r + 0.25; if (d < rr && d > 1e-4) { p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr } }
    return p
  }
  updateFree(dt, now) {
    const f = this.fs, k = this.keys
    let fwd = (k.w ? 1 : 0) - (k.s ? 1 : 0), str = (k.d ? 1 : 0) - (k.a ? 1 : 0)
    if (this.joyV) { fwd -= this.joyV.y; str += this.joyV.x }
    if (f.push) { fwd += Math.sign(f.push); f.push -= Math.sign(f.push) * Math.min(Math.abs(f.push), dt * 6) }
    const fv = new THREE.Vector3(-Math.sin(f.yaw), 0, -Math.cos(f.yaw)), rv = new THREE.Vector3(Math.cos(f.yaw), 0, -Math.sin(f.yaw))
    const want = fv.multiplyScalar(fwd).add(rv.multiplyScalar(str)); if (want.lengthSq() > 1) want.normalize()
    want.multiplyScalar(k.shift ? 4.2 : 2.3)
    f.vel.lerp(want, 1 - Math.exp(-dt / 0.12))
    if (f.tween) {
      const t = clamp((now - f.tween.t0) / 900, 0, 1), e = smoother(t)
      f.pos.lerpVectors(f.tween.p0, f.tween.p1, e); f.yaw = f.tween.y0 + (f.tween.y1 - f.tween.y0) * e; f.pitch = f.tween.pi0 * (1 - e) + f.tween.pi1 * e
      if (t >= 1) f.tween = null
    } else if (f.vel.lengthSq() > 1e-5) {
      const prev = f.pos.clone(); f.pos.addScaledVector(f.vel, dt); this.collide(f.pos, prev)
    }
    const look = f.pos.clone().add(new THREE.Vector3(-Math.sin(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), -Math.cos(f.yaw) * Math.cos(f.pitch)))
    this.walking = f.vel.lengthSq() > 0.004 || !!f.tween || (now - (f.turned || 0)) < 120
    return { pos: f.pos.clone(), look }
  }
  // 自由走動時點右側導覽：走到那件作品前
  walkTo(i) {
    const st = this.stations[i]; if (!st || !st.pos) return
    const d = st.look.clone().sub(st.pos)
    let y1 = Math.atan2(-d.x, -d.z); while (y1 - this.fs.yaw > Math.PI) y1 -= Math.PI * 2; while (y1 - this.fs.yaw < -Math.PI) y1 += Math.PI * 2
    this.fs.tween = { t0: performance.now(), p0: this.fs.pos.clone(), p1: new THREE.Vector3(st.pos.x, EYE, st.pos.z), y0: this.fs.yaw, y1, pi0: this.fs.pitch, pi1: Math.asin(clamp(d.normalize().y, -0.9, 0.9)) }
  }
  // 略過展示廳：只捲到作品區，展示廳留著，之後還能捲回來或點左上角名字回來
  skip() { const w = document.getElementById('work'); if (w) scrollTo({ top: w.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }) }
  // 回到展示廳大門
  toDoor() {
    // 不管現在在哪（自由走動、說明打開、正在走向畫作、滑到一半），都直接回到一開始關著燈的大門，再重新開燈
    if (this.helpOpen) this.closeHelp()
    if (this.free) { this.free = false; this.view.classList.remove('free'); document.documentElement.classList.remove('h3d-walking'); this.$free.querySelector('.on-off').textContent = '自由走動' }
    this.keys = {}; this.gk = {}; this.joyV = null; this.blend = null; this.navAt = 0
    if (this.flying) { this.flying = null; this.view.classList.remove('flying') }
    const v = this.$veil; v.style.transition = 'none'; v.classList.remove('off'); void v.offsetWidth; v.style.transition = ''
    jumpTo(0); requestAnimationFrame(() => { if (scrollY) jumpTo(0) })   // 前一個平滑捲動還沒結束時，下一格再確認一次
    this.u = this.uT = 0; this.lastU = 0; this.tl0 = performance.now(); this.dirty = true
  }
  inView() { const r = this.track.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5 }
  // 上一站／下一站：以目前位置為準找前後最近的一站（停在兩站中間時不會跳過一站）
  stepSt(dir) {
    const u = this.uT, S = this.stops, n = S.length, eps = 0.004
    if (dir > 0) { for (let i = 0; i < n; i++) if (S[i].u > u + eps) return i; return n - 1 }
    for (let i = n - 1; i >= 0; i--) if (S[i].u < u - eps) return i; return 0
  }
  // 滑動換站：連續快速滑動時從「正要去的那一站」往下算，不會卡在同一站
  swipeStep(dir) {
    clearTimeout(this.hintT); this.view.classList.remove('hint')
    const now = performance.now(), n = this.stops.length
    const from = this.navAt && now - this.navAt < (coarse ? 3000 : 1900) ? this.navSt : this.nearestStop()
    if (dir > 0 && from >= n - 1) { this.skip(); return }          // 看完最後一件：往作品區
    if (dir < 0 && from <= 0) { scrollTo({ top: 0, behavior: 'smooth' }); return }
    const to = clamp(from + dir, 0, n - 1)
    this.navSt = to; this.navAt = now; this.goStop(to)
  }
  nearestStop() { let b = 0, d = 9; this.stops.forEach((s, i) => { const dd = Math.abs(s.u - this.uT); if (dd < d) { d = dd; b = i } }); return b }
  nearestSt() { let b = 0, d = 9; this.stationU.forEach((u, i) => { const dd = Math.abs(u - this.uT); if (dd < d) { d = dd; b = i } }); return b }
  // 換作品：自己控制捲動的時間和緩動，像慢慢走到下一件作品前（瀏覽器內建的平滑捲動在手機上太快，一下就到）
  goStation(i) { this.goU(this.stationU[i]) }
  goStop(i) { this.goU(this.stops[i].u) }
  goU(u) {
    const r = this.track.getBoundingClientRect(); const top = scrollY + r.top
    const y0 = scrollY, y1 = Math.round(top + u * (r.height - innerHeight)), du = Math.abs(u - this.u)
    if (this.glide) this.glide.stop()
    if (Math.abs(y1 - y0) < 2) return
    if (reduce) { jumpTo(y1); return }
    // 手機、平板用手指滑：時間拉長、改用比較平緩的曲線（中段不會一下衝太快）；桌機維持原本的節奏
    const dur = coarse ? clamp(1800 + du * 3200, 1800, 3000) : clamp(1000 + du * 2600, 1000, 1900), t0 = performance.now()
    const ease = coarse ? k => -(Math.cos(Math.PI * k) - 1) / 2 : k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2   // 慢起、慢停
    const g = { raf: 0 }
    g.stop = () => { cancelAnimationFrame(g.raf); removeEventListener('wheel', g.stop); removeEventListener('touchstart', g.stop); if (this.glide === g) this.glide = null }
    addEventListener('wheel', g.stop, { passive: true }); addEventListener('touchstart', g.stop, { passive: true })   // 使用者自己捲就交還控制
    const step = now => {
      const k = clamp((now - t0) / dur, 0, 1)
      jumpTo(y0 + (y1 - y0) * ease(k))
      if (k < 1 && this.alive && this.glide === g) g.raf = requestAnimationFrame(step); else g.stop()
    }
    this.glide = g; g.raf = requestAnimationFrame(step)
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

  // 鏡頭停在畫作正前方多遠：讓畫框在畫面上的寬度，剛好接近案例頁主畫面的寬度（之後只需要小幅移動，不會忽大忽小）
  fitDist() {
    const cw = this.view.clientWidth || innerWidth, ch = this.view.clientHeight || innerHeight
    const want = innerWidth <= 560 ? innerWidth - 32 : Math.min(innerWidth - 48, 820, Math.max(520, (innerHeight - 300) * 1.4748))
    const q = clamp(want / cw, 0.3, 0.95), t = Math.tan(this.cam.fov * Math.PI / 360)
    return clamp(FR.w / (2 * q * t * (cw / ch)), 1.1, W - 0.8)
  }
  // 點畫作：走到畫作前、畫面換成案例頁的同一幅畫、再縮放到案例頁主畫面的位置
  enter(h) {
    if (this.flying) return
    const st = this.stations[h.i]
    if (h.to === '#record') { window.RECORD?.openAll(); document.getElementById('record')?.scrollIntoView({ behavior: 'smooth' }); return }
    if (this.free) { this.free = false; this.view.classList.remove('free'); document.documentElement.classList.remove('h3d-walking') }
    const x = !reduce && st.artSrc && /^#\/case\//.test(h.to) ? Xfer.begin(st.artSrc) : null
    this.flying = { t0: performance.now(), p0: this.cam.position.clone(), l0: this.lookNow.clone(), st, to: h.to, x, d: x ? this.fitDist() : 1.25 }
    this.view.classList.add('flying')
  }

  resize() {
    this.dirty = true
    if (this.$panel) this.applyDev()
    const w = this.view.clientWidth, h = this.view.clientHeight
    const cls = w / h < 0.8 ? 0 : w / h < 1.2 ? 1 : 2
    // 視窗大小變了就重排路線（實績牌要重新避開說明卡）；手機網址列伸縮只差一點高度，不重排
    const re = !this.pathSize || cls !== this.aspCls || w !== this.pathSize[0] || Math.abs(h - this.pathSize[1]) > 120
    if (this.K && re) { const u = this.u; this.path(); this.u = u; this.uT = u }
    this.aspCls = cls; if (re) this.pathSize = [w, h]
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
    // 導覽模式按住 W／S（↑／↓）：以固定速度捲動頁面，跟滾輪走同一條路線
    if (!this.free && this.gk && (this.gk.w || this.gk.s) && !this.flying) {
      const v = (this.gk.shift ? 1500 : 720) * ((this.gk.w ? 1 : 0) - (this.gk.s ? 1 : 0))
      // 用實際經過的時間（慢的電腦也一樣快），單格最多算 0.25 秒避免跳太遠
      const kdt = Math.min(0.25, (now - (this.gkLast || now)) / 1000)
      if (v && kdt > 0) jumpTo(scrollY + v * kdt)
      this.gkLast = now
    } else this.gkLast = 0
    const r = this.track.getBoundingClientRect()
    if (this.headerTick) this.headerTick(r)
    const away = r.bottom < -50 || r.top > innerHeight + 50
    if (away !== this.away) { this.away = away; this.$veil.classList.toggle('away', away) }   // 從案例頁直接跳到「實績」時，「展廳開燈中」不能浮在別的區塊上
    if (away) { this.dirty = true; return }   // 不在畫面上就不畫
    const time = (now - this.t0) / 1000
    // 開燈：燈一盞一盞亮起
    this.lightsOn = reduce ? 1 : Math.min(1, (now - (this.tl0 || this.t0)) / 2200)
    this.spots.forEach((L, i) => { const k = clamp(this.lightsOn * 2.4 - i * 0.08, 0, 1); L.intensity = L.userData.full * smoother(k); const c = L.userData.cone; if (c) c.material.uniforms.uOp.value = smoother(k) })
    this.lenses.forEach((m, i) => m.visible = this.lightsOn * 2.4 - i * 0.08 > 0.05)
    this.fills.forEach(f => f.intensity = TH.fill * smoother(this.lightsOn))
    this.pools.forEach(m => m.material.opacity = TH.pools * smoother(this.lightsOn))
    if (this.glows) this.glows.forEach(m => { m.emissiveIntensity = m.userData.full * smoother(this.lightsOn) })
    if (!this.shadowDone && this.frames++ > 2) { this.renderer.shadowMap.needsUpdate = true; this.shadowDone = true }
    this.slot.material.color.setRGB(1, 0.89, 0.69).multiplyScalar(0.12 + 0.75 * smoother(this.lightsOn))
    if (this.lightsOn > 0.25) this.$veil.classList.add('off')

    // 路線：捲動位置平滑跟上
    this.uT = this.progress()
    const rdt = Math.min(0.3, (now - (this.lastU || now)) / 1000); this.lastU = now
    // 捲動停下來（目標不再變）之後，鏡頭用較快的速度收尾，早點停穩、早點切到清晰畫質
    if (Math.abs(this.uT - (this.uTlast ?? this.uT)) > 1e-6) this.uTchg = now
    this.uTlast = this.uT
    const settle = now - (this.uTchg || 0) > 80
    this.u += (this.uT - this.u) * (1 - Math.exp(-rdt / (settle ? 0.11 : 0.22)))
    // 剩不到 1～2 公分就直接到位：不用拖一段肉眼看不出的尾巴，才能早點切到清晰畫質
    if (Math.abs(this.uT - this.u) < 0.0004) this.u = this.uT
    const S = this.free ? { active: -1 } : this.sample(this.u)
    let pos, look
    if (this.free) ({ pos, look } = this.updateFree(Math.min(0.15, rdt), now))   // 用實際經過的時間，慢的電腦走路速度也一樣
    else {
      pos = this.curveP.getPoint(S.t); look = this.curveL.getPoint(S.t)
      // 剛離開自由走動：鏡頭從原位置滑回導覽路線
      if (this.blend) { const k = clamp((now - this.blend.t0) / 800, 0, 1), e = smoother(k); pos.lerpVectors(this.blend.p0, pos, e); look.lerpVectors(this.blend.l0, look, e); if (k >= 1) this.blend = null }
    }
    if (this.free) {   // 走到作品前約 4.5 公尺內、面向它，就顯示說明卡
      let best = -1, bd = 4.8
      this.stations.forEach((st, i) => { if (i === 0 || !st.art) return; const to = st.art.clone().sub(pos); to.y = 0; const d = to.length(); const fd = look.clone().sub(pos); fd.y = 0; if (d < bd && fd.normalize().dot(to.normalize()) > 0.45) { bd = d; best = i } })
      S.active = best
    }
    // 走路時極輕微的起伏
    const speed = Math.abs(this.uT - this.u)
    // 滑鼠帶動視線
    this.mouse.sx += (this.mouse.x - this.mouse.sx) * (1 - Math.exp(-dt / 0.35))
    this.mouse.sy += (this.mouse.y - this.mouse.sy) * (1 - Math.exp(-dt / 0.35))
    const fwd = look.clone().sub(pos); const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize()
    let fade = 1 - smoother(clamp(this.lightsOn * 1.6, 0, 1))
    if (this.flying) {
      const f = this.flying, k = clamp((now - f.t0) / (reduce ? 350 : f.x ? 1300 : 1100), 0, 1), e = smoother(k)
      const st = f.st, n = new THREE.Vector3(-st.side, 0, 0)
      const c = st.art.clone(); if (st.artSrc) c.y = 1.72
      const p1 = c.clone().addScaledVector(n, f.d); p1.y = f.x ? c.y : 1.7
      pos.lerpVectors(f.p0, p1, e); look.lerpVectors(f.l0, c, e)
      if (!f.x) fade = Math.max(fade, smoother(clamp((k - 0.55) / 0.45, 0, 1)))
      if (f.x) {   // 畫框投影到螢幕上的位置，浮層（清晰的原圖＋同款畫框）疊在上面淡入
        this.cam.position.copy(pos); this.cam.lookAt(look); this.cam.updateMatrixWorld()
        const r = this.view.getBoundingClientRect(), fx = c.x + n.x * 0.07
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
        for (const [dz, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const v = new THREE.Vector3(fx, c.y + dy * FR.h / 2, c.z + dz * FR.w / 2).project(this.cam)
          const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height
          x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy)
        }
        Xfer.place((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, smoother(clamp((k - 0.58) / 0.3, 0, 1)), smoother(clamp((k - 0.7) / 0.3, 0, 1)))
      }
      if (k >= 1 && !f.done) { f.done = true; location.hash = f.to; if (f.x) Xfer.land() }
    }
    this.cam.position.copy(pos); this.lookNow = look; this.cam.lookAt(look)
    this.moving = (this.free ? this.walking : Math.abs(this.uT - this.u) > 0.0004) || !!this.blend || !!this.flying || this.lightsOn < 1 || this.$veil && !this.$veil.classList.contains('off') || (now - (this.tl0 || this.t0 || 0)) < 1500
    // 開門：越靠近門開得越大（往回捲會關上）
    // 展廳門：門前停留點（約 4～7 公尺）時關著，再往前走（4.4 公尺內）就慢慢推開，1.3 公尺前全開
    let doorsMoved = false
    for (const d of this.doors) {
      const o = d.gz === undefined ? smoother(clamp((8.0 - pos.z) / 2.4, 0, 1)) : smoother(clamp((d.gz + 4.4 - pos.z) / 3.1, 0, 1))
      if (o !== d.open) { d.pivot.rotation.y = -d.sd * o * (d.gz === undefined ? 1.72 : 1.62); d.open = o; doorsMoved = true }
    }
    if (doorsMoved && this.shadowDone) this.renderer.shadowMap.needsUpdate = true

    // 微塵
    if (false) { const pa = null
    for (let i = 0; i < pa.count; i++) { let y = pa.getY(i) + this.dustV[i] * dt * (Math.sin(time + i) > 0 ? 1 : -0.6); if (y > H) y = 0.1; if (y < 0) y = H - 0.1; pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(time * 0.3 + i) * dt * 0.01) }
    pa.needsUpdate = true
    }

    this.updateScreens(now)
    // HUD
    const act = S.active
    if (act !== this.activeSt) {
      this.activeSt = act
      if (act > 0) {
        this.fillCard(this.$card, this.stations[act])
        this.$card.classList.add('on')
      } else this.$card.classList.remove('on')
    }
    // 站在展廳門前時，右側導覽亮的是那個展廳的代號，不是上一件作品
    const stp = this.free ? null : this.stops[this.nearestStop()], atGate = stp && stp.gate
    const near = this.free ? (S.active > 0 ? S.active : -1) : atGate ? -1 : this.nearestSt()
    this.$map.querySelectorAll('.grp').forEach(el => el.classList.toggle('on', !!atGate && el.dataset.z === atGate.letter))
    this.$map.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === near))
    this.$hint.classList.toggle('gone', this.uT > 0.02)
    // 平板橫式站在入口時，右側導覽會壓到「展區導覽」牌：那塊牌子本身就是導覽，先收起小點，往前走再出現
    this.$map.classList.toggle('tuck', !this.free && this.uT < 0.03 && this.cam.aspect >= 1.2 && this.cam.aspect < 1.52)
    // 漸層層次：越往裡走，霧越淡一點，讓底牆浮出來
    this.scene.fog.density = lerp(TH.fog[0], TH.fog[1], this.u)

    // 效能自動調整：開燈後每 40 幀量一次，太慢就一級一級降（解析度 → 倒影 → 輝光）
    if (this.lightsOn >= 1 && (this.qLevel || 0) < 4 && this.moving) {
      (this.ft || (this.ft = [])).push(dt)
      if (this.ft.length >= 40) {
        const sorted = this.ft.slice().sort((a, b) => a - b); const med = sorted[20]; this.ft = []
        if (med > 0.021) {
          // 先關倒影、再關輝光，最後才降解析度（最低 1 倍，避免畫面糊掉）
          if (this.refl && this.refl.visible) { this.refl.visible = false; this.floorMat.opacity = 1; this.floorMat.transparent = false; this.floorMat.needsUpdate = true; this.qLevel = 1 }
          else if (this.bloom && this.bloom.enabled) { this.bloom.enabled = false; this.qLevel = 2 }
          else if (med > 0.03 && this.prMove > 1.25) { this.prMove = 1.25; this.qLevel = 3 }
          else this.qLevel = 4
        } else this.qLevel = 4
      }
    }
    // 畫質切換：移動中 → prMove；靜止 → prStill 畫一張後就不再重畫，直到畫面有變化
    if (this.moving) this.stillT = 0; else if (!this.stillT) this.stillT = now
    // 停在作品前：0.12 秒就換成清晰畫質（原本到站後要等約 2 秒才變清楚）；停在走道中間仍等 0.45 秒，滾輪一格一格捲時不會來回切換
    const atSt = this.stops && this.stops.some(s => Math.abs(s.u - this.u) < 0.0025)
    const still = !this.moving && now - this.stillT > (atSt ? 120 : 450)
    // 走向畫作的 1 秒多：鏡頭一直在動、最後會換成清晰原圖，用較低解析度換取流暢（較弱的筆電也不會卡）
    const pr = this.flying ? Math.min(this.prMove, 1.1) : still ? this.prStill : this.prMove
    if (Math.abs(this.renderer.getPixelRatio() - pr) > 0.01) { this.renderer.setPixelRatio(pr); this.resize(); this.dirty = true; this.prSwitches = (this.prSwitches || 0) + 1 }
    if (!this.moving && !this.dirty && (still || this.stillT && now - this.stillT > 60)) return
    this.dirty = false
    if (this.composer) { this.grade.uniforms.uFade.value = fade; this.composer.render(dt) }
    else { this.renderer.render(this.scene, this.cam); this.view.style.setProperty('--fade', fade.toFixed(3)) }
  }

  destroy() {
    this.alive = false
    if (this.glide) this.glide.stop()
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.onResize)
    document.removeEventListener('keydown', this.onKey, true)
    document.removeEventListener('keyup', this.onKeyUp, true)
    document.removeEventListener('touchmove', this.onTouchMove); document.removeEventListener('wheel', this.onWheelDoc)
    removeEventListener('pointermove', this.onDrag); removeEventListener('pointerup', this.onDragEnd)
    document.documentElement.classList.remove('h3d-walking', 'h3d-in', 'h3d-nav')
    clearTimeout(this.headT); (this.offs || []).forEach(f => f())
    // 釋放 3D 資源很花時間：轉場進行中就等畫面落定後再做，不讓換頁那一下卡住
    const free = () => this.freeGPU()
    if (Xfer.el) setTimeout(free, 1800); else free()
  }
  freeGPU() {
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose() }) })
    if (this.composer) this.composer.dispose()
    this.renderer.dispose(); this.renderer.forceContextLoss && this.renderer.forceContextLoss()
  }
}

const DEFAULT_CFG = { zones: [{ id: 'web', label: '作品', en: 'WORKS', device: 'web', items: [] }] }
let CFG = null, cfgDone = false
// 設定檔跟著程式的版本號一起載入（避免 CDN 快取到舊的設定）
const cfgUrl = new URL('hall.json', import.meta.url); cfgUrl.search = new URL(import.meta.url).search
const cfgReady = fetch(cfgUrl, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { CFG = j; cfgDone = true })
// ── 掛載：Vue 每次回到首頁會重建 section.hall，這裡跟著建／拆 ──
let cur = null
function check() {
  const sec = document.querySelector('section.hall')
  if (cur && (!sec || cur.section !== sec || !document.body.contains(cur.section))) { cur.destroy(); cur = null }
  if (sec && !cur && !sec.hasAttribute('data-h3d') && cfgDone) {
    if (!document.querySelector('#work .cases a.card.live')) return   // 等作品卡片渲染出來
    // 等太久被判定成平面版（例如先開案例頁、或背景分頁載入）：回到首頁且在頁面頂端時重新啟用 3D
    const H = document.documentElement
    if (H.classList.contains('h3d-none')) { if (scrollY > 100) return; H.classList.remove('h3d-none') }
    try { cur = new Hall3D(sec, CFG) } catch (e) { console.warn('3D 展示廳啟用失敗，改用平面版', e); document.documentElement.classList.remove('h3d-pending'); document.documentElement.classList.add('h3d-none'); sec.removeAttribute('data-h3d'); sec.querySelector('.h3d-track')?.remove(); cur = null; disabled = true }
  }
}
let disabled = false
// 點左上角名字：在首頁就回到展示廳大門（原本在首頁點它不會有任何反應）
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('header a.brand')
  if (!a) return
  const h = location.hash
  const onHome = h === '' || h === '#' || h === '#/' || h.startsWith('#/#') || h.startsWith('#/?')
  if (!onHome) {   // 從案例頁回首頁：直接出現在大門，不要從頁面中間慢慢滑上去
    const st = document.documentElement.style; st.scrollBehavior = 'auto'; setTimeout(() => { st.scrollBehavior = '' }, 700); return
  }
  e.preventDefault(); e.stopPropagation()
  document.querySelector('header .burger[aria-expanded="true"]')?.click()   // 手機選單開著就順便關掉
  if (cur) cur.toDoor(); else jumpTo(0)
}, true)
if (!webglOK()) { document.documentElement.classList.remove('h3d-pending'); document.documentElement.classList.add('h3d-none') }
if (webglOK()) {   // 手機、平板、減少動態都用 3D；只有不支援 WebGL 才保留平面版
  const go = () => { if (!disabled) check() }
  new MutationObserver(go).observe(document.getElementById('app') || document.body, { childList: true, subtree: true })
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load(`700 100px ${SERIF}`, '蔡岳樺作品展森活營家英語檢定練習平台智慧排課與分班系統實績參與專案全紀錄覽介紹區導資安技能學院築站玩具教育機構設計規範'), document.fonts.load(`500 40px ${SANS}`, '把設計一路交付到點畫作進入這件作品五六七個案例委託改版與重製從問題研究設計上線每一件都能實際操作再加三年過的全紀錄年開放免費參觀・教育機構系統規範'), document.fonts.load(`500 40px ${MONO}`, 'PORTFOLIO')]).catch(() => {})
    : Promise.resolve()
  Promise.all([Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]), cfgReady]).then(go)
}
