import { useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
}

function useDialogBehavior({ open, onClose, initialFocusRef }) {
  const panelRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    if (!open) return
    previousFocus.current = document.activeElement
    const panel = panelRef.current
    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll(
              'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => el.offsetParent !== null)
        : []

    const timer = setTimeout(() => {
      if (initialFocusRef?.current) initialFocusRef.current.focus()
      else focusables()[0]?.focus()
    }, 20)

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose?.()
      }
      if (e.key === 'Tab') {
        const items = focusables()
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previousFocus.current?.focus?.()
    }
  }, [open, onClose, initialFocusRef])

  return panelRef
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  initialFocusRef,
  className,
}) {
  const panelRef = useDialogBehavior({ open, onClose, initialFocusRef })
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center p-0 sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in cursor-default"
        aria-label="Close dialog"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        className={cn(
          'relative w-full bg-ink-card border border-ink-border shadow-pop animate-scale-in rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col',
          'max-h-[92vh] sm:max-h-[88vh]',
          SIZES[size],
          className
        )}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 border-b border-ink-border px-5 py-4 sm:px-6">
            <div className="min-w-0">
              {title && (
                <h2 id="modal-title" className="text-lg font-semibold text-content-primary">
                  {title}
                </h2>
              )}
              {description && <p className="mt-0.5 text-sm text-content-secondary">{description}</p>}
            </div>
            <button type="button" className="icon-btn shrink-0" onClick={onClose} aria-label="Close dialog">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="border-t border-ink-border px-5 py-3.5 sm:px-6 bg-ink-sidebar/40">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}

export function Drawer({ open, onClose, title, description, children, footer, width = 'md' }) {
  const panelRef = useDialogBehavior({ open, onClose })
  if (!open) return null
  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }
  return createPortal(
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in cursor-default"
        aria-label="Close panel"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'drawer-title' : undefined}
        className={cn(
          'absolute inset-y-0 right-0 flex w-full flex-col bg-ink-card border-l border-ink-border shadow-pop animate-slide-in',
          widths[width]
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-border px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h2 id="drawer-title" className="text-lg font-semibold text-content-primary">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-sm text-content-secondary">{description}</p>}
          </div>
          <button type="button" className="icon-btn shrink-0" onClick={onClose} aria-label="Close panel">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">{children}</div>
        {footer && <div className="border-t border-ink-border px-5 py-3.5 bg-ink-sidebar/40">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  busy = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className={tone === 'danger' ? 'btn-danger' : 'btn-primary'}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-content-secondary">{message}</p>
    </Modal>
  )
}
