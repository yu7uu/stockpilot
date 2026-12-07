import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Truck, CircleCheck, CircleSlash, Wallet, Search, Mail, Phone, Eye, Pencil, Trash2, Users } from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../components/shared/ToastContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SearchInput } from '../components/shared/SearchInput'
import { SupplierStatusBadge } from '../components/shared/StatusBadge'
import { EmptyState } from '../components/shared/EmptyState'
import { DropdownMenu } from '../components/shared/DropdownMenu'
import { ConfirmDialog } from '../components/shared/Modal'
import { Avatar } from '../components/shared/Avatar'
import { Pagination } from '../components/shared/Pagination'
import { SupplierForm } from '../components/suppliers/SupplierForm'
import { SupplierDetail } from '../components/suppliers/SupplierDetail'
import {
  computeSupplierSummary,
  enrichSuppliers,
  getSupplierDependencies,
} from '../services/supplierService'
import { formatCurrency, formatNumber } from '../utils/format'

function MetricTile({ label, value, icon: Icon, tone }) {
  return (
    <div className="surface flex items-center gap-3 px-4 py-3.5">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{ background: `color-mix(in srgb, ${tone} 14%, transparent)`, color: tone }}
      >
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-content-muted">{label}</p>
        <p className="num text-lg font-bold leading-tight text-content-primary">{value}</p>
      </div>
    </div>
  )
}

export default function Suppliers() {
  const { db, addSupplier, updateSupplier, deleteSupplier } = useData()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [formState, setFormState] = useState({ open: false, id: null })
  const [detailId, setDetailId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const summary = useMemo(
    () => computeSupplierSummary(db.suppliers, db.products, db.purchaseOrders),
    [db.suppliers, db.products, db.purchaseOrders]
  )

  useEffect(() => {
    let consumed = false
    const supplierParam = searchParams.get('supplier')
    const newParam = searchParams.get('new')
    if (supplierParam) {
      setDetailId(supplierParam)
      consumed = true
    }
    if (newParam) {
      setFormState({ open: true, id: null })
      consumed = true
    }
    if (consumed) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    setPage(1)
  }, [search, status, pageSize])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return summary.suppliers.filter((s) => {
      if (status !== 'all' && s.status !== status) return false
      if (q && !`${s.name} ${s.contactPerson} ${s.email} ${s.city} ${s.category}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [summary.suppliers, search, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const detailSupplier = detailId ? db.suppliers.find((s) => s.id === detailId) : null
  const editSupplier = formState.id ? db.suppliers.find((s) => s.id === formState.id) : null
  const deleteSupplierItem = deleteId ? db.suppliers.find((s) => s.id === deleteId) : null
  const deleteDeps = deleteId ? getSupplierDependencies(deleteId, db.products, db.purchaseOrders) : null

  const openAdd = () => setFormState({ open: true, id: null })
  const openEdit = (id) => {
    setDetailId(null)
    setFormState({ open: true, id })
  }

  const requestDelete = (id) => {
    const deps = getSupplierDependencies(id, db.products, db.purchaseOrders)
    if (deps.blocked) {
      toast.error(
        `Cannot delete this supplier. ${deps.productCount} product(s) and ${deps.orderCount} purchase order(s) reference it. Reassign or remove those records first.`
      )
      return
    }
    setDeleteId(id)
  }

  const confirmDelete = () => {
    if (!deleteId) return
    setDeleteBusy(true)
    const result = deleteSupplier(deleteId)
    setDeleteBusy(false)
    if (result.ok) {
      setDeleteId(null)
      setDetailId(null)
    }
  }

  const submitForm = (payload) => (formState.id ? updateSupplier(formState.id, payload) : addSupplier(payload))

  return (
    <div className="space-y-5">
      <PageHeader title="Suppliers" description="Manage the partners that supply your inventory and track their activity.">
        <button type="button" className="btn-primary" onClick={openAdd}>
          <Plus size={15} /> Add supplier
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricTile label="Total suppliers" value={formatNumber(summary.total)} icon={Truck} tone="var(--accent)" />
        <MetricTile label="Active" value={formatNumber(summary.active)} icon={CircleCheck} tone="var(--positive)" />
        <MetricTile label="Inactive" value={formatNumber(summary.inactive)} icon={CircleSlash} tone="var(--text-muted)" />
        <MetricTile label="PO value" value={formatCurrency(summary.totalOrderValue, { compact: true })} icon={Wallet} tone="var(--info)" />
      </div>

      <div className="surface overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-ink-border p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search suppliers, contacts, cities…"
            className="sm:max-w-sm sm:flex-1"
            ariaLabel="Search suppliers"
          />
          <div className="flex items-center gap-2 sm:ml-auto">
            <select className="input h-9 text-[13px]" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by supplier status">
              <option value="all">All suppliers</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
            <span className="hidden text-[12px] text-content-muted sm:block">
              <span className="num font-semibold text-content-secondary">{filtered.length}</span> results
            </span>
          </div>
        </div>

        {pageRows.length === 0 ? (
          <EmptyState
            icon={Users}
            title={db.suppliers.length === 0 ? 'No suppliers yet' : 'No suppliers match your search'}
            description={db.suppliers.length === 0 ? 'Add your first supplier to start raising purchase orders.' : 'Try a different name, contact or city.'}
            action={
              db.suppliers.length === 0 ? (
                <button type="button" className="btn-primary" onClick={openAdd}>
                  <Plus size={15} /> Add supplier
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table min-w-[860px]">
                <thead>
                  <tr>
                    <th>Supplier</th>
                    <th className="hidden md:table-cell">Contact</th>
                    <th className="hidden xl:table-cell">Email</th>
                    <th className="hidden 2xl:table-cell">Phone</th>
                    <th className="text-right">Products</th>
                    <th className="text-right">Orders</th>
                    <th>Status</th>
                    <th className="text-right"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((s) => (
                    <tr
                      key={s.id}
                      className="cursor-pointer"
                      tabIndex={0}
                      onClick={() => setDetailId(s.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setDetailId(s.id)
                        }
                      }}
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} size={34} square />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-content-primary">{s.name}</p>
                            <p className="truncate text-[11px] text-content-muted">{s.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className="text-[12.5px] text-content-secondary">{s.contactPerson}</span>
                        <p className="text-[11px] text-content-muted">{s.city}</p>
                      </td>
                      <td className="hidden xl:table-cell">
                        <span className="flex items-center gap-1.5 text-[12px] text-content-secondary"><Mail size={12} className="text-content-muted" /> {s.email}</span>
                      </td>
                      <td className="hidden 2xl:table-cell">
                        <span className="flex items-center gap-1.5 text-[12px] text-content-secondary"><Phone size={12} className="text-content-muted" /> {s.phone}</span>
                      </td>
                      <td className="text-right">
                        <span className="num text-[13px] font-medium text-content-primary">{s.productsSupplied}</span>
                      </td>
                      <td className="text-right">
                        <span className="num text-[13px] text-content-secondary">{s.totalOrders}</span>
                      </td>
                      <td>
                        <SupplierStatusBadge status={s.status} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <DropdownMenu
                            label={`Actions for ${s.name}`}
                            items={[
                              { label: 'View details', icon: Eye, onClick: () => setDetailId(s.id) },
                              { label: 'Edit supplier', icon: Pencil, onClick: () => openEdit(s.id) },
                              { separator: true },
                              { label: 'Delete supplier', icon: Trash2, tone: 'danger', onClick: () => requestDelete(s.id) },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={safePage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </>
        )}
      </div>

      <SupplierForm
        open={formState.open}
        supplier={editSupplier}
        onClose={() => setFormState({ open: false, id: null })}
        onSubmit={submitForm}
      />

      <SupplierDetail
        open={Boolean(detailSupplier)}
        onClose={() => setDetailId(null)}
        supplier={detailSupplier}
        products={db.products}
        purchaseOrders={db.purchaseOrders}
        blocked={deleteDeps?.blocked}
        onEdit={() => openEdit(detailSupplier.id)}
        onDelete={() => requestDelete(detailSupplier.id)}
      />

      <ConfirmDialog
        open={Boolean(deleteSupplierItem)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        busy={deleteBusy}
        title="Delete supplier?"
        message={
          deleteSupplierItem
            ? `"${deleteSupplierItem.name}" will be permanently removed from your supplier directory. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete supplier"
      />
    </div>
  )
}
