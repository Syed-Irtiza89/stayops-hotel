import { Car, LogIn, LogOut, Utensils } from 'lucide-react'
import { formatDay, formatRange, ROOM_TYPE_LABEL, roomById } from '../engine'
import type { Booking, Role, StayOpsState } from '../types'
import { StatusBadge } from './StatusBadge'

export function DayBookings({
  date,
  state,
  role,
  selectedBookingId,
  onSelect,
  onCheckIn,
  onCheckOut,
}: {
  date: string
  state: StayOpsState
  role: Role
  selectedBookingId: string | null
  onSelect: (id: string) => void
  onCheckIn: (id: string) => void
  onCheckOut: (id: string) => void
}) {
  const frontDesk = role === 'front-desk'

  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
            Folio board
          </p>
          <h2 className="font-display text-xl text-navy">Stays on this date</h2>
          <p className="text-xs text-muted">{formatDay(date)}</p>
        </div>
        <p className="text-xs text-muted">
          {state.bookings.length} record{state.bookings.length === 1 ? '' : 's'}
        </p>
      </div>

      {state.bookings.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-panel px-3 py-6 text-center text-sm text-muted">
          No arrivals, in-house stays, or departures on this date.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {state.bookings.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              state={state}
              selected={booking.id === selectedBookingId}
              frontDesk={frontDesk}
              date={date}
              onSelect={onSelect}
              onCheckIn={onCheckIn}
              onCheckOut={onCheckOut}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function BookingRow({
  booking,
  state,
  selected,
  frontDesk,
  date,
  onSelect,
  onCheckIn,
  onCheckOut,
}: {
  booking: Booking
  state: StayOpsState
  selected: boolean
  frontDesk: boolean
  date: string
  onSelect: (id: string) => void
  onCheckIn: (id: string) => void
  onCheckOut: (id: string) => void
}) {
  const room = roomById(state, booking.roomId)
  const arriving = booking.checkIn === date
  const departing = booking.checkOut === date

  return (
    <li>
      <div
        className={`flex flex-col gap-3 rounded-lg border px-3 py-3 sm:flex-row sm:items-center ${
          selected ? 'border-navy bg-navy/[0.04]' : 'border-line bg-panel/60'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect(booking.id)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-navy">{booking.guestName}</p>
            <StatusBadge status={booking.status} />
            {arriving ? (
              <span className="text-[10px] font-semibold tracking-wide text-gold-2 uppercase">Arrival</span>
            ) : null}
            {departing ? (
              <span className="text-[10px] font-semibold tracking-wide text-terracotta uppercase">Departure</span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted">
            {room ? `${ROOM_TYPE_LABEL[room.type]} ${room.number}` : booking.roomId}
            <span className="mx-1.5 text-line">·</span>
            {formatRange(booking.checkIn, booking.checkOut)}
          </p>
          <p className="mt-1 flex items-center gap-3 text-[11px] text-muted">
            {booking.extras.breakfast ? (
              <span className="inline-flex items-center gap-1">
                <Utensils size={12} /> Breakfast
              </span>
            ) : null}
            {booking.extras.parking ? (
              <span className="inline-flex items-center gap-1">
                <Car size={12} /> Parking
              </span>
            ) : null}
            {!booking.extras.breakfast && !booking.extras.parking ? <span>Room only</span> : null}
          </p>
        </button>

        {frontDesk ? (
          <div className="flex shrink-0 gap-2">
            {booking.status === 'reserved' ? (
              <button
                type="button"
                onClick={() => onCheckIn(booking.id)}
                className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3 py-1.5 text-xs font-semibold text-canvas hover:bg-navy-2"
              >
                <LogIn size={14} /> Check in
              </button>
            ) : null}
            {booking.status === 'checked-in' ? (
              <button
                type="button"
                onClick={() => onCheckOut(booking.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-navy px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-canvas"
              >
                <LogOut size={14} /> Check out
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}
