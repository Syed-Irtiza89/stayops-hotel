import type { Role } from '../types'
import { ROLE_LABEL, ROLES } from '../engine'

export function RoleSwitcher({
  role,
  onChange,
}: {
  role: Role
  onChange: (role: Role) => void
}) {
  return (
    <div
      className="flex rounded-lg bg-navy-2 p-1 ring-1 ring-white/10"
      role="tablist"
      aria-label="Operator role"
    >
      {ROLES.map((item) => {
        const active = item === role
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold tracking-wide transition ${
              active
                ? 'bg-gold text-navy shadow-sm'
                : 'text-canvas/70 hover:text-canvas'
            }`}
          >
            {ROLE_LABEL[item]}
          </button>
        )
      })}
    </div>
  )
}
