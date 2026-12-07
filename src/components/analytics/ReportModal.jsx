import { Download, Printer } from 'lucide-react'
import { Modal } from '../shared/Modal'
import { useToast } from '../shared/ToastContext'
import { exportRowsToCsv } from '../../utils/csv'
import { formatReportCell, printReport, reportCsvColumns } from '../../utils/report'

export function ReportModal({ open, onClose, report, businessName }) {
  const toast = useToast()
  if (!report) return null

  const exportCsv = () => {
    exportRowsToCsv(
      `stockpilot-${report.key}-${new Date().toISOString().slice(0, 10)}.csv`,
      report.rows,
      reportCsvColumns(report)
    )
    toast.success(`${report.title} exported to CSV.`)
  }

  const print = () => {
    const ok = printReport(report, businessName)
    if (!ok) toast.error('Your browser blocked the print window. Allow pop-ups and try again.')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={report.title}
      description={report.description}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-content-muted">
            Generated from current data · {report.rows.length} records
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={print}>
              <Printer size={15} /> Print
            </button>
            <button type="button" className="btn-primary" onClick={exportCsv}>
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {report.summary.map((s) => (
            <div key={s.label} className="rounded-lg border border-ink-border bg-ink-elevated/40 px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-content-muted">{s.label}</p>
              <p className="num mt-1 text-[15px] font-bold text-content-primary">{s.value}</p>
            </div>
          ))}
        </div>

        {report.rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-ink-border px-4 py-10 text-center text-sm text-content-muted">
            No records for this report in the selected period.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-ink-border">
            <table className="data-table min-w-[680px]">
              <thead>
                <tr>
                  {report.columns.map((c) => (
                    <th key={c.key} className={c.align === 'right' ? 'text-right' : undefined}>
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row, index) => (
                  <tr key={row.id || index}>
                    {report.columns.map((c) => (
                      <td key={c.key} className={c.align === 'right' ? 'num text-right text-[12px]' : 'text-[12px]'}>
                        {formatReportCell(c, row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  )
}
