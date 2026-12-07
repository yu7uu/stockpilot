// ---------------------------------------------------------------------------
// StockPilot — demonstration seed data
// All names, companies, contacts and figures are fictional and generated for
// portfolio demonstration purposes only. No real customer or supplier data.
// ---------------------------------------------------------------------------

import { addDays, subDays, subHours, setHours } from 'date-fns'

export const DEMO_NOTICE =
  'Demonstration data — StockPilot is a fictional product concept by Yuzuu Studio. All suppliers, products and transactions are fictional.'

const now = () => new Date()

function iso(date) {
  return date.toISOString()
}

function daysAgo(n, hour = 10) {
  return iso(setHours(subDays(now(), n), hour))
}

export const DEFAULT_SETTINGS = {
  businessName: 'Northstar Supply Co.',
  businessEmail: 'ops@northstarsupply.in',
  phone: '+91 98200 41122',
  address: 'Unit 14, Apex Industrial Estate, Andheri East, Mumbai, Maharashtra 400069',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  defaultReorderThreshold: 20,
  criticalThreshold: 5,
  defaultUom: 'pcs',
  theme: 'dark',
}

const SUPPLIERS = [
  {
    id: 'sup_001',
    name: 'NovaTech Distributors',
    contactPerson: 'Rohan Mehta',
    email: 'accounts@novatechdist.in',
    phone: '+91 98201 44320',
    address: '22, Lamington Road, Grant Road',
    city: 'Mumbai',
    country: 'India',
    category: 'Electronics',
    status: 'active',
    notes: 'Primary electronics distributor. Net 30 terms, weekly Thursday dispatch.',
    createdAt: daysAgo(240),
  },
  {
    id: 'sup_002',
    name: 'Meridian Office Co.',
    contactPerson: 'Ananya Iyer',
    email: 'orders@meridianoffice.in',
    phone: '+91 99870 22118',
    address: '5th Floor, Trade Centre, Baner Road',
    city: 'Pune',
    country: 'India',
    category: 'Office Supplies',
    status: 'active',
    notes: 'Bulk stationery partner. Free delivery above ₹15,000.',
    createdAt: daysAgo(210),
  },
  {
    id: 'sup_003',
    name: 'Crescent Homeware',
    contactPerson: 'Kabir Sharma',
    email: 'hello@crescenthomeware.in',
    phone: '+91 94140 88301',
    address: 'B-17, Sitapura Industrial Area',
    city: 'Jaipur',
    country: 'India',
    category: 'Home & Living',
    status: 'active',
    notes: 'Home and lifestyle goods. Lead time 7–10 days.',
    createdAt: daysAgo(180),
  },
  {
    id: 'sup_004',
    name: 'Apex Components Pvt Ltd',
    contactPerson: 'Meera Nair',
    email: 'supply@apexcomponents.in',
    phone: '+91 80456 77120',
    address: 'Plot 9, Peenya Industrial Estate',
    city: 'Bengaluru',
    country: 'India',
    category: 'Components',
    status: 'active',
    notes: 'Electronic components and connectors. MOQ 100 units on most lines.',
    createdAt: daysAgo(165),
  },
  {
    id: 'sup_005',
    name: 'Northline Packaging',
    contactPerson: 'Aditya Desai',
    email: 'sales@northlinepack.in',
    phone: '+91 79265 44018',
    address: '204, GIDC Phase II, Vatva',
    city: 'Ahmedabad',
    country: 'India',
    category: 'Packaging',
    status: 'active',
    notes: 'Corrugated boxes, tape and protective packaging. Sustainable options available.',
    createdAt: daysAgo(150),
  },
  {
    id: 'sup_006',
    name: 'Lumen Accessories',
    contactPerson: 'Sneha Kapadia',
    email: 'orders@lumenaccessories.in',
    phone: '+91 97250 66930',
    address: '12, Ring Road, Athwa',
    city: 'Surat',
    country: 'India',
    category: 'Accessories',
    status: 'active',
    notes: 'Device accessories and travel gear. Good margin on private label.',
    createdAt: daysAgo(120),
  },
  {
    id: 'sup_007',
    name: 'Orbit Electronics Hub',
    contactPerson: 'Vikram Chauhan',
    email: 'b2b@orbitelectronics.in',
    phone: '+91 98110 32775',
    address: 'Shop 40, Nehru Place Market',
    city: 'New Delhi',
    country: 'India',
    category: 'Electronics',
    status: 'active',
    notes: 'Secondary electronics source for overflow and fast-moving SKUs.',
    createdAt: daysAgo(95),
  },
  {
    id: 'sup_008',
    name: 'Greenfield Trading',
    contactPerson: 'Priya Menon',
    email: 'procurement@greenfieldtrading.in',
    phone: '+91 44620 91104',
    address: '18, Anna Salai, Guindy',
    city: 'Chennai',
    country: 'India',
    category: 'Mixed',
    status: 'inactive',
    notes: 'Dormant account pending updated GST documentation. Do not raise new orders.',
    createdAt: daysAgo(70),
  },
]

// p = [id, name, sku, category, supplierId, unitCost, sellingPrice, quantity,
//      reorderLevel, reorderQty, uom, criticalThreshold, description, createdDaysAgo]
const PRODUCTS_RAW = [
  ['prd_001', 'Wireless Mouse', 'ELC-WM-101', 'Electronics', 'sup_001', 650, 1199, 142, 40, 60, 'pcs', 10, '2.4 GHz wireless mouse with silent click and 12-month battery life.', 220],
  ['prd_002', 'Mechanical Keyboard', 'ELC-MK-204', 'Electronics', 'sup_001', 2400, 4299, 18, 25, 30, 'pcs', 6, 'Tenkeyless mechanical keyboard with hot-swappable brown switches.', 200],
  ['prd_003', 'USB-C Hub 7-in-1', 'ELC-UC-318', 'Electronics', 'sup_007', 1450, 2699, 4, 20, 25, 'pcs', 5, 'Aluminium 7-in-1 USB-C hub with HDMI, SD and 100W pass-through.', 150],
  ['prd_004', 'HDMI Cable 2m', 'ELC-HD-112', 'Electronics', 'sup_001', 180, 399, 0, 50, 100, 'pcs', 12, 'Braided 4K@60Hz HDMI 2.0 cable, 2 metre length.', 190],
  ['prd_005', 'Ethernet Switch 8-Port', 'CMP-ES-802', 'Components', 'sup_004', 1850, 3299, 34, 12, 20, 'pcs', 4, 'Unmanaged gigabit 8-port desktop network switch.', 175],
  ['prd_006', 'Thermal Paper Roll', 'OFF-TP-501', 'Office Supplies', 'sup_002', 45, 99, 320, 100, 250, 'rolls', 30, '80mm x 50m thermal receipt rolls, BPA-free, pack of 1.', 210],
  ['prd_007', 'Corrugated Packaging Box', 'PKG-BX-505', 'Packaging', 'sup_005', 28, 59, 45, 60, 200, 'pcs', 15, 'Medium 5-ply corrugated shipping box, 30x20x15 cm.', 130],
  ['prd_008', 'Shipping Label Roll', 'PKG-SL-330', 'Packaging', 'sup_005', 120, 249, 12, 30, 50, 'rolls', 8, '4x6 inch direct thermal shipping labels, 500 per roll.', 128],
  ['prd_009', 'Office Notebook A5', 'OFF-NB-220', 'Office Supplies', 'sup_002', 60, 149, 210, 50, 150, 'pcs', 20, 'Ruled hardcover A5 notebook, 240 pages, 80 GSM.', 240],
  ['prd_010', 'Desk Organizer', 'OFF-DO-340', 'Office Supplies', 'sup_002', 320, 699, 3, 15, 30, 'pcs', 5, 'Bamboo desktop organizer with 5 compartments.', 160],
  ['prd_011', 'Power Adapter 65W', 'ELC-PA-660', 'Electronics', 'sup_001', 950, 1899, 0, 30, 40, 'pcs', 8, '65W USB-C GaN fast charger with foldable pins.', 140],
  ['prd_012', 'LED Desk Lamp', 'HOM-DL-411', 'Home & Living', 'sup_003', 780, 1599, 27, 15, 25, 'pcs', 5, 'Dimmable LED desk lamp with 3 colour temperatures and USB port.', 110],
  ['prd_013', 'Stainless Steel Bottle', 'HOM-SB-720', 'Home & Living', 'sup_003', 240, 549, 88, 30, 60, 'pcs', 10, '1 litre insulated steel bottle, keeps cool 24 hours.', 100],
  ['prd_014', 'Ceramic Mug Set', 'HOM-CM-180', 'Home & Living', 'sup_003', 410, 899, 9, 20, 30, 'sets', 5, 'Set of 4 stoneware mugs, matte finish, dishwasher safe.', 90],
  ['prd_015', 'Laptop Sleeve 14"', 'ACC-LS-140', 'Accessories', 'sup_006', 380, 899, 64, 25, 40, 'pcs', 8, 'Water-resistant neoprene sleeve with accessory pocket.', 85],
  ['prd_016', 'Braided USB-C Cable', 'ACC-UC-210', 'Accessories', 'sup_006', 140, 349, 5, 40, 120, 'pcs', 10, '1.5m braided USB-C to USB-C 100W charging cable.', 80],
  ['prd_017', 'Wireless Charging Pad', 'ACC-WC-315', 'Accessories', 'sup_006', 620, 1399, 19, 20, 30, 'pcs', 5, '15W Qi wireless charging pad with anti-slip base.', 75],
  ['prd_018', 'Cable Management Clips', 'CMP-CM-105', 'Components', 'sup_004', 35, 99, 480, 100, 300, 'packs', 30, 'Pack of 10 adhesive cable clips, black.', 145],
  ['prd_019', '3.5mm Audio Jack', 'CMP-AJ-035', 'Components', 'sup_004', 22, 49, 0, 150, 400, 'pcs', 40, 'Panel-mount 3.5mm stereo audio jack connector.', 125],
  ['prd_020', 'Micro USB Connector', 'CMP-MU-050', 'Components', 'sup_004', 18, 45, 40, 120, 400, 'pcs', 30, 'Surface-mount micro USB type-B receptacle, 5 pin.', 118],
  ['prd_021', 'Bubble Wrap Roll', 'PKG-BW-060', 'Packaging', 'sup_005', 340, 649, 22, 25, 40, 'rolls', 6, '1m x 50m air bubble protective wrap roll.', 115],
  ['prd_022', 'Packing Tape', 'PKG-PT-048', 'Packaging', 'sup_005', 30, 69, 175, 60, 200, 'rolls', 20, '48mm x 65m clear BOPP packing tape.', 112],
  ['prd_023', 'Bluetooth Speaker', 'ELC-BS-550', 'Electronics', 'sup_007', 1100, 2199, 41, 15, 25, 'pcs', 5, 'Portable 10W speaker with 12-hour playback and IPX5 rating.', 105],
  ['prd_024', 'Ergonomic Footrest', 'HOM-FR-260', 'Home & Living', 'sup_003', 520, 1199, 14, 20, 25, 'pcs', 5, 'Adjustable under-desk footrest with textured surface.', 70],
  ['prd_025', 'Whiteboard Marker Set', 'OFF-WM-410', 'Office Supplies', 'sup_002', 90, 249, 96, 30, 80, 'sets', 10, 'Set of 4 assorted colour dry-erase markers.', 200],
  ['prd_026', 'Surge Protector 6-Socket', 'ELC-SP-620', 'Electronics', 'sup_007', 540, 1099, 0, 25, 40, 'pcs', 6, '6-socket surge protector with 2 USB ports and 2m cord.', 60],
  ['prd_027', 'Document Folder', 'OFF-DF-190', 'Office Supplies', 'sup_002', 25, 79, 340, 80, 200, 'pcs', 25, 'A4 polypropylene document folder with clear front pocket.', 195],
  ['prd_028', 'Paper Shredder', 'OFF-PS-900', 'Office Supplies', 'sup_008', 3200, 5999, 11, 6, 10, 'pcs', 3, 'Cross-cut paper shredder, 12-sheet capacity, 20L bin.', 55],
  ['prd_029', 'Standing Desk Mat', 'HOM-DM-480', 'Home & Living', 'sup_008', 690, 1499, 4, 12, 20, 'pcs', 4, 'Anti-fatigue standing desk mat, 90x60 cm.', 50],
  ['prd_030', 'Wireless Presenter', 'ACC-WP-270', 'Accessories', 'sup_008', 780, 1699, 23, 10, 15, 'pcs', 4, '2.4 GHz presentation remote with laser pointer and USB receiver.', 45],
]

const PRODUCTS = PRODUCTS_RAW.map(
  ([
    id, name, sku, category, supplierId, unitCost, sellingPrice, quantity,
    reorderLevel, reorderQuantity, uom, criticalThreshold, description, createdDaysAgo,
  ]) => ({
    id,
    name,
    sku,
    category,
    supplierId,
    unitCost,
    sellingPrice,
    quantity,
    reorderLevel,
    reorderQuantity,
    uom,
    criticalThreshold,
    description,
    createdAt: daysAgo(createdDaysAgo, 9),
    updatedAt: daysAgo(Math.max(0, Math.floor(createdDaysAgo / 12)), 15),
  })
)

// Purchase order seed: [id, number, supplierId, orderDaysAgo, expectedOffsetDays, status, items, notes]
// item: [productId, qty, unitCost, receivedQty]
const PO_RAW = [
  ['po_001', 'PO-2026-0001', 'sup_001', 28, -21, 'received', [
    ['prd_001', 60, 650, 60],
    ['prd_002', 20, 2400, 20],
  ], 'Quarterly electronics replenishment.'],
  ['po_002', 'PO-2026-0002', 'sup_002', 24, -17, 'received', [
    ['prd_006', 250, 45, 250],
    ['prd_009', 120, 60, 120],
  ], 'Stationery and thermal paper bundle.'],
  ['po_003', 'PO-2026-0003', 'sup_005', 20, -13, 'received', [
    ['prd_007', 200, 28, 200],
    ['prd_022', 100, 30, 100],
  ], 'Packaging consumables restock.'],
  ['po_004', 'PO-2026-0004', 'sup_004', 14, -3, 'partially-received', [
    ['prd_005', 30, 1850, 20],
    ['prd_018', 500, 35, 500],
  ], 'Components order — network switch partially shipped by supplier.'],
  ['po_005', 'PO-2026-0005', 'sup_003', 10, 2, 'in-transit', [
    ['prd_012', 40, 780, 0],
    ['prd_013', 60, 240, 0],
  ], 'Home and living range top-up.'],
  ['po_006', 'PO-2026-0006', 'sup_006', 8, 4, 'approved', [
    ['prd_015', 60, 380, 0],
    ['prd_016', 120, 140, 0],
    ['prd_017', 40, 620, 0],
  ], 'Accessories for the festive sales window.'],
  ['po_007', 'PO-2026-0007', 'sup_007', 7, 1, 'in-transit', [
    ['prd_003', 30, 1450, 0],
    ['prd_023', 20, 1100, 0],
  ], 'Fast-moving electronics from secondary source.'],
  ['po_008', 'PO-2026-0008', 'sup_001', 5, 5, 'approved', [
    ['prd_011', 50, 950, 0],
    ['prd_004', 100, 180, 0],
  ], 'Chargers and HDMI cables — urgent reorder.'],
  ['po_009', 'PO-2026-0009', 'sup_002', 3, 7, 'pending', [
    ['prd_010', 40, 320, 0],
    ['prd_025', 80, 90, 0],
  ], 'Office supplies awaiting manager approval.'],
  ['po_010', 'PO-2026-0010', 'sup_005', 2, 6, 'pending', [
    ['prd_008', 60, 120, 0],
    ['prd_021', 40, 340, 0],
  ], 'Shipping labels and bubble wrap.'],
  ['po_011', 'PO-2026-0011', 'sup_004', 1, 10, 'draft', [
    ['prd_020', 300, 18, 0],
    ['prd_019', 100, 22, 0],
  ], 'Draft — confirm connector quantities before submission.'],
  ['po_012', 'PO-2026-0012', 'sup_008', 16, -6, 'cancelled', [
    ['prd_028', 10, 3200, 0],
    ['prd_029', 20, 690, 0],
  ], 'Cancelled — supplier account under review.'],
]

function buildPurchaseOrders() {
  return PO_RAW.map(([id, poNumber, supplierId, orderDaysAgo, expectedOffset, status, items, notes]) => ({
    id,
    poNumber,
    supplierId,
    orderDate: daysAgo(orderDaysAgo, 11),
    expectedDelivery: iso(addDays(subDays(now(), orderDaysAgo), orderDaysAgo + expectedOffset + 0)),
    status,
    items: items.map(([productId, quantity, unitCost, receivedQty]) => {
      const product = PRODUCTS.find((p) => p.id === productId)
      return {
        productId,
        name: product.name,
        sku: product.sku,
        quantity,
        unitCost,
        receivedQty,
      }
    }),
    notes,
    createdAt: daysAgo(orderDaysAgo, 11),
    updatedAt: daysAgo(Math.max(0, orderDaysAgo - 2), 16),
    activity: [
      { at: daysAgo(orderDaysAgo, 11), message: `Purchase order ${poNumber} created.` },
      ...(status !== 'draft' && status !== 'pending'
        ? [{ at: daysAgo(Math.max(0, orderDaysAgo - 1), 12), message: `Purchase order approved.` }]
        : []),
      ...(status === 'in-transit' || status === 'received' || status === 'partially-received'
        ? [{ at: daysAgo(Math.max(0, orderDaysAgo - 3), 9), message: 'Marked as in transit.' }]
        : []),
      ...(status === 'received'
        ? [{ at: daysAgo(Math.max(0, -expectedOffset), 14), message: 'All items received into stock.' }]
        : []),
      ...(status === 'partially-received'
        ? [{ at: daysAgo(Math.max(0, -expectedOffset), 14), message: 'Partial receipt recorded.' }]
        : []),
      ...(status === 'cancelled'
        ? [{ at: daysAgo(Math.max(0, orderDaysAgo - 4), 10), message: 'Purchase order cancelled.' }]
        : []),
    ],
  }))
}

// Extra movement events: [productId, type, delta, reason, referenceId, daysAgo, hour]
const MANUAL_EVENTS = [
  ['prd_001', 'out', -12, 'Fulfilled order #SO-4821', 'SO-4821', 26, 11],
  ['prd_006', 'out', -40, 'Issued to retail counter', 'SO-4802', 25, 15],
  ['prd_009', 'in', 60, 'Returned overstock from branch', 'RTN-118', 24, 12],
  ['prd_013', 'out', -18, 'Fulfilled order #SO-4835', 'SO-4835', 23, 10],
  ['prd_015', 'out', -8, 'Sample units for B2B client', 'SO-4840', 22, 16],
  ['prd_018', 'out', -50, 'Issued to assembly line', 'MFG-220', 21, 9],
  ['prd_022', 'out', -25, 'Fulfilled order #SO-4851', 'SO-4851', 20, 14],
  ['prd_002', 'in', 6, 'Returned by customer — unused', 'RTN-121', 19, 11],
  ['prd_023', 'out', -5, 'Fulfilled order #SO-4868', 'SO-4868', 18, 13],
  ['prd_012', 'out', -7, 'Corporate bulk order', 'SO-4872', 17, 10],
  ['prd_025', 'out', -14, 'Issued to warehouse team', 'SO-4877', 16, 15],
  ['prd_005', 'adjustment', -2, 'Damaged in transit — written off', 'ADJ-330', 15, 12],
  ['prd_010', 'out', -10, 'Fulfilled order #SO-4889', 'SO-4889', 14, 9],
  ['prd_017', 'out', -6, 'Fulfilled order #SO-4895', 'SO-4895', 13, 14],
  ['prd_007', 'out', -35, 'Bulk packaging consumption', 'MFG-228', 12, 11],
  ['prd_013', 'in', 20, 'Returned overstock from branch', 'RTN-129', 11, 16],
  ['prd_027', 'out', -40, 'Issued to admin department', 'SO-4910', 10, 10],
  ['prd_003', 'out', -9, 'Fulfilled order #SO-4918', 'SO-4918', 9, 13],
  ['prd_021', 'out', -6, 'Packaging consumption', 'MFG-234', 8, 9],
  ['prd_001', 'in', 24, 'Supplier good-will top-up', 'ADJ-341', 7, 15],
  ['prd_024', 'out', -4, 'Fulfilled order #SO-4935', 'SO-4935', 7, 11],
  ['prd_006', 'out', -30, 'Issued to retail counter', 'SO-4940', 6, 14],
  ['prd_016', 'out', -15, 'Sample units for B2B client', 'SO-4944', 6, 10],
  ['prd_020', 'adjustment', 3, 'Cycle count reconciliation', 'ADJ-355', 5, 16],
  ['prd_009', 'out', -22, 'Issued to admin department', 'SO-4952', 5, 12],
  ['prd_018', 'out', -60, 'Issued to assembly line', 'MFG-241', 4, 9],
  ['prd_026', 'out', -12, 'Fulfilled order #SO-4960', 'SO-4960', 4, 15],
  ['prd_011', 'out', -6, 'Fulfilled order #SO-4966', 'SO-4966', 3, 11],
  ['prd_014', 'out', -2, 'Damaged during handling — written off', 'ADJ-362', 3, 14],
  ['prd_027', 'in', 80, 'Returned overstock from branch', 'RTN-140', 2, 10],
  ['prd_008', 'out', -8, 'Issued to dispatch team', 'SO-4974', 2, 13],
  ['prd_019', 'out', -30, 'Issued to assembly line', 'MFG-248', 1, 9],
  ['prd_002', 'adjustment', -2, 'Damaged during handling — written off', 'ADJ-370', 1, 15],
  ['prd_013', 'out', -12, 'Fulfilled order #SO-4981', 'SO-4981', 0, 10],
  ['prd_022', 'out', -10, 'Fulfilled order #SO-4984', 'SO-4984', 0, 12],
]

function poReceiptEvents(purchaseOrders) {
  const events = []
  for (const po of purchaseOrders) {
    if (!['received', 'partially-received'].includes(po.status)) continue
    const receivedDate = po.expectedDelivery
    for (const item of po.items) {
      if (item.receivedQty > 0) {
        events.push({
          productId: item.productId,
          type: 'receipt',
          delta: item.receivedQty,
          reason: `Received against ${po.poNumber}`,
          referenceId: po.poNumber,
          at: receivedDate,
        })
      }
    }
  }
  return events
}

function buildMovements(products, purchaseOrders) {
  const events = [
    ...poReceiptEvents(purchaseOrders),
    ...MANUAL_EVENTS.map(([productId, type, delta, reason, referenceId, daysAgoN, hour]) => ({
      productId,
      type,
      delta,
      reason,
      referenceId,
      at: daysAgo(daysAgoN, hour),
    })),
  ]

  const byProduct = {}
  for (const event of events) {
    ;(byProduct[event.productId] ||= []).push(event)
  }
  for (const list of Object.values(byProduct)) {
    list.sort((a, b) => new Date(a.at) - new Date(b.at))
  }

  const opening = {}
  for (const product of products) {
    const list = byProduct[product.id] || []
    let cumulative = 0
    let minCumulative = 0
    for (const event of list) {
      cumulative += event.delta
      minCumulative = Math.min(minCumulative, cumulative)
    }
    opening[product.id] = Math.max(product.quantity - cumulative, -minCumulative + 2, 0)
  }

  const running = { ...opening }
  const movements = []

  const ordered = [...events].sort((a, b) => new Date(a.at) - new Date(b.at))
  ordered.forEach((event, index) => {
    const product = products.find((p) => p.id === event.productId)
    if (!product) return
    const previous = running[event.productId]
    let newQty = previous + event.delta
    if (newQty < 0) newQty = 0
    running[event.productId] = newQty
    movements.push({
      id: `mov_${String(index + 1).padStart(3, '0')}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      type: event.type,
      quantity: newQty - previous,
      previousQty: previous,
      newQty,
      reason: event.reason,
      referenceId: event.referenceId,
      createdAt: event.at,
    })
  })

  // Reconcile any drift with a final cycle-count adjustment so the latest
  // movement for every product matches its current on-hand quantity.
  for (const product of products) {
    const current = running[product.id] ?? 0
    if (current === product.quantity) continue
    movements.push({
      id: `mov_rec_${product.id}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      type: 'adjustment',
      quantity: product.quantity - current,
      previousQty: current,
      newQty: product.quantity,
      reason: 'Period-end cycle count reconciliation',
      referenceId: 'CYCLE-COUNT',
      createdAt: subHours(now(), 2).toISOString(),
    })
    running[product.id] = product.quantity
  }

  return movements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function buildNotifications() {
  return [
    ['ntf_001', 'Out of stock: HDMI Cable 2m', 'HDMI Cable 2m (ELC-HD-112) has reached zero units. Raise a purchase order to restock.', 'critical', 'prd_004', false, 1],
    ['ntf_002', 'Out of stock: Power Adapter 65W', 'Power Adapter 65W (ELC-PA-660) is out of stock and has an approved PO pending delivery.', 'critical', 'prd_011', false, 2],
    ['ntf_003', 'Low stock: Mechanical Keyboard', 'Mechanical Keyboard (ELC-MK-204) is below its reorder level of 25 units.', 'warning', 'prd_002', false, 4],
    ['ntf_004', 'Low stock: Desk Organizer', 'Desk Organizer (OFF-DO-340) is at critical level with 3 units remaining.', 'warning', 'prd_010', false, 6],
    ['ntf_005', 'Delivery overdue', 'PO-2026-0004 from Apex Components is past its expected delivery date.', 'warning', 'po_004', false, 20],
    ['ntf_006', 'Stock received', 'PO-2026-0003 from Northline Packaging was fully received into stock.', 'positive', 'po_003', true, 30],
    ['ntf_007', 'Purchase order approved', 'PO-2026-0008 for NovaTech Distributors has been approved.', 'info', 'po_008', true, 44],
    ['ntf_008', 'Out of stock: 3.5mm Audio Jack', '3.5mm Audio Jack (CMP-AJ-035) is out of stock. Draft PO-2026-0011 is awaiting submission.', 'critical', 'prd_019', true, 52],
    ['ntf_009', 'Supplier added', 'Greenfield Trading was added to the supplier directory.', 'info', 'sup_008', true, 70],
    ['ntf_010', 'Low stock: Shipping Label Roll', 'Shipping Label Roll (PKG-SL-330) is at critical level with 12 units remaining.', 'warning', 'prd_008', true, 80],
  ].map(([id, title, description, type, entityRef, read, hoursAgo]) => ({
    id,
    title,
    description,
    type,
    entityRef,
    read,
    createdAt: subHours(now(), hoursAgo).toISOString(),
  }))
}

function buildTrend(products) {
  const total = products.reduce((sum, p) => sum + p.quantity * p.unitCost, 0)
  const points = []
  const days = 365
  for (let i = 0; i < days; i += 1) {
    const day = subDays(now(), days - 1 - i)
    const progress = i / (days - 1)
    const wave = Math.sin(i * 0.62) * 0.022 + Math.cos(i * 0.21) * 0.014 + Math.sin(i * 0.09) * 0.03
    const drift = 0.78 + progress * 0.22
    const value = i === days - 1 ? total : Math.round(total * (drift + wave))
    points.push({
      date: day.toISOString().slice(0, 10),
      value,
    })
  }
  return points
}

export function buildSeedData() {
  const products = PRODUCTS.map((p) => ({ ...p }))
  const purchaseOrders = buildPurchaseOrders()
  const movements = buildMovements(products, purchaseOrders)
  const suppliers = SUPPLIERS.map((s) => ({ ...s }))
  const notifications = buildNotifications()
  const trend = buildTrend(products)
  return {
    meta: { version: 3, seededAt: now().toISOString() },
    products,
    suppliers,
    purchaseOrders,
    movements,
    notifications,
    trend,
    settings: { ...DEFAULT_SETTINGS },
  }
}

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Office Supplies',
  'Home & Living',
  'Accessories',
  'Packaging',
  'Components',
]

export const UOM_OPTIONS = ['pcs', 'sets', 'rolls', 'packs', 'boxes', 'kg', 'litres']

export const SUPPLIER_CATEGORIES = [
  'Electronics',
  'Office Supplies',
  'Home & Living',
  'Accessories',
  'Packaging',
  'Components',
  'Mixed',
]
