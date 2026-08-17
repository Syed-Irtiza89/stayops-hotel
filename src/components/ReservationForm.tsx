import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import {
  addDays,
  availableRooms,
  EXTRA_RATES,
  formatMoney,
  nightsBetween,
  ROOM_TYPE_LABEL,
  ROOM_TYPES,
  roomById,
} from '../engine'
import type { CreateReservationInput, RoomType, StayOpsState } from '../types'

const fieldClass =
  'mt-1 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-navy outline-none transition focus:border-gold focus:ring-1 focus:ring-gold'

export function ReservationForm({
  state,
  defaultCheckIn,
  preferredRoomId,
  error,
  onDraftChange,
  onCreate,
}: {
  state: StayOpsState
  defaultCheckIn: string
  preferredRoomId: string | null
  error: string | null
  onDraftChange: (draft: CreateReservationInput | null) => void
  onCreate: (input: CreateReservationInput) => boolean
}) {
  const preferred = preferredRoomId ? roomById(state, preferredRoomId) : undefined
  const [guestName, setGuestName] = useState('')
  const [roomType, setRoomType] = useState<RoomType>(preferred?.type ?? 'standard')
  const [roomId, setRoomId] = useState(preferred?.id ?? '')
  const [checkIn, setCheckIn] = useState(defaultCheckIn)
  const [checkOut, setCheckOut] = useState(addDays(defaultCheckIn, 2))
  const [breakfast, setBreakfast] = useState(false)
  const [parking, setParking] = useState(false)

  useEffect(() => {
    if (!preferred) return
    setRoomType(preferred.type)
    setRoomId(preferred.id)
  }, [preferred])

  const nights = nightsBetween(checkIn, checkOut)
  const roomsOfType = useMemo(
    () => state.rooms.filter((room) => room.type === roomType),
    [state.rooms, roomType],
  )
  const openIds = useMemo(() => {
    if (nights < 1) return new Set<string>()
    return new Set(availableRooms(state, checkIn, checkOut, roomType).map((room) => room.id))
  }, [state, checkIn, checkOut, roomType, nights])

  useEffect(() => {
    if (roomId && roomsOfType.some((room) => room.id === roomId)) return
    const firstOpen = roomsOfType.find((room) => openIds.has(room.id))
    setRoomId(firstOpen?.id ?? roomsOfType[0]?.id ?? '')
  }, [roomId, roomsOfType, openIds])

  useEffect(() => {
    onDraftChange({
      guestName,
      roomId,
      checkIn,
      checkOut,
      extras: { breakfast, parking },
    })
  }, [guestName, roomId, checkIn, checkOut, breakfast, parking, onDraftChange])

  useEffect(() => {
    return () => onDraftChange(null)
  }, [onDraftChange])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const created = onCreate({
      guestName,
      roomId,
      checkIn,
      checkOut,
      extras: { breakfast, parking },
    })
    if (created) {
      setGuestName('')
      setBreakfast(false)
      setParking(false)
    }
  }

  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
        New folio
      </p>
      <h2 className="font-display text-xl text-navy">Create reservation</h2>

      <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
        <label className="text-xs font-semibold text-muted">
          Guest name
          <input
            className={fieldClass}
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            placeholder="e.g. Clara Whitmore"
            autoComplete="name"
            required
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-muted">
            Room type
            <select
              className={fieldClass}
              value={roomType}
              onChange={(event) => setRoomType(event.target.value as RoomType)}
            >
              {ROOM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {ROOM_TYPE_LABEL[type]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-muted">
            Room
            <select
              className={fieldClass}
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
            >
              {roomsOfType.map((room) => {
                const open = openIds.has(room.id)
                return (
                  <option key={room.id} value={room.id}>
                    {room.number} · {formatMoney(room.rate)}/nt{open ? '' : ' · booked'}
                  </option>
                )
              })}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-muted">
            Check-in
            <input
              className={fieldClass}
              type="date"
              value={checkIn}
              onChange={(event) => setCheckIn(event.target.value)}
              required
            />
          </label>
          <label className="text-xs font-semibold text-muted">
            Check-out
            <input
              className={fieldClass}
              type="date"
              value={checkOut}
              onChange={(event) => setCheckOut(event.target.value)}
              required
            />
          </label>
        </div>

        <p className="text-xs text-muted">
          Length of stay:{' '}
          <span className="font-semibold text-navy">
            {nights < 1 ? '—' : `${nights} night${nights === 1 ? '' : 's'}`}
          </span>
        </p>

        <fieldset className="rounded-lg border border-line bg-panel/70 px-3 py-2">
          <legend className="px-1 text-[10px] font-semibold tracking-wide text-muted uppercase">
            Extras
          </legend>
          <label className="flex items-center justify-between gap-2 py-1 text-sm text-navy">
            <span>Breakfast · {formatMoney(EXTRA_RATES.breakfast)} / night</span>
            <input
              type="checkbox"
              checked={breakfast}
              onChange={(event) => setBreakfast(event.target.checked)}
              className="size-4 accent-navy"
            />
          </label>
          <label className="flex items-center justify-between gap-2 py-1 text-sm text-navy">
            <span>Parking · {formatMoney(EXTRA_RATES.parking)} / night</span>
            <input
              type="checkbox"
              checked={parking}
              onChange={(event) => setParking(event.target.checked)}
              className="size-4 accent-navy"
            />
          </label>
        </fieldset>

        {error ? (
          <p className="flex items-start gap-2 rounded-md bg-terracotta/10 px-3 py-2 text-xs text-terracotta">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="mt-1 rounded-md bg-gold px-3 py-2.5 text-sm font-semibold text-navy hover:bg-gold-2"
        >
          Hold reservation
        </button>
      </form>
    </section>
  )
}
