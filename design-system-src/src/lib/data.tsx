import { useMemo, type ReactNode } from 'react'
import { cx } from './basic'
import { Checkbox } from './form'
import { IconChevronLeft, IconChevronRight, IconSort, IconSortDown, IconSortUp, IconX } from './icons'

/* ───────── DataTable ───────── */
export type Column<T> = {
  key: string
  header: string
  render?: (row: T) => ReactNode
  /** 排序用的值（有給才可以排序） */
  sortValue?: (row: T) => string | number
  align?: 'left' | 'right'
  /** 手機卡片模式：主要欄位（放最上面、字大一點，不顯示欄名） */
  primary?: boolean
  /** 操作欄（手機卡片放最下面） */
  actions?: boolean
  width?: string | number
}
export type Sort = { key: string; dir: 'asc' | 'desc' } | null

export function DataTable<T>({ columns, rows, rowKey, caption, sort, onSort, selectable, selected, onSelect, empty, stack = true }: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  /** 表格標題（給螢幕閱讀器；畫面上可藏起來） */
  caption: string
  sort?: Sort
  onSort?: (s: Sort) => void
  selectable?: boolean
  selected?: string[]
  onSelect?: (keys: string[]) => void
  empty?: ReactNode
  /** 窄螢幕改成卡片（預設開啟） */
  stack?: boolean
}) {
  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col?.sortValue) return rows
    const v = col.sortValue
    return [...rows].sort((a, b) => { const x = v(a), y = v(b); const r = x < y ? -1 : x > y ? 1 : 0; return sort.dir === 'asc' ? r : -r })
  }, [rows, sort, columns])
  const sel = new Set(selected ?? [])
  const keys = sorted.map(rowKey)
  const all = keys.length > 0 && keys.every((k) => sel.has(k))
  const some = !all && keys.some((k) => sel.has(k))
  const toggle = (k: string) => { const n = new Set(sel); if (n.has(k)) n.delete(k); else n.add(k); onSelect?.([...n]) }
  const nextSort = (key: string): Sort => (!sort || sort.key !== key ? { key, dir: 'asc' } : sort.dir === 'asc' ? { key, dir: 'desc' } : null)
  return (
    <div className="eds-table-wrap">
      <table className={cx('eds-table', stack && 'eds-table--stack')}>
        <caption className="eds-sr-only">{caption}</caption>
        <thead>
          <tr>
            {selectable && <th className="is-check" scope="col"><Checkbox label={<span className="eds-sr-only">全選這一頁</span>} checked={all} indeterminate={some} onChange={() => onSelect?.(all ? [] : keys)} /></th>}
            {columns.map((c) => {
              const active = sort?.key === c.key
              const aria = active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : c.sortValue ? 'none' : undefined
              return (
                <th key={c.key} scope="col" className={cx(c.align === 'right' && 'is-num')} style={{ width: c.width }} aria-sort={aria}>
                  {c.sortValue && onSort ? (
                    <button type="button" className="eds-table__sort" data-active={active} onClick={() => onSort(nextSort(c.key))}>
                      {c.header}{active ? (sort!.dir === 'asc' ? <IconSortUp size={14} /> : <IconSortDown size={14} />) : <IconSort size={14} />}
                    </button>
                  ) : c.actions ? <span className="eds-sr-only">{c.header}</span> : c.header}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr className="eds-table__empty"><td colSpan={columns.length + (selectable ? 1 : 0)}>{empty}</td></tr>
          ) : sorted.map((r) => {
            const k = rowKey(r)
            return (
              <tr key={k} aria-selected={selectable ? sel.has(k) : undefined}>
                {selectable && <td className="is-check"><Checkbox label={<span className="eds-sr-only">選取</span>} checked={sel.has(k)} onChange={() => toggle(k)} /></td>}
                {columns.map((c) => (
                  <td key={c.key} data-label={c.header} className={cx(c.align === 'right' && 'is-num', c.primary && 'is-primary', c.actions && 'is-actions')}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? '')}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** 批次操作列：選了資料才出現 */
export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  if (!count) return null
  return (
    <div className="eds-bulkbar" role="region" aria-label="批次操作">
      <span aria-live="polite">已選 {count} 筆</span>
      <button type="button" className="eds-btn eds-btn--ghost eds-btn--sm" onClick={onClear}>取消選取</button>
      <div className="eds-btn-group">{children}</div>
    </div>
  )
}

/* ───────── Pagination ───────── */
function pages(cur: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const s = new Set([1, total, cur, cur - 1, cur + 1])
  const list = [...s].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  list.forEach((n, i) => { if (i && n - list[i - 1] > 1) out.push('…'); out.push(n) })
  return out
}
export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const last = Math.max(1, Math.ceil(total / pageSize))
  const from = total ? (page - 1) * pageSize + 1 : 0
  const to = Math.min(total, page * pageSize)
  return (
    <nav className="eds-pager" aria-label="分頁">
      <span aria-live="polite">第 {from}–{to} 筆，共 {total} 筆</span>
      <ul className="eds-pager__pages">
        <li><button type="button" className="eds-pager__btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="上一頁"><IconChevronLeft size={16} /></button></li>
        {pages(page, last).map((n, i) => n === '…'
          ? <li key={'g' + i} className="eds-pager__gap" aria-hidden>…</li>
          : <li key={n}><button type="button" className="eds-pager__btn" aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)} aria-label={`第 ${n} 頁`}>{n}</button></li>)}
        <li><button type="button" className="eds-pager__btn" disabled={page >= last} onClick={() => onPage(page + 1)} aria-label="下一頁"><IconChevronRight size={16} /></button></li>
      </ul>
    </nav>
  )
}

/* ───────── FilterBar ───────── */
export function FilterBar({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <form className="eds-filters" role="search" onSubmit={(e) => e.preventDefault()}>
      {children}
      {actions && <div className="eds-filters__actions">{actions}</div>}
    </form>
  )
}
/** 目前套用的篩選條件：一個條件一顆，點 × 拿掉 */
export function FilterChips({ items, onRemove, onClear }: { items: { key: string; label: string }[]; onRemove: (key: string) => void; onClear: () => void }) {
  if (!items.length) return null
  return (
    <div className="eds-chips">
      <span>篩選條件：</span>
      {items.map((c) => <button key={c.key} type="button" className="eds-chip" onClick={() => onRemove(c.key)} aria-label={`移除篩選：${c.label}`}>{c.label}<IconX size={14} /></button>)}
      <button type="button" className="eds-btn eds-btn--ghost eds-btn--sm" onClick={onClear}>全部清除</button>
    </div>
  )
}
