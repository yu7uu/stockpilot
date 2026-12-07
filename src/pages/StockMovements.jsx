import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Download,
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
  History,
  X,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../components/shared/ToastContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SearchInput } from '../components/shared/SearchInput'
import { MovementTypeBadge } from '../components/shared/StatusBadge'
import { EmptyState } from '../components/shared/EmptyState'
import { Pagination } from '../components/shared/Pagination'
import { MovementDetail } from '../components/movements/MovementDetail'
import { filterMovements, computeMovementSummary, enrichMovements } from '../services/movementService'
import { MOVEMENT_TYPE_OPTIONS } from '../utils/status'
import { exportRowsToCsv } from '../utils/csv'
import { formatDateTime, formatNumber, formatRelative } from '../utils/format'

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

export default function StockMovements() {
  const { db } = useData()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [productId, setProductId] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(15)
  const [detailId, setDetailId] = useState(null)

  useEffect(() => {
    let consumed = false
    const productParam = searchParams.get('product')
    const movementParam = searchParams.get('movement')
    if (productParam) {
      setProductId(productParam)
      consumed = true
    }
    if (movementParam) {
      setDetailId(movementParam)
      consumed = true
    }
    if (consumed) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    setPage(1)
  }, [search, type, productId, from, to, pageSize])

  const filtered = useMemo(
    () => enrichMovements(filterMovements(db.movements, { search, type, productId, from, to })),
    [db.movements, search, type, productId, from, to]
  )
  const summary = useMemo(() => computeMovementSummary(filtered), [filtered])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const detailMovement = detailId ? db.movements.find((m) => m.id === detailId) : null
  const detailProduct = detailMovement ? db.products.find((p) => p.id === detailMovement.productId) : null

  const activeFilters = (search ? 1 : 0) + (type !== 'all' ? 1 : 0) + (productId !== 'all' ? 1 : 0) + (from ? 1 : 0) + (to ? 1 : 0)
  const clearFilters = () => {
    setSearch('')
    setType('all')
    setProductId('all')
    setFrom('')
    setTo('')
  }

  const exportCsv = () => {
    if (filtered.length === 0) {
      toast.error('There are no movements to export with the current filters.')
      return
    }
    exportRowsToCsv(
      `stockpilot-movements-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered,
      [
        { key: 'createdAt', label: 'Timestamp', value: (r) => formatDateTime(r.createdAt) },
        { key: 'productName', label: 'Product' },
        { key: 'sku', label: 'SKU' },
        { key: 'type', label: 'Type' },
        { key: 'quantity', label: 'Change' },
        { key: 'previousQty', label: 'Previous qty' },
        { key: 'newQty', label: 'New qty' },
        { key: 'reason', label: 'Reason' },
        { key: 'referenceId', label: 'Reference' },
      ]
    )
    toast.success(`Exported ${filtered.length} movements to CSV.`)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Stock Movements" description="A complete, tamper-evident audit trail of every inventory change.">
        <button type="button" className="btn-secondary" onClick={exportCsv}>
          <Download size={15} /> Export CSV
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricTile label="Total movements" value={formatNumber(summary.total)} icon={ArrowLeftRight} tone="var(--accent)" />
        <MetricTile label="Stock received" value={formatNumber(summary.received)} icon={ArrowDownLeft} tone="var(--positive)" />
        <MetricTile label="Stock issued" value={formatNumber(summary.issued)} icon={ArrowUpRight} tone="var(--critical)" />
        <MetricTile label="Adjustments" value={formatNumber(summary.adjustments)} icon={SlidersHorizontal} tone="var(--info)" />
      </div>

      <div className="surface overflow-hidden">
        <div className="space-y-2.5 border-b border-ink-border p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search product, SKU, reason or reference…"
              className="lg:max-w-sm lg:flex-1"
              ariaLabel="Search stock movements"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:ml-auto">
              <select className="input h-9 text-[13px]" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by movement type">
                <option value="all">All types</option>
                {MOVEMENT_TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <select className="input h-9 text-[13px]" value={productId} onChange={(e) => setProductId(e.target.value)} aria-label="Filter by product">
                <option value="all">All products</option>
                {db.products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <div>
                <label htmlFor="mov-from" className="sr-only">From date</label>
                <input id="mov-from" type="date" className="input h-9 text-[12px]" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
              </div>
              <div>
                <label htmlFor="mov-to" className="sr-only">To date</label>
                <input id="mov-to" type="date" className="input h-9 text-[12px]" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
              </div>
            </div>
          </div>
          {activeFilters > 0 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] text-content-secondary">
                <span className="num font-semibold text-content-primary">{filtered.length}</span> movement(s) match ·{' '}
                {formatNumber(summary.received)} in · {formatNumber(summary.issued)} out
              </p>
              <button type="button" className="inline-flex items-center gap-1 text-[12px] text-content-secondary hover:text-content-primary" onClick={clearFilters}>
                <X size={13} /> Clear filters
              </button>
            </div>
          )}
        </div>

        {pageRows.length === 0 ? (
          <EmptyState
            icon={History}
            title={db.movements.length === 0 ? 'No stock movements yet' : 'No movements match your filters'}
            description={db.movements.length === 0 ? 'Adjust stock or receive a purchase order to create the first movement.' : 'Try widening your date range or clearing filters.'}
            action={
              db.movements.length > 0 ? (
                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table min-w-[840px]">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th className="text-right">Change</th>
                    <th className="hidden text-right md:table-cell">Previous</th>
                    <th className="hidden text-right md:table-cell">New</th>
                    <th className="hidden lg:table-cell">Reason</th>
                    <th className="hidden text-right xl:table-cell">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((m) => (
                    <tr
                      key={m.id}
                      className="cursor-pointer"
                      tabIndex={0}
                      aria-label={`View movement for ${m.productName} on ${formatDateTime(m.createdAt)}`}
                      onClick={() => setDetailId(m.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setDetailId(m.id)
                        }
                      }}
                    >
                      <td>
                        <p className="text-[12px] text-content-primary">{formatDateTime(m.createdAt)}</p>
                        <p className="text-[11px] text-content-muted">{formatRelative(m.createdAt)}</p>
                      </td>
                      <td>
                        <p className="text-[12.5px] font-medium text-content-primary">{m.productName}</p>
                        <p className="mono text-[11px] text-content-muted">{m.sku}</p>
                      </td>
                      <td><MovementTypeBadge type={m.type} /></td>
                      <td className="text-right">
                        <span
                          className="num text-[13px] font-semibold"
                          style={{ color: m.quantity > 0 ? 'var(--positive)' : m.quantity < 0 ? 'var(--critical)' : 'var(--text-secondary)' }}
                        >
                          {m.quantity > 0 ? '+' : ''}{formatNumber(m.quantity)}
                        </span>
                      </td>
                      <td className="hidden text-right md:table-cell">
                        <span className="num text-[12.5px] text-content-secondary">{formatNumber(m.previousQty)}</span>
                      </td>
                      <td className="hidden text-right md:table-cell">
                        <span className="num text-[12.5px] font-medium text-content-primary">{formatNumber(m.newQty)}</span>
                      </td>
                      <td className="hidden max-w-[220px] lg:table-cell">
                        <span className="block truncate text-[12px] text-content-secondary">{m.reason}</span>
                      </td>
                      <td className="hidden text-right xl:table-cell">
                        <span className="mono text-[11px] text-content-muted">{m.referenceId}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={safePage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[15, 25, 50]} />
          </>
        )}
      </div>

      <MovementDetail
        open={Boolean(detailMovement)}
        onClose={() => setDetailId(null)}
        movement={detailMovement}
        product={detailProduct}
      />
    </div>
  )
}
