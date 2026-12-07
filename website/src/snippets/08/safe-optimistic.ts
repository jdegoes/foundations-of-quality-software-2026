// @variant default: --allowImportingTsExtensions
// @expect default 0
import { step, type Command, type Event } from "./seat.ts"
import type { Store } from "./store.ts"

// #region code
/** No lock. Write only if nobody wrote since we read, and try again if they did. */
export async function handle(store: Store, id: string, command: Command): Promise<ReadonlyArray<Event>> {
  for (;;) {
    const { seat: before, version } = await store.read(id)
    const { seat, events } = step(before, command)
    if (events.length === 0) return events
    if (await store.writeIf(id, seat, version)) return events
  }
}
// #endregion
