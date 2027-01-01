// 導覽路線：每一站站在哪、看哪裡，捲動到哪就走到哪
import * as THREE from 'three'
import { EYE, W, room } from '../theme.js'
import { clamp, smoother } from '../tools.js'
import { FR } from '../transfer.js'

export const Route = (Base) =>
  class extends Base {
    /** 直式螢幕視角放寬：半個畫面高 ÷ 距離 */
    tanOf(asp) {
      return Math.tan((this.fovOf(asp) * Math.PI) / 360)
    }

    fovOf(asp) {
      return asp < 0.8 ? 64 : asp < 1.2 ? 58 : 52
    }

    // ── 導覽路線 ───────────────────────────────────────
    path() {
      const st = this.stations
      const V = (x, y, z) => new THREE.Vector3(x, y, z)
      st[0].pos = V(0, EYE, 8.3)
      st[0].look = V(0, 1.72, 4)
      // 直式螢幕：站遠一點，讓畫作、展台、說明卡都進得了畫面
      const asp = this.view.clientWidth / Math.max(1, this.view.clientHeight)
      this.portrait = asp < 0.8
      // 入口：螢幕比較方的時候往後站一點，兩塊牌子完整入鏡，也不會跟右側導覽的小點疊在一起
      if (asp >= 1.2) st[0].pos.z = clamp(4.15 + 3.66 / (asp * Math.tan((26 * Math.PI) / 180)), 8.3, 8.92)
      const D = asp < 0.8 ? 6.3 : asp < 1.2 ? 4.9 : 4.1
      st.forEach((c) => {
        if (c.kind === 'case') {
          const v = this.caseView(c, D, asp),
            dz = c.side < 0 ? -1 : 1,
            y0 = asp < 0.8 ? 1.4 : 1.5
          const move = dz * this.hangLabel(c.n, v.d, v.y)
          c.pos = V(c.art.x - c.side * v.d, EYE - (y0 - v.y), c.art.z + move)
          c.look = V(c.art.x, v.y, c.art.z + move)
        }
      })
      this.renderer.shadowMap.needsUpdate = true // 名牌換了大小，影子重算一次
      const rec = st.find((x) => x.kind === 'record')
      if (rec) {
        const v = this.recordView(asp)
        rec.pos = V(v.x, v.y, room.end + v.d)
        rec.look = V(v.x, v.y, room.end)
      }
      // 關鍵影格：站點（停留）與過場點
      const K = [
        { p: st[0].pos, l: st[0].look, s: 0 },
        { p: V(0, EYE, 5.4), l: V(0, 1.75, 0) },
      ]
      let prev = null
      for (const zone of this.plan) {
        // 走到區牌前抬頭看一眼，再轉向第一件作品
        if (zone === this.plan[0]) K.push({ p: V(0.1, EYE, zone.signZ + 3.4), l: V(0, 2.75, zone.signZ) })
        else {
          // 展廳門前停一下：鏡頭退到整扇門（門楣名牌到門上最後一行字）都看得到的距離，先讀完再往前走、門才開
          const g = this.gateView(zone, asp)
          K.push({ p: g.p, l: g.l, gate: zone })
          K.push({ p: V(0, EYE, zone.signZ + 0.6 + 1.5), l: V(0, 1.75, zone.signZ - 3) }) // 走進門洞，視線放平
        }
        zone.items.forEach((it, k) => {
          const c = st.find((x) => x.kind === 'case' && x.n === it.n)
          if (k > 0) K.push({ p: V(0, EYE, (prev.art.z + c.art.z) / 2), l: V(c.side * 1.2, 1.7, c.art.z - 2) })
          K.push({ p: c.pos, l: c.look, s: st.indexOf(c) })
          prev = c
        })
      }
      if (rec) {
        K.push({ p: V(0, EYE, Math.max(rec.pos.z, room.end + 4.6) + 3.2), l: V(0, 1.8, room.end) })
        K.push({ p: rec.pos, l: rec.look, s: st.indexOf(rec) })
      }
      this.K = K
      this.curveP = new THREE.CatmullRomCurve3(
        K.map((k) => k.p),
        false,
        'catmullrom',
        0.35,
      )
      this.curveL = new THREE.CatmullRomCurve3(
        K.map((k) => k.l),
        false,
        'catmullrom',
        0.35,
      )
      // 捲動權重：移動段 1，站點停留 0.9（停在畫作前讀說明）
      const segs = []
      let tot = 0
      K.forEach((k, i) => {
        if (k.s !== undefined || k.gate) {
          segs.push({ hold: i, w: i === 0 ? 0.55 : 0.9 })
          tot += i === 0 ? 0.55 : 0.9
        }
        if (i < K.length - 1) {
          const d = K[i].p.distanceTo(K[i + 1].p)
          const w = clamp(d / 4.2, 0.45, 1.3) * (k.gate ? 1.7 : 1)
          segs.push({ from: i, w })
          tot += w
        } // 推門那一段走慢一點，看得到門慢慢打開
      })
      let acc = 0
      segs.forEach((s) => {
        s.a = acc / tot
        acc += s.w
        s.b = acc / tot
      })
      this.segs = segs
      // 每個站點在捲動上的位置（拿來跳轉）
      this.stationU = st.map((x, si) => {
        const sg = segs.find((s) => s.hold !== undefined && K[s.hold].s === si)
        return sg ? (sg.a + sg.b) / 2 : 0
      })
      // 停靠點＝站點＋展廳門前（方向鍵、滑動換站都會在門前停一次）
      this.stops = segs
        .filter((s) => s.hold !== undefined)
        .map((s) => ({ u: (s.a + s.b) / 2, st: K[s.hold].s, gate: K[s.hold].gate }))
      this.u = 0
      this.uT = 0
    }

    // 說明卡停在畫面上的位置（還沒走到就先量好，鏡頭才知道要避開哪裡）
    cardBox(st) {
      const el = this.$card.cloneNode(true)
      el.style.cssText = 'visibility:hidden;transition:none;transform:none'
      el.removeAttribute('aria-live')
      this.fillCard(el, st)
      this.view.appendChild(el)
      const c = el.getBoundingClientRect(),
        v = this.view.getBoundingClientRect()
      el.remove()
      return { top: c.top - v.top, right: c.right - v.left }
    }

    // 站在作品前：畫框和旁邊的小名牌要在說明卡上面，不能被蓋到。高度不夠就把鏡頭放低一點，再不夠才往後站
    caseView(st, D, asp) {
      const h = Math.max(1, this.view.clientHeight),
        f = h / 2 / this.tanOf(asp)
      const y0 = asp < 0.8 ? 1.4 : 1.5,
        room = this.cardBox(st).top - 18
      for (let d = D; ; d += 0.15) {
        const m = d / f,
          low = 1.04 + (room - h / 2) * m // 畫框底部（1.04 公尺）剛好在說明卡上緣
        const min = 2.45 - (h / 2 - 26) * m // 畫框頂端（2.45 公尺）不能超出畫面
        if (y0 <= low) return { d, y: y0 }
        if (low >= min || d > 5.9) return { d, y: Math.max(low, min) }
      }
    }

    // 實績牌（3.6 × 2.16 公尺）要整塊看得到，不能被左下角的說明卡蓋到：
    // 說明卡右邊、上面兩塊空位，挑放得比較大的那一塊，鏡頭平移過去（正對牆面，牌子不會歪）
    recordView(asp) {
      const w = Math.max(1, this.view.clientWidth),
        h = Math.max(1, this.view.clientHeight)
      const PW = 3.6,
        PH = 2.16,
        CY = 1.9,
        tan = this.tanOf(asp)
      const small = h <= 560,
        phone = w <= 767,
        card = this.cardBox(this.stations.find((x) => x.kind === 'record'))
      const top = small ? 24 : 70,
        map = phone ? 44 : 124
      const spots = [
        { x0: card.right + 32, x1: w - map, y0: top, y1: h - (phone ? 60 : 126) }, // 說明卡右邊
        { x0: phone ? 16 : 84, x1: w - map, y0: top, y1: card.top - 24 }, // 說明卡上面
      ].map((b) => ({ ...b, px: Math.min(b.x1 - b.x0, ((b.y1 - b.y0) * PW) / PH, w * 0.62 + (phone ? w : 0)) }))
      const b = spots[0].px >= spots[1].px * 0.85 ? spots[0] : spots[1]
      const px = Math.max(160, b.px),
        m = PW / px // 一個像素等於幾公尺
      return {
        d: clamp((h * m) / 2 / tan, 2.4, 9),
        x: -((b.x0 + b.x1) / 2 - w / 2) * m,
        y: CY + ((b.y0 + b.y1) / 2 - h / 2) * m,
      }
    }

    // 展廳門要看得完整：算出鏡頭距離與高度。上緣避開網站頁首、下緣避開漸層；直式螢幕以門上文字的寬度為準
    gateView(zone, asp) {
      const vh = Math.max(1, this.view.clientHeight),
        GZ = zone.signZ + 0.6
      const hh = 40 // 走進展廳後頁首已經收起來，上面只要留一點空間
      const tan = this.tanOf(asp)
      const yb = -0.06,
        yt = 4.04,
        top = Math.min(0.2, hh / vh + 0.025),
        bot = asp < 0.8 ? 0.16 : 0.09
      const vis = Math.max((yt - yb) / (1 - top - bot), 3.5 / asp)
      const d = clamp(vis / 2 / tan, 3.6, 7.6)
      const real = d * 2 * tan,
        cy = (yb + yt) / 2 + (top + (1 - top - bot) / 2 - 0.5) * real
      // 鏡頭略高於平常的視線，門才不會因為仰角變成梯形
      return { p: new THREE.Vector3(0, Math.min(2.15, (EYE + cy) / 2), GZ + 0.18 + d), l: new THREE.Vector3(0, cy, GZ) }
    }

    sample(u) {
      const n = this.K.length - 1
      const sg = this.segs.find((s) => u <= s.b) || this.segs[this.segs.length - 1]
      let t
      if (sg.hold !== undefined) {
        t = sg.hold / n
        const active = this.K[sg.hold].s ?? -1
        const local = (u - sg.a) / (sg.b - sg.a)
        return { t, active, local, gate: this.K[sg.hold].gate }
      }
      const local = clamp((u - sg.a) / (sg.b - sg.a), 0, 1)
      t = (sg.from + smoother(local)) / n
      return { t, active: -1, local, moving: true }
    }

    // 鏡頭停在畫作正前方多遠：讓畫框在畫面上的寬度，剛好接近案例頁主畫面的寬度（之後只需要小幅移動，不會忽大忽小）
    fitDist() {
      const cw = this.view.clientWidth || innerWidth,
        ch = this.view.clientHeight || innerHeight
      const want =
        innerWidth <= 560
          ? innerWidth - 32
          : Math.min(innerWidth - 48, 820, Math.max(520, (innerHeight - 300) * 1.4748))
      const q = clamp(want / cw, 0.3, 0.95),
        t = Math.tan((this.cam.fov * Math.PI) / 360)
      return clamp(FR.w / (2 * q * t * (cw / ch)), 1.1, W - 0.8)
    }
  }
