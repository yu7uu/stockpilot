import { NavLink, useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { NAV_ITEMS } from '../navigation/navItems'
import { Logo } from '../shared/Logo'
import { Avatar } from '../shared/Avatar'
import { useData } from '../../store/DataContext'
import { getLowStockProducts } from '../../services/inventoryService'
import { cn } from '../../utils/cn'

function useBadges() {
  const { db } = useData()
  const lowStock = getLowStockProducts(db.products, db.suppliers, db.settings).length
  const openPOs = db.purchaseOrders.filter((po) =>
    ['draft', 'pending', 'approved', 'in-transit', 'partially-received'].includes(po.status)
  ).length
  return { lowStock, openPOs }
}

function NavList({ collapsed, onNavigate }) {
  const badges = useBadges()
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Primary">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const badge = item.badgeKey ? badges[item.badgeKey] : 0
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className="nav-item"
            title={collapsed ? item.label : undefined}
          >
            {({ isActive }) => (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center',
                    isActive ? 'text-lime' : 'text-content-muted'
                  )}
                >
                  <Icon size={18} strokeWidth={1.9} />
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && badge > 0 && (
                  <span
                    className={cn(
                      'ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold num',
                      item.badgeKey === 'lowStock' ? 'text-critical' : 'text-warning'
                    )}
                    style={{
                      background:
                        item.badgeKey === 'lowStock' ? 'var(--critical-soft)' : 'var(--warning-soft)',
                    }}
                  >
                    {badge}
                  </span>
                )}
                {collapsed && badge > 0 && (
                  <span
                    className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full"
                    style={{ background: item.badgeKey === 'lowStock' ? 'var(--critical)' : 'var(--warning)' }}
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

function SidebarBody({ collapsed, onNavigate }) {
  const { db } = useData()
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 items-center border-b border-ink-border', collapsed ? 'justify-center px-3' : 'px-5')}>
        <Logo collapsed={collapsed} />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4">
        {!collapsed && <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-content-muted">Workspace</p>}
        <NavList collapsed={collapsed} onNavigate={onNavigate} />
      </div>

      <div className="border-t border-ink-border p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-ink-border bg-ink-elevated/60 p-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-content-secondary">
              <Sparkles size={13} className="text-lime" />
              Demo workspace
            </div>
            <p className="mt-1 text-[11px] leading-snug text-content-muted">
              Sample data for demonstration. Restore anytime in Settings.
            </p>
          </div>
        )}
        <div className={cn('flex items-center gap-2.5 rounded-lg p-1.5', collapsed && 'justify-center')}>
          <Avatar name={db.settings.businessName} size={34} square />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-content-primary">{db.settings.businessName}</p>
              <p className="truncate text-[11px] text-content-muted">Inventory Manager</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }) {
  const location = useLocation()
  return (
    <>
      <aside
        className={cn(
          'hidden lg:flex sticky top-0 h-screen shrink-0 flex-col bg-ink-sidebar border-r border-ink-border transition-[width] duration-200',
          collapsed ? 'w-[76px]' : 'w-[264px]'
        )}
        aria-label="Sidebar"
      >
        <SidebarBody collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="absolute -right-3 top-[68px] z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-ink-border bg-ink-card text-content-muted shadow-sm hover:text-content-primary lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in cursor-default"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            tabIndex={-1}
          />
          <div className="absolute inset-y-0 left-0 w-[282px] max-w-[85vw] bg-ink-sidebar border-r border-ink-border shadow-pop animate-slide-in-left">
            <button
              type="button"
              className="absolute right-3 top-4 icon-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
            <SidebarBody collapsed={false} onNavigate={onCloseMobile} key={location.pathname} />
          </div>
        </div>
      )}
    </>
  )
}
