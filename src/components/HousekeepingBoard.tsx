import { Sparkles } from 'lucide-react'
import { formatDay, lastCheckedOut, ROOM_TYPE_LABEL, roomById } from '../engine'
import type { Room, StayOpsState } from '../types'

export function HousekeepingBoard({
  state,
  canClean,
  onMarkCleaned,
}: {
  state: StayOpsState
  canClean: boolean
  onMarkCleaned?: (roomId: string) => void
}) {
  const queue = state.dirtyRoomIds
    .map((id) => roomById(state, id))
    .filter((room): room is Room => room !== undefined)

  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
        Housekeeping
      </p>
      <h2 className="font-display text-xl text-navy">Rooms to turn</h2>
      <p className="mt-1 text-xs text-muted">Post-checkout cleaning queue</p>

      {queue.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-panel px-3 py-6 text-center text-sm text-muted">
          All rooms are in order. No post-checkout cleaning.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {queue.map((room) => {
            const last = lastCheckedOut(state, room.id)
            return (
              <li
                key={room.id}
                className="flex flex-col gap-2 rounded-lg border border-terracotta/25 bg-terracotta/5 px-3 py-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg text-navy">
                      {room.number}
                      <span className="ml-2 font-sans text-xs font-semibold text-muted">
                        {ROOM_TYPE_LABEL[room.type]}
                      </span>
                    </p>
                    <p className="text-xs text-muted">
                      {last
                        ? `Last guest ${last.guestName} · departed ${formatDay(last.checkOut)}`
                        : 'Turnover pending'}
                    </p>
                  </div>
                  {canClean && onMarkCleaned ? (
                    <button
                      type="button"
                      onClick={() => onMarkCleaned(room.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-sage px-3 py-1.5 text-xs font-semibold text-paper hover:opacity-90"
                    >
                      <Sparkles size={14} /> Mark cleaned
                    </button>
                  ) : (
                    <span className="text-[10px] font-semibold tracking-wide text-terracotta uppercase">
                      Dirty
                    </span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
