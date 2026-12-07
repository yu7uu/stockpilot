import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Search, Boxes, Truck, ClipboardList, CornerDownLeft, ArrowUp, ArrowDown, LayoutDashboard, Settings, ChartNoAxesCombined, ArrowLeftRight } from 'lucide-react'
import { useData } from '../../store/DataContext'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'

const QUICK_LINKS = [
  { title: 'Overview', to: '/', icon: LayoutDashboard },
  { title: 'Inventory', to: '/inventory', icon: Boxes },
  { title: 'Suppliers', to: '/suppliers', icon: Truck },
  { title: 'Purchase Orders', to: '/purchase-orders', icon: ClipboardList },
  { title: 'Stock Movements', to: '/movements', icon: ArrowLeftRight },
  { title: 'Analytics & Reports', to: '/analytics', icon: ChartNoAxesCombined },
  { title: 'Settings', to: '/settings', icon: Settings },
]

export function GlobalSearch() {
  const { db } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus(), 20)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.body.style.overflow = overflow
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [term])

  const results = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return []
    const supplierName = (id) => db.suppliers.find((s) => s.id === id)?.name || ''
    const products = db.products
      .filter((p) => {
        const hay = `${p.name} ${p.sku} ${p.category} ${supplierName(p.supplierId)}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 5)
      .map((p) => ({
        group: 'Products',
        id: p.id,
        title: p.name,
        subtitle: `${p.sku} · ${p.category} · ${p.quantity} ${p.uom}`,
        meta: formatCurrency(p.quantity * p.unitCost),
        to: `/inventory?product=${p.id}`,
        icon: Boxes,
      }))
    const suppliers = db.suppliers
      .filter((s) => `${s.name} ${s.contactPerson} ${s.city} ${s.category}`.toLowerCase().includes(q))
      .slice(0, 5)
      .map((s) => ({
        group: 'Suppliers',
        id: s.id,
        title: s.name,
        subtitle: `${s.contactPerson} · ${s.city} · ${s.category}`,
        meta: s.status === 'active' ? 'Active' : 'Inactive',
        to: `/suppliers?supplier=${s.id}`,
        icon: Truck,
      }))
    const orders = db.purchaseOrders
      .filter((po) => {
        const hay = `${po.poNumber} ${supplierName(po.supplierId)} ${po.status}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 5)
      .map((po) => ({
        group: 'Purchase Orders',
        id: po.id,
        title: po.poNumber,
        subtitle: `${supplierName(po.supplierId)} · ${po.items.length} items`,
        meta: formatCurrency(po.items.reduce((s, i) => s + i.quantity * i.unitCost, 0)),
        to: `/purchase-orders?po=${po.id}`,
        icon: ClipboardList,
      }))
    return [...products, ...suppliers, ...orders]
  }, [term, db])

  const grouped = useMemo(() => {
    const map = new Map()
    results.forEach((r, index) => {
      if (!map.has(r.group)) map.set(r.group, [])
      map.get(r.group).push({ ...r, index })
    })
    return [...map.entries()]
  }, [results])

  const go = (to) => {
    setOpen(false)
    setTerm('')
    navigate(to)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter') {
      if (results[active]) go(results[active].to)
    }
  }

  useEffect(() => {
    if (!open) return
    const el = listRef.current?.querySelector('[data-active="true"]')
    el?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden md:flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-ink-border bg-ink-elevated px-3 text-[13px] text-content-muted transition-colors hover:text-content-secondary"
        aria-label="Open global search"
      >
        <Search size={15} />
        <span className="flex-1 text-left">Search anything…</span>
        <kbd className="rounded border border-ink-border bg-ink-card px-1.5 py-0.5 text-[10px] font-semibold text-content-muted">
          ⌘K
        </kbd>
      </button>
      <button type="button" onClick={() => setOpen(true)} className="icon-btn md:hidden" aria-label="Search">
        <Search size={18} />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[95] flex items-start justify-center p-3 pt-[8vh] sm:pt-[12vh]">
            <button
              type="button"
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px] cursor-default animate-fade-in"
              aria-label="Close search"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Global search"
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-ink-border bg-ink-card shadow-pop animate-scale-in"
            >
              <div className="flex items-center gap-2.5 border-b border-ink-border px-4">
                <Search size={18} className="text-content-muted" />
                <input
                  ref={inputRef}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Search products, suppliers, purchase orders…"
                  className="h-14 flex-1 bg-transparent text-[15px] text-content-primary outline-none placeholder:text-content-muted"
                  aria-label="Search query"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="search-results"
                  aria-activedescendant={results[active] ? `search-opt-${active}` : undefined}
                />
                <kbd className="hidden sm:block rounded border border-ink-border bg-ink-elevated px-1.5 py-0.5 text-[10px] font-semibold text-content-muted">
                  ESC
                </kbd>
              </div>

              <div ref={listRef} id="search-results" className="max-h-[55vh] overflow-y-auto scrollbar-thin p-2">
                {term.trim() === '' ? (
                  <div className="p-1">
                    <p className="px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-content-muted">
                      Jump to
                    </p>
                    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                      {QUICK_LINKS.map((link) => {
                        const Icon = link.icon
                        return (
                          <button
                            key={link.to}
                            type="button"
                            onClick={() => go(link.to)}
                            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-content-secondary transition-colors hover:bg-ink-elevated hover:text-content-primary"
                          >
                            <Icon size={16} className="text-content-muted" />
                            {link.title}
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-ink-border bg-ink-elevated/50 px-3 py-2.5 text-[12px] text-content-muted">
                      <Search size={13} />
                      Search by product name, SKU, supplier or PO number.
                    </div>
                  </div>
                ) : results.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                    <Search size={22} className="mb-3 text-content-muted" />
                    <p className="text-sm font-semibold text-content-primary">No matches for “{term}”</p>
                    <p className="mt-1 text-[13px] text-content-secondary">
                      Try a product name, SKU, supplier or PO number.
                    </p>
                  </div>
                ) : (
                  grouped.map(([group, items]) => (
                    <div key={group} className="mb-1">
                      <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-content-muted">
                        {group}
                      </p>
                      {items.map((item) => {
                        const Icon = item.icon
                        const isActive = item.index === active
                        return (
                          <button
                            key={item.id}
                            id={`search-opt-${item.index}`}
                            data-active={isActive}
                            type="button"
                            onMouseEnter={() => setActive(item.index)}
                            onClick={() => go(item.to)}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors',
                              isActive ? 'bg-ink-elevated' : 'hover:bg-ink-elevated'
                            )}
                            role="option"
                            aria-selected={isActive}
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink-border bg-ink-card text-content-muted">
                              <Icon size={15} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13.5px] font-medium text-content-primary">
                                {item.title}
                              </span>
                              <span className="block truncate text-[11.5px] text-content-muted">{item.subtitle}</span>
                            </span>
                            <span className="num shrink-0 text-[12px] text-content-secondary">{item.meta}</span>
                          </button>
                        )
                      })}
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-ink-border px-4 py-2.5 text-[11px] text-content-muted">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <ArrowUp size={11} /> <ArrowDown size={11} /> navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <CornerDownLeft size={11} /> open
                  </span>
                </div>
                <span className="hidden sm:block">StockPilot search</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
