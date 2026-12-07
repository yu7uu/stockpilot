import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns'

export const CURRENCY_SYMBOL = '₹'

export function formatCurrency(value, opts = {}) {
  const { compact = false, decimals = 0 } = opts
  const n = Number(value) || 0
  if (compact) {
    return `${CURRENCY_SYMBOL}${formatCompactNumber(n)}`
  }
  return `${CURRENCY_SYMBOL}${n.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function formatCompactNumber(value) {
  const n = Number(value) || 0
  const abs = Math.abs(n)
  if (abs >= 1_00_00_000) return `${trim(n / 1_00_00_000)}Cr`
  if (abs >= 1_00_000) return `${trim(n / 1_00_000)}L`
  if (abs >= 1_000) return `${trim(n / 1_000)}k`
  return String(Math.round(n))
}

function trim(n) {
  const rounded = Math.round(n * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

export function formatNumber(value, decimals = 0) {
  return (Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatPercent(value, decimals = 1) {
  const n = Number(value) || 0
  return `${n.toFixed(decimals)}%`
}

export function formatDate(value, pattern = 'dd MMM yyyy') {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, pattern) : '—'
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'dd MMM yyyy, h:mm a') : '—'
}

export function formatRelative(value) {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  if (!isValid(date)) return '—'
  return formatDistanceToNow(date, { addSuffix: true })
}

export function todayISO() {
  return new Date().toISOString()
}

export function dateInputValue(value) {
  if (!value) return ''
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'yyyy-MM-dd') : ''
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural || `${singular}s`
}
