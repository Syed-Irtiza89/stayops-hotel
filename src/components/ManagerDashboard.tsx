import {
  DoorOpen,
  LogIn,
  LogOut,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { formatMoney } from '../engine'
import type { ManagerMetrics } from '../types'

export function ManagerDashboard({ metrics }: { metrics: ManagerMetrics }) {
  const cards = [
    {
      label: 'Occupancy tonight',
      value: `${metrics.occupancyTonightPct}%`,
      hint: `${metrics.occupancyTonight} of ${metrics.totalRooms} keys`,
      icon: Users,
    },
    {
      label: 'Occupancy MTD',
      value: `${metrics.occupancyMtdPct}%`,
      hint: 'Room-nights captured this month',
      icon: TrendingUp,
    },
    {
      label: 'Revenue MTD',
      value: formatMoney(metrics.revenueMtd),
      hint: 'Realized nights + 13% tax',
      icon: DoorOpen,
    },
    {
      label: 'Arrivals today',
      value: String(metrics.arrivalsToday),
      hint: `${metrics.inHouse} currently in-house`,
      icon: LogIn,
    },
    {
      label: 'Departures today',
      value: String(metrics.departuresToday),
      hint: `${metrics.dirtyCount} rooms awaiting turn`,
      icon: LogOut,
    },
    {
      label: 'Housekeeping',
      value: String(metrics.dirtyCount),
      hint: 'Dirty after checkout',
      icon: Sparkles,
    },
  ]

  return (
    <section className="border-b border-line bg-navy-2/5">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.label}
              className="rounded-xl border border-line bg-paper px-3 py-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
                  {card.label}
                </p>
                <Icon size={14} className="text-gold" />
              </div>
              <p className="mt-2 font-display text-2xl text-navy">{card.value}</p>
              <p className="mt-1 text-[11px] text-muted">{card.hint}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
