import { Chip } from './Chip'
import { getStockStatusMeta, PO_STATUS, MOVEMENT_TYPES, SUPPLIER_STATUS } from '../../utils/status'

export function StockStatusBadge({ status, showDot = true }) {
  const meta = getStockStatusMeta(status)
  return (
    <Chip tone={meta.tone} dot={showDot}>
      {meta.label}
    </Chip>
  )
}

export function PurchaseOrderStatusBadge({ status }) {
  const meta = PO_STATUS[status] || PO_STATUS.draft
  return <Chip tone={meta.tone} dot>{meta.label}</Chip>
}

export function MovementTypeBadge({ type }) {
  const meta = MOVEMENT_TYPES[type] || MOVEMENT_TYPES.adjustment
  return <Chip tone={meta.tone} dot>{meta.label}</Chip>
}

export function SupplierStatusBadge({ status }) {
  const meta = SUPPLIER_STATUS[status] || SUPPLIER_STATUS.inactive
  return <Chip tone={meta.tone} dot>{meta.label}</Chip>
}
