import { deriveStockStatus } from '../utils/status'
import { validateProduct } from './inventoryService'
import { getSupplierDependencies, validateSupplier } from './supplierService'
import {
  canCancel,
  canReceive,
  poItemsTotal,
  poOutstandingQty,
  validatePurchaseOrder,
} from './purchaseOrderService'
import { makeMovement } from './movementService'
import { createNotification } from './notificationService'
import { uid, nextSequence } from '../utils/id'

function clone(db) {
  return structuredClone(db)
}

function refreshTrend(draft) {
  const total = draft.products.reduce((sum, p) => sum + p.quantity * p.unitCost, 0)
  const today = new Date().toISOString().slice(0, 10)
  const trend = draft.trend
  if (!trend.length) {
    draft.trend = [{ date: today, value: total }]
    return
  }
  const last = trend[trend.length - 1]
  if (last.date === today) {
    last.value = total
  } else {
    trend.push({ date: today, value: total })
    if (trend.length > 366) trend.shift()
  }
}

function notifyStockTransition(draft, product, previousStatus) {
  const threshold = product.criticalThreshold ?? draft.settings.criticalThreshold
  const status = deriveStockStatus(product.quantity, product.reorderLevel, threshold)
  if (status === previousStatus) return
  if (status === 'out') {
    createNotification(draft, {
      title: `Out of stock: ${product.name}`,
      description: `${product.name} (${product.sku}) has reached zero units. Raise a purchase order to restock.`,
      type: 'critical',
      entityRef: product.id,
    })
  } else if (status === 'critical') {
    createNotification(draft, {
      title: `Critical stock: ${product.name}`,
      description: `${product.name} (${product.sku}) is at or below its critical threshold with ${product.quantity} units left.`,
      type: 'warning',
      entityRef: product.id,
    })
  } else if (status === 'low') {
    createNotification(draft, {
      title: `Low stock: ${product.name}`,
      description: `${product.name} (${product.sku}) is at or below its reorder level of ${product.reorderLevel} units.`,
      type: 'warning',
      entityRef: product.id,
    })
  }
}

function applyStockChange(draft, product, delta, { type, reason, referenceId, at }) {
  if (!Number.isFinite(delta) || delta === 0) throw new Error('Enter a non-zero stock quantity.')
  const previousQty = product.quantity
  const newQty = previousQty + delta
  if (newQty < 0) throw new Error(`Cannot reduce stock below zero. Available: ${previousQty}.`)
  const previousStatus = deriveStockStatus(
    previousQty,
    product.reorderLevel,
    product.criticalThreshold ?? draft.settings.criticalThreshold
  )

  const movement = makeMovement({
    id: uid('mov'),
    product,
    type,
    quantity: newQty - previousQty,
    previousQty,
    newQty,
    reason,
    referenceId,
    at,
  })
  draft.movements.unshift(movement)
  product.quantity = newQty
  product.updatedAt = at || new Date().toISOString()
  notifyStockTransition(draft, product, previousStatus)
  return movement
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export function addProduct(db, input) {
  const { valid, errors } = validateProduct(input, {
    products: db.products,
    suppliers: db.suppliers,
    excludeId: null,
  })
  if (!valid) {
    const error = new Error('Please fix the highlighted fields.')
    error.fieldErrors = errors
    throw error
  }
  const draft = clone(db)
  const at = new Date().toISOString()
  const product = {
    id: uid('prd'),
    name: input.name.trim(),
    sku: input.sku.trim().toUpperCase(),
    category: input.category,
    supplierId: input.supplierId,
    unitCost: Number(input.unitCost),
    sellingPrice: Number(input.sellingPrice),
    quantity: Number(input.quantity) || 0,
    reorderLevel: Number(input.reorderLevel),
    reorderQuantity: Number(input.reorderQuantity),
    criticalThreshold:
      input.criticalThreshold === '' || input.criticalThreshold === undefined
        ? Number(draft.settings.criticalThreshold) || 5
        : Number(input.criticalThreshold),
    uom: input.uom,
    description: input.description.trim(),
    createdAt: at,
    updatedAt: at,
  }
  draft.products.unshift(product)
  if (product.quantity > 0) {
    draft.movements.unshift(
      makeMovement({
        id: uid('mov'),
        product,
        type: 'in',
        quantity: product.quantity,
        previousQty: 0,
        newQty: product.quantity,
        reason: 'Opening stock recorded when product was created.',
        referenceId: 'OPENING',
        at,
      })
    )
  }
  refreshTrend(draft)
  return { db: draft, product }
}

export function updateProduct(db, id, input) {
  const existing = db.products.find((p) => p.id === id)
  if (!existing) throw new Error('Product not found.')
  const { valid, errors } = validateProduct(input, {
    products: db.products,
    suppliers: db.suppliers,
    excludeId: id,
  })
  if (!valid) {
    const error = new Error('Please fix the highlighted fields.')
    error.fieldErrors = errors
    throw error
  }
  const draft = clone(db)
  const product = draft.products.find((p) => p.id === id)
  Object.assign(product, {
    name: input.name.trim(),
    sku: input.sku.trim().toUpperCase(),
    category: input.category,
    supplierId: input.supplierId,
    unitCost: Number(input.unitCost),
    sellingPrice: Number(input.sellingPrice),
    reorderLevel: Number(input.reorderLevel),
    reorderQuantity: Number(input.reorderQuantity),
    criticalThreshold:
      input.criticalThreshold === '' || input.criticalThreshold === undefined
        ? Number(draft.settings.criticalThreshold) || 5
        : Number(input.criticalThreshold),
    uom: input.uom,
    description: input.description.trim(),
    updatedAt: new Date().toISOString(),
  })
  refreshTrend(draft)
  return { db: draft, product }
}

export function deleteProduct(db, id) {
  const existing = db.products.find((p) => p.id === id)
  if (!existing) throw new Error('Product not found.')
  const draft = clone(db)
  draft.products = draft.products.filter((p) => p.id !== id)
  refreshTrend(draft)
  return { db: draft }
}

export function adjustStock(db, productId, { delta, newQuantity, type = 'adjustment', reason }) {
  if (!String(reason || '').trim()) throw new Error('A reason is required for stock adjustments.')
  const product = db.products.find((p) => p.id === productId)
  if (!product) throw new Error('Product not found.')

  let change = Number(delta)
  if (newQuantity !== undefined && newQuantity !== null && newQuantity !== '') {
    const target = Number(newQuantity)
    if (Number.isNaN(target)) throw new Error('Enter a valid quantity.')
    change = target - product.quantity
  }
  if (change === 0) throw new Error('The new quantity is the same as the current quantity.')

  const draft = clone(db)
  const target = draft.products.find((p) => p.id === productId)
  const movement = applyStockChange(draft, target, change, {
    type,
    reason: reason.trim(),
    referenceId: type === 'adjustment' ? 'MANUAL' : 'MANUAL',
    at: new Date().toISOString(),
  })
  refreshTrend(draft)
  return { db: draft, movement }
}

// ---------------------------------------------------------------------------
// Suppliers
// ---------------------------------------------------------------------------

export function addSupplier(db, input) {
  const { valid, errors } = validateSupplier(input, { suppliers: db.suppliers, excludeId: null })
  if (!valid) {
    const error = new Error('Please fix the highlighted fields.')
    error.fieldErrors = errors
    throw error
  }
  const draft = clone(db)
  const supplier = {
    id: uid('sup'),
    name: input.name.trim(),
    contactPerson: input.contactPerson.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    address: String(input.address || '').trim(),
    city: input.city.trim(),
    country: input.country.trim(),
    category: input.category,
    status: input.status,
    notes: String(input.notes || '').trim(),
    createdAt: new Date().toISOString(),
  }
  draft.suppliers.unshift(supplier)
  createNotification(draft, {
    title: 'Supplier added',
    description: `${supplier.name} was added to the supplier directory.`,
    type: 'info',
    entityRef: supplier.id,
  })
  return { db: draft, supplier }
}

export function updateSupplier(db, id, input) {
  const existing = db.suppliers.find((s) => s.id === id)
  if (!existing) throw new Error('Supplier not found.')
  const { valid, errors } = validateSupplier(input, { suppliers: db.suppliers, excludeId: id })
  if (!valid) {
    const error = new Error('Please fix the highlighted fields.')
    error.fieldErrors = errors
    throw error
  }
  const draft = clone(db)
  const supplier = draft.suppliers.find((s) => s.id === id)
  Object.assign(supplier, {
    name: input.name.trim(),
    contactPerson: input.contactPerson.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    address: String(input.address || '').trim(),
    city: input.city.trim(),
    country: input.country.trim(),
    category: input.category,
    status: input.status,
    notes: String(input.notes || '').trim(),
  })
  return { db: draft, supplier }
}

export function deleteSupplier(db, id) {
  const existing = db.suppliers.find((s) => s.id === id)
  if (!existing) throw new Error('Supplier not found.')
  const deps = getSupplierDependencies(id, db.products, db.purchaseOrders)
  if (deps.blocked) {
    throw new Error(
      `Cannot delete ${existing.name}. ${deps.productCount} product(s) and ${deps.orderCount} purchase order(s) reference this supplier. Reassign or remove those records first.`
    )
  }
  const draft = clone(db)
  draft.suppliers = draft.suppliers.filter((s) => s.id !== id)
  return { db: draft }
}

// ---------------------------------------------------------------------------
// Purchase orders
// ---------------------------------------------------------------------------

export function createPurchaseOrder(db, input) {
  const { valid, errors } = validatePurchaseOrder(input, { suppliers: db.suppliers })
  if (!valid) {
    const error = new Error('Please fix the highlighted fields.')
    error.fieldErrors = errors
    throw error
  }
  const draft = clone(db)
  const seq = nextSequence(
    draft.purchaseOrders.map((po) => po.poNumber),
    'PO-2026-'
  )
  const poNumber = `PO-2026-${String(seq).padStart(4, '0')}`
  const at = new Date().toISOString()
  const items = input.items.map((item) => {
    const product = draft.products.find((p) => p.id === item.productId)
    return {
      productId: item.productId,
      name: product.name,
      sku: product.sku,
      quantity: Number(item.quantity),
      unitCost: Number(item.unitCost),
      receivedQty: 0,
    }
  })
  const purchaseOrder = {
    id: uid('po'),
    poNumber,
    supplierId: input.supplierId,
    orderDate: at,
    expectedDelivery: new Date(`${input.expectedDelivery}T12:00:00`).toISOString(),
    status: 'draft',
    items,
    notes: String(input.notes || '').trim(),
    createdAt: at,
    updatedAt: at,
    activity: [{ at, message: `Purchase order ${poNumber} created as draft.` }],
  }
  draft.purchaseOrders.unshift(purchaseOrder)
  return { db: draft, purchaseOrder }
}

export function approvePurchaseOrder(db, poId) {
  const po = db.purchaseOrders.find((p) => p.id === poId)
  if (!po) throw new Error('Purchase order not found.')
  if (!['draft', 'pending'].includes(po.status)) throw new Error('Only draft or pending orders can be approved.')
  const draft = clone(db)
  const target = draft.purchaseOrders.find((p) => p.id === poId)
  const at = new Date().toISOString()
  target.status = 'approved'
  target.updatedAt = at
  target.activity.unshift({ at, message: 'Purchase order approved.' })
  createNotification(draft, {
    title: 'Purchase order approved',
    description: `${target.poNumber} has been approved and is ready to send to the supplier.`,
    type: 'info',
    entityRef: target.id,
  })
  return { db: draft, purchaseOrder: target }
}

export function markPurchaseOrderInTransit(db, poId) {
  const po = db.purchaseOrders.find((p) => p.id === poId)
  if (!po) throw new Error('Purchase order not found.')
  if (po.status !== 'approved') throw new Error('Approve the purchase order before marking it in transit.')
  const draft = clone(db)
  const target = draft.purchaseOrders.find((p) => p.id === poId)
  const at = new Date().toISOString()
  target.status = 'in-transit'
  target.updatedAt = at
  target.activity.unshift({ at, message: 'Marked as in transit.' })
  return { db: draft, purchaseOrder: target }
}

export function receivePurchaseOrder(db, poId, receipts) {
  const po = db.purchaseOrders.find((p) => p.id === poId)
  if (!po) throw new Error('Purchase order not found.')
  if (!canReceive(po)) {
    if (po.status === 'received') throw new Error('This purchase order has already been fully received.')
    if (po.status === 'cancelled') throw new Error('Cancelled purchase orders cannot be received.')
    throw new Error('This purchase order must be approved or in transit before receiving stock.')
  }

  const entries = Array.isArray(receipts) ? receipts : []
  const valid = entries.filter((r) => Number(r.quantity) > 0)
  if (valid.length === 0) throw new Error('Enter at least one quantity to receive.')

  // Validate everything before mutating any state.
  const validated = []
  for (const entry of valid) {
    const item = po.items.find((i) => i.productId === entry.productId)
    if (!item) throw new Error('Received product is not part of this purchase order.')
    const qty = Number(entry.quantity)
    if (!Number.isInteger(qty) || qty <= 0) throw new Error(`Enter a whole number for ${item.name}.`)
    const outstanding = poOutstandingQty(item)
    if (qty > outstanding) {
      throw new Error(`Cannot receive ${qty} of ${item.name}. Only ${outstanding} outstanding.`)
    }
    if (!db.products.some((p) => p.id === item.productId)) {
      throw new Error(`${item.name} no longer exists in inventory and cannot be received.`)
    }
    validated.push({ item, qty })
  }

  const draft = clone(db)
  const target = draft.purchaseOrders.find((p) => p.id === poId)
  const at = new Date().toISOString()
  let receivedUnits = 0

  for (const { item, qty } of validated) {
    const targetItem = target.items.find((i) => i.productId === item.productId)
    const product = draft.products.find((p) => p.id === item.productId)
    applyStockChange(draft, product, qty, {
      type: 'receipt',
      reason: `Received against ${target.poNumber}`,
      referenceId: target.poNumber,
      at,
    })
    targetItem.receivedQty = Number(targetItem.receivedQty || 0) + qty
    receivedUnits += qty
  }

  const totalQty = target.items.reduce((s, i) => s + i.quantity, 0)
  const totalReceived = target.items.reduce((s, i) => s + Number(i.receivedQty || 0), 0)
  target.status = totalReceived >= totalQty ? 'received' : 'partially-received'
  target.updatedAt = at
  target.activity.unshift({
    at,
    message: `Received ${receivedUnits} unit(s)${target.status === 'received' ? ' — order fully received.' : '.'}`,
  })
  createNotification(draft, {
    title: target.status === 'received' ? 'Purchase order received' : 'Partial stock received',
    description:
      target.status === 'received'
        ? `${target.poNumber} was fully received. ${receivedUnits} units added to stock.`
        : `${receivedUnits} unit(s) received against ${target.poNumber}. Order remains open.`,
    type: 'positive',
    entityRef: target.id,
  })
  refreshTrend(draft)
  return { db: draft, purchaseOrder: target }
}

export function cancelPurchaseOrder(db, poId) {
  const po = db.purchaseOrders.find((p) => p.id === poId)
  if (!po) throw new Error('Purchase order not found.')
  if (po.status === 'received' || po.status === 'partially-received') {
    throw new Error(
      po.status === 'received'
        ? 'Received purchase orders cannot be cancelled.'
        : 'Partially received orders cannot be cancelled. Receive or leave the remaining balance open.'
    )
  }
  if (!canCancel(po)) throw new Error('This purchase order cannot be cancelled.')
  const draft = clone(db)
  const target = draft.purchaseOrders.find((p) => p.id === poId)
  const at = new Date().toISOString()
  target.status = 'cancelled'
  target.updatedAt = at
  target.activity.unshift({ at, message: 'Purchase order cancelled.' })
  return { db: draft, purchaseOrder: target }
}

// ---------------------------------------------------------------------------
// Settings & notifications
// ---------------------------------------------------------------------------

export function updateSettings(db, patch) {
  const draft = clone(db)
  draft.settings = { ...draft.settings, ...patch }
  return { db: draft }
}

export function markNotificationRead(db, id) {
  const draft = clone(db)
  const notification = draft.notifications.find((n) => n.id === id)
  if (notification) notification.read = true
  return { db: draft }
}

export function markAllNotificationsRead(db) {
  const draft = clone(db)
  draft.notifications = draft.notifications.map((n) => ({ ...n, read: true }))
  return { db: draft }
}

export function clearNotifications(db) {
  const draft = clone(db)
  draft.notifications = []
  return { db: draft }
}

export function dismissNotification(db, id) {
  const draft = clone(db)
  draft.notifications = draft.notifications.filter((n) => n.id !== id)
  return { db: draft }
}

export function getPurchaseOrderTotal(po) {
  return poItemsTotal(po.items)
}
