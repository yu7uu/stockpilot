import { startOfYear, subDays } from 'date-fns'
import { enrichProducts, computeInventorySummary, getLowStockProducts, getCategoryBreakdown, stockHealthSeries } from './inventoryService'
import { enrichSuppliers } from './supplierService'
import { enrichPurchaseOrders, poItemsTotal } from './purchaseOrderService'
import { formatCurrency, formatNumber } from '../utils/format'

export const RANGE_PRESETS = [
  { key: '7', label: 'Last 7 days' },
  { key: '30', label: 'Last 30 days' },
  { key: '90', label: 'Last 90 days' },
  { key: 'ytd', label: 'This year' },
  { key: 'custom', label: 'Custom range' },
]

export function resolveRange(rangeKey, custom = {}) {
  const now = new Date()
  const to = custom.to ? new Date(`${custom.to}T23:59:59`) : now
  let from
  if (rangeKey === 'custom') {
    from = custom.from ? new Date(`${custom.from}T00:00:00`) : subDays(now, 29)
  } else if (rangeKey === 'ytd') {
    from = startOfYear(now)
  } else {
    from = subDays(now, Number(rangeKey || 30) - 1)
  }
  return { from, to, key: rangeKey }
}

export function movementTotals(movements) {
  return movements.reduce(
    (acc, m) => {
      if (['in', 'receipt', 'return'].includes(m.type)) acc.received += Math.max(0, m.quantity)
      if (m.type === 'out') acc.issued += Math.abs(Math.min(0, m.quantity))
      if (m.type === 'adjustment') acc.adjustments += 1
      return acc
    },
    { received: 0, issued: 0, adjustments: 0 }
  )
}

export function buildMovementSeries(movements, { from, to }) {
  const start = new Date(from)
  start.setHours(0, 0, 0, 0)
  const end = new Date(to)
  const spanDays = Math.max(0, Math.ceil((end - start) / 86400000))
  const step = spanDays > 120 ? 7 : 1
  const buckets = []
  for (let i = 0; i <= spanDays; i += step) {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    buckets.push({ date: d.toISOString().slice(0, 10), received: 0, issued: 0, _start: d.getTime() })
  }
  for (const m of movements) {
    const at = new Date(m.createdAt)
    if (at < from || at > to) continue
    const dayIndex = Math.floor((at.getTime() - start.getTime()) / 86400000)
    const bucketIndex = Math.floor(dayIndex / step)
    const bucket = buckets[bucketIndex]
    if (!bucket) continue
    if (['in', 'receipt', 'return'].includes(m.type)) bucket.received += Math.max(0, m.quantity)
    if (m.type === 'out') bucket.issued += Math.abs(Math.min(0, m.quantity))
  }
  return buckets.map(({ _start, ...rest }) => rest)
}

export function computeAnalytics(db, range) {
  const { products, suppliers, purchaseOrders, movements, settings, trend } = db
  const summary = computeInventorySummary(products, suppliers, settings)
  const inRange = movements.filter((m) => {
    const at = new Date(m.createdAt)
    return at >= range.from && at <= range.to
  })
  const totals = movementTotals(inRange)
  const trendPoints = trend
    .filter((p) => {
      const d = new Date(`${p.date}T00:00:00`)
      return d >= new Date(range.from.toDateString()) && d <= range.to
    })
    .map((p) => ({ ...p }))

  const valueTrend = trendPoints.map((p) => ({ date: p.date, value: p.value }))
  const movementSeries = buildMovementSeries(movements, range)

  return {
    summary,
    metrics: {
      totalValue: summary.totalValue,
      avgStock: summary.totalSkus ? summary.totalUnits / summary.totalSkus : 0,
      lowStockPct: summary.totalSkus ? (summary.lowOrBelow / summary.totalSkus) * 100 : 0,
      outOfStockPct: summary.totalSkus ? (summary.out / summary.totalSkus) * 100 : 0,
      unitsReceived: totals.received,
      unitsIssued: totals.issued,
      adjustments: totals.adjustments,
      movementCount: inRange.length,
    },
    valueTrend,
    movementSeries,
    categoryBreakdown: getCategoryBreakdown(products, suppliers, settings),
    stockHealth: stockHealthSeries(products, suppliers, settings),
    topProducts: enrichProducts(products, suppliers, settings)
      .sort((a, b) => b.stockValue - a.stockValue)
      .slice(0, 8)
      .map((p) => ({ name: p.name, value: p.stockValue, sku: p.sku })),
    lowStock: getLowStockProducts(products, suppliers, settings),
    suppliers: enrichSuppliers(suppliers, products, purchaseOrders),
    purchaseOrders: enrichPurchaseOrders(purchaseOrders, suppliers),
  }
}

// ---------------------------------------------------------------------------
// Report generation
// ---------------------------------------------------------------------------

function reportInventoryValuation(db) {
  const { products, suppliers, settings } = db
  const enriched = enrichProducts(products, suppliers, settings).sort((a, b) => b.stockValue - a.stockValue)
  const total = enriched.reduce((s, p) => s + p.stockValue, 0)
  return {
    key: 'inventory-valuation',
    title: 'Inventory Valuation Report',
    description: 'Current on-hand quantity and valuation for every SKU.',
    columns: [
      { key: 'name', label: 'Product' },
      { key: 'sku', label: 'SKU' },
      { key: 'category', label: 'Category' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'quantity', label: 'Qty', align: 'right' },
      { key: 'unitCost', label: 'Unit Cost', align: 'right', format: 'currency' },
      { key: 'stockValue', label: 'Stock Value', align: 'right', format: 'currency' },
      { key: 'status', label: 'Status' },
    ],
    rows: enriched,
    summary: [
      { label: 'SKUs', value: formatNumber(enriched.length) },
      { label: 'Total units', value: formatNumber(enriched.reduce((s, p) => s + p.quantity, 0)) },
      { label: 'Total valuation', value: formatCurrency(total) },
    ],
  }
}

function reportLowStock(db) {
  const { products, suppliers, settings } = db
  const rows = getLowStockProducts(products, suppliers, settings)
  return {
    key: 'low-stock',
    title: 'Low Stock Report',
    description: 'Products at or below reorder level, with suggested replenishment quantities.',
    columns: [
      { key: 'name', label: 'Product' },
      { key: 'sku', label: 'SKU' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'quantity', label: 'On hand', align: 'right' },
      { key: 'reorderLevel', label: 'Reorder level', align: 'right' },
      { key: 'suggestedReorder', label: 'Suggested reorder', align: 'right' },
      { key: 'status', label: 'Status' },
    ],
    rows,
    summary: [
      { label: 'Products to reorder', value: formatNumber(rows.length) },
      {
        label: 'Estimated replenishment',
        value: formatCurrency(rows.reduce((s, p) => s + p.suggestedReorder * p.unitCost, 0)),
      },
    ],
  }
}

function reportStockMovement(db, range) {
  const movements = db.movements.filter((m) => {
    const at = new Date(m.createdAt)
    return at >= range.from && at <= range.to
  })
  const totals = movementTotals(movements)
  return {
    key: 'stock-movement',
    title: 'Stock Movement Report',
    description: 'Chronological log of stock in, stock out, adjustments and receipts.',
    columns: [
      { key: 'createdAt', label: 'Timestamp', format: 'datetime' },
      { key: 'productName', label: 'Product' },
      { key: 'sku', label: 'SKU' },
      { key: 'type', label: 'Type' },
      { key: 'quantity', label: 'Change', align: 'right' },
      { key: 'previousQty', label: 'Previous', align: 'right' },
      { key: 'newQty', label: 'New', align: 'right' },
      { key: 'reason', label: 'Reason' },
      { key: 'referenceId', label: 'Reference' },
    ],
    rows: movements,
    summary: [
      { label: 'Movements', value: formatNumber(movements.length) },
      { label: 'Units received', value: formatNumber(totals.received) },
      { label: 'Units issued', value: formatNumber(totals.issued) },
      { label: 'Adjustments', value: formatNumber(totals.adjustments) },
    ],
  }
}

function reportSupplierPerformance(db, range) {
  const suppliers = enrichSuppliers(db.suppliers, db.products, db.purchaseOrders)
  const inRange = db.purchaseOrders.filter((po) => {
    const at = new Date(po.orderDate)
    return at >= range.from && at <= range.to
  })
  const rows = suppliers.map((s) => {
    const orders = inRange.filter((po) => po.supplierId === s.id)
    const received = orders.filter((po) => po.status === 'received').length
    const open = orders.filter((po) => ['pending', 'approved', 'in-transit', 'partially-received'].includes(po.status)).length
    const last = orders
      .map((po) => po.orderDate)
      .sort()
      .reverse()[0]
    return {
      ...s,
      totalOrders: orders.length,
      totalOrderValue: orders.reduce((sum, po) => sum + poItemsTotal(po.items), 0),
      receivedOrders: received,
      openOrders: open,
      lastOrderDate: last || '',
    }
  })
  return {
    key: 'supplier-performance',
    title: 'Supplier Performance Report',
    description: 'Order volume, open commitments and value by supplier.',
    columns: [
      { key: 'name', label: 'Supplier' },
      { key: 'category', label: 'Category' },
      { key: 'status', label: 'Status' },
      { key: 'productsSupplied', label: 'Products', align: 'right' },
      { key: 'totalOrders', label: 'Orders', align: 'right' },
      { key: 'receivedOrders', label: 'Received', align: 'right' },
      { key: 'openOrders', label: 'Open', align: 'right' },
      { key: 'totalOrderValue', label: 'Total value', align: 'right', format: 'currency' },
    ],
    rows,
    summary: [
      { label: 'Suppliers', value: formatNumber(rows.length) },
      { label: 'Active', value: formatNumber(rows.filter((r) => r.status === 'active').length) },
      { label: 'Total PO value', value: formatCurrency(rows.reduce((s, r) => s + r.totalOrderValue, 0)) },
    ],
  }
}

function reportPurchaseOrders(db, range) {
  const rows = enrichPurchaseOrders(db.purchaseOrders, db.suppliers).filter((po) => {
    const at = new Date(po.orderDate)
    return at >= range.from && at <= range.to
  })
  return {
    key: 'purchase-orders',
    title: 'Purchase Order Report',
    description: 'Purchase orders raised in the selected period with received value.',
    columns: [
      { key: 'poNumber', label: 'PO Number' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'orderDate', label: 'Order date', format: 'date' },
      { key: 'expectedDelivery', label: 'Expected', format: 'date' },
      { key: 'status', label: 'Status' },
      { key: 'itemCount', label: 'Items', align: 'right' },
      { key: 'totalValue', label: 'Total value', align: 'right', format: 'currency' },
    ],
    rows,
    summary: [
      { label: 'Purchase orders', value: formatNumber(rows.length) },
      { label: 'Total value', value: formatCurrency(rows.reduce((s, r) => s + r.totalValue, 0)) },
      { label: 'Received orders', value: formatNumber(rows.filter((r) => r.status === 'received').length) },
    ],
  }
}

export const REPORT_DEFINITIONS = [
  { key: 'inventory-valuation', title: 'Inventory Valuation', description: 'Full SKU valuation' },
  { key: 'low-stock', title: 'Low Stock', description: 'Replenishment priorities' },
  { key: 'stock-movement', title: 'Stock Movement', description: 'In / out / adjustment log' },
  { key: 'supplier-performance', title: 'Supplier Performance', description: 'Supplier order activity' },
  { key: 'purchase-orders', title: 'Purchase Orders', description: 'Procurement activity' },
]

export function buildReport(key, db, range) {
  switch (key) {
    case 'inventory-valuation':
      return reportInventoryValuation(db)
    case 'low-stock':
      return reportLowStock(db)
    case 'stock-movement':
      return reportStockMovement(db, range)
    case 'supplier-performance':
      return reportSupplierPerformance(db, range)
    case 'purchase-orders':
      return reportPurchaseOrders(db, range)
    default:
      return reportInventoryValuation(db)
  }
}
