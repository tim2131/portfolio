// 展品：畫作、展台上的裝置、說明牌、底牆的實績牌
import * as THREE from 'three'
import { C, EYE, H, MONO, SANS, SERIF, W, room } from '../theme.js'
import { canvasTex, grainTile, wrapText } from '../tools.js'

export const Exhibits = (Base) =>
  class extends Base {
    // ── 展品 ──────────────────────────────────────────
    // 依首頁的分組排出展區：每區開頭吊一塊區牌，作品左右交錯掛
    layout() {
      let z = 0.4,
        side = -1,
        n = 0
      this.plan = []
      for (const zn of this.data.zones) {
        if (!zn.items.length) continue
        const zone = { ...zn, items: [] }
        if (this.plan.length) z -= 0.8
        zone.signZ = z - 0.8
        z = zone.signZ - 4.0
        for (const it of zn.items) {
          zone.items.push({ ...it, zone, z, side, n: ++n })
          z -= 6.4
          side = -side
        }
        this.plan.push(zone)
      }
      room.end = Math.min(-16, z - 1.2)
    }

    exhibits() {
      const s = this.scene
      this.hits = []
      this.screens = []
      const total = this.plan.reduce((a, zn) => a + zn.items.length, 0)
      this.stations = [
        { kind: 'title', kicker: '大門', title: '蔡岳樺 作品展', blurb: `${total} 件作品，加上參與過的專案全紀錄。` },
      ]
      for (const zone of this.plan) {
        // 第一個展區用天花板吊牌；之後的展區是另一個展廳：隔間門楣上直接掛展廳名牌
        if (zone !== this.plan[0]) this.hallGate(zone)
        else this.zoneSign(zone)
        for (const it of zone.items) {
          const x = it.side * (W / 2),
            sd = it.side
          const rotY = sd < 0 ? Math.PI / 2 : -Math.PI / 2
          // 展台放在觀眾右手邊、說明卡在左手邊（左下角是畫面上的說明框，不能擋到展台）
          const leftDz = sd < 0 ? -1 : 1
          const half = this.paintSize(it)[0] / 2 + 0.145
          const artCenter = new THREE.Vector3(x, 1.75, it.z)
          const hitGroup = this.painting(it, x, rotY)
          this.device(it, new THREE.Vector3(x - sd * 0.62, 0, it.z + leftDz * (half + 0.48)), sd)
          const lab = this.labelCard(it, it.n - 1)
          const lz = it.z - leftDz * (half + 0.36)
          lab.position.set(x - sd * 0.012, 1.42, lz)
          lab.rotation.y = rotY
          s.add(lab)
          this.spot([x - sd * 1.7, H - 0.05, it.z + 0.25], [x, 1.72, it.z], 34, 0.44, true)
          this.spot(
            [x - sd * 1.9, H - 0.05, it.z + leftDz * (half + 0.48)],
            [x - sd * 0.62, 1.05, it.z + leftDz * (half + 0.48)],
            14,
            0.3,
            false,
            false,
          )
          const si = this.stations.length
          if (it.to) this.hits.push({ group: hitGroup, to: it.to, i: si })
          const look = new THREE.Vector3(x, 1.52, it.z + leftDz * 0.1)
          const pos = new THREE.Vector3(x - sd * 3.95, EYE, it.z + leftDz * 0.1)
          this.stations.push({
            kind: 'case',
            ...it,
            kicker: `${zone.letter}　${zone.label}　·　${(it.kicker || '').trim()}`,
            pos,
            look,
            art: artCenter,
            artSrc: it.art,
            side: sd,
          })
        }
      }
      this.recordPiece()
    }

    // 畫作尺寸：有指定實際畫面（art）用 16:10 橫式，否則用直式封面
    paintSize(it) {
      return it.art ? [1.76, 1.1] : [1.2, 1.5]
    }

    painting(it, x, rotY) {
      const [aw, ah] = this.paintSize(it)
      const g = new THREE.Group()
      g.position.set(x - it.side * 0.001, it.art ? 1.72 : 1.75, it.z)
      g.rotation.y = rotY
      const steps = [
        { w: 0.05, d: 0.11, c: '#5E4A2A', r: 0.4 },
        { w: 0.065, d: 0.085, c: C.accent, r: 0.26 },
        { w: 0.03, d: 0.055, c: '#8A6B3A', r: 0.34 },
      ]
      let off = steps.reduce((a, b) => a + b.w, 0)
      for (const st of steps) {
        const m = new THREE.MeshStandardMaterial({ color: st.c, roughness: st.r, metalness: 0.92 })
        const ow = aw + off * 2,
          oh = ah + off * 2
        for (const [w, h, px, py] of [
          [ow, st.w, 0, (oh - st.w) / 2],
          [ow, st.w, 0, -(oh - st.w) / 2],
          [st.w, oh - st.w * 2, -(ow - st.w) / 2, 0],
          [st.w, oh - st.w * 2, (ow - st.w) / 2, 0],
        ]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, st.d), m)
          b.position.set(px, py, st.d / 2)
          b.castShadow = true
          b.receiveShadow = true
          g.add(b)
        }
        off -= st.w
      }
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(aw, ah),
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          roughness: 0.62,
          metalness: 0,
          bumpMap: this.weaveTex(),
          bumpScale: 0.22,
          clearcoat: 0.28,
          clearcoatRoughness: 0.45,
        }),
      )
      art.position.z = 0.03
      art.receiveShadow = true
      g.add(art)
      if (it.art || it.cover)
        this.paintify(it.art || it.cover, aw / ah).then((t) => {
          if (t) {
            art.material.map = t
            art.material.needsUpdate = true
            this.dirty = true
          }
        })
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(aw, ah, 0.02),
        new THREE.MeshStandardMaterial({ color: '#D8CFBE', roughness: 0.9 }),
      )
      edge.position.z = 0.019
      g.add(edge)
      this.scene.add(g)
      return g
    }

    // 展台上的裝置：網站＝螢幕、App＝玻璃展示櫃裡的手機、PWA＝手機＋筆電；螢幕輪播作品畫面
    device(it, base, sd) {
      const s = this.scene
      const plinthM = new THREE.MeshStandardMaterial({ color: '#E8E2D6', roughness: 0.82 })
      ;(this.colliders || (this.colliders = [])).push({ x: base.x, z: base.z, r: 0.62 })
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.0, 0.62), plinthM)
      plinth.position.set(base.x, 0.5, base.z)
      plinth.castShadow = plinth.receiveShadow = true
      s.add(plinth)
      const g = new THREE.Group()
      g.position.set(base.x, 1.0, base.z)
      // 朝向站點的觀眾
      const viewer = new THREE.Vector3(it.side * (W / 2) - sd * 4.6, 1.0, it.z)
      g.lookAt(viewer)
      s.add(g)
      const dark = new THREE.MeshStandardMaterial({ color: '#141312', roughness: 0.35, metalness: 0.6 })
      const mkScreen = (w, h, portrait) => {
        const cw = portrait ? 540 : 1280,
          ch = Math.round((cw * h) / w)
        const scr = this.slideshow(it.screens, cw, ch)
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) }),
        )
        this.screens.push({ ...scr, pos: new THREE.Vector3(base.x, 1.3, base.z) })
        return m
      }
      if (it.device === 'web') {
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12), dark)
        neck.position.y = 0.14
        g.add(neck)
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.16), dark)
        foot.position.y = 0.006
        g.add(foot)
        const bez = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.025), dark)
        bez.position.set(0, 0.5, 0)
        bez.castShadow = true
        g.add(bez)
        const scr = mkScreen(0.67, 0.419, false)
        scr.position.set(0, 0.5, 0.0131)
        g.add(scr)
      } else {
        // 玻璃展示櫃
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.5, 0.56),
          new THREE.MeshPhysicalMaterial({
            color: '#ffffff',
            roughness: 0.04,
            transmission: 0,
            transparent: true,
            opacity: 0.12,
            clearcoat: 1,
            depthWrite: false,
          }),
        )
        glass.position.y = 0.25
        g.add(glass)
        const edgeM = new THREE.MeshStandardMaterial({ color: '#B9A27A', roughness: 0.3, metalness: 0.9 })
        for (const [px, pz] of [
          [-0.28, -0.28],
          [0.28, -0.28],
          [-0.28, 0.28],
          [0.28, 0.28],
        ]) {
          const e = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.008), edgeM)
          e.position.set(px, 0.25, pz)
          g.add(e)
        }
        const phone = new THREE.Group()
        phone.position.set(it.device === 'pwa' ? 0.12 : 0, 0.06, 0)
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.35, 0.014), dark)
        body.position.y = 0.175
        body.castShadow = true
        phone.add(body)
        const scr = mkScreen(0.156, 0.336, true)
        scr.position.set(0, 0.175, 0.0075)
        phone.add(scr)
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), edgeM)
        stand.position.set(0, -0.03, -0.02)
        phone.add(stand)
        phone.rotation.x = -0.12
        g.add(phone)
        if (it.device === 'pwa') {
          const lap = new THREE.Group()
          lap.position.set(-0.1, 0.0, 0.02)
          const kb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.2), dark)
          kb.position.y = 0.005
          lap.add(kb)
          const lid = new THREE.Group()
          lid.position.set(0, 0.01, -0.1)
          lid.rotation.x = -0.25
          const lb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.008), dark)
          lb.position.y = 0.1
          lid.add(lb)
          const ls = mkScreen(0.28, 0.175, false)
          ls.position.set(0, 0.1, 0.0045)
          lid.add(ls)
          lap.add(lid)
          g.add(lap)
        }
      }
    }

    slideshow(list, w, h) {
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      const c = cv.getContext('2d')
      c.fillStyle = '#F4F0E8'
      c.fillRect(0, 0, w, h)
      const tex = new THREE.CanvasTexture(cv)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      const imgs = []
      // 先只載第一張；其餘等觀眾走近這台螢幕才載（原本一進站就同時下載 30 張截圖）
      const load = (k) => {
        const src = (list || [])[k]
        if (!src || imgs[k] !== undefined) return
        imgs[k] = null
        const im = new Image()
        im.decoding = 'async'
        im.onload = () => {
          imgs[k] = im
          if (k === 0) {
            draw(im, 1)
            tex.needsUpdate = true
            this.dirty = true
          }
        }
        im.src = src
      }
      load(0)
      const loadRest = () => {
        for (let k = 1; k < (list || []).length; k++) load(k)
      }
      function draw(im, a) {
        // 依寬度鋪滿、從上緣開始（網頁截圖看的是首屏）
        const sc = w / im.naturalWidth,
          dh = im.naturalHeight * sc
        c.globalAlpha = a
        c.drawImage(im, 0, 0, w, Math.max(dh, h) === dh ? dh : h)
        c.globalAlpha = 1
      }
      const st = { tex, idx: 0, t0: 0, fading: false, imgs, draw, n: (list || []).length, loadRest, rest: false }
      return st
    }

    updateScreens(now) {
      for (const sc of this.screens) {
        if (sc.n < 2 || !sc.imgs[0]) continue
        const dist = sc.pos.distanceTo(this.cam.position)
        if (!sc.rest && dist < 14) {
          sc.rest = true
          sc.loadRest()
        } // 快走到了才載其餘截圖
        if (dist > 9) continue // 走遠了就不換頁，省效能
        if (!sc.t0) sc.t0 = now
        const el = (now - sc.t0) / 1000
        if (el > 3.4) {
          const nx = (sc.idx + 1) % sc.n,
            im = sc.imgs[nx]
          if (!im) {
            sc.t0 = now
            sc.idx = nx
            continue
          }
          const k = Math.min(1, (el - 3.4) / 0.6)
          sc.draw(im, k < 1 ? 0.18 : 1)
          sc.tex.needsUpdate = true
          this.dirty = true
          if (k >= 1) {
            sc.idx = nx
            sc.t0 = now
          }
        }
      }
    }

    weaveTex() {
      if (this._weave) return this._weave
      const t = canvasTex(
        128,
        128,
        (g, w, h) => {
          g.fillStyle = '#808080'
          g.fillRect(0, 0, w, h)
          const n = 16,
            sz = w / n
          for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++) {
              const over = (x + y) % 2 === 0
              const gr = over
                ? g.createLinearGradient(x * sz, 0, x * sz + sz, 0)
                : g.createLinearGradient(0, y * sz, 0, y * sz + sz)
              gr.addColorStop(0, '#5a5a5a')
              gr.addColorStop(0.5, over ? '#c8c8c8' : '#b0b0b0')
              gr.addColorStop(1, '#5a5a5a')
              g.fillStyle = gr
              g.fillRect(x * sz, y * sz, sz, sz)
            }
        },
        false,
      )
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.repeat.set(9, 11.25)
      return (this._weave = t)
    }

    paintify(src, ratio = 0.8) {
      return new Promise((res) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => {
          const w = ratio >= 1 ? 1760 : 1216,
            h = Math.round(w / ratio)
          const t = canvasTex(w, h, (c) => {
            {
              const ir = img.naturalWidth / img.naturalHeight
              let sw = img.naturalWidth,
                sh = img.naturalHeight,
                sx = 0,
                sy = 0
              if (ir > ratio) {
                sw = sh * ratio
                sx = (img.naturalWidth - sw) / 2
              } else {
                sh = sw / ratio
              }
              c.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
            }
            // 暖色調、像油彩的厚度：輕微的暖色疊加
            c.globalCompositeOperation = 'multiply'
            c.fillStyle = 'rgba(248,238,220,0.35)'
            c.fillRect(0, 0, w, h)
            c.globalCompositeOperation = 'source-over'
            // 細顆粒：用一張小的雜訊圖鋪滿（原本逐像素加亂數，每幅畫要卡主執行緒 0.1～0.3 秒）
            c.fillStyle = c.createPattern(grainTile(), 'repeat')
            c.fillRect(0, 0, w, h)
            // 邊緣微暗（像畫作在畫框裡的陰影與歲月）
            const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.38, w / 2, h / 2, Math.max(w, h) * 0.72)
            vg.addColorStop(0, 'rgba(40,28,16,0)')
            vg.addColorStop(1, 'rgba(40,28,16,0.26)')
            c.fillStyle = vg
            c.fillRect(0, 0, w, h)
            // 畫框內緣投下的細陰影
            const sh = 26
            for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
              [0, 0, 0, sh, 0, 0, w, sh],
              [0, 0, sh, 0, 0, 0, sh, h],
            ]) {
              const lg = c.createLinearGradient(x0, y0, x1, y1)
              lg.addColorStop(0, 'rgba(20,14,8,.45)')
              lg.addColorStop(1, 'rgba(20,14,8,0)')
              c.fillStyle = lg
              c.fillRect(rx, ry, rw, rh)
            }
          })
          res(t)
        }
        img.onerror = () => res(null)
        img.src = src
      })
    }

    labelCard(it, i) {
      const tex = canvasTex(720, 900, (c, w, h) => {
        c.fillStyle = '#EEE7D7'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#7A6A4E'
        c.font = `500 30px ${MONO}`
        c.fillText(`NO. ${String(i + 1).padStart(2, '0')}`, 60, 92)
        c.fillStyle = '#8C7650'
        c.font = `500 30px ${SANS}`
        c.fillText(it.kicker.trim(), 60, 150)
        c.fillStyle = '#1C1814'
        c.font = `700 64px ${SERIF}`
        const n = wrapText(c, it.title.trim(), 60, 250, 600, 80, 2)
        c.fillStyle = '#C9A86A'
        c.fillRect(60, 250 + (n - 1) * 80 + 44, 70, 4)
        c.fillStyle = '#3E372F'
        c.font = `400 33px ${SANS}`
        wrapText(c, it.blurb.trim(), 60, 250 + (n - 1) * 80 + 120, 600, 52, 7)
        c.fillStyle = '#8C7650'
        c.font = `500 30px ${SANS}`
        c.fillText('點畫作進入這件作品 →', 60, h - 70)
      })
      const g = new THREE.Group()
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.5, 0.012),
        [0, 0, 0, 0, 0, 0].map((_, k) =>
          k === 4
            ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })
            : new THREE.MeshStandardMaterial({ color: '#D9D1BF', roughness: 0.9 }),
        ),
      )
      card.position.z = 0.006
      card.castShadow = true
      card.receiveShadow = true
      g.add(card)
      return g
    }

    recordPiece() {
      const s = this.scene,
        st = this.data.record.stats
      const tex = canvasTex(2400, 1440, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, w, h)
        gr.addColorStop(0, '#1F1B17')
        gr.addColorStop(1, '#14110E')
        c.fillStyle = gr
        c.fillRect(0, 0, w, h)
        c.strokeStyle = 'rgba(201,168,106,.35)'
        c.lineWidth = 3
        c.strokeRect(60, 60, w - 120, h - 120)
        c.fillStyle = C.accent
        c.font = `500 44px ${MONO}`
        c.fillText('RECORD · 參與專案全紀錄', 150, 210)
        const [schools, systems, outside, since] = st
        c.fillStyle = '#E2C790'
        c.font = `700 520px ${SERIF}`
        c.fillText(systems.value, 140, 760)
        c.fillStyle = '#E9DEC5'
        c.font = `700 92px ${SERIF}`
        c.fillText(systems.label, 160, 900)
        ;[schools, outside, since].forEach((r, k) => {
          const x = 150 + k * 700
          c.fillStyle = 'rgba(201,168,106,.5)'
          c.fillRect(x, 1040, 560, 2)
          c.fillStyle = '#E2C790'
          c.font = `700 120px ${SERIF}`
          c.fillText(r.value, x, 1190)
          c.fillStyle = '#B4ACA0'
          c.font = `500 46px ${SANS}`
          c.fillText(r.label, x, 1270)
        })
      })
      const g = new THREE.Group()
      g.position.set(0, 1.9, room.end + 0.002)
      const pw = 3.6,
        ph = 2.16
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(pw, ph, 0.06),
        [0, 0, 0, 0, 0, 0].map((_, k) =>
          k === 4
            ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.15 })
            : new THREE.MeshStandardMaterial({ color: '#0F0D0B', roughness: 0.6 }),
        ),
      )
      panel.position.z = 0.03
      panel.castShadow = true
      panel.receiveShadow = true
      g.add(panel)
      s.add(g)
      for (const x of [-1.1, 1.1]) this.spot([x, H - 0.05, room.end + 2.2], [x * 0.7, 1.9, room.end], 40, 0.42, x < 0)
      this.hits.push({ mesh: panel, group: g, to: '#record', i: this.stations.length })
      this.stations.push({
        kind: 'record',
        kicker: '實績',
        title: '參與專案全紀錄',
        blurb: this.data.record.line,
        to: '#record',
        pos: new THREE.Vector3(0, EYE, room.end + 4.6),
        look: new THREE.Vector3(0, 1.8, room.end),
        art: new THREE.Vector3(0, 1.9, room.end),
      })
    }
  }
