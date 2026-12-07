import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Moon, Sun, Download, ShieldCheck } from 'lucide-react'
import { useData } from '../../store/DataContext'
import { Avatar } from '../shared/Avatar'

export function ProfileMenu() {
  const { db, updateSettings, exportData } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const isDark = db.settings.theme !== 'light'

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const go = (path) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg p-0.5 pr-1 transition-colors hover:bg-ink-elevated"
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={db.settings.businessName} size={32} square />
        <span className="hidden max-w-[130px] truncate text-[13px] font-medium text-content-secondary lg:block">
          {db.settings.businessName}
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            tabIndex={-1}
          />
          <div
            role="menu"
            aria-label="Profile menu"
            className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-ink-border bg-ink-card shadow-pop animate-scale-in"
          >
            <div className="flex items-center gap-3 border-b border-ink-border px-4 py-3">
              <Avatar name={db.settings.businessName} size={38} square />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-content-primary">{db.settings.businessName}</p>
                <p className="truncate text-[11px] text-content-muted">{db.settings.businessEmail}</p>
              </div>
            </div>
            <div className="p-1.5">
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-content-secondary hover:bg-ink-elevated hover:text-content-primary"
                onClick={() => go('/settings')}
              >
                <Settings size={15} /> Business settings
              </button>
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-content-secondary hover:bg-ink-elevated hover:text-content-primary"
                onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' }, { silent: true })}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
                Switch to {isDark ? 'light' : 'dark'} mode
              </button>
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-content-secondary hover:bg-ink-elevated hover:text-content-primary"
                onClick={() => {
                  exportData()
                  setOpen(false)
                }}
              >
                <Download size={15} /> Export application data
              </button>
            </div>
            <div className="border-t border-ink-border p-1.5">
              <div className="flex items-start gap-2 px-2.5 py-2 text-[11px] leading-snug text-content-muted">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-lime" />
                <span>
                  Demo workspace by Yuzuu Studio. Data is stored locally in your browser.
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
