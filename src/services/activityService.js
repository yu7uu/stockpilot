const MOVEMENT_TITLES = {
  receipt: 'Stock received',
  in: 'Stock added',
  out: 'Stock issued',
  adjustment: 'Quantity adjusted',
  return: 'Return recorded',
}

export function buildActivityFeed(db, limit = 8) {
  const items = []

  for (const m of db.movements.slice(0, 40)) {
    items.push({
      id: `mov-${m.id}`,
      kind: 'movement',
      tone: m.type === 'out' ? 'critical' : m.type === 'adjustment' ? 'info' : 'positive',
      title: MOVEMENT_TITLES[m.type] || 'Stock movement',
      description: `${m.productName} · ${m.quantity > 0 ? '+' : ''}${m.quantity} ${m.previousQty}→${m.newQty}`,
      at: m.createdAt,
      to: `/movements?movement=${m.id}`,
    })
  }

  for (const po of db.purchaseOrders) {
    for (const entry of po.activity || []) {
      items.push({
        id: `po-${po.id}-${entry.at}`,
        kind: 'purchase-order',
        tone: entry.message.includes('cancelled') ? 'critical' : 'info',
        title: 'Purchase order',
        description: entry.message,
        at: entry.at,
        to: `/purchase-orders?po=${po.id}`,
      })
    }
  }

  for (const s of db.suppliers) {
    items.push({
      id: `sup-${s.id}`,
      kind: 'supplier',
      tone: 'neutral',
      title: 'Supplier added',
      description: `${s.name} · ${s.city}`,
      at: s.createdAt,
      to: `/suppliers?supplier=${s.id}`,
    })
  }

  for (const n of db.notifications.slice(0, 12)) {
    if (!['warning', 'critical'].includes(n.type)) continue
    items.push({
      id: `ntf-${n.id}`,
      kind: 'alert',
      tone: n.type === 'critical' ? 'critical' : 'warning',
      title: 'Low-stock alert',
      description: n.title,
      at: n.createdAt,
      to: n.entityRef?.startsWith('prd_') ? `/inventory?product=${n.entityRef}` : '/inventory',
    })
  }

  const seen = new Set()
  return items
    .filter((item) => {
      const key = `${item.title}|${item.description}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, limit)
}
