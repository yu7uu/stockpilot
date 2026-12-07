import { TONES } from '../../utils/status'
import { cn } from '../../utils/cn'

export function Chip({ tone = 'neutral', children, dot = false, className, style }) {
  const t = TONES[tone] || TONES.neutral
  return (
    <span
      className={cn('chip', className)}
      style={{
        color: t.fg,
        background: t.bg,
        borderColor: `color-mix(in srgb, ${t.fg} 24%, transparent)`,
        ...style,
      }}
    >
      {dot && <span className="chip-dot" style={{ background: t.fg }} aria-hidden="true" />}
      {children}
    </span>
  )
}
