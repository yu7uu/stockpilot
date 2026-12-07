import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, PackagePlus } from 'lucide-react'
import { Drawer } from '../shared/Modal'
import { Field, FormGrid } from '../shared/Field'
import { validatePurchaseOrder } from '../../services/purchaseOrderService'
import { formatCurrency, formatNumber } from '../../utils/format'
import { uid } from '../../utils/id'

function defaultDelivery() {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

function blankLine() {
  return { key: uid('line'), productId: '', quantity: '1', unitCost: '' }
}

export function PurchaseOrderForm({ open, onClose, suppliers, products, onSubmit }) {
  const [supplierId, setSupplierId] = useState('')
  const [expectedDelivery, setExpectedDelivery] = useState(defaultDelivery)
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([blankLine()])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  useEffect(() => {
    if (open) {
      setSupplierId('')
      setExpectedDelivery(defaultDelivery())
      setNotes('')
      setItems([blankLine()])
      setErrors({})
    }
  }, [open])

  const total = items.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.unitCost) || 0), 0)
  const totalUnits = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)

  const updateItem = (key, patch) => {
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)))
  }

  const onProductChange = (key, productId) => {
    const product = productMap.get(productId)
    updateItem(key, {
      productId,
      unitCost: product ? String(product.unitCost) : '',
      quantity: product ? String(Math.max(1, product.reorderQuantity || 1)) : '1',
    })
  }

  const addLine = () => setItems((list) => [...list, blankLine()])
  const removeLine = (key) => setItems((list) => (list.length === 1 ? list : list.filter((i) => i.key !== key)))

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      supplierId,
      expectedDelivery,
      notes,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, unitCost: i.unitCost })),
    }
    const { valid, errors: clientErrors } = validatePurchaseOrder(payload, { suppliers: [] })
    if (!valid) {
      setErrors(clientErrors)
      return
    }
    setBusy(true)
    const result = onSubmit(payload)
    setBusy(false)
    if (result?.ok) onClose()
    else if (result?.fieldErrors) setErrors(result.fieldErrors)
    else if (result?.error) setErrors({ form: result.error.message })
  }

  const lineErrors = errors.lineErrors || {}

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="New purchase order"
      description="Raise a purchase order and send it to a supplier once approved."
      width="xl"
      footer={
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-content-muted">Order total</p>
            <p className="num text-lg font-bold text-content-primary">{formatCurrency(total)}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" form="po-form" className="btn-primary" disabled={busy}>
              {busy ? 'Creating…' : 'Create purchase order'}
            </button>
          </div>
        </div>
      }
    >
      <form id="po-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        {errors.form && (
          <p className="rounded-lg border px-3 py-2 text-[12.5px] text-critical" style={{ borderColor: 'var(--critical)', background: 'var(--critical-soft)' }} role="alert">
            {errors.form}
          </p>
        )}
        <FormGrid>
          <Field label="Supplier" htmlFor="po-supplier" required error={errors.supplierId}>
            <select id="po-supplier" className="input" value={supplierId} onChange={(e) => setSupplierId(e.target.value)} aria-invalid={Boolean(errors.supplierId)}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}{s.status === 'inactive' ? ' (inactive)' : ''}</option>
              ))}
            </select>
          </Field>
          <Field label="Expected delivery" htmlFor="po-delivery" required error={errors.expectedDelivery}>
            <input id="po-delivery" type="date" className="input" value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} aria-invalid={Boolean(errors.expectedDelivery)} />
          </Field>
        </FormGrid>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-content-primary">Line items</p>
              <p className="text-[11px] text-content-muted">Add products and set the quantity and purchase cost.</p>
            </div>
            <button type="button" className="btn-secondary btn-sm" onClick={addLine}>
              <Plus size={14} /> Add product
            </button>
          </div>
          {errors.items && <p className="mb-2 text-xs text-critical" role="alert">{errors.items}</p>}

          <div className="space-y-2">
            {items.map((item, index) => {
              const product = productMap.get(item.productId)
              const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitCost) || 0)
              const err = lineErrors[index] || {}
              const usedIds = items.filter((i) => i.key !== item.key).map((i) => i.productId)
              return (
                <div key={item.key} className="rounded-lg border border-ink-border bg-ink-elevated/30 p-3">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <label className="sr-only" htmlFor={`po-product-${item.key}`}>Product</label>
                      <select
                        id={`po-product-${item.key}`}
                        className="input h-9 text-[13px]"
                        value={item.productId}
                        onChange={(e) => onProductChange(item.key, e.target.value)}
                        aria-invalid={Boolean(err.productId)}
                      >
                        <option value="">Select product</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={usedIds.includes(p.id)}>
                            {p.name} · {p.sku}
                          </option>
                        ))}
                      </select>
                      {err.productId && <p className="mt-1 text-[11px] text-critical">{err.productId}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="sr-only" htmlFor={`po-qty-${item.key}`}>Quantity</label>
                      <input
                        id={`po-qty-${item.key}`}
                        type="number"
                        min="1"
                        step="1"
                        className="input h-9 text-[13px] num"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.key, { quantity: e.target.value })}
                        aria-invalid={Boolean(err.quantity)}
                        aria-label="Quantity"
                      />
                      {err.quantity && <p className="mt-1 text-[11px] text-critical">{err.quantity}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="sr-only" htmlFor={`po-cost-${item.key}`}>Unit cost</label>
                      <input
                        id={`po-cost-${item.key}`}
                        type="number"
                        min="0"
                        step="0.01"
                        className="input h-9 text-[13px] num"
                        placeholder="Cost"
                        value={item.unitCost}
                        onChange={(e) => updateItem(item.key, { unitCost: e.target.value })}
                        aria-invalid={Boolean(err.unitCost)}
                        aria-label="Unit cost"
                      />
                      {err.unitCost && <p className="mt-1 text-[11px] text-critical">{err.unitCost}</p>}
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:justify-end">
                      <span className="num text-[12.5px] font-medium text-content-secondary">{formatCurrency(lineTotal)}</span>
                      <button
                        type="button"
                        className="icon-btn h-8 w-8 text-content-muted hover:text-critical"
                        onClick={() => removeLine(item.key)}
                        disabled={items.length === 1}
                        aria-label={`Remove ${product?.name || 'line item'}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {product && (
                    <p className="mt-1.5 text-[11px] text-content-muted">
                      On hand {formatNumber(product.quantity)} {product.uom} · Reorder at {formatNumber(product.reorderLevel)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <Field label="Notes" htmlFor="po-notes">
          <textarea id="po-notes" className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes for the supplier or your team." />
        </Field>

        <div className="rounded-xl border border-ink-border bg-ink-elevated/40 p-4">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-content-secondary">Subtotal</span>
            <span className="num font-medium text-content-primary">{formatCurrency(total)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[13px]">
            <span className="text-content-secondary">Total units</span>
            <span className="num font-medium text-content-primary">{formatNumber(totalUnits)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-ink-border pt-2 text-[14px]">
            <span className="font-semibold text-content-primary">Total</span>
            <span className="num font-bold text-content-primary">{formatCurrency(total)}</span>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-content-muted">
          <PackagePlus size={13} /> New purchase orders start as drafts. Approve them before receiving stock.
        </p>
      </form>
    </Drawer>
  )
}
