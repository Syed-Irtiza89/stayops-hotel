import { ROOM_TYPE_LABEL, roomUiStatus } from '../engine'
import type { StayOpsState } from '../types'
import { StatusBadge } from './StatusBadge'

export function RoomInventory({
  state,
  today,
  selectedRoomId,
  onSelect,
}: {
  state: StayOpsState
  today: string
  selectedRoomId: string | null
  onSelect: (roomId: string) => void
}) {
  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
        Inventory
      </p>
      <h2 className="font-display text-xl text-navy">Rooms</h2>
      <p className="mt-1 text-xs text-muted">{state.rooms.length} keys · three classes</p>

      <ul className="mt-3 flex flex-col gap-1.5">
        {state.rooms.map((room) => {
          const status = roomUiStatus(state, room.id, today)
          const selected = room.id === selectedRoomId
          return (
            <li key={room.id}>
              <button
                type="button"
                onClick={() => onSelect(room.id)}
                className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left ${
                  selected ? 'border-navy bg-navy text-canvas' : 'border-line bg-panel/50 hover:bg-panel'
                }`}
              >
                <span className={`w-10 font-display text-lg ${selected ? 'text-gold' : 'text-navy'}`}>
                  {room.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-xs font-medium ${selected ? 'text-canvas' : 'text-navy'}`}>
                    {ROOM_TYPE_LABEL[room.type]}
                  </span>
                  <span className={`text-[11px] ${selected ? 'text-canvas/70' : 'text-muted'}`}>
                    Floor {room.floor} · ${room.rate}/nt
                  </span>
                </span>
                <StatusBadge status={status} />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
