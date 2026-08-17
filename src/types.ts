export type Role = 'front-desk' | 'manager' | 'housekeeping'

export type RoomType = 'standard' | 'deluxe' | 'suite'

export type BookingStatus = 'reserved' | 'checked-in' | 'checked-out'

export type RoomUiStatus = 'occupied' | 'vacant-clean' | 'vacant-dirty' | 'arriving'

export interface Extras {
  breakfast: boolean
  parking: boolean
}

export interface Room {
  id: string
  number: string
  type: RoomType
  rate: number
  floor: number
}

export interface Booking {
  id: string
  guestName: string
  roomId: string
  checkIn: string
  checkOut: string
  extras: Extras
  status: BookingStatus
  createdAt: string
}

export interface StayOpsState {
  rooms: Room[]
  bookings: Booking[]
  dirtyRoomIds: string[]
}

export interface CreateReservationInput {
  guestName: string
  roomId: string
  checkIn: string
  checkOut: string
  extras: Extras
}

export interface InvoiceLine {
  label: string
  amount: number
}

export interface Invoice {
  guestName: string
  roomNumber: string
  roomType: RoomType
  checkIn: string
  checkOut: string
  nights: number
  lines: InvoiceLine[]
  subtotal: number
  tax: number
  taxRate: number
  total: number
  preview: boolean
}

export interface ManagerMetrics {
  occupancyTonight: number
  occupancyTonightPct: number
  occupancyMtdPct: number
  revenueMtd: number
  arrivalsToday: number
  departuresToday: number
  inHouse: number
  dirtyCount: number
  totalRooms: number
}

export type EngineResult =
  | { ok: true; state: StayOpsState; bookingId?: string }
  | { ok: false; error: string }
