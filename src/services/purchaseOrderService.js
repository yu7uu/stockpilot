import { PO_STATUS } from '../utils/status'

export function poItemsTotal(items = []) {
  return items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitCost), 0)
}

export function poReceivedValue(items = []) {
  return items.reduce((sum, item) => sum + Number(item.receivedQty || 0) * Number(item.unitCost), 0)
}

export function poOutstandingQty(item) {
  return Math.max(0, Number(item.quantity) - Number(item.receivedQty || 0))
}

export function enrichPurchaseOrder(po, suppliers = []) {
  const supplier = suppliers.find((s) => s.id === po.supplierId)
  const totalQty = po.items.reduce((sum, i) => sum + Number(i.quantity), 0)
  const receivedQty = po.items.reduce((sum, i) => sum + Number(i.receivedQty || 0), 0)
  return {
    ...po,
    supplierName: supplier?.name || 'Unknown supplier',
    supplierCity: supplier?.city || '',
    itemCount: po.items.length,
    totalQty,
    receivedQty,
    outstandingQty: totalQty - receivedQty,
    totalValue: poItemsTotal(po.items),
    statusMeta: PO_STATUS[po.status] || PO_STATUS.draft,
    fullyReceived: totalQty > 0 && receivedQty >= totalQty,
  }
}

export function enrichPurchaseOrders(purchaseOrders, suppliers) {
  return purchaseOrders.map((po) => enrichPurchaseOrder(po, suppliers))
}

export function computePurchaseOrderSummary(purchaseOrders, suppliers) {
  const enriched = enrichPurchaseOrders(purchaseOrders, suppliers)
  const active = enriched.filter((po) => po.status !== 'cancelled')
  return {
    orders: enriched,
    total: enriched.length,
    pending: enriched.filter((po) => po.status === 'pending').length,
    approved: enriched.filter((po) => po.status === 'approved').length,
    inTransit: enriched.filter((po) => po.status === 'in-transit').length,
    partiallyReceived: enriched.filter((po) => po.status === 'partially-received').length,
    received: enriched.filter((po) => po.status === 'received').length,
    draft: enriched.filter((po) => po.status === 'draft').length,
    cancelled: enriched.filter((po) => po.status === 'cancelled').length,
    totalValue: active.reduce((sum, po) => sum + po.totalValue, 0),
    openValue: active
      .filter((po) => !['received', 'cancelled'].includes(po.status))
      .reduce((sum, po) => sum + po.totalValue, 0),
  }
}

export function validatePurchaseOrder(input, { suppliers }) {
  const errors = {}
  if (!input.supplierId) errors.supplierId = 'Supplier is required.'
  else if (!suppliers.some((s) => s.id === input.supplierId)) errors.supplierId = 'Select a valid supplier.'
  if (!input.expectedDelivery) errors.expectedDelivery = 'Expected delivery date is required.'
  if (!Array.isArray(input.items) || input.items.length === 0) {
    errors.items = 'Add at least one product to the purchase order.'
  } else {
    const lineErrors = {}
    const seen = new Set()
    input.items.forEach((item, index) => {
      const err = {}
      if (!item.productId) err.productId = 'Select a product.'
      else if (seen.has(item.productId)) err.productId = 'This product is already on the order.'
      seen.add(item.productId)
      const qty = Number(item.quantity)
      if (!qty || qty <= 0 || !Number.isInteger(qty)) err.quantity = 'Enter a quantity above zero.'
      const cost = Number(item.unitCost)
      if (Number.isNaN(cost) || cost < 0) err.unitCost = 'Enter a valid unit cost.'
      if (Object.keys(err).length) lineErrors[index] = err
    })
    if (Object.keys(lineErrors).length) errors.lineErrors = lineErrors
  }
  return { valid: Object.keys(errors).length === 0, errors }
}

export function canReceive(po) {
  return ['approved', 'in-transit', 'partially-received'].includes(po.status)
}

export function canCancel(po) {
  return ['draft', 'pending', 'approved', 'in-transit'].includes(po.status)
}
