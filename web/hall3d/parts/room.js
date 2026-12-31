// 展廳的房間：牆、地、天花、大門、前廳、燈
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { C, H, LOW, MONO, SANS, SERIF, TH, W, Z0, coarse, room } from '../theme.js'
import { canvasTex, doorSeam, noiseTex } from '../tools.js'

export const Room = (Base) =>
  class extends Base {
    // ── 空間 ──────────────────────────────────────────
    room() {
      const s = this.scene
      const L = Z0 - room.end,
        zc = (Z0 + room.end) / 2
      // 牆面：暖灰灰泥，帶細微凹凸
      const plaster = noiseTex(256, 0.5, 0.5, 18, [L / 3, H / 3])
      const wallMat = new THREE.MeshStandardMaterial({
        color: TH.wall,
        roughness: 0.92,
        metalness: 0,
        bumpMap: plaster,
        bumpScale: 0.25,
      })
      const mk = (geo, mat, pos, rot) => {
        const m = new THREE.Mesh(geo, mat)
        m.position.set(...pos)
        if (rot) m.rotation.set(...rot)
        m.receiveShadow = true
        s.add(m)
        return m
      }
      mk(new THREE.PlaneGeometry(L, H), wallMat, [-W / 2, H / 2, zc], [0, Math.PI / 2, 0])
      mk(new THREE.PlaneGeometry(L, H), wallMat, [W / 2, H / 2, zc], [0, -Math.PI / 2, 0])
      const endMat = wallMat.clone()
      endMat.color = new THREE.Color(TH.end)
      mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, room.end])
      mk(new THREE.PlaneGeometry(W, H), endMat, [0, H / 2, Z0], [0, Math.PI, 0])
      // 天花板：深色，中間一條燈槽
      const ceilMat = new THREE.MeshStandardMaterial({ color: TH.ceil, roughness: 1 })
      mk(new THREE.PlaneGeometry(W, L), ceilMat, [0, H, zc], [Math.PI / 2, 0, 0])
      const slot = new THREE.Mesh(
        new THREE.PlaneGeometry(0.06, L - 3),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#FFE3B0').multiplyScalar(1.6),
          toneMapped: false,
          fog: false,
        }),
      )
      slot.position.set(0, H - 0.005, zc)
      slot.rotation.x = Math.PI / 2
      s.add(slot)
      this.slot = slot
      // 軌道燈的軌道
      const railMat = new THREE.MeshStandardMaterial({ color: '#0B0A09', roughness: 0.5, metalness: 0.7 })
      for (const x of [-2.3, 2.3]) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, L - 2), railMat)
        r.position.set(x, H - 0.03, zc)
        s.add(r)
      }
      // 踢腳陰影縫
      const gapMat = new THREE.MeshBasicMaterial({ color: '#070605' })
      for (const x of [-W / 2 + 0.002, W / 2 - 0.002]) {
        const g = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.07), gapMat)
        g.position.set(x, 0.035, zc)
        g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
        s.add(g)
      }

      // 地面：拋光深色石材。桌機用倒影＋半透明石材疊出霧面反射
      const rough = noiseTex(512, 0.55, 0.3, 12, [W / 4, L / 4])
      const floorMat = (this.floorMat = new THREE.MeshStandardMaterial({
        color: TH.floor,
        roughness: TH.fr,
        roughnessMap: rough,
        metalness: 0.1,
        transparent: !LOW,
        opacity: LOW ? 1 : 0.92,
      }))
      if (!LOW) {
        const refl = new Reflector(new THREE.PlaneGeometry(W, L), {
          textureWidth: Math.floor(innerWidth * 0.45),
          textureHeight: Math.floor(innerHeight * 0.45),
          color: new THREE.Color(TH.refl),
          clipBias: 0.003,
        })
        refl.rotation.x = -Math.PI / 2
        refl.position.set(0, -0.001, zc)
        s.add(refl)
        this.refl = refl
      }
      mk(new THREE.PlaneGeometry(W, L), floorMat, [0, 0, zc], [-Math.PI / 2, 0, 0])
      // 地面上的細縫（石材分割）
      const seamMat = new THREE.MeshBasicMaterial({ color: '#0C0A08', transparent: true, opacity: 0.55 })
      for (let z = Z0 - 1.5; z > room.end; z -= 3) {
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.008), seamMat)
        sm.rotation.x = -Math.PI / 2
        sm.position.set(0, 0.002, z)
        s.add(sm)
      }

      // 環境光：很低，讓聚光燈主導，形成明暗層次
      s.add(new THREE.HemisphereLight('#FFF1DC', TH.ui === 'light' ? '#8C8274' : '#0E0C0A', TH.hemi))
      const fill = new THREE.PointLight('#FFE2B8', TH.fill, 16, 2)
      fill.position.set(0, H - 0.4, 1.2)
      s.add(fill)
      this.fills = [fill]
      for (let z = -9.5; z > room.end + 2; z -= 10.5) {
        const f = fill.clone()
        f.position.set(0, H - 0.4, z)
        s.add(f)
        this.fills.push(f)
      }

      // 長椅（面向第二件作品）
      const bench = new THREE.Group()
      const leather = new THREE.MeshStandardMaterial({ color: '#2A211A', roughness: 0.55, metalness: 0 })
      const steel = new THREE.MeshStandardMaterial({ color: '#0E0D0C', roughness: 0.35, metalness: 0.8 })
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 1.9), leather)
      seat.position.y = 0.44
      seat.castShadow = true
      bench.add(seat)
      for (const z of [-0.8, 0.8]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.04), steel)
        lg.position.set(0, 0.2, z)
        lg.castShadow = true
        bench.add(lg)
      }
      const bz = this.plan[0] && this.plan[0].items[1] ? this.plan[0].items[1] : null
      if (bz) {
        bench.position.set(-bz.side * 1.7, 0, bz.z - 0.2)
        s.add(bench)
        ;(this.colliders || (this.colliders = [])).push(
          { x: -bz.side * 1.7, z: bz.z - 0.85, r: 0.5 },
          { x: -bz.side * 1.7, z: bz.z + 0.45, r: 0.5 },
        )
      }

      // 牆面洗牆燈：在作品之間打出一圈圈柔和的光暈，讓牆面有明暗層次
      // （用漸層貼圖做光暈，不用真的燈：省效能）
      const pool = canvasTex(256, 512, (g, w, h) => {
        // 橢圓形、四邊完全淡到 0 的光暈（上緣最亮，像燈從天花板往下打）
        const img = g.createImageData(w, h),
          d = img.data
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const dx = (x - w / 2) / (w / 2),
              dy = y / h
            const r = Math.sqrt(dx * dx * (1 + dy * 0.6) + Math.pow(Math.max(0, dy - 0.05) / 0.95, 2) * 1.0)
            let v = Math.max(0, 1 - r)
            v = v * v * (3 - 2 * v)
            v *= Math.min(1, y / (h * 0.06)) // 貼天花板那一小段也淡入
            const k = (y * w + x) * 4
            d[k] = 255
            d[k + 1] = 208
            d[k + 2] = 150
            d[k + 3] = Math.round(v * 0.5 * 255)
          }
        g.putImageData(img, 0, 0)
      })
      this.pools = []
      this.poolTex = pool
      const occ = this.plan.flatMap((zn) => zn.items.map((it) => [it.z, it.side]))
      for (let z = 3.2; z > room.end + 2; z -= 3.2)
        for (const sd of [-1, 1]) {
          if (occ.some(([oz, os]) => os === sd && Math.abs(oz - z) < 2.4)) continue
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 3.9),
            new THREE.MeshBasicMaterial({
              map: pool,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              fog: true,
            }),
          )
          m.position.set(sd * (W / 2 - 0.004), H - 1.95, z)
          m.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2
          s.add(m)
          this.pools.push(m)
        }
      this.entrance()
    }

    // 入口：展廳大門。門上寫展名，往前走時兩扇門往內打開
    entrance() {
      const s = this.scene,
        DZ = (this.DZ = 4.0),
        OW = 2.6,
        OH = 3.3,
        T = 0.3
      const wallMat = new THREE.MeshStandardMaterial({ color: TH.wall, roughness: 0.9 })
      const mk = (w, h, x, y) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T), wallMat)
        m.position.set(x, y, DZ)
        m.castShadow = m.receiveShadow = true
        s.add(m)
      }
      const side = (W - OW) / 2
      mk(side, H, -(OW / 2 + side / 2), H / 2)
      mk(side, H, OW / 2 + side / 2, H / 2)
      mk(OW, H - OH, 0, OH + (H - OH) / 2)
      // 門框：鍍金飾條
      const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
      // 飾條往門洞內側多蓋 6mm：內側面不再跟牆的門洞面重疊在同一個平面（重疊會讓兩側在開門時閃爍）
      const IN = 0.006
      for (const [w, h, x, y] of [
        [OW + 0.24 - 2 * IN, 0.12, 0, OH + 0.06 - IN],
        [0.12, OH - IN, -OW / 2 - 0.06 + IN, (OH - IN) / 2],
        [0.12, OH - IN, OW / 2 + 0.06 - IN, (OH - IN) / 2],
      ]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.06), gold)
        m.position.set(x, y, DZ)
        s.add(m)
      }
      // 門上的展名（兩扇門共用一張圖，各取一半）
      const tex = canvasTex(2400, 3046, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, '#2A211A')
        gr.addColorStop(0.5, '#231C16')
        gr.addColorStop(1, '#1A1511')
        c.fillStyle = gr
        c.fillRect(0, 0, w, h)
        for (let k = 0; k < 160; k++) {
          c.strokeStyle = `rgba(${Math.random() < 0.5 ? '58,44,31' : '16,12,9'},${0.03 + Math.random() * 0.05})`
          c.lineWidth = 6 + Math.random() * 10
          const x = Math.random() * w
          c.beginPath()
          c.moveTo(x, 0)
          c.bezierCurveTo(
            x + (Math.random() - 0.5) * 24,
            h * 0.33,
            x + (Math.random() - 0.5) * 24,
            h * 0.66,
            x + (Math.random() - 0.5) * 16,
            h,
          )
          c.stroke()
        }
        c.strokeStyle = 'rgba(201,168,106,.6)'
        c.lineWidth = 4
        // 兩扇門合起來是一個完整的框：中間不畫直線，金線才不會從文字中間穿過去
        for (const k of [84, 108]) c.strokeRect(k, k, w - k * 2, h - k * 2)
        doorSeam(c, w, h)
        c.textAlign = 'center'
        // 字放在門縫兩側都看得清楚的大小；淡淡的陰影讓字從木紋上浮出來
        c.shadowColor = 'rgba(0,0,0,.55)'
        c.shadowBlur = 6
        c.shadowOffsetY = 3
        c.fillStyle = C.accentDark
        c.font = `500 52px ${MONO}`
        c.fillText('PORTFOLIO EXHIBITION · 2026', w / 2, 640)
        c.fillStyle = '#F1E7D0'
        c.font = `700 300px ${SERIF}`
        c.fillText('蔡 岳 樺', w / 2, 1040)
        c.fillStyle = C.accentDark
        c.font = `700 150px ${SERIF}`
        c.fillText('作 品 展', w / 2, 1270)
        c.shadowBlur = 0
        c.fillRect(w / 2 - 90, 1370, 180, 5)
        c.shadowBlur = 6
        // 副標放大：站在門外一眼就讀得到（原本 46～66px，在畫面上只剩幾個像素高）
        c.fillStyle = '#F1E7D0'
        c.font = `500 96px ${SANS}`
        c.fillText('把設計一路交付到 production', w / 2, 1570)
        c.fillStyle = '#C9BCA6'
        c.font = `500 62px ${MONO}`
        c.fillText('TIM TSAI — PRODUCT DESIGNER', w / 2, 1712)
        const nCase = this.plan.reduce((a, zn) => a + zn.items.length, 0)
        c.fillStyle = '#D9CDB6'
        c.font = `500 74px ${SANS}`
        c.fillText(`${'零一二三四五六七八九十'[nCase] || nCase}個案例　·　參與專案全紀錄`, w / 2, 1840)
        c.fillStyle = C.accentDark
        c.font = `700 80px ${SANS}`
        c.fillText(coarse ? '往上滑，推開大門 ↑' : '往下捲動，推開大門 ↓', w / 2, 2030)
      })
      const wood = new THREE.MeshStandardMaterial({ color: '#211A14', roughness: 0.55, metalness: 0.05 })
      this.doors = []
      for (const sd of [-1, 1]) {
        const t = tex.clone()
        t.needsUpdate = true
        t.repeat.set(0.5, 1)
        t.offset.set(sd < 0 ? 0 : 0.5, 0)
        const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.08 })
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(OW / 2 - 0.012, OH - 0.024, 0.08), [
          wood,
          wood,
          wood,
          wood,
          face,
          wood,
        ]) // 門軸那側跟飾條留縫（關門時不互相穿插）；兩扇門中間密合，不會透出一條光
        leaf.castShadow = leaf.receiveShadow = true
        const pivot = new THREE.Group()
        pivot.position.set((sd * OW) / 2, 0, DZ + 0.05)
        leaf.position.set(-sd * (0.012 + (OW / 2 - 0.012) / 2), OH / 2 - 0.005, 0)
        pivot.add(leaf)
        // 把手：直立的金屬握把
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 16), gold)
        bar.position.set(-sd * (OW / 2 - 0.16), 0.66, 0.09)
        pivot.add(bar)
        for (const y of [0.39, 0.93]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), gold)
          st.rotation.x = Math.PI / 2
          st.position.set(-sd * (OW / 2 - 0.16), y, 0.06)
          pivot.add(st)
        }
        s.add(pivot)
        this.doors.push({ pivot, sd })
      }
      // 門外的燈：照在門上
      for (const x of [-0.85, 0.85]) this.spot([x, H - 0.05, DZ + 2.4], [x * 0.6, 1.7, DZ + 0.1], 30, 0.5, x < 0)

      this.foyer(DZ + T / 2, OW)
    }

    // 大門兩側：像美術館入口一樣的展覽介紹牌與展區導覽牌（上方黃銅畫燈＋牆上光暈），門前一條金邊地毯
    foyer(FZ, OW) {
      const s = this.scene
      const cxOf = (pw) => OW / 2 + 0.3 + pw / 2 // 牌子靠近大門擺：一般筆電寬度的開場畫面裡兩塊牌子都完整入鏡
      // 牌子放大 1.4 倍（原本 1.0×1.42 公尺，站在門外字太小）；版面仍用 1000×1420 的座標畫，再等比放大到貼圖
      const PW = 1.4,
        PH = 1.988,
        PY = 1.6,
        K = 1000 // 牌子寬、高（公尺）、中心高度；貼圖每公尺 1000px
      const LW = 1000,
        LH = 1420
      const fit = (draw) => (c, w, h) => {
        c.save()
        c.scale(w / LW, h / LH)
        draw(c, LW, LH)
        c.restore()
      }
      const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
      const back = new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 })
      this.glows = this.glows || []
      const base = (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, '#2A241E')
        gr.addColorStop(1, '#1C1814')
        c.fillStyle = gr
        c.fillRect(0, 0, w, h)
        c.strokeStyle = 'rgba(201,168,106,.6)'
        c.lineWidth = 4
        c.strokeRect(34, 34, w - 68, h - 68)
        c.strokeStyle = 'rgba(201,168,106,.28)'
        c.lineWidth = 2
        c.strokeRect(50, 50, w - 100, h - 100)
        c.textAlign = 'center'
        c.textBaseline = 'alphabetic'
      }
      const head = (c, w, en, zh, y) => {
        c.fillStyle = C.accentDark
        c.font = `500 40px ${MONO}`
        c.fillText(en, w / 2, y)
        c.fillStyle = '#F1E7D0'
        c.font = `700 104px ${SERIF}`
        c.fillText(zh, w / 2, y + 128)
        c.fillStyle = C.accent
        c.fillRect(w / 2 - 60, y + 172, 120, 4)
      }
      // 左：展覽介紹（上方是品牌的鍬形蟲標誌）
      const total = this.plan.reduce((a, zn) => a + zn.items.length, 0)
      const drawAbout = (img) =>
        fit((c, w, h) => {
          base(c, w, h)
          if (img) {
            const iw = 92,
              ih = iw * (img.height / img.width || 1.9)
            c.drawImage(img, w / 2 - iw / 2, 104, iw, ih)
          }
          head(c, w, 'ABOUT THE EXHIBITION', '展覽介紹', 350)
          // 內文改成短句、加大字級：每行不超過 10 個字
          c.fillStyle = '#F1E7D0'
          c.font = `500 60px ${SANS}`
          ;[
            `${'零一二三四五六七八九十'[total] || total + ' '}件可操作的作品`,
            '從問題、研究、設計',
            '一路做到上線',
            '加上參與專案全紀錄',
          ].forEach((t, i) => c.fillText(t, w / 2, 668 + i * 92))
          c.fillStyle = 'rgba(201,168,106,.35)'
          c.fillRect(140, 1046, w - 280, 2)
          c.fillStyle = '#C9BCA6'
          c.font = `500 38px ${MONO}`
          c.fillText('CURATED & DESIGNED BY', w / 2, 1124)
          c.fillStyle = '#F1E7D0'
          c.font = `700 70px ${SERIF}`
          c.fillText('蔡 岳 樺', w / 2, 1214)
          c.fillStyle = '#C9BCA6'
          c.font = `500 36px ${MONO}`
          c.fillText('TIM TSAI — PRODUCT DESIGNER', w / 2, 1282)
        })
      const aboutTex = canvasTex(Math.round(PW * K), Math.round(PH * K), drawAbout(null))
      const img = new Image()
      img.onload = () => {
        const cv = aboutTex.image
        const g = cv.getContext('2d')
        g.clearRect(0, 0, cv.width, cv.height)
        drawAbout(img)(g, cv.width, cv.height)
        aboutTex.needsUpdate = true
        if (this.shadowDone) this.renderer.shadowMap.needsUpdate = true
      }
      img.src = 'brand/stag.svg?v=3'
      // 展區導覽只放作品的中文名（「築站 ZHUZHAN CMS」→「築站」），字放大後一行放得下
      const shortName = (t) => {
        t = String(t || '')
          .replace(/\s+/g, ' ')
          .replace(/ WordPress /, '')
          .trim()
        const m = t.match(/^(.*[\u3400-\u9FFF])/)
        return m && m[1].length >= 2 ? m[1].trim() : t
      }
      // 右：展區導覽（依實際展區自動列出）
      const guideTex = canvasTex(
        Math.round(PW * K),
        Math.round(PH * K),
        fit((c, w, h) => {
          base(c, w, h)
          head(c, w, 'FLOOR GUIDE', '展區導覽', 170)
          // 展區清單在標題下方垂直置中（拿掉原本頁尾那兩行小字，讓清單的字可以放大）
          const zs = this.plan.filter((zn) => zn.items.length).slice(0, 3)
          let ZH = 150,
            IH = 88,
            GAP = 84 // 行距拉開，字不擠
          // 第一行到最後一行的高度；作品變多時等比縮小行距，最後一行一定離下緣的金框有距離
          const span = () =>
            zs.reduce((a, zn) => a + ZH + Math.min(6, zn.items.length) * IH, 0) + GAP * (zs.length - 1) - IH
          const TOP = 468,
            BOTTOM = 1304,
            k = Math.min(1, (BOTTOM - TOP) / span())
          ZH *= k
          IH *= k
          GAP *= k
          let y = TOP + Math.max(0, (BOTTOM - TOP - span()) / 2)
          for (const zn of zs) {
            c.fillStyle = C.accent
            c.fillRect(110, y - 72, 92, 92)
            c.fillStyle = '#1C1814'
            c.font = `700 68px ${SERIF}`
            c.textAlign = 'center'
            c.fillText(zn.letter, 156, y - 2)
            c.textAlign = 'left'
            c.fillStyle = '#F1E7D0'
            c.font = `700 68px ${SERIF}`
            c.fillText(zn.label, 230, y - 6)
            c.fillStyle = '#C9BCA6'
            c.font = `500 34px ${MONO}`
            c.fillText(`${zn.en || ''} · ${zn.items.length}`, 232, y + 52)
            y += ZH
            c.fillStyle = '#F1E7D0'
            c.font = `500 52px ${SANS}`
            for (const it of zn.items.slice(0, 6)) {
              const t = shortName(it.title)
              c.fillText('・' + (t.length > 11 ? t.slice(0, 11) + '…' : t), 200, y)
              y += IH
            }
            y += GAP
          }
          c.textAlign = 'center'
        }),
      )
      for (const [sd, tex] of [
        [-1, aboutTex],
        [1, guideTex],
      ]) {
        const x = sd * cxOf(PW)
        // 牌面：微微自發光，燈亮起來時才看得清楚（跟著展廳的燈一起淡入）
        const face = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.55,
          metalness: 0.08,
          emissive: '#FFFFFF',
          emissiveMap: tex,
          emissiveIntensity: 0,
        })
        face.userData.full = TH.ui === 'light' ? 0.32 : 0.22
        this.glows.push(face)
        const panel = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.035), [back, back, back, back, face, back])
        panel.position.set(x, PY, FZ + 0.02)
        panel.castShadow = panel.receiveShadow = true
        s.add(panel)
        // 黃銅細框
        for (const [w, h, ox, oy] of [
          [PW + 0.04, 0.02, 0, PH / 2 + 0.01],
          [PW + 0.04, 0.02, 0, -PH / 2 - 0.01],
          [0.02, PH, -PW / 2 - 0.01, 0],
          [0.02, PH, PW / 2 + 0.01, 0],
        ]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.045), gold)
          b.position.set(x + ox, PY + oy, FZ + 0.022)
          s.add(b)
        }
        // 上方的黃銅畫燈：短臂＋燈罩，燈罩底下一條暖光
        const top = PY + PH / 2 + 0.17
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), gold)
        arm.rotation.x = Math.PI / 2
        arm.position.set(x, top, FZ + 0.08)
        s.add(arm)
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 20), gold)
        shade.rotation.z = Math.PI / 2
        shade.position.set(x, top - 0.01, FZ + 0.16)
        s.add(shade)
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(0.72, 0.012),
          new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE9C4').multiplyScalar(2.2), toneMapped: false }),
        )
        strip.rotation.x = Math.PI / 2
        strip.position.set(x, top - 0.039, FZ + 0.16)
        s.add(strip)
        // 牆上光暈：從畫燈往下灑
        if (this.poolTex) {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 3.4),
            new THREE.MeshBasicMaterial({
              map: this.poolTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              fog: true,
            }),
          )
          m.position.set(x, top - 1.6, FZ + 0.004)
          s.add(m)
          this.pools.push(m)
        }
      }
      // 門前地毯：深咖啡底、金色雙邊（延伸到門口）
      const rugTex = canvasTex(400, 1400, (c, w, h) => {
        c.fillStyle = '#2B201A'
        c.fillRect(0, 0, w, h)
        for (let k = 0; k < 2600; k++) {
          c.fillStyle = `rgba(${Math.random() < 0.5 ? '60,45,34' : '20,14,11'},.35)`
          c.fillRect(Math.random() * w, Math.random() * h, 2, 2)
        }
        c.strokeStyle = 'rgba(201,168,106,.75)'
        c.lineWidth = 8
        c.strokeRect(26, 26, w - 52, h - 52)
        c.strokeStyle = 'rgba(201,168,106,.45)'
        c.lineWidth = 3
        c.strokeRect(48, 48, w - 96, h - 96)
      })
      const RL = 3.2
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.012, RL),
        [0, 0, 1, 0, 0, 0].map((k) =>
          k
            ? new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
            : new THREE.MeshStandardMaterial({ color: '#2B201A', roughness: 0.95 }),
        ),
      )
      rugTex.rotation = 0
      rug.position.set(0, 0.006, FZ + 0.1 + RL / 2)
      rug.receiveShadow = true
      s.add(rug)
    }

    // 聚光燈＋燈具＋可見光束（漸層）
    spot(from, to, intensity, angle, shadow, beam = true) {
      const s = this.scene
      const L = new THREE.SpotLight('#FFE2B5', 0, 0, angle, 0.72, 2)
      L.position.set(...from)
      L.target.position.set(...to)
      s.add(L)
      s.add(L.target)
      L.userData.full = intensity * TH.spot
      if (shadow && !LOW) {
        L.castShadow = true
        L.shadow.mapSize.set(1024, 1024)
        L.shadow.bias = -0.0004
        L.shadow.normalBias = 0.025
        L.shadow.radius = 4
        L.shadow.camera.near = 0.3
        L.shadow.camera.far = 12
      }
      ;(this.spots || (this.spots = [])).push(L)
      // 燈具
      const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize()
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 0.2, 20),
        new THREE.MeshStandardMaterial({ color: '#0D0C0B', roughness: 0.4, metalness: 0.8 }),
      )
      body.position.set(...from)
      body.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)
      s.add(body)
      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.05, 20),
        new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE9C4').multiplyScalar(3), toneMapped: false }),
      )
      lens.position.copy(body.position).addScaledVector(dir, 0.101)
      lens.lookAt(lens.position.clone().add(dir))
      s.add(lens)
      ;(this.lenses || (this.lenses = [])).push(lens)
      if (!beam) return L
      // 可見光束：圓錐，越往下越淡、邊緣也淡（假體積光）
      const len = new THREE.Vector3(...to).distanceTo(new THREE.Vector3(...from)) * 0.92
      const rad = Math.tan(angle) * len * 0.82
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, rad, len, 40, 1, true),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color('#FFDDA6') } },
          vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ vY = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: `uniform float uOp; uniform vec3 uCol; varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fall = pow(vY, 1.8); gl_FragColor = vec4(uCol, uOp * edge * fall * 0.075); }`,
        }),
      )
      cone.position.copy(new THREE.Vector3(...from)).addScaledVector(dir, len / 2 + 0.1)
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)
      s.add(cone)
      L.userData.cone = cone
      return L
    }
  }
