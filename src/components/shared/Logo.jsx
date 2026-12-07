import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

export function LogoMark({ size = 32, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="var(--accent)" />
      <path
        d="M14 25.5 32 16l18 9.5v17L32 52l-18-9.5z"
        stroke="var(--accent-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 25.5 32 35l18-9.5M32 35v17"
        stroke="var(--accent-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="35" r="3" fill="var(--accent-ink)" />
    </svg>
  )
}

export function Logo({ collapsed = false, to = '/', className }) {
  return (
    <Link
      to={to}
      className={cn('flex items-center gap-2.5 group', className)}
      aria-label="StockPilot home"
    >
      <LogoMark size={34} className="shrink-0 transition-transform duration-200 group-hover:rotate-[-4deg]" />
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold tracking-tight text-content-primary">
            Stock<span className="text-lime">Pilot</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-content-muted">
            Inventory Intelligence
          </span>
        </span>
      )}
    </Link>
  )
}
