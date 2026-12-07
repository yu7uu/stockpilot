import { Link } from 'react-router-dom'
import { ArrowRight, Boxes, Hash, Clock } from 'lucide-react'
import { Drawer } from '../shared/Modal'
import { MovementTypeBadge } from '../shared/StatusBadge'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'

export function MovementDetail({ open, onClose, movement, product }) {
  if (!movement) return null
  const positive = movement.quantity > 0
  const neutral = movement.quantity === 0

  return (
    <Drawer open={open} onClose={onClose} title="Movement details" description={movement.id} width="md">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <MovementTypeBadge type={movement.type} />
          <span className="text-[11px] text-content-muted">{formatRelative(movement.createdAt)}</span>
        </div>

        <div className="rounded-xl border border-ink-border bg-ink-elevated/40 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-card text-content-muted">
              <Boxes size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-content-primary">{movement.productName}</p>
              <p className="mono text-[11px] text-content-muted">{movement.sku}</p>
            </div>
          </div>
          {product && (
            <Link
              to={`/inventory?product=${product.id}`}
              className="mt-2 inline-flex items-center gap-1 text-[11px] text-content-secondary hover:text-content-primary"
            >
              Open product <ArrowRight size={12} />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-ink-border px-3 py-3 text-center">
            <p className="text-[10.5px] uppercase tracking-[0.08em] text-content-muted">Previous</p>
            <p className="num mt-1 text-lg font-bold text-content-primary">{formatNumber(movement.previousQty)}</p>
          </div>
          <div
            className="rounded-lg border px-3 py-3 text-center"
            style={{
              borderColor: neutral ? 'var(--border)' : positive ? 'var(--positive)' : 'var(--critical)',
              background: neutral ? 'var(--hover)' : positive ? 'var(--positive-soft)' : 'var(--critical-soft)',
            }}
          >
            <p className="text-[10.5px] uppercase tracking-[0.08em] text-content-muted">Change</p>
            <p
              className="num mt-1 text-lg font-bold"
              style={{ color: neutral ? 'var(--text-secondary)' : positive ? 'var(--positive)' : 'var(--critical)' }}
            >
              {positive ? '+' : ''}{formatNumber(movement.quantity)}
            </p>
          </div>
          <div className="rounded-lg border border-ink-border px-3 py-3 text-center">
            <p className="text-[10.5px] uppercase tracking-[0.08em] text-content-muted">New</p>
            <p className="num mt-1 text-lg font-bold text-content-primary">{formatNumber(movement.newQty)}</p>
          </div>
        </div>

        <dl className="space-y-3 rounded-xl border border-ink-border p-4">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-[12px] text-content-muted">Reason</dt>
            <dd className="max-w-[65%] text-right text-[12.5px] text-content-primary">{movement.reason || '—'}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-[12px] text-content-muted"><Hash size={12} /> Reference</dt>
            <dd className="mono max-w-[65%] text-right text-[12px] text-content-primary">{movement.referenceId || '—'}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-[12px] text-content-muted"><Clock size={12} /> Timestamp</dt>
            <dd className="max-w-[65%] text-right text-[12px] text-content-primary">{formatDateTime(movement.createdAt)}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-[12px] text-content-muted">Movement ID</dt>
            <dd className="mono max-w-[65%] truncate text-right text-[11px] text-content-secondary">{movement.id}</dd>
          </div>
        </dl>
      </div>
    </Drawer>
  )
}
