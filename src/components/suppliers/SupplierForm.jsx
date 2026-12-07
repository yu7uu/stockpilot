import { useEffect, useState } from 'react'
import { Drawer } from '../shared/Modal'
import { Field, FormGrid } from '../shared/Field'
import { validateSupplier } from '../../services/supplierService'
import { SUPPLIER_CATEGORIES } from '../../data/seedData'

const EMPTY = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: 'India',
  category: '',
  status: 'active',
  notes: '',
}

function toForm(supplier) {
  if (!supplier) return EMPTY
  return {
    name: supplier.name,
    contactPerson: supplier.contactPerson,
    email: supplier.email,
    phone: supplier.phone,
    address: supplier.address || '',
    city: supplier.city,
    country: supplier.country,
    category: supplier.category,
    status: supplier.status,
    notes: supplier.notes || '',
  }
}

export function SupplierForm({ open, onClose, supplier, onSubmit }) {
  const isEdit = Boolean(supplier)
  const [form, setForm] = useState(() => toForm(supplier))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(toForm(supplier))
      setErrors({})
    }
  }, [open, supplier])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const { valid, errors: clientErrors } = validateSupplier(form, { suppliers: [], excludeId: supplier?.id })
    if (!valid) {
      setErrors(clientErrors)
      return
    }
    setBusy(true)
    const result = onSubmit(form)
    setBusy(false)
    if (result?.ok) onClose()
    else if (result?.fieldErrors) setErrors(result.fieldErrors)
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit supplier' : 'Add supplier'}
      description={isEdit ? `Update the profile for ${supplier.name}.` : 'Add a new supplier to your directory.'}
      width="lg"
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="supplier-form" className="btn-primary" disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add supplier'}
          </button>
        </div>
      }
    >
      <form id="supplier-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormGrid>
          <Field label="Company name" htmlFor="sf-name" required error={errors.name}>
            <input id="sf-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g. NovaTech Distributors" aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Contact person" htmlFor="sf-contact" required error={errors.contactPerson}>
            <input id="sf-contact" className="input" value={form.contactPerson} onChange={set('contactPerson')} placeholder="Full name" aria-invalid={Boolean(errors.contactPerson)} />
          </Field>
          <Field label="Email" htmlFor="sf-email" required error={errors.email}>
            <input id="sf-email" type="email" className="input" value={form.email} onChange={set('email')} placeholder="name@company.in" aria-invalid={Boolean(errors.email)} />
          </Field>
          <Field label="Phone" htmlFor="sf-phone" required error={errors.phone}>
            <input id="sf-phone" className="input" value={form.phone} onChange={set('phone')} placeholder="+91 98200 00000" aria-invalid={Boolean(errors.phone)} />
          </Field>
          <Field label="Supplier category" htmlFor="sf-category" required error={errors.category}>
            <select id="sf-category" className="input" value={form.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}>
              <option value="">Select category</option>
              {SUPPLIER_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Status" htmlFor="sf-status" required error={errors.status}>
            <select id="sf-status" className="input" value={form.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>
        </FormGrid>

        <Field label="Address" htmlFor="sf-address" error={errors.address}>
          <input id="sf-address" className="input" value={form.address} onChange={set('address')} placeholder="Street, building, area" />
        </Field>

        <FormGrid>
          <Field label="City" htmlFor="sf-city" required error={errors.city}>
            <input id="sf-city" className="input" value={form.city} onChange={set('city')} placeholder="City" aria-invalid={Boolean(errors.city)} />
          </Field>
          <Field label="Country" htmlFor="sf-country" required error={errors.country}>
            <input id="sf-country" className="input" value={form.country} onChange={set('country')} placeholder="Country" aria-invalid={Boolean(errors.country)} />
          </Field>
        </FormGrid>

        <Field label="Notes" htmlFor="sf-notes">
          <textarea id="sf-notes" className="input" rows={3} value={form.notes} onChange={set('notes')} placeholder="Payment terms, lead times or internal notes." />
        </Field>
      </form>
    </Drawer>
  )
}
