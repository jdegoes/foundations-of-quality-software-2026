// @variant default: --allowImportingTsExtensions
// @expect default 0
import { initial, step, type Command, type Event, type Seat } from "./seat.ts"
import type { Store } from "./store.ts"

// #region code
const seats = new Map<string, Seat>()
let last: Promise<unknown> = Promise.resolve()

/** One writer owns the seats in memory. Requests queue for it; it decides at once, then saves. */
export function handle(store: Store, id: string, command: Command): Promise<ReadonlyArray<Event>> {
  const { seat, events } = step(seats.get(id) ?? initial, command)
  seats.set(id, seat)
  const saved = events.length === 0 ? last : last.then(() => store.write(id, seat))
  last = saved.catch(() => undefined)
  return saved.then(() => events)
}
// #endregion
