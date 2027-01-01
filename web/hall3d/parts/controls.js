// 操作：滑鼠、鍵盤、觸控、自由走動、走到某一站、點畫作
import * as THREE from 'three'
import { EYE, W, Z0, coarse, reduce, room } from '../theme.js'
import { clamp, smoother } from '../tools.js'
import { Xfer } from '../transfer.js'
import { jumpTo } from '../../lib/jump.js'

export const Controls = (Base) =>
  class extends Base {
    events() {
      this.buildMap()
      this.setupHeader()
      this.onResize = () => this.resize()
      addEventListener('resize', this.onResize)
      this.mouse = { x: 0, y: 0, sx: 0, sy: 0 }
      this.onMove = (e) => {
        const r = this.view.getBoundingClientRect()
        this.mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1
        this.mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1
        this.hoverTest()
      }
      this.view.addEventListener('pointermove', this.onMove)
      this.view.addEventListener('pointerleave', () => {
        this.mouse.x = this.mouse.y = 0
        this.setHover(null)
      })
      this.view.addEventListener('click', (e) => {
        if (
          e.target.closest('button,a,nav,.h3d-joy,.h3d-help,.h3d-helppanel,.h3d-helpback') ||
          this.dragMoved ||
          this.helpOpen
        )
          return
        const h = this.pick(e)
        if (h) this.enter(h)
      })
      this.$card.querySelector('.go').addEventListener('click', () => {
        const st = this.stations[this.activeSt]
        if (!st) return
        const h = this.hits.find((x) => x.i === this.activeSt)
        h ? this.enter(h) : null
      })
      this.view.querySelector('.h3d-skip').addEventListener('click', () => this.skip())
      this.$helpBtn.addEventListener('click', () => (this.helpOpen ? this.closeHelp() : this.openHelp()))
      this.$panel.querySelector('.x').addEventListener('click', () => this.closeHelp())
      this.$panel.querySelector('.ok').addEventListener('click', () => this.closeHelp())
      this.$back.addEventListener('click', () => this.closeHelp())
      this.view.querySelector('.h3d-help').addEventListener('click', () => this.openHelp())
      // 鍵盤：← → 走到上／下一站，Enter 進入目前的作品（攔在 Vue 原本的展台快捷鍵之前）
      this.onKey = (e) => {
        if (!this.inView()) return
        if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return
        const kn = this.keyName(e)
        // 操作說明：? 或 H 開關；打開時只接受 Esc（其他按鍵不會讓鏡頭亂跑）
        if (this.helpOpen) {
          if (e.key === 'Escape' || e.key === '?' || e.code === 'KeyH') {
            this.closeHelp()
            e.preventDefault()
          } else if (e.key !== 'Tab') e.preventDefault()
          e.stopPropagation()
          return
        }
        if ((e.key === '?' || e.code === 'KeyH') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          this.openHelp()
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (e.code === 'KeyM' && this.inside && this.showHeader && !e.ctrlKey && !e.metaKey && !e.altKey) {
          this.showHeader(!this.headOn)
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (e.key === 'Escape' && this.headOn && this.inside) {
          this.showHeader(false)
          this.$menu.focus({ preventScroll: true })
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (this.free) {
          if (e.key === 'Escape' || e.code === 'KeyF') {
            this.exitFree()
            e.preventDefault()
            e.stopPropagation()
            return
          }
          if ([' ', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          if (kn) {
            this.keys[kn] = true
            e.preventDefault()
            e.stopPropagation()
            return
          }
          if (e.key === 'Enter') {
            const h = this.hits.find((x) => x.i === this.activeSt)
            if (h) {
              this.enter(h)
              e.preventDefault()
            }
            e.stopPropagation()
            return
          }
          return
        }
        // 導覽模式：鍵盤跟滾輪走同一條路線。W／↓ 往前、S／↑ 往回（方向鍵跟一般網頁一樣：↓ 往下＝往前走；
        // 按住持續走，跟滾輪一樣會停在作品前、走完接到作品區）
        // A／← 上一站、D／→ 下一站；F 進入自由走動
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const gn = this.gkName(e)
        if (gn) {
          this.gk[gn] = true
          if (e.shiftKey) this.gk.shift = true
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (kn === 'shift') {
          this.gk.shift = true
          return
        }
        if (e.code === 'KeyF') {
          this.enterFree()
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (kn === 'd') {
          if (!e.repeat) this.goStop(this.stepSt(1))
          e.preventDefault()
          e.stopPropagation()
        } else if (e.key === 'Escape') {
          this.skip()
          e.preventDefault()
          e.stopPropagation()
        } else if (kn === 'a') {
          if (!e.repeat) this.goStop(this.stepSt(-1))
          e.preventDefault()
          e.stopPropagation()
        } else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a,input'))) {
          const h = this.hits.find((x) => x.i === this.activeSt)
          if (h) {
            this.enter(h)
            e.preventDefault()
          }
          e.stopPropagation()
        }
      }
      document.addEventListener('keydown', this.onKey, true)
      this.ray = new THREE.Raycaster()
      // ── 自由走動 ──
      this.keys = {}
      this.$free = this.view.querySelector('.h3d-free')
      this.$joy = this.view.querySelector('.h3d-joy')
      this.$free.addEventListener('click', () => (this.free ? this.exitFree() : this.enterFree()))
      this.gk = {}
      if (coarse) {
        // 觸控：一進展廳就提示怎麼滑，第一次滑動後收起（點提示可打開完整說明）
        this.view.classList.add('hint')
        this.hintT = setTimeout(() => this.view.classList.remove('hint'), 12000)
      } else {
        this.view.classList.add('hint')
        const unhint = () => {
          clearTimeout(this.hintT)
          this.view.classList.remove('hint')
        }
        this.hintT = setTimeout(unhint, 9000)
        this.view.addEventListener('wheel', unhint, { once: true, passive: true })
        document.addEventListener(
          'keydown',
          (e) => {
            if (this.inView() && this.keyName(e)) unhint()
          },
          true,
        )
      }
      this.onKeyUp = (e) => {
        const k = this.keyName(e)
        if (k) this.keys[k] = false
        const g = this.gkName(e)
        if (g) this.gk[g] = false
        if (k === 'shift') this.gk.shift = false
      }
      document.addEventListener('keyup', this.onKeyUp, true)
      addEventListener('blur', () => {
        this.keys = {}
        this.gk = {}
      })
      // 拖曳轉頭（滑鼠或手指）；拖曳超過 5px 就不算點擊
      this.view.addEventListener('pointerdown', (e) => {
        if (!this.free || this.helpOpen || e.target.closest('button,a,nav,.h3d-card,.h3d-joy,.h3d-helppanel')) return
        this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 }
      })
      addEventListener(
        'pointermove',
        (this.onDrag = (e) => {
          const d = this.drag
          if (!d || d.id !== e.pointerId || !this.free) return
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y
          d.x = e.clientX
          d.y = e.clientY
          d.moved += Math.abs(dx) + Math.abs(dy)
          const k = coarse ? 0.006 : 0.0042
          this.fs.yaw -= dx * k
          this.fs.pitch = clamp(this.fs.pitch - dy * k, -0.6, 0.5)
          this.fs.turned = performance.now()
        }),
      )
      addEventListener(
        'pointerup',
        (this.onDragEnd = (e) => {
          if (this.drag && this.drag.id === e.pointerId) {
            this.dragMoved = this.drag.moved > 5
            this.drag = null
            setTimeout(() => {
              this.dragMoved = false
            }, 0)
          }
        }),
      )
      // 滾輪：前進後退
      this.view.addEventListener(
        'wheel',
        (e) => {
          if (!this.free) return
          e.preventDefault()
          this.fs.push = clamp((this.fs.push || 0) - e.deltaY * 0.004, -2.5, 2.5)
        },
        { passive: false },
      )
      // 自由走動時擋住頁面捲動（不用 overflow:hidden，那會讓黏住的展廳畫面跑掉）
      this.onTouchMove = (e) => {
        if (this.free && !(e.target.closest && e.target.closest('.h3d-helppanel'))) e.preventDefault()
      }
      document.addEventListener('touchmove', this.onTouchMove, { passive: false })
      this.onWheelDoc = (e) => {
        if ((this.free || this.helpOpen || this.flying) && !(e.target.closest && e.target.closest('.h3d-helppanel')))
          e.preventDefault()
      } // 說明打開時頁面不捲動（說明本身可以捲）
      document.addEventListener('wheel', this.onWheelDoc, { passive: false })
      // 手機導覽模式：滑一下就走到下一件／上一件作品（不用一直捲動長長的頁面，也不用先按「自由走動」）
      // 往上滑或往左滑＝下一件；往下滑或往右滑＝上一件；最後一件再往上滑就到作品區；輕點畫作＝看作品
      if (coarse) {
        this.view.classList.add('swipe')
        let t0 = null
        this.view.addEventListener(
          'touchstart',
          (e) => {
            if (
              this.free ||
              this.helpOpen ||
              e.touches.length !== 1 ||
              e.target.closest('button,a,.h3d-joy,.h3d-helppanel,.h3d-help')
            ) {
              t0 = null
              return
            } // 說明卡上滑動也算（卡片裡的按鈕照常點）
            const t = e.touches[0]
            t0 = { x: t.clientX, y: t.clientY }
          },
          { passive: true },
        )
        this.view.addEventListener(
          'touchmove',
          (e) => {
            if (t0 && !this.free && !this.helpOpen) e.preventDefault()
          },
          { passive: false },
        )
        this.view.addEventListener(
          'touchend',
          (e) => {
            if (!t0 || this.free) return
            const t = e.changedTouches[0],
              dx = t.clientX - t0.x,
              dy = t.clientY - t0.y
            t0 = null
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return // 輕點：交給點擊（看作品）
            this.swipeStep(Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 1 : -1) : dx < 0 ? 1 : -1)
          },
          { passive: true },
        )
        this.view.addEventListener(
          'touchcancel',
          () => {
            t0 = null
          },
          { passive: true },
        )
      }
      // 手機搖桿
      const joy = this.$joy,
        knob = joy.querySelector('i')
      joy.addEventListener('pointerdown', (e) => {
        try {
          joy.setPointerCapture(e.pointerId)
        } catch (er) {}
        this.joy = { id: e.pointerId }
        this.moveJoy(e)
        e.preventDefault()
      })
      joy.addEventListener('pointermove', (e) => {
        if (this.joy && this.joy.id === e.pointerId) this.moveJoy(e)
      })
      const endJoy = () => {
        this.joy = null
        this.joyV = null
        knob.style.transform = ''
      }
      joy.addEventListener('pointerup', endJoy)
      joy.addEventListener('pointercancel', endJoy)
    }

    moveJoy(e) {
      const r = this.$joy.getBoundingClientRect(),
        cx = r.left + r.width / 2,
        cy = r.top + r.height / 2,
        R = r.width / 2 - 14
      let dx = e.clientX - cx,
        dy = e.clientY - cy
      const L = Math.hypot(dx, dy)
      if (L > R) {
        dx *= R / L
        dy *= R / L
      }
      this.$joy.querySelector('i').style.transform = `translate(${dx}px,${dy}px)`
      this.joyV = { x: dx / R, y: dy / R }
    }

    // 導覽模式的前進／後退鍵（方向鍵照網頁習慣：↓ 前進、↑ 後退）
    gkName(e) {
      return { KeyW: 'w', ArrowDown: 'w', KeyS: 's', ArrowUp: 's' }[e.code]
    }

    keyName(e) {
      const m = {
        KeyW: 'w',
        KeyA: 'a',
        KeyS: 's',
        KeyD: 'd',
        ArrowUp: 'w',
        ArrowDown: 's',
        ArrowLeft: 'a',
        ArrowRight: 'd',
        ShiftLeft: 'shift',
        ShiftRight: 'shift',
      }
      return m[e.code]
    }

    enterFree() {
      if (this.free || this.flying) return
      // 讓展廳完整佔滿畫面再開始
      const r = this.track.getBoundingClientRect()
      if (r.top > 0 || r.bottom < innerHeight) jumpTo(scrollY + r.top + Math.max(0, this.u) * (r.height - innerHeight))
      const d = this.lookNow.clone().sub(this.cam.position).normalize()
      this.fs = {
        pos: this.cam.position.clone(),
        yaw: Math.atan2(-d.x, -d.z),
        pitch: Math.asin(clamp(d.y, -0.9, 0.9)),
        vel: new THREE.Vector3(),
        push: 0,
      }
      this.fs.pos.y = EYE
      this.free = true
      this.keys = {}
      this.view.classList.add('free')
      document.documentElement.classList.add('h3d-walking')
      this.$free.querySelector('.on-off').textContent = '回到導覽'
      this.dirty = true
    }

    exitFree() {
      if (!this.free) return
      this.free = false
      this.keys = {}
      this.joyV = null
      this.view.classList.remove('free')
      this.fitMap()
      document.documentElement.classList.remove('h3d-walking')
      this.$free.querySelector('.on-off').textContent = '自由走動'
      // 回到離現在位置最近的導覽站，鏡頭用 0.8 秒滑回路線
      let best = 0,
        bd = 1e9
      this.stations.forEach((st, i) => {
        const p = st.pos
        if (!p) return
        const dd = p.distanceTo(this.fs.pos)
        if (dd < bd) {
          bd = dd
          best = i
        }
      })
      this.blend = { t0: performance.now(), p0: this.cam.position.clone(), l0: this.lookNow.clone() }
      const u = this.stationU[best],
        r = this.track.getBoundingClientRect()
      jumpTo(scrollY + r.top + u * (r.height - innerHeight))
      this.u = this.uT = u
      this.dirty = true
    }

    // 碰撞：牆、大門（只能從門洞進出）、展台與長椅
    collide(p, prev) {
      const m = 0.42
      p.x = clamp(p.x, -W / 2 + m, W / 2 - m)
      p.z = clamp(p.z, room.end + m + 0.2, Z0 - m)
      const DZ = this.DZ || 4,
        half = 1.3 - 0.32
      if (Math.abs(p.z - DZ) < 0.18 + m && Math.abs(p.x) > half) {
        if (Math.abs(prev.z - DZ) >= 0.18 + m) p.z = prev.z
        else p.x = clamp(p.x, -half, half)
      }
      for (const c of this.colliders || []) {
        const dx = p.x - c.x,
          dz = p.z - c.z,
          d = Math.hypot(dx, dz),
          rr = c.r + 0.25
        if (d < rr && d > 1e-4) {
          p.x = c.x + (dx / d) * rr
          p.z = c.z + (dz / d) * rr
        }
      }
      return p
    }

    updateFree(dt, now) {
      const f = this.fs,
        k = this.keys
      let fwd = (k.w ? 1 : 0) - (k.s ? 1 : 0),
        str = (k.d ? 1 : 0) - (k.a ? 1 : 0)
      if (this.joyV) {
        fwd -= this.joyV.y
        str += this.joyV.x
      }
      if (f.push) {
        fwd += Math.sign(f.push)
        f.push -= Math.sign(f.push) * Math.min(Math.abs(f.push), dt * 6)
      }
      const fv = new THREE.Vector3(-Math.sin(f.yaw), 0, -Math.cos(f.yaw)),
        rv = new THREE.Vector3(Math.cos(f.yaw), 0, -Math.sin(f.yaw))
      const want = fv.multiplyScalar(fwd).add(rv.multiplyScalar(str))
      if (want.lengthSq() > 1) want.normalize()
      want.multiplyScalar(k.shift ? 4.2 : 2.3)
      f.vel.lerp(want, 1 - Math.exp(-dt / 0.12))
      if (f.tween) {
        const t = clamp((now - f.tween.t0) / 900, 0, 1),
          e = smoother(t)
        f.pos.lerpVectors(f.tween.p0, f.tween.p1, e)
        f.yaw = f.tween.y0 + (f.tween.y1 - f.tween.y0) * e
        f.pitch = f.tween.pi0 * (1 - e) + f.tween.pi1 * e
        if (t >= 1) f.tween = null
      } else if (f.vel.lengthSq() > 1e-5) {
        const prev = f.pos.clone()
        f.pos.addScaledVector(f.vel, dt)
        this.collide(f.pos, prev)
      }
      const look = f.pos
        .clone()
        .add(
          new THREE.Vector3(
            -Math.sin(f.yaw) * Math.cos(f.pitch),
            Math.sin(f.pitch),
            -Math.cos(f.yaw) * Math.cos(f.pitch),
          ),
        )
      this.walking = f.vel.lengthSq() > 0.004 || !!f.tween || now - (f.turned || 0) < 120
      return { pos: f.pos.clone(), look }
    }

    // 自由走動時點右側導覽：走到那件作品前
    walkTo(i) {
      const st = this.stations[i]
      if (!st || !st.pos) return
      const d = st.look.clone().sub(st.pos)
      let y1 = Math.atan2(-d.x, -d.z)
      while (y1 - this.fs.yaw > Math.PI) y1 -= Math.PI * 2
      while (y1 - this.fs.yaw < -Math.PI) y1 += Math.PI * 2
      this.fs.tween = {
        t0: performance.now(),
        p0: this.fs.pos.clone(),
        p1: new THREE.Vector3(st.pos.x, EYE, st.pos.z),
        y0: this.fs.yaw,
        y1,
        pi0: this.fs.pitch,
        pi1: Math.asin(clamp(d.normalize().y, -0.9, 0.9)),
      }
    }

    // 略過展示廳：只捲到作品區，展示廳留著，之後還能捲回來或點左上角名字回來
    // 回到展示廳大門
    toDoor() {
      // 不管現在在哪（自由走動、說明打開、正在走向畫作、滑到一半），都直接回到一開始關著燈的大門，再重新開燈
      if (this.helpOpen) this.closeHelp()
      if (this.free) {
        this.free = false
        this.view.classList.remove('free')
        this.fitMap()
        document.documentElement.classList.remove('h3d-walking')
        this.$free.querySelector('.on-off').textContent = '自由走動'
      }
      this.keys = {}
      this.gk = {}
      this.joyV = null
      this.blend = null
      this.navAt = 0
      if (this.flying) {
        this.flying = null
        this.view.classList.remove('flying')
      }
      const v = this.$veil
      v.style.transition = 'none'
      v.classList.remove('off')
      void v.offsetWidth
      v.style.transition = ''
      jumpTo(0)
      requestAnimationFrame(() => {
        if (scrollY) jumpTo(0)
      }) // 前一個平滑捲動還沒結束時，下一格再確認一次
      this.u = this.uT = 0
      this.lastU = 0
      this.tl0 = performance.now()
      this.dirty = true
    }

    skip() {
      const w = document.getElementById('work')
      if (w) scrollTo({ top: w.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' })
    }

    inView() {
      const r = this.track.getBoundingClientRect()
      return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5
    }

    // 上一站／下一站：以目前位置為準找前後最近的一站（停在兩站中間時不會跳過一站）
    stepSt(dir) {
      const u = this.uT,
        S = this.stops,
        n = S.length,
        eps = 0.004
      if (dir > 0) {
        for (let i = 0; i < n; i++) if (S[i].u > u + eps) return i
        return n - 1
      }
      for (let i = n - 1; i >= 0; i--) if (S[i].u < u - eps) return i
      return 0
    }

    // 滑動換站：連續快速滑動時從「正要去的那一站」往下算，不會卡在同一站
    swipeStep(dir) {
      clearTimeout(this.hintT)
      this.view.classList.remove('hint')
      const now = performance.now(),
        n = this.stops.length
      const from = this.navAt && now - this.navAt < (coarse ? 3000 : 1900) ? this.navSt : this.nearestStop()
      if (dir > 0 && from >= n - 1) {
        this.skip()
        return
      } // 看完最後一件：往作品區
      if (dir < 0 && from <= 0) {
        scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      const to = clamp(from + dir, 0, n - 1)
      this.navSt = to
      this.navAt = now
      this.goStop(to)
    }

    nearestStop() {
      let b = 0,
        d = 9
      this.stops.forEach((s, i) => {
        const dd = Math.abs(s.u - this.uT)
        if (dd < d) {
          d = dd
          b = i
        }
      })
      return b
    }

    nearestSt() {
      let b = 0,
        d = 9
      this.stationU.forEach((u, i) => {
        const dd = Math.abs(u - this.uT)
        if (dd < d) {
          d = dd
          b = i
        }
      })
      return b
    }

    // 換作品：自己控制捲動的時間和緩動，像慢慢走到下一件作品前（瀏覽器內建的平滑捲動在手機上太快，一下就到）
    goStation(i) {
      this.goU(this.stationU[i])
    }

    goStop(i) {
      this.goU(this.stops[i].u)
    }

    goU(u) {
      const r = this.track.getBoundingClientRect()
      const top = scrollY + r.top
      const y0 = scrollY,
        y1 = Math.round(top + u * (r.height - innerHeight)),
        du = Math.abs(u - this.u)
      if (this.glide) this.glide.stop()
      if (Math.abs(y1 - y0) < 2) return
      if (reduce) {
        jumpTo(y1)
        return
      }
      // 手機、平板用手指滑：時間拉長、改用比較平緩的曲線（中段不會一下衝太快）；桌機維持原本的節奏
      const dur = coarse ? clamp(1800 + du * 3200, 1800, 3000) : clamp(1000 + du * 2600, 1000, 1900),
        t0 = performance.now()
      const ease = coarse
        ? (k) => -(Math.cos(Math.PI * k) - 1) / 2
        : (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) // 慢起、慢停
      const g = { raf: 0 }
      g.stop = () => {
        cancelAnimationFrame(g.raf)
        removeEventListener('wheel', g.stop)
        removeEventListener('touchstart', g.stop)
        if (this.glide === g) this.glide = null
      }
      addEventListener('wheel', g.stop, { passive: true })
      addEventListener('touchstart', g.stop, { passive: true }) // 使用者自己捲就交還控制
      const step = (now) => {
        const k = clamp((now - t0) / dur, 0, 1)
        jumpTo(y0 + (y1 - y0) * ease(k))
        if (k < 1 && this.alive && this.glide === g) g.raf = requestAnimationFrame(step)
        else g.stop()
      }
      this.glide = g
      g.raf = requestAnimationFrame(step)
    }

    pick(e) {
      const r = this.view.getBoundingClientRect()
      const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
      this.ray.setFromCamera(p, this.cam)
      const hit = this.ray.intersectObjects(
        this.hits.map((h) => h.group),
        true,
      )[0]
      if (!hit || hit.distance > 9) return null
      let o = hit.object
      while (o && !this.hits.find((h) => h.group === o)) o = o.parent
      return this.hits.find((h) => h.group === o) || null
    }

    hoverTest() {
      if (coarse || this.flying) return
      clearTimeout(this.ht)
      this.ht = setTimeout(() => {
        const r = this.view.getBoundingClientRect()
        const h = this.pick({
          clientX: r.left + ((this.mouse.x + 1) / 2) * r.width,
          clientY: r.top + ((this.mouse.y + 1) / 2) * r.height,
        })
        this.setHover(h)
      }, 30)
    }

    setHover(h) {
      this.hover = h
      this.view.style.cursor = h ? 'pointer' : ''
    }

    // 點畫作：走到畫作前、畫面換成案例頁的同一幅畫、再縮放到案例頁主畫面的位置
    enter(h) {
      if (this.flying) return
      const st = this.stations[h.i]
      if (h.to === '#record') {
        this.data.openRecord()
        document.getElementById('record')?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      if (this.free) {
        this.free = false
        this.view.classList.remove('free')
        this.fitMap()
        document.documentElement.classList.remove('h3d-walking')
      }
      const x = !reduce && st.artSrc && /^#\/case\//.test(h.to) ? Xfer.begin(st.artSrc) : null
      this.flying = {
        t0: performance.now(),
        p0: this.cam.position.clone(),
        l0: this.lookNow.clone(),
        st,
        to: h.to,
        x,
        d: x ? this.fitDist() : 1.25,
      }
      this.view.classList.add('flying')
    }
  }
