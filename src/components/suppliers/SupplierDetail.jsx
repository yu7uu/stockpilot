import { Link } from 'react-router-dom'
import { Pencil, Trash2, Mail, Phone, MapPin, Building2, ClipboardList, Boxes, ArrowRight } from 'lucide-react'
import { Drawer } from '../shared/Modal'
import { SupplierStatusBadge, StockStatusBadge, PurchaseOrderStatusBadge } from '../shared/StatusBadge'
import { Avatar } from '../shared/Avatar'
import { formatCurrency, formatDate } from '../../utils/format'

export function SupplierDetail({ open, onClose, supplier, products, purchaseOrders, onEdit, onDelete, blocked }) {
  if (!supplier) return null
  const supplied = products.filter((p) => p.supplierId === supplier.id)
  const orders = purchaseOrders.filter((po) => po.supplierId === supplier.id).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
  const activeValue = orders
    .filter((po) => po.status !== 'cancelled')
    .reduce((sum, po) => sum + po.items.reduce((s, i) => s + i.quantity * i.unitCost, 0), 0)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Supplier details"
      description={supplier.category}
      width="lg"
      footer={
        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            className="btn-ghost text-critical"
            onClick={onDelete}
            disabled={blocked}
            title={blocked ? 'Reassign products and purchase orders before deleting this supplier.' : 'Delete supplier'}
          >
            <Trash2 size={15} /> Delete
          </button>
          <button type="button" className="btn-primary" onClick={onEdit}>
            <Pencil size={15} /> Edit supplier
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Avatar name={supplier.name} size={52} square />
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold leading-tight text-content-primary">{supplier.name}</h3>
            <p className="mt-0.5 text-[13px] text-content-secondary">{supplier.contactPerson}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <SupplierStatusBadge status={supplier.status} />
              <span className="rounded border border-ink-border bg-ink-elevated px-1.5 py-0.5 text-[11px] text-content-secondary">{supplier.category}</span>
            </div>
          </div>
        </div>

        {supplier.notes && (
          <p className="rounded-lg border border-ink-border bg-ink-elevated/40 px-3.5 py-3 text-[12.5px] leading-relaxed text-content-secondary">
            {supplier.notes}
          </p>
        )}

        <div className="space-y-2.5 rounded-xl border border-ink-border bg-ink-elevated/40 p-4 text-[13px]">
          <p className="flex items-center gap-2 text-content-secondary"><Mail size={14} className="text-content-muted" /> {supplier.email}</p>
          <p className="flex items-center gap-2 text-content-secondary"><Phone size={14} className="text-content-muted" /> {supplier.phone}</p>
          <p className="flex items-start gap-2 text-content-secondary">
            <MapPin size={14} className="mt-0.5 shrink-0 text-content-muted" />
            <span>{supplier.address ? `${supplier.address}, ` : ''}{supplier.city}, {supplier.country}</span>
          </p>
          <p className="flex items-center gap-2 text-content-secondary"><Building2 size={14} className="text-content-muted" /> Added {formatDate(supplier.createdAt)}</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Products', value: supplied.length, icon: Boxes },
            { label: 'Orders', value: orders.length, icon: ClipboardList },
            { label: 'Total value', value: formatCurrency(activeValue, { compact: true }), icon: Building2 },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-ink-border px-3 py-3">
              <stat.icon size={15} className="text-content-muted" />
              <p className="num mt-1.5 text-lg font-bold leading-none text-content-primary">{stat.value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-content-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-content-primary">Products supplied</h4>
            <Link to={`/inventory?supplier=${supplier.id}`} className="inline-flex items-center gap-1 text-[11px] text-content-secondary hover:text-content-primary">
              Inventory <ArrowRight size={12} />
            </Link>
          </div>
          {supplied.length === 0 ? (
            <p className="rounded-lg border border-ink-border bg-ink-elevated/30 px-3 py-4 text-center text-[12px] text-content-muted">No products linked to this supplier.</p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-ink-border">
              {supplied.map((p) => (
                <li key={p.id}>
                  <Link to={`/inventory?product=${p.id}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-ink-elevated">
                    <span className="min-w-0">
                      <span className="block truncate text-[12.5px] font-medium text-content-primary">{p.name}</span>
                      <span className="mono block text-[11px] text-content-muted">{p.sku}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5">
                      <span className="num text-[12px] text-content-secondary">{p.quantity} {p.uom}</span>
                      <StockStatusBadge status={p.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-content-primary">Purchase order history</h4>
            <Link to="/purchase-orders" className="inline-flex items-center gap-1 text-[11px] text-content-secondary hover:text-content-primary">
              All orders <ArrowRight size={12} />
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="rounded-lg border border-ink-border bg-ink-elevated/30 px-3 py-4 text-center text-[12px] text-content-muted">No purchase orders for this supplier.</p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-ink-border">
              {orders.slice(0, 6).map((po) => {
                const value = po.items.reduce((s, i) => s + i.quantity * i.unitCost, 0)
                return (
                  <li key={po.id}>
                    <Link to={`/purchase-orders?po=${po.id}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-ink-elevated">
                      <span className="min-w-0">
                        <span className="mono block text-[12px] font-medium text-content-primary">{po.poNumber}</span>
                        <span className="block text-[11px] text-content-muted">{formatDate(po.orderDate)} · {formatCurrency(value)}</span>
                      </span>
                      <PurchaseOrderStatusBadge status={po.status} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {blocked && (
          <p className="rounded-lg border border-ink-border bg-ink-elevated/40 px-3.5 py-3 text-[11.5px] leading-relaxed text-content-muted">
            This supplier is referenced by existing products or purchase orders. Reassign or remove those records before deletion.
          </p>
        )}
      </div>
    </Drawer>
  )
}
