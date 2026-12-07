import { useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency, formatCompactNumber, formatDate } from '../../utils/format'

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-lg border border-ink-border bg-ink-elevated px-3 py-2 shadow-pop">
      <p className="text-[11px] text-content-muted">{formatDate(point.date, 'EEE, dd MMM yyyy')}</p>
      <p className="num mt-0.5 text-sm font-semibold text-content-primary">{formatCurrency(point.value)}</p>
    </div>
  )
}

export function ValueTrendChart({ data, height = 260 }) {
  const gradientId = useId().replace(/:/g, '')
  if (!data.length) {
    return <div className="flex h-[260px] items-center justify-center text-sm text-content-muted">No trend data for this range.</div>
  }
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => formatDate(v, 'd MMM')}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
            dy={6}
          />
          <YAxis
            tickFormatter={(v) => `${formatCompactNumber(v)}`}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={48}
            domain={['dataMin - 2000', 'dataMax + 2000']}
          />
          <Tooltip content={<TrendTooltip />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 4' }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--accent)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 4, fill: 'var(--accent)', stroke: 'var(--ink-card, #151923)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
