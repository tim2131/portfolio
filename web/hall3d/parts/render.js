// 畫面：後製、尺寸、每一格的更新
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { LOW, TH, reduce } from '../theme.js'
import { clamp, lerp, smoother } from '../tools.js'
import { FR, Xfer } from '../transfer.js'
import { jumpTo } from '../../lib/jump.js'

export const Render = (Base) =>
  class extends Base {
    // ── 後製：輝光、暗角、底片顆粒（畫面層次）────────────
    post() {
      if (LOW) return
      const rt = new THREE.WebGLRenderTarget(2, 2, {
        type: THREE.HalfFloatType,
        samples: this.renderer.capabilities.isWebGL2 ? 4 : 0,
      })
      const comp = (this.composer = new EffectComposer(this.renderer, rt))
      comp.addPass(new RenderPass(this.scene, this.cam))
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.18, 0.4, 0.96)
      comp.addPass(this.bloom)
      this.grade = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
          uFade: { value: 1 },
          uBg: { value: new THREE.Color(TH.bg) },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uFade; uniform vec3 uBg; varying vec2 vUv;
        float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.0) * 43758.5453); }
        void main(){
          vec4 c = texture2D(tDiffuse, vUv);
          vec2 d = vUv - .5; float v = smoothstep(.85, .18, length(d*vec2(1.15,1.0)));
          c.rgb *= mix(${TH.ui === 'light' ? '.8' : '.42'}, 1.0, v);                                  // 暗角：四周往暖黑漸層
          c.rgb = mix(c.rgb, uBg, uFade);          // 開場與離場的淡入淡出
          gl_FragColor = c; }`,
      })
      comp.addPass(this.grade)
      comp.addPass(new OutputPass())
    }

    resize() {
      this.dirty = true
      if (this.$panel) this.applyDev()
      const w = this.view.clientWidth,
        h = this.view.clientHeight
      const cls = w / h < 0.8 ? 0 : w / h < 1.2 ? 1 : 2
      // 視窗大小變了就重排路線（實績牌要重新避開說明卡）；手機網址列伸縮只差一點高度，不重排
      const drift = matchMedia('(pointer: coarse)').matches ? 120 : 12
      const re =
        !this.pathSize || cls !== this.aspCls || w !== this.pathSize[0] || Math.abs(h - this.pathSize[1]) > drift
      if (this.K && re) {
        const u = this.u
        this.path()
        this.u = u
        this.uT = u
      }
      this.aspCls = cls
      if (re) this.pathSize = [w, h]
      this.renderer.setSize(w, h, false)
      this.cam.aspect = w / h
      this.cam.fov = this.fovOf(w / h) // 直式螢幕視角放寬，畫作才放得進來
      this.cam.updateProjectionMatrix()
      if (this.composer) {
        this.composer.setSize(w, h)
        this.composer.setPixelRatio(this.renderer.getPixelRatio())
      }
      if (this.bloom) this.bloom.resolution.set(w / 2, h / 2)
      if (this.$map) this.fitMap()
    }

    loop(now) {
      if (!this.alive) return
      this.raf = requestAnimationFrame(this.loop)
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000)
      this.last = now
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
      if (away) {
        this.dirty = true
        return
      } // 不在畫面上就不畫
      // 開燈：燈一盞一盞亮起
      this.lightsOn = reduce ? 1 : Math.min(1, (now - (this.tl0 || this.t0)) / 2200)
      this.spots.forEach((L, i) => {
        const k = clamp(this.lightsOn * 2.4 - i * 0.08, 0, 1)
        L.intensity = L.userData.full * smoother(k)
        const c = L.userData.cone
        if (c) c.material.uniforms.uOp.value = smoother(k)
      })
      this.lenses.forEach((m, i) => (m.visible = this.lightsOn * 2.4 - i * 0.08 > 0.05))
      this.fills.forEach((f) => (f.intensity = TH.fill * smoother(this.lightsOn)))
      this.pools.forEach((m) => (m.material.opacity = TH.pools * smoother(this.lightsOn)))
      if (this.glows)
        this.glows.forEach((m) => {
          m.emissiveIntensity = m.userData.full * smoother(this.lightsOn)
        })
      if (!this.shadowDone && this.frames++ > 2) {
        this.renderer.shadowMap.needsUpdate = true
        this.shadowDone = true
      }
      this.slot.material.color.setRGB(1, 0.89, 0.69).multiplyScalar(0.12 + 0.75 * smoother(this.lightsOn))
      if (this.lightsOn > 0.25) this.$veil.classList.add('off')

      // 路線：捲動位置平滑跟上
      this.uT = this.progress()
      const rdt = Math.min(0.3, (now - (this.lastU || now)) / 1000)
      this.lastU = now
      // 捲動停下來（目標不再變）之後，鏡頭用較快的速度收尾，早點停穩、早點切到清晰畫質
      if (Math.abs(this.uT - (this.uTlast ?? this.uT)) > 1e-6) this.uTchg = now
      this.uTlast = this.uT
      const settle = now - (this.uTchg || 0) > 80
      this.u += (this.uT - this.u) * (1 - Math.exp(-rdt / (settle ? 0.11 : 0.22)))
      // 剩不到 1～2 公分就直接到位：不用拖一段肉眼看不出的尾巴，才能早點切到清晰畫質
      if (Math.abs(this.uT - this.u) < 0.0004) this.u = this.uT
      const S = this.free ? { active: -1 } : this.sample(this.u)
      let pos, look
      if (this.free)
        ({ pos, look } = this.updateFree(Math.min(0.15, rdt), now)) // 用實際經過的時間，慢的電腦走路速度也一樣
      else {
        pos = this.curveP.getPoint(S.t)
        look = this.curveL.getPoint(S.t)
        // 剛離開自由走動：鏡頭從原位置滑回導覽路線
        if (this.blend) {
          const k = clamp((now - this.blend.t0) / 800, 0, 1),
            e = smoother(k)
          pos.lerpVectors(this.blend.p0, pos, e)
          look.lerpVectors(this.blend.l0, look, e)
          if (k >= 1) this.blend = null
        }
      }
      if (this.free) {
        // 走到作品前約 4.5 公尺內、面向它，就顯示說明卡
        let best = -1,
          bd = 4.8
        this.stations.forEach((st, i) => {
          if (i === 0 || !st.art) return
          const to = st.art.clone().sub(pos)
          to.y = 0
          const d = to.length()
          const fd = look.clone().sub(pos)
          fd.y = 0
          if (d < bd && fd.normalize().dot(to.normalize()) > 0.45) {
            bd = d
            best = i
          }
        })
        S.active = best
      }
      // 滑鼠帶動視線
      this.mouse.sx += (this.mouse.x - this.mouse.sx) * (1 - Math.exp(-dt / 0.35))
      this.mouse.sy += (this.mouse.y - this.mouse.sy) * (1 - Math.exp(-dt / 0.35))
      let fade = 1 - smoother(clamp(this.lightsOn * 1.6, 0, 1))
      if (this.flying) {
        const f = this.flying,
          k = clamp((now - f.t0) / (reduce ? 350 : f.x ? 1300 : 1100), 0, 1),
          e = smoother(k)
        const st = f.st,
          n = new THREE.Vector3(-st.side, 0, 0)
        const c = st.art.clone()
        if (st.artSrc) c.y = 1.72
        const p1 = c.clone().addScaledVector(n, f.d)
        p1.y = f.x ? c.y : 1.7
        pos.lerpVectors(f.p0, p1, e)
        look.lerpVectors(f.l0, c, e)
        if (!f.x) fade = Math.max(fade, smoother(clamp((k - 0.55) / 0.45, 0, 1)))
        if (f.x) {
          // 畫框投影到螢幕上的位置，浮層（清晰的原圖＋同款畫框）疊在上面淡入
          this.cam.position.copy(pos)
          this.cam.lookAt(look)
          this.cam.updateMatrixWorld()
          const r = this.view.getBoundingClientRect(),
            fx = c.x + n.x * 0.07
          let x0 = 1e9,
            x1 = -1e9,
            y0 = 1e9,
            y1 = -1e9
          for (const [dz, dy] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ]) {
            const v = new THREE.Vector3(fx, c.y + (dy * FR.h) / 2, c.z + (dz * FR.w) / 2).project(this.cam)
            const sx = r.left + ((v.x + 1) / 2) * r.width,
              sy = r.top + ((1 - v.y) / 2) * r.height
            x0 = Math.min(x0, sx)
            x1 = Math.max(x1, sx)
            y0 = Math.min(y0, sy)
            y1 = Math.max(y1, sy)
          }
          Xfer.place(
            (x0 + x1) / 2,
            (y0 + y1) / 2,
            x1 - x0,
            smoother(clamp((k - 0.58) / 0.3, 0, 1)),
            smoother(clamp((k - 0.7) / 0.3, 0, 1)),
          )
        }
        if (k >= 1 && !f.done) {
          f.done = true
          location.hash = f.to
          if (f.x) Xfer.land()
        }
      }
      this.cam.position.copy(pos)
      this.lookNow = look
      this.cam.lookAt(look)
      this.moving =
        (this.free ? this.walking : Math.abs(this.uT - this.u) > 0.0004) ||
        !!this.blend ||
        !!this.flying ||
        this.lightsOn < 1 ||
        (this.$veil && !this.$veil.classList.contains('off')) ||
        now - (this.tl0 || this.t0 || 0) < 1500
      // 開門：越靠近門開得越大（往回捲會關上）
      // 展廳門：門前停留點（約 4～7 公尺）時關著，再往前走（4.4 公尺內）就慢慢推開，1.3 公尺前全開
      let doorsMoved = false
      for (const d of this.doors) {
        const o =
          d.gz === undefined
            ? smoother(clamp((8.0 - pos.z) / 2.4, 0, 1))
            : smoother(clamp((d.gz + 4.4 - pos.z) / 3.1, 0, 1))
        if (o !== d.open) {
          d.pivot.rotation.y = -d.sd * o * (d.gz === undefined ? 1.72 : 1.62)
          d.open = o
          doorsMoved = true
        }
      }
      if (doorsMoved && this.shadowDone) this.renderer.shadowMap.needsUpdate = true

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
      const stp = this.free ? null : this.stops[this.nearestStop()],
        atGate = stp && stp.gate
      const near = this.free ? (S.active > 0 ? S.active : -1) : atGate ? -1 : this.nearestSt()
      this.$map
        .querySelectorAll('.grp')
        .forEach((el) => el.classList.toggle('on', !!atGate && el.dataset.z === atGate.letter))
      this.$map.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === near))
      this.$hint.classList.toggle('gone', this.uT > 0.02)
      // 平板橫式站在入口時，右側導覽會壓到「展區導覽」牌：那塊牌子本身就是導覽，先收起小點，往前走再出現
      this.$map.classList.toggle(
        'tuck',
        !this.free && this.uT < 0.03 && this.cam.aspect >= 1.2 && this.cam.aspect < 1.52,
      )
      // 漸層層次：越往裡走，霧越淡一點，讓底牆浮出來
      this.scene.fog.density = lerp(TH.fog[0], TH.fog[1], this.u)

      // 效能自動調整：開燈後每 40 幀量一次，太慢就一級一級降（解析度 → 倒影 → 輝光）
      if (this.lightsOn >= 1 && (this.qLevel || 0) < 4 && this.moving) {
        ;(this.ft || (this.ft = [])).push(dt)
        if (this.ft.length >= 40) {
          const sorted = this.ft.slice().sort((a, b) => a - b)
          const med = sorted[20]
          this.ft = []
          if (med > 0.021) {
            // 先關倒影、再關輝光，最後才降解析度（最低 1 倍，避免畫面糊掉）
            if (this.refl && this.refl.visible) {
              this.refl.visible = false
              this.floorMat.opacity = 1
              this.floorMat.transparent = false
              this.floorMat.needsUpdate = true
              this.qLevel = 1
            } else if (this.bloom && this.bloom.enabled) {
              this.bloom.enabled = false
              this.qLevel = 2
            } else if (med > 0.03 && this.prMove > 1.25) {
              this.prMove = 1.25
              this.qLevel = 3
            } else this.qLevel = 4
          } else this.qLevel = 4
        }
      }
      // 畫質切換：移動中 → prMove；靜止 → prStill 畫一張後就不再重畫，直到畫面有變化
      if (this.moving) this.stillT = 0
      else if (!this.stillT) this.stillT = now
      // 停在作品前：0.12 秒就換成清晰畫質（原本到站後要等約 2 秒才變清楚）；停在走道中間仍等 0.45 秒，滾輪一格一格捲時不會來回切換
      const atSt = this.stops && this.stops.some((s) => Math.abs(s.u - this.u) < 0.0025)
      const still = !this.moving && now - this.stillT > (atSt ? 120 : 450)
      // 走向畫作的 1 秒多：鏡頭一直在動、最後會換成清晰原圖，用較低解析度換取流暢（較弱的筆電也不會卡）
      const pr = this.flying ? Math.min(this.prMove, 1.1) : still ? this.prStill : this.prMove
      if (Math.abs(this.renderer.getPixelRatio() - pr) > 0.01) {
        this.renderer.setPixelRatio(pr)
        this.resize()
        this.dirty = true
        this.prSwitches = (this.prSwitches || 0) + 1
      }
      if (!this.moving && !this.dirty && (still || (this.stillT && now - this.stillT > 60))) return
      this.dirty = false
      if (this.composer) {
        this.grade.uniforms.uFade.value = fade
        this.composer.render(dt)
      } else {
        this.renderer.render(this.scene, this.cam)
        this.view.style.setProperty('--fade', fade.toFixed(3))
      }
    }
  }
