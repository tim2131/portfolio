/* 頁首：標出現在看到哪一區（作品、實績、關於、證書、聯絡），點選單後停在正確的位置。案例頁一律算「作品」。樣式在 assets/header.css
   頁首本身由 index-camp5a.js 產生，這裡只補「目前位置」，不改結構 */
(function () {
  const app = document.getElementById('app')
  let wait = 0, last = null

  const section = () => {
    if (location.hash.startsWith('#/case/')) return 'work'
    // 在展示廳裡頁首是收起來的，不用算
    if (document.documentElement.classList.contains('h3d-in')) return ''
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
    if (end && scrollY > 0) return 'contact'
    let now = ''
    for (const id of ['work', 'record', 'about', 'learn', 'contact']) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) now = id
    }
    return now
  }

  const mark = () => {
    wait = 0
    const now = section()
    if (now === last) return
    last = now
    for (const a of document.querySelectorAll('header.hd a[href*="/#"]')) {
      const on = a.getAttribute('href').endsWith('/#' + now)
      a.toggleAttribute('data-now', on)
      if (on) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  const later = () => { if (!wait) wait = requestAnimationFrame(mark) }

  // 點選單跳到某一區：頁面捲動途中 3D 展廳或圖片才載入，高度會變，最後停的位置就偏掉。
  // 捲動停下來後對一次位置；使用者自己動了就不管
  const html = document.documentElement, top = () => innerWidth > 900 ? 74 : 64   // 頁首高度，和 index-camp5a.js 的 scrollBehavior 一致
  const target = href => (/#\/#(work|record|about|learn|contact)$/.exec(href || '') || [])[1]
  let aim = null, timer = 0
  const stop = () => { aim = null; clearInterval(timer); timer = 0; html.classList.remove('hd-aim') }
  const go = (id, ms) => {
    stop()
    aim = { id, end: Date.now() + ms, y: -1 }
    html.classList.add('hd-aim')
    timer = setInterval(() => {
      if (Date.now() > aim.end) return stop()
      const still = Math.abs(scrollY - aim.y) < 1, el = document.getElementById(aim.id)
      aim.y = scrollY
      if (!still || !el) return
      const off = el.getBoundingClientRect().top - top()
      if (Math.abs(off) > 3) scrollBy({ top: off, behavior: 'instant' })
    }, 120)
  }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, e => { if (aim && !(type === 'keydown' && e.key === 'Tab')) stop() }, { passive: true, capture: true })
  addEventListener('popstate', () => { if (aim && target(location.href) !== aim.id) stop() })
  document.addEventListener('click', e => {
    const id = target(e.target.closest && e.target.closest('a[href]')?.getAttribute('href'))
    if (id) go(id, 5000)
  }, true)
  if (target(location.href)) go(target(location.href), 8000)

  addEventListener('scroll', later, { passive: true })
  addEventListener('resize', later, { passive: true })
  // 換頁、內容載入時重算一次
  new MutationObserver(() => { last = null; later() }).observe(app, { childList: true, subtree: true })
  later()
})()
