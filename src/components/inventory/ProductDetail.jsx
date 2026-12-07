import { Link } from 'react-router-dom'
import { Pencil, SlidersHorizontal, Trash2, ArrowRight, Building2, Mail, Phone, MapPin } from 'lucide-react'
import { Drawer } from '../shared/Modal'
import { StockStatusBadge, MovementTypeBadge } from '../shared/StatusBadge'
import { Avatar } from '../shared/Avatar'
import { formatCurrency, formatDate, formatNumber, formatRelative } from '../../utils/format'

function InfoRow({ label, value, mono }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.1em] text-content-muted">{label}</dt>
      <dd className={`mt-0.5 text-[13px] text-content-primary ${mono ? 'mono text-[12px]' : ''}`}>{value}</dd>
    </div>
  )
}

export function ProductDetail({ open, onClose, product, movements, supplier, onEdit, onAdjust, onDelete }) {
  if (!product) return null
  const productMovements = movements.filter((m) => m.productId === product.id).slice(0, 6)
  const stockPct = product.reorderLevel > 0 ? Math.min(100, (product.quantity / (product.reorderLevel * 2)) * 100) : 100

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Product details"
      description={product.sku}
      width="lg"
      footer={
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className="btn-ghost text-critical" onClick={onDelete}>
            <Trash2 size={15} /> Delete
          </button>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={onEdit}>
              <Pencil size={15} /> Edit
            </button>
            <button type="button" className="btn-primary" onClick={onAdjust}>
              <SlidersHorizontal size={15} /> Adjust stock
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Avatar name={product.name} size={52} square />
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold leading-tight text-content-primary">{product.name}</h3>
            <p className="mt-0.5 text-[13px] text-content-secondary">{product.category}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StockStatusBadge status={product.status} />
              <span className="mono rounded border border-ink-border bg-ink-elevated px-1.5 py-0.5 text-[11px] text-content-secondary">
                {product.sku}
              </span>
            </div>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-content-secondary">{product.description}</p>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-ink-border bg-ink-elevated/40 p-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">On hand</p>
            <p className="num mt-0.5 text-xl font-bold text-content-primary">
              {formatNumber(product.quantity)} <span className="text-xs font-normal text-content-muted">{product.uom}</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Stock value</p>
            <p className="num mt-0.5 text-xl font-bold text-content-primary">{formatCurrency(product.stockValue, { compact: true })}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Retail value</p>
            <p className="num mt-0.5 text-xl font-bold text-content-primary">{formatCurrency(product.sellingValue, { compact: true })}</p>
          </div>
          <div className="col-span-2 sm:col-span-3">
            <div className="mb-1 flex items-center justify-between text-[11px] text-content-muted">
              <span>Stock vs reorder level ({formatNumber(product.reorderLevel)})</span>
              <span className="num">{stockPct.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-card">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(2, stockPct)}%`,
                  background:
                    product.status === 'out' || product.status === 'critical'
                      ? 'var(--critical)'
                      : product.status === 'low'
                        ? 'var(--warning)'
                        : 'var(--accent)',
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <h4 className="mb-2.5 text-[13px] font-semibold text-content-primary">Product information</h4>
            <dl className="grid grid-cols-2 gap-3">
              <InfoRow label="Category" value={product.category} />
              <InfoRow label="Unit of measure" value={product.uom} />
              <InfoRow label="Unit cost" value={formatCurrency(product.unitCost, { decimals: 2 })} />
              <InfoRow label="Selling price" value={formatCurrency(product.sellingPrice, { decimals: 2 })} />
              <InfoRow label="Gross margin" value={`${product.margin.toFixed(1)}%`} />
              <InfoRow label="Updated" value={formatDate(product.updatedAt)} />
            </dl>
          </div>
          <div>
            <h4 className="mb-2.5 text-[13px] font-semibold text-content-primary">Replenishment</h4>
            <dl className="grid grid-cols-2 gap-3">
              <InfoRow label="Reorder level" value={formatNumber(product.reorderLevel)} />
              <InfoRow label="Reorder qty" value={formatNumber(product.reorderQuantity)} />
              <InfoRow label="Critical at" value={formatNumber(product.criticalThreshold)} />
              <InfoRow label="Suggested" value={formatNumber(product.suggestedReorder)} />
            </dl>
          </div>
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-content-primary">Supplier</h4>
            {supplier && (
              <Link to={`/suppliers?supplier=${supplier.id}`} className="text-[11px] text-content-secondary hover:text-content-primary">
                View supplier
              </Link>
            )}
          </div>
          {supplier ? (
            <div className="rounded-xl border border-ink-border bg-ink-elevated/40 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={supplier.name} size={38} square />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-content-primary">{supplier.name}</p>
                  <p className="truncate text-[11px] text-content-muted">{supplier.contactPerson}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 text-[12px] text-content-secondary sm:grid-cols-2">
                <span className="flex items-center gap-1.5"><Mail size={12} className="text-content-muted" /> {supplier.email}</span>
                <span className="flex items-center gap-1.5"><Phone size={12} className="text-content-muted" /> {supplier.phone}</span>
                <span className="flex items-center gap-1.5 sm:col-span-2"><MapPin size={12} className="text-content-muted" /> {supplier.city}, {supplier.country}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-content-muted">No supplier assigned.</p>
          )}
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-content-primary">Recent stock movements</h4>
            <Link to={`/movements?product=${product.id}`} className="inline-flex items-center gap-1 text-[11px] text-content-secondary hover:text-content-primary">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {productMovements.length === 0 ? (
            <p className="rounded-lg border border-ink-border bg-ink-elevated/30 px-3 py-4 text-center text-[12px] text-content-muted">
              No movements recorded for this product yet.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-ink-border">
              {productMovements.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <MovementTypeBadge type={m.type} />
                      <span className="mono text-[11px] text-content-muted">{m.referenceId}</span>
                    </div>
                    <p className="mt-1 truncate text-[12px] text-content-secondary">{m.reason}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className="num text-[13px] font-semibold"
                      style={{ color: m.quantity > 0 ? 'var(--positive)' : m.quantity < 0 ? 'var(--critical)' : 'var(--text-secondary)' }}
                    >
                      {m.quantity > 0 ? '+' : ''}
                      {formatNumber(m.quantity)}
                    </p>
                    <p className="text-[10px] text-content-muted">{formatRelative(m.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Drawer>
  )
}
