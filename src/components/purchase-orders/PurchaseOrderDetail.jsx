import { CheckCircle2, Truck, PackageCheck, XCircle, ArrowRight, FileText } from 'lucide-react'
import { Drawer } from '../shared/Modal'
import { PurchaseOrderStatusBadge } from '../shared/StatusBadge'
import { canCancel, canReceive } from '../../services/purchaseOrderService'
import { formatCurrency, formatDate, formatDateTime, formatNumber, formatRelative } from '../../utils/format'

export function PurchaseOrderDetail({ open, onClose, po, supplier, onApprove, onTransit, onReceive, onCancel }) {
  if (!po) return null
  const receivedPct = po.totalQty > 0 ? (po.receivedQty / po.totalQty) * 100 : 0
  const activity = [...(po.activity || [])].sort((a, b) => new Date(b.at) - new Date(a.at))

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={po.poNumber}
      description={`Raised ${formatDate(po.orderDate)} · ${po.items.length} line items`}
      width="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {canCancel(po) && (
              <button type="button" className="btn-ghost text-critical" onClick={onCancel}>
                <XCircle size={15} /> Cancel order
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {(po.status === 'draft' || po.status === 'pending') && (
              <button type="button" className="btn-primary" onClick={onApprove}>
                <CheckCircle2 size={15} /> Approve order
              </button>
            )}
            {po.status === 'approved' && (
              <button type="button" className="btn-secondary" onClick={onTransit}>
                <Truck size={15} /> Mark in transit
              </button>
            )}
            {canReceive(po) && (
              <button type="button" className="btn-primary" onClick={onReceive}>
                <PackageCheck size={15} /> Receive stock
              </button>
            )}
            {po.status === 'received' && (
              <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-medium" style={{ background: 'var(--positive-soft)', color: 'var(--positive)' }}>
                <CheckCircle2 size={15} /> Fully received
              </span>
            )}
            {po.status === 'cancelled' && (
              <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-medium" style={{ background: 'var(--critical-soft)', color: 'var(--critical)' }}>
                <XCircle size={15} /> Order cancelled
              </span>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <PurchaseOrderStatusBadge status={po.status} />
          {po.status !== 'received' && po.status !== 'cancelled' && new Date(po.expectedDelivery) < new Date() && (
            <span className="text-[11.5px] font-medium" style={{ color: 'var(--warning)' }}>
              Past expected delivery date
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-ink-border bg-ink-elevated/40 p-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Order date</p>
            <p className="mt-0.5 text-[13px] font-medium text-content-primary">{formatDate(po.orderDate)}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Expected</p>
            <p className="mt-0.5 text-[13px] font-medium text-content-primary">{formatDate(po.expectedDelivery)}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Total value</p>
            <p className="num mt-0.5 text-[13px] font-semibold text-content-primary">{formatCurrency(po.totalValue)}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Received</p>
            <p className="num mt-0.5 text-[13px] font-semibold text-content-primary">
              {formatNumber(po.receivedQty)} / {formatNumber(po.totalQty)}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-card">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${receivedPct}%`, background: receivedPct >= 100 ? 'var(--positive)' : 'var(--accent)' }}
              />
            </div>
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[13px] font-semibold text-content-primary">Supplier</h4>
          <div className="rounded-xl border border-ink-border bg-ink-elevated/40 p-4">
            <p className="text-[13px] font-semibold text-content-primary">{po.supplierName}</p>
            {supplier && (
              <div className="mt-1 grid grid-cols-1 gap-1 text-[12px] text-content-secondary sm:grid-cols-2">
                <span>{supplier.contactPerson}</span>
                <span>{supplier.email}</span>
                <span>{supplier.phone}</span>
                <span>{supplier.city}, {supplier.country}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[13px] font-semibold text-content-primary">Items</h4>
          <div className="overflow-x-auto rounded-xl border border-ink-border">
            <table className="data-table min-w-[560px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="text-right">Ordered</th>
                  <th className="text-right">Received</th>
                  <th className="text-right">Outstanding</th>
                  <th className="text-right">Unit cost</th>
                  <th className="text-right">Line total</th>
                </tr>
              </thead>
              <tbody>
                {po.items.map((item) => {
                  const outstanding = Math.max(0, item.quantity - (item.receivedQty || 0))
                  return (
                    <tr key={item.productId}>
                      <td>
                        <p className="text-[12.5px] font-medium text-content-primary">{item.name}</p>
                        <p className="mono text-[11px] text-content-muted">{item.sku}</p>
                      </td>
                      <td className="text-right num text-[12.5px]">{formatNumber(item.quantity)}</td>
                      <td className="text-right num text-[12.5px]" style={{ color: item.receivedQty ? 'var(--positive)' : 'var(--text-muted)' }}>
                        {formatNumber(item.receivedQty || 0)}
                      </td>
                      <td className="text-right num text-[12.5px]" style={{ color: outstanding > 0 ? 'var(--warning)' : 'var(--text-muted)' }}>
                        {formatNumber(outstanding)}
                      </td>
                      <td className="text-right num text-[12.5px] text-content-secondary">{formatCurrency(item.unitCost)}</td>
                      <td className="text-right num text-[12.5px] font-medium text-content-primary">{formatCurrency(item.quantity * item.unitCost)}</td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={5} className="text-right text-[12px] font-medium text-content-secondary">Total</td>
                  <td className="text-right num text-[13px] font-bold text-content-primary">{formatCurrency(po.totalValue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {po.notes && (
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-content-primary"><FileText size={14} /> Notes</h4>
            <p className="rounded-lg border border-ink-border bg-ink-elevated/40 px-3.5 py-3 text-[12.5px] leading-relaxed text-content-secondary">{po.notes}</p>
          </div>
        )}

        <div>
          <h4 className="mb-2 text-[13px] font-semibold text-content-primary">Activity history</h4>
          <ol className="space-y-3">
            {activity.map((entry, index) => (
              <li key={`${entry.at}-${index}`} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: index === 0 ? 'var(--accent)' : 'var(--border-strong)' }} />
                <div className="min-w-0">
                  <p className="text-[12.5px] text-content-primary">{entry.message}</p>
                  <p className="text-[11px] text-content-muted" title={formatDateTime(entry.at)}>
                    {formatRelative(entry.at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Drawer>
  )
}
