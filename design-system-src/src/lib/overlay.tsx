import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, cx } from './basic'
import { IconCheckCircle, IconInfo, IconX, IconXCircle } from './icons'

/* ───────── Modal ───────── */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
/**
 * 對話框：開啟時焦點移進來、Tab 只在框內循環、Esc 或點背景關閉，關閉後焦點回到原本的按鈕。
 * 手機上改成從底部滑出的面板，按鈕撐滿寬度。
 */
export function Modal({ open, onClose, title, children, footer, size = 'md', closeOnBackdrop = true }: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; size?: 'md' | 'lg'; closeOnBackdrop?: boolean
}) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<Element | null>(null)
  useEffect(() => {
    if (!open) return
    last.current = document.activeElement
    const t = window.setTimeout(() => { const f = box.current?.querySelector<HTMLElement>('[data-autofocus]') ?? box.current?.querySelector<HTMLElement>(FOCUSABLE); f?.focus() }, 20)
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { clearTimeout(t); document.body.style.overflow = prev; (last.current as HTMLElement | null)?.focus?.() }
  }, [open])
  if (!open) return null
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    if (e.key === 'Tab' && box.current) {
      const els = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)]; if (!els.length) return
      const a = els[0], z = els[els.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
  }
  return createPortal(
    <div className="eds eds-overlay" onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose() }} onKeyDown={onKey}>
      <div ref={box} className={cx('eds-modal', size === 'lg' && 'eds-modal--lg')} role="dialog" aria-modal="true" aria-labelledby={id + '-t'}>
        <div className="eds-modal__head">
          <h2 className="eds-modal__title" id={id + '-t'}>{title}</h2>
          <button type="button" className="eds-modal__x" onClick={onClose} aria-label="關閉"><IconX size={18} /></button>
        </div>
        <div className="eds-modal__body">{children}</div>
        {footer && <div className="eds-modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** 確認對話框：刪除、退回這類做了就回不去的動作，按鈕寫出動作本身（「確定退回」而不是「確定」） */
export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel, danger, loading }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: ReactNode; children: ReactNode; confirmLabel: string; danger?: boolean; loading?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="secondary" onClick={onClose}>取消</Button><Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button></>}>
      {children}
    </Modal>
  )
}

/* ───────── Toast ───────── */
type Toast = { id: number; tone: 'success' | 'danger' | 'info'; text: string; action?: { label: string; run: () => void } }
const Ctx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(Ctx)
const T_ICON = { success: IconCheckCircle, danger: IconXCircle, info: IconInfo }
/** 提示訊息：右下角（手機在底部），4 秒後自動消失；滑鼠停在上面時不會消失；有「復原」時多留 2 秒 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const n = useRef(0)
  const timers = useRef(new Map<number, number>())
  const drop = useCallback((id: number) => { setList((l) => l.filter((t) => t.id !== id)); const h = timers.current.get(id); if (h) clearTimeout(h); timers.current.delete(id) }, [])
  const arm = useCallback((id: number, ms: number) => { timers.current.set(id, window.setTimeout(() => drop(id), ms)) }, [drop])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++n.current
    setList((l) => [...l.slice(-2), { ...t, id }])
    arm(id, t.action ? 6000 : 4000)
  }, [arm])
  return (
    <Ctx.Provider value={push}>
      {children}
      {createPortal(
        <div className="eds eds-toasts" aria-live="polite" aria-relevant="additions">
          {list.map((t) => {
            const I = T_ICON[t.tone]
            return (
              <div key={t.id} className={cx('eds-toast', `eds-toast--${t.tone}`)} role={t.tone === 'danger' ? 'alert' : 'status'}
                onMouseEnter={() => { const h = timers.current.get(t.id); if (h) clearTimeout(h) }} onMouseLeave={() => arm(t.id, 2500)}>
                <I size={18} />
                <span>{t.text}</span>
                <span style={{ display: 'flex', gap: 10 }}>
                  {t.action && <button type="button" onClick={() => { t.action!.run(); drop(t.id) }}>{t.action.label}</button>}
                  <button type="button" onClick={() => drop(t.id)} aria-label="關閉"><IconX size={14} /></button>
                </span>
              </div>
            )
          })}
        </div>,
        document.body,
      )}
    </Ctx.Provider>
  )
}
