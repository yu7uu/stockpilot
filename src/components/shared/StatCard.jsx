import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/cn'
import { TONES } from '../../utils/status'

export function StatCard({ label, value, icon: Icon, tone = 'accent', hint, trend, trendLabel, footer }) {
  const t = TONES[tone] || TONES.accent
  return (
    <div className="surface card-pad flex flex-col justify-between gap-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="label-xs">{label}</p>
        {Icon && (
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg shrink-0"
            style={{ background: t.bg, color: t.fg }}
          >
            <Icon size={17} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <div>
        <p className="num text-[26px] font-bold leading-none tracking-tight text-content-primary">{value}</p>
        {(hint || trend !== undefined) && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            {trend !== undefined && (
              <span
                className={cn('inline-flex items-center gap-0.5 text-[12px] font-semibold num')}
                style={{ color: trend >= 0 ? 'var(--positive)' : 'var(--critical)' }}
              >
                {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
            {(trendLabel || hint) && (
              <span className="text-[12px] text-content-muted">{trendLabel || hint}</span>
            )}
          </div>
        )}
        {footer}
      </div>
    </div>
  )
}
