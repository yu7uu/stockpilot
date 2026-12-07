import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  Download,
  Boxes,
  Layers,
  Wallet,
  TriangleAlert,
  PackageX,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Search,
  Eye,
  Pencil,
  SlidersHorizontal,
  Trash2,
  PackageSearch,
  X,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../components/shared/ToastContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SearchInput } from '../components/shared/SearchInput'
import { StockStatusBadge } from '../components/shared/StatusBadge'
import { Pagination } from '../components/shared/Pagination'
import { EmptyState } from '../components/shared/EmptyState'
import { DropdownMenu } from '../components/shared/DropdownMenu'
import { ConfirmDialog } from '../components/shared/Modal'
import { Avatar } from '../components/shared/Avatar'
import { ProductForm } from '../components/inventory/ProductForm'
import { ProductDetail } from '../components/inventory/ProductDetail'
import { AdjustStockModal } from '../components/inventory/AdjustStockModal'
import { AdjustPicker } from '../components/inventory/AdjustPicker'
import { enrichProducts, computeInventorySummary } from '../services/inventoryService'
import { PRODUCT_CATEGORIES } from '../data/seedData'
import { exportRowsToCsv } from '../utils/csv'
import { formatCurrency, formatDate, formatNumber, formatCompactNumber } from '../utils/format'
import { cn } from '../utils/cn'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'attention', label: 'Needs attention' },
  { value: 'in', label: 'In stock' },
  { value: 'low', label: 'Low stock' },
  { value: 'critical', label: 'Critical' },
  { value: 'out', label: 'Out of stock' },
]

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

function SortHeader({ label, sortKey, sort, onSort, className }) {
  const active = sort.key === sortKey
  return (
    <th className={className} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="sort-btn" onClick={() => onSort(sortKey)}>
        {label}
        {active ? (
          sort.dir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
        ) : (
          <ArrowUpDown size={12} className="opacity-40" />
        )}
      </button>
    </th>
  )
}

export default function Inventory() {
  const { db, addProduct, updateProduct, deleteProduct, adjustStock } = useData()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [supplierId, setSupplierId] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState({ key: 'updatedAt', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [formState, setFormState] = useState({ open: false, id: null })
  const [detailId, setDetailId] = useState(null)
  const [adjustId, setAdjustId] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const enriched = useMemo(
    () => enrichProducts(db.products, db.suppliers, db.settings),
    [db.products, db.suppliers, db.settings]
  )
  const summary = useMemo(
    () => computeInventorySummary(db.products, db.suppliers, db.settings),
    [db.products, db.suppliers, db.settings]
  )

  useEffect(() => {
    let consumed = false
    const productParam = searchParams.get('product')
    const newParam = searchParams.get('new')
    const adjustParam = searchParams.get('adjust')
    const statusParam = searchParams.get('status')
    const supplierParam = searchParams.get('supplier')
    if (adjustParam) {
      if (productParam) setAdjustId(productParam)
      else setPickerOpen(true)
      consumed = true
    } else if (productParam) {
      setDetailId(productParam)
      consumed = true
    }
    if (newParam) {
      setFormState({ open: true, id: null })
      consumed = true
    }
    if (statusParam) {
      setStatus(statusParam)
      consumed = true
    }
    if (supplierParam) {
      setSupplierId(supplierParam)
      consumed = true
    }
    if (consumed) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    setPage(1)
  }, [search, category, supplierId, status, pageSize])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter((p) => {
      if (q && !`${p.name} ${p.sku} ${p.category} ${p.supplierName}`.toLowerCase().includes(q)) return false
      if (category !== 'all' && p.category !== category) return false
      if (supplierId !== 'all' && p.supplierId !== supplierId) return false
      if (status === 'attention' && p.status === 'in') return false
      if (status !== 'all' && status !== 'attention' && p.status !== status) return false
      return true
    })
  }, [enriched, search, category, supplierId, status])

  const sorted = useMemo(() => {
    const list = [...filtered]
    const dir = sort.dir === 'asc' ? 1 : -1
    list.sort((a, b) => {
      const key = sort.key
      if (key === 'name') return a.name.localeCompare(b.name) * dir
      if (key === 'updatedAt') return (new Date(a.updatedAt) - new Date(b.updatedAt)) * dir
      if (key === 'status') {
        const order = { out: 0, critical: 1, low: 2, in: 3 }
        return (order[a.status] - order[b.status]) * dir
      }
      return ((a[key] || 0) - (b[key] || 0)) * dir
    })
    return list
  }, [filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize)

  const activeFilters = (search ? 1 : 0) + (category !== 'all' ? 1 : 0) + (supplierId !== 'all' ? 1 : 0) + (status !== 'all' ? 1 : 0)

  const clearFilters = () => {
    setSearch('')
    setCategory('all')
    setSupplierId('all')
    setStatus('all')
  }

  const handleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' }))
  }

  const exportCsv = () => {
    if (filtered.length === 0) {
      toast.error('There are no products to export with the current filters.')
      return
    }
    exportRowsToCsv(
      `stockpilot-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      sorted,
      [
        { key: 'name', label: 'Product' },
        { key: 'sku', label: 'SKU' },
        { key: 'category', label: 'Category' },
        { key: 'supplierName', label: 'Supplier' },
        { key: 'quantity', label: 'Available quantity' },
        { key: 'uom', label: 'UOM' },
        { key: 'reorderLevel', label: 'Reorder level' },
        { key: 'unitCost', label: 'Unit cost' },
        { key: 'stockValue', label: 'Stock value' },
        { key: 'status', label: 'Status' },
        { key: 'updatedAt', label: 'Last updated', value: (r) => formatDate(r.updatedAt) },
      ]
    )
    toast.success(`Exported ${filtered.length} products to CSV.`)
  }

  const detailProduct = detailId ? enriched.find((p) => p.id === detailId) : null
  const adjustProduct = adjustId ? enriched.find((p) => p.id === adjustId) : null
  const editProduct = formState.id ? db.products.find((p) => p.id === formState.id) : null
  const deleteProductItem = deleteId ? enriched.find((p) => p.id === deleteId) : null

  const openAdd = () => setFormState({ open: true, id: null })
  const openEdit = (id) => {
    setDetailId(null)
    setFormState({ open: true, id })
  }
  const openAdjust = (id) => {
    setDetailId(null)
    setAdjustId(id)
  }

  const submitForm = (payload) => {
    if (formState.id) return updateProduct(formState.id, payload)
    return addProduct(payload)
  }

  const confirmDelete = () => {
    if (!deleteId) return
    setDeleteBusy(true)
    const result = deleteProduct(deleteId)
    setDeleteBusy(false)
    if (result.ok) {
      setDeleteId(null)
      setDetailId(null)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Inventory" description="Track stock levels, valuations and replenishment across every SKU.">
        <button type="button" className="btn-secondary btn-sm" onClick={exportCsv}>
          <Download size={15} /> <span className="hidden sm:inline">Export CSV</span><span className="sm:hidden">Export</span>
        </button>
        <button type="button" className="btn-primary btn-sm" onClick={openAdd}>
          <Plus size={15} /> Add product
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricTile label="Total SKUs" value={formatNumber(summary.totalSkus)} icon={Boxes} tone="var(--accent)" />
        <MetricTile label="Total units" value={formatCompactNumber(summary.totalUnits)} icon={Layers} tone="var(--info)" />
        <MetricTile label="Inventory value" value={formatCurrency(summary.totalValue, { compact: true })} icon={Wallet} tone="var(--positive)" />
        <MetricTile label="Low stock" value={formatNumber(summary.low + summary.critical)} icon={TriangleAlert} tone="var(--warning)" />
        <MetricTile label="Out of stock" value={formatNumber(summary.out)} icon={PackageX} tone="var(--critical)" />
      </div>

      <div className="surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-border p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search name, SKU, category or supplier…"
              className="lg:max-w-sm lg:flex-1"
              ariaLabel="Search inventory"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:ml-auto">
              <select className="input h-9 text-[13px]" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select className="input h-9 text-[13px]" value={supplierId} onChange={(e) => setSupplierId(e.target.value)} aria-label="Filter by supplier">
                <option value="all">All suppliers</option>
                {db.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select className="input col-span-2 h-9 text-[13px] sm:col-span-1" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by stock status">
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
          {activeFilters > 0 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] text-content-secondary">
                <span className="num font-semibold text-content-primary">{filtered.length}</span> product(s) match
                {activeFilters > 1 ? ` · ${activeFilters} filters active` : ''}
              </p>
              <button type="button" className="inline-flex items-center gap-1 text-[12px] text-content-secondary hover:text-content-primary" onClick={clearFilters}>
                <X size={13} /> Clear filters
              </button>
            </div>
          )}
        </div>

        {pageRows.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={enriched.length === 0 ? 'No products yet' : 'No products match your filters'}
            description={enriched.length === 0 ? 'Add your first SKU to start tracking inventory.' : 'Try adjusting your search or filters to find what you need.'}
            action={
              enriched.length === 0 ? (
                <button type="button" className="btn-primary" onClick={openAdd}>
                  <Plus size={15} /> Add product
                </button>
              ) : (
                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table min-w-[860px]">
                <thead>
                  <tr>
                    <SortHeader label="Product" sortKey="name" sort={sort} onSort={handleSort} />
                    <th className="hidden xl:table-cell">Category</th>
                    <th className="hidden xl:table-cell">Supplier</th>
                    <SortHeader label="Available" sortKey="quantity" sort={sort} onSort={handleSort} className="text-right" />
                    <th className="hidden text-right lg:table-cell">Reorder</th>
                    <SortHeader label="Unit cost" sortKey="unitCost" sort={sort} onSort={handleSort} className="hidden text-right md:table-cell" />
                    <SortHeader label="Stock value" sortKey="stockValue" sort={sort} onSort={handleSort} className="text-right" />
                    <SortHeader label="Status" sortKey="status" sort={sort} onSort={handleSort} />
                    <th className="text-right"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((p) => (
                    <tr
                      key={p.id}
                      className="cursor-pointer"
                      tabIndex={0}
                      onClick={() => setDetailId(p.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setDetailId(p.id)
                        }
                      }}
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={p.name} size={34} square />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-content-primary">{p.name}</p>
                            <p className="mono truncate text-[11px] text-content-muted">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden xl:table-cell">
                        <span className="text-[12.5px] text-content-secondary">{p.category}</span>
                      </td>
                      <td className="hidden xl:table-cell">
                        <span className="text-[12.5px] text-content-secondary">{p.supplierName}</span>
                      </td>
                      <td className="text-right">
                        <span className="num text-[13px] font-semibold text-content-primary">{formatNumber(p.quantity)}</span>
                        <span className="ml-1 text-[11px] text-content-muted">{p.uom}</span>
                      </td>
                      <td className="hidden text-right lg:table-cell">
                        <span className="num text-[12.5px] text-content-secondary">{formatNumber(p.reorderLevel)}</span>
                      </td>
                      <td className="hidden text-right md:table-cell">
                        <span className="num text-[12.5px] text-content-secondary">{formatCurrency(p.unitCost)}</span>
                      </td>
                      <td className="text-right">
                        <span className="num text-[13px] font-medium text-content-primary">{formatCurrency(p.stockValue)}</span>
                      </td>
                      <td>
                        <StockStatusBadge status={p.status} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <DropdownMenu
                            label={`Actions for ${p.name}`}
                            items={[
                              { label: 'View details', icon: Eye, onClick: () => setDetailId(p.id) },
                              { label: 'Edit product', icon: Pencil, onClick: () => openEdit(p.id) },
                              { label: 'Adjust stock', icon: SlidersHorizontal, onClick: () => openAdjust(p.id) },
                              { separator: true },
                              { label: 'Delete product', icon: Trash2, tone: 'danger', onClick: () => setDeleteId(p.id) },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={safePage}
              pageSize={pageSize}
              total={sorted.length}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      <ProductForm
        open={formState.open}
        product={editProduct}
        suppliers={db.suppliers}
        settings={db.settings}
        onClose={() => setFormState({ open: false, id: null })}
        onSubmit={submitForm}
      />

      <ProductDetail
        open={Boolean(detailProduct)}
        onClose={() => setDetailId(null)}
        product={detailProduct}
        movements={db.movements}
        supplier={detailProduct ? db.suppliers.find((s) => s.id === detailProduct.supplierId) : null}
        onEdit={() => openEdit(detailProduct.id)}
        onAdjust={() => openAdjust(detailProduct.id)}
        onDelete={() => setDeleteId(detailProduct.id)}
      />

      <AdjustStockModal
        open={Boolean(adjustProduct)}
        onClose={() => setAdjustId(null)}
        product={adjustProduct}
        onSubmit={adjustStock}
      />

      <AdjustPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        products={enriched}
        onSelect={(p) => {
          setPickerOpen(false)
          setAdjustId(p.id)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteProductItem)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        busy={deleteBusy}
        title="Delete product?"
        message={
          deleteProductItem
            ? `"${deleteProductItem.name}" (${deleteProductItem.sku}) will be removed from inventory. Its historical stock movements and purchase order line items will be kept for the audit trail. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete product"
      />
    </div>
  )
}
