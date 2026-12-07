import { cn } from '../../utils/cn'

export function EmptyState({ icon: Icon, title, description, action, className, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'py-8' : 'py-14', className)}>
      {Icon && (
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-ink-border bg-ink-elevated text-content-muted">
          <Icon size={22} strokeWidth={1.7} />
        </span>
      )}
      <p className="text-sm font-semibold text-content-primary">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13px] text-content-secondary">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
