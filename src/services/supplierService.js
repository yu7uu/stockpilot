export function enrichSupplier(supplier, products = [], purchaseOrders = []) {
  const supplied = products.filter((p) => p.supplierId === supplier.id)
  const orders = purchaseOrders.filter((po) => po.supplierId === supplier.id)
  const countedOrders = orders.filter((po) => po.status !== 'cancelled')
  const totalOrderValue = countedOrders.reduce(
    (sum, po) => sum + po.items.reduce((s, i) => s + i.quantity * i.unitCost, 0),
    0
  )
  return {
    ...supplier,
    productsSupplied: supplied.length,
    productNames: supplied.map((p) => p.name),
    totalOrders: orders.length,
    openOrders: orders.filter((po) => ['pending', 'approved', 'in-transit', 'partially-received'].includes(po.status)).length,
    totalOrderValue,
  }
}

export function enrichSuppliers(suppliers, products, purchaseOrders) {
  return suppliers.map((s) => enrichSupplier(s, products, purchaseOrders))
}

export function computeSupplierSummary(suppliers, products, purchaseOrders) {
  const enriched = enrichSuppliers(suppliers, products, purchaseOrders)
  return {
    suppliers: enriched,
    total: enriched.length,
    active: enriched.filter((s) => s.status === 'active').length,
    inactive: enriched.filter((s) => s.status === 'inactive').length,
    totalOrderValue: enriched.reduce((sum, s) => sum + s.totalOrderValue, 0),
  }
}

export function validateSupplier(input, { suppliers, excludeId }) {
  const errors = {}
  if (!String(input.name || '').trim()) errors.name = 'Company name is required.'
  else if (
    suppliers.some(
      (s) => s.name.toLowerCase() === String(input.name).trim().toLowerCase() && s.id !== excludeId
    )
  ) {
    errors.name = 'A supplier with this name already exists.'
  }
  if (!String(input.contactPerson || '').trim()) errors.contactPerson = 'Contact person is required.'
  const email = String(input.email || '').trim()
  if (!email) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.'
  const phone = String(input.phone || '').trim()
  if (!phone) errors.phone = 'Phone is required.'
  else if (!/[0-9]{6,}/.test(phone.replace(/[\s+()-]/g, ''))) errors.phone = 'Enter a valid phone number.'
  if (!String(input.city || '').trim()) errors.city = 'City is required.'
  if (!String(input.country || '').trim()) errors.country = 'Country is required.'
  if (!input.category) errors.category = 'Category is required.'
  if (!input.status) errors.status = 'Status is required.'
  return { valid: Object.keys(errors).length === 0, errors }
}

export function getSupplierDependencies(supplierId, products, purchaseOrders) {
  const productCount = products.filter((p) => p.supplierId === supplierId).length
  const orderCount = purchaseOrders.filter((po) => po.supplierId === supplierId).length
  return { productCount, orderCount, blocked: productCount > 0 || orderCount > 0 }
}
