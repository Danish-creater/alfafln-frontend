import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { setLang } from '../i18n'

/* ---------- form fields ---------- */
type FieldProps = { label: string; error?: string; hint?: string }

export function Input({ label, error, hint, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <label className={`field${error ? ' bad' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <input id={id} aria-invalid={!!error} {...rest} />
      {error ? <small className="err">{error}</small> : hint ? <small className="hint">{hint}</small> : null}
    </label>
  )
}

export function TextArea({ label, error, hint, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <label className={`field wide${error ? ' bad' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <textarea id={id} aria-invalid={!!error} rows={3} {...rest} />
      {error ? <small className="err">{error}</small> : hint ? <small className="hint">{hint}</small> : null}
    </label>
  )
}

/** "⋯" button that opens a short list of row actions (keeps table rows tidy). */
export function RowMenu({ items, label = '⋯' }: { items: { label: string; onClick: () => void; danger?: boolean }[]; label?: string }) {
  // fixed position, so the list is never cut off by a scrolling table
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const open = pos !== null
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      const n = e.target as Node
      if (ref.current?.contains(n) || list.current?.contains(n)) return
      setPos(null)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPos(null) }
    const gone = () => setPos(null)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    window.addEventListener('scroll', gone, true)
    window.addEventListener('resize', gone)
    return () => {
      document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', gone, true); window.removeEventListener('resize', gone)
    }
  }, [open])
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (open) return setPos(null)
    const r = e.currentTarget.getBoundingClientRect()
    const h = items.length * 44 + 12
    const top = r.bottom + 6 + h > window.innerHeight ? Math.max(8, r.top - 6 - h) : r.bottom + 6
    setPos({ top, left: Math.max(8, Math.min(r.right - 200, window.innerWidth - 208)) })
  }
  return (
    <div className="rowmenu" ref={ref}>
      <button type="button" className="btn ghost small icon" aria-haspopup="menu" aria-expanded={open} aria-label="More" onClick={toggle}>{label}</button>
      {pos && createPortal(
        <div className="rowmenu-list" role="menu" ref={list} style={{ top: pos.top, left: pos.left }}>
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" className={it.danger ? 'danger' : ''} onClick={() => { setPos(null); it.onClick() }}>{it.label}</button>
          ))}
        </div>, document.body,
      )}
    </div>
  )
}

export function Password({ label, error, hint, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const [show, setShow] = useState(false)
  const { i18n } = useTranslation()
  return (
    <label className={`field${error ? ' bad' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <span className="pw">
        <input id={id} type={show ? 'text' : 'password'} aria-invalid={!!error} {...rest} style={{ paddingRight: 64 }} />
        <button type="button" onClick={() => setShow((s) => !s)}>{show ? (i18n.language === 'hi' ? 'छिपाएँ' : 'Hide') : i18n.language === 'hi' ? 'दिखाएँ' : 'Show'}</button>
      </span>
      {error ? <small className="err">{error}</small> : hint ? <small className="hint">{hint}</small> : null}
    </label>
  )
}

export function Select({ label, error, hint, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  const id = useId()
  return (
    <label className={`field${error ? ' bad' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <select id={id} aria-invalid={!!error} {...rest}>{children}</select>
      {error ? <small className="err">{error}</small> : hint ? <small className="hint">{hint}</small> : null}
    </label>
  )
}

export function LangToggle({ className = 'btn ghost small' }: { className?: string }) {
  const { i18n, t } = useTranslation()
  return (
    <button type="button" className={className} onClick={() => setLang(i18n.language === 'hi' ? 'en' : 'hi')}>
      {t('common.language')}
    </button>
  )
}

/* ---------- modal ---------- */
export function Modal({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    ref.current?.querySelector<HTMLElement>('input,select,textarea,button')?.focus()
    return () => removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <header>
          <h2>{title}</h2>
          <button className="btn ghost small" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  )
}

export function Confirm({ text, onYes, onNo, danger, yesLabel }: { text: string; onYes: () => void; onNo: () => void; danger?: boolean; yesLabel?: string }) {
  const { t } = useTranslation()
  return (
    <Modal title={t('common.confirm')} onClose={onNo} footer={<>
      <button className="btn ghost" onClick={onNo}>{t('common.cancel')}</button>
      <button className={danger ? 'btn danger' : 'btn'} onClick={onYes}>{yesLabel ?? t('common.yes')}</button>
    </>}>
      <p style={{ margin: 0 }}>{text}</p>
    </Modal>
  )
}

/* ---------- toasts ---------- */
type Toast = { id: number; text: string; kind: 'ok' | 'err' }
const ToastCtx = createContext<(text: string, kind?: 'ok' | 'err') => void>(() => undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const push = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setList((l) => [...l, { id, text, kind }])
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {list.map((x) => <div key={x.id} className={`toast ${x.kind === 'err' ? 'err' : ''}`}>{x.text}</div>)}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

/* ---------- misc ---------- */
export const fmt = (n: number | null | undefined) => (n ?? 0).toLocaleString('en-IN')

/** The ALfA brand tile from the prototype (terracotta gradient square). */
export function Brand({ small, sub }: { small?: boolean; sub?: string }) {
  return (
    <span className={`brand${small ? ' sm' : ''}`}>
      <span className="tile" aria-hidden="true">ALfA</span>
      <span><b>ALfA FLN</b>{sub && <small>{sub}</small>}</span>
    </span>
  )
}

/** Soft moving colour blobs behind a screen (prototype .blobs7). */
export function Blobs() {
  return <div className="blobs" aria-hidden="true"><i /><i /><i /><i /><i /></div>
}

/** Tina-Toto speech bubble. */
export function TinaToto({ children }: { children: ReactNode }) {
  return <div className="tt"><img src="/img/n_tinatoto.webp" alt="Tina and Toto" /><div className="bub">{children}</div></div>
}
