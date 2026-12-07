import { buildSeedData } from '../data/seedData'

export const STORAGE_KEY = 'stockpilot.db'
export const DATA_VERSION = 3

let memoryFallback = null
let storageAvailable = true

function getStorage() {
  if (!storageAvailable) return null
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      storageAvailable = false
      return null
    }
    const probe = '__stockpilot_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    storageAvailable = false
    return null
  }
}

export function isStorageAvailable() {
  return getStorage() !== null
}

function isValidDatabase(db) {
  return (
    db &&
    typeof db === 'object' &&
    Array.isArray(db.products) &&
    Array.isArray(db.suppliers) &&
    Array.isArray(db.purchaseOrders) &&
    Array.isArray(db.movements) &&
    Array.isArray(db.notifications) &&
    db.settings &&
    typeof db.settings === 'object'
  )
}

export function loadDatabase() {
  const storage = getStorage()
  if (!storage) {
    if (!memoryFallback) memoryFallback = buildSeedData()
    return memoryFallback
  }
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) {
      const seeded = buildSeedData()
      saveDatabase(seeded)
      return seeded
    }
    const parsed = JSON.parse(raw)
    if (!isValidDatabase(parsed)) {
      const seeded = buildSeedData()
      saveDatabase(seeded)
      return seeded
    }
    if (parsed.meta?.version !== DATA_VERSION) {
      const seeded = buildSeedData()
      saveDatabase(seeded)
      return seeded
    }
    return parsed
  } catch {
    const seeded = buildSeedData()
    saveDatabase(seeded)
    return seeded
  }
}

export function saveDatabase(db) {
  const payload = { ...db, meta: { ...db.meta, version: DATA_VERSION, savedAt: new Date().toISOString() } }
  const storage = getStorage()
  if (!storage) {
    memoryFallback = payload
    return true
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    // Most likely quota exceeded — keep working in memory for this session.
    memoryFallback = payload
    return false
  }
}

export function resetDatabase() {
  const seeded = buildSeedData()
  saveDatabase(seeded)
  return loadDatabase()
}

export function clearDatabase() {
  const storage = getStorage()
  memoryFallback = null
  if (!storage) return
  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function exportDatabase() {
  return loadDatabase()
}
