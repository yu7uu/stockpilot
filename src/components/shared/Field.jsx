import { cn } from '../../utils/cn'

export function Field({ label, htmlFor, error, required, hint, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required && <span className="ml-0.5 text-critical">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-[11px] text-content-muted">{hint}</p>
      )}
    </div>
  )
}

export function FormGrid({ children, className }) {
  return <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', className)}>{children}</div>
}
