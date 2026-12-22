import { useEffect, useState, type ReactNode } from 'react'
import { useToast } from '../lib'

/* 網址路由：#/components/button 這種寫法，放在任何子路徑都能開 */
export function useRoute() {
  const get = () => (location.hash.replace(/^#/, '') || '/').split('?')[0]
  const [r, set] = useState(get)
  useEffect(() => { const on = () => { set(get()); window.scrollTo(0, 0) }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  return r
}

/* 簡單的語法上色（只處理 JSX 範例會用到的幾種） */
function hl(src: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|(<\/?[A-Z][A-Za-z.]*|\/?>)|\b(const|let|return|import|from|export|function|true|false|null)\b/g
  let last = 0; let m: RegExpExecArray | null; let i = 0
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index))
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 't' : 'k'
    out.push(<span key={i++} className={cls}>{m[0]}</span>)
    last = m.index + m[0].length
  }
  out.push(src.slice(last))
  return out
}
export function Code({ children }: { children: string }) {
  return <pre className="d-code"><code>{hl(children.trim())}</code></pre>
}

export function Demo({ title, code, children, bg = 'soft' }: { title?: string; code?: string; children: ReactNode; bg?: 'soft' | 'white' | 'grid' }) {
  const [tab, setTab] = useState<'p' | 'c'>('p')
  const toast = useToast()
  return (
    <div className="d-demo">
      <div className="d-demo__bar" role="tablist" aria-label={title ? `${title}：預覽或程式碼` : '預覽或程式碼'}>
        <button type="button" role="tab" aria-selected={tab === 'p'} onClick={() => setTab('p')}>預覽</button>
        {code && <button type="button" role="tab" aria-selected={tab === 'c'} onClick={() => setTab('c')}>程式碼</button>}
        <span className="sp" />
        {title && <span className="d-demo__title">{title}</span>}
        {code && tab === 'c' && (
          <button type="button" onClick={() => { navigator.clipboard?.writeText(code.trim()).then(() => toast({ tone: 'success', text: '已複製程式碼' }), () => toast({ tone: 'danger', text: '沒有複製成功，請手動選取' })) }}>複製</button>
        )}
      </div>
      {tab === 'p' ? <div className={`d-stage eds${bg === 'white' ? ' d-stage--white' : bg === 'grid' ? ' d-stage--grid' : ''}`}>{children}</div> : <Code>{code!}</Code>}
    </div>
  )
}

export type Prop = [name: string, type: string, def: string, desc: string]
export function Props({ rows }: { rows: Prop[] }) {
  return (
    <div className="d-table-wrap">
      <table className="d-table d-table--stack">
        <thead><tr><th>屬性</th><th>型別</th><th>預設</th><th>說明</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td data-label="屬性"><code>{r[0]}</code></td><td data-label="型別"><code>{r[1]}</code></td><td data-label="預設">{r[2] ? <code>{r[2]}</code> : '—'}</td><td data-label="說明">{r[3]}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

export function DoDont({ doArt, doText, dontArt, dontText }: { doArt: ReactNode; doText: ReactNode; dontArt: ReactNode; dontText: ReactNode }) {
  return (
    <div className="d-dd">
      <div className="d-do"><div className="d-dd__art eds">{doArt}</div><div className="d-dd__txt"><b>建議</b>{doText}</div></div>
      <div className="d-dont"><div className="d-dd__art eds">{dontArt}</div><div className="d-dd__txt"><b>避免</b>{dontText}</div></div>
    </div>
  )
}

export function Page({ kicker, title, lead, children, wide }: { kicker: string; title: string; lead?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => { document.title = `${title}｜教育機構系統設計規範 EDS` }, [title])
  return (
    <article className={`d-page${wide ? ' d-page--wide' : ''}`}>
      <p className="d-kicker">{kicker}</p>
      <h1 className="d-h1">{title}</h1>
      {lead && <p className="d-lead">{lead}</p>}
      {children}
    </article>
  )
}
export const H2 = ({ children, id }: { children: ReactNode; id?: string }) => <h2 className="d-h2" id={id}>{children}</h2>
export const H3 = ({ children }: { children: ReactNode }) => <h3 className="d-h3">{children}</h3>
export const P = ({ children }: { children: ReactNode }) => <p className="d-p">{children}</p>
