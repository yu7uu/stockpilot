export const STOCK_STATUS = {
  in: {
    key: 'in',
    label: 'In Stock',
    tone: 'positive',
    color: 'var(--positive)',
    description: 'Stock comfortably above reorder level',
  },
  low: {
    key: 'low',
    label: 'Low Stock',
    tone: 'warning',
    color: 'var(--warning)',
    description: 'At or below reorder level',
  },
  critical: {
    key: 'critical',
    label: 'Critical',
    tone: 'critical',
    color: 'var(--critical)',
    description: 'At or below critical threshold',
  },
  out: {
    key: 'out',
    label: 'Out of Stock',
    tone: 'critical',
    color: 'var(--critical)',
    description: 'No units available',
  },
}

export const STOCK_STATUS_OPTIONS = [
  { value: 'in', label: 'In Stock' },
  { value: 'low', label: 'Low Stock' },
  { value: 'critical', label: 'Critical' },
  { value: 'out', label: 'Out of Stock' },
]

export function deriveStockStatus(quantity, reorderLevel, criticalThreshold = 5) {
  const qty = Number(quantity) || 0
  if (qty <= 0) return 'out'
  if (qty <= criticalThreshold) return 'critical'
  if (qty <= reorderLevel) return 'low'
  return 'in'
}

export function getStockStatusMeta(status) {
  return STOCK_STATUS[status] || STOCK_STATUS.in
}

export const PO_STATUS = {
  draft: { key: 'draft', label: 'Draft', tone: 'neutral' },
  pending: { key: 'pending', label: 'Pending', tone: 'warning' },
  approved: { key: 'approved', label: 'Approved', tone: 'info' },
  'in-transit': { key: 'in-transit', label: 'In Transit', tone: 'info' },
  'partially-received': { key: 'partially-received', label: 'Partially Received', tone: 'warning' },
  received: { key: 'received', label: 'Received', tone: 'positive' },
  cancelled: { key: 'cancelled', label: 'Cancelled', tone: 'critical' },
}

export const PO_STATUS_OPTIONS = Object.values(PO_STATUS).map((s) => ({ value: s.key, label: s.label }))

export const MOVEMENT_TYPES = {
  in: { key: 'in', label: 'Stock In', tone: 'positive', direction: 1, icon: 'arrow-down-left' },
  out: { key: 'out', label: 'Stock Out', tone: 'critical', direction: -1, icon: 'arrow-up-right' },
  adjustment: { key: 'adjustment', label: 'Adjustment', tone: 'info', direction: 0, icon: 'sliders' },
  receipt: { key: 'receipt', label: 'PO Receipt', tone: 'positive', direction: 1, icon: 'package-check' },
  return: { key: 'return', label: 'Return', tone: 'warning', direction: 1, icon: 'undo-2' },
}

export const MOVEMENT_TYPE_OPTIONS = Object.values(MOVEMENT_TYPES).map((m) => ({
  value: m.key,
  label: m.label,
}))

export const SUPPLIER_STATUS = {
  active: { key: 'active', label: 'Active', tone: 'positive' },
  inactive: { key: 'inactive', label: 'Inactive', tone: 'neutral' },
}

export const TONES = {
  positive: {
    fg: 'var(--positive)',
    bg: 'var(--positive-soft)',
  },
  warning: {
    fg: 'var(--warning)',
    bg: 'var(--warning-soft)',
  },
  critical: {
    fg: 'var(--critical)',
    bg: 'var(--critical-soft)',
  },
  info: {
    fg: 'var(--info)',
    bg: 'var(--info-soft)',
  },
  neutral: {
    fg: 'var(--text-secondary)',
    bg: 'var(--hover-strong)',
  },
  accent: {
    fg: 'var(--accent-deep)',
    bg: 'var(--accent-soft-bg)',
  },
}
