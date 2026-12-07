import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatNumber } from '../../utils/format'

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0]
  return (
    <div className="rounded-lg border border-ink-border bg-ink-elevated px-3 py-2 shadow-pop">
      <p className="flex items-center gap-1.5 text-[11px] text-content-secondary">
        <span className="h-2 w-2 rounded-full" style={{ background: p.payload.color }} />
        {p.name}
      </p>
      <p className="num mt-0.5 text-sm font-semibold text-content-primary">{formatNumber(p.value)} products</p>
    </div>
  )
}

export function StockDistributionChart({ data, total, height = 200 }) {
  return (
    <div>
      <div style={{ height }} className="relative w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="66%"
              outerRadius="94%"
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-2xl font-bold text-content-primary">{formatNumber(total)}</span>
          <span className="text-[11px] uppercase tracking-[0.12em] text-content-muted">SKUs</span>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
        {data.map((entry) => (
          <li key={entry.key} className="flex items-center justify-between gap-2 text-[12px]">
            <span className="flex items-center gap-1.5 text-content-secondary">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ background: entry.color }} />
              {entry.name}
            </span>
            <span className="num font-semibold text-content-primary">{formatNumber(entry.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
