import type { BookingStatus, RoomUiStatus } from '../types'

const STYLES: Record<BookingStatus | RoomUiStatus, string> = {
  reserved: 'bg-gold/20 text-navy ring-1 ring-gold/45',
  'checked-in': 'bg-navy text-canvas',
  'checked-out': 'bg-line/80 text-muted ring-1 ring-line',
  occupied: 'bg-navy text-canvas',
  'vacant-clean': 'bg-sage/15 text-sage ring-1 ring-sage/30',
  'vacant-dirty': 'bg-terracotta/15 text-terracotta ring-1 ring-terracotta/30',
  arriving: 'bg-gold/30 text-navy ring-1 ring-gold/50',
}

const LABELS: Record<BookingStatus | RoomUiStatus, string> = {
  reserved: 'Reserved',
  'checked-in': 'In-house',
  'checked-out': 'Checked out',
  occupied: 'Occupied',
  'vacant-clean': 'Vacant · Clean',
  'vacant-dirty': 'Vacant · Dirty',
  arriving: 'Arriving',
}

export function StatusBadge({ status }: { status: BookingStatus | RoomUiStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  )
}
