import type {
  Booking,
  CreateReservationInput,
  EngineResult,
  Extras,
  Invoice,
  InvoiceLine,
  ManagerMetrics,
  Role,
  Room,
  RoomType,
  RoomUiStatus,
  StayOpsState,
} from './types'

export const STORAGE_KEY = 'stayops.v1'
export const TAX_RATE = 0.13
export const EXTRA_RATES = { breakfast: 32, parking: 22 } as const

export const ROOM_TYPE_LABEL: Record<RoomType, string> = {
  standard: 'Standard',
  deluxe: 'Deluxe',
  suite: 'Suite',
}

export const ROLE_LABEL: Record<Role, string> = {
  'front-desk': 'Front Desk',
  manager: 'Manager',
  housekeeping: 'Housekeeping',
}

export const ROLES: Role[] = ['front-desk', 'manager', 'housekeeping']

export const ROOM_TYPES: RoomType[] = ['standard', 'deluxe', 'suite']

const ROOM_RATES: Record<RoomType, number> = {
  standard: 168,
  deluxe: 242,
  suite: 389,
}

const MS_DAY = 86_400_000

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = parseISODate(checkIn).getTime()
  const end = parseISODate(checkOut).getTime()
  return Math.round((end - start) / MS_DAY)
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseISODate(iso))
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parseISODate(iso))
}

export function formatRange(checkIn: string, checkOut: string): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const a = new Intl.DateTimeFormat('en-US', opts).format(parseISODate(checkIn))
  const b = new Intl.DateTimeFormat('en-US', opts).format(parseISODate(checkOut))
  return `${a} – ${b}`
}

export function monthTitle(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(year, monthIndex, 1),
  )
}

export function monthCells(year: number, monthIndex: number): (string | null)[] {
  const firstDow = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: (string | null)[] = Array.from({ length: firstDow }, () => null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toISODate(new Date(year, monthIndex, day)))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function newBookingId(): string {
  return `bkg-${crypto.randomUUID().slice(0, 8)}`
}

function seedRooms(): Room[] {
  const make = (numbers: string[], type: RoomType, floor: number): Room[] =>
    numbers.map((number) => ({
      id: `rm-${number}`,
      number,
      type,
      floor,
      rate: ROOM_RATES[type],
    }))

  return [
    ...make(['101', '102', '103', '104'], 'standard', 1),
    ...make(['201', '202', '203', '204', '205'], 'deluxe', 2),
    ...make(['301', '302', '303'], 'suite', 3),
  ]
}

function seedBooking(
  id: string,
  guestName: string,
  roomNumber: string,
  checkIn: string,
  checkOut: string,
  extras: Extras,
  status: Booking['status'],
  createdAt: string,
): Booking {
  return {
    id,
    guestName,
    roomId: `rm-${roomNumber}`,
    checkIn,
    checkOut,
    extras,
    status,
    createdAt,
  }
}

export function createSeedState(today: string): StayOpsState {
  const rooms = seedRooms()
  const bookings: Booking[] = [
    seedBooking(
      'bkg-vasquez',
      'Elena Vasquez',
      '101',
      addDays(today, -2),
      addDays(today, 1),
      { breakfast: true, parking: false },
      'checked-in',
      addDays(today, -12),
    ),
    seedBooking(
      'bkg-okonkwo',
      'James Okonkwo',
      '102',
      today,
      addDays(today, 3),
      { breakfast: true, parking: true },
      'reserved',
      addDays(today, -8),
    ),
    seedBooking(
      'bkg-mehta',
      'Priya Mehta',
      '201',
      addDays(today, -1),
      addDays(today, 2),
      { breakfast: true, parking: false },
      'checked-in',
      addDays(today, -9),
    ),
    seedBooking(
      'bkg-brennan',
      'Thomas Brennan',
      '202',
      addDays(today, -3),
      today,
      { breakfast: false, parking: true },
      'checked-in',
      addDays(today, -14),
    ),
    seedBooking(
      'bkg-chen',
      'Amelia Chen',
      '301',
      today,
      addDays(today, 4),
      { breakfast: true, parking: true },
      'reserved',
      addDays(today, -6),
    ),
    seedBooking(
      'bkg-rossi',
      'Marco Rossi',
      '103',
      addDays(today, 1),
      addDays(today, 5),
      { breakfast: false, parking: false },
      'reserved',
      addDays(today, -4),
    ),
    seedBooking(
      'bkg-lindqvist',
      'Sofia Lindqvist',
      '203',
      addDays(today, -5),
      addDays(today, -1),
      { breakfast: true, parking: true },
      'checked-out',
      addDays(today, -18),
    ),
    seedBooking(
      'bkg-park',
      'David Park',
      '302',
      addDays(today, 2),
      addDays(today, 6),
      { breakfast: true, parking: false },
      'reserved',
      addDays(today, -3),
    ),
    seedBooking(
      'bkg-hassan',
      'Nadia Hassan',
      '104',
      addDays(today, -1),
      addDays(today, 1),
      { breakfast: false, parking: false },
      'checked-in',
      addDays(today, -7),
    ),
    seedBooking(
      'bkg-grant',
      'Oliver Grant',
      '204',
      addDays(today, 3),
      addDays(today, 7),
      { breakfast: true, parking: true },
      'reserved',
      addDays(today, -2),
    ),
    seedBooking(
      'bkg-brooks',
      'Hannah Brooks',
      '205',
      addDays(today, -4),
      addDays(today, -1),
      { breakfast: false, parking: true },
      'checked-out',
      addDays(today, -11),
    ),
  ]

  return {
    rooms,
    bookings,
    dirtyRoomIds: ['rm-203', 'rm-205'],
  }
}

export function saveState(state: StayOpsState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function loadState(): StayOpsState {
  const seed = (): StayOpsState => {
    const next = createSeedState(todayISO())
    saveState(next)
    return next
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw) as StayOpsState
    if (!Array.isArray(parsed.rooms) || parsed.rooms.length === 0) return seed()
    if (!Array.isArray(parsed.bookings) || !Array.isArray(parsed.dirtyRoomIds)) return seed()
    return parsed
  } catch {
    return createSeedState(todayISO())
  }
}

export function isOccupiedOn(booking: Booking, dateISO: string): boolean {
  return booking.checkIn <= dateISO && dateISO < booking.checkOut
}

export function occupancyCount(bookings: Booking[], dateISO: string): number {
  const occupied = new Set<string>()
  for (const booking of bookings) {
    if (isOccupiedOn(booking, dateISO)) occupied.add(booking.roomId)
  }
  return occupied.size
}

export function bookingsForDate(bookings: Booking[], dateISO: string): Booking[] {
  return bookings
    .filter(
      (booking) =>
        isOccupiedOn(booking, dateISO) ||
        booking.checkIn === dateISO ||
        booking.checkOut === dateISO,
    )
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn) || a.guestName.localeCompare(b.guestName))
}

export function findOverlap(
  bookings: Booking[],
  roomId: string,
  checkIn: string,
  checkOut: string,
  ignoreId?: string,
): Booking | undefined {
  return bookings.find(
    (booking) =>
      booking.roomId === roomId &&
      booking.id !== ignoreId &&
      booking.checkIn < checkOut &&
      checkIn < booking.checkOut,
  )
}

export function availableRooms(
  state: StayOpsState,
  checkIn: string,
  checkOut: string,
  type?: RoomType,
): Room[] {
  return state.rooms.filter((room) => {
    if (type && room.type !== type) return false
    return !findOverlap(state.bookings, room.id, checkIn, checkOut)
  })
}

export function roomById(state: StayOpsState, roomId: string): Room | undefined {
  return state.rooms.find((room) => room.id === roomId)
}

export function bookingById(state: StayOpsState, bookingId: string): Booking | undefined {
  return state.bookings.find((booking) => booking.id === bookingId)
}

export function roomUiStatus(state: StayOpsState, roomId: string, today: string): RoomUiStatus {
  const inHouse = state.bookings.some(
    (booking) => booking.roomId === roomId && booking.status === 'checked-in',
  )
  if (inHouse) return 'occupied'
  const arriving = state.bookings.some(
    (booking) =>
      booking.roomId === roomId && booking.status === 'reserved' && booking.checkIn === today,
  )
  if (arriving) return 'arriving'
  if (state.dirtyRoomIds.includes(roomId)) return 'vacant-dirty'
  return 'vacant-clean'
}

export function lastCheckedOut(state: StayOpsState, roomId: string): Booking | undefined {
  return state.bookings
    .filter((booking) => booking.roomId === roomId && booking.status === 'checked-out')
    .sort((a, b) => b.checkOut.localeCompare(a.checkOut))[0]
}

export function computeInvoice(
  room: Room,
  guestName: string,
  checkIn: string,
  checkOut: string,
  extras: Extras,
  preview: boolean,
): Invoice | null {
  const nights = nightsBetween(checkIn, checkOut)
  if (nights < 1) return null

  const lines: InvoiceLine[] = [
    {
      label: `${ROOM_TYPE_LABEL[room.type]} ${room.number} × ${nights} night${nights === 1 ? '' : 's'}`,
      amount: round2(room.rate * nights),
    },
  ]

  if (extras.breakfast) {
    lines.push({
      label: `Breakfast × ${nights}`,
      amount: round2(EXTRA_RATES.breakfast * nights),
    })
  }
  if (extras.parking) {
    lines.push({
      label: `Parking × ${nights}`,
      amount: round2(EXTRA_RATES.parking * nights),
    })
  }

  const subtotal = round2(lines.reduce((sum, line) => sum + line.amount, 0))
  const tax = round2(subtotal * TAX_RATE)

  return {
    guestName: guestName.trim() || 'Guest',
    roomNumber: room.number,
    roomType: room.type,
    checkIn,
    checkOut,
    nights,
    lines,
    subtotal,
    tax,
    taxRate: TAX_RATE,
    total: round2(subtotal + tax),
    preview,
  }
}

export function invoiceForBooking(state: StayOpsState, booking: Booking): Invoice | null {
  const room = roomById(state, booking.roomId)
  if (!room) return null
  return computeInvoice(room, booking.guestName, booking.checkIn, booking.checkOut, booking.extras, false)
}

export function createReservation(state: StayOpsState, input: CreateReservationInput): EngineResult {
  const guestName = input.guestName.trim()
  if (!guestName) return { ok: false, error: 'Guest name is required.' }

  const nights = nightsBetween(input.checkIn, input.checkOut)
  if (nights < 1) return { ok: false, error: 'Check-out must be after check-in.' }

  const room = roomById(state, input.roomId)
  if (!room) return { ok: false, error: 'Select a room.' }

  const clash = findOverlap(state.bookings, input.roomId, input.checkIn, input.checkOut)
  if (clash) {
    return {
      ok: false,
      error: `Unavailable — ${ROOM_TYPE_LABEL[room.type]} ${room.number} overlaps an existing stay (${clash.guestName}, ${formatRange(clash.checkIn, clash.checkOut)}).`,
    }
  }

  const booking: Booking = {
    id: newBookingId(),
    guestName,
    roomId: input.roomId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    extras: { ...input.extras },
    status: 'reserved',
    createdAt: todayISO(),
  }

  return {
    ok: true,
    bookingId: booking.id,
    state: { ...state, bookings: [...state.bookings, booking] },
  }
}

export function checkInBooking(state: StayOpsState, bookingId: string): EngineResult {
  const booking = bookingById(state, bookingId)
  if (!booking) return { ok: false, error: 'Booking not found.' }
  if (booking.status !== 'reserved') {
    return { ok: false, error: 'Only reserved stays can be checked in.' }
  }

  return {
    ok: true,
    bookingId,
    state: {
      ...state,
      bookings: state.bookings.map((item) =>
        item.id === bookingId ? { ...item, status: 'checked-in' as const } : item,
      ),
    },
  }
}

export function checkOutBooking(state: StayOpsState, bookingId: string): EngineResult {
  const booking = bookingById(state, bookingId)
  if (!booking) return { ok: false, error: 'Booking not found.' }
  if (booking.status !== 'checked-in') {
    return { ok: false, error: 'Guest must be in-house before check-out.' }
  }

  const dirtyRoomIds = state.dirtyRoomIds.includes(booking.roomId)
    ? state.dirtyRoomIds
    : [...state.dirtyRoomIds, booking.roomId]

  return {
    ok: true,
    bookingId,
    state: {
      ...state,
      dirtyRoomIds,
      bookings: state.bookings.map((item) =>
        item.id === bookingId ? { ...item, status: 'checked-out' as const } : item,
      ),
    },
  }
}

export function markRoomCleaned(state: StayOpsState, roomId: string): EngineResult {
  if (!state.dirtyRoomIds.includes(roomId)) {
    return { ok: false, error: 'Room is not on the cleaning queue.' }
  }

  return {
    ok: true,
    state: {
      ...state,
      dirtyRoomIds: state.dirtyRoomIds.filter((id) => id !== roomId),
    },
  }
}

export function managerMetrics(state: StayOpsState, today: string): ManagerMetrics {
  const totalRooms = state.rooms.length
  const occupancyTonight = occupancyCount(state.bookings, today)
  const todayDate = parseISODate(today)
  const year = todayDate.getFullYear()
  const month = todayDate.getMonth()
  const dayOfMonth = todayDate.getDate()
  const monthStart = toISODate(new Date(year, month, 1))

  let occupiedNights = 0
  for (let day = 1; day <= dayOfMonth; day += 1) {
    occupiedNights += occupancyCount(state.bookings, toISODate(new Date(year, month, day)))
  }

  const availableNights = totalRooms * dayOfMonth
  let revenueMtd = 0

  for (const booking of state.bookings) {
    const room = roomById(state, booking.roomId)
    if (!room) continue
    const daily =
      room.rate +
      (booking.extras.breakfast ? EXTRA_RATES.breakfast : 0) +
      (booking.extras.parking ? EXTRA_RATES.parking : 0)
    const start = booking.checkIn > monthStart ? booking.checkIn : monthStart
    const realizedEnd = addDays(today, 1)
    const end = booking.checkOut < realizedEnd ? booking.checkOut : realizedEnd
    const nights = nightsBetween(start, end)
    if (nights > 0) revenueMtd += daily * nights * (1 + TAX_RATE)
  }

  return {
    occupancyTonight,
    occupancyTonightPct: totalRooms === 0 ? 0 : Math.round((occupancyTonight / totalRooms) * 100),
    occupancyMtdPct: availableNights === 0 ? 0 : Math.round((occupiedNights / availableNights) * 100),
    revenueMtd: round2(revenueMtd),
    arrivalsToday: state.bookings.filter(
      (booking) => booking.checkIn === today && booking.status !== 'checked-out',
    ).length,
    departuresToday: state.bookings.filter(
      (booking) => booking.checkOut === today && booking.status !== 'reserved',
    ).length,
    inHouse: state.bookings.filter((booking) => booking.status === 'checked-in').length,
    dirtyCount: state.dirtyRoomIds.length,
    totalRooms,
  }
}
