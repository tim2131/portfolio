// 疊在畫面上的東西：說明卡、展區導覽、操作說明、頁首的收起和叫出
import { coarse, devOf } from '../theme.js'
import { GUIDE } from '../guide.js'

export const Hud = (Base) =>
  class extends Base {
    // 說明卡的文字
    fillCard(el, st) {
      el.querySelector('.k').textContent = st.kicker
      // 中英並列的作品名（8 Bit 玩具 8 BIT TOYS、築站 ZHUZHAN CMS）：英文另起一行小字，標題不會斷在奇怪的地方
      const h2 = el.querySelector('h2'),
        tm = /^(.*[\u3400-\u9fff])\s+([A-Z0-9][A-Z0-9 .&-]+)$/.exec(st.title || '')
      if (tm) {
        h2.textContent = tm[1]
        const en = document.createElement('small')
        en.className = 'en'
        en.textContent = tm[2]
        h2.appendChild(en)
      } else h2.textContent = st.title
      el.querySelector('.s').textContent = st.blurb || st.summary || ''
      const go = el.querySelector('.go')
      go.hidden = st.kind === 'title'
      go.textContent = st.kind === 'record' ? '看完整清單 ↓' : '進入這件作品 →'
    }

    // ── HUD（HTML 疊層）────────────────────────────────
    hud() {
      const v = this.view
      v.insertAdjacentHTML(
        'beforeend',
        `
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
      <div class="h3d-joy" aria-hidden="true"><i></i></div>`,
      )
      {
        const ld = v.querySelector('.h3d-loading')
        if (ld)
          ld.style.animationDelay = `-${Math.round(document.timeline ? document.timeline.currentTime % 1400 : 0)}ms`
      }
      this.$card = v.querySelector('.h3d-card')
      this.$veil = v.querySelector('.h3d-veil')
      this.$map = v.querySelector('.h3d-map')
      this.$hint = v.querySelector('.h3d-hint')
      this.$panel = v.querySelector('.h3d-helppanel')
      this.$back = v.querySelector('.h3d-helpback')
      this.$helpBtn = v.querySelector('.h3d-helpbtn')
      this.applyDev()
    }

    // 依裝置換上對應的操作提示與說明（平板分割畫面、旋轉時會重新判斷）
    applyDev() {
      const dev = devOf()
      if (dev === this.dev) return
      this.dev = dev
      const G = GUIDE[dev],
        v = this.view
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
      const root = document.documentElement,
        hd = document.querySelector('header.hd')
      this.$menu = this.view.querySelector('.h3d-menu')
      this.header = hd
      if (!hd) {
        this.$menu.hidden = true
        return
      }
      this.showHeader = (on) => {
        clearTimeout(this.headT)
        this.headLeave = false
        if (on === this.headOn) return
        this.headOn = on
        this.headU = this.uT
        root.classList.toggle('h3d-nav', on)
        this.$menu.setAttribute('aria-expanded', String(on))
      }
      const menuOpen = () => hd.classList.contains('open') // 手機的下拉選單開著
      const later = () => {
        clearTimeout(this.headT)
        this.headT = setTimeout(() => {
          if (!menuOpen() && !hd.matches(':hover') && !hd.contains(document.activeElement)) this.showHeader(false)
        }, 700)
      }
      this.$menu.addEventListener('click', (e) => {
        this.showHeader(true)
        const burger = hd.querySelector('.burger')
        if (burger && burger.offsetParent && !menuOpen())
          burger.click() // 手機、平板：直接打開選單，不用再點一次
        else if (e.detail === 0) hd.querySelector('a.brand')?.focus({ preventScroll: true }) // 用鍵盤按的，焦點跟著過去
      })
      // 手機選單關掉，頁首也一起收回去
      let was = menuOpen()
      const mo = new MutationObserver(() => {
        const now = menuOpen()
        if (was && !now && this.inside) this.showHeader(false)
        was = now
      })
      mo.observe(hd, { attributes: true, attributeFilter: ['class'] })
      ;(this.offs || (this.offs = [])).push(() => mo.disconnect())
      const on = (el, type, fn, opt) => {
        el.addEventListener(type, fn, opt)
        ;(this.offs || (this.offs = [])).push(() => el.removeEventListener(type, fn, opt))
      }
      on(
        document,
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse' || !this.inside || this.drag) return
          if (e.clientY <= 6) this.showHeader(true)
          else if (this.headOn && !hd.contains(e.target)) {
            if (!this.headLeave) {
              this.headLeave = true
              later()
            }
          } else {
            this.headLeave = false
            clearTimeout(this.headT)
          }
        },
        { passive: true },
      )
      on(
        document,
        'pointerdown',
        (e) => {
          if (this.headOn && !hd.contains(e.target) && !this.$menu.contains(e.target)) this.showHeader(false)
        },
        true,
      )
      on(hd, 'click', (e) => {
        if (e.target.closest('a')) this.showHeader(false)
      })
      on(hd, 'focusout', later)
      this.headerTick = (r) => {
        const inside = r.bottom > innerHeight * 0.55 && (this.uT > 0.02 || !!this.free || !!this.flying)
        if (inside !== this.inside) {
          this.inside = inside
          this.showHeader(false)
          root.classList.toggle('h3d-in', inside)
        } else if (this.headOn && !menuOpen() && Math.abs(this.uT - this.headU) > 0.012) this.showHeader(false) // 繼續往前走就收回去
      }
    }

    openHelp() {
      if (this.helpOpen) return
      this.helpOpen = true
      this.keys = {}
      this.gk = {}
      this.joyV = null
      this.$panel.hidden = false
      this.$back.hidden = false
      this.$helpBtn.setAttribute('aria-expanded', 'true')
      clearTimeout(this.hintT)
      this.view.classList.remove('hint')
      this.view.classList.add('helping')
      this.$panel.querySelector('.ok').focus({ preventScroll: true })
    }

    closeHelp() {
      if (!this.helpOpen) return
      this.helpOpen = false
      this.$panel.hidden = true
      this.$back.hidden = true
      this.$helpBtn.setAttribute('aria-expanded', 'false')
      this.view.classList.remove('helping')
      this.$helpBtn.focus({ preventScroll: true })
    }

    buildMap() {
      let html = '',
        lastZone = null
      this.stations.forEach((st, i) => {
        if (st.kind === 'case' && st.zone !== lastZone) {
          lastZone = st.zone
          html += `<p class="grp" data-z="${st.zone.letter}"><b>${st.zone.letter}</b><span>${st.zone.label}</span></p>`
        }
        const name = i === 0 ? '大門' : st.kind === 'record' ? '實績' : st.title
        html += `<button type="button" data-i="${i}"><b></b><span>${name}</span></button>`
      })
      this.$map.innerHTML = html
      this.$map
        .querySelectorAll('button')
        .forEach((b) =>
          b.addEventListener('click', () => (this.free ? this.walkTo(+b.dataset.i) : this.goStation(+b.dataset.i))),
        )
    }

    // 右邊的導覽照剩下的空間排：上面讓開頁首，下面讓開按鈕和說明卡。作品變多、視窗變矮，每一格就縮短一點
    fitMap() {
      const map = this.$map
      if (!map?.children.length) return
      const W = this.view.clientWidth,
        H = this.view.clientHeight
      const top = W <= 900 ? 76 : 86
      let end = this.view.querySelector('.h3d-ctrl').offsetTop - 16
      map.classList.remove('none')
      // 手機的說明卡是滿版的，以內容最多的那一張為準
      const card = this.$card.cloneNode(true)
      card.style.cssText = 'visibility:hidden;transition:none;transform:none'
      this.view.append(card)
      if (card.offsetLeft + card.offsetWidth > map.offsetLeft - 4)
        for (const st of this.stations.slice(1)) {
          this.fillCard(card, st)
          end = Math.min(end, card.offsetTop - 10)
        }
      card.remove()

      const all = map.children.length
      const places = map.querySelectorAll('button').length
      const slim = (end - top) / all < 15 // 太擠先拿掉展區代號，只留作品
      const count = slim ? places : all
      const row = Math.min(28, Math.floor(((end - top) / count) * 10) / 10)
      map.classList.toggle('slim', slim)
      map.classList.toggle('tight', row < 25) // 標籤高 22px
      map.classList.toggle('none', row < 11)
      const tall = row * count
      const y = W < 768 ? top : Math.max(top, Math.min(H / 2 - tall / 2, end - tall))
      map.style.setProperty('--row', row + 'px')
      map.style.setProperty('--y', Math.round(y) + 'px')
    }
  }
