import { useCallback, useMemo, useState } from 'react'
import { Hotel } from 'lucide-react'
import { DayBookings } from './components/DayBookings'
import { HousekeepingBoard } from './components/HousekeepingBoard'
import { InvoicePanel } from './components/InvoicePanel'
import { ManagerDashboard } from './components/ManagerDashboard'
import { MonthCalendar } from './components/MonthCalendar'
import { ReservationForm } from './components/ReservationForm'
import { RoleSwitcher } from './components/RoleSwitcher'
import { RoomInventory } from './components/RoomInventory'
import {
  bookingById,
  bookingsForDate,
  checkInBooking,
  checkOutBooking,
  computeInvoice,
  createReservation,
  formatLongDate,
  invoiceForBooking,
  loadState,
  managerMetrics,
  markRoomCleaned,
  ROLE_LABEL,
  roomById,
  saveState,
  STORAGE_KEY,
  todayISO,
} from './engine'
import type { CreateReservationInput, EngineResult, Role, StayOpsState } from './types'

const PROPERTY = 'The Meridian House'

export default function App() {
  const today = todayISO()
  const [state, setState] = useState<StayOpsState>(loadState)
  const [role, setRole] = useState<Role>('front-desk')
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState(today)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [draft, setDraft] = useState<CreateReservationInput | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const canReserve = role === 'front-desk' || role === 'manager'
  const dayList = useMemo(
    () => bookingsForDate(state.bookings, selectedDate),
    [state.bookings, selectedDate],
  )
  const metrics = useMemo(() => managerMetrics(state, today), [state, today])
  const dayState: StayOpsState = useMemo(
    () => ({ ...state, bookings: dayList }),
    [state, dayList],
  )

  const invoice = useMemo(() => {
    if (canReserve && draft?.roomId) {
      const room = roomById(state, draft.roomId)
      if (room) {
        const preview = computeInvoice(
          room,
          draft.guestName,
          draft.checkIn,
          draft.checkOut,
          draft.extras,
          true,
        )
        if (preview) return preview
      }
    }
    if (!selectedBookingId) return null
    const booking = bookingById(state, selectedBookingId)
    return booking ? invoiceForBooking(state, booking) : null
  }, [canReserve, draft, selectedBookingId, state])

  const onDraftChange = useCallback((next: CreateReservationInput | null) => {
    setDraft(next)
  }, [])

  function commit(result: EngineResult, success: string, asFormError = false): boolean {
    if (!result.ok) {
      if (asFormError) {
        setFormError(result.error)
        setNotice(null)
      } else {
        setNotice(result.error)
      }
      return false
    }
    saveState(result.state)
    setState(result.state)
    setFormError(null)
    setNotice(success)
    if (result.bookingId) setSelectedBookingId(result.bookingId)
    return true
  }

  function handleCreate(input: CreateReservationInput): boolean {
    return commit(
      createReservation(state, input),
      `Reservation held for ${input.guestName.trim()}.`,
      true,
    )
  }

  function shiftMonth(delta: number) {
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  function handleMarkCleaned(roomId: string) {
    const room = roomById(state, roomId)
    commit(markRoomCleaned(state, roomId), `Room ${room?.number ?? ''} marked clean.`)
  }

  return (
    <div className="min-h-screen bg-canvas text-navy">
      <header className="border-b border-navy-2 bg-navy text-canvas">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-gold text-navy">
              <Hotel size={20} />
            </span>
            <div>
              <p className="font-display text-2xl leading-none tracking-wide">StayOps</p>
              <p className="mt-1 text-xs text-canvas/70">
                {PROPERTY}
                <span className="mx-1.5 text-gold/80">·</span>
                Automated hotel & booking operations
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-canvas/65">{formatLongDate(today)}</p>
            <RoleSwitcher role={role} onChange={setRole} />
          </div>
        </div>
      </header>

      {role === 'manager' ? <ManagerDashboard metrics={metrics} /> : null}

      {notice ? (
        <div className="border-b border-gold/40 bg-gold/15">
          <p className="mx-auto max-w-[1440px] px-4 py-2 text-sm text-navy">{notice}</p>
        </div>
      ) : null}

      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        <RoomInventory
          state={state}
          today={today}
          selectedRoomId={selectedRoomId}
          onSelect={setSelectedRoomId}
        />

        <div className="flex flex-col gap-4">
          <MonthCalendar
            year={cursor.year}
            monthIndex={cursor.month}
            selectedDate={selectedDate}
            today={today}
            bookings={state.bookings}
            totalRooms={state.rooms.length}
            onSelectDate={(iso) => {
              setSelectedDate(iso)
              const onDay = bookingsForDate(state.bookings, iso)
              if (selectedBookingId && !onDay.some((booking) => booking.id === selectedBookingId)) {
                setSelectedBookingId(onDay[0]?.id ?? null)
              }
            }}
            onPrevMonth={() => shiftMonth(-1)}
            onNextMonth={() => shiftMonth(1)}
          />
          <DayBookings
            date={selectedDate}
            state={dayState}
            role={role}
            selectedBookingId={selectedBookingId}
            onSelect={setSelectedBookingId}
            onCheckIn={(id) => {
              const booking = bookingById(state, id)
              commit(checkInBooking(state, id), `${booking?.guestName ?? 'Guest'} checked in.`)
            }}
            onCheckOut={(id) => {
              const booking = bookingById(state, id)
              commit(
                checkOutBooking(state, id),
                `${booking?.guestName ?? 'Guest'} checked out. Room queued for housekeeping.`,
              )
            }}
          />
          {role === 'housekeeping' ? (
            <div className="xl:hidden">
              <HousekeepingBoard state={state} canClean onMarkCleaned={handleMarkCleaned} />
            </div>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          {canReserve ? (
            <ReservationForm
              key={selectedDate}
              state={state}
              defaultCheckIn={selectedDate}
              preferredRoomId={selectedRoomId}
              error={formError}
              onDraftChange={onDraftChange}
              onCreate={handleCreate}
            />
          ) : (
            <div className="hidden xl:block">
              <HousekeepingBoard state={state} canClean onMarkCleaned={handleMarkCleaned} />
            </div>
          )}
          {role === 'manager' ? <HousekeepingBoard state={state} canClean={false} /> : null}
          <InvoicePanel invoice={invoice} />
        </aside>
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-[11px] tracking-wide text-muted">
        StayOps · {PROPERTY} · Signed in as {ROLE_LABEL[role]} · Local ledger {STORAGE_KEY}
      </footer>
    </div>
  )
}
