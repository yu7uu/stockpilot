import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Equal } from 'lucide-react'
import { Modal } from '../shared/Modal'
import { Field } from '../shared/Field'
import { StockStatusBadge } from '../shared/StatusBadge'
import { deriveStockStatus } from '../../utils/status'
import { formatNumber } from '../../utils/format'
import { cn } from '../../utils/cn'

const MODES = [
  { key: 'in', label: 'Increase', icon: ArrowUp },
  { key: 'out', label: 'Decrease', icon: ArrowDown },
  { key: 'set', label: 'Set exact', icon: Equal },
]

const QUICK_REASONS = {
  in: ['Purchase received', 'Customer return', 'Stock correction', 'Opening balance'],
  out: ['Damaged goods', 'Stock issued', 'Sample dispatch', 'Stock correction'],
  set: ['Cycle count reconciliation', 'Stocktake correction', 'Data correction'],
}

export function AdjustStockModal({ open, onClose, product, onSubmit }) {
  const [mode, setMode] = useState('in')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState(null)
  const [reasonError, setReasonError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setMode('in')
      setQuantity('')
      setReason('')
      setError(null)
      setReasonError(null)
    }
  }, [open, product?.id])

  if (!product) return null

  const current = product.quantity
  const numeric = Number(quantity)
  let preview = current
  let delta = 0
  if (quantity !== '' && !Number.isNaN(numeric)) {
    if (mode === 'in') {
      preview = current + numeric
      delta = numeric
    } else if (mode === 'out') {
      preview = current - numeric
      delta = -numeric
    } else {
      preview = numeric
      delta = numeric - current
    }
  }
  const threshold = product.criticalThreshold ?? 5
  const previewStatus = deriveStockStatus(Math.max(0, preview), product.reorderLevel, threshold)

  const validate = () => {
    let ok = true
    if (quantity === '' || Number.isNaN(numeric)) {
      setError('Enter a quantity.')
      ok = false
    } else if (!Number.isInteger(numeric)) {
      setError('Quantity must be a whole number.')
      ok = false
    } else if (mode === 'set' && numeric < 0) {
      setError('Quantity cannot be negative.')
      ok = false
    } else if (mode !== 'set' && numeric <= 0) {
      setError('Quantity must be greater than zero.')
      ok = false
    } else if (mode === 'out' && numeric > current) {
      setError(`Cannot remove more than the ${formatNumber(current)} units on hand.`)
      ok = false
    } else if (mode === 'set' && numeric === current) {
      setError('The new quantity matches the current quantity.')
      ok = false
    }
    if (!reason.trim()) {
      setReasonError('A reason is required for the audit trail.')
      ok = false
    }
    return ok
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)
    setReasonError(null)
    if (!validate()) return
    setBusy(true)
    const payload =
      mode === 'set'
        ? { newQuantity: numeric, type: 'adjustment', reason }
        : { delta, type: mode, reason }
    const result = onSubmit(product.id, payload)
    setBusy(false)
    if (result?.ok) onClose()
    else if (result?.error) setError(result.error.message)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Adjust stock"
      description={`${product.name} · ${product.sku}`}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="adjust-form" className="btn-primary" disabled={busy || delta === 0}>
            {busy ? 'Applying…' : 'Apply adjustment'}
          </button>
        </div>
      }
    >
      <form id="adjust-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex items-center justify-between rounded-xl border border-ink-border bg-ink-elevated/50 px-4 py-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-content-muted">On hand</p>
            <p className="num mt-0.5 text-xl font-bold text-content-primary">
              {formatNumber(current)} <span className="text-sm font-normal text-content-muted">{product.uom}</span>
            </p>
          </div>
          <StockStatusBadge status={product.status} />
        </div>

        <div>
          <p className="field-label">Operation</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Adjustment operation">
            {MODES.map((m) => {
              const Icon = m.icon
              const activeMode = mode === m.key
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setMode(m.key)
                    setQuantity('')
                    setError(null)
                  }}
                  aria-pressed={activeMode}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2.5 text-[12px] font-medium transition-colors',
                    activeMode
                      ? 'border-lime bg-ink-elevated text-content-primary'
                      : 'border-ink-border text-content-secondary hover:text-content-primary'
                  )}
                >
                  <Icon size={16} className={activeMode ? 'text-lime' : 'text-content-muted'} />
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>

        <Field
          label={mode === 'set' ? 'New quantity on hand' : 'Quantity'}
          htmlFor="adjust-qty"
          error={error}
          required
        >
          <input
            id="adjust-qty"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            className="input num"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value)
              setError(null)
            }}
            placeholder={mode === 'set' ? String(current) : '0'}
            aria-invalid={Boolean(error)}
          />
        </Field>

        <div>
          <Field label="Reason" htmlFor="adjust-reason" required error={reasonError}>
            <input
              id="adjust-reason"
              className="input"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                setReasonError(null)
              }}
              placeholder="Why is this adjustment being made?"
              aria-invalid={Boolean(reasonError)}
            />
          </Field>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_REASONS[mode].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setReason(r)
                  setReasonError(null)
                }}
                className="rounded-full border border-ink-border px-2.5 py-1 text-[11px] text-content-secondary transition-colors hover:border-lime hover:text-content-primary"
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {quantity !== '' && !Number.isNaN(numeric) && (
          <div
            className="flex items-center justify-between rounded-xl border px-4 py-3"
            style={{
              borderColor: preview < 0 ? 'var(--critical)' : 'var(--border)',
              background: preview < 0 ? 'var(--critical-soft)' : 'var(--accent-soft-bg)',
            }}
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-content-muted">New on-hand</p>
              <p className="num mt-0.5 text-xl font-bold text-content-primary">
                {preview < 0 ? '—' : formatNumber(preview)}{' '}
                <span className="text-sm font-normal text-content-muted">{product.uom}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="num text-[12px] text-content-secondary">
                {delta > 0 ? '+' : ''}
                {formatNumber(delta)} units
              </p>
              {preview >= 0 && (
                <div className="mt-1">
                  <StockStatusBadge status={previewStatus} />
                </div>
              )}
            </div>
          </div>
        )}
        {preview < 0 && (
          <p className="text-xs text-critical" role="alert">
            Stock cannot become negative. Reduce the quantity.
          </p>
        )}
      </form>
    </Modal>
  )
}
