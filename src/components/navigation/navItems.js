import {
  LayoutDashboard,
  Boxes,
  Truck,
  ClipboardList,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true, action: 'New purchase order', actionTo: '/purchase-orders?new=1' },
  { to: '/inventory', label: 'Inventory', icon: Boxes, badgeKey: 'lowStock', action: 'Add product', actionTo: '/inventory?new=1' },
  { to: '/suppliers', label: 'Suppliers', icon: Truck, action: 'Add supplier', actionTo: '/suppliers?new=1' },
  { to: '/purchase-orders', label: 'Purchase Orders', icon: ClipboardList, badgeKey: 'openPOs', action: 'New purchase order', actionTo: '/purchase-orders?new=1' },
  { to: '/movements', label: 'Stock Movements', icon: ArrowLeftRight, action: 'Adjust stock', actionTo: '/inventory?adjust=1' },
  { to: '/analytics', label: 'Analytics & Reports', icon: ChartNoAxesCombined, action: 'Export report', actionTo: '/analytics?export=1' },
  { to: '/settings', label: 'Settings', icon: Settings, action: null },
]

export function findNavItem(pathname) {
  if (pathname === '/') return NAV_ITEMS[0]
  return [...NAV_ITEMS].sort((a, b) => b.to.length - a.to.length).find((item) => pathname.startsWith(item.to)) || NAV_ITEMS[0]
}
