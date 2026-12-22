import { cloneElement, isValidElement, useId, useRef, useState, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cx } from './basic'
import { IconAlert, IconFile, IconSearch, IconUpload, IconX } from './icons'

/**
 * Field：標籤、必填、說明、錯誤訊息的外框。子元素（TextInput、Select…）自動接上 id 與 aria 屬性：
 * 標籤點了會聚焦、錯誤訊息會被螢幕閱讀器念出來。
 */
export function Field({ label, required, optional, help, error, children, className, grow }: {
  label: ReactNode; required?: boolean; optional?: boolean; help?: ReactNode; error?: ReactNode; children: ReactElement; className?: string; grow?: boolean
}) {
  const id = useId()
  const helpId = help ? id + '-help' : undefined
  const errId = error ? id + '-err' : undefined
  const describedBy = [errId, helpId].filter(Boolean).join(' ') || undefined
  const child = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, 'aria-required': required || undefined, required })
    : children
  return (
    <div className={cx('eds-field', grow && 'eds-field--grow', className)}>
      <label className="eds-field__label" htmlFor={id}>
        {label}{required && <span className="eds-field__req" aria-hidden>*</span>}{optional && <span className="eds-field__opt">選填</span>}
      </label>
      {child}
      {error && <p className="eds-field__error" id={errId}><IconAlert size={14} />{error}</p>}
      {help && <p className="eds-field__help" id={helpId}>{help}</p>}
    </div>
  )
}

export function TextInput({ className, search, ...rest }: InputHTMLAttributes<HTMLInputElement> & { search?: boolean }) {
  const el = <input className={cx('eds-input', className)} {...rest} />
  if (!search) return el
  return <div className="eds-input-wrap"><IconSearch size={16} />{el}</div>
}
export function Select({ className, options, placeholder, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[]; placeholder?: string }) {
  return (
    <select className={cx('eds-select', className)} {...rest}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}
export function Textarea({ className, maxLength, value, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const n = typeof value === 'string' ? value.length : 0
  return (
    <>
      <textarea className={cx('eds-textarea', className)} maxLength={maxLength} value={value} {...rest} />
      {maxLength && <span className="eds-count" aria-live="polite">{n} / {maxLength}</span>}
    </>
  )
}
export function Checkbox({ label, hint, indeterminate, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode; hint?: ReactNode; indeterminate?: boolean }) {
  return (
    <label className="eds-check">
      <input type="checkbox" ref={(el) => { if (el) el.indeterminate = !!indeterminate }} {...rest} />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  )
}
export function RadioGroup<T extends string>({ legend, name, value, onChange, options, column }: {
  legend: ReactNode; name: string; value: T | ''; onChange: (v: T) => void; options: { value: T; label: ReactNode; hint?: ReactNode; disabled?: boolean }[]; column?: boolean
}) {
  return (
    <fieldset className={cx('eds-choices', column && 'eds-choices--col')}>
      <legend>{legend}</legend>
      {options.map((o) => (
        <label className="eds-check" key={o.value}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span>{o.label}{o.hint && <small>{o.hint}</small>}</span>
        </label>
      ))}
    </fieldset>
  )
}

/** 附件上傳：可拖曳或點選；只在畫面上列出檔名與大小（示範不會真的上傳） */
export type UploadItem = { name: string; size: number }
const fmt = (b: number) => (b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB')
export function FileUpload({ files, onChange, accept = '.pdf,.jpg,.jpeg,.png', maxMB = 5, hint }: { files: UploadItem[]; onChange: (f: UploadItem[]) => void; accept?: string; maxMB?: number; hint?: ReactNode }) {
  const ref = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [err, setErr] = useState('')
  const add = (list: FileList | null) => {
    if (!list) return
    const ok: UploadItem[] = []; let bad = ''
    for (const f of Array.from(list)) { if (f.size > maxMB * 1024 * 1024) bad = `「${f.name}」超過 ${maxMB} MB`; else ok.push({ name: f.name, size: f.size }) }
    setErr(bad); onChange([...files, ...ok])
  }
  return (
    <div className="eds-upload">
      <label className={cx('eds-upload__drop', over && 'is-over')}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}>
        <IconUpload size={22} />
        <span><b>選擇檔案</b>或拖曳到這裡</span>
        <span className="eds-field__help">{hint ?? `PDF、JPG、PNG，單檔 ${maxMB} MB 以內`}</span>
        <input ref={ref} type="file" className="eds-sr-only" accept={accept} multiple onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </label>
      {err && <p className="eds-field__error" role="alert"><IconAlert size={14} />{err}</p>}
      {files.length > 0 && (
        <ul className="eds-upload__list">
          {files.map((f, i) => (
            <li key={f.name + i} className="eds-upload__item">
              <IconFile size={16} /><span>{f.name}</span><small>{fmt(f.size)}</small>
              <button type="button" className="eds-alert__close" style={{ margin: 0 }} aria-label={`移除 ${f.name}`} onClick={() => onChange(files.filter((_, k) => k !== i))}><IconX size={14} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
