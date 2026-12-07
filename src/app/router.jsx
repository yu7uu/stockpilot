import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import Overview from '../pages/Overview'
import Inventory from '../pages/Inventory'
import Suppliers from '../pages/Suppliers'
import PurchaseOrders from '../pages/PurchaseOrders'
import StockMovements from '../pages/StockMovements'
import Analytics from '../pages/Analytics'
import Settings from '../pages/Settings'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Overview />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="purchase-orders" element={<PurchaseOrders />} />
        <Route path="movements" element={<StockMovements />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
