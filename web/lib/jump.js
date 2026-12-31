/** 頁首蓋住的高度：跳到某一區時，標題要停在頁首下面 */
export const headerHeight = () => (innerWidth > 900 ? 74 : 64)

/** 不要平滑捲動，直接到指定的高度 */
export function jumpTo(top) {
  const root = document.documentElement
  const before = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  getComputedStyle(root).scrollBehavior // 讀一次才會馬上生效
  scrollTo(0, top)
  root.style.scrollBehavior = before
}

let timer = 0
let aim = null

function stop() {
  clearInterval(timer)
  aim = null
}

/**
 * 跳到某一區（router.js 換頁時會呼叫）：捲動途中 3D 展廳或圖片才載入，頁面高度會變，最後停的位置就偏掉。
 * 所以捲動停下來後再對一次位置；使用者自己動了就不管。
 */
export function settleOn(id) {
  stop()
  const start = Date.now()
  aim = id
  let last = -1
  timer = setInterval(() => {
    const spent = Date.now() - start
    const still = Math.abs(scrollY - last) < 1
    const section = document.getElementById(id)
    last = scrollY
    if (spent > 20_000) return stop()
    if (!still || !section) return
    const off = section.getBoundingClientRect().top - headerHeight()
    const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2 // 聯絡在最下面，捲不到頁首
    if (Math.abs(off) > 3 && !(bottom && off > 0)) scrollBy({ top: off, behavior: 'instant' })
    else if (spent > 5000) stop() // 圖片陸續載入，至少看著 5 秒；電腦慢的話等到真的停對位置
  }, 120)
}

for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
  addEventListener(type, (event) => aim && event.key !== 'Tab' && stop(), { passive: true, capture: true })
addEventListener('popstate', () => aim && !location.hash.endsWith('#' + aim) && stop())
