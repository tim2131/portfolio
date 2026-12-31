// 展區之間的門和名牌
import * as THREE from 'three'
import { C, H, MONO, SANS, SERIF, TH, W, coarse } from '../theme.js'
import { canvasTex, doorSeam, signFace } from '../tools.js'

export const Gates = (Base) =>
  class extends Base {
    // 展廳之間的隔間：兩側各一段牆、上方門楣，中間留一個大開口；門楣上掛這個展廳的名牌（跟第一展區的吊牌同款）
    hallGate(zone) {
      const s = this.scene,
        GZ = zone.signZ + 0.6,
        T = 0.28,
        OPEN = 4.6,
        OHG = 2.95
      const sw = (W - OPEN) / 2
      const wallMat = new THREE.MeshStandardMaterial({ color: TH.wall, roughness: 0.9 })
      for (const sd of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(sw, H, T), wallMat)
        m.position.set(sd * (OPEN / 2 + sw / 2), H / 2, GZ)
        m.castShadow = m.receiveShadow = true
        s.add(m)
        for (let x = OPEN / 2 + 0.2; x < W / 2; x += 0.4)
          (this.colliders || (this.colliders = [])).push({ x: sd * x, z: GZ, r: 0.28 })
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(OPEN, H - OHG, T), wallMat)
      lintel.position.set(0, OHG + (H - OHG) / 2, GZ)
      s.add(lintel)
      // 開口的鍍金飾條
      const gold = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.3, metalness: 0.9 })
      // 飾條往開口內側多蓋 6mm，內側面不跟牆面重疊在同一個平面（重疊會閃出條紋）
      const IN = 0.006
      for (const [w, h, x, y] of [
        [OPEN + 0.2 - 2 * IN, 0.1, 0, OHG + 0.05 - IN],
        [0.1, OHG - IN, -OPEN / 2 - 0.05 + IN, (OHG - IN) / 2],
        [0.1, OHG - IN, OPEN / 2 + 0.05 - IN, (OHG - IN) / 2],
      ]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, T + 0.05), gold)
        b.position.set(x, y, GZ)
        s.add(b)
      }
      // 門楣上的展廳名牌（朝向走過來的觀眾）
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.76, 0.05),
        [0, 0, 0, 0, 0, 0].map((_, k) =>
          k === 4 ? signFace(this.signTex(zone)) : new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 }),
        ),
      )
      panel.position.set(0, OHG + (H - OHG) / 2 + 0.02, GZ + T / 2 + 0.03)
      s.add(panel)
      this.spot([0, H - 0.05, GZ + 2.4], [0, OHG + 0.65, GZ], 12, 0.4, false, false)
      this.gateDoors(zone, GZ, OPEN, OHG, gold)
    }

    // 展廳門：跟大門同款的兩扇木門，門上寫這個展廳的名稱與展品；走近時往展廳裡打開
    gateDoors(zone, GZ, OPEN, OHG, gold) {
      const s = this.scene
      const names = zone.items
        .map((it) => (it.title || '').replace(/\s*[（(].*$/, '').replace(/\s+[A-Z0-9][A-Z0-9 .-]*$/, ''))
        .filter(Boolean)
      const tex = canvasTex(2400, Math.round((2400 * OHG) / OPEN), (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, '#2A211A')
        gr.addColorStop(0.5, '#231C16')
        gr.addColorStop(1, '#1A1511')
        c.fillStyle = gr
        c.fillRect(0, 0, w, h)
        for (let k = 0; k < 140; k++) {
          c.strokeStyle = `rgba(${Math.random() < 0.5 ? '58,44,31' : '16,12,9'},${0.03 + Math.random() * 0.05})`
          c.lineWidth = 5 + Math.random() * 9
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
        for (const k of [60, 80]) c.strokeRect(k, k, w - k * 2, h - k * 2) // 跟大門一樣：兩扇門合成一個框
        doorSeam(c, w, h)
        c.textAlign = 'center'
        c.shadowColor = 'rgba(0,0,0,.55)'
        c.shadowBlur = 6
        c.shadowOffsetY = 3
        c.fillStyle = C.accentDark
        c.font = `500 46px ${MONO}`
        c.fillText(`HALL ${zone.letter}　·　${zone.en || ''}`, w / 2, 270)
        c.fillStyle = '#F1E7D0'
        c.font = `700 200px ${SERIF}`
        c.fillText(zone.label, w / 2, 516)
        c.shadowBlur = 0
        c.fillStyle = C.accentDark
        c.fillRect(w / 2 - 80, 590, 160, 5)
        c.shadowBlur = 6
        c.fillStyle = '#D9CDB6'
        {
          // 走到門前時鏡頭只看得到門板中間約六成：超過就拆兩行（四件作品以上）
          const maxW = w * 0.56,
            line = names.join('　·　')
          let fs = 72
          c.font = `500 ${fs}px ${SANS}`
          while (fs > 56 && c.measureText(line).width > maxW) {
            fs -= 2
            c.font = `500 ${fs}px ${SANS}`
          }
          if (c.measureText(line).width <= maxW) c.fillText(line, w / 2, 716)
          else {
            fs = 64
            c.font = `500 ${fs}px ${SANS}`
            // 兩行寬度最接近的拆法
            let best = 1,
              bw = Infinity
            for (let k = 1; k < names.length; k++) {
              const m = Math.max(
                c.measureText(names.slice(0, k).join('　·　')).width,
                c.measureText(names.slice(k).join('　·　')).width,
              )
              if (m < bw) {
                bw = m
                best = k
              }
            }
            c.fillText(names.slice(0, best).join('　·　'), w / 2, 690)
            c.fillText(names.slice(best).join('　·　'), w / 2, 772)
          }
        }
        c.fillStyle = C.accentDark
        c.font = `700 70px ${SANS}`
        c.fillText(coarse ? '繼續往上滑，推開展廳 ↑' : '繼續往下捲動，推開展廳 ↓', w / 2, 896)
      })
      const wood = new THREE.MeshStandardMaterial({ color: '#211A14', roughness: 0.55, metalness: 0.05 })
      const LW = OPEN / 2 - 0.012,
        LH = OHG - 0.024
      for (const sd of [-1, 1]) {
        const t = tex.clone()
        t.needsUpdate = true
        t.repeat.set(0.5, 1)
        t.offset.set(sd < 0 ? 0 : 0.5, 0)
        const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.08 })
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, 0.08), [wood, wood, wood, wood, face, wood])
        leaf.castShadow = leaf.receiveShadow = true
        const pivot = new THREE.Group()
        pivot.position.set((sd * OPEN) / 2, 0, GZ)
        leaf.position.set(-sd * (0.012 + LW / 2), LH / 2 + 0.006, 0)
        pivot.add(leaf)
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 16), gold)
        bar.position.set(-sd * (OPEN / 2 - 0.2), 0.76, 0.09)
        pivot.add(bar)
        for (const y of [0.49, 1.03]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), gold)
          st.rotation.x = Math.PI / 2
          st.position.set(-sd * (OPEN / 2 - 0.2), y, 0.06)
          pivot.add(st)
        }
        s.add(pivot)
        this.doors.push({ pivot, sd, gz: GZ })
        // 自由走動時門開著靠在兩側：門板位置當作障礙
        for (let dz = 0.35; dz < LW; dz += 0.45)
          (this.colliders || (this.colliders = [])).push({ x: sd * (OPEN / 2 + 0.05), z: GZ - dz, r: 0.22 })
      }
    }

    // 展區吊牌：從天花板垂下，寫著展區代號、名稱與件數
    signTex(zone) {
      return canvasTex(1600, 380, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, w, 0)
        gr.addColorStop(0, '#1E1A16')
        gr.addColorStop(1, '#2A241E')
        c.fillStyle = gr
        c.fillRect(0, 0, w, h)
        c.strokeStyle = 'rgba(201,168,106,.55)'
        c.lineWidth = 4
        c.strokeRect(18, 18, w - 36, h - 36)
        // 代號、直線、名稱當成一組，整組置中（原本靠左，右半邊會空一大塊）
        const F1 = `700 196px ${SERIF}`,
          F2 = `700 116px ${SERIF}`,
          F3 = `500 50px ${MONO}`,
          sub = `${zone.en || ''} · ${zone.items.length} 件`
        c.textBaseline = 'middle'
        c.font = F1
        const w1 = c.measureText(zone.letter).width
        c.font = F2
        const w2 = c.measureText(zone.label).width
        c.font = F3
        const w3 = c.measureText(sub).width
        const x0 = Math.max(70, (w - (w1 + 128 + Math.max(w2, w3))) / 2)
        c.fillStyle = C.accentDark
        c.font = F1
        c.fillText(zone.letter, x0, h / 2 + 8)
        c.fillStyle = 'rgba(201,168,106,.5)'
        c.fillRect(x0 + w1 + 62, 80, 3, h - 160)
        c.fillStyle = '#F1E7D0'
        c.font = F2
        c.fillText(zone.label, x0 + w1 + 124, h / 2 - 40)
        c.fillStyle = '#CFC3AD'
        c.font = F3
        c.fillText(sub, x0 + w1 + 128, h / 2 + 78)
      })
    }

    zoneSign(zone) {
      const tex = this.signTex(zone)
      const sy = 3.32,
        WL = H - (sy + 0.38)
      const g = new THREE.Group()
      g.position.set(0, sy, zone.signZ)
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.76, 0.05),
        [0, 0, 0, 0, 0, 0].map((_, k) =>
          k === 4 ? signFace(tex) : new THREE.MeshStandardMaterial({ color: '#15120F', roughness: 0.6 }),
        ),
      )
      g.add(panel)
      const wireM = new THREE.MeshBasicMaterial({ color: '#2A2520' })
      for (const x of [-1.4, 1.4]) {
        const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, WL, 6), wireM)
        wr.position.set(x, 0.38 + WL / 2, 0)
        g.add(wr)
      }
      this.scene.add(g)
      this.spot([0, H - 0.05, zone.signZ + 1.6], [0, sy, zone.signZ], 12, 0.4, false, false)
    }
  }
