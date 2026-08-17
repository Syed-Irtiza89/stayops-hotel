import { Receipt } from 'lucide-react'
import { formatMoney, formatRange, ROOM_TYPE_LABEL } from '../engine'
import type { Invoice } from '../types'

export function InvoicePanel({ invoice }: { invoice: Invoice | null }) {
  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
            Billing
          </p>
          <h2 className="font-display text-xl text-navy">Invoice summary</h2>
        </div>
        <Receipt className="text-gold" size={18} />
      </div>

      {!invoice ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-panel px-3 py-6 text-center text-sm text-muted">
          Select a stay or start a reservation to preview charges.
        </p>
      ) : (
        <div className="mt-4">
          {invoice.preview ? (
            <p className="mb-3 inline-flex rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-navy uppercase">
              Live preview
            </p>
          ) : null}
          <p className="font-semibold text-navy">{invoice.guestName}</p>
          <p className="text-xs text-muted">
            {ROOM_TYPE_LABEL[invoice.roomType]} {invoice.roomNumber}
            <span className="mx-1.5 text-line">·</span>
            {formatRange(invoice.checkIn, invoice.checkOut)}
            <span className="mx-1.5 text-line">·</span>
            {invoice.nights} night{invoice.nights === 1 ? '' : 's'}
          </p>

          <ul className="mt-4 divide-y divide-line border-y border-line">
            {invoice.lines.map((line) => (
              <li key={line.label} className="flex items-center justify-between py-2 text-sm">
                <span className="text-muted">{line.label}</span>
                <span className="font-medium text-navy">{formatMoney(line.amount)}</span>
              </li>
            ))}
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-medium text-navy">{formatMoney(invoice.subtotal)}</span>
            </li>
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted">Tax {Math.round(invoice.taxRate * 100)}%</span>
              <span className="font-medium text-navy">{formatMoney(invoice.tax)}</span>
            </li>
          </ul>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
              Amount due
            </span>
            <span className="font-display text-2xl text-navy">{formatMoney(invoice.total)}</span>
          </div>
        </div>
      )}
    </section>
  )
}
