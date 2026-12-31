/* 頁首：標出現在看到哪一區（作品、實績、關於、證書、聯絡）。案例頁一律算「作品」。樣式在 assets/header.css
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

  addEventListener('scroll', later, { passive: true })
  addEventListener('resize', later, { passive: true })
  // 換頁、內容載入時重算一次
  new MutationObserver(() => { last = null; later() }).observe(app, { childList: true, subtree: true })
  later()
})()
