import { useEffect, useState } from 'react'
import { Drawer } from '../shared/Modal'
import { Field, FormGrid } from '../shared/Field'
import { validateProduct } from '../../services/inventoryService'
import { PRODUCT_CATEGORIES, UOM_OPTIONS } from '../../data/seedData'
import { formatCurrency } from '../../utils/format'

const EMPTY = {
  name: '',
  sku: '',
  category: '',
  supplierId: '',
  description: '',
  unitCost: '',
  sellingPrice: '',
  quantity: '',
  reorderLevel: '',
  reorderQuantity: '',
  criticalThreshold: '',
  uom: 'pcs',
}

function toForm(product, settings) {
  if (!product) {
    return {
      ...EMPTY,
      reorderLevel: String(settings.defaultReorderThreshold ?? 20),
      reorderQuantity: String((settings.defaultReorderThreshold ?? 20) * 2),
      criticalThreshold: String(settings.criticalThreshold ?? 5),
      uom: settings.defaultUom || 'pcs',
    }
  }
  return {
    name: product.name,
    sku: product.sku,
    category: product.category,
    supplierId: product.supplierId,
    description: product.description,
    unitCost: String(product.unitCost),
    sellingPrice: String(product.sellingPrice),
    quantity: String(product.quantity),
    reorderLevel: String(product.reorderLevel),
    reorderQuantity: String(product.reorderQuantity),
    criticalThreshold: String(product.criticalThreshold ?? settings.criticalThreshold ?? 5),
    uom: product.uom,
  }
}

export function ProductForm({ open, onClose, product, suppliers, settings, onSubmit }) {
  const isEdit = Boolean(product)
  const [form, setForm] = useState(() => toForm(product, settings))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(toForm(product, settings))
      setErrors({})
    }
  }, [open, product, settings])

  const set = (key) => (e) => {
    const value = e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = { ...form, quantity: isEdit ? form.quantity : form.quantity }
    const check = validateProduct(payload, {
      products: [],
      suppliers,
      excludeId: product?.id,
    })
    const { valid, errors: clientErrors } = check
    if (!valid) {
      setErrors(clientErrors)
      return
    }
    setBusy(true)
    const result = onSubmit(payload)
    setBusy(false)
    if (result?.ok) {
      onClose()
    } else if (result?.fieldErrors) {
      setErrors(result.fieldErrors)
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit product' : 'Add product'}
      description={isEdit ? `Update details for ${product.name}.` : 'Create a new SKU in your inventory.'}
      width="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-[11px] text-content-muted sm:block">
            {isEdit ? 'Stock quantity is changed through Adjust stock.' : 'Opening stock creates a movement record.'}
          </p>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" form="product-form" className="btn-primary" disabled={busy}>
              {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </div>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormGrid>
          <Field label="Product name" htmlFor="pf-name" required error={errors.name}>
            <input id="pf-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g. Wireless Mouse" aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="SKU" htmlFor="pf-sku" required error={errors.sku} hint="Letters, numbers and hyphens. Must be unique.">
            <input id="pf-sku" className="input mono" value={form.sku} onChange={set('sku')} placeholder="ELC-WM-101" aria-invalid={Boolean(errors.sku)} />
          </Field>
          <Field label="Category" htmlFor="pf-category" required error={errors.category}>
            <select id="pf-category" className="input" value={form.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}>
              <option value="">Select category</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Supplier" htmlFor="pf-supplier" required error={errors.supplierId}>
            <select id="pf-supplier" className="input" value={form.supplierId} onChange={set('supplierId')} aria-invalid={Boolean(errors.supplierId)}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.status === 'inactive' ? ' (inactive)' : ''}
                </option>
              ))}
            </select>
          </Field>
        </FormGrid>

        <Field label="Description" htmlFor="pf-desc" required error={errors.description}>
          <textarea id="pf-desc" className="input" rows={3} value={form.description} onChange={set('description')} placeholder="Short description of the product and its use." aria-invalid={Boolean(errors.description)} />
        </Field>

        <div className="rounded-xl border border-ink-border bg-ink-elevated/40 p-4">
          <p className="label-xs mb-3">Pricing</p>
          <FormGrid>
            <Field label="Unit cost (₹)" htmlFor="pf-cost" required error={errors.unitCost}>
              <input id="pf-cost" type="number" min="0" step="0.01" className="input num" value={form.unitCost} onChange={set('unitCost')} placeholder="0.00" aria-invalid={Boolean(errors.unitCost)} />
            </Field>
            <Field label="Selling price (₹)" htmlFor="pf-price" required error={errors.sellingPrice}>
              <input id="pf-price" type="number" min="0" step="0.01" className="input num" value={form.sellingPrice} onChange={set('sellingPrice')} placeholder="0.00" aria-invalid={Boolean(errors.sellingPrice)} />
            </Field>
          </FormGrid>
          {Number(form.sellingPrice) > 0 && Number(form.unitCost) >= 0 && (
            <p className="mt-2 text-[11px] text-content-muted">
              Gross margin:{' '}
              <span className="num font-semibold text-content-secondary">
                {(((Number(form.sellingPrice) - Number(form.unitCost)) / Number(form.sellingPrice)) * 100).toFixed(1)}%
              </span>{' '}
              · {formatCurrency(Number(form.sellingPrice) - Number(form.unitCost))} per unit
            </p>
          )}
        </div>

        <FormGrid>
          {!isEdit ? (
            <Field label="Initial quantity" htmlFor="pf-qty" required error={errors.quantity} hint="Recorded as opening stock.">
              <input id="pf-qty" type="number" min="0" step="1" className="input num" value={form.quantity} onChange={set('quantity')} placeholder="0" aria-invalid={Boolean(errors.quantity)} />
            </Field>
          ) : (
            <Field label="Current quantity" htmlFor="pf-qty-ro">
              <input id="pf-qty-ro" className="input num" value={`${product.quantity} ${product.uom}`} readOnly disabled />
            </Field>
          )}
          <Field label="Unit of measurement" htmlFor="pf-uom" required error={errors.uom}>
            <select id="pf-uom" className="input" value={form.uom} onChange={set('uom')} aria-invalid={Boolean(errors.uom)}>
              {UOM_OPTIONS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </Field>
          <Field label="Reorder level" htmlFor="pf-reorder" required error={errors.reorderLevel} hint="Triggers a low-stock alert at or below this level.">
            <input id="pf-reorder" type="number" min="0" step="1" className="input num" value={form.reorderLevel} onChange={set('reorderLevel')} aria-invalid={Boolean(errors.reorderLevel)} />
          </Field>
          <Field label="Reorder quantity" htmlFor="pf-reorder-qty" required error={errors.reorderQuantity} hint="Suggested quantity to replenish.">
            <input id="pf-reorder-qty" type="number" min="0" step="1" className="input num" value={form.reorderQuantity} onChange={set('reorderQuantity')} aria-invalid={Boolean(errors.reorderQuantity)} />
          </Field>
          <Field label="Critical threshold" htmlFor="pf-critical" error={errors.criticalThreshold} hint="Units at or below this level are critical.">
            <input id="pf-critical" type="number" min="0" step="1" className="input num" value={form.criticalThreshold} onChange={set('criticalThreshold')} aria-invalid={Boolean(errors.criticalThreshold)} />
          </Field>
        </FormGrid>
      </form>
    </Drawer>
  )
}
