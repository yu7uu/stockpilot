import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Boxes,
  Wallet,
  TriangleAlert,
  ClipboardList,
  CalendarDays,
  ArrowDownLeft,
  Truck,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { format, subDays } from 'date-fns'
import { PageHeader } from '../components/shared/PageHeader'
import { StatCard } from '../components/shared/StatCard'
import { SectionCard } from '../components/shared/SectionCard'
import { StockStatusBadge, PurchaseOrderStatusBadge } from '../components/shared/StatusBadge'
import { ValueTrendChart } from '../components/dashboard/ValueTrendChart'
import { StockDistributionChart } from '../components/dashboard/StockDistributionChart'
import { CategoryDistribution } from '../components/dashboard/CategoryDistribution'
import {
  computeInventorySummary,
  getCategoryBreakdown,
  getLowStockProducts,
  stockHealthSeries,
} from '../services/inventoryService'
import { enrichPurchaseOrders, computePurchaseOrderSummary } from '../services/purchaseOrderService'
import { buildActivityFeed } from '../services/activityService'
import { formatCurrency, formatDate, formatNumber, formatCompactNumber, formatRelative } from '../utils/format'
import { cn } from '../utils/cn'

const ICONS = {
  movement: ArrowDownLeft,
  'purchase-order': ClipboardList,
  supplier: Truck,
  alert: ShieldAlert,
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const RANGE_OPTIONS = [7, 30, 90]

export default function Overview() {
  const { db } = useData()
  const navigate = useNavigate()
  const [rangeDays, setRangeDays] = useState(30)
  const [categoryMetric, setCategoryMetric] = useState('value')

  const summary = useMemo(
    () => computeInventorySummary(db.products, db.suppliers, db.settings),
    [db.products, db.suppliers, db.settings]
  )
  const poSummary = useMemo(
    () => computePurchaseOrderSummary(db.purchaseOrders, db.suppliers),
    [db.purchaseOrders, db.suppliers]
  )
  const health = useMemo(
    () => stockHealthSeries(db.products, db.suppliers, db.settings),
    [db.products, db.suppliers, db.settings]
  )
  const categories = useMemo(
    () => getCategoryBreakdown(db.products, db.suppliers, db.settings),
    [db.products, db.suppliers, db.settings]
  )
  const lowStock = useMemo(
    () => getLowStockProducts(db.products, db.suppliers, db.settings, 5),
    [db.products, db.suppliers, db.settings]
  )
  const recentOrders = useMemo(
    () => enrichPurchaseOrders(db.purchaseOrders, db.suppliers).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).slice(0, 5),
    [db.purchaseOrders, db.suppliers]
  )
  const activity = useMemo(() => buildActivityFeed(db, 7), [db])

  const trend = useMemo(() => db.trend.slice(-rangeDays), [db.trend, rangeDays])
  const valueChange = useMemo(() => {
    if (trend.length < 2) return 0
    const start = trend[0].value
    const end = trend[trend.length - 1].value
    return start ? ((end - start) / start) * 100 : 0
  }, [trend])

  const today = new Date()
  const rangeLabel = `Last ${rangeDays} days`

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="label-xs mb-1.5">{format(today, 'EEEE, dd MMMM yyyy')}</p>
          <h1 className="text-2xl font-bold text-content-primary sm:text-[30px]">
            {greeting()}, {db.settings.businessName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Here's what's happening with your inventory across {summary.totalSkus} active SKUs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-ink-border bg-ink-card px-2.5 py-1.5">
            <CalendarDays size={15} className="text-content-muted" />
            <label htmlFor="overview-range" className="sr-only">
              Trend date range
            </label>
            <select
              id="overview-range"
              value={rangeDays}
              onChange={(e) => setRangeDays(Number(e.target.value))}
              className="bg-transparent text-[13px] font-medium text-content-primary focus-visible:outline-none"
            >
              {RANGE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {`Last ${n} days`}
                </option>
              ))}
            </select>
          </div>
          <span className="hidden text-[12px] text-content-muted sm:block">As of {format(today, 'dd MMM yyyy')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Products"
          value={formatNumber(summary.totalSkus)}
          icon={Boxes}
          tone="accent"
          hint={`${categories.length} categories · ${formatNumber(summary.totalUnits)} units on hand`}
        />
        <StatCard
          label="Total Inventory Value"
          value={formatCurrency(summary.totalValue, { compact: true })}
          icon={Wallet}
          tone="info"
          trend={valueChange}
          trendLabel={`vs ${format(subDays(today, rangeDays - 1), 'dd MMM')}`}
        />
        <StatCard
          label="Low Stock Items"
          value={formatNumber(summary.lowOrBelow)}
          icon={TriangleAlert}
          tone="warning"
          hint={`${summary.critical} critical · ${summary.out} out of stock`}
        />
        <StatCard
          label="Open Purchase Orders"
          value={formatNumber(poSummary.pending + poSummary.approved + poSummary.inTransit + poSummary.partiallyReceived + poSummary.draft)}
          icon={ClipboardList}
          tone="positive"
          hint={`${formatCurrency(poSummary.openValue, { compact: true })} in procurement`}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Inventory value trend"
          description={`${rangeLabel} · daily on-hand valuation`}
          actions={
            <div className="flex items-center gap-2">
              <span className="hidden rounded-md bg-ink-elevated px-2 py-1 text-[11px] text-content-muted sm:block">
                {formatCompactNumber(summary.totalValue)} INR
              </span>
            </div>
          }
        >
          <ValueTrendChart data={trend} height={272} />
        </SectionCard>

        <SectionCard title="Stock health" description="Distribution across all SKUs">
          <StockDistributionChart data={health} total={summary.totalSkus} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          noPad
          title="Needs replenishment"
          description="Products at or below reorder level, prioritised by urgency"
          actions={
            <Link to="/inventory?status=attention" className="btn-ghost btn-sm">
              View inventory <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="hidden sm:table-cell">SKU</th>
                  <th className="text-right">On hand</th>
                  <th className="hidden text-right md:table-cell">Reorder at</th>
                  <th className="hidden text-right lg:table-cell">Suggested</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => navigate(`/inventory?product=${p.id}`)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/inventory?product=${p.id}`)
                      }
                    }}
                  >
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-elevated text-content-muted">
                          <Boxes size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-content-primary">{p.name}</p>
                          <p className="truncate text-[11px] text-content-muted">{p.supplierName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell">
                      <span className="mono text-[12px] text-content-secondary">{p.sku}</span>
                    </td>
                    <td className="text-right">
                      <span className="num font-semibold" style={{ color: p.status === 'out' ? 'var(--critical)' : p.status === 'low' ? 'var(--warning)' : undefined }}>
                        {formatNumber(p.quantity)}
                      </span>
                      <span className="ml-1 text-[11px] text-content-muted">{p.uom}</span>
                    </td>
                    <td className="hidden text-right md:table-cell">
                      <span className="num text-content-secondary">{formatNumber(p.reorderLevel)}</span>
                    </td>
                    <td className="hidden text-right lg:table-cell">
                      <span className="num font-medium text-content-primary">{formatNumber(p.suggestedReorder)}</span>
                    </td>
                    <td>
                      <StockStatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
                {lowStock.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-content-secondary">
                      Every product is comfortably stocked.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Recent activity" description="Latest inventory events">
          <ol className="relative space-y-4">
            {activity.map((item) => {
              const Icon = ICONS[item.kind] || ArrowDownLeft
              const toneVar =
                item.tone === 'critical'
                  ? 'var(--critical)'
                  : item.tone === 'warning'
                    ? 'var(--warning)'
                    : item.tone === 'positive'
                      ? 'var(--positive)'
                      : item.tone === 'info'
                        ? 'var(--info)'
                        : 'var(--text-muted)'
              return (
                <li key={item.id} className="flex gap-3">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `color-mix(in srgb, ${toneVar} 14%, transparent)`, color: toneVar }}
                  >
                    <Icon size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium leading-snug text-content-primary">{item.title}</p>
                    <button
                      type="button"
                      onClick={() => navigate(item.to)}
                      className="mt-0.5 block text-left text-[12px] leading-snug text-content-secondary hover:text-content-primary"
                    >
                      {item.description}
                    </button>
                    <p className="mt-0.5 text-[11px] text-content-muted">{formatRelative(item.at)}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          noPad
          title="Recent purchase orders"
          description="Latest procurement activity"
          actions={
            <Link to="/purchase-orders" className="btn-ghost btn-sm">
              All orders <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PO number</th>
                  <th className="hidden sm:table-cell">Supplier</th>
                  <th className="hidden md:table-cell">Expected</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((po) => (
                  <tr
                    key={po.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => navigate(`/purchase-orders?po=${po.id}`)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/purchase-orders?po=${po.id}`)
                      }
                    }}
                  >
                    <td>
                      <span className="mono text-[12.5px] font-medium text-content-primary">{po.poNumber}</span>
                      <p className="text-[11px] text-content-muted sm:hidden">{po.supplierName}</p>
                    </td>
                    <td className="hidden sm:table-cell">
                      <span className="text-[13px] text-content-secondary">{po.supplierName}</span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-[12px] text-content-secondary">{formatDate(po.expectedDelivery, 'dd MMM')}</span>
                    </td>
                    <td className="text-right">
                      <span className="num text-[13px] font-medium text-content-primary">{formatCurrency(po.totalValue)}</span>
                    </td>
                    <td>
                      <PurchaseOrderStatusBadge status={po.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Stock by category"
          description="Share of inventory by category"
          actions={
            <div className="flex items-center rounded-md border border-ink-border p-0.5">
              <button
                type="button"
                onClick={() => setCategoryMetric('value')}
                className={cn('rounded px-2 py-1 text-[11px] font-medium', categoryMetric === 'value' ? 'bg-ink-elevated text-content-primary' : 'text-content-muted')}
                aria-pressed={categoryMetric === 'value'}
              >
                Value
              </button>
              <button
                type="button"
                onClick={() => setCategoryMetric('units')}
                className={cn('rounded px-2 py-1 text-[11px] font-medium', categoryMetric === 'units' ? 'bg-ink-elevated text-content-primary' : 'text-content-muted')}
                aria-pressed={categoryMetric === 'units'}
              >
                Units
              </button>
            </div>
          }
        >
          <CategoryDistribution data={categories} metric={categoryMetric} />
        </SectionCard>
      </div>
    </div>
  )
}
