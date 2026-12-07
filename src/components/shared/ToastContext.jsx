import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'
import { uid } from '../../utils/id'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

const TONE = {
  success: 'var(--positive)',
  error: 'var(--critical)',
  info: 'var(--info)',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    if (timers.current[id]) {
      clearTimeout(timers.current[id])
      delete timers.current[id]
    }
  }, [])

  const push = useCallback(
    (message, tone = 'info', title) => {
      const id = uid('toast')
      setToasts((prev) => [...prev.slice(-3), { id, message, tone, title }])
      timers.current[id] = setTimeout(() => dismiss(id), 4200)
      return id
    },
    [dismiss]
  )

  const api = useMemo(
    () => ({
      toast: push,
      success: (message, title) => push(message, 'success', title),
      error: (message, title) => push(message, 'error', title),
      info: (message, title) => push(message, 'info', title),
      dismiss,
    }),
    [push, dismiss]
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-4 sm:items-end pointer-events-none"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => {
          const Icon = ICONS[toast.tone]
          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-ink-border bg-ink-card p-3.5 shadow-pop animate-slide-up"
              role="status"
            >
              <span
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ background: `color-mix(in srgb, ${TONE[toast.tone]} 16%, transparent)` }}
              >
                <Icon size={16} style={{ color: TONE[toast.tone] }} />
              </span>
              <div className="min-w-0 flex-1">
                {toast.title && <p className="text-sm font-semibold text-content-primary">{toast.title}</p>}
                <p className="text-sm text-content-secondary leading-snug">{toast.message}</p>
              </div>
              <button
                type="button"
                className="icon-btn -mr-1 -mt-1 h-7 w-7 shrink-0"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
