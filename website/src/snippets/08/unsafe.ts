// @variant default: --allowImportingTsExtensions
// @expect default 0
import { step, type Command, type Event } from "./seat.ts"
import type { Store } from "./store.ts"

// #region code
/** No coordination at all: read the seat, decide, write. Two requests can both read Free. */
export async function handle(store: Store, id: string, command: Command): Promise<ReadonlyArray<Event>> {
  const { seat, events } = step((await store.read(id)).seat, command)
  if (events.length > 0) await store.write(id, seat)
  return events
}
// #endregion
