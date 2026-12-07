import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, Trash2, AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { useData } from '../../store/DataContext'
import { formatRelative } from '../../utils/format'
import { notificationLink } from '../../services/notificationService'
import { cn } from '../../utils/cn'
import { EmptyState } from '../shared/EmptyState'

const TYPE_META = {
  critical: { icon: AlertOctagon, color: 'var(--critical)', bg: 'var(--critical-soft)' },
  warning: { icon: AlertTriangle, color: 'var(--warning)', bg: 'var(--warning-soft)' },
  positive: { icon: CheckCircle2, color: 'var(--positive)', bg: 'var(--positive-soft)' },
  info: { icon: Info, color: 'var(--info)', bg: 'var(--info-soft)' },
}

export function NotificationsMenu() {
  const { db, unreadCount, markNotificationRead, markAllNotificationsRead, clearNotifications } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const handleItem = (notification) => {
    if (!notification.read) markNotificationRead(notification.id)
    const link = notificationLink(notification.entityRef)
    setOpen(false)
    if (link) navigate(link)
  }

  const notifications = db.notifications

  return (
    <>
      <button
        type="button"
        className="icon-btn relative"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span
            className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold num text-lime-ink"
            style={{ background: 'var(--accent)' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
            aria-label="Close notifications"
            tabIndex={-1}
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Notifications"
            className="fixed inset-x-3 top-[64px] z-50 overflow-hidden rounded-xl border border-ink-border bg-ink-card shadow-pop animate-scale-in sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-ink-border px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-content-primary">Notifications</p>
                <p className="text-[11px] text-content-muted">
                  {unreadCount ? `${unreadCount} unread` : 'You are all caught up'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => markAllNotificationsRead()}
                  disabled={unreadCount === 0}
                  aria-label="Mark all as read"
                >
                  <CheckCheck size={14} />
                  <span className="hidden sm:inline">Read all</span>
                </button>
                <button
                  type="button"
                  className="icon-btn h-8 w-8"
                  onClick={() => clearNotifications()}
                  disabled={notifications.length === 0}
                  aria-label="Clear all notifications"
                  title="Clear all"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="max-h-[62vh] overflow-y-auto scrollbar-thin">
              {notifications.length === 0 ? (
                <EmptyState
                  compact
                  icon={Bell}
                  title="No notifications"
                  description="Alerts for low stock, deliveries and purchase orders will appear here."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {notifications.map((n) => {
                    const meta = TYPE_META[n.type] || TYPE_META.info
                    const Icon = meta.icon
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => handleItem(n)}
                          className={cn(
                            'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-ink-elevated',
                            !n.read && 'bg-ink-elevated/40'
                          )}
                        >
                          <span
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{ background: meta.bg, color: meta.color }}
                          >
                            <Icon size={15} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span className="text-[13px] font-semibold leading-snug text-content-primary">
                                {n.title}
                              </span>
                              {!n.read && (
                                <span
                                  className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ background: 'var(--accent)' }}
                                  aria-label="Unread"
                                />
                              )}
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-snug text-content-secondary">
                              {n.description}
                            </span>
                            <span className="mt-1 block text-[11px] text-content-muted">{formatRelative(n.createdAt)}</span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
