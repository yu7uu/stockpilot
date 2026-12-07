import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  ClipboardList,
  Clock,
  Truck,
  PackageCheck,
  Wallet,
  Eye,
  CheckCircle2,
  PackageSearch,
  XCircle,
  FileText,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SearchInput } from '../components/shared/SearchInput'
import { PurchaseOrderStatusBadge } from '../components/shared/StatusBadge'
import { EmptyState } from '../components/shared/EmptyState'
import { DropdownMenu } from '../components/shared/DropdownMenu'
import { ConfirmDialog } from '../components/shared/Modal'
import { Pagination } from '../components/shared/Pagination'
import { PurchaseOrderForm } from '../components/purchase-orders/PurchaseOrderForm'
import { PurchaseOrderDetail } from '../components/purchase-orders/PurchaseOrderDetail'
import { ReceiveModal } from '../components/purchase-orders/ReceiveModal'
import { computePurchaseOrderSummary, canCancel, canReceive } from '../services/purchaseOrderService'
import { PO_STATUS_OPTIONS } from '../utils/status'
import { formatCurrency, formatDate, formatNumber } from '../utils/format'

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

export default function PurchaseOrders() {
  const {
    db,
    createPurchaseOrder,
    approvePurchaseOrder,
    markInTransit,
    receivePurchaseOrder,
    cancelPurchaseOrder,
  } = useData()
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [formOpen, setFormOpen] = useState(false)
  const [detailId, setDetailId] = useState(null)
  const [receiveId, setReceiveId] = useState(null)
  const [cancelId, setCancelId] = useState(null)
  const [cancelBusy, setCancelBusy] = useState(false)

  const summary = useMemo(
    () => computePurchaseOrderSummary(db.purchaseOrders, db.suppliers),
    [db.purchaseOrders, db.suppliers]
  )

  useEffect(() => {
    let consumed = false
    const poParam = searchParams.get('po')
    const newParam = searchParams.get('new')
    if (poParam) {
      setDetailId(poParam)
      consumed = true
    }
    if (newParam) {
      setFormOpen(true)
      consumed = true
    }
    if (consumed) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    setPage(1)
  }, [search, status, pageSize])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return summary.orders
      .filter((po) => {
        if (status !== 'all' && po.status !== status) return false
        if (q && !`${po.poNumber} ${po.supplierName}`.toLowerCase().includes(q)) return false
        return true
      })
      .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
  }, [summary.orders, search, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const detailPo = detailId ? summary.orders.find((po) => po.id === detailId) : null
  const detailSupplier = detailPo ? db.suppliers.find((s) => s.id === detailPo.supplierId) : null
  const receivePo = receiveId ? summary.orders.find((po) => po.id === receiveId) : null
  const cancelPo = cancelId ? summary.orders.find((po) => po.id === cancelId) : null

  const isOverdue = (po) =>
    !['received', 'cancelled'].includes(po.status) && new Date(po.expectedDelivery) < new Date(new Date().toDateString())

  const openNew = () => setFormOpen(true)

  const actionItems = (po) => {
    const items = [{ label: 'View details', icon: Eye, onClick: () => setDetailId(po.id) }]
    if (po.status === 'draft' || po.status === 'pending') {
      items.push({ label: 'Approve order', icon: CheckCircle2, onClick: () => approvePurchaseOrder(po.id) })
    }
    if (po.status === 'approved') {
      items.push({ label: 'Mark in transit', icon: Truck, onClick: () => markInTransit(po.id) })
    }
    if (canReceive(po)) {
      items.push({ label: 'Receive stock', icon: PackageCheck, onClick: () => setReceiveId(po.id) })
    }
    if (canCancel(po)) {
      items.push({ separator: true })
      items.push({ label: 'Cancel order', icon: XCircle, tone: 'danger', onClick: () => setCancelId(po.id) })
    }
    return items
  }

  const submitForm = (payload) => {
    const result = createPurchaseOrder(payload)
    if (result.ok && result.purchaseOrder) setDetailId(result.purchaseOrder.id)
    return result
  }

  const confirmCancel = () => {
    if (!cancelId) return
    setCancelBusy(true)
    const result = cancelPurchaseOrder(cancelId)
    setCancelBusy(false)
    if (result.ok) setCancelId(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Purchase Orders" description="Raise, approve and receive stock against supplier purchase orders.">
        <button type="button" className="btn-primary" onClick={openNew}>
          <Plus size={15} /> New purchase order
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricTile label="Total orders" value={formatNumber(summary.total)} icon={ClipboardList} tone="var(--accent)" />
        <MetricTile label="Pending" value={formatNumber(summary.draft + summary.pending)} icon={Clock} tone="var(--warning)" />
        <MetricTile label="In transit" value={formatNumber(summary.inTransit + summary.partiallyReceived)} icon={Truck} tone="var(--info)" />
        <MetricTile label="Received" value={formatNumber(summary.received)} icon={PackageCheck} tone="var(--positive)" />
        <MetricTile label="Procurement value" value={formatCurrency(summary.totalValue, { compact: true })} icon={Wallet} tone="var(--text-secondary)" />
      </div>

      <div className="surface overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-ink-border p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search PO number or supplier…"
            className="sm:max-w-sm sm:flex-1"
            ariaLabel="Search purchase orders"
          />
          <div className="flex items-center gap-2 sm:ml-auto">
            <select className="input h-9 text-[13px]" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by purchase order status">
              <option value="all">All statuses</option>
              {PO_STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <span className="hidden text-[12px] text-content-muted sm:block">
              <span className="num font-semibold text-content-secondary">{filtered.length}</span> results
            </span>
          </div>
        </div>

        {pageRows.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={db.purchaseOrders.length === 0 ? 'No purchase orders yet' : 'No purchase orders match your filters'}
            description={db.purchaseOrders.length === 0 ? 'Create your first purchase order to replenish stock.' : 'Try a different PO number, supplier or status.'}
            action={
              db.purchaseOrders.length === 0 ? (
                <button type="button" className="btn-primary" onClick={openNew}>
                  <Plus size={15} /> New purchase order
                </button>
              ) : (
                <button type="button" className="btn-secondary" onClick={() => { setSearch(''); setStatus('all') }}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table min-w-[900px]">
                <thead>
                  <tr>
                    <th>PO number</th>
                    <th>Supplier</th>
                    <th className="hidden lg:table-cell">Order date</th>
                    <th>Expected</th>
                    <th className="hidden text-right md:table-cell">Items</th>
                    <th className="text-right">Total value</th>
                    <th>Status</th>
                    <th className="text-right"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((po) => (
                    <tr
                      key={po.id}
                      className="cursor-pointer"
                      tabIndex={0}
                      onClick={() => setDetailId(po.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setDetailId(po.id)
                        }
                      }}
                    >
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-elevated text-content-muted">
                            <FileText size={15} />
                          </span>
                          <div>
                            <p className="mono text-[12.5px] font-medium text-content-primary">{po.poNumber}</p>
                            <p className="text-[11px] text-content-muted">{po.itemCount} line items</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="text-[12.5px] text-content-primary">{po.supplierName}</span>
                        <p className="text-[11px] text-content-muted">{po.supplierCity}</p>
                      </td>
                      <td className="hidden lg:table-cell">
                        <span className="text-[12px] text-content-secondary">{formatDate(po.orderDate)}</span>
                      </td>
                      <td>
                        <span className="text-[12px] text-content-secondary">{formatDate(po.expectedDelivery)}</span>
                        {isOverdue(po) && (
                          <p className="text-[10.5px] font-medium" style={{ color: 'var(--warning)' }}>Overdue</p>
                        )}
                      </td>
                      <td className="hidden text-right md:table-cell">
                        <span className="num text-[12.5px] text-content-secondary">{po.receivedQty}/{po.totalQty}</span>
                      </td>
                      <td className="text-right">
                        <span className="num text-[13px] font-medium text-content-primary">{formatCurrency(po.totalValue)}</span>
                      </td>
                      <td>
                        <PurchaseOrderStatusBadge status={po.status} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <DropdownMenu label={`Actions for ${po.poNumber}`} items={actionItems(po)} />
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

      <PurchaseOrderForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        suppliers={db.suppliers}
        products={db.products}
        onSubmit={submitForm}
      />

      <PurchaseOrderDetail
        open={Boolean(detailPo)}
        onClose={() => setDetailId(null)}
        po={detailPo}
        supplier={detailSupplier}
        onApprove={() => approvePurchaseOrder(detailPo.id)}
        onTransit={() => markInTransit(detailPo.id)}
        onReceive={() => setReceiveId(detailPo.id)}
        onCancel={() => setCancelId(detailPo.id)}
      />

      <ReceiveModal
        open={Boolean(receivePo)}
        onClose={() => setReceiveId(null)}
        po={receivePo}
        onSubmit={receivePurchaseOrder}
      />

      <ConfirmDialog
        open={Boolean(cancelPo)}
        onClose={() => setCancelId(null)}
        onConfirm={confirmCancel}
        busy={cancelBusy}
        title="Cancel purchase order?"
        message={
          cancelPo
            ? `${cancelPo.poNumber} with ${cancelPo.supplierName} will be marked as cancelled. No stock will be received for this order. This action cannot be undone.`
            : ''
        }
        confirmLabel="Cancel order"
      />
    </div>
  )
}
