import { initials } from '../../utils/format'
import { cn } from '../../utils/cn'

const PALETTE = [
  ['var(--info)', 'var(--info-soft)'],
  ['var(--positive)', 'var(--positive-soft)'],
  ['var(--warning)', 'var(--warning-soft)'],
  ['var(--accent-deep)', 'var(--accent-soft-bg)'],
  ['var(--critical)', 'var(--critical-soft)'],
]

function hash(str = '') {
  let h = 0
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) % 997
  return h
}

export function Avatar({ name, size = 36, className, square = false }) {
  const [fg, bg] = PALETTE[hash(name) % PALETTE.length]
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center font-semibold', square ? 'rounded-lg' : 'rounded-full', className)}
      style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
