import { Link, useLocation } from 'react-router-dom'
import { Menu, Plus, ChevronRight } from 'lucide-react'
import { findNavItem } from '../navigation/navItems'
import { GlobalSearch } from '../navigation/GlobalSearch'
import { NotificationsMenu } from '../navigation/NotificationsMenu'
import { ProfileMenu } from '../navigation/ProfileMenu'

export function Topbar({ onOpenMobileNav }) {
  const location = useLocation()
  const current = findNavItem(location.pathname)

  return (
    <header className="sticky top-0 z-30 border-b border-ink-border bg-ink/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          className="icon-btn lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[13px] sm:flex">
          <span className="text-content-muted">Workspace</span>
          <ChevronRight size={13} className="text-content-muted" aria-hidden="true" />
          <span className="truncate font-medium text-content-primary">{current.label}</span>
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
          <div className="flex flex-1 justify-end md:justify-center">
            <GlobalSearch />
          </div>

          {current.action && (
            <Link to={current.actionTo} className="btn-primary btn-sm hidden sm:inline-flex">
              <Plus size={15} />
              <span className="hidden sm:inline">{current.action}</span>
            </Link>
          )}

          <div className="flex items-center gap-0.5 relative">
            <NotificationsMenu />
            <ProfileMenu />
          </div>
        </div>
      </div>
    </header>
  )
}
