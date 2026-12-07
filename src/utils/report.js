import { formatCurrency, formatDate, formatDateTime, formatNumber } from './format'

export function formatReportCell(column, row) {
  const value = row[column.key]
  if (value === null || value === undefined || value === '') return '—'
  switch (column.format) {
    case 'currency':
      return formatCurrency(value)
    case 'date':
      return formatDate(value)
    case 'datetime':
      return formatDateTime(value)
    case 'number':
      return formatNumber(value)
    default:
      return String(value)
  }
}

export function reportCsvColumns(report) {
  return report.columns.map((c) => ({
    key: c.key,
    label: c.label,
    value: (row) => formatReportCell(c, row),
  }))
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function printReport(report, businessName) {
  const win = window.open('', '_blank', 'width=980,height=760')
  if (!win) return false
  const generated = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  const head = report.columns.map((c) => `<th>${esc(c.label)}</th>`).join('')
  const body = report.rows
    .map(
      (row) =>
        `<tr>${report.columns
          .map((c) => `<td class="${c.align === 'right' ? 'right' : ''}">${esc(formatReportCell(c, row))}</td>`)
          .join('')}</tr>`
    )
    .join('')
  const summary = (report.summary || [])
    .map((s) => `<div class="stat"><span>${esc(s.label)}</span><strong>${esc(s.value)}</strong></div>`)
    .join('')

  win.document.write(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(report.title)} — ${esc(businessName)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', Inter, sans-serif; color: #111827; margin: 40px; }
  header { border-bottom: 2px solid #111827; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; }
  h1 { margin: 0; font-size: 22px; letter-spacing: -0.02em; }
  .business { font-size: 13px; color: #4b5563; }
  .meta { text-align: right; font-size: 11px; color: #6b7280; line-height: 1.5; }
  .stats { display: flex; gap: 14px; margin-bottom: 20px; flex-wrap: wrap; }
  .stat { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 14px; min-width: 150px; }
  .stat span { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; }
  .stat strong { display: block; margin-top: 3px; font-size: 16px; font-variant-numeric: tabular-nums; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { text-align: left; text-transform: uppercase; letter-spacing: 0.06em; font-size: 9.5px; color: #6b7280; border-bottom: 1px solid #9ca3af; padding: 8px 6px; }
  td { border-bottom: 1px solid #e5e7eb; padding: 7px 6px; font-variant-numeric: tabular-nums; }
  .right { text-align: right; }
  footer { margin-top: 26px; font-size: 9.5px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 10px; }
  @media print { body { margin: 16mm; } }
</style>
</head>
<body>
  <header>
    <div>
      <h1>${esc(report.title)}</h1>
      <div class="business">${esc(businessName)} · StockPilot</div>
    </div>
    <div class="meta">Generated ${esc(generated)}<br/>${report.rows.length} records</div>
  </header>
  <div class="stats">${summary}</div>
  <table>
    <thead><tr>${head}</tr></thead>
    <tbody>${body}</tbody>
  </table>
  <footer>
    ${esc(report.description || '')} — Demonstration data. StockPilot is a fictional product concept by Yuzuu Studio.
  </footer>
</body>
</html>`)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 250)
  return true
}
