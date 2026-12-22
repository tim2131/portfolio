import { useEffect, useMemo, useRef, useState } from 'react'

export type SearchItem = { path: string; label: string; group: string; en?: string; keys?: string }

/* 文件搜尋：⌘K／Ctrl+K 或「/」打開；上下鍵選、Enter 前往、Esc 關閉。
   只搜頁面標題、英文名與關鍵字（不需要後端，也不載入額外套件） */
export function SearchDialog({ open, onClose, items }: { open: boolean; onClose: () => void; items: SearchItem[] }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const last = useRef<Element | null>(null)
  const hits = useMemo(() => {
    const k = q.trim().toLowerCase()
    if (!k) return items
    const words = k.split(/\s+/)
    return items
      .map((it) => {
        const hay = `${it.label} ${it.en || ''} ${it.group} ${it.keys || ''}`.toLowerCase()
        if (!words.every((w) => hay.includes(w))) return null
        const score = (it.label.toLowerCase().startsWith(k) ? 0 : it.label.toLowerCase().includes(k) ? 1 : (it.en || '').toLowerCase().includes(k) ? 2 : 3)
        return { it, score }
      })
      .filter((x): x is { it: SearchItem; score: number } => !!x)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.it)
  }, [q, items])
  useEffect(() => { setI(0) }, [q])
  useEffect(() => {
    if (!open) return
    last.current = document.activeElement
    setQ(''); setI(0)
    const t = window.setTimeout(() => input.current?.focus(), 10)
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { clearTimeout(t); document.body.style.overflow = prev; (last.current as HTMLElement | null)?.focus?.() }
  }, [open])
  useEffect(() => { list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [i])
  if (!open) return null
  const go = (it?: SearchItem) => { if (!it) return; location.hash = '#' + it.path; onClose() }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(hits.length - 1, v + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)) }
    else if (e.key === 'Enter') { e.preventDefault(); go(hits[i]) }
    else if (e.key === 'Escape') { e.preventDefault(); onClose() }
    else if (e.key === 'Tab') e.preventDefault()   // 對話框裡只有一個輸入框和清單，焦點不跑出去
  }
  return (
    <div className="d-search" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="d-search__box" role="dialog" aria-modal="true" aria-label="搜尋文件" onKeyDown={onKey}>
        <div className="d-search__field">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋元件、規範或模式…" aria-label="搜尋關鍵字"
            role="combobox" aria-expanded="true" aria-controls="d-search-list" aria-activedescendant={hits[i] ? `d-s-${i}` : undefined} autoComplete="off" spellCheck={false} />
          <button type="button" className="d-search__esc" onClick={onClose} aria-label="關閉搜尋">Esc</button>
        </div>
        <ul ref={list} id="d-search-list" role="listbox" aria-label="搜尋結果" className="d-search__list">
          {hits.map((it, k) => (
            <li key={it.path} id={`d-s-${k}`} role="option" aria-selected={k === i} onMouseMove={() => setI(k)} onClick={() => go(it)}>
              <span className="g">{it.group}</span>
              <b>{it.label}</b>
              {it.en && <small>{it.en}</small>}
            </li>
          ))}
          {!hits.length && <li className="none" role="option" aria-selected="false">找不到「{q}」。試試看：按鈕、表格、狀態、對比、主題。</li>}
        </ul>
        <div className="d-search__foot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> 選擇</span><span><kbd>Enter</kbd> 前往</span><span><kbd>Esc</kbd> 關閉</span></div>
      </div>
    </div>
  )
}
