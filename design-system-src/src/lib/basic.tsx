import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { IconAlert, IconCheckCircle, IconInfo, IconX, IconXCircle } from './icons'

const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')
export { cx }

/* ───────── Button ───────── */
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  block?: boolean
  icon?: ReactNode
  /** 只有圖示的按鈕一定要給 label（螢幕閱讀器念這段文字） */
  label?: string
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, block, icon, label, className, children, disabled, type = 'button', ...rest }, ref,
) {
  const iconOnly = !children && !!icon
  return (
    <button
      ref={ref}
      type={type}
      className={cx('eds-btn', `eds-btn--${variant}`, size !== 'md' && `eds-btn--${size}`, block && 'eds-btn--block', iconOnly && 'eds-btn--icon', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      {...rest}
    >
      {loading ? <span className="eds-btn__spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})
export const ButtonGroup = ({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div className={cx('eds-btn-group', className)} {...rest}>{children}</div>

/* ───────── StatusTag ───────── */
export type Status = 'draft' | 'pending' | 'reviewing' | 'approved' | 'returned' | 'withdrawn'
export const STATUS_LABEL: Record<Status, string> = { draft: '草稿', pending: '待審核', reviewing: '審核中', approved: '已通過', returned: '退回補件', withdrawn: '已撤回' }
export function StatusTag({ status, label, size = 'md' }: { status: Status; label?: string; size?: 'sm' | 'md' }) {
  return <span className={cx('eds-tag', `eds-tag--${status}`, size === 'sm' && 'eds-tag--sm')}><span className="eds-tag__dot" aria-hidden />{label ?? STATUS_LABEL[status]}</span>
}

/* ───────── Card ───────── */
export function Card({ title, actions, footer, children, className, bodyClass, ...rest }: Omit<HTMLAttributes<HTMLElement>, 'title'> & { title?: ReactNode; actions?: ReactNode; footer?: ReactNode; bodyClass?: string }) {
  return (
    <section className={cx('eds-card', className)} {...rest}>
      {(title || actions) && <header className="eds-card__head">{title && <h3 className="eds-card__title">{title}</h3>}{actions}</header>}
      <div className={cx('eds-card__body', bodyClass)}>{children}</div>
      {footer && <footer className="eds-card__foot">{footer}</footer>}
    </section>
  )
}
export function StatCard({ label, value, unit, hint, tone }: { label: string; value: ReactNode; unit?: string; hint?: ReactNode; tone?: 'warn' }) {
  return (
    <div className={cx('eds-card', 'eds-stat', tone && `eds-stat--${tone}`)}>
      <span className="eds-stat__label">{label}</span>
      <span className="eds-stat__value">{value}{unit && <small>{unit}</small>}</span>
      {hint && <span className="eds-stat__hint">{hint}</span>}
    </div>
  )
}

/* ───────── PageHeader / Breadcrumb ───────── */
export type Crumb = { label: string; href?: string }
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="目前位置">
      <ol className="eds-crumb">
        {items.map((c, i) => <li key={i}>{i === items.length - 1 ? <span aria-current="page">{c.label}</span> : <a href={c.href ?? '#'}>{c.label}</a>}</li>)}
      </ol>
    </nav>
  )
}
export function PageHeader({ title, desc, crumbs, actions }: { title: ReactNode; desc?: ReactNode; crumbs?: Crumb[]; actions?: ReactNode }) {
  return (
    <div className="eds-pagehead">
      <div style={{ minWidth: 0 }}>
        {crumbs && <Breadcrumb items={crumbs} />}
        <h1 className="eds-pagehead__title">{title}</h1>
        {desc && <p className="eds-pagehead__desc">{desc}</p>}
      </div>
      {actions && <div className="eds-btn-group">{actions}</div>}
    </div>
  )
}

/* ───────── Alert ───────── */
const ALERT_ICON = { info: IconInfo, success: IconCheckCircle, warning: IconAlert, danger: IconXCircle }
export function Alert({ tone = 'info', title, children, onClose }: { tone?: 'info' | 'success' | 'warning' | 'danger'; title?: ReactNode; children?: ReactNode; onClose?: () => void }) {
  const I = ALERT_ICON[tone]
  // 錯誤與警告要馬上念出來；一般提示不打斷
  return (
    <div className={cx('eds-alert', `eds-alert--${tone}`)} role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}>
      <I size={18} />
      <div className="eds-alert__body">{title && <strong className="eds-alert__title" style={{ color: 'inherit' }}>{title}</strong>}<span style={{ color: 'var(--eds-n-800)' }}>{children}</span></div>
      {onClose ? <button type="button" className="eds-alert__close" onClick={onClose} aria-label="關閉提示"><IconX size={16} /></button> : <span />}
    </div>
  )
}

/* ───────── EmptyState ───────── */
export function EmptyState({ icon, title, desc, actions }: { icon?: ReactNode; title: ReactNode; desc?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="eds-empty">
      {icon && <div className="eds-empty__art" aria-hidden>{icon}</div>}
      <p className="eds-empty__title">{title}</p>
      {desc && <p className="eds-empty__desc">{desc}</p>}
      {actions && <div className="eds-btn-group">{actions}</div>}
    </div>
  )
}

/* ───────── Segmented（身分切換、檢視切換）───────── */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; label: string }) {
  const move = (dir: number) => {
    const i = options.findIndex((o) => o.value === value)
    const n = options[(i + dir + options.length) % options.length]
    onChange(n.value)
  }
  return (
    <div className="eds-seg" role="radiogroup" aria-label={label}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(1) } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(-1) } }}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

/* ───────── DescriptionList ───────── */
export function DescriptionList({ items }: { items: [ReactNode, ReactNode][] }) {
  return <dl className="eds-dl">{items.map(([k, v], i) => <div key={i} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}
