import { useState } from 'react'
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe2,
  Save,
  Palette,
  Database,
  Download,
  RotateCcw,
  Trash2,
  HardDrive,
  Check,
  Moon,
  Sun,
  Boxes,
  Users,
  ClipboardList,
  History,
  Info,
  ShieldAlert,
} from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../components/shared/ToastContext'
import { PageHeader } from '../components/shared/PageHeader'
import { SectionCard } from '../components/shared/SectionCard'
import { Field, FormGrid } from '../components/shared/Field'
import { ConfirmDialog } from '../components/shared/Modal'
import { DEMO_NOTICE, DEFAULT_SETTINGS, UOM_OPTIONS } from '../data/seedData'
import { formatNumber } from '../utils/format'
import { cn } from '../utils/cn'

const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'America/New_York', label: 'America/New_York (ET)' },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const THEMES = [
  { value: 'dark', label: 'Dark', description: 'Low-light workspace', icon: Moon },
  { value: 'light', label: 'Light', description: 'Bright, high contrast', icon: Sun },
]

function DataStat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-ink-border bg-ink-elevated/40 px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-content-muted">
        <Icon size={12} /> {label}
      </p>
      <p className="num mt-1 text-[16px] font-bold text-content-primary">{formatNumber(value)}</p>
    </div>
  )
}

export default function Settings() {
  const { db, updateSettings, exportData, resetDemoData, clearLocalData, storageAvailable } = useData()
  const toast = useToast()
  const { settings } = db

  const [profile, setProfile] = useState({
    businessName: settings.businessName,
    businessEmail: settings.businessEmail,
    phone: settings.phone,
    address: settings.address,
    timezone: settings.timezone,
  })
  const [profileErrors, setProfileErrors] = useState({})

  const [prefs, setPrefs] = useState({
    defaultReorderThreshold: settings.defaultReorderThreshold,
    criticalThreshold: settings.criticalThreshold,
    defaultUom: settings.defaultUom,
  })
  const [prefErrors, setPrefErrors] = useState({})

  const [confirm, setConfirm] = useState(null)

  const profileDirty = Object.keys(profile).some((key) => (profile[key] || '') !== (settings[key] || ''))
  const prefsDirty =
    Number(prefs.defaultReorderThreshold) !== Number(settings.defaultReorderThreshold) ||
    Number(prefs.criticalThreshold) !== Number(settings.criticalThreshold) ||
    prefs.defaultUom !== settings.defaultUom

  const setProfileField = (key) => (value) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
    setProfileErrors((prev) => ({ ...prev, [key]: undefined }))
  }
  const setPrefField = (key) => (value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }))
    setPrefErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const saveProfile = (event) => {
    event.preventDefault()
    const next = {}
    if (!profile.businessName.trim()) next.businessName = 'Business name is required.'
    if (!profile.businessEmail.trim()) next.businessEmail = 'Business email is required.'
    else if (!EMAIL_RE.test(profile.businessEmail.trim())) next.businessEmail = 'Enter a valid email address.'
    if (Object.keys(next).length) {
      setProfileErrors(next)
      return
    }
    updateSettings({
      businessName: profile.businessName.trim(),
      businessEmail: profile.businessEmail.trim(),
      phone: profile.phone.trim(),
      address: profile.address.trim(),
      timezone: profile.timezone,
    })
    setProfileErrors({})
  }

  const savePrefs = (event) => {
    event.preventDefault()
    const next = {}
    if (prefs.defaultReorderThreshold === '' || Number(prefs.defaultReorderThreshold) < 0) {
      next.defaultReorderThreshold = 'Reorder threshold must be zero or more.'
    }
    if (prefs.criticalThreshold === '' || Number(prefs.criticalThreshold) < 0) {
      next.criticalThreshold = 'Critical threshold must be zero or more.'
    } else if (Number(prefs.criticalThreshold) > Number(prefs.defaultReorderThreshold)) {
      next.criticalThreshold = 'Critical threshold should not exceed the reorder level.'
    }
    if (Object.keys(next).length) {
      setPrefErrors(next)
      return
    }
    updateSettings({
      defaultReorderThreshold: Number(prefs.defaultReorderThreshold),
      criticalThreshold: Number(prefs.criticalThreshold),
      defaultUom: prefs.defaultUom,
    })
    setPrefErrors({})
  }

  const changeTheme = (theme) => {
    if (theme === settings.theme) return
    updateSettings({ theme }, { silent: true })
  }

  const runConfirmed = () => {
    if (confirm === 'reset') resetDemoData()
    if (confirm === 'clear') clearLocalData()
    setProfile({
      businessName: DEFAULT_SETTINGS.businessName,
      businessEmail: DEFAULT_SETTINGS.businessEmail,
      phone: DEFAULT_SETTINGS.phone,
      address: DEFAULT_SETTINGS.address,
      timezone: DEFAULT_SETTINGS.timezone,
    })
    setPrefs({
      defaultReorderThreshold: DEFAULT_SETTINGS.defaultReorderThreshold,
      criticalThreshold: DEFAULT_SETTINGS.criticalThreshold,
      defaultUom: DEFAULT_SETTINGS.defaultUom,
    })
    setProfileErrors({})
    setPrefErrors({})
    setConfirm(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Manage your business profile, inventory rules, appearance and local data.">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-border px-3 py-1.5 text-[12px] text-content-secondary">
          <span className={cn('h-1.5 w-1.5 rounded-full')} style={{ background: storageAvailable ? 'var(--positive)' : 'var(--warning)' }} />
          {storageAvailable ? 'Saved in browser storage' : 'Session-only storage'}
        </span>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <SectionCard title="Business profile" description="Shown across the dashboard, reports and printed documents.">
            <form onSubmit={saveProfile} className="space-y-4" noValidate>
              <FormGrid>
                <Field label="Business name" htmlFor="businessName" required error={profileErrors.businessName}>
                  <div className="relative">
                    <Building2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <input
                      id="businessName"
                      className="input pl-9"
                      value={profile.businessName}
                      onChange={(e) => setProfileField('businessName')(e.target.value)}
                      placeholder="Your company name"
                    />
                  </div>
                </Field>
                <Field label="Business email" htmlFor="businessEmail" required error={profileErrors.businessEmail}>
                  <div className="relative">
                    <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <input
                      id="businessEmail"
                      type="email"
                      className="input pl-9"
                      value={profile.businessEmail}
                      onChange={(e) => setProfileField('businessEmail')(e.target.value)}
                      placeholder="ops@company.com"
                    />
                  </div>
                </Field>
                <Field label="Phone" htmlFor="phone">
                  <div className="relative">
                    <Phone size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <input
                      id="phone"
                      className="input pl-9"
                      value={profile.phone}
                      onChange={(e) => setProfileField('phone')(e.target.value)}
                      placeholder="+91 00000 00000"
                    />
                  </div>
                </Field>
                <Field label="Timezone" htmlFor="timezone" hint="Used for date formatting in reports.">
                  <div className="relative">
                    <Globe2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <select
                      id="timezone"
                      className="input appearance-none pl-9"
                      value={profile.timezone}
                      onChange={(e) => setProfileField('timezone')(e.target.value)}
                    >
                      {TIMEZONES.map((tz) => (
                        <option key={tz.value} value={tz.value}>{tz.label}</option>
                      ))}
                    </select>
                  </div>
                </Field>
                <Field label="Business address" htmlFor="address" className="sm:col-span-2">
                  <div className="relative">
                    <MapPin size={15} className="pointer-events-none absolute left-3 top-3 text-content-muted" />
                    <textarea
                      id="address"
                      className="input min-h-[78px] resize-y py-2.5 pl-9"
                      value={profile.address}
                      onChange={(e) => setProfileField('address')(e.target.value)}
                      placeholder="Street, city, state, postal code"
                    />
                  </div>
                </Field>
              </FormGrid>
              <div className="flex items-center justify-between gap-3 border-t border-ink-border pt-4">
                <p className="text-[11px] text-content-muted">
                  {profileDirty ? 'You have unsaved profile changes.' : 'Profile is up to date.'}
                </p>
                <button type="submit" className="btn-primary" disabled={!profileDirty}>
                  <Save size={15} /> Save profile
                </button>
              </div>
            </form>
          </SectionCard>

          <SectionCard title="Inventory preferences" description="Default thresholds used when creating products and flagging low stock.">
            <form onSubmit={savePrefs} className="space-y-4" noValidate>
              <FormGrid>
                <Field
                  label="Default reorder level"
                  htmlFor="reorder"
                  error={prefErrors.defaultReorderThreshold}
                  hint="New products inherit this reorder threshold."
                >
                  <input
                    id="reorder"
                    type="number"
                    min="0"
                    step="1"
                    className="input num"
                    value={prefs.defaultReorderThreshold}
                    onChange={(e) => setPrefField('defaultReorderThreshold')(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </Field>
                <Field
                  label="Critical threshold"
                  htmlFor="critical"
                  error={prefErrors.criticalThreshold}
                  hint="At or below this quantity, products are marked critical."
                >
                  <input
                    id="critical"
                    type="number"
                    min="0"
                    step="1"
                    className="input num"
                    value={prefs.criticalThreshold}
                    onChange={(e) => setPrefField('criticalThreshold')(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </Field>
                <Field label="Default unit of measure" htmlFor="uom" hint="Applies to newly created products.">
                  <select id="uom" className="input" value={prefs.defaultUom} onChange={(e) => setPrefField('defaultUom')(e.target.value)}>
                    {UOM_OPTIONS.map((uom) => (
                      <option key={uom} value={uom}>{uom}</option>
                    ))}
                  </select>
                </Field>
              </FormGrid>
              <div className="flex items-center justify-between gap-3 border-t border-ink-border pt-4">
                <p className="text-[11px] text-content-muted">
                  {prefsDirty ? 'Unsaved preference changes.' : 'Preferences are up to date.'}
                </p>
                <button type="submit" className="btn-primary" disabled={!prefsDirty}>
                  <Save size={15} /> Save preferences
                </button>
              </div>
            </form>
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Appearance" description="Choose how StockPilot looks on this device.">
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((theme) => {
                const active = (settings.theme || 'dark') === theme.value
                const Icon = theme.icon
                return (
                  <button
                    key={theme.value}
                    type="button"
                    onClick={() => changeTheme(theme.value)}
                    aria-pressed={active}
                    className={cn(
                      'relative rounded-xl border p-3 text-left transition-colors',
                      active ? 'border-lime/70 bg-ink-elevated' : 'border-ink-border hover:border-ink-border-strong'
                    )}
                  >
                    {active && <Check size={14} className="absolute right-2.5 top-2.5 text-lime" />}
                    <div
                      className="mb-2 h-10 w-full overflow-hidden rounded-md border border-ink-border"
                      style={{ background: theme.value === 'dark' ? '#0b0d12' : '#f4f6f8' }}
                    >
                      <div className="flex h-full items-center gap-1 px-1.5">
                        <div className="h-full w-3 rounded-sm" style={{ background: theme.value === 'dark' ? '#10131a' : '#ffffff' }} />
                        <div className="flex-1 space-y-1">
                          <div className="h-1.5 w-8 rounded-full" style={{ background: theme.value === 'dark' ? '#272d39' : '#e2e7ed' }} />
                          <div className="h-4 rounded-sm" style={{ background: theme.value === 'dark' ? '#151923' : '#ffffff' }} />
                        </div>
                      </div>
                    </div>
                    <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-content-primary">
                      <Icon size={13} /> {theme.label}
                    </p>
                    <p className="text-[11px] text-content-muted">{theme.description}</p>
                  </button>
                )
              })}
            </div>
          </SectionCard>

          <SectionCard title="Data & storage" description="Everything is stored locally in your browser.">
            <div className="grid grid-cols-2 gap-2">
              <DataStat icon={Boxes} label="Products" value={db.products.length} />
              <DataStat icon={Users} label="Suppliers" value={db.suppliers.length} />
              <DataStat icon={ClipboardList} label="Orders" value={db.purchaseOrders.length} />
              <DataStat icon={History} label="Movements" value={db.movements.length} />
            </div>

            <div className="mt-4 space-y-2">
              <button type="button" className="btn-secondary w-full justify-start" onClick={exportData}>
                <Download size={15} /> Export data as JSON
              </button>
              <button type="button" className="btn-secondary w-full justify-start" onClick={() => setConfirm('reset')}>
                <RotateCcw size={15} /> Restore demo data
              </button>
              <button
                type="button"
                className="btn w-full justify-start border border-ink-border text-critical hover:bg-ink-elevated"
                onClick={() => setConfirm('clear')}
              >
                <Trash2 size={15} /> Clear local changes
              </button>
            </div>

            <div
              className="mt-4 flex items-start gap-2 rounded-lg px-3 py-2.5 text-[11.5px] leading-relaxed"
              style={{
                background: storageAvailable ? 'var(--positive-soft)' : 'var(--warning-soft)',
                color: storageAvailable ? 'var(--positive)' : 'var(--warning)',
              }}
            >
              <HardDrive size={14} className="mt-0.5 shrink-0" />
              <span>
                {storageAvailable
                  ? 'Browser storage is active. Changes persist across reloads on this device only.'
                  : 'Browser storage is unavailable. Changes last for this session only.'}
              </span>
            </div>
          </SectionCard>

          <SectionCard title="About StockPilot" description="A demonstration product concept.">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert size={15} className="mt-0.5 shrink-0 text-warning" />
                <p className="text-[12px] leading-relaxed text-content-secondary">{DEMO_NOTICE}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <Info size={15} className="mt-0.5 shrink-0 text-content-muted" />
                <p className="text-[12px] leading-relaxed text-content-secondary">
                  No backend, accounts or third-party services are connected. Data never leaves your browser.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-ink-border pt-3 text-[11px] text-content-muted">
                <span>Version 1.0 · Demo build</span>
                <span className="inline-flex items-center gap-1"><Palette size={12} /> Yuzuu Studio concept</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={confirm === 'reset'}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirmed}
        title="Restore demo data?"
        message="This replaces all products, suppliers, purchase orders, movements and settings with the original fictional demo dataset. Your current changes will be lost."
        confirmLabel="Restore demo data"
      />
      <ConfirmDialog
        open={confirm === 'clear'}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirmed}
        title="Clear local changes?"
        message="This removes the locally stored database and reloads a fresh copy of the demo dataset. This cannot be undone."
        confirmLabel="Clear and reload"
      />
    </div>
  )
}
