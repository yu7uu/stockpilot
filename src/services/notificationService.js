export const NOTIFICATION_TYPES = {
  critical: { label: 'Critical', tone: 'critical' },
  warning: { label: 'Warning', tone: 'warning' },
  positive: { label: 'Success', tone: 'positive' },
  info: { label: 'Info', tone: 'info' },
}

export function createNotification(draft, { title, description, type = 'info', entityRef = '', dedupe = true }) {
  if (dedupe && draft.notifications.some((n) => n.entityRef === entityRef && n.title === title && !n.read)) {
    return null
  }
  const notification = {
    id: `ntf_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    title,
    description,
    type,
    entityRef,
    read: false,
    createdAt: new Date().toISOString(),
  }
  draft.notifications = [notification, ...draft.notifications].slice(0, 100)
  return notification
}

export function notificationLink(entityRef) {
  if (!entityRef) return null
  if (entityRef.startsWith('prd_')) return `/inventory?product=${entityRef}`
  if (entityRef.startsWith('po_')) return `/purchase-orders?po=${entityRef}`
  if (entityRef.startsWith('sup_')) return `/suppliers?supplier=${entityRef}`
  return null
}

export function unreadCount(notifications) {
  return notifications.filter((n) => !n.read).length
}
