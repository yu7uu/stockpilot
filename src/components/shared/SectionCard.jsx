import { cn } from '../../utils/cn'

export function SectionCard({ title, description, actions, children, className, bodyClassName, noPad }) {
  return (
    <section className={cn('surface', className)}>
      {(title || actions) && (
        <div className="flex items-start justify-between gap-3 border-b border-ink-border px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-content-primary">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-content-secondary">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </div>
      )}
      <div className={cn(!noPad && 'p-5', bodyClassName)}>{children}</div>
    </section>
  )
}
