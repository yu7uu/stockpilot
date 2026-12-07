import { MOVEMENT_TYPES } from '../utils/status'

export function enrichMovement(movement) {
  const meta = MOVEMENT_TYPES[movement.type] || MOVEMENT_TYPES.adjustment
  return { ...movement, typeMeta: meta }
}

export function enrichMovements(movements) {
  return movements.map(enrichMovement)
}

export function computeMovementSummary(movements) {
  const received = movements
    .filter((m) => m.type === 'receipt' || m.type === 'in' || m.type === 'return')
    .reduce((sum, m) => sum + Math.max(0, m.quantity), 0)
  const issued = movements
    .filter((m) => m.type === 'out')
    .reduce((sum, m) => sum + Math.abs(Math.min(0, m.quantity)), 0)
  const adjustments = movements.filter((m) => m.type === 'adjustment').length
  return {
    total: movements.length,
    received,
    issued,
    adjustments,
  }
}

export function filterMovements(movements, { search = '', type = 'all', productId = 'all', from, to } = {}) {
  const term = search.trim().toLowerCase()
  return movements.filter((m) => {
    if (type !== 'all' && m.type !== type) return false
    if (productId !== 'all' && m.productId !== productId) return false
    const at = new Date(m.createdAt)
    if (from && at < new Date(`${from}T00:00:00`)) return false
    if (to && at > new Date(`${to}T23:59:59`)) return false
    if (term) {
      const haystack = `${m.productName} ${m.sku} ${m.reason} ${m.referenceId}`.toLowerCase()
      if (!haystack.includes(term)) return false
    }
    return true
  })
}

export function makeMovement({ product, type, quantity, previousQty, newQty, reason, referenceId, id, at }) {
  return {
    id,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    type,
    quantity,
    previousQty,
    newQty,
    reason: reason || '',
    referenceId: referenceId || '',
    createdAt: at || new Date().toISOString(),
  }
}
