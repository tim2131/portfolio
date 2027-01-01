// 組合起來的展廳。每個 parts/ 檔案負責一塊，這裡只管建立和拆除
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { LOW, TH } from './theme.js'
import { clamp } from './tools.js'
import { Xfer } from './transfer.js'
import { Room } from './parts/room.js'
import { Gates } from './parts/gates.js'
import { Exhibits } from './parts/exhibits.js'
import { Labels } from './parts/labels.js'
import { Route } from './parts/route.js'
import { Hud } from './parts/hud.js'
import { Controls } from './parts/controls.js'
import { Render } from './parts/render.js'

const Parts = [Room, Gates, Labels, Exhibits, Route, Hud, Controls, Render].reduce((Base, part) => part(Base), class {})

export class Hall3D extends Parts {
  constructor(section, data) {
    super()
    this.section = section
    this.data = data // { zones, record: { stats, line }, openRecord }
    this.alive = true
    this.build()
  }

  build() {
    const sec = this.section
    sec.setAttribute('data-h3d', '')
    // 版面：高的捲動軌道＋黏住的畫面
    const track = (this.track = document.createElement('div'))
    track.className = 'h3d-track'
    track.style.setProperty('--h3d-bg2', TH.bg)
    const view = (this.view = document.createElement('div'))
    view.className = 'h3d-view'
    view.dataset.ui = TH.ui
    view.style.setProperty('--h3d-bg', TH.bg)
    track.appendChild(view)
    sec.appendChild(track)

    const renderer = (this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }))
    // 移動中用較低解析度保持流暢；停下來時用原生解析度 ×1.5 重畫一張（超取樣），輪廓才會銳利
    this.prMove = Math.min(devicePixelRatio, LOW ? 1.25 : 1.5)
    this.prStill = Math.min(devicePixelRatio * 1.5, LOW ? 2.5 : 3)
    renderer.setPixelRatio(this.prMove)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = TH.exp
    renderer.shadowMap.enabled = !LOW
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false // 場景是靜態的：陰影只算一次
    // 不在每支 shader 連結後同步讀錯誤訊息：瀏覽器可以在背景平行編譯，進站那一下不會卡住（除錯模式才檢查）
    renderer.debug.checkShaderErrors = /[?&]h3ddebug/.test(location.search)
    view.appendChild(renderer.domElement)

    const scene = (this.scene = new THREE.Scene())
    scene.background = new THREE.Color(TH.bg)
    scene.fog = new THREE.FogExp2(new THREE.Color(TH.bg), TH.fog[0]) // 景深漸層：越遠越沒入暗處
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = TH.env
    pmrem.dispose()

    const cam = (this.cam = new THREE.PerspectiveCamera(52, 1, 0.05, 80))
    this.scene.add(cam)

    this.layout()
    this.hud()
    this.room()
    this.exhibits()
    this.path()
    this.post()
    this.events()
    this.resize()
    document.fonts?.ready.then(() => this.alive !== false && this.fitMap()) // 字型到了，按鈕和說明卡的大小會變
    this.lightsOn = 0
    this.frames = 0
    renderer.shadowMap.needsUpdate = true
    this.t0 = performance.now()
    this.loop = this.loop.bind(this)
    // 先在背景把所有材質的 shader 編譯好再開始畫（最多等 2.5 秒），第一格不會整個凍住
    const go = () => {
      if (!this.raf && this.alive !== false) this.raf = requestAnimationFrame(this.loop)
    }
    this.raf = 0
    const warm = (this.warm = renderer.compileAsync
      ? renderer.compileAsync(scene, cam).catch(() => {})
      : Promise.resolve())
    Promise.race([warm, new Promise((r) => setTimeout(r, 2500))]).then(go)
    if (/[?&]h3ddebug/.test(location.search)) window.__h3d = this
  }

  progress() {
    const r = this.track.getBoundingClientRect()
    return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1)
  }

  destroy() {
    this.alive = false
    if (this.glide) this.glide.stop()
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.onResize)
    document.removeEventListener('keydown', this.onKey, true)
    document.removeEventListener('keyup', this.onKeyUp, true)
    document.removeEventListener('touchmove', this.onTouchMove)
    document.removeEventListener('wheel', this.onWheelDoc)
    removeEventListener('pointermove', this.onDrag)
    removeEventListener('pointerup', this.onDragEnd)
    document.documentElement.classList.remove('h3d-walking', 'h3d-in', 'h3d-nav')
    clearTimeout(this.headT)
    ;(this.offs || []).forEach((f) => f())
    // 釋放 3D 資源很花時間：轉場進行中就等畫面落定後再做，不讓換頁那一下卡住
    const free = () => this.freeGPU()
    const wait = Xfer.el ? 1800 : 0
    // 材質還在背景編譯時不能先釋放，three.js 會找不到它們
    this.warm.then(() => setTimeout(free, wait))
  }

  freeGPU() {
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose()
      if (o.material)
        [].concat(o.material).forEach((m) => {
          for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose()
          m.dispose()
        })
    })
    if (this.composer) this.composer.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss && this.renderer.forceContextLoss()
  }
}
