import { useMemo, useState } from 'react'
import { Modal } from '../shared/Modal'
import { SearchInput } from '../shared/SearchInput'
import { StockStatusBadge } from '../shared/StatusBadge'
import { EmptyState } from '../shared/EmptyState'
import { Search } from 'lucide-react'
import { formatNumber } from '../../utils/format'

export function AdjustPicker({ open, onClose, products, onSelect }) {
  const [term, setTerm] = useState('')

  const results = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q))
  }, [products, term])

  return (
    <Modal open={open} onClose={onClose} title="Adjust stock" description="Choose a product to adjust its on-hand quantity." size="md">
      <div className="space-y-3">
        <SearchInput value={term} onChange={setTerm} placeholder="Search by name or SKU…" autoFocus ariaLabel="Search products to adjust" />
        <div className="max-h-[50vh] overflow-y-auto scrollbar-thin rounded-lg border border-ink-border">
          {results.length === 0 ? (
            <EmptyState compact icon={Search} title="No products found" description="Try a different name or SKU." />
          ) : (
            <ul className="divide-y divide-border">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(p)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-ink-elevated"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-content-primary">{p.name}</span>
                      <span className="mono block text-[11px] text-content-muted">{p.sku}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="num text-[12px] text-content-secondary">
                        {formatNumber(p.quantity)} {p.uom}
                      </span>
                      <StockStatusBadge status={p.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
