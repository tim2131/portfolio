import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { IconMenu, IconX } from '../lib'
import { useRoute } from './kit'
import { A11y, Color, Home, Principles, Space, Type } from './pages/foundations'
import { COMPONENTS } from './pages/components'
import { ApplyPattern, DetailPattern, ListPattern, Resources } from './pages/patterns'
import { Playground } from './pages/playground'
import { Changelog, References } from './pages/about'
import { SearchDialog, type SearchItem } from './search'
import { Toc } from './toc'

export const VERSION = '1.0.0'
export const UPDATED = '2026-12-21'
type Item = { path: string; label: string; en?: string; keys?: string; el: () => ReactNode }
const NAV: { group: string; items: Item[] }[] = [
  { group: '開始', items: [
    { path: '/', label: '總覽', keys: '首頁 介紹 overview', el: () => <Home /> },
    { path: '/principles', label: '設計原則', en: 'Principles', keys: '原則 為什麼', el: () => <Principles /> },
    { path: '/a11y', label: '無障礙（AA）', en: 'Accessibility', keys: 'wcag 對比 鍵盤 螢幕閱讀器 aria', el: () => <A11y /> },
    { path: '/references', label: '參考的設計系統', en: 'References', keys: 'gov.uk carbon atlassian primer polaris 比較', el: () => <References /> },
  ] },
  { group: '基礎', items: [
    { path: '/color', label: '色彩與學校主題', en: 'Color', keys: '顏色 色票 主色 狀態色 中性色 token 變數 對比 主題 校色', el: () => <Color /> },
    { path: '/type', label: '字級', en: 'Typography', keys: '字體 字型 文字 行高 noto', el: () => <Type /> },
    { path: '/space', label: '間距、圓角與陰影', en: 'Spacing', keys: '間距 圓角 陰影 radius shadow', el: () => <Space /> },
  ] },
  { group: '元件', items: COMPONENTS.map((c) => ({ path: '/components/' + c.slug, label: c.name, en: c.en, keys: c.slug, el: c.render })) },
  { group: '模式', items: [
    { path: '/patterns/apply', label: '申請表單', en: 'Apply form', keys: '表單 送出 驗證 錯誤', el: () => <ApplyPattern /> },
    { path: '/patterns/list', label: '審核清單', en: 'Review list', keys: '清單 表格 批次 篩選', el: () => <ListPattern /> },
    { path: '/patterns/detail', label: '審核詳情', en: 'Review detail', keys: '詳情 核准 退回', el: () => <DetailPattern /> },
  ] },
  { group: '示範', items: [{ path: '/playground', label: '線上試用：請假審核', en: 'Playground', keys: '試用 請假 審核 demo 學生 導師 系辦', el: () => <Playground /> }] },
  { group: '資源', items: [
    { path: '/resources', label: 'Figma 與程式碼', en: 'Resources', keys: 'figma 程式 安裝 react', el: () => <Resources /> },
    { path: '/changelog', label: '版本紀錄', en: 'Changelog', keys: '版本 更新', el: () => <Changelog /> },
  ] },
]
const FLAT = NAV.flatMap((g) => g.items)
const WIDE = new Set(['/', '/playground', '/patterns/list'])
const THEMES = [{ id: 'teal', name: '深青藍', c: '#1F5F74' }, { id: 'green', name: '墨綠', c: '#2F5D3A' }, { id: 'wine', name: '酒紅', c: '#7A2E3A' }]
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

export function App() {
  const route = useRoute()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('eds-theme') || 'teal' } catch { return 'teal' } })
  useEffect(() => { document.documentElement.dataset.edsTheme = theme; try { localStorage.setItem('eds-theme', theme) } catch { /* 忽略 */ } }, [theme])
  useEffect(() => setMenu(false), [route])
  // 快捷鍵：⌘K／Ctrl+K，或在不是輸入框的地方按「/」
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearch(true) }
      else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); setSearch(true) }
    }
    addEventListener('keydown', on); return () => removeEventListener('keydown', on)
  }, [])
  const items: SearchItem[] = useMemo(() => NAV.flatMap((g) => g.items.map((it) => ({ path: it.path, label: it.label, group: g.group, en: it.en, keys: it.keys }))), [])
  const i = Math.max(0, FLAT.findIndex((x) => x.path === route))
  const cur = FLAT[i], prev = FLAT[i - 1], next = FLAT[i + 1]
  const wide = WIDE.has(cur.path)
  const top = (...ps: string[]) => (ps.some((p) => route === p || (p !== '/' && route.startsWith(p))) ? 'page' : undefined)
  const comps = NAV.find((g) => g.group === '元件')!.items
  return (
    <>
      <a className="d-skip" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>跳到主要內容</a>
      <header className="d-head">
        <a className="d-brand" href="#/"><b>教育機構系統設計規範</b><span>EDS · TIM TSAI<em>v{VERSION}</em></span></a>
        <nav aria-label="主選單">
          <a href="#/principles" aria-current={top('/principles', '/a11y', '/references', '/color', '/type', '/space')}>規範</a>
          <a href="#/components/button" aria-current={top('/components')}>元件</a>
          <a href="#/patterns/apply" aria-current={top('/patterns')}>模式</a>
          <a href="#/playground" aria-current={top('/playground')}>線上試用</a>
          <a href="#/resources" aria-current={top('/resources', '/changelog')}>資源</a>
        </nav>
        <button type="button" className="d-find" onClick={() => setSearch(true)} aria-label="搜尋文件" aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <span className="t">搜尋</span><kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <div className="d-theme" role="group" aria-label="學校主題">
          <span>主題</span>
          {THEMES.map((t) => <button key={t.id} type="button" className="sw" style={{ background: t.c }} aria-pressed={theme === t.id} aria-label={`主題：${t.name}`} title={t.name} onClick={() => setTheme(t.id)} />)}
        </div>
        <a className="d-back" href="../">回作品集</a>
        <button type="button" className="d-menu" aria-expanded={menu} aria-controls="d-side" aria-label={menu ? '關閉選單' : '打開選單'} onClick={() => setMenu(!menu)}>{menu ? <IconX size={22} /> : <IconMenu size={22} />}</button>
      </header>
      <div className="d-shell">
        <aside id="d-side" className={`d-side${menu ? ' open' : ''}`} aria-label="文件目錄">
          {NAV.map((g) => (
            <div key={g.group}>
              <h4>{g.group}</h4>
              {g.items.map((it) => <a key={it.path} href={'#' + it.path} aria-current={it.path === cur.path ? 'page' : undefined}>{it.label}{it.en && <small>{it.en}</small>}</a>)}
            </div>
          ))}
          <div className="d-side__theme" role="group" aria-label="學校主題（選單內）">
            <h4>學校主題</h4>
            <div>{THEMES.map((t) => <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}><i style={{ background: t.c }} />{t.name}</button>)}</div>
          </div>
          <div className="d-side__foot"><a href="../">← 回作品集</a></div>
        </aside>
        {menu && <div className="d-scrim" onClick={() => setMenu(false)} />}
        <main className="d-main" id="main-content" tabIndex={-1}>
          <div className={`d-content${wide ? ' is-wide' : ''}`}>
            <div className="d-body">
              {cur.el()}
              <nav className="d-pager" aria-label="上一頁／下一頁">
                {prev ? <a href={'#' + prev.path}><small>上一頁</small><b>{prev.label}</b></a> : <span />}
                {next ? <a href={'#' + next.path} className="nx"><small>下一頁</small><b>{next.label}</b></a> : <span />}
              </nav>
            </div>
            {!wide && <aside className="d-rail"><Toc route={route} /></aside>}
          </div>
        </main>
      </div>
      <footer className="d-foot">
        <div className="d-foot__in">
          <div className="d-foot__brand">
            <b>教育機構系統設計規範</b>
            <span>EDS · Education Design System</span>
            <p>給學校與公部門系統用的設計規範與 React 元件庫：申請、審核、表格與狀態。<span className="d-keep">畫面中的人名與資料皆為虛構，</span><span className="d-keep">以 AI 協作開發。</span></p>
          </div>
          <nav className="d-foot__cols" aria-label="頁尾連結">
            <div><h2>規範</h2><a href="#/principles">設計原則</a><a href="#/a11y">無障礙（AA）</a><a href="#/color">色彩與學校主題</a><a href="#/type">字級</a><a href="#/space">間距、圓角與陰影</a></div>
            <div><h2>元件</h2>{comps.slice(0, 5).map((c) => <a key={c.path} href={'#' + c.path}>{c.label}</a>)}<a href="#/components/button">全部 {comps.length} 個元件 →</a></div>
            <div><h2>模式與示範</h2><a href="#/patterns/apply">申請表單</a><a href="#/patterns/list">審核清單</a><a href="#/patterns/detail">審核詳情</a><a href="#/playground">線上試用：請假審核</a></div>
            <div><h2>資源</h2><a href="#/resources">Figma 與程式碼</a><a href="#/references">參考的設計系統</a><a href="#/changelog">版本紀錄</a><a href="../">蔡岳樺作品集</a></div>
          </nav>
        </div>
        <div className="d-foot__bar">
          <span>© {new Date().getFullYear()} 蔡岳樺 Tim Tsai</span>
          <span>v{VERSION}・更新於 {UPDATED}</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>回到頁首 ↑</button>
        </div>
      </footer>
      <SearchDialog open={search} onClose={() => setSearch(false)} items={items} />
    </>
  )
}
