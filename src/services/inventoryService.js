import { deriveStockStatus, STOCK_STATUS } from '../utils/status'

export function getSupplierName(suppliers, supplierId) {
  return suppliers.find((s) => s.id === supplierId)?.name || 'Unassigned'
}

export function enrichProduct(product, suppliers = [], settings = {}) {
  const criticalThreshold = product.criticalThreshold ?? settings.criticalThreshold ?? 5
  const status = deriveStockStatus(product.quantity, product.reorderLevel, criticalThreshold)
  const supplier = suppliers.find((s) => s.id === product.supplierId)
  const stockValue = product.quantity * product.unitCost
  const sellingValue = product.quantity * product.sellingPrice
  const belowReorder = product.quantity <= product.reorderLevel
  return {
    ...product,
    criticalThreshold,
    status,
    supplierName: supplier?.name || 'Unassigned',
    supplierStatus: supplier?.status || 'inactive',
    stockValue,
    sellingValue,
    margin: product.sellingPrice > 0 ? ((product.sellingPrice - product.unitCost) / product.sellingPrice) * 100 : 0,
    belowReorder,
    suggestedReorder:
      product.quantity <= product.reorderLevel ? Math.max(product.reorderQuantity, product.reorderLevel - product.quantity) : 0,
  }
}

export function enrichProducts(products, suppliers, settings) {
  return products.map((p) => enrichProduct(p, suppliers, settings))
}

export function computeInventorySummary(products, suppliers, settings) {
  const enriched = enrichProducts(products, suppliers, settings)
  const totalSkus = enriched.length
  const totalUnits = enriched.reduce((sum, p) => sum + p.quantity, 0)
  const totalValue = enriched.reduce((sum, p) => sum + p.stockValue, 0)
  const low = enriched.filter((p) => p.status === 'low').length
  const critical = enriched.filter((p) => p.status === 'critical').length
  const out = enriched.filter((p) => p.status === 'out').length
  const lowOrBelow = enriched.filter((p) => p.status !== 'in').length
  const healthy = enriched.filter((p) => p.status === 'in').length
  return {
    products: enriched,
    totalSkus,
    totalUnits,
    totalValue,
    low,
    critical,
    out,
    lowOrBelow,
    healthy,
  }
}

export function getStatusCounts(products, suppliers, settings) {
  const enriched = enrichProducts(products, suppliers, settings)
  const counts = { in: 0, low: 0, critical: 0, out: 0 }
  for (const p of enriched) counts[p.status] += 1
  return counts
}

export function getLowStockProducts(products, suppliers, settings, limit) {
  const enriched = enrichProducts(products, suppliers, settings)
  const filtered = enriched
    .filter((p) => p.status !== 'in')
    .sort((a, b) => {
      const severity = { out: 0, critical: 1, low: 2, in: 3 }
      if (severity[a.status] !== severity[b.status]) return severity[a.status] - severity[b.status]
      return a.quantity - b.quantity
    })
  return limit ? filtered.slice(0, limit) : filtered
}

export function getCategoryBreakdown(products, suppliers, settings) {
  const enriched = enrichProducts(products, suppliers, settings)
  const map = new Map()
  for (const p of enriched) {
    const entry = map.get(p.category) || { category: p.category, value: 0, units: 0, products: 0 }
    entry.value += p.stockValue
    entry.units += p.quantity
    entry.products += 1
    map.set(p.category, entry)
  }
  return [...map.values()].sort((a, b) => b.value - a.value)
}

export function getTopProductsByValue(products, suppliers, settings, limit = 8) {
  return enrichProducts(products, suppliers, settings)
    .sort((a, b) => b.stockValue - a.stockValue)
    .slice(0, limit)
}

export function validateProduct(input, { products, suppliers, excludeId }) {
  const errors = {}
  const name = String(input.name || '').trim()
  const sku = String(input.sku || '').trim().toUpperCase()
  if (!name) errors.name = 'Product name is required.'
  if (!sku) errors.sku = 'SKU is required.'
  else if (!/^[A-Z0-9][A-Z0-9-]{2,}$/i.test(sku)) errors.sku = 'Use at least 3 characters: letters, numbers and hyphens.'
  else if (products.some((p) => p.sku.toUpperCase() === sku && p.id !== excludeId)) errors.sku = 'This SKU already exists.'
  if (!input.category) errors.category = 'Category is required.'
  if (!input.supplierId) errors.supplierId = 'Supplier is required.'
  else if (!suppliers.some((s) => s.id === input.supplierId)) errors.supplierId = 'Select a valid supplier.'
  if (!input.description || !String(input.description).trim()) errors.description = 'A short description is required.'
  if (!input.uom) errors.uom = 'Unit of measurement is required.'

  const numericFields = [
    ['unitCost', 'Unit cost', false],
    ['sellingPrice', 'Selling price', false],
    ['quantity', 'Quantity', true],
    ['reorderLevel', 'Reorder level', true],
    ['reorderQuantity', 'Reorder quantity', true],
    ['criticalThreshold', 'Critical threshold', true],
  ]
  for (const [key, label, integer] of numericFields) {
    if (input[key] === '' || input[key] === undefined || input[key] === null) {
      if (key === 'criticalThreshold') continue
      errors[key] = `${label} is required.`
      continue
    }
    const value = Number(input[key])
    if (Number.isNaN(value)) errors[key] = `${label} must be a number.`
    else if (value < 0) errors[key] = `${label} cannot be negative.`
    else if (integer && !Number.isInteger(value)) errors[key] = `${label} must be a whole number.`
  }
  if (!errors.sellingPrice && !errors.unitCost && Number(input.sellingPrice) < Number(input.unitCost)) {
    errors.sellingPrice = 'Selling price is usually higher than unit cost.'
  }
  return { valid: Object.keys(errors).length === 0, errors }
}

export function stockHealthSeries(products, suppliers, settings) {
  const counts = getStatusCounts(products, suppliers, settings)
  return [
    { key: 'in', name: STOCK_STATUS.in.label, value: counts.in, color: STOCK_STATUS.in.color },
    { key: 'low', name: STOCK_STATUS.low.label, value: counts.low, color: STOCK_STATUS.low.color },
    { key: 'critical', name: STOCK_STATUS.critical.label, value: counts.critical, color: STOCK_STATUS.critical.color },
    { key: 'out', name: STOCK_STATUS.out.label, value: counts.out, color: STOCK_STATUS.out.color },
  ]
}
