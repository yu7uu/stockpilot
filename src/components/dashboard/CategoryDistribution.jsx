import { formatCurrency, formatCompactNumber } from '../../utils/format'

const COLORS = ['var(--accent)', 'var(--info)', 'var(--positive)', 'var(--warning)', 'var(--critical)', 'var(--text-muted)']

export function CategoryDistribution({ data, metric = 'value' }) {
  const max = Math.max(...data.map((d) => (metric === 'value' ? d.value : d.units)), 1)
  const total = data.reduce((sum, d) => sum + (metric === 'value' ? d.value : d.units), 0)
  return (
    <ul className="space-y-3.5">
      {data.map((entry, index) => {
        const raw = metric === 'value' ? entry.value : entry.units
        const pct = total ? (raw / total) * 100 : 0
        return (
          <li key={entry.category}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 text-[13px] text-content-secondary">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ background: COLORS[index % COLORS.length] }}
                  aria-hidden="true"
                />
                {entry.category}
              </span>
              <span className="num text-[12.5px] font-semibold text-content-primary">
                {metric === 'value' ? formatCurrency(entry.value) : `${formatCompactNumber(entry.units)} units`}
                <span className="ml-1.5 font-normal text-content-muted">{pct.toFixed(0)}%</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-elevated">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${(raw / max) * 100}%`, background: COLORS[index % COLORS.length], opacity: 0.85 }}
              />
            </div>
          </li>
        )
      })}
      {data.length === 0 && <li className="py-6 text-center text-sm text-content-muted">No categories yet.</li>}
    </ul>
  )
}
