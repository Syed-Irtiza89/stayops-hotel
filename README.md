# StayOps

Property operations console for **The Meridian House**. StayOps is a React + TypeScript front-of-house system: reservations, occupancy, check-in/out, housekeeping turns, and folios — with an in-memory service layer persisted to `localStorage` under `stayops.v1`.

This is hotel-ops software, not a consumer booking site.

## Stack

- Vite + React 19 + TypeScript (strict: `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`)
- Tailwind CSS v4
- lucide-react

## Run

```bash
npm run dev
```

Open the local URL Vite prints. The first visit seeds 12 rooms and a week of stays around today’s date.

## Roles

Use the header switcher. Permissions change with the desk:

| Role | Can do |
| --- | --- |
| **Front Desk** | Create reservations, check in, check out, review folios |
| **Manager** | Occupancy & MTD revenue dashboard, create reservations, inspect housekeeping |
| **Housekeeping** | See post-checkout rooms and mark them cleaned |

## Operations model (`src/engine.ts`)

- **Inventory** — 12 rooms: Standard 101–104 ($168), Deluxe 201–205 ($242), Suites 301–303 ($389)
- **Availability** — a room cannot be double-booked for overlapping `[check-in, check-out)` nights; checkout day is free for a new arrival
- **Billing** — `nights × rate` plus optional breakfast ($32/night) and parking ($22/night), then **13% tax**
- **Check-out** — moves the stay to checked-out and queues the room as dirty
- **Housekeeping** — “mark cleaned” clears the dirty flag
- **Manager MTD** — occupancy and realized revenue for nights from the 1st through today (tax included)

## Persistence

State is JSON in `localStorage` key `stayops.v1`. Clear that key in DevTools to re-seed.

## Scripts

```bash
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build
npm run preview  # preview production build
```
