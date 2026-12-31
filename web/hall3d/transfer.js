// 從展廳的畫走進案例頁的轉場
// ---------- 畫作 → 案例頁主畫面：共用元素轉場
// 展廳裡的畫（3D）和案例頁最上面的主畫面是同一張圖、同一款畫框。走到畫前時，用清晰的原圖浮層疊在 3D 畫上淡入，
// 換頁後浮層從原位置平滑移到案例頁主畫面的位置（只改位置和寬度、不用 transform 縮放，所以全程是原圖解析度，不會糊），落定後交給頁面
export const FR = { w: 1.76 + 0.29, h: 1.1 + 0.29 } // 畫框外緣尺寸（公尺）：畫面 1.76×1.1，四邊各 0.145
export const FRATIO = FR.w / FR.h
export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()))
export const Xfer = {
  el: null,
  begin(src) {
    this.end()
    const veil = document.createElement('div')
    veil.className = 'h3d-xveil'
    const fig = document.createElement('div')
    fig.className = 'h3d-xart'
    fig.setAttribute('aria-hidden', 'true')
    fig.innerHTML =
      '<div class="art-frame"><span class="g"><span class="i"><img alt="" width="1760" height="1100"></span></span></div>'
    const img = fig.querySelector('img')
    img.decoding = 'sync'
    img.src = src
    if (img.decode) img.decode().catch(() => {})
    fig.style.opacity = '0'
    document.body.append(veil, fig)
    this.el = fig
    this.veil = veil
    document.documentElement.classList.add('h3d-xfer')
    clearTimeout(this.guard)
    this.guard = setTimeout(() => this.end(), 5000) // 萬一換頁失敗，不會一直蓋著
    return true
  },
  place(cx, cy, w, op, vop) {
    if (!this.el) return
    const h = w / FRATIO,
      s = this.el.style
    s.left = cx - w / 2 + 'px'
    s.top = cy - h / 2 + 'px'
    s.width = w + 'px'
    s.opacity = op
    this.veil.style.opacity = vop
  },
  async land() {
    const el = this.el
    if (!el) return
    clearTimeout(this.guard)
    this.guard = setTimeout(() => this.end(), 6000)
    const html = document.documentElement,
      hs = html.style
    hs.scrollBehavior = 'auto' // 換頁時直接到頁首，不要從展廳的位置慢慢滑上去
    this.place(
      parseFloat(el.style.left) + el.offsetWidth / 2,
      parseFloat(el.style.top) + el.offsetWidth / FRATIO / 2,
      el.offsetWidth,
      1,
      1,
    )
    const t0 = performance.now()
    let tgt
    while (!(tgt = document.querySelector('.case-art .art-frame')) && performance.now() - t0 < 3000) await nextFrame()
    await nextFrame()
    await nextFrame()
    if (scrollY) scrollTo(0, 0)
    if (!tgt || this.el !== el) {
      this.fadeOut(el)
      hs.scrollBehavior = ''
      return
    }
    const ti = tgt.querySelector('img')
    if (ti && ti.decode) await Promise.race([ti.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))])
    const a = el.getBoundingClientRect(),
      b = tgt.getBoundingClientRect()
    const ease = 'cubic-bezier(.25,.8,.25,1)'
    const mv = el.animate(
      [
        { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px' },
        { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px' },
      ],
      { duration: 760, easing: ease, fill: 'forwards' },
    )
    this.veil.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 560,
      delay: 200,
      easing: 'ease-out',
      fill: 'forwards',
    })
    try {
      await mv.finished
    } catch (e) {}
    html.classList.remove('h3d-xfer') // 先顯示頁面上的那幅，下一格再拿掉浮層，中間不會閃
    await nextFrame()
    if (this.el === el) this.end()
    hs.scrollBehavior = ''
  },
  fadeOut(el) {
    document.documentElement.classList.remove('h3d-xfer')
    const v = this.veil
    Promise.all([
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished,
      v && v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished,
    ])
      .catch(() => {})
      .then(() => {
        if (this.el === el) this.end()
      })
  },
  end() {
    clearTimeout(this.guard)
    this.el?.remove()
    this.veil?.remove()
    this.el = this.veil = null
    document.documentElement.classList.remove('h3d-xfer')
  },
}
