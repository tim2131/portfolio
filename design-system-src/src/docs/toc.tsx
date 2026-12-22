import { useEffect, useState } from 'react'

/* 本頁內容（右側目錄）：讀取內容裡的二級標題，捲動時標出目前段落。
   網站用 #/路徑 當路由，所以目錄用按鈕捲動，不改網址的 hash */
export function Toc({ route }: { route: string }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([])
  const [active, setActive] = useState('')
  useEffect(() => {
    let io: IntersectionObserver | null = null
    const t = window.setTimeout(() => {
      const hs = Array.from(document.querySelectorAll<HTMLElement>('#main-content .d-page > .d-h2, #main-content .d-page > section > .d-h2'))
      hs.forEach((h, n) => { if (!h.id) h.id = `sec-${n + 1}` })
      setItems(hs.map((h) => ({ id: h.id, text: h.textContent || '' })))
      setActive(hs[0]?.id || '')
      io = new IntersectionObserver((es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      }, { rootMargin: '-72px 0px -65% 0px' })
      hs.forEach((h) => io!.observe(h))
    }, 60)
    return () => { clearTimeout(t); io?.disconnect() }
  }, [route])
  if (items.length < 2) return null
  return (
    <nav className="d-toc" aria-label="本頁內容">
      <p>本頁內容</p>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <button type="button" aria-current={active === it.id ? 'true' : undefined}
              onClick={() => { const el = document.getElementById(it.id); if (!el) return; el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); setActive(it.id) }}>
              {it.text}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="d-toc__top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>回到頁首 ↑</button>
    </nav>
  )
}
