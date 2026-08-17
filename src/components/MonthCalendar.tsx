import { ChevronLeft, ChevronRight } from 'lucide-react'
import { monthCells, monthTitle, occupancyCount } from '../engine'
import type { Booking } from '../types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function MonthCalendar({
  year,
  monthIndex,
  selectedDate,
  today,
  bookings,
  totalRooms,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: {
  year: number
  monthIndex: number
  selectedDate: string
  today: string
  bookings: Booking[]
  totalRooms: number
  onSelectDate: (iso: string) => void
  onPrevMonth: () => void
  onNextMonth: () => void
}) {
  const cells = monthCells(year, monthIndex)

  return (
    <section className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-2 uppercase">
            Occupancy calendar
          </p>
          <h2 className="font-display text-xl text-navy">{monthTitle(year, monthIndex)}</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={onPrevMonth}
            className="rounded-md border border-line p-1.5 text-navy hover:bg-panel"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={onNextMonth}
            className="rounded-md border border-line p-1.5 text-navy hover:bg-panel"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold tracking-wider text-muted uppercase">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) {
            return <div key={`empty-${index}`} className="min-h-[68px] rounded-md" />
          }

          const occupied = occupancyCount(bookings, iso)
          const pct = totalRooms === 0 ? 0 : occupied / totalRooms
          const isToday = iso === today
          const isSelected = iso === selectedDate
          const heat = 0.06 + pct * 0.62

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(iso)}
              title={`${iso}: ${occupied}/${totalRooms} occupied`}
              className={`flex min-h-[68px] flex-col items-stretch rounded-md border px-1.5 py-1.5 text-left transition ${
                isSelected
                  ? 'border-navy bg-navy text-canvas'
                  : isToday
                    ? 'border-gold bg-paper text-navy'
                    : 'border-transparent text-navy hover:border-line'
              }`}
              style={
                isSelected
                  ? undefined
                  : { backgroundColor: `rgba(27, 39, 64, ${heat})` }
              }
            >
              <span className={`text-xs font-semibold ${isSelected ? 'text-gold' : ''}`}>
                {Number(iso.slice(8))}
              </span>
              <span
                className={`mt-auto text-[10px] ${isSelected ? 'text-canvas/80' : pct > 0.55 ? 'text-paper' : 'text-navy/80'}`}
              >
                {occupied}/{totalRooms}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-[10px] tracking-wide text-muted uppercase">
        <span>Heat = rooms occupied that night</span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-2 w-6 rounded-sm bg-navy/10" /> Low
          <span className="inline-block h-2 w-6 rounded-sm bg-navy/70" /> High
        </span>
      </div>
    </section>
  )
}
