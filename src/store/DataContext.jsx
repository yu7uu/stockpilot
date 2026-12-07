import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  loadDatabase,
  saveDatabase,
  resetDatabase,
  clearDatabase,
  exportDatabase,
  isStorageAvailable,
} from '../services/storageService'
import * as ops from '../services/operations'
import { downloadJson } from '../utils/csv'
import { useToast } from '../components/shared/ToastContext'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [db, setDb] = useState(() => loadDatabase())
  const dbRef = useRef(db)
  const toast = useToast()

  useEffect(() => {
    dbRef.current = db
  }, [db])

  const commit = useCallback((next, message) => {
    dbRef.current = next
    setDb(next)
    const persisted = saveDatabase(next)
    if (message) toast.success(message)
    if (!persisted) toast.error('Changes are saved for this session only — browser storage is full or unavailable.')
  }, [toast])

  const run = useCallback(
    (operation, successMessage, { silentError = false } = {}) => {
      try {
        const result = operation(dbRef.current)
        commit(result.db, successMessage)
        return { ok: true, ...result }
      } catch (error) {
        if (!silentError) toast.error(error.message || 'Something went wrong.')
        return { ok: false, error, fieldErrors: error.fieldErrors }
      }
    },
    [commit, toast]
  )

  const actions = useMemo(
    () => ({
      addProduct: (input) =>
        run((current) => ops.addProduct(current, input), 'Product created successfully.'),
      updateProduct: (id, input) =>
        run((current) => ops.updateProduct(current, id, input), 'Product updated.'),
      deleteProduct: (id) => run((current) => ops.deleteProduct(current, id), 'Product deleted.'),
      adjustStock: (id, payload) =>
        run((current) => ops.adjustStock(current, id, payload), 'Stock adjusted and movement recorded.'),

      addSupplier: (input) =>
        run((current) => ops.addSupplier(current, input), 'Supplier added successfully.'),
      updateSupplier: (id, input) =>
        run((current) => ops.updateSupplier(current, id, input), 'Supplier updated.'),
      deleteSupplier: (id) => run((current) => ops.deleteSupplier(current, id), 'Supplier deleted.'),

      createPurchaseOrder: (input) =>
        run((current) => ops.createPurchaseOrder(current, input), 'Purchase order created.'),
      approvePurchaseOrder: (id) =>
        run((current) => ops.approvePurchaseOrder(current, id), 'Purchase order approved.'),
      markInTransit: (id) =>
        run((current) => ops.markPurchaseOrderInTransit(current, id), 'Purchase order marked in transit.'),
      receivePurchaseOrder: (id, receipts) =>
        run((current) => ops.receivePurchaseOrder(current, id, receipts), 'Stock received successfully.'),
      cancelPurchaseOrder: (id) =>
        run((current) => ops.cancelPurchaseOrder(current, id), 'Purchase order cancelled.'),

      updateSettings: (patch, options = {}) =>
        run((current) => ops.updateSettings(current, patch), options.silent ? null : 'Settings saved.'),
      markNotificationRead: (id) => run((current) => ops.markNotificationRead(current, id), null),
      markAllNotificationsRead: () =>
        run((current) => ops.markAllNotificationsRead(current), 'All notifications marked as read.'),
      clearNotifications: () =>
        run((current) => ops.clearNotifications(current), 'Notifications cleared.'),
      dismissNotification: (id) => run((current) => ops.dismissNotification(current, id), null),

      resetDemoData: () => {
        const seeded = resetDatabase()
        dbRef.current = seeded
        setDb(seeded)
        toast.success('Demo data restored to its original state.')
        return { ok: true }
      },
      clearLocalData: () => {
        clearDatabase()
        const seeded = loadDatabase()
        dbRef.current = seeded
        setDb(seeded)
        toast.success('Local data cleared. The demo dataset has been reloaded.')
        return { ok: true }
      },
      exportData: () => {
        downloadJson(`stockpilot-export-${new Date().toISOString().slice(0, 10)}.json`, exportDatabase())
        toast.success('Application data exported as JSON.')
      },
    }),
    [run, toast]
  )

  const value = useMemo(
    () => ({
      db,
      ...actions,
      storageAvailable: isStorageAvailable(),
      unreadCount: db.notifications.filter((n) => !n.read).length,
    }),
    [db, actions]
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}

export function useSettings() {
  return useData().db.settings
}
