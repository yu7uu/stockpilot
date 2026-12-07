import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { findNavItem } from '../navigation/navItems'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('stockpilot.sidebar') === 'collapsed'
    } catch {
      return false
    }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    try {
      localStorage.setItem('stockpilot.sidebar', collapsed ? 'collapsed' : 'expanded')
    } catch {
      // Sidebar preference is non-critical if storage is unavailable.
    }
  }, [collapsed])

  useEffect(() => {
    const item = findNavItem(location.pathname)
    document.title = item.to === '/' ? 'StockPilot | Inventory Intelligence' : `${item.label} · StockPilot`
  }, [location.pathname])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen bg-ink">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-7">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-ink-border px-4 py-5 sm:px-6">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 text-[11px] text-content-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              StockPilot — Inventory. Under control. A fictional product concept by{' '}
              <span className="text-content-secondary">Yuzuu Studio</span>.
            </p>
            <p>Demonstration data only · Stored locally in your browser</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
