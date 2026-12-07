import { useEffect, useState } from 'react'
import { PackageCheck, Wand2 } from 'lucide-react'
import { Modal } from '../shared/Modal'
import { formatCurrency, formatNumber } from '../../utils/format'
import { cn } from '../../utils/cn'

export function ReceiveModal({ open, onClose, po, onSubmit }) {
  const [receipts, setReceipts] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open && po) {
      const initial = {}
      po.items.forEach((i) => {
        initial[i.productId] = ''
      })
      setReceipts(initial)
      setError(null)
    }
  }, [open, po?.id])

  if (!po) return null

  const receivedTotal = po.items.reduce((sum, item) => {
    const r = Number(receipts[item.productId]) || 0
    return sum + r * item.unitCost
  }, 0)
  const unitsTotal = po.items.reduce((sum, item) => sum + (Number(receipts[item.productId]) || 0), 0)

  const receiveAll = () => {
    const next = {}
    po.items.forEach((i) => {
      next[i.productId] = String(Math.max(0, i.quantity - (i.receivedQty || 0)))
    })
    setReceipts(next)
    setError(null)
  }

  const validate = () => {
    const entries = po.items
      .map((i) => ({ item: i, qty: Number(receipts[i.productId]) || 0 }))
      .filter((e) => e.qty > 0)
    if (entries.length === 0) {
      setError('Enter at least one quantity to receive.')
      return null
    }
    for (const { item, qty } of entries) {
      const outstanding = item.quantity - (item.receivedQty || 0)
      if (!Number.isInteger(qty)) {
        setError(`Quantity for ${item.name} must be a whole number.`)
        return null
      }
      if (qty > outstanding) {
        setError(`Cannot receive ${qty} of ${item.name}. Only ${outstanding} outstanding.`)
        return null
      }
    }
    return entries
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)
    const entries = validate()
    if (!entries) return
    setBusy(true)
    const result = onSubmit(
      po.id,
      entries.map(({ item, qty }) => ({ productId: item.productId, quantity: qty }))
    )
    setBusy(false)
    if (result?.ok) onClose()
    else if (result?.error) setError(result.error.message)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Receive stock"
      description={`${po.poNumber} · ${po.supplierName}`}
      size="lg"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Receiving now</p>
            <p className="num text-[13px] font-semibold text-content-primary">
              {formatNumber(unitsTotal)} units · {formatCurrency(receivedTotal)}
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" form="receive-form" className="btn-primary" disabled={busy || unitsTotal === 0}>
              <PackageCheck size={15} /> {busy ? 'Receiving…' : 'Confirm receipt'}
            </button>
          </div>
        </div>
      }
    >
      <form id="receive-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12.5px] text-content-secondary">
            Receive all items or enter partial quantities. Stock is only added when you confirm.
          </p>
          <button type="button" className="btn-ghost btn-sm shrink-0" onClick={receiveAll}>
            <Wand2 size={14} /> Receive all
          </button>
        </div>

        {error && (
          <p className="rounded-lg border px-3 py-2 text-[12.5px] text-critical" style={{ borderColor: 'var(--critical)', background: 'var(--critical-soft)' }} role="alert">
            {error}
          </p>
        )}

        <div className="space-y-2">
          {po.items.map((item) => {
            const outstanding = Math.max(0, item.quantity - (item.receivedQty || 0))
            const value = Number(receipts[item.productId]) || 0
            return (
              <div
                key={item.productId}
                className={cn(
                  'rounded-lg border p-3',
                  outstanding === 0 ? 'border-ink-border bg-ink-elevated/20 opacity-70' : 'border-ink-border bg-ink-elevated/40'
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-content-primary">{item.name}</p>
                    <p className="mono text-[11px] text-content-muted">{item.sku}</p>
                    <p className="mt-1 text-[11.5px] text-content-secondary">
                      Ordered {formatNumber(item.quantity)} · Received {formatNumber(item.receivedQty || 0)} ·{' '}
                      <span style={{ color: outstanding === 0 ? 'var(--positive)' : 'var(--warning)' }}>
                        {outstanding === 0 ? 'Fully received' : `${formatNumber(outstanding)} outstanding`}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:w-40">
                    <label htmlFor={`recv-${item.productId}`} className="sr-only">
                      Quantity to receive for {item.name}
                    </label>
                    <input
                      id={`recv-${item.productId}`}
                      type="number"
                      min="0"
                      max={outstanding}
                      step="1"
                      className="input h-9 num text-[13px]"
                      value={receipts[item.productId] ?? ''}
                      onChange={(e) => {
                        setReceipts((r) => ({ ...r, [item.productId]: e.target.value }))
                        setError(null)
                      }}
                      placeholder="0"
                      disabled={outstanding === 0}
                    />
                    <span className="text-[11px] text-content-muted">/ {formatNumber(outstanding)}</span>
                  </div>
                </div>
                {value > 0 && (
                  <p className="mt-2 text-right text-[11px] text-content-muted">
                    Line value <span className="num text-content-secondary">{formatCurrency(value * item.unitCost)}</span>
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </form>
    </Modal>
  )
}
