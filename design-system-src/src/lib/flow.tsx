import { useId, useRef, type ReactNode } from 'react'
import { cx } from './basic'
import { IconCheck, IconClock, IconSend, IconUndo, IconX } from './icons'

/* ───────── Stepper（申請進度）───────── */
export type Step = { label: string; meta?: string }
/**
 * current：目前在第幾步（0 起算）；returned：目前這一步被退回（顯示紅色、念出「退回」）。
 * responsive：手機改成直的
 */
export function Stepper({ steps, current, returned, responsive = true, label = '申請進度' }: { steps: Step[]; current: number; returned?: boolean; responsive?: boolean; label?: string }) {
  return (
    <ol className={cx('eds-stepper', responsive && 'eds-stepper--responsive')} aria-label={label}>
      {steps.map((s, i) => {
        const st = i < current ? 'done' : i === current ? (returned ? 'returned' : 'current') : 'todo'
        const sr = st === 'done' ? '已完成' : st === 'current' ? '目前步驟' : st === 'returned' ? '已退回' : '尚未開始'
        return (
          <li key={i} className={cx('eds-step', `eds-step--${st}`)} aria-current={i === current ? 'step' : undefined}>
            <span className="eds-step__mark" aria-hidden>{st === 'done' ? <IconCheck size={16} /> : st === 'returned' ? <IconX size={16} /> : i + 1}</span>
            <span className="eds-step__text">
              <span className="eds-step__label">{s.label}<span className="eds-sr-only">（{sr}）</span></span>
              {s.meta && <span className="eds-step__meta" style={{ display: 'block' }}>{s.meta}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/* ───────── Timeline（審核紀錄）───────── */
export type LogItem = { kind: 'submit' | 'approve' | 'return' | 'waiting' | 'note'; who: string; role?: string; action: string; time?: string; note?: string }
const LOG_ICON = { submit: IconSend, approve: IconCheck, return: IconUndo, waiting: IconClock, note: IconSend }
export function Timeline({ items, label = '審核紀錄' }: { items: LogItem[]; label?: string }) {
  return (
    <ol className="eds-timeline" aria-label={label}>
      {items.map((it, i) => {
        const I = LOG_ICON[it.kind]
        return (
          <li key={i} className={cx('eds-tl', `eds-tl--${it.kind}`)}>
            <span className="eds-tl__icon" aria-hidden><I size={15} /></span>
            <div>
              <div className="eds-tl__head">
                <span className="eds-tl__who">{it.who}</span>
                {it.role && <span className="eds-tl__role">{it.role}</span>}
                {it.time && <time className="eds-tl__time">{it.time}</time>}
              </div>
              <p className="eds-tl__action">{it.action}</p>
              {it.note && <p className="eds-tl__note">{it.note}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/* ───────── Tabs ───────── */
export type TabItem = { id: string; label: ReactNode; count?: number; panel: ReactNode }
/** 鍵盤：左右鍵切換、Home／End 到頭尾（WAI-ARIA Tabs） */
export function Tabs({ items, value, onChange, label }: { items: TabItem[]; value: string; onChange: (id: string) => void; label: string }) {
  const base = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const idx = Math.max(0, items.findIndex((t) => t.id === value))
  const go = (i: number) => { const n = (i + items.length) % items.length; onChange(items[n].id); refs.current[n]?.focus() }
  return (
    <div className="eds-tabs">
      <div className="eds-tabs__list" role="tablist" aria-label={label}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1) }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1) }
          else if (e.key === 'Home') { e.preventDefault(); go(0) }
          else if (e.key === 'End') { e.preventDefault(); go(items.length - 1) }
        }}>
        {items.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el }} type="button" role="tab" id={`${base}-t-${t.id}`} aria-controls={`${base}-p-${t.id}`}
            aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} className="eds-tabs__tab" onClick={() => onChange(t.id)}>
            {t.label}{t.count !== undefined && <span className="eds-tabs__count">{t.count}</span>}
          </button>
        ))}
      </div>
      {items.map((t) => t.id === value && (
        <div key={t.id} role="tabpanel" id={`${base}-p-${t.id}`} aria-labelledby={`${base}-t-${t.id}`} tabIndex={0} className="eds-tabs__panel">{t.panel}</div>
      ))}
    </div>
  )
}
