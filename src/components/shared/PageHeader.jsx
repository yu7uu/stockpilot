export function PageHeader({ title, description, children, eyebrow }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="label-xs mb-1.5">{eyebrow}</p>}
        <h1 className="text-2xl font-bold text-content-primary sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-content-secondary">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 shrink-0">{children}</div>}
    </div>
  )
}
