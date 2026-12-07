import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency, formatCompactNumber, formatDate, formatNumber } from '../../utils/format'

const AXIS = { fill: 'var(--text-muted)', fontSize: 11 }

function MoneyTooltip({ active, payload, label, labelFormatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-ink-border bg-ink-elevated px-3 py-2 shadow-pop">
      <p className="text-[11px] text-content-muted">{labelFormatter ? labelFormatter(label) : label}</p>
      {payload.map((p) => (
        <p key={p.name} className="num mt-0.5 flex items-center justify-between gap-3 text-[12px] text-content-primary">
          <span className="flex items-center gap-1.5 text-content-secondary">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
            {p.name}
          </span>
          <span className="font-semibold">{formatCurrency(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

export function ValueLineChart({ data, height = 260 }) {
  if (!data.length) return <ChartEmpty height={height} />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(v) => formatDate(v, 'd MMM')} tick={AXIS} tickLine={false} axisLine={false} minTickGap={32} dy={6} />
          <YAxis tickFormatter={(v) => formatCompactNumber(v)} tick={AXIS} tickLine={false} axisLine={false} width={48} domain={['auto', 'auto']} />
          <Tooltip content={<MoneyTooltip labelFormatter={(v) => formatDate(v, 'dd MMM yyyy')} />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 4' }} />
          <Line type="monotone" dataKey="value" name="Inventory value" stroke="var(--accent)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CategoryBarChart({ data, height = 260 }) {
  if (!data.length) return <ChartEmpty height={height} />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="category" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} interval={0} angle={-18} textAnchor="end" height={54} />
          <YAxis tickFormatter={(v) => formatCompactNumber(v)} tick={AXIS} tickLine={false} axisLine={false} width={48} />
          <Tooltip content={<MoneyTooltip />} cursor={{ fill: 'var(--hover)' }} />
          <Bar dataKey="value" name="Stock value" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={index === 0 ? 'var(--accent)' : 'var(--info)'} fillOpacity={index === 0 ? 1 : 0.55} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function TopProductsChart({ data, height = 280 }) {
  if (!data.length) return <ChartEmpty height={height} />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" horizontal={false} />
          <XAxis type="number" tickFormatter={(v) => formatCompactNumber(v)} tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={116}
            tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => (v.length > 16 ? `${v.slice(0, 15)}…` : v)}
          />
          <Tooltip content={<MoneyTooltip />} cursor={{ fill: 'var(--hover)' }} />
          <Bar dataKey="value" name="Stock value" fill="var(--accent)" radius={[0, 4, 4, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function MovementTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-ink-border bg-ink-elevated px-3 py-2 shadow-pop">
      <p className="text-[11px] text-content-muted">{formatDate(label, 'dd MMM yyyy')}</p>
      {payload.map((p) => (
        <p key={p.name} className="num mt-0.5 flex items-center justify-between gap-3 text-[12px]">
          <span className="flex items-center gap-1.5 text-content-secondary">
            <span className="h-2 w-2 rounded-full" style={{ background: p.fill }} />
            {p.name}
          </span>
          <span className="font-semibold text-content-primary">{formatNumber(p.value)} units</span>
        </p>
      ))}
    </div>
  )
}

export function MovementTrendChart({ data, height = 260 }) {
  const hasData = data.some((d) => d.received > 0 || d.issued > 0)
  if (!hasData) return <ChartEmpty height={height} message="No stock activity in this period." />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(v) => formatDate(v, 'd MMM')} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={30} dy={6} />
          <YAxis tickFormatter={(v) => formatCompactNumber(v)} tick={AXIS} tickLine={false} axisLine={false} width={40} />
          <Tooltip content={<MovementTooltip />} cursor={{ fill: 'var(--hover)' }} />
          <Bar dataKey="received" name="Received" fill="var(--positive)" radius={[3, 3, 0, 0]} maxBarSize={22} />
          <Bar dataKey="issued" name="Issued" fill="var(--critical)" radius={[3, 3, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function ChartEmpty({ height = 240, message = 'No data available for this range.' }) {
  return (
    <div style={{ height }} className="flex items-center justify-center rounded-lg border border-dashed border-ink-border text-sm text-content-muted">
      {message}
    </div>
  )
}
