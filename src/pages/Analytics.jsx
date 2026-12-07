import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Wallet,
  Layers,
  Percent,
  PackageX,
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  FileText,
  Truck,
  ClipboardList,
  TriangleAlert,
  ArrowLeftRight,
  Eye,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../components/shared/ToastContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SectionCard } from '../components/shared/SectionCard'
import { StockDistributionChart } from '../components/dashboard/StockDistributionChart'
import {
  CategoryBarChart,
  MovementTrendChart,
  TopProductsChart,
  ValueLineChart,
} from '../components/analytics/AnalyticsCharts'
import { ReportModal } from '../components/analytics/ReportModal'
import {
  buildReport,
  computeAnalytics,
  REPORT_DEFINITIONS,
  RANGE_PRESETS,
  resolveRange,
} from '../services/reportService'
import { exportRowsToCsv } from '../utils/csv'
import { reportCsvColumns } from '../utils/report'
import { formatCurrency, formatDate, formatNumber, formatPercent } from '../utils/format'
import { cn } from '../utils/cn'

const REPORT_ICONS = {
  'inventory-valuation': Wallet,
  'low-stock': TriangleAlert,
  'stock-movement': ArrowLeftRight,
  'supplier-performance': Truck,
  'purchase-orders': ClipboardList,
}

function AnalyticsMetric({ label, value, icon: Icon, tone, hint }) {
  return (
    <div className="surface card-pad">
      <div className="flex items-start justify-between gap-2">
        <p className="label-xs">{label}</p>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ background: `color-mix(in srgb, ${tone} 14%, transparent)`, color: tone }}
        >
          <Icon size={15} />
        </span>
      </div>
      <p className="num mt-2.5 text-[22px] font-bold leading-none text-content-primary">{value}</p>
      {hint && <p className="mt-1.5 text-[11px] text-content-muted">{hint}</p>}
    </div>
  )
}

export default function Analytics() {
  const { db } = useData()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [rangeKey, setRangeKey] = useState('30')
  const defaultFrom = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - 29)
    return d.toISOString().slice(0, 10)
  }, [])
  const [customFrom, setCustomFrom] = useState(defaultFrom)
  const [customTo, setCustomTo] = useState(new Date().toISOString().slice(0, 10))
  const [reportKey, setReportKey] = useState(null)

  const range = useMemo(
    () => resolveRange(rangeKey, { from: customFrom, to: customTo }),
    [rangeKey, customFrom, customTo]
  )

  const analytics = useMemo(() => computeAnalytics(db, range), [db, range])

  const rangeLabel =
    rangeKey === 'custom'
      ? `${formatDate(customFrom, 'dd MMM')} – ${formatDate(customTo, 'dd MMM yyyy')}`
      : RANGE_PRESETS.find((r) => r.key === rangeKey)?.label

  const report = useMemo(() => (reportKey ? buildReport(reportKey, db, range) : null), [reportKey, db, range])

  useEffect(() => {
    if (searchParams.get('export') === '1') {
      setReportKey('inventory-valuation')
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const exportReport = (key) => {
    const built = buildReport(key, db, range)
    if (built.rows.length === 0) {
      toast.error('No records to export for this report and period.')
      return
    }
    exportRowsToCsv(
      `stockpilot-${key}-${new Date().toISOString().slice(0, 10)}.csv`,
      built.rows,
      reportCsvColumns(built)
    )
    toast.success(`${built.title} exported to CSV.`)
  }

  const customInvalid = rangeKey === 'custom' && customFrom && customTo && customFrom > customTo

  return (
    <div className="space-y-5">
      <PageHeader title="Analytics & Reports" description="Understand inventory performance and generate operational reports.">
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="input h-9 w-auto text-[13px]"
            value={rangeKey}
            onChange={(e) => setRangeKey(e.target.value)}
            aria-label="Select date range"
          >
            {RANGE_PRESETS.map((r) => (
              <option key={r.key} value={r.key}>{r.label}</option>
            ))}
          </select>
          {rangeKey === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input type="date" className="input h-9 w-auto text-[12px]" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} aria-label="Start date" />
              <span className="text-content-muted">–</span>
              <input type="date" className="input h-9 w-auto text-[12px]" value={customTo} onChange={(e) => setCustomTo(e.target.value)} aria-label="End date" />
            </div>
          )}
        </div>
      </PageHeader>

      {customInvalid && (
        <p className="rounded-lg border px-3 py-2 text-[12.5px] text-warning" style={{ borderColor: 'var(--warning)', background: 'var(--warning-soft)' }} role="alert">
          The start date is after the end date. Adjust the custom range to see results.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <AnalyticsMetric label="Inventory valuation" value={formatCurrency(analytics.metrics.totalValue, { compact: true })} icon={Wallet} tone="var(--accent)" hint={`${rangeLabel}`} />
        <AnalyticsMetric label="Avg stock / product" value={formatNumber(Math.round(analytics.metrics.avgStock))} icon={Layers} tone="var(--info)" hint={`${analytics.summary.totalSkus} SKUs`} />
        <AnalyticsMetric label="Low-stock rate" value={formatPercent(analytics.metrics.lowStockPct)} icon={Percent} tone="var(--warning)" hint={`${analytics.summary.lowOrBelow} products`} />
        <AnalyticsMetric label="Out-of-stock rate" value={formatPercent(analytics.metrics.outOfStockPct)} icon={PackageX} tone="var(--critical)" hint={`${analytics.summary.out} products`} />
        <AnalyticsMetric label="Units received" value={formatNumber(analytics.metrics.unitsReceived)} icon={ArrowDownLeft} tone="var(--positive)" hint="Selected period" />
        <AnalyticsMetric label="Units issued" value={formatNumber(analytics.metrics.unitsIssued)} icon={ArrowUpRight} tone="var(--critical)" hint="Selected period" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard className="xl:col-span-2" title="Inventory value over time" description={`${rangeLabel} · on-hand valuation`}>
          <ValueLineChart data={analytics.valueTrend} height={272} />
        </SectionCard>
        <SectionCard title="Stock health" description="Current distribution by status">
          <StockDistributionChart data={analytics.stockHealth} total={analytics.summary.totalSkus} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="Stock value by category" description="Valuation contribution per category">
          <CategoryBarChart data={analytics.categoryBreakdown} height={280} />
        </SectionCard>
        <SectionCard title="Top products by inventory value" description="Highest value SKUs on hand">
          <TopProductsChart data={analytics.topProducts} height={280} />
        </SectionCard>
      </div>

      <SectionCard title="Stock movement trends" description={`${rangeLabel} · units received vs issued`}>
        <MovementTrendChart data={analytics.movementSeries} height={280} />
      </SectionCard>

      <div>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-content-primary">Reports</h2>
            <p className="text-[13px] text-content-secondary">
              Generate operational reports from current data. Export as CSV or print.
            </p>
          </div>
          <span className="hidden text-[11px] text-content-muted sm:block">Period: {rangeLabel}</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {REPORT_DEFINITIONS.map((def) => {
            const Icon = REPORT_ICONS[def.key] || FileText
            return (
              <div key={def.key} className="surface flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink-elevated text-lime">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-content-primary">{def.title}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-content-secondary">{def.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" className="btn-secondary btn-sm flex-1" onClick={() => setReportKey(def.key)}>
                    <Eye size={14} /> Preview
                  </button>
                  <button type="button" className="btn-ghost btn-sm" onClick={() => exportReport(def.key)} aria-label={`Export ${def.title} as CSV`}>
                    <Download size={14} /> CSV
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <ReportModal
        open={Boolean(report)}
        onClose={() => setReportKey(null)}
        report={report}
        businessName={db.settings.businessName}
      />
    </div>
  )
}
